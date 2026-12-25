// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { Select, ThemeRoot } from "../../../../components/wp/ui";
import * as selectStories from "../../../../components/wp/ui/Select/Select.stories";

// jsdom lays nothing out, so it has neither of these; the popup asks for both.
beforeAll(() => {
  Element.prototype.scrollIntoView = () => undefined;
  globalThis.ResizeObserver = class {
    observe = (): void => undefined;
    unobserve = (): void => undefined;
    disconnect = (): void => undefined;
  };
});

afterEach(cleanup);

const OPTIONS = [
  { value: "meeting", label: "Meeting room" },
  { value: "lounge", label: "Lounge" },
];

it("opens its list inside the themed root and reports the choice", async () => {
  const pick = vi.fn();
  const { container } = render(
    <ThemeRoot theme="night" dir="rtl">
      <Select label="Room" placeholder="Room" options={OPTIONS} onValueChange={pick} />
    </ThemeRoot>,
  );
  fireEvent.keyDown(screen.getByRole("combobox", { name: "Room" }), { key: "Enter" });
  const option = await screen.findByRole("option", { name: "Lounge" });

  expect(container.querySelector(".wp.t-night")?.contains(option)).toBe(true);
  fireEvent.keyDown(option, { key: "Enter" });
  expect(pick).toHaveBeenCalledWith("lounge");
});

it.each(Object.values(composeStories(selectStories, preview)))(
  "renders the %# select story",
  async (Story) => {
    const { container } = render(<Story />);
    await Story.play?.({ canvasElement: container });

    expect(screen.getByRole("combobox", { name: "Room" })).toBeDefined();
  },
);
