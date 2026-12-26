// Usage: node scripts/wp/close-gate.ts --issue <n> [--dry-run], with GITHUB_TOKEN and GITHUB_REPOSITORY.
// Exit 0: the issue may stay as it is. 1: the proof fails, so the story is reopened (--dry-run only
// says so). 2: the check could not finish, for example because GitHub did not answer.
import { parseArgs } from "node:util";
import { commentOnIssue, type GitHubContext } from "../quality/lib/github.ts";
import { say, shout } from "../quality/lib/output.ts";
import { designFailures } from "./lib/design-table.ts";
import { frozenScreens, frozenStories } from "./lib/frozen-design.ts";

const STORY_LABELS = ["workplace-v2", "wp:type-story"];
const REVIEW_LABEL = "needs-review";
const ALLOWED_WITHOUT_PROOF = ["not_planned", "duplicate"];
/** This repo is public: a proof written by anyone else is only a stranger's comment. */
const TRUSTED = ["OWNER", "MEMBER", "COLLABORATOR"];
const HEADING = /^### Proof of done[ \t]*(\r?\n|$)/u;

/** The bullets of the "Proof of done" format (docs/DEFINITION-OF-READY-AND-DONE.md), by their first words. */
const FIELDS = [
  "Pull requests",
  "Automatic checks",
  "Beta deploy",
  "RLS tests",
  "Journeys run",
  "Screenshots",
  "Side-by-side check",
  "First-day screens",
  "Acceptance criteria",
  "Not done or changed",
  "Owner note",
] as const;
type Field = (typeof FIELDS)[number];

const PLACEHOLDER =
  /<(pr|sha|nn|deploy id|link|exact command|summary line|seed person|file name|issue comment|empty\/|company name|criterion|where the proof|none, or|schema, RLS)[^<>\n]*>/iu;
const FENCE = /^\s*```[\s\S]*?^\s*```/gmu;

/** A line may answer several fields at once: "- Screenshots, side-by-side check: none". */
function fieldsNamed(label: string): Field[] {
  const parts = label.split(",").map((part) => part.trim().toLowerCase());
  return FIELDS.filter((field) => parts.some((part) => part.startsWith(field.toLowerCase())));
}

function proofFields(proof: string): Map<Field, string> {
  const fields = new Map<Field, string>();
  let current: Field[] = [];
  let fenced = false;
  let afterBlank = false;
  for (const line of proof.replaceAll(/<!--[\s\S]*?-->/gu, "").split(/\r?\n/u)) {
    const bullet = fenced ? null : /^[-*] (.*)$/u.exec(line);
    let text = line;
    if (bullet !== null) {
      const [label = "", ...rest] = (bullet[1] ?? "").split(":");
      current = fieldsNamed(label);
      text = rest.join(":");
    } else if (!fenced && afterBlank && /^\S/u.test(line)) current = [];
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    afterBlank = line.trim() === "";
    for (const field of current) fields.set(field, `${fields.get(field) ?? ""}${text}\n`);
  }
  return fields;
}

function fieldFailures(field: Field, value: string | undefined): string[] {
  if (value === undefined) return [`\`${field}\` is missing.`];
  if (value.trim() === "") return [`\`${field}\` is empty.`];
  const prose = value.replaceAll(FENCE, "").replaceAll(/`[^`\n]*`/gu, "");
  if (PLACEHOLDER.test(prose)) return [`\`${field}\` still holds a placeholder of the template.`];
  if (field !== "Acceptance criteria") return [];
  if (/^\s*[-*] \[ \]/mu.test(value)) return [`\`${field}\` has an unticked criterion.`];
  return /^\s*[-*] \[x\]/imu.test(value) ? [] : [`\`${field}\` has no ticked criterion.`];
}

function commitsIn(text: string): string[] {
  const words = text.replaceAll(/https?:\/\/[^\s)]+/gu, "");
  return [...words.matchAll(/(?<![\w#/.-])[0-9a-f]{7,40}(?![\w-])/giu)].map((match) =>
    match[0].toLowerCase(),
  );
}

/**
 * Commits claimed outside the two fields about merges count only as "merged as": other prose may name
 * a branch commit that a squash merge left behind.
 */
function namedShas(proof: string, fields: ReadonlyMap<Field, string>): string[] {
  const merged = proof.replaceAll(FENCE, "").matchAll(/merged as `?([0-9a-f]{7,40})(?![\w-])/giu);
  return [
    ...new Set([
      ...commitsIn(fields.get("Pull requests") ?? ""),
      ...commitsIn(fields.get("Automatic checks") ?? ""),
      ...[...merged].map((match) => (match[1] ?? "").toLowerCase()),
    ]),
  ];
}

/** A missing thing answers null and fails the proof; any other refusal stops the check. */
async function request(context: GitHubContext, path: string, init: RequestInit = {}): Promise<unknown> {
  const method = init.method ?? "GET";
  const response = await fetch(`${context.apiUrl}/repos/${context.repository}${path}`, {
    ...init,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${context.token}`,
      "x-github-api-version": "2022-11-28",
    },
  });
  if (response.status === 404 && method === "GET") return null;
  if (!response.ok) throw new Error(`GitHub ${method} ${path} answered ${String(response.status)}`);
  return await response.json();
}

interface Comment {
  readonly body: string;
  readonly issue_url: string;
  readonly author_association: string;
  readonly user: { readonly login: string } | null;
}

interface Run {
  readonly status: string;
  readonly conclusion: string | null;
  readonly head_sha: string;
  readonly path: string;
}

interface Issue {
  readonly state: string;
  readonly state_reason: string | null;
  readonly labels: readonly { readonly name: string }[];
  readonly pull_request?: unknown;
}

async function latestProof(context: GitHubContext, issue: number): Promise<string | null> {
  let proof: string | null = null;
  for (let page = 1; ; page += 1) {
    const path = `/issues/${String(issue)}/comments?per_page=100&page=${String(page)}`;
    const comments = (await request(context, path)) as Comment[] | null;
    if (comments === null) throw new Error(`GitHub has no comments list for #${String(issue)}`);
    for (const comment of comments) {
      if (TRUSTED.includes(comment.author_association) && HEADING.test(comment.body)) proof = comment.body;
    }
    if (comments.length < 100) return proof;
  }
}

async function isOnMain(context: GitHubContext, sha: string): Promise<boolean> {
  const answer = (await request(context, `/compare/${sha}...main?per_page=1`)) as { status: string } | null;
  return answer?.status === "ahead" || answer?.status === "identical";
}

function repositoryUrl(context: GitHubContext): string {
  return `https://github\\.com/${context.repository.replaceAll(".", "\\.")}`;
}

function idsAfter(text: string, pattern: string): string[] {
  return [...new Set([...text.matchAll(new RegExp(pattern, "giu"))].map((match) => match[1] ?? ""))];
}

interface ChecksComment {
  readonly sha: string;
  readonly run: string;
}

/** Only CI's own comment on this issue counts; the words of a proof are not a result. */
async function checksComment(
  context: GitHubContext,
  issue: number,
  id: string,
): Promise<ChecksComment | null> {
  const comment = (await request(context, `/issues/comments/${id}`)) as Comment | null;
  if (comment?.user?.login !== "github-actions[bot]") return null;
  if (!comment.issue_url.endsWith(`/repos/${context.repository}/issues/${String(issue)}`)) return null;
  const sha = /^### Automatic checks for ([0-9a-f]{40})$/mu.exec(comment.body)?.[1];
  const run = idsAfter(comment.body, `\\[Run\\]\\(${repositoryUrl(context)}/actions/runs/(\\d+)`)[0];
  return sha === undefined || run === undefined ? null : { sha, run };
}

async function runFailures(context: GitHubContext, id: string, checked?: string): Promise<string[]> {
  const run = (await request(context, `/actions/runs/${id}`)) as Run | null;
  if (run === null) return [`Run ${id} does not exist in this repository.`];
  if (run.status !== "completed" || run.conclusion !== "success") {
    return [`Run ${id} is not green: ${run.conclusion ?? run.status}.`];
  }
  if (checked !== undefined && (run.head_sha !== checked || run.path !== ".github/workflows/ci.yml")) {
    return [`Run ${id} is not the \`ci\` run of ${checked}.`];
  }
  return (await isOnMain(context, run.head_sha)) ? [] : [`Run ${id} did not run on a commit of \`main\`.`];
}

async function ciFailures(
  context: GitHubContext,
  issue: number,
  line: string,
  merges: readonly string[],
): Promise<string[]> {
  const url = repositoryUrl(context);
  const comments = idsAfter(line, `${url}/issues/${String(issue)}#issuecomment-(\\d+)`);
  if (comments.length === 0) {
    return ['`Automatic checks` links no "Automatic checks" comment of this issue.'];
  }
  const failures: string[] = [];
  const runs = new Map<string, string | undefined>(
    idsAfter(line, `${url}/actions/runs/(\\d+)`).map((id) => [id, undefined]),
  );
  for (const id of comments) {
    const found = await checksComment(context, issue, id);
    if (found === null) {
      failures.push(`Comment ${id} is not CI's "Automatic checks" comment on this issue.`);
      continue;
    }
    runs.set(found.run, found.sha);
    if (!merges.some((sha) => found.sha.startsWith(sha))) {
      failures.push(`The "Automatic checks" comment is for ${found.sha}, not a merge in \`Pull requests\`.`);
    }
  }
  for (const [id, sha] of runs) failures.push(...(await runFailures(context, id, sha)));
  return failures;
}

/** A story with frozen screens links its side-by-side table, and every state in it says "same". */
async function sideBySideFailures(context: GitHubContext, issue: number, line: string): Promise<string[]> {
  const stories = frozenStories();
  if ((stories.get(issue)?.screens.size ?? 0) === 0) return [];
  const ids = idsAfter(line, `${repositoryUrl(context)}/issues/${String(issue)}#issuecomment-(\\d+)`);
  if (ids.length === 0) {
    return ["`Side-by-side check` links no comment of this issue, and the story has frozen screens."];
  }
  const tables: string[] = [];
  for (const id of ids) {
    const comment = (await request(context, `/issues/comments/${id}`)) as Comment | null;
    const isHere = comment?.issue_url.endsWith(`/repos/${context.repository}/issues/${String(issue)}`);
    if (comment === null || isHere !== true || !TRUSTED.includes(comment.author_association)) {
      return [`Comment ${id} is not a side-by-side table on this issue.`];
    }
    tables.push(comment.body);
  }
  return designFailures(issue, tables.join("\n"), frozenScreens(), stories);
}

async function proofFailures(context: GitHubContext, issue: number): Promise<string[]> {
  const proof = await latestProof(context, issue);
  if (proof === null) {
    return ['No comment by the owner, a member or a collaborator starts with "### Proof of done".'];
  }
  const fields = proofFields(proof);
  const failures = FIELDS.flatMap((field) => fieldFailures(field, fields.get(field)));
  const shas = namedShas(proof, fields);
  const merges = commitsIn(fields.get("Pull requests") ?? "");
  if (merges.length === 0) failures.push("`Pull requests` names no merge commit.");
  for (const sha of shas) {
    if (!(await isOnMain(context, sha))) failures.push(`Commit ${sha} is not on \`main\`.`);
  }
  const line = fields.get("Automatic checks");
  if (line !== undefined) failures.push(...(await ciFailures(context, issue, line, merges)));
  failures.push(...(await sideBySideFailures(context, issue, fields.get("Side-by-side check") ?? "")));
  return failures;
}

function skipReason(issue: Issue): string | null {
  const labels = issue.labels.map((label) => label.name);
  if (issue.pull_request !== undefined) return "it is a pull request";
  if (!STORY_LABELS.every((label) => labels.includes(label))) return "it is not a Workplace story";
  if (issue.state !== "closed") return "it is not closed";
  const reason = issue.state_reason ?? "completed";
  return ALLOWED_WITHOUT_PROOF.includes(reason) ? `it was closed as ${reason}` : null;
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
  const skipped = skipReason(found);
  if (skipped !== null) {
    say(`#${String(issue)}: nothing to check, ${skipped}.`);
    return 0;
  }
  const failures = await proofFailures(context, issue);
  if (failures.length === 0) {
    say(`#${String(issue)}: the proof of done passes; it stays closed.`);
    return 0;
  }
  const report = [
    "The close check reopened this story: it was closed as completed, and its proof of done does not pass.",
    "",
    ...failures.map((failure) => `- ${failure}`),
    "",
    'Post a complete "Proof of done" comment (docs/DEFINITION-OF-READY-AND-DONE.md) and close the issue again; every close is checked.',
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
