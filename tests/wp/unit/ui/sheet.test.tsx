// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import * as dialogStories from "../../../../components/wp/ui/Dialog/Dialog.stories";
import * as sheetStories from "../../../../components/wp/ui/Sheet/Sheet.stories";
import { Button, Sheet, Textarea } from "../../../../components/wp/ui";

afterEach(cleanup);

const UNSAVED = { question: "Lose the note?", keepLabel: "Keep writing", discardLabel: "Lose it" };

const press = (): Promise<void> => {
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
  return Promise.resolve();
};

const pressVeil = async (): Promise<void> => {
  const veil = document.querySelector<HTMLElement>(".bg-veil") ?? document.body;
  // Radix starts listening for outside presses a moment after it opens.
  await new Promise((resolve) => setTimeout(resolve, 0));
  fireEvent.pointerDown(veil);
  // As a browser does: a mousedown that is let through takes the focus off the text.
  if (fireEvent.mouseDown(veil) && document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  fireEvent.click(veil);
};

const pressCross = (): Promise<void> => {
  const cross = screen.getByRole("button", { name: "Close" });
  // A real browser has focused a pressed button by the time it is clicked.
  cross.focus();
  fireEvent.click(cross);
  return Promise.resolve();
};

it.each([
  ["Escape", press],
  ["a press on the veil", pressVeil],
  ["the cross", pressCross],
])("asks before %s throws typed text away, and goes back to it", async (_, close) => {
  const changed = vi.fn();
  render(
    <Sheet
      title="Note"
      closeLabel="Close"
      defaultOpen
      onOpenChange={changed}
      unsaved={UNSAVED}
      footer={<Button>Save</Button>}
    >
      <Textarea aria-label="Note text" />
    </Sheet>,
  );
  const text = screen.getByRole("textbox", { name: "Note text" });
  text.focus();

  await close();
  const question = screen.getByRole("group", { name: UNSAVED.question });
  expect(screen.getByRole("dialog").contains(question)).toBe(true);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Keep writing" }));
  expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  // The two answers share a row of their own, so one never wraps away alone, and neither looks switched off.
  const keep = screen.getByRole("button", { name: "Keep writing" });
  expect(keep.parentElement?.children).toHaveLength(2);
  expect([...keep.classList]).toContain("bg-tint");

  fireEvent.click(screen.getByRole("button", { name: "Keep writing" }));
  expect(screen.queryByRole("group")).toBeNull();
  expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
  expect(document.activeElement).toBe(text);

  // The same way of closing, tried again while asked, goes back to the text too.
  await close();
  await close();
  expect(screen.queryByRole("group")).toBeNull();
  expect(document.activeElement).toBe(text);
  expect(changed).not.toHaveBeenCalled();
});

it.each([
  ["Dialog", composeStories(dialogStories, preview).UnsavedText],
  ["Sheet", composeStories(sheetStories, preview).UnsavedText],
])("%s closes once the reader says to lose the text", async (_, Story) => {
  render(<Story />);
  await press();
  await press();
  expect(screen.queryByRole("group")).toBeNull();
  await press();
  fireEvent.click(screen.getByRole("button", { name: "Lose it" }));

  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

it("forgets the question when the screen closes the sheet itself", async () => {
  const view = (open: boolean) => (
    <Sheet title="Note" closeLabel="Close" open={open} unsaved={UNSAVED}>
      Text
    </Sheet>
  );
  const { rerender } = render(view(true));
  await press();
  rerender(view(false));
  rerender(view(true));

  expect(screen.queryByRole("group")).toBeNull();
});

it("sits at the inline end and arrives from there, in both reading directions", () => {
  render(
    <Sheet title="Note" closeLabel="Close" defaultOpen>
      Text
    </Sheet>,
  );
  const classes = screen.getByRole("dialog").className.split(" ");

  expect(classes).toEqual(
    expect.arrayContaining([
      "wp-slide-in",
      "end-0",
      "inset-y-0",
      "rounded-s-card",
      "[--wp-slide-from:100%]",
      "rtl:[--wp-slide-from:-100%]",
      "[--wp-leave-to:100%]",
      "rtl:[--wp-leave-to:-100%]",
    ]),
  );
});
