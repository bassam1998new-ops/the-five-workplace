import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { typingCode } from "../CodeInput/type-code";
import { VerifyEmail } from "./VerifyEmail";

const nothing = (): void => undefined;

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
export const TooShort: Story = { args: { wait: 0 }, play: typingCode("481{Enter}") };
export const WrongCode: Story = { args: { state: "wrong" }, play: typingCode("481920{Enter}") };
export const NewCode: Story = { args: { problem: { kind: "new-code" } } };
export const TooManyTries: Story = { args: { problem: { kind: "too-many-tries", seconds: 540 } } };
export const Opening: Story = { args: { state: "opening" }, play: typingCode("481920") };
