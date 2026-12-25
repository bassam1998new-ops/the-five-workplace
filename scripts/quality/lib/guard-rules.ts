import type { AppCode } from "./paths.ts";
import type { StepResult } from "./results.ts";

/**
 * The guard stops an empty pass: a check that is green only because it looked at nothing.
 * Once app code of a kind exists, every check for that kind must have checked app files,
 * and the tests must have run app tests (per crate for Rust).
 */

type Needs = "typescript" | "any-code" | "manifests" | "rust";

const NEEDS: Readonly<Record<string, Needs>> = {
  lint: "typescript",
  format: "typescript",
  typecheck: "typescript",
  test: "typescript",
  knip: "typescript",
  dupes: "any-code",
  stubs: "any-code",
  comments: "any-code",
  deps: "manifests",
  rust: "rust",
};

export interface GuardInput {
  readonly results: readonly StepResult[];
  readonly armed: readonly string[];
  readonly appCode: AppCode;
  /** Members of the engine workspace that have Rust source. */
  readonly crates: readonly string[];
}

export interface GuardVerdict {
  readonly ok: boolean;
  readonly detail: string;
  readonly problems: string[];
}

function hasAppCode(needs: Needs, input: GuardInput): boolean {
  const { typescript, rust, sql } = input.appCode;
  switch (needs) {
    case "typescript":
      return typescript > 0;
    case "any-code":
      return typescript + rust + sql > 0;
    case "rust":
      return input.crates.length > 0;
    case "manifests":
      return false;
  }
}

function rustProblems(result: StepResult, input: GuardInput): string[] {
  if (input.crates.length === 0) {
    return result.status === "waiting"
      ? []
      : ["rust: no crate exists, so the Rust check must report waiting"];
  }
  if (result.status === "waiting")
    return ["rust: crates exist in the engine workspace but the Rust check did not run"];
  const perCrate = result.tests?.perPackage ?? {};
  return input.crates
    .filter((crate) => (perCrate[crate] ?? 0) === 0)
    .map((crate) => `rust: crate ${crate} ran 0 tests; every crate with source needs tests`);
}

function stepProblems(result: StepResult, input: GuardInput): string[] {
  const needs = NEEDS[result.id];
  if (needs === undefined || result.status === "failed") return [];
  if (needs === "rust") return rustProblems(result, input);
  const problems: string[] = [];
  if (result.files.app + result.files.tooling === 0) {
    problems.push(`${result.id}: passed after checking 0 files`);
  }
  if (hasAppCode(needs, input) && result.files.app === 0) {
    problems.push(`${result.id}: app code exists but the check looked at 0 app files`);
  }
  if (result.id === "test" && input.appCode.typescript > 0 && (result.tests?.app ?? 0) === 0) {
    problems.push("test: app code exists but 0 app tests ran");
  }
  return problems;
}

export function evaluateGuard(input: GuardInput): GuardVerdict {
  const byId = new Map(input.results.map((result) => [result.id, result]));
  const problems = input.armed
    .filter((id) => !byId.has(id))
    .map((id) => `${id}: no result; the check did not run`);
  for (const result of input.results) problems.push(...stepProblems(result, input));
  const { typescript, rust, sql } = input.appCode;
  const appFiles = typescript + rust + sql;
  const checked = input.results.reduce((sum, result) => sum + result.files.tooling, 0);
  const detail =
    appFiles === 0
      ? `No app code yet: ${String(input.armed.length)} checks armed, 0 files checked. The checks' own code was checked (${String(checked)} file checks) and the self-test proves each check fails on its bad sample.`
      : `${String(appFiles)} app code files; every check looked at app files`;
  return { ok: problems.length === 0, detail, problems };
}
