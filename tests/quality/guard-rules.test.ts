import { describe, expect, it } from "vitest";
import { evaluateGuard, type GuardInput } from "../../scripts/quality/lib/guard-rules.ts";
import type { StepResult } from "../../scripts/quality/lib/results.ts";

const result = (id: string, overrides: Partial<StepResult> = {}): StepResult => ({
  id,
  title: id,
  status: "passed",
  durationMs: 1,
  files: { app: 0, tooling: 5 },
  detail: "",
  problems: [],
  ...overrides,
});

const NO_APP = { typescript: 0, rust: 0, sql: 0 };
const input = (overrides: Partial<GuardInput>): GuardInput => ({
  results: [result("lint"), result("rust", { status: "waiting", files: { app: 0, tooling: 0 } })],
  armed: ["lint", "rust"],
  appCode: NO_APP,
  crates: [],
  ...overrides,
});

describe("before there is app code", () => {
  it("passes and says plainly that no app code was checked", () => {
    const verdict = evaluateGuard(input({}));
    expect(verdict.ok).toBe(true);
    expect(verdict.detail).toMatch(/^No app code yet: 2 checks armed, 0 files checked\./u);
  });

  it("fails a check that did not run", () => {
    expect(evaluateGuard(input({ armed: ["lint", "rust", "checks-self-test"] })).problems).toEqual([
      "checks-self-test: no result; the check did not run",
    ]);
  });

  it("fails a check that looked at no file at all", () => {
    const results = [result("lint", { files: { app: 0, tooling: 0 } })];
    expect(evaluateGuard(input({ results, armed: ["lint"] })).problems).toEqual([
      "lint: passed after checking 0 files",
    ]);
  });
});

describe("once app code exists", () => {
  const appCode = { typescript: 3, rust: 0, sql: 0 };

  it("fails a TypeScript check that saw no app file", () => {
    expect(evaluateGuard(input({ appCode })).problems).toEqual([
      "lint: app code exists but the check looked at 0 app files",
    ]);
  });

  it("fails when no app test ran", () => {
    const results = [
      result("test", { files: { app: 1, tooling: 1 }, tests: { passed: 4, failed: 0, app: 0, tooling: 4 } }),
    ];
    expect(evaluateGuard(input({ results, armed: ["test"], appCode })).problems).toEqual([
      "test: app code exists but 0 app tests ran",
    ]);
  });

  it("leaves a failed check to its own red mark", () => {
    const results = [result("lint", { status: "failed" })];
    expect(evaluateGuard(input({ results, armed: ["lint"], appCode })).ok).toBe(true);
  });
});

describe("Rust", () => {
  it("needs tests in every crate", () => {
    const tests = {
      passed: 2,
      failed: 0,
      app: 2,
      tooling: 0,
      perPackage: { office_protocol: 2, office_server: 0 },
    };
    const results = [result("rust", { files: { app: 4, tooling: 0 }, tests })];
    const crates = ["office_protocol", "office_server"];
    expect(evaluateGuard(input({ results, armed: ["rust"], crates })).problems).toEqual([
      "rust: crate office_server ran 0 tests; every crate with source needs tests",
    ]);
  });

  it("fails a waiting Rust check once crates exist, and a running one before", () => {
    const waiting = [result("rust", { status: "waiting" })];
    expect(evaluateGuard(input({ results: waiting, armed: ["rust"], crates: ["a"] })).ok).toBe(false);
    expect(evaluateGuard(input({ results: [result("rust")], armed: ["rust"] })).ok).toBe(false);
  });
});
