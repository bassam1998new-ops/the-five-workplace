import type { GitHubContext } from "../../quality/lib/github.ts";

/** These repos are public: a proof written by anyone else is only a stranger's comment. */
const TRUSTED = ["OWNER", "MEMBER", "COLLABORATOR"];

/** The apps have their own repos; their issues and their proof stay in this one. */
const APPS = [
  { label: "app:android", repository: "five-workplace-android", workflow: "android-ci.yml" },
  { label: "app:iphone", repository: "five-workplace-ios", workflow: "ios-ci.yml" },
] as const;

export interface AppRepo {
  readonly label: string;
  readonly workflow: string;
  readonly context: GitHubContext;
}

export function appRepos(context: GitHubContext): AppRepo[] {
  const owner = context.repository.split("/")[0] ?? "";
  return APPS.map(({ label, repository, workflow }) => ({
    label,
    workflow,
    context: { ...context, repository: `${owner}/${repository}` },
  }));
}

export interface Comment {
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

/** A missing thing answers null and fails the proof; any other refusal stops the check. */
export async function request(
  context: GitHubContext,
  path: string,
  init: RequestInit = {},
): Promise<unknown> {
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

export async function everyPage(context: GitHubContext, path: string): Promise<unknown[]> {
  const found: unknown[] = [];
  for (let page = 1; ; page += 1) {
    const items = (await request(context, `${path}?per_page=100&page=${String(page)}`)) as unknown[] | null;
    if (items === null) throw new Error(`GitHub has no ${path}`);
    found.push(...items);
    if (items.length < 100) return found;
  }
}

export function isTrusted(comment: Comment): boolean {
  return TRUSTED.includes(comment.author_association);
}

export async function contains(context: GitHubContext, sha: string, head = "main"): Promise<boolean> {
  const answer = (await request(context, `/compare/${sha}...${head}?per_page=1`)) as {
    status: string;
  } | null;
  return answer?.status === "ahead" || answer?.status === "identical";
}

export async function isOnAnyMain(contexts: readonly GitHubContext[], sha: string): Promise<boolean> {
  for (const context of contexts) if (await contains(context, sha)) return true;
  return false;
}

export function repositoryUrl(context: GitHubContext): string {
  return `https://github\\.com/${context.repository.replaceAll(".", "\\.")}`;
}

export async function greenRun(context: GitHubContext, id: string): Promise<Run | string> {
  const run = (await request(context, `/actions/runs/${id}`)) as Run | null;
  if (run === null) return `Run ${id} does not exist in this repository.`;
  if (run.status !== "completed" || run.conclusion !== "success") {
    return `Run ${id} is not green: ${run.conclusion ?? run.status}.`;
  }
  return run;
}
