import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { runCommand } from "../lib/exec.ts";
import { toRepoPath } from "../lib/files.ts";
import { REPORT_DIR } from "../lib/paths.ts";
import type { CoverageByArea } from "../lib/results.ts";
import { coverageByArea, vitestCounts } from "../lib/test-reports.ts";
import { bin, type Step } from "./context.ts";

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, "utf8")) as unknown;
}

function failedLines(output: string): string[] {
  // On GitHub Vitest colours its output, and a colour code in front of FAIL would hide the line.
  const lines = stripVTControlCharacters(output)
    .split(/\r?\n/u)
    .filter((line) => /^\s*(?:FAIL|×|ERROR)\b|Coverage threshold|ERROR: Coverage/u.test(line))
    .map((line) => line.trim());
  return lines.length === 0 ? ["Vitest failed; see the log above"] : lines;
}

/** Coverage is written only by a full run; a failed run may stop before it writes it. */
async function measuredCoverage(root: string, toRepo: (path: string) => string): Promise<CoverageByArea> {
  const file = join(root, "coverage", "coverage-summary.json");
  return existsSync(file) ? coverageByArea(await readJson(file), toRepo) : {};
}

/** Hooks run only the tests related to the pushed files; CI runs every test with coverage. */
export const test: Step = async (context) => {
  const report = join(context.root, REPORT_DIR, "vitest.json");
  await mkdir(join(context.root, REPORT_DIR), { recursive: true });
  const reporters = ["--reporter=default", "--reporter=json", `--outputFile.json=${report}`];
  const args =
    context.files === null
      ? ["run", "--coverage", ...reporters]
      : ["related", "--run", "--passWithNoTests", ...reporters, ...context.files];
  const run = await runCommand(bin("vitest"), args, { cwd: context.root, echo: true });
  const toRepo = (path: string): string => toRepoPath(context.root, path);
  const json = await readJson(report);
  const tests = vitestCounts(json, toRepo);
  const testFiles = (json as { testResults?: { name: string }[] }).testResults ?? [];
  return {
    status: run.exitCode === 0 ? "passed" : "failed",
    checkedFiles: testFiles.map((file) => toRepo(file.name)),
    detail: `${String(tests.passed)} tests passed, ${String(tests.failed)} failed`,
    problems: run.exitCode === 0 ? [] : failedLines(run.stdout + run.stderr),
    tests,
    coverage: context.files === null ? await measuredCoverage(context.root, toRepo) : {},
  };
};
