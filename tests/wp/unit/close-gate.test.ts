import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closeGate } from "../../../scripts/wp/close-gate";

const REPO = "example-org/example-app";
const WEB = `https://github.com/${REPO}`;
const MERGED = `aaaa111${"0".repeat(33)}`;
const EARLIER = "bbbb222";
const LEFT_BEHIND = "cccc333";
const ENV = { GITHUB_TOKEN: "sk-test-REPLACE-ME", GITHUB_REPOSITORY: REPO };

const PROOF = `### Proof of done
- Pull requests: #11 (API file, merged as ${EARLIER}), #12 (client, aaaa111); each title names WP-9 and (#7)
- Automatic checks: ${WEB}/issues/7#issuecomment-900 → all green on main at aaaa111; [api run](${WEB}/actions/runs/502)
- Beta deploy: none yet; the deploy is another story
- RLS tests: none, this story adds no table
- Journeys run on the beta: none (no screen, no deploy)
- Screenshots, side-by-side check, first-day screens: none (backend only)
- Acceptance criteria:
  - [x] A route missing from the file fails the build → \`routes.test.ts\`
    \`\`\`
- not a field: <sha> ${LEFT_BEHIND}
    \`\`\`
  - [x] \`secret-scan\` passes
- Health route, from a built server at commit ${LEFT_BEHIND}, before the merge:
  \`\`\`
  x-request-id: 01a2aaac-2cd6-77b4-9b78-32fd2674f90e
  \`\`\`
- Not done or changed from the issue: none
- Owner note: none
`;

const CHECKS = `<!-- automatic-checks -->
### Automatic checks for ${MERGED}

Result: all checks passed. [Run](${WEB}/actions/runs/501)
`;

const GREEN = { status: "completed", conclusion: "success", head_sha: MERGED };

function makeWorld() {
  return {
    issue: {
      state: "closed",
      state_reason: "completed" as string | null,
      labels: [{ name: "workplace-v2" }, { name: "wp:type-story" }],
    },
    comments: [{ body: PROOF, author_association: "OWNER" }],
    checks: {
      body: CHECKS,
      issue_url: `https://api.github.com/repos/${REPO}/issues/7`,
      user: { login: "github-actions[bot]" },
    },
    runs: {
      "501": { ...GREEN, path: ".github/workflows/ci.yml" },
      "502": { ...GREEN, path: ".github/workflows/wp-api.yml" },
    } as Record<string, object>,
    notOnMain: [LEFT_BEHIND] as string[],
    down: "",
    reviewLabel: true,
    screens: [] as string[],
    table: {
      body: "| home-main:normal | same | same |\n| home-main:night | same |",
      issue_url: `https://api.github.com/repos/${REPO}/issues/7`,
      author_association: "OWNER",
    },
  };
}

let world = makeWorld();

vi.mock("../../../scripts/wp/lib/frozen-design", () => ({
  frozenScreens: () =>
    new Map([["home-main", { key: "home-main", title: "Home", states: ["normal", "night"], page: "" }]]),
  frozenStories: () => new Map([[7, { title: "[WP-9] Home", screens: new Set(world.screens) }]]),
}));

let writes: string[] = [];
let printed: string[] = [];
let posted = "";

function read(path: string): object | undefined {
  const sha = /^\/compare\/(\w+)\.\.\.main/u.exec(path)?.[1];
  if (sha !== undefined) return { status: world.notOnMain.includes(sha) ? "diverged" : "ahead" };
  if (path.startsWith("/actions/runs/")) return world.runs[path.slice("/actions/runs/".length)];
  if (path.startsWith("/issues/7/comments")) return world.comments;
  if (path === "/issues/comments/900") return world.checks;
  if (path === "/issues/comments/901") return world.table;
  if (path === "/issues/7") return world.issue;
  return path === "/labels/needs-review" && world.reviewLabel ? { name: "needs-review" } : undefined;
}

function github(url: string, init: { method?: string; body?: string } = {}): Promise<Response> {
  const path = url.replace(`https://api.github.com/repos/${REPO}`, "");
  const method = init.method ?? "GET";
  if (world.down !== "" && path.startsWith(world.down)) {
    return Promise.resolve(new Response("unavailable", { status: 503 }));
  }
  if (method !== "GET") {
    if (path.endsWith("/comments")) {
      posted = (JSON.parse(init.body ?? "{}") as { body: string }).body;
      writes.push(`${method} ${path}`);
    } else writes.push(`${method} ${path} ${init.body ?? ""}`);
    return Promise.resolve(Response.json({}));
  }
  const found = read(path);
  return Promise.resolve(found === undefined ? new Response("", { status: 404 }) : Response.json(found));
}

const gate = (...extra: string[]) => closeGate(["--issue", "7", ...extra], ENV);

async function outcome() {
  return { exitCode: await gate(), writes, report: posted };
}

const reopened = (reason: string): object => ({
  exitCode: 1,
  writes: [
    'PATCH /issues/7 {"state":"open"}',
    "POST /issues/7/comments",
    'POST /issues/7/labels {"labels":["needs-review"]}',
  ],
  report: expect.stringContaining(reason) as string,
});

const untouched = (exitCode: number): object => ({ exitCode, writes: [], report: "" });

const prove = (change: (proof: string) => string): void => {
  world.comments = [{ body: change(PROOF), author_association: "OWNER" }];
};

beforeEach(() => {
  world = makeWorld();
  writes = [];
  printed = [];
  posted = "";
  vi.stubGlobal("fetch", github);
  vi.spyOn(console, "log").mockImplementation((line: string) => void printed.push(line));
  vi.spyOn(console, "error").mockImplementation((line: string) => void printed.push(line));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a story closed with its proof", () => {
  it("stays closed", async () => {
    expect(await outcome()).toEqual(untouched(0));
  });

  it("stays closed when the newest proof is the complete one", async () => {
    world.comments.unshift({ body: "### Proof of done\n- Owner note:", author_association: "OWNER" });

    expect(await outcome()).toEqual(untouched(0));
  });

  it.each(["MEMBER", "COLLABORATOR"])("accepts the proof of a %s", async (association) => {
    world.comments = [{ body: PROOF, author_association: association }];

    expect(await outcome()).toEqual(untouched(0));
  });
});

describe("a story closed without proof", () => {
  it("is reopened, commented and labelled", async () => {
    world.comments = [{ body: "Done!", author_association: "OWNER" }];

    expect(await outcome()).toEqual(reopened('starts with "### Proof of done"'));
  });

  it("does not take a stranger's proof", async () => {
    world.comments = [{ body: PROOF, author_association: "NONE" }];

    expect(await outcome()).toEqual(reopened('starts with "### Proof of done"'));
  });

  it("fails the run, after reopening, when the review label is gone", async () => {
    world.comments = [];
    world.reviewLabel = false;

    expect(await gate()).toBe(2);
    expect(writes).toEqual(['PATCH /issues/7 {"state":"open"}', "POST /issues/7/comments"]);
    expect(printed.join("\n")).toContain('the label "needs-review" does not exist');
  });

  it("is only reported in a dry run", async () => {
    world.comments = [];

    expect(await gate("--dry-run")).toBe(1);
    expect(writes).toEqual([]);
    expect(printed.join("\n")).toContain("dry run, nothing posted");
  });
});

describe("an unfinished proof", () => {
  it.each([
    ["- Owner note: none", "- Owner note:", "`Owner note` is empty."],
    ["- Owner note: none", "- Owner note: <!-- later -->", "`Owner note` is empty."],
    ["- Owner note: none", "- Owner note:\n\nThanks all", "`Owner note` is empty."],
    ["- Owner note: none", "", "`Owner note` is missing."],
    ["deploy is another story", "deploy is <deploy id or time>", "`Beta deploy` still holds a placeholder"],
    ["- [x] `secret-scan`", "- [ ] `secret-scan`", "`Acceptance criteria` has an unticked criterion."],
  ])("is reopened when %j becomes %j", async (from, to, reason) => {
    prove((proof) => proof.replace(from, to));

    expect(await outcome()).toEqual(reopened(reason));
  });

  it("is reopened when no criterion is ticked", async () => {
    prove((proof) => proof.replaceAll("- [x]", "-"));

    expect(await outcome()).toEqual(reopened("`Acceptance criteria` has no ticked criterion."));
  });

  it("is the template of the Definition of Done, in every field", async () => {
    const page = await readFile(
      join(import.meta.dirname, "../../../docs/DEFINITION-OF-READY-AND-DONE.md"),
      "utf8",
    );
    const template = /```markdown\n(### Proof of done[\s\S]*?)\n```/u.exec(page)?.[1] ?? "";
    prove(() => template);

    expect(await gate("--dry-run")).toBe(1);
    const bullets = template.split("\n").filter((line) => line.startsWith("- "));
    const flagged = new Set(printed.join("\n").match(/^- `[^`]+`/gmu));
    expect(bullets).toHaveLength(11);
    expect(flagged.size).toBe(bullets.length);
    expect(printed.join("\n")).not.toContain("is missing");
  });
});

describe("the commits a proof names", () => {
  it("must be on main", async () => {
    world.notOnMain.push(EARLIER);

    expect(await outcome()).toEqual(reopened(`Commit ${EARLIER} is not on \`main\`.`));
  });

  it("must be listed with the pull requests", async () => {
    prove((proof) => proof.replace(`merged as ${EARLIER}`, "merged").replace("client, aaaa111", "client"));

    expect(await outcome()).toEqual(reopened("`Pull requests` names no merge commit."));
  });

  it("include any commit said to be merged elsewhere", async () => {
    prove((proof) => proof.replace("Owner note: none", `Owner note: merged as ${LEFT_BEHIND}`));

    expect(await outcome()).toEqual(reopened(`Commit ${LEFT_BEHIND} is not on \`main\`.`));
  });
});

describe("the automatic checks line", () => {
  it("needs a link to the checks comment, not just words", async () => {
    prove((proof) => proof.replace(`${WEB}/issues/7#issuecomment-900`, "all"));

    expect(await outcome()).toEqual(reopened('links no "Automatic checks" comment'));
  });

  it("does not take a comment somebody else wrote", async () => {
    world.checks.user = { login: "a-stranger" };

    expect(await outcome()).toEqual(reopened("Comment 900 is not CI's"));
  });

  it("does not take CI's comment on another issue", async () => {
    world.checks.issue_url = `https://api.github.com/repos/${REPO}/issues/77`;

    expect(await outcome()).toEqual(reopened("Comment 900 is not CI's"));
  });

  it("does not take a comment for a commit the proof does not name", async () => {
    prove((proof) => proof.replace("client, aaaa111", "client"));

    expect(await outcome()).toEqual(reopened(`is for ${MERGED}, not a merge in`));
  });

  it.each([
    [{ ...GREEN, conclusion: "failure" }, "Run 501 is not green: failure."],
    [{ ...GREEN, status: "in_progress", conclusion: null }, "Run 501 is not green: in_progress."],
    [{ ...GREEN, path: ".github/workflows/secret-scan.yml" }, "Run 501 is not the `ci` run of"],
    [undefined, "Run 501 does not exist in this repository."],
  ])("needs a green ci run: %j", async (run, reason) => {
    world.runs = { ...world.runs, "501": run as object };

    expect(await outcome()).toEqual(reopened(reason));
  });

  it("needs every other linked run to be green on main", async () => {
    world.runs["502"] = { ...GREEN, head_sha: LEFT_BEHIND };

    expect(await outcome()).toEqual(reopened("Run 502 did not run on a commit of `main`."));
  });
});

describe("a story with frozen screens", () => {
  const linkTable = (): void => {
    prove((proof) =>
      proof
        .replace("Screenshots, side-by-side check,", "Screenshots,")
        .replace("- Owner note", `- Side-by-side check: ${WEB}/issues/7#issuecomment-901\n- Owner note`),
    );
  };
  beforeEach(() => {
    world.screens = ["home-main"];
  });

  it("stays closed when its table says same for every state", async () => {
    linkTable();

    expect(await outcome()).toEqual(untouched(0));
  });

  it('is reopened when the side-by-side check is only "none"', async () => {
    expect(await outcome()).toEqual(reopened("links no comment of this issue"));
  });

  it("is reopened when a state is not in the table", async () => {
    linkTable();
    world.table.body = "| home-main:normal | same | same |";

    expect(await outcome()).toEqual(reopened('home-main: not "same" yet in night.'));
  });

  it.each([{ author_association: "NONE" }, { issue_url: "https://api.github.com/repos/other/app/issues/7" }])(
    "does not take a table with %j",
    async (change) => {
      linkTable();
      Object.assign(world.table, change);

      expect(await outcome()).toEqual(reopened("Comment 901 is not a side-by-side table on this issue."));
    },
  );
});

describe("issues the check leaves alone", () => {
  it.each(["not_planned", "duplicate"])("is one closed as %s", async (reason) => {
    world.issue.state_reason = reason;
    world.comments = [];

    expect(await outcome()).toEqual(untouched(0));
  });

  it("is one without both story labels", async () => {
    world.issue.labels = [{ name: "workplace-v2" }];
    world.comments = [];

    expect(await outcome()).toEqual(untouched(0));
  });

  it("is one somebody already reopened", async () => {
    world.issue.state = "open";
    world.comments = [];

    expect(await outcome()).toEqual(untouched(0));
  });
});

describe("when GitHub cannot be asked", () => {
  it.each(["/issues/7/comments", "/compare/", "/issues/comments/", "/actions/runs/"])(
    "fails the run and reopens nothing (%s)",
    async (path) => {
      world.down = path;

      expect(await outcome()).toEqual(untouched(2));
      expect(printed.join("\n")).toContain("answered 503");
    },
  );

  it.each([
    [["--issue", "7"], {}],
    [["--issue", "7;id"], ENV],
  ])("refuses to start with %j", async (args, env) => {
    expect(await closeGate(args, env)).toBe(2);
    expect(writes).toEqual([]);
  });
});
