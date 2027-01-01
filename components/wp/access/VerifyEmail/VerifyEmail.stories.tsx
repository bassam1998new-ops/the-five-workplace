import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { screen, userEvent } from "storybook/test";
import { VerifyEmail } from "./VerifyEmail";

const nothing = (): void => undefined;
const typing = (code: string) => async (): Promise<void> => {
  await userEvent.type(screen.getByRole("textbox"), code);
};

const meta = {
  title: "Verify your email",
  component: VerifyEmail,
  args: {
    email: "sara@harbor.example",
    wait: 27,
    onCode: nothing,
    onResend: nothing,
    onChangeEmail: nothing,
  },
  parameters: { frame: "page" },
} satisfies Meta<typeof VerifyEmail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WholeWindow: Story = { tags: ["wide"] };
export const TooShort: Story = { args: { wait: 0 }, play: typing("481{Enter}") };
export const WrongCode: Story = { args: { state: "wrong" }, play: typing("481920{Enter}") };
export const NewCode: Story = { args: { problem: { kind: "new-code" } } };
export const TooManyTries: Story = { args: { problem: { kind: "too-many-tries", seconds: 540 } } };
export const Opening: Story = { args: { state: "opening" }, play: typing("481920") };
