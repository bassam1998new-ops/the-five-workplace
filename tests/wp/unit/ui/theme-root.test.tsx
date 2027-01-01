// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { cookies, headers } from "next/headers";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import WorkplaceLayout from "../../../../app/wp/layout";
import { ThemeRoot, useWpTheme } from "../../../../components/wp/ui";

// Its words come from the request, which this test does not have.
vi.mock("../../../../app/wp/Toasts", () => ({ Toasts: () => null }));
vi.mock("next/headers", () => ({ cookies: vi.fn(), headers: vi.fn() }));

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
  ["night", "en", '<div class="wp t-night" dir="ltr" lang="en">page<div></div></div>'],
  ["day", "ar", '<div class="wp" dir="rtl" lang="ar">page<div></div></div>'],
  ["purple", "en", '<div class="wp" dir="ltr" lang="en">page<div></div></div>'],
  [undefined, null, '<div class="wp" dir="ltr" lang="en">page<div></div></div>'],
])("paints the %s cookie on the server for %s", async (stored, language, page) => {
  const sent = new Headers(language === null ? {} : { "accept-language": language });
  vi.mocked(headers).mockResolvedValue(sent);
  const jar = { get: () => (stored === undefined ? undefined : { name: "wp_theme", value: stored }) };
  vi.mocked(cookies).mockResolvedValue(jar as unknown as Awaited<ReturnType<typeof cookies>>);
  expect(renderToStaticMarkup(await WorkplaceLayout({ children: "page" }))).toBe(page);
});

it("speaks the language the person chose, not the one of the browser", async () => {
  vi.mocked(headers).mockResolvedValue(new Headers({ "accept-language": "en" }));
  const jar = { get: (name: string) => (name === "wp_locale" ? { name, value: "ar" } : undefined) };
  vi.mocked(cookies).mockResolvedValue(jar as unknown as Awaited<ReturnType<typeof cookies>>);
  expect(renderToStaticMarkup(await WorkplaceLayout({ children: "page" }))).toContain('lang="ar"');
});
