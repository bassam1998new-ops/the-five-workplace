// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState, type ReactElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { openRoomList, stubPopupLayout } from "./popup-dom";
import { Button, Dialog, Select, Sheet, ThemeRoot } from "../../../../components/wp/ui";
import * as dialogStories from "../../../../components/wp/ui/Dialog/Dialog.stories";

stubPopupLayout();
afterEach(cleanup);

const PARTS = [
  ["Dialog", Dialog],
  ["Sheet", Sheet],
] as const;

it.each(PARTS)("%s takes the focus, is named by its title and gives the focus back", async (_, Part) => {
  const { container } = render(
    <ThemeRoot theme="night" dir="ltr">
      <Part title="Room details" closeLabel="Close" trigger={<Button>Open</Button>}>
        <Button>Inside</Button>
      </Part>
    </ThemeRoot>,
  );
  const opener = screen.getByRole("button", { name: "Open" });

  for (const close of [
    () => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    },
    () => {
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
    },
  ]) {
    opener.focus();
    fireEvent.click(opener);
    const popup = screen.getByRole("dialog", { name: "Room details" });
    expect(container.querySelector(".wp.t-night")?.contains(popup)).toBe(true);
    expect(popup.contains(document.activeElement)).toBe(true);

    close();
    await waitFor(() => {
      expect(document.activeElement).toBe(opener);
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  }
});

function HeldByTheScreen(): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
      >
        Elsewhere
      </button>
      <Dialog title="Room details" closeLabel="Close" open={open} onOpenChange={setOpen}>
        Text
      </Dialog>
    </>
  );
}

it.each([
  ["whatever opened it, when the screen holds the open state", <HeldByTheScreen />, "Elsewhere", true],
  [
    "its trigger in a browser that does not focus a pressed button",
    <Dialog title="Room details" closeLabel="Close" trigger={<Button>Open</Button>}>
      Text
    </Dialog>,
    "Open",
    false,
  ],
])("returns to %s", async (_, popup, name, pressFocuses) => {
  render(popup);
  const opener = screen.getByRole("button", { name });
  if (pressFocuses) opener.focus();
  fireEvent.click(opener);
  fireEvent.click(screen.getByRole("button", { name: "Close" }));

  await waitFor(() => {
    expect(document.activeElement).toBe(opener);
  });
});

it("keeps the focus inside, going round at both ends", () => {
  render(
    <>
      <button type="button">Outside</button>
      <Dialog title="Room details" closeLabel="Close" defaultOpen>
        <Button>Last</Button>
      </Dialog>
    </>,
  );
  const close = screen.getByRole("button", { name: "Close" });
  const last = screen.getByRole("button", { name: "Last" });

  last.focus();
  fireEvent.keyDown(last, { key: "Tab" });
  expect(document.activeElement).toBe(close);
  fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
  expect(document.activeElement).toBe(last);
  document.querySelector<HTMLElement>("body > button")?.focus();
  expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
});

it("lets a list opened inside it be used, and closes only the list on Escape", async () => {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <Dialog title="Move" closeLabel="Close" defaultOpen>
        <Select label="Room" placeholder="Room" options={[{ value: "lounge", label: "Lounge" }]} />
      </Dialog>
    </ThemeRoot>,
  );
  const option = await openRoomList();
  // The list has to lie over the popup it was opened from, which is in the same layer of the page.
  expect(screen.getByRole("listbox").className).toContain("z-50");
  fireEvent.keyDown(option, { key: "Escape" });

  await waitFor(() => {
    expect(screen.queryByRole("listbox")).toBeNull();
  });
  expect(screen.getByRole("dialog", { name: "Move" })).toBeTruthy();
});

it("scrolls long content inside the box, by keyboard too", () => {
  const Story = composeStories(dialogStories, preview).LongContent;
  render(<Story />);
  const popup = screen.getByRole("dialog");
  const body = screen.getByText("Meeting note 40").parentElement;

  expect(popup.className).toContain("max-h-[calc(100%-2rem)]");
  expect(body?.className).toContain("overflow-y-auto");
  expect(body?.className).toContain("min-h-0");
  expect(body?.tabIndex).toBe(0);
});

function renderOpen(): HTMLElement {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <Dialog
        title="Room details"
        closeLabel="Close"
        trigger={<Button>Open</Button>}
        footer={<Button>Done</Button>}
      >
        Text
      </Dialog>
    </ThemeRoot>,
  );
  const opener = screen.getByRole("button", { name: "Open" });
  opener.focus();
  fireEvent.click(opener);
  return opener;
}

it("keeps the buttons out of the part that scrolls", () => {
  renderOpen();

  expect(screen.getByText("Text").contains(screen.getByRole("button", { name: "Done" }))).toBe(false);
});

it("closes on a press on the veil", async () => {
  renderOpen();
  const veil = document.querySelector<HTMLElement>(".bg-veil") ?? document.body;
  // Radix starts listening for outside presses a moment after it opens.
  await new Promise((resolve) => setTimeout(resolve, 0));
  fireEvent.pointerDown(veil);
  fireEvent.click(veil);

  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

it.each([
  ["gives the focus to the opener once it has left and screen readers can hear it", false],
  ["leaves alone a reader who has gone elsewhere during the fade", true],
])("fades a closed popup and veil out of the pointer's way, and %s", async (_, goes) => {
  // jsdom runs no animation; naming one per state is what makes Radix wait for it to end.
  const style = document.createElement("style");
  style.textContent =
    '[data-state="open"] { animation-name: wp-rise } [data-state="closed"] { animation-name: wp-leave }';
  document.head.append(style);
  vi.stubGlobal("CSS", { escape: (name: string) => name });
  const opener = renderOpen();
  const closing = [screen.getByRole("dialog"), document.querySelector(".bg-veil") ?? document.body];

  fireEvent.click(screen.getByRole("button", { name: "Close" }));

  for (const part of closing) {
    expect(part.isConnected).toBe(true);
    expect(part.getAttribute("data-state")).toBe("closed");
    expect(part.className).toContain("data-[state=closed]:pointer-events-none!");
  }
  expect(document.body.style.pointerEvents).not.toBe("none");
  // Still hidden from screen readers, so the focus has not moved there yet.
  expect(opener.closest("[aria-hidden]")).not.toBeNull();
  expect(document.activeElement).not.toBe(opener);
  const elsewhere = document.body.appendChild(document.createElement("button"));
  if (goes) elsewhere.focus();

  for (const part of closing) {
    // jsdom has no AnimationEvent, so the name Radix reads is put on by hand.
    fireEvent(part, Object.assign(new Event("animationend"), { animationName: "wp-leave" }));
  }
  await waitFor(() => {
    expect(closing.map((part) => part.isConnected)).toEqual([false, false]);
  });
  // Radix moves the focus a tick after the popup leaves.
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(document.activeElement).toBe(goes ? elsewhere : opener);
  expect(opener.closest("[aria-hidden]")).toBeNull();
  elsewhere.remove();
  style.remove();
  vi.unstubAllGlobals();
});

it("returns the focus when the screen takes an open dialog off the page", async () => {
  const view = (shown: boolean): ReactElement => (
    <>
      <button type="button">Elsewhere</button>
      {shown && (
        <Dialog title="Room details" closeLabel="Close" defaultOpen>
          Text
        </Dialog>
      )}
    </>
  );
  const { rerender } = render(view(false));
  const opener = screen.getByRole("button", { name: "Elsewhere" });
  opener.focus();
  rerender(view(true));
  expect(document.activeElement).not.toBe(opener);
  rerender(view(false));

  await waitFor(() => {
    expect(document.activeElement).toBe(opener);
  });
});

it("draws a line round the box at night only", () => {
  renderOpen();

  expect(screen.getByRole("dialog").className).toContain("in-[.t-night]:inset-ring-line");
});
