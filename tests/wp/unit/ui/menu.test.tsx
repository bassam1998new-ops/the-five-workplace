// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Button, Menu, ThemeRoot } from "../../../../components/wp/ui";
import { stubPopupLayout } from "./popup-dom";

stubPopupLayout();
afterEach(cleanup);

const picked = vi.fn();

function renderOpen(): HTMLElement {
  render(
    <ThemeRoot theme="night" dir="ltr">
      <Menu
        trigger={<Button>Room actions</Button>}
        items={[
          { label: "Copy link", onSelect: picked, icon: "*" },
          { label: "Invite", onSelect: picked, disabled: true },
          { label: "Walk over", onSelect: picked },
        ]}
      />
    </ThemeRoot>,
  );
  const opener = screen.getByRole("button", { name: "Room actions" });
  opener.focus();
  fireEvent.keyDown(opener, { key: "Enter" });
  return opener;
}

const press = (key: string): void => {
  fireEvent.keyDown(document.activeElement ?? document.body, { key });
};

const item = (name: string): HTMLElement => screen.getByRole("menuitem", { name });

it("opens by keyboard on the first row and moves past a row that cannot be picked", async () => {
  renderOpen();
  expect(screen.getByRole("menu", { name: "Room actions" }).closest(".wp.t-night")).toBeTruthy();
  await waitFor(() => {
    expect(document.activeElement).toBe(item("Copy link"));
  });

  press("ArrowDown");
  await waitFor(() => {
    expect(document.activeElement).toBe(item("Walk over"));
  });
  press("ArrowDown");
  await waitFor(() => {
    expect(document.activeElement).toBe(item("Copy link"));
  });
});

it.each([
  ["Escape", 0],
  ["Enter", 1],
])("closes on %s and gives the focus back", async (key, picks) => {
  picked.mockClear();
  const opener = renderOpen();
  await waitFor(() => {
    expect(document.activeElement).toBe(item("Copy link"));
  });
  press(key);

  await waitFor(() => {
    expect(document.activeElement).toBe(opener);
  });
  expect(screen.queryByRole("menu")).toBeNull();
  expect(picked).toHaveBeenCalledTimes(picks);
});

it("sizes its corners and rows from the tokens", () => {
  renderOpen();

  expect(screen.getByRole("menu").className).toContain("rounded-menu");
  expect(item("Copy link").className.split(" ")).toEqual(
    expect.arrayContaining(["rounded-row", "min-h-row-h", "py-2", "pointer-coarse:min-h-row-h-touch"]),
  );
});

// jsdom lays nothing out, so this holds the classes; the picture tests show what they do.
it("stays within the screen and wraps long words beside a whole icon, ring inside the row", () => {
  renderOpen();

  expect([...screen.getByRole("menu").classList]).toContain(
    "max-w-[min(20rem,var(--radix-dropdown-menu-content-available-width))]",
  );
  expect([...item("Copy link").classList]).toEqual(
    expect.arrayContaining(["wrap-anywhere", "focus-visible:-outline-offset-2"]),
  );
  expect([...(item("Copy link").querySelector("[aria-hidden]")?.classList ?? [])]).toContain("shrink-0");
});
