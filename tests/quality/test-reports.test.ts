import { expect, it } from "vitest";
import { cargoTestResults, coverageByArea, vitestCounts } from "../../scripts/quality/lib/test-reports.ts";

const strip = (path: string): string => path.replace("/repo/", "");

it("splits Vitest counts into app tests and the checks' own tests", () => {
  const report = {
    numPassedTests: 3,
    numFailedTests: 1,
    testResults: [
      { name: "/repo/tests/wp/unit/a.test.ts", assertionResults: [{}, {}] },
      { name: "/repo/tests/quality/b.test.ts", assertionResults: [{}, {}] },
    ],
  };
  expect(vitestCounts(report, strip)).toEqual({ passed: 3, failed: 1, app: 2, tooling: 2 });
  expect(vitestCounts(null, strip)).toEqual({ passed: 0, failed: 0, app: 0, tooling: 0 });
});

it("adds up line coverage per area and leaves out areas with no files", () => {
  const summary = {
    total: { lines: { covered: 1, total: 1 } },
    "/repo/lib/wp/chat/domain/a.ts": { lines: { covered: 9, total: 10 } },
    "/repo/lib/wp/chat/infra/b.ts": { lines: { covered: 0, total: 10 } },
    "/repo/scripts/quality/lib/c.ts": { lines: { covered: 0, total: 0 } },
  };
  expect(coverageByArea(summary, strip)).toEqual({
    "lib/wp/*/domain": 90,
    "app code overall": 45,
    "checks' own code": 100,
  });
});

it("adds up every cargo test result line", () => {
  const output = [
    "running 2 tests",
    "test result: ok. 2 passed; 0 failed; 0 ignored",
    "test result: FAILED. 1 passed; 1 failed; 0 ignored",
  ].join("\n");
  expect(cargoTestResults(output)).toEqual({ passed: 3, failed: 1 });
});
