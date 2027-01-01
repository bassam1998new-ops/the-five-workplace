import { expect, test, type Page } from "@playwright/test";
import { wpTokens } from "../../../lib/wp/design/generated/tokens";
import { openStory } from "./stories";

const DAY = { theme: "day", locale: "en" } as const;

/** Every animation the page's elements carry, over or not, by name. */
function animationsOf(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const names = [...document.querySelectorAll("#storybook-root *")].flatMap((element) =>
      [undefined, "::after"].flatMap((part) => getComputedStyle(element, part).animationName.split(", ")),
    );
    return [...new Set(names)].filter((name) => name !== "none").toSorted();
  });
}

const PARTS = [
  { id: "dialog--open", moves: "wp-rise", calm: ["wp-fade-in"] },
  { id: "sheet--open", moves: "wp-slide-in", calm: ["wp-fade-in"] },
  { id: "menu--open", moves: "wp-rise", calm: ["wp-fade-in"] },
  { id: "panel--main", moves: "wp-rise", calm: ["wp-fade-in"] },
  { id: "colourcard--meeting", moves: "wp-morph", calm: ["wp-fade-in"] },
  { id: "button--shine", moves: "wp-shine", calm: [] },
];

for (const { id, moves, calm } of PARTS) {
  test(`${id} moves, and only fades for a reader who asks for less motion`, async ({ page }) => {
    await openStory(page, id, DAY);
    expect(await animationsOf(page)).toContain(moves);

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await animationsOf(page)).toEqual(calm);
  });
}

test("changing the theme fades the colours of the page", async ({ page }) => {
  await openStory(page, "daynightswitch--following", DAY);

  const fades = await page.evaluate(async () => {
    const root = document.querySelector("#storybook-root > .wp");
    document.querySelector<HTMLElement>("[role=switch]")?.click();
    await new Promise(requestAnimationFrame);
    return root?.getAnimations().map((animation) => ({
      property: animation instanceof CSSTransition ? animation.transitionProperty : null,
      duration: `${String(animation.effect?.getTiming().duration)}ms`,
    }));
  });

  expect(fades).toContainEqual({ property: "background-color", duration: wpTokens.motion.duration.fade });
});
