import { runCommand } from "./exec.ts";

const CI_WORKFLOW = ".github/workflows/ci.yml";

/** The jobs of ci.yml that decide about and start the engine builds. */
const CI_ENGINE_JOBS = ["engine-changes", "engine"] as const;

const ENGINE_FILE = /^(?:engine\/|assets\/office\/|\.github\/workflows\/wp-engine\.yml$)/u;

/** The lines of one job in a workflow, or nothing when the workflow has no such job. */
export function jobBlock(workflow: string, job: string): string {
  const lines = workflow.split("\n");
  const start = lines.indexOf(`  ${job}:`);
  if (start === -1) return "";
  const length = lines.slice(start + 1).findIndex((line) => /^ {0,2}[^\s#]/u.test(line));
  return lines
    .slice(start, length === -1 ? lines.length : start + 1 + length)
    .join("\n")
    .trimEnd();
}

/** A git hook exports GIT_DIR and friends, which would point git away from the folder it is run in. */
export function withoutGitVariables(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const kept: NodeJS.ProcessEnv = { ...env };
  // A variable set to undefined is not passed to the child process.
  for (const name of Object.keys(kept)) if (name.startsWith("GIT_")) kept[name] = undefined;
  return kept;
}

async function git(root: string, args: readonly string[]): Promise<string> {
  const run = await runCommand("git", args, {
    cwd: root,
    env: withoutGitVariables(process.env),
  });
  if (run.exitCode !== 0) throw new Error(`git ${args.join(" ")} failed: ${run.stderr}`);
  return run.stdout;
}

/**
 * Whether the engine has to be built again for what changed since `base`. A run with no commit to
 * compare with (started by hand, or a branch's first push) builds it.
 */
export async function engineChanged(root: string, base: string): Promise<boolean> {
  if (!/^[0-9a-f]{40}$/u.test(base) || /^0+$/u.test(base)) return true;
  // Without rename detection, so a file moved out of the engine still counts.
  const diff = await git(root, ["diff", "--name-only", "--no-renames", "-z", base, "HEAD"]);
  const files = diff.split("\0");
  if (files.some((file) => ENGINE_FILE.test(file))) return true;
  if (!files.includes(CI_WORKFLOW)) return false;
  const before = await git(root, ["show", `${base}:${CI_WORKFLOW}`]);
  const after = await git(root, ["show", `HEAD:${CI_WORKFLOW}`]);
  return CI_ENGINE_JOBS.some((job) => jobBlock(before, job) !== jobBlock(after, job));
}
