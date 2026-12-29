// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import postcss, { type Declaration } from "postcss";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Header } from "../../../components/site/header";

const { usePathname } = vi.hoisted(() => ({
  usePathname: vi.fn<() => string | null>(() => "/"),
}));
vi.mock("next/navigation", () => ({ usePathname }));

beforeEach(() => {
  usePathname.mockReturnValue("/");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function panelOf(button: HTMLElement): HTMLElement {
  const id = button.getAttribute("aria-controls");
  if (id === null) throw new Error("Trigger button is missing aria-controls.");
  const panel = document.getElementById(id);
  if (panel === null) throw new Error(`Panel #${id} is missing.`);
  return panel;
}

function normalizeDeclaration({ prop, value }: Declaration): string {
  const normalized = value.includes("base64") ? value : value.toLowerCase().replaceAll(/\s+/gu, "");
  return `${prop}:${normalized}`;
}

function cssDeclarations(file: string, selector: string): string[] {
  const declarations: string[] = [];
  const rule = postcss
    .parse(readFileSync(file, "utf8"))
    .nodes.find((node) => node.type === "rule" && node.selector === selector);
  if (rule?.type !== "rule") throw new Error(`${file} has no ${selector} rule.`);
  rule.walkDecls((decl: Declaration) => {
    declarations.push(normalizeDeclaration(decl));
  });
  return declarations;
}

type Specificity = readonly [number, number, number];

function addSpecificity(a: Specificity, b: Specificity): Specificity {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function compareSpecificity(a: Specificity, b: Specificity): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

function stripBalanced(input: string, prefix: string): { rest: string; groups: string[] } {
  const groups: string[] = [];
  let rest = "";
  let index = 0;
  while (index < input.length) {
    const start = input.indexOf(prefix, index);
    if (start === -1) return { rest: rest + input.slice(index), groups };
    rest += input.slice(index, start);
    let cursor = start + prefix.length;
    let depth = 1;
    while (cursor < input.length && depth > 0) {
      if (input[cursor] === "(") depth += 1;
      else if (input[cursor] === ")") depth -= 1;
      cursor += 1;
    }
    groups.push(input.slice(start + prefix.length, cursor - 1));
    index = cursor;
  }
  return { rest, groups };
}

function selectorSpecificity(selector: string): Specificity {
  const withoutWhere = stripBalanced(selector, ":where(").rest;
  const { rest, groups } = stripBalanced(withoutWhere, ":is(");
  let total: Specificity = [0, 0, 0];
  for (const group of groups) {
    const best = group
      .split(",")
      .map((part) => selectorSpecificity(part))
      .reduce<Specificity>((max, next) => (compareSpecificity(next, max) > 0 ? next : max), [0, 0, 0]);
    total = addSpecificity(total, best);
  }
  const clean = rest.replaceAll(/::[a-z-]+/gu, " ").replaceAll(/\[[^\]]*\]/gu, ".a");
  const ids = (clean.match(/#[a-z_-][\w-]*/giu) ?? []).length;
  const classes = (clean.match(/(?:\.[a-z_-][\w-]*|:[a-z-]+(?:\([^)]*\))?)/giu) ?? []).length;
  const types = (clean.match(/(?:^|[\s>+~])[a-z][a-z0-9-]*/giu) ?? []).length;
  return addSpecificity(total, [ids, classes, types]);
}

it("renders the top bar links, logo, product triggers and closed menus", () => {
  render(<Header />);

  const nav = screen.getByRole("navigation", { name: "Main" });
  expect(within(nav).getByRole("link", { name: "The Five Workplace, home" }).getAttribute("href")).toBe("/");
  expect(within(nav).getByRole("link", { name: "Start free" }).getAttribute("href")).toBe("/start");

  const workplaceButton = screen.getByRole("button", { name: "Workplace" });
  const productButton = screen.getByRole("button", { name: "Product" });
  const phoneButton = screen.getByRole("button", { name: "Menu" });

  expect(workplaceButton.getAttribute("aria-expanded")).toBe("false");
  expect(productButton.getAttribute("aria-expanded")).toBe("false");
  expect(phoneButton.getAttribute("aria-expanded")).toBe("false");
  expect(panelOf(workplaceButton).hidden).toBe(true);
  expect(panelOf(productButton).hidden).toBe(true);
  expect(panelOf(phoneButton)).toBe(panelOf(productButton));
});

it("marks the active desktop link with aria-current page", () => {
  usePathname.mockReturnValue("/prices/");
  render(<Header />);

  const prices = screen.getByRole("link", { name: "Prices" });
  const teams = screen.getByRole("link", { name: "Teams" });
  expect(prices.getAttribute("aria-current")).toBe("page");
  expect(teams.getAttribute("aria-current")).toBeNull();
});

it("opens and toggles the Product menu with all 8 cards and 7 phone links", () => {
  render(<Header />);

  const productButton = screen.getByRole("button", { name: "Product" });
  const phoneButton = screen.getByRole("button", { name: "Menu" });
  const menuPanel = panelOf(productButton);

  fireEvent.click(productButton);
  expect(menuPanel.hidden).toBe(false);
  expect(productButton.getAttribute("aria-expanded")).toBe("true");
  expect(phoneButton.getAttribute("aria-expanded")).toBe("true");

  const links = within(menuPanel).getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/office",
    "/chat",
    "/work",
    "/dina",
    "/agents",
    "/reports",
    "/apps",
    "/security",
    "/teams",
    "/prices",
    "/compare",
    "/help",
    "/about",
    "/contact",
    "/signin",
  ]);

  fireEvent.click(productButton);
  expect(menuPanel.hidden).toBe(true);
  expect(productButton.getAttribute("aria-expanded")).toBe("false");
  expect(phoneButton.getAttribute("aria-expanded")).toBe("false");
});

it("opens The Five menu, switches cleanly between menus, and closes on link click", () => {
  render(<Header />);

  const workplaceButton = screen.getByRole("button", { name: "Workplace" });
  const productButton = screen.getByRole("button", { name: "Product" });
  const prodPanel = panelOf(workplaceButton);
  const menuPanel = panelOf(productButton);

  fireEvent.click(workplaceButton);
  expect(prodPanel.hidden).toBe(false);
  expect(menuPanel.hidden).toBe(true);
  expect(workplaceButton.getAttribute("aria-expanded")).toBe("true");
  expect(
    within(prodPanel).getByRole("heading", { level: 2, name: "Everything your company needs, in one place" }),
  ).toBeTruthy();

  const suiteLinks = within(prodPanel).getAllByRole("link");
  expect(suiteLinks.map((link) => link.getAttribute("href"))).toEqual([
    "/workplace-hr",
    "https://thefive.space",
    "/",
    "/contact#finance",
    "/contact#sales",
  ]);
  expect(suiteLinks[2]?.getAttribute("aria-current")).toBe("true");

  fireEvent.click(productButton);
  expect(prodPanel.hidden).toBe(true);
  expect(menuPanel.hidden).toBe(false);

  const officeLink = within(menuPanel).getByRole("link", { name: /Office/u });
  fireEvent.click(officeLink);
  expect(menuPanel.hidden).toBe(true);
});

it("closes an open menu on outside click", () => {
  render(
    <div>
      <Header />
      <main>Outside area</main>
    </div>,
  );

  const workplaceButton = screen.getByRole("button", { name: "Workplace" });
  const prodPanel = panelOf(workplaceButton);

  fireEvent.click(workplaceButton);
  expect(prodPanel.hidden).toBe(false);

  fireEvent.click(screen.getByText("Outside area"));
  expect(prodPanel.hidden).toBe(true);
  expect(workplaceButton.getAttribute("aria-expanded")).toBe("false");
});

it("closes on Escape and returns focus to the trigger button that opened it", () => {
  render(<Header />);

  const phoneButton = screen.getByRole("button", { name: "Menu" });
  const menuPanel = panelOf(phoneButton);

  fireEvent.click(phoneButton);
  expect(menuPanel.hidden).toBe(false);

  fireEvent.keyDown(document, { key: "Escape" });
  expect(menuPanel.hidden).toBe(true);
  expect(document.activeElement).toBe(phoneButton);

  const workplaceButton = screen.getByRole("button", { name: "Workplace" });
  fireEvent.click(workplaceButton);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(panelOf(workplaceButton).hidden).toBe(true);
  expect(document.activeElement).toBe(workplaceButton);
});

it.each([":root", "body"])(
  "copies %s from prototype/marketing/site.css into components/site/site.css",
  (sel) => {
    expect(cssDeclarations("components/site/site.css", sel)).toEqual(
      cssDeclarations("prototype/marketing/site.css", sel),
    );
  },
);

it("stops all animations and transitions in header.module.css under prefers-reduced-motion", () => {
  const root = postcss.parse(readFileSync("components/site/header/header.module.css", "utf8"));
  const animated = new Set<string>();
  const reduced = new Set<string>();

  root.walkRules((rule) => {
    const inReduced =
      rule.parent?.type === "atrule" &&
      rule.parent.name === "media" &&
      rule.parent.params.includes("prefers-reduced-motion: reduce");
    const selectors = rule.selectors.map((selector) => selector.trim());
    rule.walkDecls((decl) => {
      if (inReduced && (decl.prop === "animation" || decl.prop === "transition") && decl.value === "none") {
        selectors.forEach((selector) => reduced.add(selector));
      } else if (!inReduced && (decl.prop === "animation" || decl.prop === "transition")) {
        selectors.forEach((selector) => animated.add(selector));
      }
    });
  });

  expect(animated.size).toBeGreaterThan(0);
  expect([...animated].filter((selector) => !reduced.has(selector))).toEqual([]);
});

it("matches prototype focus-visible styling without overriding button, link or card border-radius", () => {
  const root = postcss.parse(readFileSync("components/site/header/header.module.css", "utf8"));
  const focusDeclarations = new Set<string>();
  const focusRadiusRules: { selector: string; specificity: Specificity; order: number }[] = [];
  const shapeRadiusRules: { selector: string; specificity: Specificity; order: number }[] = [];

  let order = 0;
  root.walkRules((rule) => {
    order += 1;
    const isFocus = rule.selector.includes(":focus-visible");
    const hasRadius = rule.nodes.some((node) => node.type === "decl" && node.prop === "border-radius");
    if (isFocus) {
      rule.walkDecls((decl) => {
        focusDeclarations.add(normalizeDeclaration(decl));
      });
    }
    if (!hasRadius) return;
    for (const selector of rule.selectors.map((item) => item.trim())) {
      const entry = { selector, specificity: selectorSpecificity(selector), order };
      if (isFocus) focusRadiusRules.push(entry);
      else shapeRadiusRules.push(entry);
    }
  });

  expect([...focusDeclarations].sort()).toEqual(
    cssDeclarations("prototype/marketing/site.css", ":focus-visible").sort(),
  );
  expect(focusRadiusRules.length).toBeGreaterThan(0);
  expect(shapeRadiusRules.length).toBeGreaterThan(0);

  const overridden = shapeRadiusRules.filter((shape) =>
    focusRadiusRules.some((focus) => {
      const cmp = compareSpecificity(focus.specificity, shape.specificity);
      return cmp > 0 || (cmp === 0 && focus.order > shape.order);
    }),
  );
  expect(overridden.map((entry) => entry.selector)).toEqual([]);
});
