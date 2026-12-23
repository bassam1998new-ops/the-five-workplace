import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checksCommentBody,
  closeIssue,
  createIssue,
  ensureLabel,
  findIssueReference,
  openIssuesWithLabel,
  upsertChecksComment,
  type GitHubContext,
} from "../../scripts/quality/lib/github.ts";

const context: GitHubContext = { token: "t", repository: "o/r", apiUrl: "https://api.test" };

function fakeApi(...answers: { status: number; body?: unknown }[]): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn();
  for (const answer of answers) {
    fetchMock.mockResolvedValueOnce(
      new Response(answer.body === undefined ? null : JSON.stringify(answer.body), answer),
    );
  }
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const calls = (fetchMock: ReturnType<typeof vi.fn>): string[] =>
  fetchMock.mock.calls.map((call) => `${String((call[1] as RequestInit).method)} ${String(call[0])}`);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("findIssueReference", () => {
  it("takes the first (#N) from the texts in order", () => {
    expect(findIssueReference("WP-124: Add checks (#143)", "body (#9)")).toBe(143);
    expect(findIssueReference("no number", "Closes (#7)")).toBe(7);
    expect(findIssueReference("#143 without brackets")).toBeNull();
  });

  it("marks the comment body so the next run finds it", () => {
    expect(checksCommentBody("x")).toBe("<!-- automatic-checks -->\nx");
  });
});

describe("upsertChecksComment", () => {
  it("posts a new comment when none is there", async () => {
    const api = fakeApi({ status: 200, body: [] }, { status: 201, body: {} });
    await upsertChecksComment(context, 5, "summary");
    expect(calls(api)).toEqual([
      "GET https://api.test/repos/o/r/issues/5/comments?per_page=100",
      "POST https://api.test/repos/o/r/issues/5/comments",
    ]);
  });

  it("replaces the bot's own comment", async () => {
    const mine = { id: 77, body: checksCommentBody("old"), user: { login: "github-actions[bot]" } };
    const api = fakeApi({ status: 200, body: [mine] }, { status: 200, body: {} });
    await upsertChecksComment(context, 5, "new");
    expect(calls(api)[1]).toBe("PATCH https://api.test/repos/o/r/issues/comments/77");
  });

  it("throws with GitHub's answer when a call fails", async () => {
    fakeApi({ status: 403, body: { message: "nope" } });
    await expect(upsertChecksComment(context, 5, "x")).rejects.toThrow(/answered 403/u);
  });
});

describe("main-is-red calls", () => {
  it("creates the label only when it is missing", async () => {
    const api = fakeApi({ status: 404, body: {} }, { status: 201, body: {} });
    await ensureLabel(context, "main-is-red", "why");
    expect(calls(api)).toEqual([
      "GET https://api.test/repos/o/r/labels/main-is-red",
      "POST https://api.test/repos/o/r/labels",
    ]);
  });

  it("lists, opens and closes issues", async () => {
    const api = fakeApi(
      { status: 200, body: [{ number: 3 }] },
      { status: 201, body: {} },
      { status: 200, body: {} },
    );
    await expect(openIssuesWithLabel(context, "main-is-red")).resolves.toEqual([3]);
    await createIssue(context, { title: "t", body: "b", labels: ["main-is-red"] });
    await closeIssue(context, 3);
    expect(calls(api)).toEqual([
      "GET https://api.test/repos/o/r/issues?state=open&labels=main-is-red&per_page=100",
      "POST https://api.test/repos/o/r/issues",
      "PATCH https://api.test/repos/o/r/issues/3",
    ]);
  });
});
