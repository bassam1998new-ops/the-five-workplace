// Usage: node scripts/wp/close-gate.ts --issue <n> [--dry-run], with GITHUB_TOKEN and GITHUB_REPOSITORY.
// Exit 0: the issue may stay as it is. 1: the proof fails, so the issue is reopened (--dry-run only
// says so). 2: the check could not finish, for example because GitHub did not answer.
import { parseArgs } from "node:util";
import { commentOnIssue, type GitHubContext } from "../quality/lib/github.ts";
import { say, shout } from "../quality/lib/output.ts";
import { appRepos, type Comment, everyPage, isTrusted, request } from "./lib/proof-github.ts";
import { recordedFailures } from "./lib/recorded-proof.ts";
import { STORY_HEADING, storyFailures } from "./lib/story-proof.ts";

const REVIEW_LABEL = "needs-review";
const ALLOWED_WITHOUT_PROOF = ["not_planned", "duplicate"];

interface Issue {
  readonly state: string;
  readonly state_reason: string | null;
  readonly labels: readonly { readonly name: string }[];
  readonly pull_request?: unknown;
}

/** The labels of an issue decide what closes it. Without one of these it needs no proof. */
function proofsNeeded(labels: readonly string[]): { story: boolean; part: boolean; recorded: boolean } {
  const isWorkplace = labels.includes("workplace-v2");
  const part = isWorkplace && labels.includes("wp:type-epic");
  return {
    story: isWorkplace && labels.includes("wp:type-story"),
    part,
    recorded: part || (isWorkplace && labels.includes("needs-recording")),
  };
}

function skipReason(issue: Issue, labels: readonly string[]): string | null {
  const { story, recorded } = proofsNeeded(labels);
  if (issue.pull_request !== undefined) return "it is a pull request";
  if (!story && !recorded) return "its labels ask for no proof";
  if (issue.state !== "closed") return "it is not closed";
  const reason = issue.state_reason ?? "completed";
  return ALLOWED_WITHOUT_PROOF.includes(reason) ? `it was closed as ${reason}` : null;
}

async function proofFailures(
  context: GitHubContext,
  issue: number,
  labels: readonly string[],
): Promise<string[]> {
  const { story, part, recorded } = proofsNeeded(labels);
  const all = (await everyPage(context, `/issues/${String(issue)}/comments`)) as Comment[];
  const comments = all.filter(isTrusted).map(({ body }) => body);
  const failures: string[] = [];
  if (story) {
    const proof = comments.findLast((body) => STORY_HEADING.test(body)) ?? null;
    const apps = appRepos(context).filter(({ label }) => labels.includes(label));
    failures.push(...(await storyFailures(context, issue, proof, apps)));
  }
  if (recorded) failures.push(...(await recordedFailures(context, { issue, isPart: part, comments })));
  return failures;
}

async function reopen(context: GitHubContext, issue: number, report: string): Promise<void> {
  const path = `/issues/${String(issue)}`;
  await request(context, path, { method: "PATCH", body: JSON.stringify({ state: "open" }) });
  await commentOnIssue(context, issue, report);
  // GitHub would silently create a label the repository lacks.
  if ((await request(context, `/labels/${REVIEW_LABEL}`)) === null) {
    throw new Error(`#${String(issue)} is reopened, but the label "${REVIEW_LABEL}" does not exist`);
  }
  await request(context, `${path}/labels`, {
    method: "POST",
    body: JSON.stringify({ labels: [REVIEW_LABEL] }),
  });
}

async function check(context: GitHubContext, issue: number, dryRun: boolean): Promise<number> {
  const found = (await request(context, `/issues/${String(issue)}`)) as Issue | null;
  if (found === null) throw new Error(`There is no issue #${String(issue)}`);
  const labels = found.labels.map((label) => label.name);
  const skipped = skipReason(found, labels);
  if (skipped !== null) {
    say(`#${String(issue)}: nothing to check, ${skipped}.`);
    return 0;
  }
  const failures = await proofFailures(context, issue, labels);
  if (failures.length === 0) {
    say(`#${String(issue)}: the proof passes; it stays closed.`);
    return 0;
  }
  const report = [
    "The close check reopened this issue: it was closed as completed, and its proof does not pass yet.",
    "",
    ...failures.map((failure) => `- ${failure}`),
    "",
    "The formats are in docs/DEFINITION-OF-READY-AND-DONE.md. Complete the proof and close the issue again; every close is checked. Something here cannot be done at all? Do not work around it: write it under `Not possible` (a story: `Not done or changed`) and ask the owner.",
  ].join("\n");
  say(`#${String(issue)}${dryRun ? " (dry run, nothing posted)" : ""}:\n${report}`);
  if (!dryRun) await reopen(context, issue, report);
  return 1;
}

export async function closeGate(
  args: readonly string[],
  env: Readonly<Record<string, string | undefined>>,
): Promise<number> {
  try {
    const { values } = parseArgs({
      args: [...args],
      options: { issue: { type: "string" }, "dry-run": { type: "boolean", default: false } },
    });
    const token = env["GITHUB_TOKEN"] ?? "";
    const repository = env["GITHUB_REPOSITORY"] ?? "";
    const issue = values.issue ?? "";
    if (token === "" || repository === "") throw new Error("GITHUB_TOKEN and GITHUB_REPOSITORY are needed");
    if (!/^[1-9]\d*$/u.test(issue)) throw new Error("--issue needs an issue number");
    const apiUrl = env["GITHUB_API_URL"] ?? "https://api.github.com";
    return await check({ token, repository, apiUrl }, Number(issue), values["dry-run"]);
  } catch (error: unknown) {
    shout(error instanceof Error ? (error.stack ?? error.message) : String(error));
    return 2;
  }
}

if (import.meta.main) process.exitCode = await closeGate(process.argv.slice(2), process.env);
