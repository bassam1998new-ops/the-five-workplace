import { expect, test } from "@playwright/test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { point, storyBox } from "./picture";
import { allStories, LOOKS, openStory, type Look, type State } from "./stories";

const pictureName = (id: string, state: State, { theme, locale }: Look): string =>
  `${[id, ...(state === "rest" ? [] : [state]), theme, locale].join("-")}.png`;

const pictures = allStories().flatMap(({ id, states }) =>
  states.flatMap((state) => LOOKS.map((look) => ({ id, state, look, name: pictureName(id, state, look) }))),
);

for (const { id, state, look, name } of pictures) {
  test(`${name} looks as before`, async ({ page }) => {
    await openStory(page, id, look);
    await point(page, state);
    await expect(page).toHaveScreenshot(name, { fullPage: true, clip: await storyBox(page) });
  });
}

test("keeps no picture of a story that is gone", () => {
  const folder = join(import.meta.dirname, "__screenshots__");
  const wanted = new Set(pictures.map(({ name }) => name));
  const kept = existsSync(folder) ? readdirSync(folder) : [];

  expect(kept.filter((name) => !wanted.has(name))).toEqual([]);
});
