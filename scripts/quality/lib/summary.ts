import type { StepResult } from "./results.ts";

export interface SummaryContext {
  readonly sha: string;
  readonly runUrl: string | null;
  readonly guardLine: string;
}

const ICON: Readonly<Record<StepResult["status"], string>> = {
  passed: "passed",
  failed: "**FAILED**",
  waiting: "waiting (no code of this kind yet)",
};

function escapeCell(text: string): string {
  return text.replaceAll("|", "\\|").replaceAll("\n", " ");
}

function testsLine(results: readonly StepResult[]): string {
  const withTests = results.filter((result) => result.tests !== undefined);
  if (withTests.length === 0) return "- Tests: none ran";
  return withTests
    .map((result) => {
      const tests = result.tests;
      if (tests === undefined) return "";
      const packages = Object.entries(tests.perPackage ?? {})
        .map(([name, count]) => `${name} ${String(count)}`)
        .join(", ");
      const split = `app ${String(tests.app)}, checks' own ${String(tests.tooling)}`;
      return `- Tests (${result.id}): ${String(tests.passed)} passed, ${String(tests.failed)} failed (${split}${packages === "" ? "" : `; ${packages}`})`;
    })
    .join("\n");
}

function coverageLine(results: readonly StepResult[]): string {
  const coverage = results.find((result) => result.coverage !== undefined)?.coverage;
  if (coverage === undefined) return "- Coverage: not measured";
  const parts = Object.entries(coverage).map(([area, pct]) => `${area} ${pct.toFixed(1)}%`);
  return `- Line coverage: ${parts.join(", ")}`;
}

function listed(
  results: readonly StepResult[],
  linesOf: (result: StepResult) => readonly string[],
): string[] {
  return results
    .filter((result) => linesOf(result).length > 0)
    .map(
      (result) =>
        `**${result.title}**\n\n${linesOf(result)
          .map((line) => `- \`${escapeCell(line)}\``)
          .join("\n")}`,
    );
}

/** The markdown both the job summary and the issue comment show. */
export function renderSummary(results: readonly StepResult[], context: SummaryContext): string {
  const failed = results.filter((result) => result.status === "failed").length;
  const verdict = failed === 0 ? "all checks passed" : `${String(failed)} check(s) failed`;
  const rows = results.map(
    (result) =>
      `| ${result.title} | ${ICON[result.status]} | ${String(result.files.app)} / ${String(result.files.tooling)} | ${escapeCell(result.detail)} |`,
  );
  const problems = listed(results, (result) => result.problems);
  const notices = listed(results, (result) => result.notices ?? []);
  return [
    `### Automatic checks for ${context.sha}`,
    "",
    `Result: ${verdict}.${context.runUrl === null ? "" : ` [Run](${context.runUrl})`}`,
    "",
    `- Guard: ${context.guardLine}`,
    testsLine(results),
    coverageLine(results),
    "",
    "| Check | Result | Files checked (app / checks' own) | Detail |",
    "| --- | --- | --- | --- |",
    ...rows,
    ...(problems.length === 0 ? [] : ["", "#### Problems", "", ...problems]),
    ...(notices.length === 0 ? [] : ["", "#### Waits for a task", "", ...notices]),
    "",
  ].join("\n");
}
