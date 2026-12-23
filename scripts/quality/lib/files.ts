import { existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { runCommand } from "./exec.ts";

/**
 * Lists every file git knows about or would add (tracked plus untracked,
 * minus .gitignore), as repo-relative paths with forward slashes.
 */
export async function listRepoFiles(root: string): Promise<string[]> {
  const result = await runCommand("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], {
    cwd: root,
  });
  if (result.exitCode !== 0) {
    throw new Error(`git ls-files failed in ${root}: ${result.stderr.trim()}`);
  }
  const unique = new Set(
    result.stdout.split("\0").filter((path) => path.length > 0 && existsSync(join(root, path))),
  );
  return [...unique].sort();
}

/** Turns an absolute path into a repo-relative one with forward slashes. */
export function toRepoPath(root: string, absolutePath: string): string {
  return relative(root, absolutePath).split(sep).join("/");
}
