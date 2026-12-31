// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dialog, ThemeRoot, toast, Toaster, type ToastMessage } from "../../../../components/wp/ui";
import { keepClosingParts } from "./popup-dom";

// jsdom runs no animation, which is what a reader who asks for less movement gets: the bar stands
// still and full, so the leaving and the waiting below are all the timer's own.
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  // Runs every toast out, so the next test starts with none.
  act(() => {
    vi.runAllTimers();
  });
  cleanup();
  vi.useRealTimers();
});

const wait = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

function show(message: ToastMessage): HTMLElement {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <Toaster label="Notifications" undoLabel="Undo" />
    </ThemeRoot>,
  );
  act(() => {
    toast(message);
  });
  return screen.getByRole("list");
}

const listed = (text: string): boolean => screen.queryByRole("list")?.textContent.includes(text) ?? false;

it.each([
  ["five seconds unless told otherwise, with no bar movement to go by", undefined, 5000],
  ["as long as it was given", 900, 900],
])("stays %s", (_, ms, lasts) => {
  show({ text: "Link copied", ...(ms && { ms }) });
  wait(lasts - 1);
  expect(listed("Link copied")).toBe(true);
  wait(1);
  expect(listed("Link copied")).toBe(false);
});

it("is announced to a screen reader", () => {
  show({ text: "Link copied" });
  wait(100);

  expect(screen.getByRole("status").textContent).toContain("Link copied");
});

it("calls back on Undo and leaves", () => {
  const undo = vi.fn();
  show({ text: "Room removed", undo });
  fireEvent.click(screen.getByRole("button", { name: "Undo" }));

  expect(undo).toHaveBeenCalledOnce();
  expect(listed("Room removed")).toBe(false);
});

// A pointer leaving does not bubble, and Radix listens on the box round the list.
const pointerOut = (list: HTMLElement): boolean => fireEvent.pointerLeave(list.parentElement ?? list);

it.each([
  ["a mouse is over it", fireEvent.pointerMove, pointerOut],
  ["the focus is in it", fireEvent.focusIn, fireEvent.focusOut],
])("waits, bar and all, while %s", (_, enter, leave) => {
  const list = show({ text: "Room removed", ms: 1000 });
  const bar = (): Element | null => list.querySelector(".wp-drain");
  wait(600);
  enter(list);
  expect(bar()?.hasAttribute("data-paused")).toBe(true);
  wait(5000);
  expect(listed("Room removed")).toBe(true);

  leave(list);
  expect(bar()?.hasAttribute("data-paused")).toBe(false);
  wait(400);
  expect(listed("Room removed")).toBe(false);
});

it("times the bar by the toast's own length", () => {
  const list = show({ text: "Link copied", ms: 900 });

  expect(list.querySelector<HTMLElement>(".wp-drain")?.style.getPropertyValue("--wp-drain")).toBe("900ms");
});

it("is still shown to a screen reader while a dialog is open", () => {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <Dialog title="Move" closeLabel="Close" defaultOpen>
        Text
      </Dialog>
      <Toaster label="Notifications" undoLabel="Undo" />
    </ThemeRoot>,
  );
  act(() => {
    toast({ text: "Room removed", undo: () => undefined });
  });
  wait(100);

  // Both queries leave out whatever is hidden from screen readers.
  expect(screen.getByRole("status").textContent).toContain("Room removed");
  expect(screen.getByRole("button", { name: "Undo" })).toBeTruthy();
});

// jsdom lays nothing out, so this holds the classes; the picture tests show what they do.
it("wraps long words beside a whole Undo, and rings the list inside the screen", () => {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <Toaster label="Notifications" undoLabel="Undo" />
    </ThemeRoot>,
  );
  act(() => {
    toast({ text: "Room removed", undo: () => undefined });
  });
  const list = document.querySelector("ol");
  expect(screen.getByRole("region", { name: "Notifications (F8)" })).toBeTruthy();

  expect([...(list?.classList ?? [])]).toContain("focus-visible:-outline-offset-2");
  expect([...screen.getByRole("button", { name: "Undo" }).classList]).toContain("shrink-0");
  expect(list?.querySelector(".wrap-anywhere")?.textContent).toBe("Room removed");
});

it.each([
  ["pressed twice", true],
  ["pressed once its time has run out", false],
])("takes back at most once while a closed toast is still fading: %s", (_, inTime) => {
  keepClosingParts();
  const undo = vi.fn();
  render(
    <ThemeRoot theme="day" dir="ltr">
      <Toaster label="Notifications" undoLabel="Undo" />
    </ThemeRoot>,
  );
  act(() => {
    toast({ text: "Room removed", undo });
  });
  if (!inTime) wait(5000);
  const button = screen.getByRole("button", { name: "Undo" });
  fireEvent.click(button);
  fireEvent.click(button);

  // Still in the page, as it is in a browser while it fades.
  expect(button.isConnected).toBe(true);
  expect(undo).toHaveBeenCalledTimes(inTime ? 1 : 0);
});

describe("by keyboard while a popup is open", () => {
  const undo = vi.fn();
  const field = (): HTMLElement => screen.getByRole("textbox", { name: "Name" });
  const undoButton = (): HTMLElement => screen.getByRole("button", { name: "Undo" });
  const press = (key: string): boolean => fireEvent.keyDown(document.activeElement ?? document, { key });

  beforeEach(() => {
    undo.mockClear();
    render(
      <ThemeRoot theme="day" dir="ltr">
        <button>Behind</button>
        <Dialog title="Move" closeLabel="Close" defaultOpen>
          <input aria-label="Name" />
        </Dialog>
        <Toaster label="Notifications" undoLabel="Undo" />
      </ThemeRoot>,
    );
    act(() => {
      field().focus();
      toast({ text: "Room removed", undo });
    });
    fireEvent.keyDown(field(), { key: "F8", code: "F8" });
  });

  // A toast waits while the focus is in it, and would otherwise still be there in the next test.
  afterEach(() => {
    fireEvent.focus(window);
  });

  it("goes to the toasts with F8 and on to Undo with Tab", () => {
    expect(document.activeElement).toBe(screen.getByRole("list"));

    press("Tab");
    press("Tab");
    expect(document.activeElement).toBe(undoButton());
  });

  it.each(["Tab", "Undo", "Escape"])("gives the focus back to the field after %s", (way) => {
    act(() => {
      undoButton().focus();
    });
    if (way === "Undo") fireEvent.click(undoButton());
    else press(way);
    wait(0);

    expect(document.activeElement).toBe(field());
    expect(undo).toHaveBeenCalledTimes(way === "Undo" ? 1 : 0);
  });

  it("still keeps the focus from the page behind", () => {
    act(() => {
      screen.getByText("Behind").focus();
    });

    expect(document.activeElement?.textContent).not.toBe("Behind");
  });
});
