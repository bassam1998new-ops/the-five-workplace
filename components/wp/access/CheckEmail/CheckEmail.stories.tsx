import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { screen, userEvent } from "storybook/test";
import { CheckEmail } from "./CheckEmail";

const nothing = (): void => undefined;
const typing = (code: string) => async (): Promise<void> => {
  await userEvent.type(screen.getByRole("textbox"), code);
};

const meta = {
  title: "Check your email",
  component: CheckEmail,
  args: { email: "sara@mail.example", onCode: nothing, onResend: nothing, onChangeEmail: nothing },
  parameters: { frame: "page" },
} satisfies Meta<typeof CheckEmail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WholeWindow: Story = { tags: ["wide"], play: typing("481") };
export const WrongCode: Story = { args: { problem: { kind: "wrong" } }, play: typing("481920{Enter}") };
export const TooManyCodes: Story = { args: { problem: { kind: "too-many-codes", seconds: 540 } } };
