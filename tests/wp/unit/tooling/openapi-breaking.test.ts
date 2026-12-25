import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { runCommand } from "../../../../scripts/quality/lib/exec";
import { breakingChanges, type Oasdiff } from "../../../../scripts/wp/lib/openapi-breaking";

const PLAIN = "info: { title: a }\n";
const FROZEN = "info: { title: a, x-wp-frozen: true }\n";

/** Stands for the oasdiff binary, which only CI installs: findings exit 1 only with --fail-on. */
const found: Oasdiff = (args) =>
  Promise.resolve({ exitCode: args.includes("--fail-on") ? 1 : 0, stdout: "1 breaking change", stderr: "" });
const broken: Oasdiff = () => Promise.resolve({ exitCode: 127, stdout: "", stderr: "oasdiff: not found" });

describe("the breaking-change report", () => {
  let root = "";

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  async function repository(base: string | null, head: string): Promise<void> {
    root = await mkdtemp(join(tmpdir(), "wp-breaking-"));
    await mkdir(join(root, "openapi"));
    const git = (...args: string[]) =>
      runCommand("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: root });
    await git("init", "--quiet");
    if (base !== null) await writeFile(join(root, "openapi", "workplace.v1.yaml"), base);
    await git("add", "--all");
    await git("commit", "--quiet", "--allow-empty", "--message", "base");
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
});
