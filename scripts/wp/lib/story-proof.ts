import type { GitHubContext } from "../../quality/lib/github.ts";
import { designFailures } from "./design-table.ts";
import { frozenScreens, frozenStories } from "./frozen-design.ts";
import {
  type AppRepo,
  type Comment,
  contains,
  greenRun,
  isOnAnyMain,
  isTrusted,
  repositoryUrl,
  request,
} from "./proof-github.ts";
import { commitsIn, emptyOrTemplate, idsAfter, readFields, withoutFences } from "./proof-text.ts";

export const STORY_HEADING = /^### Proof of done[ \t]*(\r?\n|$)/u;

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

function fieldFailures(field: Field, value: string | undefined): string[] {
  const failure = emptyOrTemplate(field, value, PLACEHOLDER);
  if (failure !== null) return [failure];
  if (field !== "Acceptance criteria" || value === undefined) return [];
  if (/^\s*[-*] \[ \]/mu.test(value)) return [`\`${field}\` has an unticked criterion.`];
  return /^\s*[-*] \[x\]/imu.test(value) ? [] : [`\`${field}\` has no ticked criterion.`];
}

/**
 * Commits claimed outside the two fields about merges count only as "merged as": other prose may name
 * a branch commit that a squash merge left behind.
 */
function namedShas(proof: string, fields: ReadonlyMap<Field, string>): string[] {
  const merged = withoutFences(proof).matchAll(/merged as `?([0-9a-f]{7,40})(?![\w-])/giu);
  return [
    ...new Set([
      ...commitsIn(fields.get("Pull requests") ?? ""),
      ...commitsIn(fields.get("Automatic checks") ?? ""),
      ...[...merged].map((match) => (match[1] ?? "").toLowerCase()),
    ]),
  ];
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
  const run = await greenRun(context, id);
  if (typeof run === "string") return [run];
  if (checked !== undefined && (run.head_sha !== checked || run.path !== ".github/workflows/ci.yml")) {
    return [`Run ${id} is not the \`ci\` run of ${checked}.`];
  }
  return (await contains(context, run.head_sha)) ? [] : [`Run ${id} did not run on a commit of \`main\`.`];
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

/** An app's repo posts no comment here, so its proof links a green run of its `main` that holds the merge. */
async function appFailures(app: AppRepo, line: string, merges: readonly string[]): Promise<string[]> {
  const { context, workflow, label } = app;
  const mine: string[] = [];
  for (const sha of merges) if (await contains(context, sha)) mine.push(sha);
  if (mine.length === 0) return [`\`Pull requests\` names no merge in ${context.repository} (${label}).`];
  const failures: string[] = [];
  for (const id of idsAfter(line, `${repositoryUrl(context)}/actions/runs/(\\d+)`)) {
    const run = await greenRun(context, id);
    if (typeof run === "string") failures.push(run);
    else if (run.path !== `.github/workflows/${workflow}` || !(await contains(context, run.head_sha))) {
      failures.push(`Run ${id} is not a \`${workflow}\` run on \`main\` of ${context.repository}.`);
    } else {
      for (const sha of mine) {
        if (!(await contains(context, sha, run.head_sha))) {
          failures.push(`Run ${id} ran before ${sha} was merged.`);
        }
      }
      return failures;
    }
  }
  return failures.length > 0
    ? failures
    : [`\`Automatic checks\` links no green \`${workflow}\` run of ${context.repository}.`];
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
    if (comment === null || isHere !== true || !isTrusted(comment)) {
      return [`Comment ${id} is not a side-by-side table on this issue.`];
    }
    tables.push(comment.body);
  }
  return designFailures(issue, tables.join("\n"), frozenScreens(), stories);
}

/** The web repo's own checks count unless every merge of the story is in an app's repo. */
async function hasMergeHere(
  context: GitHubContext,
  apps: readonly AppRepo[],
  merges: readonly string[],
): Promise<boolean> {
  if (apps.length === 0) return true;
  for (const sha of merges) if (await contains(context, sha)) return true;
  return false;
}

export async function storyFailures(
  context: GitHubContext,
  issue: number,
  proof: string | null,
  apps: readonly AppRepo[],
): Promise<string[]> {
  if (proof === null) {
    return ['No comment by the owner, a member or a collaborator starts with "### Proof of done".'];
  }
  const fields = readFields(proof, FIELDS);
  const failures = FIELDS.flatMap((field) => fieldFailures(field, fields.get(field)));
  const merges = commitsIn(fields.get("Pull requests") ?? "");
  if (merges.length === 0) failures.push("`Pull requests` names no merge commit.");
  const repos = [context, ...apps.map((app) => app.context)];
  for (const sha of namedShas(proof, fields)) {
    if (!(await isOnAnyMain(repos, sha))) failures.push(`Commit ${sha} is not on \`main\`.`);
  }
  const line = fields.get("Automatic checks");
  if (line !== undefined) {
    if (await hasMergeHere(context, apps, merges)) {
      failures.push(...(await ciFailures(context, issue, line, merges)));
    }
    for (const app of apps) failures.push(...(await appFailures(app, line, merges)));
  }
  failures.push(...(await sideBySideFailures(context, issue, fields.get("Side-by-side check") ?? "")));
  return failures;
}
