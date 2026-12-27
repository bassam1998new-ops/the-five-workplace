// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Footer } from "../../../components/site/footer";
import { NotFound } from "../../../components/site/not-found";

afterEach(cleanup);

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

it("says what the drawn footer says and links where it links", () => {
  render(<Footer />);
  const built = screen.getByRole("contentinfo");
  const design = drawn("index.html", "footer");

  expect(wordsOf(built)).toBe(wordsOf(design));
  expect(hrefsOf(built, "a")).toEqual(hrefsOf(design, "a:not(.stb)").map(addressOf));
  expect(shapesOf(built)).toEqual(shapesOf(design));
  expect(screen.getByRole("img", { name: "The Five" })).toBeDefined();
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
