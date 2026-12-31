import { join } from "node:path";
import {
  firstProblems,
  type StepResult,
  type StepStatus,
  type TestCounts,
  type CoverageByArea,
} from "../lib/results.ts";
import { countByArea } from "../lib/paths.ts";

/** The repo that holds the checks; tools and configs are always taken from here. */
export const TOOLING_ROOT = join(import.meta.dirname, "..", "..", "..");

export const bin = (name: string): string => join(TOOLING_ROOT, "node_modules", ".bin", name);

export type RustTool = "fmt" | "clippy" | "test" | "machete" | "deny";

export interface StepContext {
  /** Where the check runs: the repo, or a self-test sample. */
  readonly root: string;
  /** Repo-relative files to check (git hooks), or null for the whole repo. */
  readonly files: readonly string[] | null;
  /** Self-test only: look inside tooling/quality-fixtures, which normal runs skip. */
  readonly withFixtures: boolean;
  /** Self-test only: run just these Rust tools on a sample. */
  readonly rustTools?: readonly RustTool[];
  /** Self-test only: a config file to use in place of the repo's own. */
  readonly configOverride?: string;
  /** Guard only: the checks that must have a result. */
  readonly armed?: readonly string[];
}

export interface Outcome {
  readonly status: StepStatus;
  readonly checkedFiles: readonly string[];
  readonly detail: string;
  readonly problems: readonly string[];
  readonly notices?: readonly string[];
  readonly tests?: TestCounts;
  readonly coverage?: CoverageByArea;
}

export type Step = (context: StepContext) => Promise<Outcome>;

export interface StepDefinition {
  readonly id: string;
  readonly title: string;
  readonly run: Step;
}

export async function runStep(definition: StepDefinition, context: StepContext): Promise<StepResult> {
  const started = performance.now();
  let outcome: Outcome;
  try {
    outcome = await definition.run(context);
  } catch (error: unknown) {
    const message = error instanceof Error ? (error.stack ?? error.message) : String(error);
    outcome = { status: "failed", checkedFiles: [], detail: "the check could not run", problems: [message] };
  }
  return {
    id: definition.id,
    title: definition.title,
    status: outcome.status,
    durationMs: Math.round(performance.now() - started),
    files: countByArea(outcome.checkedFiles),
    detail: outcome.detail,
    problems: firstProblems(outcome.problems),
    ...(outcome.notices === undefined ? {} : { notices: firstProblems(outcome.notices) }),
    ...(outcome.tests === undefined ? {} : { tests: outcome.tests }),
    ...(outcome.coverage === undefined ? {} : { coverage: outcome.coverage }),
  };
}

export function verdict(problems: readonly string[], checked: readonly string[], noun: string): Outcome {
  const count = `${String(checked.length)} file${checked.length === 1 ? "" : "s"}`;
  return {
    status: problems.length === 0 ? "passed" : "failed",
    checkedFiles: checked,
    detail:
      problems.length === 0
        ? `${count} checked, no ${noun}`
        : `${String(problems.length)} ${noun} in ${count}`,
    problems,
  };
}
