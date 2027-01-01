import { expect, type Page, type ViewportSize } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { wpTokens } from "../../../lib/wp/design/generated/tokens";
import type { ThemeName } from "../../../lib/wp/design/theme";
import { directionOf, type Locale } from "../../../lib/wp/shared/i18n/locale";

export interface Look {
  readonly theme: ThemeName;
  readonly locale: Locale;
  /** A whole page in a window of this size, asked for with one of the tags in `WINDOWS`. */
  readonly window?: ViewportSize;
}

/** `wide` is the window of a computer, `tall` shows a long form without scrolling. */
const WINDOWS: Readonly<Record<string, ViewportSize>> = {
  wide: { width: 1440, height: 900 },
  tall: { width: 800, height: 1360 },
};

const LOOKS: readonly Look[] = [
  { theme: "day", locale: "en" },
  { theme: "day", locale: "ar" },
  { theme: "night", locale: "en" },
  { theme: "night", locale: "ar" },
];

/** A story asks for a picture with the pointer on it through the tag `picture-hover` or `picture-pressed`. */
const POINTER_STATES = ["hover", "pressed"] as const;
export type State = "rest" | (typeof POINTER_STATES)[number];

export interface Story {
  readonly id: string;
  readonly looks: readonly Look[];
  readonly states: readonly State[];
}

interface StoryIndex {
  readonly entries: Readonly<
    Record<string, { readonly id: string; readonly type: string; readonly tags: readonly string[] }>
  >;
}

/** Read from the build, so a new story is tested without touching the tests. */
export function allStories(): Story[] {
  const file = join(import.meta.dirname, "../../../storybook-static/index.json");
  const index = JSON.parse(readFileSync(file, "utf8")) as StoryIndex;
  const stories = Object.values(index.entries)
    .filter((entry) => entry.type === "story")
    .map(({ id, tags }): Story => {
      const window = Object.entries(WINDOWS).find(([tag]) => tags.includes(tag))?.[1];
      return {
        id,
        // A story written in Arabic has nothing to show in English.
        looks: LOOKS.filter(({ locale }) => locale === "ar" || !tags.includes("arabic-only")).map((look) =>
          window === undefined ? look : { ...look, window },
        ),
        states: ["rest", ...POINTER_STATES.filter((state) => tags.includes(`picture-${state}`))],
      };
    });
  if (stories.length === 0) throw new Error("Storybook's index.json lists no story");
  return stories;
}

const FONT_FAMILIES = [...new Set<string>([...wpTokens.font.head, ...wpTokens.font.ui])].filter(
  (family) => family !== "sans-serif",
);

/** Loads every face, used on the page or not, so a broken font file cannot hide behind a fallback. */
async function loadFonts(page: Page): Promise<void> {
  const missing = await page.evaluate(async (families) => {
    const faces = [...document.fonts]
      .map((face) => ({ face, family: face.family.replaceAll('"', "") }))
      .filter(({ family }) => families.includes(family));
    await Promise.allSettled(faces.map(({ face }) => face.load()));
    await document.fonts.ready;
    return families.filter((wanted) => {
      const own = faces.filter(({ family }) => family === wanted);
      return own.length === 0 || own.some(({ face }) => face.status !== "loaded");
    });
  }, FONT_FAMILIES);
  expect(missing, "font families that did not load").toEqual([]);
}

/** Opens one story and waits until it has rendered, played and loaded its fonts in the asked look. */
export async function openStory(page: Page, id: string, { theme, locale, window }: Look): Promise<void> {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (window !== undefined) {
    await page.setViewportSize(window);
    // The film of the page would be somewhere else in every picture.
    await page.emulateMedia({ reducedMotion: "reduce" });
  }
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};locale:${locale}`);
  await page.waitForFunction(() => {
    const { __STORYBOOK_PREVIEW__: preview } = window as unknown as {
      __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } };
    };
    const phase = preview?.currentRender?.phase;
    return phase === "finished" || document.body.classList.contains("sb-show-errordisplay");
  });
  await expect(page.locator("body")).toHaveClass(/\bsb-show-main\b/u);
  // Without this, a story that ignored the globals would give four equal pictures.
  const root = page.locator("#storybook-root > .wp");
  await expect(root).toHaveAttribute("dir", directionOf(locale));
  await expect(root).toHaveClass(theme === "night" ? "wp t-night" : "wp");
  await loadFonts(page);
  expect(errors).toEqual([]);
}
