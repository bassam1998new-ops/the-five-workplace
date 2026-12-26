import { describe, expect, it } from "vitest";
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
    [{ android: [] }, '"android 17.1" belongs to no feature.'],
    [{ everyday: ["chat-main", "chat-old"] }, 'CHAT-2 names "chat-old", which is not a frozen screen.'],
    [{ rules: [] }, "CHAT-2 does not say how it must work."],
    [{ stories: [44] }, "#45 [WP-31] Send has no feature."],
  ])("is refused with %j", (change, reason) => {
    expect(problems(change)).toEqual([reason]);
  });

  it("is refused when two features hold one screen", () => {
    const second = { ...SEND, id: "CHAT-9", designed: [], android: [] };

    expect(problems({}, second)).toEqual(['"chat-main" belongs to more than one feature: CHAT-2, CHAT-9.']);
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
