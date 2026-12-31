import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

/** The script decides whether a job may be skipped, so it is run for real: a real repo, a stand-in `gh`. */
const SCRIPT = join(import.meta.dirname, "../../../scripts/wp/changed-since-green.sh");
const repo = mkdtempSync(join(tmpdir(), "wp-green-"));
/** A git hook sets GIT_DIR, which would point every command here at the real repository. */
const clean = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
) as NodeJS.ProcessEnv;
const git = (...args: string[]): string =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], {
    cwd: repo,
    encoding: "utf8",
    env: clean,
  }).trim();

function commit(file: string): string {
  writeFileSync(join(repo, file), `${file}\n`);
  git("add", file);
  git("commit", "--quiet", "--no-verify", "--message", file);
  return git("rev-parse", "HEAD");
}

git("init", "--quiet");
const beforeClient = commit("start");
const withClient = commit("client");
commit("other");

afterAll(() => {
  rmSync(repo, { recursive: true, force: true });
});

/** `answer` is what the stand-in prints for the last green commit; `code` its exit code. */
function onPush(
  answer: string,
  code = 0,
  ref = "refs/heads/main",
  more: Readonly<Record<string, string>> = {},
): string {
  const gh = join(repo, "gh");
  writeFileSync(gh, `#!/bin/sh\necho "$@" > asked\necho '${answer}'\nexit ${String(code)}\n`);
  chmodSync(gh, 0o755);
  return execFileSync("bash", [SCRIPT, "client"], {
    cwd: repo,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    env: {
      ...clean,
      PATH: `${repo}:${process.env["PATH"] ?? ""}`,
      GITHUB_EVENT_NAME: "push",
      GITHUB_REF: ref,
      GITHUB_REPOSITORY: "owner/repo",
      ...more,
    },
  }).trim();
}

describe("whether files changed since the last green run of main", () => {
  it("says no only when the green commit has the same files", () => {
    expect(onPush(withClient)).toBe("changed=false");
    expect(onPush(beforeClient)).toBe("changed=true");
  });

  it.each([
    ["the API does not answer", '{"message":"Not Found"}', 1],
    ["there is no green run", "", 0],
    ["the commit is not in the history", "0".repeat(40), 0],
  ])("says yes when %s", (_case, answer, code) => {
    expect(onPush(answer, code)).toBe("changed=true");
  });

  it("asks for the green runs of ci, or of the workflow that is named", () => {
    onPush(withClient);
    expect(readFileSync(join(repo, "asked"), "utf8")).toContain("/workflows/ci.yml/runs?");

    onPush(withClient, 0, "refs/heads/main", { GREEN_WORKFLOW: "wp-visual.yml" });
    expect(readFileSync(join(repo, "asked"), "utf8")).toContain("/workflows/wp-visual.yml/runs?");
  });

  it("says yes for a push anywhere but main", () => {
    expect(onPush(withClient, 0, "refs/heads/other")).toBe("changed=true");
  });
});
