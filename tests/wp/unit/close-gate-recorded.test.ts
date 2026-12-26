import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closeGate } from "../../../scripts/wp/close-gate";

const HERE = "example-org/example-app";
const ANDROID = "example-org/five-workplace-android";
const SHA = "abc1234";
const VIDEO = `https://github.com/${HERE}/releases/download/recordings/J-04-owner.webm`;

const RECORDED = `### Recorded proof
- Run on: beta, ${SHA}
- Journeys: J-04 as Mona (owner), J-04 as Omar (member)
- Recordings: ${VIDEO}
- Still there: yes, after a reload and for Omar; Lina, a guest, does not see it
- Made to fail: network off while sending
- Beside the prototype: every state the same
- Not possible: none
- Builder: Falcon
`;
const SECOND = `### Second check
- Verdict: PASS
- Checker: Heron
- Run on: beta, ${SHA}
- Done again: J-04 as Mona → the message arrived
- Problems: none
`;
const YES = "### Owner said yes\nIn chat: good";

interface World {
  labels: string[];
  comments: string[];
  stories: { number: number; state: string }[];
  assets: { name: string; size: number }[];
  /** Commits on `main`, by repository. */
  main: Record<string, string[]>;
  runs: Record<string, object>;
}

let world: World;
let printed = "";

const frozen = vi.hoisted(() => ({ issues: [] as number[] }));
vi.mock("../../../scripts/wp/lib/frozen-design", () => ({
  frozenScreens: () => new Map(),
  frozenStories: () => new Map(frozen.issues.map((n) => [n, { title: "", screens: new Set(["home"]) }])),
}));

/** Commits are in the order they were merged. */
function compared(repository: string, base: string, head: string): object | undefined {
  const commits = world.main[repository] ?? [];
  const last = head === "main" ? commits.length - 1 : commits.indexOf(head);
  if (!commits.includes(base)) return undefined;
  return { status: commits.indexOf(base) <= last ? "ahead" : "behind" };
}

function answer(repository: string, path: string): unknown {
  const [, base, head] = /^\/compare\/(\w+)\.\.\.(\w+)/u.exec(path) ?? [];
  if (base !== undefined && head !== undefined) return compared(repository, base, head);
  if (path.startsWith("/actions/runs/")) return world.runs[`${repository}${path}`];
  const pages: Record<string, unknown> = {
    "/issues/7": {
      state: "closed",
      state_reason: "completed",
      labels: world.labels.map((name) => ({ name })),
    },
    "/issues/7/sub_issues": world.stories,
    "/issues/7/comments": world.comments.map((body) => ({ body, author_association: "OWNER" })),
    "/releases/tags/recordings": { assets: world.assets },
  };
  return pages[path.split("?")[0] ?? ""];
}

function github(url: string): Promise<Response> {
  const [, repository = "", path = ""] = /\/repos\/([\w-]+\/[\w-]+)(.*)$/u.exec(url) ?? [];
  const found = answer(repository, path);
  return Promise.resolve(found === undefined ? new Response("", { status: 404 }) : Response.json(found));
}

async function failures(): Promise<string[]> {
  printed = "";
  const env = { GITHUB_TOKEN: "sk-test-REPLACE-ME", GITHUB_REPOSITORY: HERE };
  const code = await closeGate(["--issue", "7", "--dry-run"], env);
  const found = (printed.match(/^- .*$/gmu) ?? []).map((line) => line.slice(2));
  expect(code).toBe(found.length === 0 ? 0 : 1);
  return found;
}

beforeEach(() => {
  frozen.issues = [31];
  world = {
    labels: ["workplace-v2", "wp:type-epic"],
    comments: [RECORDED, SECOND, YES],
    stories: [{ number: 31, state: "closed" }],
    assets: [{ name: "J-04-owner.webm", size: 900 }],
    main: { [HERE]: [SHA], [ANDROID]: ["dddd444", "eeee555"] },
    runs: {},
  };
  vi.stubGlobal("fetch", github);
  const print = (line: string): void => void (printed += `${line}\n`);
  vi.spyOn(console, "log").mockImplementation(print);
  vi.spyOn(console, "error").mockImplementation(print);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const proof = (from: string, to: string): void => {
  world.comments = [RECORDED.replace(from, to), SECOND, YES];
};

describe("an epic", () => {
  it("closes with its recording, a second check and the owner's yes", async () => {
    expect(await failures()).toEqual([]);
  });

  it.each(["PASS WITH NOTES", "**PASS**"])("takes the verdict %s", async (verdict) => {
    world.comments[1] = SECOND.replace("PASS", verdict);

    expect(await failures()).toEqual([]);
  });

  it("names each missing thing", async () => {
    world.stories.push({ number: 32, state: "open" });
    world.comments = [RECORDED.replace("- Made to fail: network off while sending\n", "")];

    expect(await failures()).toEqual([
      "`Made to fail` is missing.",
      "These stories are still open: #32.",
      'No "### Second check" comment comes after the recorded proof.',
      'No "### Owner said yes" comment comes after the recorded proof.',
    ]);
  });

  it("is told when nothing was posted", async () => {
    world.comments = [];

    expect((await failures()).join()).toContain('starts with "### Recorded proof"');
  });

  it("needs a new check after a new recording", async () => {
    world.comments = [SECOND, YES, RECORDED];

    expect(await failures()).toHaveLength(2);
  });

  it("does not close on a FAIL, or on a check by its own builder", async () => {
    world.comments[1] = SECOND.replace("PASS", "FAIL").replace("Heron", "Falcon");

    expect(await failures()).toEqual([
      "The second check does not say `PASS` or `PASS WITH NOTES`.",
      "The checker is the builder. Somebody else has to check.",
    ]);
  });

  it("does not take a video that is not there", async () => {
    world.assets = [];

    expect((await failures()).join()).toContain("J-04-owner.webm is not in the `recordings` release");
  });

  it("does not take a commit that is not on main", async () => {
    proof(SHA, "fff9999");

    expect(await failures()).toEqual(["`Run on`: commit fff9999 is not on `main`."]);
  });
});

describe("work that cannot be filmed", () => {
  it("without a screen shows a green run instead", async () => {
    frozen.issues = [];
    proof(VIDEO, `https://github.com/${ANDROID}/actions/runs/9`);
    expect(await failures()).toEqual(["Run 9 does not exist in this repository."]);

    world.runs[`${ANDROID}/actions/runs/9`] = { status: "completed", conclusion: "success" };
    expect(await failures()).toEqual([]);
  });

  it("with a screen needs a video", async () => {
    proof(VIDEO, "none");

    expect(await failures()).toEqual(["`Recordings` links no video, and this work has screens."]);
  });

  it("closes without one when the reason is written and the owner says yes", async () => {
    proof(VIDEO, "none");
    world.comments[0] = (world.comments[0] ?? "").replace("possible: none", "possible: no Mac to film on");
    expect(await failures()).toEqual([]);

    world.comments.pop();
    expect(await failures()).toHaveLength(2);
  });
});

describe("a task labelled needs-recording", () => {
  beforeEach(() => {
    world.labels = ["workplace-v2", "needs-recording"];
    world.stories = [];
  });

  it("closes without the owner when everything was possible", async () => {
    world.comments = [RECORDED, SECOND];

    expect(await failures()).toEqual([]);
  });

  it("asks the owner when something was not", async () => {
    world.comments = [RECORDED.replace("possible: none", "possible: the bank page"), SECOND];

    expect(await failures()).toEqual(['No "### Owner said yes" comment comes after the recorded proof.']);
  });
});

it("asks nothing for an issue without a proof label", async () => {
  world.labels = ["workplace-v2", "bug"];
  world.comments = [];

  expect(await failures()).toEqual([]);
});

it.each([
  ["Recorded proof", 0],
  ["Second check", 1],
])("finds every blank line of the %s template", async (name, index) => {
  const page = await readFile(
    join(import.meta.dirname, "../../../docs/DEFINITION-OF-READY-AND-DONE.md"),
    "utf8",
  );
  const template = new RegExp(`\`\`\`markdown\\n(### ${name}[\\s\\S]*?)\\n\`\`\``, "u").exec(page)?.[1] ?? "";
  world.comments[index] = template;
  const fields = template.match(/^- /gmu) ?? [];

  const blank = (await failures()).filter((line) => line.includes("still holds a placeholder"));
  expect(fields.length).toBeGreaterThan(4);
  expect(blank).toHaveLength(fields.length);
});

describe("a phone story", () => {
  const RUN = `https://github.com/${ANDROID}/actions/runs/5`;
  const DONE = `### Proof of done
- Pull requests: example-org/five-workplace-android#5 (merged as dddd444)
- Automatic checks: ${RUN}
- Beta deploy, RLS tests, Journeys run on the beta, Screenshots, Side-by-side check, First-day screens: none
- Acceptance criteria:
  - [x] It opens → test
- Not done or changed: none
- Owner note: none
`;
  beforeEach(() => {
    frozen.issues = [];
    world.labels = ["workplace-v2", "wp:type-story", "app:android"];
    world.comments = [DONE];
    const run = { status: "completed", conclusion: "success", head_sha: "eeee555" };
    world.runs[`${ANDROID}/actions/runs/5`] = { ...run, path: ".github/workflows/android-ci.yml" };
  });

  it("closes with a merge and a green run of the app's own repo", async () => {
    expect(await failures()).toEqual([]);
  });

  it("needs that run", async () => {
    world.comments = [DONE.replace(RUN, "green")];

    expect((await failures()).join()).toContain("links no green `android-ci.yml` run");
  });

  it("does not take a run from before the merge, or of something else", async () => {
    world.runs[`${ANDROID}/actions/runs/5`] = {
      ...world.runs[`${ANDROID}/actions/runs/5`],
      head_sha: "dddd444",
    };
    world.comments = [DONE.replace("dddd444", "eeee555")];
    expect(await failures()).toEqual(["Run 5 ran before eeee555 was merged."]);

    world.runs[`${ANDROID}/actions/runs/5`] = { status: "completed", conclusion: "success", path: "x" };
    expect((await failures()).join()).toContain("Run 5 is not a `android-ci.yml` run on `main`");
  });

  it("needs a merge in every app it is for", async () => {
    world.labels.push("app:iphone");

    expect(await failures()).toEqual([
      "`Pull requests` names no merge in example-org/five-workplace-ios (app:iphone).",
    ]);
  });
});
