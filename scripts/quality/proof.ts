import { appendFile, readFile } from "node:fs/promises";
import { findIssueReference, upsertChecksComment } from "./lib/github.ts";
import { say, shout } from "./lib/output.ts";
import { readResults, resultsDir } from "./lib/results.ts";
import { renderSummary } from "./lib/summary.ts";
import { TOOLING_ROOT } from "./steps/context.ts";

/**
 * The proof of the checks: the job summary, and one "Automatic checks for <sha>" comment on the
 * issue the pull request or commit names as "(#N)". Builders link that comment in their proof of done.
 */

interface PullRequestEvent {
  readonly pull_request?: {
    readonly title?: string;
    readonly body?: string | null;
    readonly head?: { readonly sha?: string; readonly repo?: { readonly full_name?: string } | null };
  };
  readonly head_commit?: { readonly message?: string } | null;
}

function env(name: string): string | null {
  const value = process.env[name];
  return value === undefined || value === "" ? null : value;
}

async function readEvent(): Promise<PullRequestEvent> {
  const path = env("GITHUB_EVENT_PATH");
  return path === null ? {} : (JSON.parse(await readFile(path, "utf8")) as PullRequestEvent);
}

function runUrl(): string | null {
  const server = env("GITHUB_SERVER_URL");
  const repository = env("GITHUB_REPOSITORY");
  const run = env("GITHUB_RUN_ID");
  return server === null || repository === null || run === null
    ? null
    : `${server}/${repository}/actions/runs/${run}`;
}

function issueOf(event: PullRequestEvent): number | null {
  const pull = event.pull_request;
  return findIssueReference(pull?.title ?? "", pull?.body ?? "", event.head_commit?.message ?? "");
}

function fromFork(event: PullRequestEvent, repository: string): boolean {
  const head = event.pull_request?.head?.repo?.full_name;
  return head !== undefined && head !== repository;
}

async function commentOnIssue(event: PullRequestEvent, summary: string): Promise<void> {
  const issue = issueOf(event);
  const token = env("GITHUB_TOKEN");
  const repository = env("GITHUB_REPOSITORY");
  if (issue === null || token === null || repository === null) {
    say("No issue named as (#N) in the pull request or commit: the summary is in the job summary only.");
    return;
  }
  if (fromFork(event, repository)) {
    say(`Pull request from a fork: GitHub gives it no write token, so no comment on #${String(issue)}.`);
    return;
  }
  const apiUrl = env("GITHUB_API_URL") ?? "https://api.github.com";
  await upsertChecksComment({ token, repository, apiUrl }, issue, summary);
  say(`Updated the automatic checks comment on #${String(issue)}.`);
}

async function main(): Promise<void> {
  const event = await readEvent();
  const results = await readResults(resultsDir(TOOLING_ROOT));
  if (results.length === 0) throw new Error("No check results in .quality/results; nothing to prove.");
  const guard = results.find((result) => result.id === "guard");
  const sha = event.pull_request?.head?.sha ?? env("GITHUB_SHA") ?? "local";
  const summary = renderSummary(results, {
    sha,
    runUrl: runUrl(),
    guardLine: guard === undefined ? "**the guard did not run**" : `${guard.status}: ${guard.detail}`,
  });
  say(summary);
  const stepSummary = env("GITHUB_STEP_SUMMARY");
  if (stepSummary !== null) await appendFile(stepSummary, summary);
  if (env("GITHUB_ACTIONS") === "true") await commentOnIssue(event, summary);
}

main().catch((error: unknown) => {
  shout(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exitCode = 1;
});
