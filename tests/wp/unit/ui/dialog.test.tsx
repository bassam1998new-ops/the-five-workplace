// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState, type ReactElement } from "react";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { stubPopupLayout } from "./popup-dom";
import { Button, Dialog, Select, ThemeRoot } from "../../../../components/wp/ui";
import * as dialogStories from "../../../../components/wp/ui/Dialog/Dialog.stories";

stubPopupLayout();
afterEach(cleanup);

const PARTS = [["Dialog", Dialog]] as const;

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

it("returns to whatever opened it when the screen holds the open state", async () => {
  render(<HeldByTheScreen />);
  const opener = screen.getByRole("button", { name: "Elsewhere" });
  opener.focus();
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
  fireEvent.keyDown(screen.getByRole("combobox", { name: "Room" }), { key: "Enter" });
  const option = await screen.findByRole("option", { name: "Lounge" });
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
