import { describe, expect, it } from "vitest";
import { wpTokens } from "../../../../lib/wp/design/generated/tokens";
import { parseColor, THEMES } from "../../../../scripts/wp/tokens/model";

/** WCAG 2.2, "relative luminance". */
function luminance(color: string): number {
  const { red, green, blue } = parseColor(color);
  const [r = 0, g = 0, b = 0] = [red, green, blue].map((channel) => {
    const share = channel / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one: string, other: string): number {
  const [light = 0, dark = 0] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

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
    ["a focused field's border on page", colors["field-focus"], colors.page],
    ["a focused field's border on surface", colors["field-focus"], colors.surface],
    ["a focused field's border on surface2", colors["field-focus"], colors.surface2],
    ["an invalid field's border on page", signal.coral, colors.page],
    ["an invalid field's border on surface", signal.coral, colors.surface],
    ["an invalid field's border on surface2", signal.coral, colors.surface2],
  ])("shows %s", (_, fore, back) => {
    expect(contrast(fore, back)).toBeGreaterThanOrEqual(LARGE_OR_CONTROL);
  });
});

it.each(Object.entries(room))("reads ink on the %s room card", (_, color) => {
  expect(contrast(signal.ink, color)).toBeGreaterThanOrEqual(TEXT);
});

it.each([
  ["ink on coral", signal.ink, signal.coral],
  ["ink on butter", signal.ink, signal.butter],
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
