// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import postcss, { type Root } from "postcss";
import { expect, it, vi } from "vitest";
import { NotFound } from "../../../components/site/not-found";
import { fitHomeBubble } from "../../../components/site/product-pages/examples/fit-home-bubble";

function bubbleAt(left: number, width: number): HTMLDivElement {
  const bubble = document.createElement("div");
  Object.defineProperty(bubble, "offsetWidth", { value: width });
  vi.spyOn(bubble, "getBoundingClientRect").mockImplementation(
    () => new DOMRect(left + (Number.parseFloat(bubble.style.marginLeft) || 0), 0, width, 60),
  );
  return bubble;
}

function homeBetween(left: number, right: number): HTMLElement {
  const home = document.createElement("header");
  vi.spyOn(home, "getBoundingClientRect").mockReturnValue(new DOMRect(left, 0, right - left, 800));
  return home;
}

it("fits speech bubbles inside both visible viewport edges on a phone", () => {
  const home = homeBetween(-20, 420);
  const left = bubbleAt(-18, 150);
  const right = bubbleAt(300, 130);

  fitHomeBubble(left, home, 393);
  fitHomeBubble(right, home, 393);

  expect(left.getBoundingClientRect().left).toBe(12);
  expect(right.getBoundingClientRect().right).toBe(381);
});

it("fits within the hero itself, recomputes after resize and ignores hidden bubbles", () => {
  const home = homeBetween(20, 373);
  const bubble = bubbleAt(-8, 120);
  const hidden = bubbleAt(100, 0);

  fitHomeBubble(bubble, home, 393);
  expect(bubble.getBoundingClientRect().left).toBe(32);

  fitHomeBubble(bubble, homeBetween(-100, 1000), 1440);
  expect(bubble.style.marginLeft).toBe("20px");

  hidden.style.marginLeft = "30px";
  fitHomeBubble(hidden, home, 393);
  expect(hidden.style.marginLeft).toBe("");
});

it("clears an earlier layout offset when the next position already fits", () => {
  const bubble = bubbleAt(80, 100);
  bubble.style.marginLeft = "500px";
  fitHomeBubble(bubble, homeBetween(0, 393), 393);
  expect(bubble.style.marginLeft).toBe("");
  expect(bubble.getBoundingClientRect().left).toBe(80);
});

it("preserves the frozen first plain section inset against the shared band reset", () => {
  const additional = postcss.parse(
    readFileSync("components/site/product-pages/additional/additional-content.css", "utf8"),
  );
  const reset = postcss.parse(readFileSync("components/site/product-pages/product-content.css", "utf8"));
  const frozen = postcss.parse(readFileSync("prototype/marketing/site.css", "utf8"));
  const declaration = (root: Root, selector: string, property: string): string | undefined => {
    let value: string | undefined;
    root.walkRules(selector, (rule) => {
      rule.walkDecls(property, (decl) => {
        value = decl.value;
      });
    });
    return value;
  };

  expect(declaration(frozen, "main>section.plain", "padding-top")).toBe("136px");
  expect(declaration(reset, "main.site-product-content .band", "padding-block")).toBe("0");
  expect(declaration(additional, "main.site-product-content > section.plain", "padding-block-start")).toBe(
    "136px",
  );
});

it("keeps both 404 destinations and stacks only their own actions in the phone hero", () => {
  render(<NotFound />);
  const home = screen.getByRole("link", { name: "Back to the front desk" });
  const help = screen.getByRole("link", { name: "Get help" });
  expect(home.getAttribute("href")).toBe("/");
  expect(help.getAttribute("href")).toBe("/help");
  expect(home.parentElement).toBe(help.parentElement);
  expect(home.parentElement?.className).toContain("actions");

  const css = postcss.parse(readFileSync("components/site/not-found/not-found.module.css", "utf8"));
  let direction: string | undefined;
  css.walkAtRules("media", (media) => {
    if (media.params !== "(max-width: 860px)") return;
    media.walkRules(".actions", (rule) => {
      rule.walkDecls("flex-direction", (decl) => {
        direction = decl.value;
      });
    });
  });
  expect(direction).toBe("column");
});
