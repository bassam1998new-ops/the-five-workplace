import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { problemsIn, TOKENS_FILE } from "../../../../scripts/wp/tokens/build";

const root = join(import.meta.dirname, "../../../..");

interface Leaf {
  readonly $value: unknown;
  readonly $extensions?: { readonly "space.thefive": { readonly textTransform: string } };
}
interface Typography {
  readonly fontFamily: string;
  readonly fontWeight: number;
  readonly fontSize: string;
  readonly lineHeight: number;
  readonly letterSpacing: string;
}
type Tree = Record<string, unknown>;

const source = (): Tree => JSON.parse(readFileSync(join(root, TOKENS_FILE), "utf8")) as Tree;

const isLeaf = (node: unknown): node is Leaf => typeof node === "object" && node !== null && "$value" in node;

function leaves(tree: Tree, path = ""): [string, Leaf][] {
  return Object.entries(tree)
    .filter(([key]) => !key.startsWith("$"))
    .flatMap(([key, node]): [string, Leaf][] => {
      const at = path === "" ? key : `${path}.${key}`;
      return isLeaf(node) ? [[at, node]] : leaves(node as Tree, at);
    });
}

/** A type style in the shorthand the issue lists it in. */
function shorthand(leaf: Leaf): unknown {
  if (typeof leaf.$value !== "object" || leaf.$value === null || !("fontSize" in leaf.$value))
    return leaf.$value;
  const style = leaf.$value as Typography;
  const family = style.fontFamily.replace(/\{font\.(\w+)\}/u, "$1");
  const spacing = style.letterSpacing === "0em" ? "" : `, ${style.letterSpacing}`;
  const transform = leaf.$extensions?.["space.thefive"].textTransform;
  return `${String(style.fontWeight)} ${style.fontSize}/${String(style.lineHeight)} ${family}${spacing}${transform === undefined ? "" : `, ${transform}`}`;
}

const themed = (day: string[], night: string[], names: string[]): Tree =>
  Object.fromEntries(
    names.flatMap((name, index) => [
      [`color.day.${name}`, day[index]],
      [`color.night.${name}`, night[index]],
    ]),
  );

const group = (name: string, values: Record<string, unknown>): Tree =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [`${name}.${key}`, value]));

/** The Data block of issue #75, value for value, and `danger` and `danger-text`, approved later on the same issue.
 * `surface3`, red, green and the looks the focus ring and the switch are the `#xs` colours of docs/design-system.md. */
const EXPECTED: Tree = {
  ...themed(
    ["#F3F2EE", "#FFFFFF", "#F4F4F6", "#F1F1F4", "#E6E4DD", "#2B2B28", "#6B6A63", "#111111"].concat([
      "color-mix(in srgb,#111 5%,#fff)",
      "#111111",
      "#FFFFFF",
      "#111111",
      "#FFFFFF",
      "#D44338",
      "#C4352B",
      "rgb(17 17 17 / 26%)",
    ]),
    ["#161616", "#232323", "#2E2E2E", "#2A2A2A", "#363636", "#EDEDE8", "#A3A39B", "#FFFFFF"].concat([
      "color-mix(in srgb,#fff 6%,#232323)",
      "#F7CB57",
      "#111111",
      "#F7CB57",
      "#111111",
      "#FF8577",
      "#FF8A80",
      "rgb(0 0 0 / 55%)",
    ]),
    ["page", "surface", "surface2", "hover", "line", "text", "quiet", "head"].concat([
      "tint",
      "cta-bg",
      "cta-fg",
      "toast-bg",
      "toast-fg",
      "danger",
      "danger-text",
      "veil",
    ]),
  ),
  ...themed(
    ["#E9E7E0", "#D6453A", "#FBE2DE", "#2F8F4E", "#DDF2E2", "#111111"],
    ["#3A3A3E", "#FF8577", "#4A2824", "#7FD39B", "#213A2A", "#F7CB57"],
    ["surface3", "red", "red-soft", "green", "green-soft", "picked"],
  ),
  ...group("color.popup-day", { surface2: "#F4F3EF", quiet: "#66655E", line: "#E4E2DA" }),
  ...group("color.popup-night", {
    surface: "#222224",
    surface2: "#2D2D30",
    quiet: "#A9A9A1",
    line: "#38383B",
    picked: "#F6F5F1",
  }),
  ...group("color.call", { page: "#141322", surface: "#24223A", surface2: "#302E49", surface3: "#45426A" }),
  ...group("color.call", { text: "#EDEDE8", quiet: "#B8B6CC", line: "#3B395A", head: "#FFFFFF" }),
  ...group("color.signal", { butter: "#F6D06A", coral: "#E8574B", ink: "#111111" }),
  ...group("color.signal", {
    paper: "#FFFFFF",
    ok: "#3E9B4F",
    away: "#9A998F",
    focus: "#8B6FE0",
    on: "#2FA365",
    blocked: "#D6453A",
  }),
  ...group("color.signal", {
    good: "#CBE9D3",
    "good-text": "#0F4D25",
    bad: "#FBE2DE",
    "bad-text": "#96291F",
  }),
  ...group("color.room", { meeting: "#F6D06A", "open-workspace": "#D5E39C", "team-desks": "#C3D9F1" }),
  ...group("color.room", { "focus-booths": "#D3CDF6", lounge: "#F5CBB6", "game-corner": "#E6E5DF" }),
  ...group("color.room", { garden: "#CBE9D3", "front-desk": "#FFFFFF" }),
  ...group("color.presence", { available: "#3E9B4F", "in-call": "#E8574B" }),
  ...group("color.presence", { focusing: "#8E7FE0", away: "#9A998F" }),
  ...group("color.glass", { bg: "#1F2024", bg2: "#2A2B30", line: "#3A3B40" }),
  ...group("color.glass", { fg: "#E6E6E1", quiet: "#9A9BA0" }),
  "shadow.day.soft": "0 1px 2px rgb(17 17 17 / 5%), 0 10px 30px rgb(17 17 17 / 6%)",
  "shadow.day.lift": "0 18px 50px rgb(17 17 17 / 14%)",
  "shadow.night.soft": "none",
  "shadow.night.lift": "0 24px 60px rgb(0 0 0 / 50%)",
  "font.head": ["Inter Tight", "Alexandria", "sans-serif"],
  "font.ui": ["Poppins", "Alexandria", "sans-serif"],
  ...group("type", {
    "title-xl": "700 40px/1.1 head, -0.02em",
    "title-l": "700 26px/1.15 head, -0.02em",
    "title-m": "700 20px/1.2 head, -0.02em",
    "title-s": "700 16px/1.25 head, -0.02em",
    body: "400 15px/1.5 ui",
    label: "500 13px/1.4 ui",
    caption: "400 12px/1.4 ui",
    overline: "600 11px/1.3 ui, 0.08em, uppercase",
    numbers: "tabular-nums",
  }),
  ...group("radius", { card: "32px", tile: "20px", inner: "12px", pill: "999px" }),
  ...group("size", { "pill-h": "44px", "icon-btn-min": "40px", "icon-btn-max": "56px" }),
  ...group("size", { "chip-h": "24px", dot: "12px" }),
  ...group("radius", { menu: "24px", row: "16px" }),
  ...group("size", { "row-h": "46px", "row-h-touch": "48px" }),
  "space.base": "4px",
  ...Object.fromEntries(
    [4, 8, 12, 16, 20, 24, 32, 40, 48, 64].map((step) => [`space.${String(step / 4)}`, `${String(step)}px`]),
  ),
  ...group("motion.duration", { rise: "350ms", slide: "320ms", walk: "900ms", morph: "450ms" }),
  ...group("motion.duration", { fade: "350ms", pulse: "2s", leave: "150ms" }),
  ...group("motion.duration", { "tip-delay": "300ms", "tip-fade": "180ms", "tip-move": "250ms" }),
  "motion.ease": [0.22, 1, 0.36, 1],
  "motion.rise-distance": "10px",
  "motion.press-scale": 0.96,
  "motion.morph-distance": "8px",
  "motion.morph-scale": 0.97,
  "motion.morph-blur": "3px",
};

it("holds every value of the issue and nothing else", () => {
  const actual = Object.fromEntries(leaves(source()).map(([path, leaf]) => [path, shorthand(leaf)]));
  expect(actual).toStrictEqual(EXPECTED);
});

it("passes its schema", async () => {
  expect(await problemsIn(root, source())).toStrictEqual([]);
});

it.each([
  ["a colour that is not a colour", { color: { day: { page: { $value: "paper" } } } }, "/color/day/page"],
  ["a length without a unit", { radius: { card: { $value: "32" } } }, "/radius/card"],
  ["an unknown group", { gradient: {} }, "additional properties"],
  [
    "a colour that only Day has",
    { color: { day: { extra: { $value: "#000000" } } } },
    "day and night must have the same names",
  ],
  [
    "a look with a colour that the themes lack",
    { color: { call: { extra: { $value: "#000000" } } } },
    "/color/call/extra must be a colour that day and night have",
  ],
])("rejects %s", async (_, change, problem) => {
  expect((await problemsIn(root, merge(source(), change))).join("\n")).toContain(problem);
});

function merge(into: Tree, change: Tree): Tree {
  const merged = Object.entries(change).map(([key, value]): [string, unknown] => {
    const old = into[key];
    return [
      key,
      typeof old === "object" && typeof value === "object" ? merge(old as Tree, value as Tree) : value,
    ];
  });
  return { ...into, ...Object.fromEntries(merged) };
}
