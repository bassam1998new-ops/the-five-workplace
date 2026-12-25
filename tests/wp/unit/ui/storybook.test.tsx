// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import * as themeRootStories from "../../../../components/wp/ui/ThemeRoot/ThemeRoot.stories";

afterEach(cleanup);
const tokensStory = (globals: Readonly<Record<string, string>>) =>
  composeStories(themeRootStories, { ...preview, initialGlobals: globals }).Tokens;

it.each([
  [{ theme: "day", locale: "en" }, "wp", "ltr", "en"],
  [{ theme: "night", locale: "ar" }, "wp t-night", "rtl", "ar"],
])("wraps a story in the real ThemeRoot for %o", (globals, className, direction, language) => {
  const Tokens = tokensStory(globals);
  const { container } = render(<Tokens />);
  const root = container.firstElementChild;

  expect([root?.className, root?.getAttribute("dir"), root?.getAttribute("lang")]).toEqual([
    className,
    direction,
    language,
  ]);
});

it("shows the colours and text sizes of the tokens under the Language board's words", () => {
  const Tokens = tokensStory({ theme: "day", locale: "en" });
  render(<Tokens />);

  expect(screen.getByText("Paper").parentElement?.textContent).toBe("Paper#F3F2EE · page");
  expect(screen.getByText("Smoke").parentElement?.textContent).toBe("Smoke#A3A39B · labels");
  expect(screen.getByText("title-xl · 40px / 700").style.fontSize).toBe("40px");
});
