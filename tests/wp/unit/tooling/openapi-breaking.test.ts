import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runCommand } from "../../../../scripts/quality/lib/exec";
import { withoutGitVariables } from "../../../../scripts/wp/lib/base-file";
import { breakingChanges, type Oasdiff } from "../../../../scripts/wp/lib/openapi-breaking";

const PLAIN = "info: { title: a }\n";
const FROZEN = "info: { title: a, x-wp-frozen: true }\n";

/** Stands for the oasdiff binary, which only CI installs: findings exit 1 only with --fail-on. */
const found: Oasdiff = (args) =>
  Promise.resolve({ exitCode: args.includes("--fail-on") ? 1 : 0, stdout: "1 breaking change", stderr: "" });
const broken: Oasdiff = () => Promise.resolve({ exitCode: 127, stdout: "", stderr: "oasdiff: not found" });

/** Always without the hook's variables, or the throwaway commands would hit the real repository. */
async function git(cwd: string, ...args: string[]): Promise<string> {
  const identity = ["-c", "user.name=t", "-c", "user.email=t@example.com"];
  const result = await runCommand("git", [...identity, ...args], { cwd, env: withoutGitVariables() });
  if (result.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${result.stderr}`);
  return result.stdout;
}

async function emptyRepository(): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), "wp-breaking-"));
  await git(folder, "init", "--quiet");
  await git(folder, "commit", "--quiet", "--allow-empty", "--message", "start");
  return folder;
}

describe("the breaking-change report", () => {
  let root = "";

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  });

  async function repository(base: string | null, head: string): Promise<void> {
    root = await emptyRepository();
    await mkdir(join(root, "openapi"));
    if (base !== null) await writeFile(join(root, "openapi", "workplace.v1.yaml"), base);
    await git(root, "add", "--all");
    await git(root, "commit", "--quiet", "--allow-empty", "--message", "base");
    await writeFile(join(root, "openapi", "workplace.v1.yaml"), head);
  }

  const report = (oasdiff: Oasdiff, base = "HEAD") =>
    breakingChanges({ root, base, oasdiff, summaryFile: join(root, "summary.md") });

  it("reports findings without failing, and writes them to the job summary", async () => {
    await repository(PLAIN, PLAIN);

    expect(await report(found)).toEqual({ exitCode: 0, report: "1 breaking change" });
    expect(await readFile(join(root, "summary.md"), "utf8")).toContain("1 breaking change");
  });

  it.each([
    ["new", PLAIN, FROZEN],
    ["base", FROZEN, PLAIN],
  ])("fails on findings once the %s file is frozen", async (_side, base, head) => {
    await repository(base, head);

    expect((await report(found)).exitCode).toBe(1);
  });

  it("fails when oasdiff cannot run", async () => {
    await repository(PLAIN, PLAIN);

    expect(await report(broken)).toEqual({ exitCode: 127, report: "oasdiff: not found" });
  });

  it("has nothing to compare when the base has no file", async () => {
    await repository(null, PLAIN);

    expect((await report(broken)).report).toContain("nothing to compare");
  });

  it("fails on a base commit that does not exist", async () => {
    await repository(PLAIN, PLAIN);

    await expect(report(found, "no-such-ref")).rejects.toThrow("git rev-parse");
  });

  it("leaves the repository a git hook points at alone", async () => {
    const hooked = await emptyRepository();
    const state = async () =>
      `${await git(hooked, "log", "--oneline")}${await git(hooked, "config", "core.bare")}`;
    const before = await state();
    vi.stubEnv("GIT_DIR", join(hooked, ".git"));

    await repository(PLAIN, PLAIN);
    expect((await report(found)).exitCode).toBe(0);

    expect(await state()).toBe(before);
    await rm(hooked, { recursive: true, force: true });
  });
});
