import { userEvent } from "storybook/test";
import { Textarea } from "../Textarea";

/** What the Dialog and Sheet stories both show. */
export const LONG_NOTES = Array.from({ length: 40 }, (_, line) => <p key={line}>Meeting note {line + 1}</p>);

export const UNSAVED_NOTE = {
  defaultOpen: true,
  children: <Textarea aria-label="Note" defaultValue="Half a note" />,
  unsaved: { question: "Close and lose what you typed?", keepLabel: "Keep writing", discardLabel: "Lose it" },
};

/** Played, so the pictures show the question itself. */
export async function askByEscape(): Promise<void> {
  await userEvent.keyboard("{Escape}");
}
