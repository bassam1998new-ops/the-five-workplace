// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { Checkbox, Switch } from "../../../../components/wp/ui";
import * as checkboxStories from "../../../../components/wp/ui/Checkbox/Checkbox.stories";
import * as switchStories from "../../../../components/wp/ui/Switch/Switch.stories";

afterEach(cleanup);

describe.each([
  ["checkbox", Checkbox],
  ["switch", Switch],
] as const)("the %s", (role, Part) => {
  it("turns on and off and says so", () => {
    const change = vi.fn();
    render(<Part aria-label="Invite" onCheckedChange={change} />);
    const control = screen.getByRole(role, { name: "Invite" });
    fireEvent.click(control);
    expect(control.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(control);

    expect(change.mock.calls).toStrictEqual([[true], [false]]);
  });

  it("shrinks while pressed", () => {
    render(<Part aria-label="Invite" />);

    expect(screen.getByRole(role).classList.contains("wp-tap")).toBe(true);
  });

  it("stays as it is while disabled", () => {
    const change = vi.fn();
    render(<Part aria-label="Invite" disabled onCheckedChange={change} />);
    fireEvent.click(screen.getByRole(role));

    expect(change).not.toHaveBeenCalled();
  });
});

const stories = [
  ...Object.values(composeStories(checkboxStories, preview)),
  ...Object.values(composeStories(switchStories, preview)),
];

it.each(stories)("renders the %# toggle story with a named control", async (Story) => {
  const { container } = render(<Story />);
  await Story.play?.({ canvasElement: container });

  expect(container.querySelector("button")?.getAttribute("aria-label")).toBeTruthy();
});
