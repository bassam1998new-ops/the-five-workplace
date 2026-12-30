// @vitest-environment jsdom
import { existsSync, readFileSync } from "node:fs";
import { act, cleanup, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { Footer } from "../../../components/site/footer";
import { NotFound } from "../../../components/site/not-found";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function drawn(page: string, selector: string): Element {
  const html = readFileSync(`prototype/marketing/${page}`, "utf8");
  const found = new DOMParser().parseFromString(html, "text/html").querySelector(selector);
  if (found === null) throw new Error(`${page} has no ${selector}`);
  return found;
}

/** The product's address for a page of the prototype: `index.html` is `/`, `help.html` is `/help`. */
function addressOf(file: string | null): string {
  return file === "index.html" ? "/" : `/${(file ?? "").replace(".html", "")}`;
}

const wordsOf = (element: Element): string => element.textContent.replaceAll(/\s+/gu, "");
const hrefsOf = (element: Element, selector: string): (string | null)[] =>
  [...element.querySelectorAll(selector)].map((link) => link.getAttribute("href"));
const shapesOf = (element: Element): (string | null)[] =>
  [...element.querySelectorAll("path")].map((path) => path.getAttribute("d"));

it("preserves the drawn footer exactly plus the approved Resources link", () => {
  vi.setSystemTime(new Date(2026, 5, 1));
  render(<Footer />);
  const built = screen.getByRole("contentinfo");
  const design = drawn("index.html", "footer");
  const security = design.querySelector('a[href="security.html"]')?.parentElement;
  if (security === undefined || security === null) throw new Error("Frozen Help column is missing");
  // The only owner-approved extension to the original footer is one appended link.
  const item = design.ownerDocument.createElement("li");
  const resources = design.ownerDocument.createElement("a");
  resources.setAttribute("href", "resources.html");
  resources.textContent = "Resources";
  item.append(resources);
  security.after(item);
  // The drawn Status link needs its page (#321). Once that page exists, the footer must link to it.
  if (!existsSync("app/(site)/status/page.tsx")) {
    const status = design.querySelector('a[href="status.html"]')?.parentElement;
    if (status === undefined || status === null) throw new Error("Frozen Status link is missing");
    status.remove();
  }

  expect(wordsOf(built)).toBe(wordsOf(design));
  expect(hrefsOf(built, "a")).toEqual(hrefsOf(design, "a:not(.stb)").map(addressOf));
  expect(shapesOf(built)).toEqual(shapesOf(design));
  expect(screen.getByRole("img", { name: "The Five" })).toBeDefined();
});

it("moves a page built in an earlier year on to the visitor's year", async () => {
  vi.setSystemTime(new Date(2026, 11, 31));
  const page = document.createElement("div");
  const served = new DOMParser().parseFromString(renderToString(<Footer />), "text/html");
  page.append(...served.body.childNodes);
  expect(page.textContent).toContain("© 2026 The Five");

  vi.setSystemTime(new Date(2027, 0, 1));
  const onRecoverableError = vi.fn();
  const root = await act(() => hydrateRoot(page, <Footer />, { onRecoverableError }));

  expect(page.textContent).toContain("© 2027 The Five");
  root.unmount();
});

it("shows both store badges without offering anything to open", () => {
  render(<Footer />);

  expect(screen.getByText("App Store")).toBeDefined();
  expect(screen.getByText("Google Play")).toBeDefined();
  expect(screen.queryByRole("link", { name: /App Store|Google Play/u })).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
});

it("says what the drawn page not found says, with both ways out", () => {
  const { container } = render(<NotFound />);
  const design = drawn("404.html", "main");

  expect(wordsOf(container)).toBe(wordsOf(design));
  expect(hrefsOf(container, "a")).toEqual(hrefsOf(design, "a").map(addressOf));
  expect(screen.getByRole("img").getAttribute("alt")).toBe(design.querySelector("img")?.getAttribute("alt"));
});
