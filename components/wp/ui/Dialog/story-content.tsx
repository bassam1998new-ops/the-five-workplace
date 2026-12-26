import { userEvent } from "storybook/test";
import { Button } from "../Button";
import { Textarea } from "../Textarea";

/** What the Dialog and Sheet stories both show. */
// The line height makes the pictures cut a line in half, which is what shows that there is more.
const LONG_NOTES = Array.from({ length: 40 }, (_, line) => (
  <p key={line} className="leading-7">
    Meeting note {line + 1}
  </p>
));

export const LONG_CONTENT = { defaultOpen: true, footer: <Button>Done</Button>, children: LONG_NOTES };

export const UNSAVED_NOTE = {
  defaultOpen: true,
  children: <Textarea aria-label="Note" defaultValue="Half a note" />,
  unsaved: { question: "Close and lose what you typed?", keepLabel: "Keep writing", discardLabel: "Lose it" },
};

/** Played, so the pictures show the question itself. */
export async function askByEscape(): Promise<void> {
  await userEvent.keyboard("{Escape}");
}

/** Played, so the pictures show the last line with no fade left over it. */
export async function scrollToEnd(): Promise<void> {
  // A font that arrives later changes the height, and the end would no longer be in view.
  await document.fonts.ready;
  const box = document.querySelector("[data-scroll]");
  if (box) box.scrollTop = box.scrollHeight;
}
