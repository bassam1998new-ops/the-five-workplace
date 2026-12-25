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

const { signal, room } = wpTokens.color;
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
  ["a paper bar", <PaperBar key="bar" />, signal.paper] as const,
  ...(Object.keys(room) as (keyof typeof room)[]).map(
    (name) => [`the ${name} card`, <ColourCard key={name} room={name} title="Room" />, room[name]] as const,
  ),
];

it.each(grounds)("keeps the parts on %s readable in both themes", (_, part, ground) => {
  const { container } = render(part);
  const element = container.firstElementChild;

  // The ring around a face has to disappear into what the face stands on.
  expect(pinned(element, "surface")).toBe(ground);
  // "+4" on its circle, a soft chip and a quiet button under the pointer.
  for (const fill of ["surface2", "tint", "hover"])
    expect(contrast(pinned(element, "head"), pinned(element, fill))).toBeGreaterThanOrEqual(4.5);
  for (const text of ["quiet", "text"]) expect(pinned(element, text)).toBe(signal.ink);
});

const all = [
  ...Object.values(composeStories(stories, preview)),
  ...Object.values(composeStories(paperBarStories, preview)),
];

it.each(all)("renders the %# card or bar story with its words", (Story) => {
  const { container } = render(<Story />);

  expect(container.textContent).not.toBe("");
});
