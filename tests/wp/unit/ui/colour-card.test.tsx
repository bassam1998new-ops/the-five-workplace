// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { ColourCard, PaperBar } from "../../../../components/wp/ui";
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

it.each([
  ["card", <ColourCard key="card" room="lounge" title="Lounge" />],
  ["bar", <PaperBar key="bar">2 here now</PaperBar>],
])("keeps the text on a %s ink in both themes", (_, part) => {
  const { container } = render(part);
  const classes = container.firstElementChild?.classList;

  expect(classes).toContain("text-signal-ink");
  for (const token of ["head", "quiet", "text"])
    expect(classes).toContain(`[--wp-color-${token}:var(--wp-color-signal-ink)]`);
});

const all = [
  ...Object.values(composeStories(stories, preview)),
  ...Object.values(composeStories(paperBarStories, preview)),
];

it.each(all)("renders the %# card or bar story with its words", (Story) => {
  const { container } = render(<Story />);

  expect(container.textContent).not.toBe("");
});
