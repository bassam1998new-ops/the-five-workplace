import { listRepoFiles } from "../lib/files.ts";
import { evaluateGuard } from "../lib/guard-rules.ts";
import { appCodeIn } from "../lib/paths.ts";
import { readResults, resultsDir } from "../lib/results.ts";
import { rustCrates } from "./rust.ts";
import type { Step } from "./context.ts";

/** Fails an empty pass: a green check that looked at no app code although app code exists. */
export const guard: Step = async (context) => {
  const files = await listRepoFiles(context.root);
  const results = (await readResults(resultsDir(context.root))).filter((result) => result.id !== "guard");
  const crates = await rustCrates(context.root);
  const verdict = evaluateGuard({
    results,
    armed: context.armed ?? results.map((result) => result.id),
    appCode: appCodeIn(files),
    crates: crates.map((crate) => crate.name),
  });
  return {
    status: verdict.ok ? "passed" : "failed",
    checkedFiles: results.map((result) => `.quality/results/${result.id}.json`),
    detail: verdict.detail,
    problems: verdict.problems,
  };
};
