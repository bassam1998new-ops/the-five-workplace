import {
  closeIssue,
  commentOnIssue,
  createIssue,
  ensureLabel,
  openIssuesWithLabel,
  updateIssueBody,
  type GitHubContext,
} from "./github.ts";
import type { StepResult } from "./results.ts";

const LABEL = "outside-news";
/** The checks that hear of something outside this repo. */
const SOURCES = ["osv", "deps"];

/**
 * Keeps one open issue with what waits for a task on main, and closes it when nothing is left.
 * A check that failed or did not run cannot give the whole list, so then the issue stays as it is.
 */
export async function trackOutsideNews(
  context: GitHubContext,
  results: readonly StepResult[],
): Promise<string> {
  const sources = results.filter(({ id, status }) => SOURCES.includes(id) && status === "passed");
  if (sources.length < SOURCES.length) return "Not every check could look for outside news.";
  const notices = sources.flatMap((result) => result.notices ?? []);
  const open = await openIssuesWithLabel(context, LABEL);
  if (notices.length > 0) {
    const body = [
      "These came from outside and do not stop other work, but they need fixing. Update or replace each package:",
      "",
      ...notices.map((line) => `- [ ] \`${line.replaceAll("`", "'").replaceAll("\n", " ")}\``),
      "",
      "CI keeps this list up to date and closes the issue when nothing is left (docs/DEPENDENCIES.md).",
    ].join("\n");
    const [existing] = open;
    if (existing === undefined) {
      await ensureLabel(context, LABEL, "A small warning about a package we use; fix it soon");
      await createIssue(context, { title: "fix: Packages with a small warning", body, labels: [LABEL] });
    } else {
      await updateIssueBody(context, existing, body);
    }
    return `${String(notices.length)} small warnings wait in the ${LABEL} issue.`;
  }
  for (const issue of open) {
    await commentOnIssue(context, issue, "Nothing is left on this list.");
    await closeIssue(context, issue);
  }
  return "No outside news.";
}
