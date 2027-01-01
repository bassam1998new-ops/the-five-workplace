import { describe, expect, it } from "vitest";
import { wpTokens } from "../../../../lib/wp/design/generated/tokens";
import { parseColor, THEMES } from "../../../../scripts/wp/tokens/model";
import { contrast } from "./wcag";

const TEXT = 4.5;
const LARGE_OR_CONTROL = 3;

const { signal, room, presence, glass } = wpTokens.color;

describe.each(THEMES)("%s", (theme) => {
  const colors = wpTokens.color[theme];

  it.each([
    ["text on page", colors.text, colors.page],
    ["text on surface", colors.text, colors.surface],
    ["quiet on page", colors.quiet, colors.page],
    ["quiet on surface", colors.quiet, colors.surface],
    ["the main action", colors["cta-fg"], colors["cta-bg"]],
    ["a toast", colors["toast-fg"], colors["toast-bg"]],
  ])("reads %s as body text", (_, fore, back) => {
    expect(contrast(fore, back)).toBeGreaterThanOrEqual(TEXT);
  });

  // The away dot is left out: at 2.87:1 the board always puts its word beside it.
  it.each([
    ["a heading on surface", colors.head, colors.surface],
    ["the available dot", presence.available, colors.surface],
    ["the in-call dot", presence["in-call"], colors.surface],
    ["the focusing dot", presence.focusing, colors.surface],
    ["field error words on page", colors["danger-text"], colors.page],
    ["field error words on surface", colors["danger-text"], colors.surface],
    ["field error words on surface2", colors["danger-text"], colors.surface2],
    ["the focus ring on page", signal.focus, colors.page],
    ["the focus ring on surface", signal.focus, colors.surface],
    ["an invalid field's border on page", colors.red, colors.page],
    ["an invalid field's border on surface", colors.red, colors.surface],
    ["an invalid field's border on surface2", colors.red, colors.surface2],
  ])("shows %s", (_, fore, back) => {
    expect(contrast(fore, back)).toBeGreaterThanOrEqual(LARGE_OR_CONTROL);
  });
});

const { day, night } = wpTokens.color;

describe.each([
  ["a popup by day", { ...day, ...wpTokens.color["popup-day"] }],
  ["a popup by night", { ...night, ...wpTokens.color["popup-night"] }],
  ["a call by day", { ...day, ...wpTokens.color.call }],
  ["a call by night", { ...night, ...wpTokens.color.call }],
])("%s", (_, colors) => {
  it.each(["surface", "surface2"] as const)("reads every kind of words on %s", (back) => {
    const words = [colors.head, colors.text, colors.quiet].map((fore) => contrast(fore, colors[back]));
    expect(Math.min(...words)).toBeGreaterThanOrEqual(TEXT);
  });

  it("reads the chosen option of a pill", () => {
    expect(contrast(colors["cta-fg"], colors.picked)).toBeGreaterThanOrEqual(TEXT);
  });

  it("shows red and green signs on surface", () => {
    const signs = [colors.red, colors.green].map((fore) => contrast(fore, colors.surface));
    expect(Math.min(...signs)).toBeGreaterThanOrEqual(LARGE_OR_CONTROL);
  });
});

it.each([
  ["red by day", day.text, day["red-soft"]],
  ["green by day", day.text, day["green-soft"]],
  ["red by night", night.text, night["red-soft"]],
  ["green by night", night.text, night["green-soft"]],
])("reads words on soft %s", (_, fore, back) => {
  expect(contrast(fore, back)).toBeGreaterThanOrEqual(TEXT);
});

it.each(Object.entries(room))("reads ink on the %s room card", (_, color) => {
  expect(contrast(signal.ink, color)).toBeGreaterThanOrEqual(TEXT);
});

it.each([
  ["ink on coral", signal.ink, signal.coral],
  ["ink on butter", signal.ink, signal.butter],
  ["a good state", signal["good-text"], signal.good],
  ["a bad state", signal["bad-text"], signal.bad],
  ["glass text", glass.fg, glass.bg],
  ["glass text on its second fill", glass.fg, glass.bg2],
  ["quiet glass text", glass.quiet, glass.bg],
  ["quiet glass text on its second fill", glass.quiet, glass.bg2],
])("reads %s", (_, fore, back) => {
  expect(contrast(fore, back)).toBeGreaterThanOrEqual(TEXT);
});

// The figures the issue states, so a changed colour is noticed even while it still passes.
it.each([
  [wpTokens.color.day.quiet, wpTokens.color.day.page, 4.85],
  [wpTokens.color.night.quiet, wpTokens.color.night.surface, 6.19],
  [signal.ink, wpTokens.color.night["cta-bg"], 12.26],
  [signal.coral, signal.paper, 3.56],
  [signal.away, signal.paper, 2.87],
])("measures %s on %s as %f to 1", (fore, back, ratio) => {
  expect(contrast(fore, back)).toBeCloseTo(ratio, 2);
});

// The owner chose the drawn red for Delete by day, which is a little under the floor of 4.5 (#75).
it.each([
  ["day", signal.paper, 4.4],
  ["night", signal.ink, 8.02],
] as const)("reads Delete by %s at %s, %f to 1", (theme, words, ratio) => {
  expect(contrast(words, wpTokens.color[theme].red)).toBeCloseTo(ratio, 1);
});

/** What the eye gets where the veil lies over the page. */
function veiled(page: string, veil: string): string {
  const under = parseColor(page);
  const over = parseColor(veil);
  const mix = (channel: "red" | "green" | "blue"): string =>
    Math.round(over[channel] * over.alpha + under[channel] * (1 - over.alpha))
      .toString(16)
      .padStart(2, "0");
  return `#${mix("red")}${mix("green")}${mix("blue")}`;
}

// A popup's edge is not text or a control, so there is no floor; a changed colour is still noticed.
it.each([
  ["day", 2],
  ["night", 1.26],
] as const)("sets a popup off the veiled %s page by %f to 1", (theme, ratio) => {
  const { surface, page, veil } = wpTokens.color[theme];
  expect(contrast(surface, veiled(page, veil))).toBeCloseTo(ratio, 2);
});
