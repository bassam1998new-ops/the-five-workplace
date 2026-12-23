import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runCommand } from "../../scripts/quality/lib/exec.ts";
import { listRepoFiles, toRepoPath } from "../../scripts/quality/lib/files.ts";
import { appCodeIn, countByArea, isFixture } from "../../scripts/quality/lib/paths.ts";
import { firstProblems, readResults, resultsDir, writeResult } from "../../scripts/quality/lib/results.ts";
import { REPO_ROOT } from "./fixtures.ts";

describe("paths", () => {
  it("counts app files apart from the rest", () => {
    expect(
      countByArea(["lib/wp/chat/domain/a.ts", "tests/wp/unit/a.test.ts", "scripts/quality/run.ts"]),
    ).toEqual({
      app: 2,
      tooling: 1,
    });
  });

  it("counts app code by kind and ignores config and docs", () => {
    const paths = [
      "app/wp/page.tsx",
      "engine/crates/a/src/lib.rs",
      "supabase/migrations/1_wp_a.sql",
      "engine/Cargo.toml",
      "docs/a.ts",
    ];
    expect(appCodeIn(paths)).toEqual({ typescript: 1, rust: 1, sql: 1 });
    expect(isFixture("tooling/quality-fixtures/bad/any.ts")).toBe(true);
  });
});

describe("results", () => {
  it("writes and reads results, and refuses a broken one", async () => {
    const root = await mkdtemp(join(tmpdir(), "wp-results-"));
    const result = {
      id: "lint",
      title: "Lint",
      status: "passed",
      durationMs: 1,
      files: { app: 0, tooling: 1 },
      detail: "",
      problems: [],
    } as const;
    await writeResult(root, result);
    await expect(readResults(resultsDir(root))).resolves.toEqual([result]);
    await writeFile(join(resultsDir(root), "zz.json"), "{}");
    await expect(readResults(resultsDir(root))).rejects.toThrow(/Not a check result/u);
    await expect(readResults(join(root, "missing"))).resolves.toEqual([]);
  });

  it("keeps the first problems and counts the rest", () => {
    expect(firstProblems(["a", "b", "c"], 2)).toEqual(["a", "b", "... and 1 more"]);
    expect(firstProblems(["a"], 2)).toEqual(["a"]);
  });
});

describe("files and commands", () => {
  it("lists repo files with forward slashes", async () => {
    const files = await listRepoFiles(REPO_ROOT);
    expect(files).toContain("scripts/quality/run.ts");
    expect(files.some((path) => path.startsWith("node_modules/"))).toBe(false);
    expect(toRepoPath(REPO_ROOT, join(REPO_ROOT, "a", "b.ts"))).toBe("a/b.ts");
  });

  it("captures output and reports a missing program as exit 127", async () => {
    await expect(runCommand("node", ["-e", "process.stdout.write('hi')"])).resolves.toMatchObject({
      exitCode: 0,
      stdout: "hi",
    });
    await expect(runCommand("no-such-program-wp", [])).resolves.toMatchObject({ exitCode: 127 });
  });
});
