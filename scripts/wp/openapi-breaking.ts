// Usage: node scripts/wp/openapi-breaking.ts [base-commit]. Needs oasdiff on the PATH (wp-api.yml).
import { join } from "node:path";
import { runCommand } from "../quality/lib/exec.ts";
import { say } from "../quality/lib/output.ts";
import { breakingChanges } from "./lib/openapi-breaking.ts";

const root = join(import.meta.dirname, "..", "..");

const { exitCode, report } = await breakingChanges({
  root,
  base: process.argv[2] ?? "origin/main",
  oasdiff: (args) => runCommand("oasdiff", args, { cwd: root, echo: true }),
  summaryFile: process.env["GITHUB_STEP_SUMMARY"],
});
say(report);
process.exitCode = exitCode;
