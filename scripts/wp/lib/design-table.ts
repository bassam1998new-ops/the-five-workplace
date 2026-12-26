import type { FrozenScreen, FrozenStory } from "./frozen-design.ts";

/**
 * The side-by-side table of a story, read back from its comments: a row for each state,
 * "| android 6.2:failed | same | same |", or for a screen that another story builds,
 * "| android 6.2 | built in #45 |".
 */
function rows(text: string): Map<string, readonly string[]> {
  const found = new Map<string, readonly string[]>();
  for (const line of text.split(/\r?\n/u)) {
    if (!line.trimStart().startsWith("|")) continue;
    const [name = "", ...cells] = line
      .trim()
      .replaceAll(/^\||\|$/gu, "")
      .split("|")
      .map((cell) => cell.replaceAll("`", "").trim());
    if (name !== "") found.set(name, cells);
  }
  return found;
}

function builtElsewhere(
  key: string,
  issue: number,
  cells: readonly string[] | undefined,
  stories: ReadonlyMap<number, FrozenStory>,
): boolean {
  const other = Number(/^built in #(\d+)$/iu.exec(cells?.[0] ?? "")?.[1]);
  return other !== issue && stories.get(other)?.screens.has(key) === true;
}

/** What is still open before every state of the story's frozen screens is "same". */
export function designFailures(
  issue: number,
  text: string,
  screens: ReadonlyMap<string, FrozenScreen>,
  stories: ReadonlyMap<number, FrozenStory>,
): string[] {
  const table = rows(text);
  const same = (name: string): boolean => {
    const cells = table.get(name) ?? [];
    return cells.length > 0 && cells.every((cell) => cell.toLowerCase() === "same");
  };
  return [...(stories.get(issue)?.screens ?? [])].flatMap((key) => {
    if (builtElsewhere(key, issue, table.get(key), stories)) return [];
    const open = (screens.get(key)?.states ?? []).filter((state) => !same(`${key}:${state}`));
    return open.length === 0 ? [] : [`${key}: not "same" yet in ${open.join(", ")}.`];
  });
}

export function emptyTable(
  issue: number,
  screens: ReadonlyMap<string, FrozenScreen>,
  stories: ReadonlyMap<number, FrozenStory>,
): string {
  const states = [...(stories.get(issue)?.screens ?? [])].flatMap((key) =>
    (screens.get(key)?.states ?? []).map((state) => `| ${key}:${state} |  |  |`),
  );
  return ["| State | Day | Night |", "|---|---|---|", ...states].join("\n");
}
