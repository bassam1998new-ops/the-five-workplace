import { expect, test, type Page } from "@playwright/test";
import { focusEscapes, focusIsInPopup, withoutThePageBehind } from "./popup";

// The proof for open popups has to fail when it should, or dropping axe's finding would hide a real fault.

const OPEN_LIST = `
  <div id="behind" aria-hidden="true"><button>Behind</button></div>
  <div role="listbox"><div id="row" role="option" tabindex="0">Row</div></div>
`;

async function openList(page: Page): Promise<void> {
  await page.setContent(OPEN_LIST);
  await page.locator("#row").focus();
}

test("sees focus get out of a list that does not hold it", async ({ page }) => {
  await openList(page);

  expect(await focusEscapes(page)).not.toEqual([]);
});

test("passes a list that holds focus", async ({ page }) => {
  await openList(page);
  await page.evaluate(() => {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Tab") event.preventDefault();
    });
  });

  expect(await focusEscapes(page)).toEqual([]);
});

test("drops the finding on the page behind and keeps every other one", async ({ page }) => {
  await openList(page);
  const findings = [
    { rule: "aria-hidden-focus", targets: ["#behind", "#row"] },
    { rule: "aria-hidden-focus", targets: ["body"] },
    { rule: "button-name", targets: ["#behind"] },
  ];

  expect(await focusIsInPopup(page)).toBe(true);
  expect(await withoutThePageBehind(page, findings)).toEqual([
    { rule: "aria-hidden-focus", targets: ["#row"] },
    { rule: "aria-hidden-focus", targets: ["body"] },
    { rule: "button-name", targets: ["#behind"] },
  ]);
});
