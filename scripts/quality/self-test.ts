import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { globSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { parse as parseToml, stringify } from "smol-toml";
import { runCommand } from "./lib/exec.ts";
import { say, shout } from "./lib/output.ts";
import { FIXTURES_ROOT, RUST_WORKSPACE_DIR } from "./lib/paths.ts";
import { writeResult, type StepResult } from "./lib/results.ts";
import { CASES, type SelfTestCase } from "./self-test-cases.ts";
import { runStep, TOOLING_ROOT, type StepContext } from "./steps/context.ts";
import { SELF_TEST_ID, stepById } from "./steps/registry.ts";

/**
 * Runs every check on its samples. The self-test fails when a check passes a bad sample, fails it
 * for some other rule than the one it was written for, or fails a good sample.
 */

const RUST_CONFIG = ["Cargo.toml", "rust-toolchain.toml", "rustfmt.toml", "clippy.toml", "deny.toml"];

interface CaseOutcome {
  readonly testCase: SelfTestCase;
  readonly result: StepResult;
  readonly ok: boolean;
  readonly evidence: string;
}

/** Cargo refuses a workspace that lists a member folder it cannot find, and the copy has only the sample. */
async function keepOnlySampleMembers(manifest: string): Promise<void> {
  const settings = parseToml(await readFile(manifest, "utf8")) as { workspace: { members: string[] } };
  settings.workspace.members = ["crates/*"];
  await writeFile(manifest, stringify(settings));
}

/** A throwaway copy of the real engine workspace config holding just the sample crate. */
async function rustWorkspace(sampleDir: string, scratch: string, needsLock: boolean): Promise<string> {
  const root = await mkdtemp(join(scratch, "rust-"));
  const workspace = join(root, RUST_WORKSPACE_DIR);
  await mkdir(join(workspace, "crates"), { recursive: true });
  for (const file of RUST_CONFIG)
    await cp(join(TOOLING_ROOT, RUST_WORKSPACE_DIR, file), join(workspace, file));
  await keepOnlySampleMembers(join(workspace, "Cargo.toml"));
  await cp(sampleDir, join(workspace, "crates", basename(sampleDir)), { recursive: true });
  if (needsLock) {
    const lock = await runCommand("cargo", ["generate-lockfile", "--offline"], { cwd: workspace });
    if (lock.exitCode !== 0) throw new Error(`cargo generate-lockfile failed: ${lock.stderr}`);
  }
  return root;
}

/** A throwaway project holding the sample under the real Vitest settings, so the real bars judge it. */
async function vitestProject(sampleDir: string, scratch: string): Promise<string> {
  const root = await mkdtemp(join(scratch, "vitest-"));
  await cp(sampleDir, root, { recursive: true });
  await cp(join(TOOLING_ROOT, "vitest.config.ts"), join(root, "vitest.config.ts"));
  await writeFile(join(root, "package.json"), JSON.stringify({ type: "module" }));
  await symlink(join(TOOLING_ROOT, "node_modules"), join(root, "node_modules"), "dir");
  return root;
}

/** The repo's jscpd settings, minus the one line that skips the samples. */
async function jscpdConfigWithSamples(scratch: string): Promise<string> {
  const config = JSON.parse(await readFile(join(TOOLING_ROOT, ".jscpd.json"), "utf8")) as {
    ignore: string[];
  };
  const path = join(scratch, "jscpd.json");
  const ignore = config.ignore.filter((pattern) => !pattern.startsWith(FIXTURES_ROOT));
  await writeFile(path, JSON.stringify({ ...config, ignore }));
  return path;
}

async function contextFor(testCase: SelfTestCase, scratch: string): Promise<StepContext> {
  const sample = `${FIXTURES_ROOT}${testCase.sample}`;
  const base = { root: TOOLING_ROOT, files: [sample], withFixtures: true };
  switch (testCase.check) {
    case "knip":
      return { ...base, root: join(TOOLING_ROOT, sample), files: null };
    case "dupes":
      return {
        ...base,
        files: globSync(`${sample}/**/*.ts`, { cwd: TOOLING_ROOT }).sort(),
        configOverride: await jscpdConfigWithSamples(scratch),
      };
    case "test":
      return { ...base, root: await vitestProject(join(TOOLING_ROOT, sample), scratch), files: null };
    case "rust": {
      const tools = testCase.rustTools ?? [];
      const needsLock = tools.includes("clippy") || tools.includes("test");
      const root = await rustWorkspace(join(TOOLING_ROOT, sample), scratch, needsLock);
      return { ...base, root, files: null, rustTools: tools };
    }
    case "lint":
    case "stubs":
    case "comments":
    case "deps":
      return base;
  }
}

function judge(testCase: SelfTestCase, result: StepResult): CaseOutcome {
  const mentioned =
    testCase.mention === undefined
      ? undefined
      : result.problems.find((line) => line.includes(testCase.mention ?? ""));
  if (testCase.expect === "pass") {
    const ok = result.status === "passed";
    return { testCase, result, ok, evidence: ok ? result.detail : (result.problems[0] ?? result.detail) };
  }
  const ok = result.status === "failed" && mentioned !== undefined;
  const evidence =
    mentioned ??
    `expected a failure mentioning "${testCase.mention ?? ""}", got ${result.status}: ${result.problems.slice(0, 3).join(" | ") || result.detail}`;
  return { testCase, result, ok, evidence };
}

async function runCase(testCase: SelfTestCase, scratch: string): Promise<CaseOutcome> {
  const step = stepById(testCase.check);
  if (step === undefined) throw new Error(`No check named ${testCase.check}`);
  return judge(testCase, await runStep(step, await contextFor(testCase, scratch)));
}

async function main(): Promise<number> {
  const started = performance.now();
  const scratch = await mkdtemp(join(tmpdir(), "wp-checks-self-test-"));
  process.env["CARGO_TARGET_DIR"] = join(scratch, "target");
  const outcomes: CaseOutcome[] = [];
  try {
    for (const testCase of CASES) {
      const outcome = await runCase(testCase, scratch);
      outcomes.push(outcome);
      const verdict = outcome.ok ? "ok  " : "FAIL";
      say(
        `${verdict} ${testCase.expect === "fail" ? "bad " : "good"} ${testCase.check.padEnd(8)} ${testCase.sample}: ${outcome.evidence}`,
      );
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
  const badCount = CASES.filter((testCase) => testCase.expect === "fail").length;
  const wrong = outcomes.filter((outcome) => !outcome.ok);
  const result: StepResult = {
    id: SELF_TEST_ID,
    title: "Self-test of the checks",
    status: wrong.length === 0 ? "passed" : "failed",
    durationMs: Math.round(performance.now() - started),
    files: { app: 0, tooling: new Set(CASES.map((testCase) => testCase.sample)).size },
    detail: `${String(badCount - wrong.filter((o) => o.testCase.expect === "fail").length)} of ${String(badCount)} bad samples failed on their rule; ${String(CASES.length - badCount - wrong.filter((o) => o.testCase.expect === "pass").length)} of ${String(CASES.length - badCount)} good samples passed`,
    problems: wrong.map(
      (outcome) => `${outcome.testCase.check} ${outcome.testCase.sample}: ${outcome.evidence}`,
    ),
  };
  await writeResult(TOOLING_ROOT, result);
  say(result.detail);
  return wrong.length === 0 ? 0 : 1;
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error: unknown) => {
    shout(error instanceof Error ? (error.stack ?? error.message) : String(error));
    process.exitCode = 2;
  },
);
