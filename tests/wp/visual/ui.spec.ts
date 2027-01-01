import { expect, test } from "@playwright/test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { point, storyBox } from "./picture";
import { allStories, openStory, type Look, type State } from "./stories";

const pictureName = (id: string, state: State, { theme, locale }: Look): string =>
  `${[id, ...(state === "rest" ? [] : [state]), theme, locale].join("-")}.png`;

const pictures = allStories().flatMap(({ id, looks, states }) =>
  states.flatMap((state) => looks.map((look) => ({ id, state, look, name: pictureName(id, state, look) }))),
);

for (const { id, state, look, name } of pictures) {
  test(`${name} looks as before`, async ({ page }) => {
    await openStory(page, id, look);
    await point(page, state);
    // A whole page is the window itself: what its frame scrolls is not on the screen.
    const part = look.window === undefined ? { fullPage: true, clip: await storyBox(page) } : {};
    await expect(page).toHaveScreenshot(name, part);
  });
}

test("keeps no picture of a story that is gone", () => {
  const folder = join(import.meta.dirname, "__screenshots__");
  const wanted = new Set(pictures.map(({ name }) => name));
  const kept = existsSync(folder) ? readdirSync(folder) : [];

  expect(kept.filter((name) => !wanted.has(name))).toEqual([]);
});
