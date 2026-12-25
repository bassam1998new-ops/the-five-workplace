// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { cookies } from "next/headers";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import WorkplaceLayout from "../../../../app/wp/layout";
import { ThemeRoot, useWpTheme } from "../../../../components/wp/ui";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

afterEach(cleanup);

function Switch(): ReactElement {
  const { theme, setTheme } = useWpTheme();
  return (
    <button
      type="button"
      onClick={() => {
        setTheme("night");
      }}
    >
      {theme}
    </button>
  );
}

it("switches the class of the root and keeps the choice in the cookie", () => {
  const { container } = render(
    <ThemeRoot theme="day" dir="rtl" lang="ar">
      <Switch />
    </ThemeRoot>,
  );
  expect(container.innerHTML).toContain('<div class="wp" dir="rtl" lang="ar">');

  fireEvent.click(screen.getByRole("button", { name: "day" }));

  expect(screen.getByRole("button").textContent).toBe("night");
  expect(container.firstElementChild?.className).toBe("wp t-night");
  expect(document.cookie).toBe("wp_theme=night");
});

it("cannot be read outside a ThemeRoot", () => {
  expect(() => renderToStaticMarkup(<Switch />)).toThrow("ThemeRoot");
});

it.each([
  ["night", '<div class="wp t-night">page</div>'],
  ["day", '<div class="wp">page</div>'],
  ["purple", '<div class="wp">page</div>'],
  [undefined, '<div class="wp">page</div>'],
])("paints the %s cookie on the server", async (stored, page) => {
  const jar = { get: () => (stored === undefined ? undefined : { name: "wp_theme", value: stored }) };
  vi.mocked(cookies).mockResolvedValue(jar as unknown as Awaited<ReturnType<typeof cookies>>);
  expect(renderToStaticMarkup(await WorkplaceLayout({ children: "page" }))).toBe(page);
});
