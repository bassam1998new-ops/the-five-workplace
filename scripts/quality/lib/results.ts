import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { REPORT_DIR, type FileCount } from "./paths.ts";

/**
 * passed: the check ran and found nothing.
 * failed: the check found a problem, or could not run.
 * waiting: the check is set up but the code it checks does not exist yet
 *          (the Rust checks before the first crate under engine/crates).
 */
export type StepStatus = "passed" | "failed" | "waiting";

/** Tests counted per area; for Rust, per crate. */
export interface TestCounts {
  readonly passed: number;
  readonly failed: number;
  readonly app: number;
  readonly tooling: number;
  readonly perPackage?: Readonly<Record<string, number>>;
}

/** Line coverage in percent per area, from the coverage summary. */
export type CoverageByArea = Readonly<Record<string, number>>;

export interface StepResult {
  readonly id: string;
  readonly title: string;
  readonly status: StepStatus;
  readonly durationMs: number;
  readonly files: FileCount;
  /** One line a person can read in the summary, for example "212 tests passed". */
  readonly detail: string;
  /** Up to 20 problem lines, already formatted for people. */
  readonly problems: readonly string[];
  /** What came from outside and waits for a task; it does not fail the check. */
  readonly notices?: readonly string[];
  readonly tests?: TestCounts;
  readonly coverage?: CoverageByArea;
}

const RESULTS_FOLDER = "results";

export function resultsDir(root: string): string {
  return join(root, REPORT_DIR, RESULTS_FOLDER);
}

export async function writeResult(root: string, result: StepResult): Promise<void> {
  const dir = resultsDir(root);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${result.id}.json`), `${JSON.stringify(result, null, 2)}\n`);
}

function isStepResult(value: unknown): value is StepResult {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record["id"] === "string" &&
    typeof record["status"] === "string" &&
    typeof record["files"] === "object" &&
    Array.isArray(record["problems"])
  );
}

/** Reads every result in a results folder; a broken file is an error, never skipped. */
export async function readResults(dir: string): Promise<StepResult[]> {
  let names: string[];
  try {
    names = await readdir(dir);
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return [];
    throw error;
  }
  const results: StepResult[] = [];
  for (const name of names.filter((entry) => entry.endsWith(".json")).sort()) {
    const parsed: unknown = JSON.parse(await readFile(join(dir, name), "utf8"));
    if (!isStepResult(parsed)) throw new Error(`Not a check result: ${join(dir, name)}`);
    results.push(parsed);
  }
  return results;
}

/** Keeps the first lines of a problem list so summaries stay short. */
export function firstProblems(lines: readonly string[], limit = 20): string[] {
  if (lines.length <= limit) return [...lines];
  return [...lines.slice(0, limit), `... and ${String(lines.length - limit)} more`];
}
