import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { screen, userEvent } from "storybook/test";
import { CompanySignIn } from "./CompanySignIn";

const meta = {
  title: "Company sign-in",
  component: CompanySignIn,
  parameters: { frame: "page" },
} satisfies Meta<typeof CompanySignIn>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const NotSetUp: Story = {
  play: async () => {
    await userEvent.type(screen.getByRole("textbox"), "sara@mail.example{Enter}");
  },
};
