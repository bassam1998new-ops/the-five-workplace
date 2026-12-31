import { expect, it } from "vitest";
import type { StepResult } from "../../scripts/quality/lib/results.ts";
import { renderSummary } from "../../scripts/quality/lib/summary.ts";

const lint: StepResult = {
  id: "lint",
  title: "Lint",
  status: "failed",
  durationMs: 5,
  files: { app: 2, tooling: 3 },
  detail: "1 lint problems in 5 files",
  problems: ["a.ts:1:1 [no-console] Unexpected | console"],
};
const test: StepResult = {
  ...lint,
  id: "test",
  title: "Tests",
  status: "passed",
  detail: "4 passed",
  problems: [],
  tests: { passed: 4, failed: 0, app: 1, tooling: 3 },
  coverage: { "app code overall": 81.25 },
};

it("shows the sha, verdict, guard, tests, coverage, table and problems", () => {
  const text = renderSummary([lint, test], { sha: "abc123", runUrl: "https://run", guardLine: "passed: ok" });
  expect(text).toContain("### Automatic checks for abc123");
  expect(text).toContain("Result: 1 check(s) failed. [Run](https://run)");
  expect(text).toContain("- Guard: passed: ok");
  expect(text).toContain("- Tests (test): 4 passed, 0 failed (app 1, checks' own 3)");
  expect(text).toContain("- Line coverage: app code overall 81.3%");
  expect(text).toContain("| Lint | **FAILED** | 2 / 3 | 1 lint problems in 5 files |");
  expect(text).toContain("- `a.ts:1:1 [no-console] Unexpected \\| console`");
});

it("lists what waits for a task without calling it a problem", () => {
  const text = renderSummary([{ ...test, notices: ["npm x@1.0.0: small"] }], {
    sha: "s",
    runUrl: null,
    guardLine: "g",
  });
  expect(text).toContain("Result: all checks passed.");
  expect(text).toContain("#### Waits for a task\n\n**Tests**\n\n- `npm x@1.0.0: small`");
  expect(text).not.toContain("#### Problems");
});

it("says when nothing was tested or measured", () => {
  const text = renderSummary([{ ...lint, status: "passed", problems: [] }], {
    sha: "s",
    runUrl: null,
    guardLine: "g",
  });
  expect(text).toContain("Result: all checks passed.\n");
  expect(text).toContain("- Tests: none ran");
  expect(text).toContain("- Coverage: not measured");
});
