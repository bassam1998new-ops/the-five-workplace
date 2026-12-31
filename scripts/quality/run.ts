import { parseArgs } from "node:util";
import { say, shout } from "./lib/output.ts";
import { writeResult, type StepResult } from "./lib/results.ts";
import { runStep, TOOLING_ROOT, type StepContext, type StepDefinition } from "./steps/context.ts";
import { GUARD, SELF_TEST_ID, STEPS, stepById } from "./steps/registry.ts";

const USAGE = `Usage: node scripts/quality/run.ts <check...|all> [--with-self-test]
       node scripts/quality/run.ts <check> --files <path...>
Checks: ${[...STEPS, GUARD].map((step) => step.id).join(", ")}
--files           check only the repo-relative files that follow (git hooks); results are not saved
--with-self-test  the guard also expects the ${SELF_TEST_ID} result (CI)`;

function line(result: StepResult): string {
  const files = `${String(result.files.app)} app / ${String(result.files.tooling)} other files`;
  return `${result.status.toUpperCase().padEnd(7)} ${result.title}: ${result.detail} (${files}, ${String(result.durationMs)} ms)`;
}

function chosenSteps(names: readonly string[]): StepDefinition[] {
  if (names.includes("all")) return [...STEPS, GUARD];
  return names.map((name) => {
    const step = stepById(name);
    if (step === undefined) throw new Error(`Unknown check "${name}".\n${USAGE}`);
    return step;
  });
}

interface Command {
  readonly steps: readonly StepDefinition[];
  readonly files: readonly string[] | null;
  readonly armed: readonly string[];
}

function parseCommand(): Command {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { files: { type: "boolean" }, "with-self-test": { type: "boolean" } },
  });
  const [first, ...rest] = positionals;
  if (first === undefined) throw new Error(USAGE);
  const files = values.files === true ? rest : null;
  const selfTest = values["with-self-test"] === true ? [SELF_TEST_ID] : [];
  return {
    steps: chosenSteps(files === null ? positionals : [first]),
    files,
    armed: [...STEPS.map((step) => step.id), ...selfTest],
  };
}

async function main(): Promise<number> {
  const { steps, files, armed } = parseCommand();
  if (files?.length === 0) return 0;
  let failed = 0;
  for (const step of steps) {
    if (step.id === GUARD.id && files !== null) continue;
    const context: StepContext = { root: TOOLING_ROOT, files, withFixtures: false, armed };
    const result = await runStep(step, context);
    if (files === null) await writeResult(TOOLING_ROOT, result);
    say(line(result));
    for (const problem of result.problems) say(`        ${problem}`);
    for (const notice of result.notices ?? []) say(`        waits for a task: ${notice}`);
    if (result.status === "failed") failed += 1;
  }
  return failed === 0 ? 0 : 1;
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error: unknown) => {
    shout(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
  },
);
