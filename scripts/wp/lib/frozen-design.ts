import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "../../..");

/** One screen of a frozen prototype. The key is unique over all products: "home-main", "android 6.2". */
export interface FrozenScreen {
  readonly key: string;
  readonly title: string;
  readonly states: readonly string[];
  /** The page with its pictures, from the root of the repo. */
  readonly page: string;
}

type Links = Readonly<
  Partial<Record<"designed" | "agents" | "android" | "ios" | "marketing", readonly string[]>>
>;

interface NumberedScreen {
  readonly id: string;
  readonly title: string;
  readonly states: readonly (readonly [string, string])[];
}

export function readJson(file: string): unknown {
  return JSON.parse(readFileSync(join(ROOT, file), "utf8"));
}

function numbered(product: string, file: string, folder: string): FrozenScreen[] {
  return (readJson(file) as NumberedScreen[]).map(({ id, title, states }) => ({
    key: `${product} ${id}`,
    title,
    states: states.map(([state]) => state),
    page: `${folder}/${(id.split(".")[0] ?? "").padStart(2, "0")}.md#s${id.replace(".", "-")}`,
  }));
}

export function frozenScreens(): Map<string, FrozenScreen> {
  const everyday = readJson("prototype/tools/catalog.json") as {
    readonly id: string;
    readonly board: string;
    readonly title: string;
    readonly states: readonly string[];
  }[];
  const agents = readJson("prototype/tools/agents.json") as { group: string; states: string[] }[];
  const marketing = readJson("prototype/tools/marketing.json") as { file: string; title: string }[];
  const screens: FrozenScreen[] = [
    ...everyday.map(({ id, board, title, states }) => ({
      key: id,
      title,
      states,
      page: `prototype/screens/${board.toLowerCase()}.md#${id}`,
    })),
    ...numbered("desktop", "prototype/tools/designed.json", "prototype/designed"),
    ...agents.map(({ group, states }) => ({
      key: `agents ${group}`,
      title: group,
      states,
      page: `prototype/agents-more.md#${group.toLowerCase().replaceAll(" ", "-")}`,
    })),
    ...numbered("android", "prototype/tools/android.json", "prototype/android/pages"),
    ...numbered("ios", "prototype/tools/ios.json", "prototype/ios/pages"),
    ...marketing.map(({ file, title }) => ({
      key: `marketing ${file}`,
      title,
      states: ["desktop", "phone"],
      page: "prototype/marketing/SCREENS.md",
    })),
  ];
  return new Map(screens.map((screen) => [screen.key, screen]));
}

export function linkedKeys(links: Links): string[] {
  return [
    ...(links.designed ?? []).map((id) => `desktop ${id}`),
    ...(links.agents ?? []).map((id) => `agents ${id}`),
    ...(links.android ?? []).map((id) => `android ${id}`),
    ...(links.ios ?? []).map((id) => `ios ${id}`),
    ...(links.marketing ?? []).map((id) => `marketing ${id}`),
  ];
}

export interface FrozenStory {
  readonly title: string;
  readonly screens: ReadonlySet<string>;
}

/** Every story with the frozen screens it builds, by issue number. */
export function frozenStories(): Map<number, FrozenStory> {
  const stories = new Map<number, { title: string; screens: Set<string> }>();
  const add = (issue: number, title: string, keys: readonly string[]): void => {
    const story = stories.get(issue) ?? { title, screens: new Set<string>() };
    for (const key of keys) story.screens.add(key);
    stories.set(issue, story);
  };
  const rows = readJson("docs/ISSUE-SCREENS.json") as (Links & {
    readonly issue: number;
    readonly title: string;
    readonly type: string;
    readonly screens: readonly string[];
  })[];
  for (const row of rows) {
    if (row.type === "story") add(row.issue, row.title, [...row.screens, ...linkedKeys(row)]);
  }
  return stories;
}
