import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { screen, userEvent } from "storybook/test";
import { SignUp } from "./SignUp";
import { EMPTY_SIGN_UP } from "./sign-up-form";

const nothing = (): void => undefined;
const PASSWORD = "Correct horse 9";
const TYPED = {
  ...EMPTY_SIGN_UP,
  firstName: "Sara",
  lastName: "Nabil",
  company: "Harbor Studio",
  email: "sara@harbor.example",
  password: PASSWORD,
  again: PASSWORD,
  agrees: true,
};

const meta = {
  title: "Sign up",
  tags: ["tall"],
  component: SignUp,
  args: { onGoogle: nothing, onCompany: nothing, onCreate: nothing },
  parameters: { frame: "page" },
} satisfies Meta<typeof SignUp>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WholeWindow: Story = { tags: ["wide"] };
export const Empty: Story = {
  play: async () => {
    // The last button sends the form, in both languages.
    const button = screen.getAllByRole("button").at(-2);
    if (button) await userEvent.click(button);
  },
};
export const Freelancer: Story = { args: { before: { ...TYPED, accountType: "freelancer", company: "" } } };
export const PrivateMail: Story = { args: { before: { ...TYPED, email: "sara@gmail.com" } } };
export const EmailTaken: Story = {
  args: { before: TYPED, refusal: { field: "email", error: "signUp.emailTaken" } },
};
export const PasswordLeaked: Story = {
  args: { before: TYPED, refusal: { field: "password", error: "signUp.passwordLeaked" } },
};
export const Failed: Story = { args: { before: TYPED, problem: { kind: "failed" } } };
export const Creating: Story = { args: { before: TYPED, isBusy: true } };
