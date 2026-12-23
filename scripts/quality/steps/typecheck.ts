import { isAbsolute } from "node:path";
import { runCommand } from "../lib/exec.ts";
import { toRepoPath } from "../lib/files.ts";
import { bin, verdict, type Step } from "./context.ts";

export const typecheck: Step = async (context) => {
  const run = await runCommand(
    bin("tsc"),
    ["--noEmit", "--pretty", "false", "--listFiles", "-p", "tsconfig.json"],
    {
      cwd: context.root,
    },
  );
  const lines = run.stdout.split(/\r?\n/u).filter((line) => line.length > 0);
  const checked = lines
    .filter((line) => isAbsolute(line) && !line.includes("/node_modules/"))
    .map((line) => toRepoPath(context.root, line));
  const problems = lines.filter((line) => / error TS\d+:/u.test(line));
  if (run.exitCode !== 0 && problems.length === 0) problems.push(run.stderr.trim() || run.stdout.trim());
  return verdict(problems, checked, "type errors");
};
