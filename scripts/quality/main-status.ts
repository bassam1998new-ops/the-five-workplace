import {
  closeIssue,
  commentOnIssue,
  createIssue,
  ensureLabel,
  openIssuesWithLabel,
  type GitHubContext,
} from "./lib/github.ts";
import { failingChecks } from "./lib/failing.ts";
import { say, shout } from "./lib/output.ts";
import { trackOutsideNews } from "./lib/outside-news.ts";
import { readResults, resultsDir, type StepResult } from "./lib/results.ts";
import { TOOLING_ROOT } from "./steps/context.ts";

/**
 * After every push to main: when a check failed, open (or add to) the one issue labelled
 * main-is-red; when every check passed, close it. AGENTS.md says who fixes a red main.
 * Small warnings about packages go to an issue of their own.
 */

const LABEL = "main-is-red";

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") throw new Error(`${name} is not set`);
  return value;
}

function report(failing: readonly string[]): string {
  const sha = required("GITHUB_SHA");
  const actor = required("GITHUB_ACTOR");
  const run = `${required("GITHUB_SERVER_URL")}/${required("GITHUB_REPOSITORY")}/actions/runs/${required("GITHUB_RUN_ID")}`;
  return [
    `main is red at ${sha}, pushed by @${actor}.`,
    "",
    `Failing checks: ${failing.length === 0 ? "a job failed before it wrote a result" : failing.join(", ")}.`,
    `Run: ${run}`,
    "",
    'Whoever pushed this commit fixes it or reverts it in the next pull request. Others merge only that fix on top of a red main (AGENTS.md, "Main must stay green").',
  ].join("\n");
}

async function trackRedMain(context: GitHubContext, results: readonly StepResult[]): Promise<void> {
  const gateFailed = required("WP_GATE_RESULT") !== "success";
  const failing = failingChecks(results, required("WP_GATE_JOBS"));
  const open = await openIssuesWithLabel(context, LABEL);
  if (gateFailed || failing.length > 0) {
    await ensureLabel(context, LABEL, "A check failed on main; fix it or revert it first");
    const body = report(failing);
    const [existing] = open;
    if (existing === undefined) {
      await createIssue(context, {
        title: `main is red at ${required("GITHUB_SHA").slice(0, 7)}`,
        body,
        labels: [LABEL],
      });
    } else {
      await commentOnIssue(context, existing, body);
    }
    say("main is red: the main-is-red issue is open.");
    return;
  }
  for (const issue of open) {
    await commentOnIssue(context, issue, `main is green again at ${required("GITHUB_SHA")}.`);
    await closeIssue(context, issue);
  }
  say(
    open.length === 0
      ? "main is green."
      : `main is green again: closed ${open.map((n) => `#${String(n)}`).join(", ")}.`,
  );
}

async function main(): Promise<void> {
  const context: GitHubContext = {
    token: required("GITHUB_TOKEN"),
    repository: required("GITHUB_REPOSITORY"),
    apiUrl: process.env["GITHUB_API_URL"] ?? "https://api.github.com",
  };
  const results = await readResults(resultsDir(TOOLING_ROOT));
  await trackRedMain(context, results);
  say(await trackOutsideNews(context, results));
}

main().catch((error: unknown) => {
  shout(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exitCode = 1;
});
