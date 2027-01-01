import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { userEvent } from "storybook/test";
import { AskLink } from "./AskLink";
import { LinkOld } from "./LinkOld";
import { LinkSent } from "./LinkSent";
import { NewPassword } from "./NewPassword";

const nothing = (): void => undefined;

const meta = {
  title: "Reset password",
  component: NewPassword,
  args: { onSave: nothing },
  parameters: { frame: "page" },
} satisfies Meta<typeof NewPassword>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Typed into the two password fields, which have no role a test could ask for. */
const typing = (first: string, second: string) => async (): Promise<void> => {
  const [password, again] = document.querySelectorAll("input");
  if (password) await userEvent.type(password, first);
  if (again) await userEvent.type(again, second);
  if (again) await userEvent.type(again, "{Enter}");
};
const sent = { email: "sara@mail.example", onResend: nothing, onBack: nothing };

export const Ask: Story = { render: () => <AskLink onAsk={nothing} /> };
export const AskFailed: Story = { render: () => <AskLink onAsk={nothing} problem={{ kind: "failed" }} /> };
export const Sent: Story = { render: () => <LinkSent {...sent} wait={28} /> };
export const SentTooOften: Story = {
  render: () => <LinkSent {...sent} wait={540} problem={{ kind: "too-many", seconds: 540 }} />,
};
export const SetNew: Story = {};
export const Matching: Story = { play: typing("Correct horse 9", "Correct horse 9") };
export const Different: Story = { play: typing("Correct horse 9", "Correct") };
export const NotUpdated: Story = { args: { hasFailed: true } };
export const OldLink: Story = { render: () => <LinkOld onSendNew={nothing} onBack={nothing} /> };
