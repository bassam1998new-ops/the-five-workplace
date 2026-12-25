// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { Badge, LiveChip } from "../../../../components/wp/ui";
import * as badgeStories from "../../../../components/wp/ui/Badge/Badge.stories";
import * as chipStories from "../../../../components/wp/ui/Chip/Chip.stories";
import * as liveChipStories from "../../../../components/wp/ui/LiveChip/LiveChip.stories";

afterEach(cleanup);

it("says live in words and hides the dot from screen readers", () => {
  render(<LiveChip>Live</LiveChip>);
  const chip = screen.getByText("Live");

  expect(chip.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
});

it("shows a count with the alert colour only when asked", () => {
  render(
    <>
      <Badge>7</Badge>
      <Badge tone="alert">2</Badge>
    </>,
  );

  expect(screen.getByText("7").classList.contains("bg-signal-coral")).toBe(false);
  expect(screen.getByText("2").classList.contains("bg-signal-coral")).toBe(true);
});

const stories = [
  ...Object.values(composeStories(badgeStories, preview)),
  ...Object.values(composeStories(chipStories, preview)),
  ...Object.values(composeStories(liveChipStories, preview)),
];

it.each(stories)("renders the %# chip or badge story with its word", (Story) => {
  const { container } = render(<Story />);

  expect(container.textContent).not.toBe("");
});
