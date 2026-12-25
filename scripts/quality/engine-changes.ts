import { appendFile } from "node:fs/promises";
import { engineChanged } from "./lib/engine-changes.ts";
import { say, shout } from "./lib/output.ts";
import { TOOLING_ROOT } from "./steps/context.ts";

/** Tells ci.yml whether to run the engine builds; wp-gate then requires them to succeed. */
async function main(): Promise<void> {
  const output = process.env["GITHUB_OUTPUT"];
  if (output === undefined || output === "") throw new Error("GITHUB_OUTPUT is not set");
  const changed = await engineChanged(TOOLING_ROOT, process.env["BASE_SHA"] ?? "");
  await appendFile(output, `changed=${String(changed)}\n`);
  say(changed ? "Engine files changed: the engine builds run." : "No engine file changed.");
}

main().catch((error: unknown) => {
  shout(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exitCode = 1;
});
