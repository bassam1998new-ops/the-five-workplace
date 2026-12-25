import { mkdtemp, rename, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { engineChanged, jobBlock, withoutGitVariables } from "../../scripts/quality/lib/engine-changes.ts";
import { runCommand } from "../../scripts/quality/lib/exec.ts";
import { writeIn } from "./fixtures.ts";

const workflow = (checksTimeout: number, engineCondition: string): string =>
  [
    "jobs:",
    "  checks:",
    `    timeout-minutes: ${String(checksTimeout)}`,
    "",
    "  engine:",
    `    if: ${engineCondition}`,
    "",
    "  wp-gate:",
    "    runs-on: ubuntu-latest",
    "",
  ].join("\n");

let root: string;
let base: string;

async function git(...args: string[]): Promise<string> {
  const identity = [
    "-c",
    "user.name=Test",
    "-c",
    "user.email=test@example.com",
    "-c",
    "commit.gpgsign=false",
  ];
  const run = await runCommand("git", [...identity, ...args], {
    cwd: root,
    env: withoutGitVariables(process.env),
  });
  if (run.exitCode !== 0) throw new Error(run.stderr);
  return run.stdout.trim();
}

const write = (path: string, text: string): Promise<void> => writeIn(root, path, text);

async function commit(): Promise<string> {
  await git("add", "--all");
  await git("commit", "--quiet", "--message", "change");
  return git("rev-parse", "HEAD");
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "wp-engine-changes-"));
  await git("init", "--quiet");
  await write(".github/workflows/ci.yml", workflow(15, "changed"));
  await write("engine/Cargo.toml", "[workspace]\n");
  base = await commit();
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(root, { recursive: true, force: true });
});

describe("whether the engine has to be built", () => {
  it.each(["engine/crates/a/src/lib.rs", "assets/office/desk.glb", ".github/workflows/wp-engine.yml"])(
    "builds when %s changes",
    async (path) => {
      await write(path, "changed\n");
      await commit();

      expect(await engineChanged(root, base)).toBe(true);
    },
  );

  it("does not build for other files", async () => {
    await write("app/page.tsx", "changed\n");
    await write("docs/engine/notes.md", "changed\n");
    await commit();

    expect(await engineChanged(root, base)).toBe(false);
  });

  it("builds when a file is moved out of the engine", async () => {
    await rename(join(root, "engine/Cargo.toml"), join(root, "Cargo.toml"));
    await commit();

    expect(await engineChanged(root, base)).toBe(true);
  });

  it("builds when an engine job of ci.yml changes, and not when only another job does", async () => {
    await write(".github/workflows/ci.yml", workflow(20, "changed"));
    await commit();
    expect(await engineChanged(root, base)).toBe(false);

    await write(".github/workflows/ci.yml", workflow(20, "never"));
    await commit();
    expect(await engineChanged(root, base)).toBe(true);
  });

  it.each(["", "0".repeat(40)])("builds when there is no commit to compare with (%j)", async (none) => {
    expect(await engineChanged(root, none)).toBe(true);
  });

  it("reads the folder it is given even inside a git hook, which exports GIT_DIR", async () => {
    vi.stubEnv("GIT_DIR", join(root, "elsewhere"));

    expect(await engineChanged(root, base)).toBe(false);
  });

  it("fails instead of guessing when the commit to compare with is missing", async () => {
    await expect(engineChanged(root, "1".repeat(40))).rejects.toThrow("git diff");
  });
});

describe("a job's lines", () => {
  it("ends where the next job starts", () => {
    expect(jobBlock(workflow(15, "changed"), "engine")).toBe("  engine:\n    if: changed");
  });

  it("is empty for a job the workflow does not have", () => {
    expect(jobBlock(workflow(15, "changed"), "build")).toBe("");
  });
});
