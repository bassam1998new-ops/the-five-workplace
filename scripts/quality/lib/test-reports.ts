import { isAppSource } from "./paths.ts";
import type { CoverageByArea, TestCounts } from "./results.ts";

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

const asNumber = (value: unknown): number => (typeof value === "number" ? value : 0);

/** Counts from Vitest's JSON reporter, split into app tests (tests/wp) and the checks' own tests. */
export function vitestCounts(report: unknown, toRepoPath: (path: string) => string): TestCounts {
  const root = asRecord(report);
  let app = 0;
  let tooling = 0;
  for (const file of Array.isArray(root["testResults"]) ? root["testResults"] : []) {
    const entry = asRecord(file);
    const count = Array.isArray(entry["assertionResults"]) ? entry["assertionResults"].length : 0;
    const name = typeof entry["name"] === "string" ? toRepoPath(entry["name"]) : "";
    if (isAppSource(name)) app += count;
    else tooling += count;
  }
  return { passed: asNumber(root["numPassedTests"]), failed: asNumber(root["numFailedTests"]), app, tooling };
}

interface LineTotals {
  covered: number;
  total: number;
}

const AREAS: readonly (readonly [string, RegExp])[] = [
  ["lib/wp/*/domain", /^lib\/wp\/[^/]+\/domain\//u],
  ["lib/wp/*/application", /^lib\/wp\/[^/]+\/application\//u],
  ["app code overall", /^(?:app|components\/wp|lib\/wp|scripts\/wp)\//u],
  ["checks' own code", /^scripts\/quality\//u],
];

/** Line coverage per area from Vitest's json-summary coverage file; areas with no files are left out. */
export function coverageByArea(summary: unknown, toRepoPath: (path: string) => string): CoverageByArea {
  const totals = new Map<string, LineTotals>();
  for (const [file, value] of Object.entries(asRecord(summary))) {
    if (file === "total") continue;
    const lines = asRecord(asRecord(value)["lines"]);
    const path = toRepoPath(file);
    for (const [area, pattern] of AREAS) {
      if (!pattern.test(path)) continue;
      const current = totals.get(area) ?? { covered: 0, total: 0 };
      current.covered += asNumber(lines["covered"]);
      current.total += asNumber(lines["total"]);
      totals.set(area, current);
    }
  }
  const coverage: Record<string, number> = {};
  for (const [area] of AREAS) {
    const total = totals.get(area);
    if (total !== undefined) coverage[area] = total.total === 0 ? 100 : (100 * total.covered) / total.total;
  }
  return coverage;
}

const RESULT_LINE = /test result: \w+\. (\d+) passed; (\d+) failed/u;

/** Tests that `cargo test` ran (unit, integration and doc tests added up). */
export function cargoTestResults(output: string): { passed: number; failed: number } {
  let passed = 0;
  let failed = 0;
  for (const line of output.split(/\r?\n/u)) {
    const match = RESULT_LINE.exec(line);
    passed += Number(match?.[1] ?? 0);
    failed += Number(match?.[2] ?? 0);
  }
  return { passed, failed };
}
