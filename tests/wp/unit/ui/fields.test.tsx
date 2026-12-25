// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { Input, Textarea } from "../../../../components/wp/ui";
import * as inputStories from "../../../../components/wp/ui/Input/Input.stories";
import * as textareaStories from "../../../../components/wp/ui/Textarea/Textarea.stories";

afterEach(cleanup);

it("is a text field unless told otherwise", () => {
  render(<Input aria-label="Room name" />);

  expect(screen.getByRole("textbox", { name: "Room name" }).getAttribute("type")).toBe("text");
});

it.each([Input, Textarea])("wears the field look and no ring", (Part) => {
  render(<Part aria-label="Note" />);
  const { className } = screen.getByRole("textbox");

  expect(className).toContain("wp-field");
  expect(className).not.toMatch(/outline|ring|shadow/);
});

const stories = [
  ...Object.values(composeStories(inputStories, preview)),
  ...Object.values(composeStories(textareaStories, preview)),
];

it.each(stories)("renders the %# text field story with a named control", async (Story) => {
  const { container } = render(<Story />);
  await Story.play?.({ canvasElement: container });

  expect(container.querySelector("input, textarea")?.getAttribute("aria-label")).toBeTruthy();
});
