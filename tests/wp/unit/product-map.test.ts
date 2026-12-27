import { describe, expect, it } from "vitest";
import { designFailures, emptyTable } from "../../../scripts/wp/lib/design-table";
import { type FrozenScreen, frozenScreens, frozenStories } from "../../../scripts/wp/lib/frozen-design";
import { type Feature, mapProblems, type ProductMap } from "../../../scripts/wp/lib/product-map";

const screen = (key: string, ...states: string[]): [string, FrozenScreen] => [
  key,
  { key, title: key, states, page: "" },
];
const SCREENS = new Map([
  screen("chat-main", "normal", "night"),
  screen("desktop 6.2", "failed"),
  screen("android 6.2", "failed"),
  screen("desktop 17.1", "all"),
  screen("android 17.1", "off"),
  screen("ios 6.2", "failed"),
  screen("ios 17.1", "off"),
  screen("ios 26.1", "ask"),
]);
const STORIES = new Map([
  [45, { title: "[WP-31] Send", screens: new Set(["chat-main", "desktop 6.2"]) }],
  [44, { title: "[WP-30] Channels", screens: new Set(["chat-main"]) }],
]);

const SEND: Feature = {
  id: "CHAT-2",
  area: "CHAT",
  name: "Send",
  who: "Everyone",
  goal: "Messages arrive.",
  rules: ["A message shows at once."],
  stories: [44, 45],
  journeys: [],
  everyday: ["chat-main"],
  designed: ["6.2", "17.1"],
  agents: [],
  android: ["17.1"],
  ios: ["26.1"],
  marketing: [],
};
const problems = (change: Partial<Feature>, ...more: Feature[]): string[] => {
  const map: ProductMap = {
    areas: [],
    features: [{ ...SEND, ...change }, ...more],
    foundations: {},
    prototypeOnly: {},
  };
  return mapProblems(map, SCREENS, STORIES);
};

describe("the product map", () => {
  it("is fine when every screen has one feature", () => {
    expect(problems({})).toEqual([]);
  });

  it.each([
    [{ everyday: [] }, '"chat-main" belongs to no feature.'],
    [{ ios: [] }, '"ios 26.1" belongs to no feature.'],
    [{ ios: ["26.1", "26.9"] }, 'CHAT-2 names "ios 26.9", which is not a frozen screen.'],
    [{ everyday: ["chat-main", "chat-old"] }, 'CHAT-2 names "chat-old", which is not a frozen screen.'],
    [{ rules: [] }, "CHAT-2 does not say how it must work."],
    [{ stories: [44] }, "#45 [WP-31] Send has no feature."],
  ])("is refused with %j", (change, reason) => {
    expect(problems(change)).toEqual([reason]);
  });

  it("takes the iPhone screen along with the Android one", () => {
    expect(problems({ android: [] })).toEqual([
      '"android 17.1" belongs to no feature.',
      '"ios 17.1" belongs to no feature.',
    ]);
  });

  it("is refused when two features hold one screen", () => {
    const second = { ...SEND, id: "CHAT-9", designed: [], android: [], ios: [] };

    expect(problems({}, second)).toEqual(['"chat-main" belongs to more than one feature: CHAT-2, CHAT-9.']);
  });
});

describe("the side-by-side table", () => {
  const FULL =
    "| `chat-main:normal` | same | Same |\n| chat-main:night | same |\n| desktop 6.2:failed | same | same |";
  const failures = (text: string): string[] => designFailures(45, text, SCREENS, STORIES);

  it("passes when every state says same", () => {
    expect(failures(FULL)).toEqual([]);
  });

  it.each([
    ["a state is missing", FULL.replace(/.*night.*\n/u, "")],
    ["a state differs", FULL.replace("night | same", "night | the button is higher")],
    ["one of two looks is empty", FULL.replace("night | same |", "night | same | |")],
  ])("fails when %s", (_, text) => {
    expect(failures(text)).toEqual(['chat-main: not "same" yet in night.']);
  });

  it("takes a screen that another story builds, only when that story has it", () => {
    const rest = "| desktop 6.2:failed | same |";

    expect(failures(`| chat-main | built in #44 |\n${rest}`)).toEqual([]);
    expect(failures(`| chat-main | built in #45 |\n${rest}`)).toHaveLength(1);
    expect(failures(`| chat-main | built in #99 |\n${rest}`)).toHaveLength(1);
  });

  it("is printed with a row for each state, and does not pass while it is empty", () => {
    const empty = emptyTable(45, SCREENS, STORIES);

    expect(empty.split("\n")).toHaveLength(5);
    expect(failures(empty)).toHaveLength(2);
  });
});

describe("the frozen design in this repo", () => {
  it("gives each story only screens that exist", () => {
    const screens = frozenScreens();
    const unknown = [...frozenStories().values()].flatMap((story) =>
      [...story.screens].filter((key) => !screens.has(key)),
    );

    expect(unknown).toEqual([]);
  });
});
