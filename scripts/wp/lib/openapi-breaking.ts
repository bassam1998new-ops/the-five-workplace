import { appendFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runCommand, type CommandResult } from "../../quality/lib/exec.ts";
import { parseSpec, SPEC_FILE } from "./openapi.ts";

export type Oasdiff = (args: readonly string[]) => Promise<CommandResult>;

export interface BreakingInput {
  readonly root: string;
  /** The commit whose OpenAPI file the current one is compared with. */
  readonly base: string;
  readonly oasdiff: Oasdiff;
  readonly summaryFile: string | undefined;
}

export interface BreakingOutcome {
  readonly exitCode: number;
  readonly report: string;
}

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

async function baseSpec(root: string, base: string): Promise<string | null> {
  // An unknown commit must fail here; a known one without the file has nothing to compare.
  await git(root, ["rev-parse", "--verify", "--quiet", `${base}^{commit}`]);
  const listed = await git(root, ["ls-tree", "--name-only", base, "--", SPEC_FILE]);
  return listed === "" ? null : git(root, ["show", `${base}:${SPEC_FILE}`]);
}

/** Set by the v1 freeze (WP-9); read on both sides, so removing the flag cannot hide a break. */
function isFrozen(...specs: readonly string[]): boolean {
  return specs.some((spec) => parseSpec(spec).info?.["x-wp-frozen"] === true);
}

async function compare(input: BreakingInput, baseFile: string, frozen: boolean): Promise<BreakingOutcome> {
  const args = ["breaking", baseFile, join(input.root, SPEC_FILE)];
  // Without --fail-on, oasdiff exits 0 whatever it finds, so any other code means it could not run.
  const listed = await input.oasdiff([...args, "--format", "text"]);
  if (listed.exitCode !== 0) return { exitCode: listed.exitCode, report: listed.stderr || listed.stdout };
  const gate = frozen ? ["--fail-on", "ERR"] : [];
  const annotated = await input.oasdiff([...args, "--format", "githubactions", ...gate]);
  const found = listed.stdout.trim() || "No breaking changes.";
  return { exitCode: annotated.exitCode, report: annotated.exitCode > 1 ? annotated.stderr : found };
}

/** Reports the breaking changes since `base`: they fail the run only once the API is frozen. */
export async function breakingChanges(input: BreakingInput): Promise<BreakingOutcome> {
  const before = await baseSpec(input.root, input.base);
  let outcome: BreakingOutcome = {
    exitCode: 0,
    report: `No ${SPEC_FILE} at ${input.base}: nothing to compare.`,
  };
  if (before !== null) {
    const folder = await mkdtemp(join(tmpdir(), "wp-oasdiff-"));
    try {
      const baseFile = join(folder, "base.yaml");
      await writeFile(baseFile, before);
      const frozen = isFrozen(before, await readFile(join(input.root, SPEC_FILE), "utf8"));
      outcome = await compare(input, baseFile, frozen);
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  }
  if (input.summaryFile !== undefined) {
    const title = `## Breaking API changes since ${input.base}`;
    await appendFile(input.summaryFile, `${title}\n\n\`\`\`\n${outcome.report}\n\`\`\`\n`);
  }
  return outcome;
}
