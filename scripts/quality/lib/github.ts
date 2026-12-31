/** The few GitHub REST calls the checks make, with the job's GITHUB_TOKEN. */

export interface GitHubContext {
  readonly token: string;
  readonly repository: string;
  readonly apiUrl: string;
}

const MARKER = "<!-- automatic-checks -->";

/** The issue a pull request or commit names as "(#N)", the repo's commit and title format. */
export function findIssueReference(...texts: readonly string[]): number | null {
  for (const text of texts) {
    const match = /\(#(\d+)\)/u.exec(text);
    if (match?.[1] !== undefined) return Number(match[1]);
  }
  return null;
}

export function checksCommentBody(summary: string): string {
  return `${MARKER}\n${summary}`;
}

async function call(context: GitHubContext, method: string, path: string, body?: unknown): Promise<unknown> {
  const response = await fetch(`${context.apiUrl}/repos/${context.repository}${path}`, {
    method,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${context.token}`,
      "x-github-api-version": "2022-11-28",
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    throw new Error(`GitHub ${method} ${path} answered ${String(response.status)}: ${await response.text()}`);
  }
  return response.status === 204 ? null : await response.json();
}

interface IssueComment {
  readonly id: number;
  readonly body: string;
  readonly user: { readonly login: string } | null;
}

interface Issue {
  readonly number: number;
}

/** Posts the one checks comment on an issue, or replaces it when it is already there. */
export async function upsertChecksComment(
  context: GitHubContext,
  issue: number,
  summary: string,
): Promise<void> {
  const comments = (await call(
    context,
    "GET",
    `/issues/${String(issue)}/comments?per_page=100`,
  )) as IssueComment[];
  const mine = comments.find(
    (comment) => comment.user?.login === "github-actions[bot]" && comment.body.startsWith(MARKER),
  );
  const body = { body: checksCommentBody(summary) };
  if (mine === undefined) await call(context, "POST", `/issues/${String(issue)}/comments`, body);
  else await call(context, "PATCH", `/issues/comments/${String(mine.id)}`, body);
}

export async function ensureLabel(context: GitHubContext, name: string, description: string): Promise<void> {
  try {
    await call(context, "GET", `/labels/${encodeURIComponent(name)}`);
  } catch (error: unknown) {
    if (!(error instanceof Error) || !error.message.includes(" 404")) throw error;
    await call(context, "POST", "/labels", { name, color: "b60205", description });
  }
}

export async function openIssuesWithLabel(context: GitHubContext, label: string): Promise<number[]> {
  const issues = (await call(
    context,
    "GET",
    `/issues?state=open&labels=${encodeURIComponent(label)}&per_page=100`,
  )) as Issue[];
  return issues.map((issue) => issue.number);
}

export async function createIssue(
  context: GitHubContext,
  issue: { readonly title: string; readonly body: string; readonly labels: readonly string[] },
): Promise<void> {
  await call(context, "POST", "/issues", issue);
}

export async function commentOnIssue(context: GitHubContext, issue: number, body: string): Promise<void> {
  await call(context, "POST", `/issues/${String(issue)}/comments`, { body });
}

export async function updateIssueBody(context: GitHubContext, issue: number, body: string): Promise<void> {
  await call(context, "PATCH", `/issues/${String(issue)}`, { body });
}

export async function closeIssue(context: GitHubContext, issue: number): Promise<void> {
  await call(context, "PATCH", `/issues/${String(issue)}`, { state: "closed", state_reason: "completed" });
}
