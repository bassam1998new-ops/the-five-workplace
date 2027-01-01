import { screen, userEvent } from "storybook/test";

/** For stories: types into the boxes, and sends the code when the text ends with `{Enter}`. */
export const typingCode = (code: string) => async (): Promise<void> => {
  await userEvent.type(screen.getByRole("textbox"), code);
};
