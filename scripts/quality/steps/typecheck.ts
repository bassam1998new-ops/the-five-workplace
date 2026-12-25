import { isAbsolute } from "node:path";
import { runCommand } from "../lib/exec.ts";
import { toRepoPath } from "../lib/files.ts";
import { bin, verdict, type Step } from "./context.ts";

/**
 * The app is bundled by Next.js; the scripts run in Node as they are. Each has its own module
 * resolution, so an import that only one of them can resolve fails where it would break.
 */
const PROJECTS = ["tsconfig.json", "scripts/tsconfig.json"];

interface ProjectCheck {
  readonly checked: readonly string[];
  readonly problems: readonly string[];
}

async function checkProject(root: string, project: string): Promise<ProjectCheck> {
  const run = await runCommand(
    bin("tsc"),
    ["--noEmit", "--incremental", "false", "--pretty", "false", "--listFiles", "-p", project],
    { cwd: root },
  );
  const lines = run.stdout.split(/\r?\n/u).filter((line) => line.length > 0);
  const problems = lines.filter((line) => / error TS\d+:/u.test(line));
  if (run.exitCode !== 0 && problems.length === 0) problems.push(run.stderr.trim() || run.stdout.trim());
  return {
    checked: lines
      .filter((line) => isAbsolute(line) && !/\/(?:node_modules|\.next)\//u.test(line))
      .map((line) => toRepoPath(root, line)),
    problems,
  };
}

export const typecheck: Step = async (context) => {
  // Next.js writes the types of its pages, layouts and routes to .next/types; a fresh checkout has none.
  const typegen = await runCommand(bin("next"), ["typegen"], { cwd: context.root });
  if (typegen.exitCode !== 0)
    return verdict([typegen.stderr.trim() || typegen.stdout.trim()], [], "type errors");
  const checks = await Promise.all(PROJECTS.map((project) => checkProject(context.root, project)));
  const checked = new Set(checks.flatMap((check) => check.checked));
  const problems = new Set(checks.flatMap((check) => check.problems));
  return verdict([...problems], [...checked].sort(), "type errors");
};
