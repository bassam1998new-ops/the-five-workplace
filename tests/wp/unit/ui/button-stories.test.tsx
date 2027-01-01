// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import * as buttonStories from "../../../../components/wp/ui/Button/Button.stories";
import * as iconButtonStories from "../../../../components/wp/ui/IconButton/IconButton.stories";

afterEach(cleanup);

const stories = [
  ...Object.entries(composeStories(buttonStories, preview)),
  ...Object.entries(composeStories(iconButtonStories, preview)),
  // Several buttons in one story; arabic-stories.test.tsx checks each of them.
].filter(([name]) => name !== "ArabicText");

it.each(stories)("renders the %s story as a named button", (_, Story) => {
  render(<Story />);

  expect(screen.getByRole("button", { name: /.+/ })).toBeDefined();
});

it.each([
  [buttonStories, "Join room"],
  [iconButtonStories, "Invite"],
])("focuses the button in the Focused story of %#", async (module, name) => {
  const { Focused } = composeStories(module, preview);
  const { container } = render(<Focused />);
  await Focused.play?.({ canvasElement: container });

  expect(document.activeElement).toBe(screen.getByRole("button", { name }));
});
