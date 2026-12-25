// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Button, ThemeRoot, Tooltip } from "../../../../components/wp/ui";
import { stubPopupLayout } from "./popup-dom";

stubPopupLayout();
afterEach(cleanup);

function renderClosed(): HTMLElement {
  render(
    <ThemeRoot theme="day" dir="rtl">
      <Tooltip text="Copy the link to this room">
        <Button>Copy link</Button>
      </Tooltip>
    </ThemeRoot>,
  );
  return screen.getByRole("button", { name: "Copy link" });
}

it("shows on keyboard focus, describes the control and leaves on Escape", async () => {
  const control = renderClosed();
  fireEvent.focus(control);

  const tip = screen.getByRole("tooltip");
  expect(control.getAttribute("aria-describedby")).toBe(tip.id);
  expect(document.body.contains(tip)).toBe(true);

  fireEvent.keyDown(control, { key: "Escape" });
  await waitFor(() => {
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

it("shows when a mouse rests on the control", async () => {
  const control = renderClosed();
  fireEvent.pointerMove(control, { pointerType: "mouse" });

  expect((await screen.findByRole("tooltip")).textContent).toBe("Copy the link to this room");
});
