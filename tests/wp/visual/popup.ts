import type { Page } from "@playwright/test";

/** The roles of a popup that takes focus. */
const LAYERS = "[role=listbox], [role=menu], [role=dialog], [role=alertdialog]";

/** Enough to leave any popup of the stories, in either direction. */
const PRESSES = 6;

export interface Finding {
  readonly rule: string;
  readonly targets: readonly string[];
}

/** Waits for an open popup to take focus, which happens after it has been placed. */
export async function focusIsInPopup(page: Page): Promise<boolean> {
  const state = await page.waitForFunction((layers) => {
    if (document.activeElement?.closest(layers)) return "inside";
    return document.querySelector(layers) ? undefined : "none";
  }, LAYERS);
  return (await state.jsonValue()) === "inside";
}

/**
 * A list or menu hides the page behind it from screen readers while the page still holds focusable
 * parts. axe accepts that for dialogs only, so for the others `focusEscapes` has to prove it is safe.
 * A finding on the popup, or on anything around it, stays.
 */
export async function withoutThePageBehind(page: Page, findings: readonly Finding[]): Promise<Finding[]> {
  const kept = await Promise.all(
    findings.map(async ({ rule, targets }) => {
      if (rule !== "aria-hidden-focus") return { rule, targets };
      const touching = await page.evaluate(
        ({ layers, selectors }) => {
          const layer = document.activeElement?.closest(layers);
          return selectors.filter((selector) => {
            const found = document.querySelector(selector);
            return !layer || !found || layer.contains(found) || found.contains(layer);
          });
        },
        { layers: LAYERS, selectors: [...targets] },
      );
      return { rule, targets: touching };
    }),
  );
  return kept.filter(({ targets }) => targets.length > 0);
}

/** Presses Tab and Shift+Tab, and names every hidden element that took focus. */
export async function focusEscapes(page: Page): Promise<string[]> {
  const escapes: string[] = [];
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let press = 0; press < PRESSES; press += 1) {
      await page.keyboard.press(key);
      const hidden = await page.evaluate(() =>
        document.activeElement?.closest('[aria-hidden="true"]') ? document.activeElement.outerHTML : null,
      );
      if (hidden !== null) escapes.push(`${key}: ${hidden}`);
    }
  }
  return escapes;
}
