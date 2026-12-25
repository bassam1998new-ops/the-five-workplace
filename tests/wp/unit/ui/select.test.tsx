// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { Field, Select, ThemeRoot } from "../../../../components/wp/ui";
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

it("looks quiet until something is chosen", () => {
  const { rerender } = render(<Select label="Room" placeholder="Room" options={OPTIONS} />);
  const field = screen.getByRole("combobox");
  expect(field.hasAttribute("data-placeholder")).toBe(true);
  expect(field.className).toContain("data-placeholder:text-quiet");

  rerender(<Select label="Room" placeholder="Room" options={OPTIONS} value="lounge" />);
  expect(field.hasAttribute("data-placeholder")).toBe(false);
});

it("takes its name, its list's name and its error from a Field around it", async () => {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <Field label="Room" optional="(optional)" error="Choose a room.">
        {(control) => <Select {...control} placeholder="None" options={OPTIONS} />}
      </Field>
    </ThemeRoot>,
  );
  const field = screen.getByRole("combobox", { name: "Room (optional)" });
  const alert = screen.getByRole("alert");
  expect([field.getAttribute("aria-invalid"), field.getAttribute("aria-describedby")]).toStrictEqual([
    "true",
    alert.id,
  ]);

  fireEvent.click(screen.getByText("Room"));
  expect(await screen.findByRole("listbox", { name: "Room (optional)" })).toBeDefined();
});

it.each(["Open", "OpenInvalid"] as const)(
  "shows the list in the %s story, with the field still marked",
  async (name) => {
    const Story = composeStories(selectStories, preview)[name];
    const { container } = render(<Story />);
    await Story.play?.({ canvasElement: container });

    const list = await screen.findByRole("listbox", { name: "Room" });
    expect(container.querySelector(".wp")?.contains(list)).toBe(true);
    // The open popup hides the rest of the page from screen readers, the field included.
    const field = screen.getByRole("combobox", { hidden: true });
    expect([field.getAttribute("data-state"), field.classList.contains("wp-field")]).toStrictEqual([
      "open",
      true,
    ]);
  },
);

it.each(Object.values(composeStories(selectStories, preview)))(
  "renders the %# select story",
  async (Story) => {
    const { container } = render(<Story />);
    await Story.play?.({ canvasElement: container });

    // Read as an attribute: an open popup hides the field, and a hidden element has no computed name.
    expect(container.querySelector("[role=combobox]")?.getAttribute("aria-label")).toBe("Room");
  },
);
