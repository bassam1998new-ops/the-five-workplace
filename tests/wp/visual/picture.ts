import { expect, type Page } from "@playwright/test";
import type { State } from "./stories";

/** Room around the parts for shadows and focus rings. */
const MARGIN = 24;

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The box around everything the story drew, portals included, so a picture holds no empty screen. */
export async function storyBox(page: Page): Promise<Box> {
  return page.evaluate((margin) => {
    // The screenshot shows movements at their end, so the box must be measured there too.
    for (const animation of document.getAnimations()) {
      if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish();
    }
    const own = ":not([class*='sb-'], [id^='storybook-'], script, style)";
    // The frame is the empty room around a part, which the margin below already gives.
    const drawn = `#storybook-root > .wp :not([data-story-frame]), body > ${own}, body > ${own} *`;
    const boxes = [...document.querySelectorAll(drawn)]
      .map((element) => element.getBoundingClientRect())
      .filter((box) => box.width > 0 && box.height > 0 && box.right > 0 && box.bottom > 0);
    if (boxes.length === 0) throw new Error("The story drew nothing");
    const { scrollWidth, scrollHeight } = document.documentElement;
    const x = Math.max(0, Math.floor(Math.min(...boxes.map((box) => box.left)) + scrollX - margin));
    const y = Math.max(0, Math.floor(Math.min(...boxes.map((box) => box.top)) + scrollY - margin));
    const right = Math.ceil(Math.max(...boxes.map((box) => box.right)) + scrollX + margin);
    const bottom = Math.ceil(Math.max(...boxes.map((box) => box.bottom)) + scrollY + margin);
    return { x, y, width: Math.min(scrollWidth, right) - x, height: Math.min(scrollHeight, bottom) - y };
  }, MARGIN);
}

/** Puts the real pointer on the element the story names in its `pictureTarget` parameter. */
export async function point(page: Page, state: State): Promise<void> {
  if (state === "rest") return;
  const selector = await page.evaluate(() => {
    const { __STORYBOOK_PREVIEW__: preview } = window as unknown as {
      __STORYBOOK_PREVIEW__?: { currentRender?: { story?: { parameters?: { pictureTarget?: unknown } } } };
    };
    return preview?.currentRender?.story?.parameters?.pictureTarget;
  });
  expect(typeof selector, `a story tagged picture-${state} needs a pictureTarget parameter`).toBe("string");
  // Storybook keeps hidden buttons of its own in the page.
  await page
    .locator(selector as string)
    .filter({ visible: true })
    .hover();
  if (state === "pressed") await page.mouse.down();
}
