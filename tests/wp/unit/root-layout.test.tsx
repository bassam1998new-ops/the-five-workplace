import { cookies, headers } from "next/headers";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import RootLayout from "../../../app/layout";

vi.mock("next/headers", () => ({ cookies: vi.fn(), headers: vi.fn() }));

async function renderFor(acceptLanguage: string): Promise<string> {
  vi.mocked(headers).mockResolvedValue(new Headers({ "accept-language": acceptLanguage }));
  const noCookies = { get: () => undefined };
  vi.mocked(cookies).mockResolvedValue(noCookies as unknown as Awaited<ReturnType<typeof cookies>>);
  return renderToStaticMarkup(await RootLayout({ children: <main>page</main> }));
}

it.each([
  ["ar-SA,ar;q=0.9", '<html lang="ar" dir="rtl"><head></head><body><main>page</main></body></html>'],
  ["en-GB,en;q=0.9", '<html lang="en" dir="ltr"><head></head><body><main>page</main></body></html>'],
])("sets the page language and direction for %s", async (acceptLanguage, page) => {
  expect(await renderFor(acceptLanguage)).toBe(page);
});
