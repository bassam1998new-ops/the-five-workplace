import { runCommand } from "../../quality/lib/exec.ts";

/**
 * A git hook exports `GIT_DIR` and friends, which point git at the hook's repository whatever the
 * working folder is. Without them, git works on the repository it is run in.
 */
export function withoutGitVariables(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  // spawn leaves out a variable whose value is undefined.
  const dropped = Object.keys(env).filter((name) => name.startsWith("GIT_"));
  return { ...env, ...Object.fromEntries(dropped.map((name) => [name, undefined])) };
}

async function git(root: string, args: readonly string[]): Promise<string> {
  const result = await runCommand("git", args, { cwd: root, env: withoutGitVariables() });
  if (result.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr.trim()}`);
  return result.stdout;
}

/** The text of a file at the commit `base`, or null when that commit does not have it. */
export async function fileAtBase(root: string, base: string, file: string): Promise<string | null> {
  // An unknown commit must fail here; a known one without the file has nothing to compare.
  await git(root, ["rev-parse", "--verify", "--quiet", `${base}^{commit}`]);
  const listed = await git(root, ["ls-tree", "--name-only", base, "--", file]);
  return listed === "" ? null : git(root, ["show", `${base}:${file}`]);
}
