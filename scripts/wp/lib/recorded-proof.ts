import type { GitHubContext } from "../../quality/lib/github.ts";
import { frozenStories } from "./frozen-design.ts";
import { appRepos, everyPage, greenRun, isOnAnyMain, repositoryUrl, request } from "./proof-github.ts";
import { commitsIn, emptyOrTemplate, idsAfter, readFields } from "./proof-text.ts";

const RECORDED = /^### Recorded proof[ \t]*(\r?\n|$)/u;
const SECOND = /^### Second check[ \t]*(\r?\n|$)/u;
const YES = /^### Owner said yes[ \t]*(\r?\n|$)/u;

const RECORDED_FIELDS = [
  "Run on",
  "Journeys",
  "Recordings",
  "Still there",
  "Made to fail",
  "Beside the prototype",
  "Not possible",
  "Builder",
] as const;
const SECOND_FIELDS = ["Verdict", "Checker", "Run on", "Done again", "Problems"] as const;

/** The one release that holds the videos: a script can add a file to it, and to a comment it cannot. */
const SHELF = "recordings";

interface SubIssue {
  readonly number: number;
  readonly state: string;
}

interface Release {
  readonly assets: readonly { readonly name: string; readonly size: number }[];
}

export interface RecordedWork {
  readonly issue: number;
  /** An epic: a whole part of the product. */
  readonly isPart: boolean;
  /** The bodies of the trusted comments, oldest first. */
  readonly comments: readonly string[];
}

const plain = (value: string | undefined): string => (value ?? "").replaceAll(/[`*_]/gu, "").trim();

async function videoFailures(context: GitHubContext, line: string): Promise<string[] | null> {
  const names = idsAfter(line, `${repositoryUrl(context)}/releases/download/${SHELF}/([^\\s)>\\]]+)`);
  const attached = idsAfter(line, "https://github\\.com/user-attachments/assets/([\\w-]+)");
  if (names.length === 0) return attached.length === 0 ? null : [];
  const shelf = (await request(context, `/releases/tags/${SHELF}`)) as Release | null;
  const stored = new Set((shelf?.assets ?? []).filter(({ size }) => size > 0).map(({ name }) => name));
  return names
    .filter((name) => !stored.has(decodeURIComponent(name)))
    .map((name) => `The recording ${name} is not in the \`${SHELF}\` release.`);
}

interface RecordingNeeds {
  readonly screens: boolean;
  /** The owner read what is not possible and said yes, so a missing video does not block for ever. */
  readonly excused: boolean;
}

/** Work without a screen has nothing to film: a green run that shows it working counts instead. */
async function recordingFailures(
  context: GitHubContext,
  line: string,
  { screens, excused }: RecordingNeeds,
): Promise<string[]> {
  const videos = await videoFailures(context, line);
  if (videos !== null) return videos;
  if (excused) return [];
  if (screens) return ["`Recordings` links no video, and this work has screens."];
  const failures: string[] = [];
  for (const repo of [context, ...appRepos(context).map((app) => app.context)]) {
    for (const id of idsAfter(line, `${repositoryUrl(repo)}/actions/runs/(\\d+)`)) {
      const run = await greenRun(repo, id);
      if (typeof run !== "string") return [];
      failures.push(run);
    }
  }
  return failures.length > 0 ? failures : ["`Recordings` links no video and no green run."];
}

function secondCheckFailures(text: string | undefined, builder: string): string[] {
  if (text === undefined) return ['No "### Second check" comment comes after the recorded proof.'];
  const fields = readFields(text, SECOND_FIELDS);
  const failures = SECOND_FIELDS.flatMap(
    (field) => emptyOrTemplate(`Second check: ${field}`, fields.get(field)) ?? [],
  );
  if (!/^PASS( WITH NOTES)?$/iu.test(plain(fields.get("Verdict")))) {
    failures.push("The second check does not say `PASS` or `PASS WITH NOTES`.");
  }
  if (plain(fields.get("Checker")).toLowerCase() === builder.toLowerCase()) {
    failures.push("The checker is the builder. Somebody else has to check.");
  }
  return failures;
}

async function partFailures(
  context: GitHubContext,
  stories: readonly SubIssue[],
  runOn: string,
): Promise<string[]> {
  const failures: string[] = [];
  const open = stories.filter(({ state }) => state === "open").map(({ number }) => `#${String(number)}`);
  if (stories.length === 0) failures.push("The epic has no stories.");
  if (open.length > 0) failures.push(`These stories are still open: ${open.join(", ")}.`);
  const repos = [context, ...appRepos(context).map((app) => app.context)];
  const shas = commitsIn(runOn);
  if (shas.length === 0) failures.push("`Run on` names no commit.");
  for (const sha of shas) {
    if (!(await isOnAnyMain(repos, sha))) failures.push(`\`Run on\`: commit ${sha} is not on \`main\`.`);
  }
  return failures;
}

export async function recordedFailures(context: GitHubContext, work: RecordedWork): Promise<string[]> {
  const { issue, isPart, comments } = work;
  const at = comments.findLastIndex((body) => RECORDED.test(body));
  const proof = comments[at];
  if (proof === undefined) {
    return ['No comment by the owner, a member or a collaborator starts with "### Recorded proof".'];
  }
  const later = comments.slice(at + 1);
  const fields = readFields(proof, RECORDED_FIELDS);
  const stories = isPart
    ? ((await everyPage(context, `/issues/${String(issue)}/sub_issues`)) as SubIssue[])
    : [];
  const frozen = frozenStories();
  const screens = [issue, ...stories.map(({ number }) => number)].some(
    (number) => (frozen.get(number)?.screens.size ?? 0) > 0,
  );
  const failures = RECORDED_FIELDS.flatMap((field) => emptyOrTemplate(field, fields.get(field)) ?? []);
  const allPossible = /^none\b/iu.test(plain(fields.get("Not possible")));
  const saidYes = later.some((body) => YES.test(body));
  const needs = { screens, excused: !allPossible && saidYes };
  failures.push(...(await recordingFailures(context, fields.get("Recordings") ?? "", needs)));
  if (isPart) failures.push(...(await partFailures(context, stories, fields.get("Run on") ?? "")));
  const second = later.findLast((body) => SECOND.test(body));
  failures.push(...secondCheckFailures(second, plain(fields.get("Builder"))));
  if ((isPart || !allPossible) && !saidYes) {
    failures.push('No "### Owner said yes" comment comes after the recorded proof.');
  }
  return failures;
}
