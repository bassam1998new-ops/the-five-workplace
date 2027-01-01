import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { screen, userEvent } from "storybook/test";
import { SignIn } from "./SignIn";

const nothing = (): void => undefined;

const meta = {
  title: "Sign in",
  component: SignIn,
  args: {
    email: "sara@mail.example",
    onGoogle: nothing,
    onCompany: nothing,
    onCode: nothing,
    onSignIn: nothing,
  },
  parameters: { frame: "page" },
} satisfies Meta<typeof SignIn>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WholeWindow: Story = { tags: ["wide"] };
export const Empty: Story = {
  args: { email: "" },
  play: async () => {
    // The last button is the one that signs in, in both languages.
    const [button] = screen.getAllByRole("button").slice(-2);
    if (button) await userEvent.click(button);
  },
};
export const Wrong: Story = { args: { problem: { kind: "wrong" } } };
export const TooManyTries: Story = { args: { problem: { kind: "too-many", seconds: 822 } } };
export const ServerProblem: Story = { args: { problem: { kind: "failed" } } };
export const Offline: Story = { args: { problem: { kind: "offline" } } };
export const SigningIn: Story = { args: { isBusy: true } };
