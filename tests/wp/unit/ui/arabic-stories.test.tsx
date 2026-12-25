// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import * as button from "../../../../components/wp/ui/Button/Button.stories";
import * as chip from "../../../../components/wp/ui/Chip/Chip.stories";
import * as dialog from "../../../../components/wp/ui/Dialog/Dialog.stories";
import * as field from "../../../../components/wp/ui/Field/Field.stories";
import * as listRow from "../../../../components/wp/ui/ListRow/ListRow.stories";
import * as select from "../../../../components/wp/ui/Select/Select.stories";
import * as sheet from "../../../../components/wp/ui/Sheet/Sheet.stories";
import { stubPopupLayout } from "./popup-dom";

stubPopupLayout();
afterEach(cleanup);

it.each([
  ["Button", composeStories(button, preview).ArabicText, "إضافة مهمة"],
  ["Chip", composeStories(chip, preview).ArabicText, "قيد التنفيذ"],
  ["Dialog", composeStories(dialog, preview).ArabicText, "حذف المهمة؟"],
  ["Field", composeStories(field, preview).ArabicText, "اكتب اسم المشروع"],
  ["ListRow", composeStories(listRow, preview).ArabicText, "مراجعة التصميم"],
  ["Select", composeStories(select, preview).ArabicText, "قيد التنفيذ"],
  ["Sheet", composeStories(sheet, preview).ArabicText, "ملف Homepage v2.pdf جاهز"],
])("shows the %s story in Arabic although the toolbar says English", (_, Story, words) => {
  const { container } = render(<Story />);
  const root = container.ownerDocument.querySelector(".wp");

  expect([root?.getAttribute("lang"), root?.getAttribute("dir")]).toEqual(["ar", "rtl"]);
  expect(root?.textContent).toContain(words);
});

it("takes every letter spacing of the text sizes away from Arabic", () => {
  const theme = readFileSync("lib/wp/design/generated/wp-theme.css", "utf8");
  const spaced = [...theme.matchAll(/(--wp-type-[\w-]+-letter-spacing): (?!0em)/gu)].map((match) => match[1]);
  const arabic = /\.wp:lang\(ar\),\s*\.wp :lang\(ar\) \{([^}]*)\}/u.exec(
    readFileSync("app/wp/wp.css", "utf8"),
  );

  expect(spaced).not.toEqual([]);
  for (const name of spaced) expect(arabic?.[1]).toContain(`${String(name)}: 0em;`);
});
