// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { ColourCard, PaperBar } from "../../../../components/wp/ui";
import { wpTokens } from "../../../../lib/wp/design/generated/tokens";
import { parseColor } from "../../../../scripts/wp/tokens/model";
import { contrast } from "../design/wcag";
import * as stories from "../../../../components/wp/ui/ColourCard/ColourCard.stories";
import * as paperBarStories from "../../../../components/wp/ui/PaperBar/PaperBar.stories";

afterEach(cleanup);

it("is headed by its title and says live only when told to", () => {
  const { rerender } = render(<ColourCard room="garden" title="Garden" />);

  expect(screen.getByRole("heading", { name: "Garden" })).toBeDefined();
  expect(screen.queryByText("Live")).toBeNull();

  rerender(<ColourCard room="garden" title="Garden" live="Live" />);
  expect(screen.getByText("Live")).toBeDefined();
});

const { signal, room, presence } = wpTokens.color;
const FIXED = new Map<string, string>([
  ...Object.entries(signal).map(([name, colour]) => [`var(--wp-color-signal-${name})`, colour] as const),
  ...Object.entries(room).map(([name, colour]) => [`var(--wp-color-room-${name})`, colour] as const),
]);

/** A colour that is the same in both themes, or a failure: a theme colour is not in the list. */
function fixed(value: string): string {
  const mix = /^color-mix\(in_srgb,(.+)_(\d+)%,(.+)\)$/u.exec(value);
  if (mix === null) {
    const colour = FIXED.get(value);
    if (colour === undefined) throw new Error(`${value} follows the theme`);
    return colour;
  }
  const [, part = "", percent = "", rest = ""] = mix;
  const share = Number(percent) / 100;
  const one = parseColor(fixed(part));
  const other = parseColor(fixed(rest));
  const channels = (["red", "green", "blue"] as const).map((channel) =>
    Math.round(one[channel] * share + other[channel] * (1 - share))
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${channels.join("")}`;
}

function pinned(element: Element | null, token: string): string {
  const prefix = `[--wp-color-${token}:`;
  const name = [...(element?.classList ?? [])].find((entry) => entry.startsWith(prefix));
  if (name === undefined) throw new Error(`--wp-color-${token} is not pinned`);
  return fixed(name.slice(prefix.length, -1));
}

const grounds = [
  ["a paper bar", <PaperBar key="bar" />] as const,
  ...(Object.keys(room) as (keyof typeof room)[])
    .filter((name) => name !== "front-desk")
    .map((name) => [`the ${name} card`, <ColourCard key={name} room={name} title="Room" />] as const),
];

it.each(grounds)("keeps the parts on %s readable in both themes", (_, part) => {
  const { container } = render(part);
  const element = container.firstElementChild;

  // "+4" on its circle, a soft chip and a quiet button under the pointer.
  for (const fill of ["surface2", "tint", "hover"])
    expect(contrast(pinned(element, "head"), pinned(element, fill))).toBeGreaterThanOrEqual(4.5);
  for (const text of ["quiet", "text"]) expect(pinned(element, text)).toBe(signal.ink);
  // Away is left out, as everywhere: it never shows as a bare dot.
  for (const dot of [presence.available, presence["in-call"], presence.focusing])
    expect(contrast(dot, pinned(element, "surface"))).toBeGreaterThanOrEqual(3);
});

it("lets the front desk follow the theme at night, with a shadow by day", () => {
  const { container } = render(<ColourCard room="front-desk" title="Front desk" />);
  const classes = [...(container.firstElementChild?.classList ?? [])];

  expect(classes).toEqual(
    expect.arrayContaining(["bg-room-front-desk", "shadow-soft", "[.t-night_&]:bg-surface2"]),
  );
  expect(
    classes.filter((name) => name.startsWith("[--wp-color-") || name.startsWith("border")),
  ).toStrictEqual([]);
  const { night } = wpTokens.color;
  expect([night.page, night.surface]).not.toContain(night.surface2);
  for (const text of [night.head, night.text, night.quiet])
    expect(contrast(text, night.surface2)).toBeGreaterThanOrEqual(4.5);
});

it("grows in out of a blur", () => {
  const { container } = render(<ColourCard room="garden" title="Garden" />);

  expect(container.firstElementChild?.classList.contains("wp-morph")).toBe(true);
});

const all = [
  ...Object.values(composeStories(stories, preview)),
  ...Object.values(composeStories(paperBarStories, preview)),
];

it.each(all)("renders the %# card or bar story with its words", (Story) => {
  const { container } = render(<Story />);

  expect(container.textContent).not.toBe("");
});
