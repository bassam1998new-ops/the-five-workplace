import type { StepResult } from "./results.ts";

/** The `matrix` job of ci.yml: when it is red, its checks name themselves in their result files. */
const NAMED_BY_RESULTS = "checks";

/**
 * What a red main-is-red issue names: the failed checks that wrote a result, and every job of the
 * gate that did not succeed, because some jobs write no result. `needs` is GitHub's `toJSON(needs)`.
 */
export function failingChecks(results: readonly StepResult[], needs: string): string[] {
  const failed = results.filter((result) => result.status === "failed").map((result) => result.id);
  const jobs = Object.entries(JSON.parse(needs) as Record<string, { readonly result: string }>)
    .filter(([name, job]) => job.result !== "success" && !(name === NAMED_BY_RESULTS && failed.length > 0))
    .map(([name]) => name);
  return [...new Set([...failed, ...jobs])];
}
