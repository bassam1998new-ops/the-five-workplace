import { describe, expect, it } from "vitest";
import { failingChecks } from "../../scripts/quality/lib/failing.ts";
import type { StepResult, StepStatus } from "../../scripts/quality/lib/results.ts";

const result = (id: string, status: StepStatus): StepResult => ({
  id,
  title: id,
  status,
  durationMs: 1,
  files: { app: 0, tooling: 1 },
  detail: "",
  problems: [],
});

const needs = (jobs: Record<string, string>): string =>
  JSON.stringify(Object.fromEntries(Object.entries(jobs).map(([name, state]) => [name, { result: state }])));

describe("what the main-is-red issue names", () => {
  it("names a failed job that writes no result file", () => {
    const jobs = needs({ checks: "success", semgrep: "failure", "wp-api": "success" });

    expect(failingChecks([result("lint", "passed")], jobs)).toEqual(["semgrep"]);
  });

  it("names the failed checks of the matrix job, not the matrix job", () => {
    const jobs = needs({ checks: "failure", rust: "failure" });
    const results = [result("lint", "failed"), result("rust", "failed")];

    expect(failingChecks(results, jobs)).toEqual(["lint", "rust"]);
  });

  it("names the matrix job when it failed before any check wrote a result", () => {
    expect(failingChecks([], needs({ checks: "failure" }))).toEqual(["checks"]);
  });

  it("names a job that was skipped or cancelled", () => {
    const jobs = needs({ "db-migrate-check": "skipped", osv: "cancelled", build: "success" });

    expect(failingChecks([], jobs)).toEqual(["db-migrate-check", "osv"]);
  });
});
