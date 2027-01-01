# tests/wp/visual

A picture and an accessibility test of every Storybook story, in Day and Night, English and Arabic. A new story is picked up from the build; no test changes. `.github/workflows/wp-visual.yml` runs them on GitHub when something a story draws changed: its `scope` job lists the folders, so add one there before a story uses files from somewhere else.

## How a story is framed

The preview puts every story on a white panel with room around it, so focus rings and shadows are whole. A story that is a whole page of its own sets `parameters: { frame: "page" }`. A part that is a white surface itself sets `parameters: { frame: "paper" }` and stands on the paper, so its edge shows.

A whole page with the tag `wide` is pictured in the window of a computer. With `tall` the window is high enough for a long form, whose end the usual window hides.

## Arabic

Most stories keep their English words in the Arabic pictures, which shows the turned layout. Only an `ArabicText` story shows the Arabic letters. It carries the tag `arabic-only`, so it has no English pictures.

## Open popups

An open list or menu hides the page behind it from screen readers, which axe accepts for dialogs only. Where focus is inside an open popup, `popup.ts` drops that one finding on the page behind and instead presses Tab and Shift+Tab: focus on anything hidden fails the test. `popup.spec.ts` proves that it can fail.

`motion.spec.ts` shows that a part which moves only fades for a reader who asks for less motion, and that a change of theme fades.

## Hover and pressed pictures

A story asks for them with tags, written out in the story itself because Storybook indexes them from the source. The pointer goes to the story's `button`; a story with more than one, or with none, names its target:

```ts
export const Main: Story = {
  tags: ["picture-hover", "picture-pressed"],
  parameters: { pictureTarget: "[data-part=close]" },
};
```

Focus needs no pointer: move it in the story's `play` function.

## New or changed pictures

The pictures in `__screenshots__/` come only from GitHub's runner, because fonts render differently elsewhere. Never make them on your own machine. A missing or changed picture turns `wp-visual` red.

1. Push your branch and open the pull request. Wait for `wp-visual` to fail.
2. Read the failure first. Only a missing or changed picture is answered with a new one; an accessibility, font or story error is fixed in the code. To see old, new and difference side by side, download the report: `gh run download <run id> -n wp-visual-report -D <empty folder>`.
3. Download the new pictures: `gh run download <run id> -n wp-visual-pictures -D <another empty folder>`. It holds the whole set, changed ones replaced.
4. Copy them over `tests/wp/visual/__screenshots__/`. Delete the pictures of stories you removed or renamed (the run names them).
5. `git status` now lists what differs. Open every one of those pictures and check it against the board: each theme, each language, each state. A wrong picture committed here is what every later run will defend.
6. Commit, push, and wait for `wp-visual` to be green.

If `main` changed pictures while your branch was open, rebase, take `main`'s version of a conflicting picture, push, and repeat the steps above.
