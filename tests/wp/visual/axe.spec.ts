import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { focusEscapes, focusIsInPopup, withoutThePageBehind } from "./popup";
import { allStories, LOOKS, openStory } from "./stories";

const BLOCKING = new Set(["serious", "critical"]);

for (const { id } of allStories()) {
  for (const look of LOOKS) {
    test(`${id} has no serious accessibility issue in ${look.theme}, ${look.locale}`, async ({ page }) => {
      await openStory(page, id, look);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations
        .filter((violation) => BLOCKING.has(violation.impact ?? ""))
        .map(({ id: rule, nodes }) => ({ rule, targets: nodes.map((node) => node.target.join(" ")) }));

      const inPopup = await focusIsInPopup(page);

      expect(inPopup ? await withoutThePageBehind(page, blocking) : blocking).toEqual([]);
      expect(inPopup ? await focusEscapes(page) : []).toEqual([]);
    });
  }
}
