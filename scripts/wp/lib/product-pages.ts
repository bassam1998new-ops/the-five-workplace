import type { FrozenScreen, FrozenStory } from "./frozen-design.ts";
import { type Feature, featureScreens, type ProductMap } from "./product-map.ts";

const ISSUES = "https://github.com/bassam1998new-ops/the-five-workplace/issues";
const DO_NOT_EDIT = "<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->";

/** The request pages that still have something to draw. */
const REQUESTS: Readonly<Record<string, string>> = {
  "3": "03-shared-parts",
  "10": "10-dina-and-agents",
  "11": "11-phone-browser-and-desktop",
};

type Screens = ReadonlyMap<string, FrozenScreen>;
type Stories = ReadonlyMap<number, FrozenStory>;

const PRODUCTS: readonly (readonly [string, (key: string) => boolean])[] = [
  ["Computer", (key) => !/^(android|ios|marketing) /u.test(key)],
  ["Android", (key) => key.startsWith("android ")],
  ["iPhone", (key) => key.startsWith("ios ")],
  ["Marketing site", (key) => key.startsWith("marketing ")],
];

function areaPage(code: string): string {
  return `${code.toLowerCase()}.md`;
}

function anchor(id: string): string {
  return id.toLowerCase();
}

function storyLink(issue: number, stories: Stories): string {
  const key = /^\[(.+?)\]/u.exec(stories.get(issue)?.title ?? "")?.[1];
  const label = key === undefined || key.startsWith("Request") ? "" : `${key} `;
  return `[${label}#${String(issue)}](${ISSUES}/${String(issue)})`;
}

function screenLink(key: string, screens: Screens): string {
  const screen = screens.get(key);
  if (screen === undefined) return key;
  const number = /^(?:desktop|android|ios) (.+)$/u.exec(key)?.[1];
  const name = number === undefined ? screen.title : `${number} ${screen.title}`;
  return `[${name}](../../${screen.page}) (${String(screen.states.length)})`;
}

function stateCount(keys: readonly string[], screens: Screens): number {
  return keys.reduce((sum, key) => sum + (screens.get(key)?.states.length ?? 0), 0);
}

function featureSection(feature: Feature, screens: Screens, stories: Stories): string {
  const keys = featureScreens(feature, screens);
  const drawn = PRODUCTS.map(([name, isOf]) => [name, keys.filter(isOf)] as const).filter(
    ([, own]) => own.length > 0,
  );
  const phone = [...stories]
    .filter(
      ([issue, story]) =>
        !feature.stories.includes(issue) &&
        feature.android.some((id) => story.screens.has(`android ${id}`) || story.screens.has(`ios ${id}`)),
    )
    .map(([issue]) => issue);
  return [
    `<a id="${anchor(feature.id)}"></a>\n`,
    `## ${feature.id} ${feature.name}\n`,
    `**For:** ${feature.who}. **Why:** ${feature.goal}\n`,
    "**How it must work**\n",
    ...feature.rules.map((rule, index) => `${String(index + 1)}. ${rule}`),
    "",
    "**Frozen design** (the number of states is in brackets; every one is built)\n",
    ...drawn.map(([name, own]) => `- ${name}: ${own.map((key) => screenLink(key, screens)).join(" · ")}`),
    ...(drawn.length === 0 ? ["- No drawing of its own. A new look is never chosen by the builder."] : []),
    ...(feature.requests ?? []).map(
      (id) =>
        `- Request ${id} is not drawn, or only partly: [what waits](../design-requests/${REQUESTS[id.split(".")[0] ?? ""] ?? "README"}.md#d${id.replace(".", "-")})`,
    ),
    "",
    `**Stories:** ${feature.stories.map((issue) => storyLink(issue, stories)).join(" · ")}`,
    ...(phone.length === 0
      ? []
      : [`\n**Phone stories:** ${phone.map((issue) => storyLink(issue, stories)).join(" · ")}`]),
    ...(feature.journeys.length === 0
      ? []
      : [`\n**Checked with:** ${feature.journeys.join(", ")} in [journeys](../testing/journeys.md)`]),
    "",
  ].join("\n");
}

const INTRO = `# Product map

What The Five Workplace is, every feature in it, and how each one must work. It is written from the product designer's side: the owner's frozen design and decisions, in words.

**Workplace is one place where a company is together:** an office you walk through, chat, calls, projects and time, an assistant (Dina) and a team of AI agents. It works alone, and better with The Five HR.

## How to use it

1. Find your feature: your issue names it at the top.
2. Read "How it must work". These rules hold on the computer, on the phones and in the server.
3. Build its frozen screens exactly, in every state. **The design is locked:** only the agent that the owner names as design agent changes it ([the rule](../../AGENTS.md#hard-rule-the-design-is-locked)).
4. The drawing and the words here differ: the drawing wins. Say so on the issue.

## True for every feature

- **Nothing invented.** No screen, button, text or step that is not in the frozen design.
- **Only what I may see.** The server decides what a person may see and do ([roles table](../SPEC.md#4a-permissions-matrix)). The page only shows it.
- **Every moment is drawn:** first day, loading, empty, busy, slow, failed, offline, not allowed. No blank page and no dead end.
- **Any number.** Every list, shelf and row works with none, a few and 40, and stays fast. No fixed number of places in the page, the API or the data, except a limit that the settings set.
- **Nothing is lost.** What a person typed stays, also when something fails. Most actions have Undo, and only the big ones ask first.
- **One truth.** A number, name or status is the same on every page and every device.
- **No business value in the code.** Prices, limits, credits and days come from the settings.
- **English and Arabic, Day and Night, keyboard and screen reader,** on every screen.
- **No sample people or test buttons** ever reach the product.
`;

function indexPage(map: ProductMap, screens: Screens, stories: Stories): string {
  const all = map.features.flatMap((feature) => featureScreens(feature, screens));
  const rows = map.areas.map((area) => {
    const own = map.features.filter((feature) => feature.area === area.code);
    const keys = own.flatMap((feature) => featureScreens(feature, screens));
    return `| [${area.name}](${areaPage(area.code)}) | ${area.goal} | ${String(own.length)} | ${String(keys.length)} | ${String(stateCount(keys, screens))} |`;
  });
  const lists = map.areas.flatMap((area) => [
    `\n### ${area.name}\n`,
    "| Feature | For | What it gives |",
    "|---|---|---|",
    ...map.features
      .filter((feature) => feature.area === area.code)
      .map(
        (feature) =>
          `| [${feature.id} ${feature.name}](${areaPage(area.code)}#${anchor(feature.id)}) | ${feature.who} | ${feature.goal} |`,
      ),
  ]);
  return [
    DO_NOT_EDIT,
    INTRO,
    "## The map\n",
    "| Area | What it is for | Features | Screens | States |",
    "|---|---|---|---|---|",
    ...rows,
    `| **All** | | **${String(map.features.length)}** | **${String(all.length)}** | **${String(stateCount(all, screens))}** |\n`,
    "Screens count the computer, Android, iPhone and the marketing site.\n",
    "## Feature list",
    ...lists,
    "\n## Work without a screen\n",
    "These stories carry all features. They have no design of their own.\n",
    ...Object.entries(map.foundations).map(
      ([name, issues]) => `- **${name}:** ${issues.map((issue) => storyLink(issue, stories)).join(" · ")}`,
    ),
    "\n## In the prototype only\n",
    ...Object.entries(map.prototypeOnly).map(([key, why]) => `- \`${key}\`: ${why}`),
    "",
  ].join("\n");
}

export function productPages(map: ProductMap, screens: Screens, stories: Stories): Map<string, string> {
  const pages = map.areas.map((area) => {
    const own = map.features.filter((feature) => feature.area === area.code);
    const text = [
      DO_NOT_EDIT,
      `# ${area.name}\n`,
      `${area.goal} Back to the [product map](README.md).\n`,
      ...own.map((feature) => featureSection(feature, screens, stories)),
    ].join("\n");
    return [areaPage(area.code), `${text.trimEnd()}\n`] as const;
  });
  return new Map([["README.md", indexPage(map, screens, stories)], ...pages]);
}
