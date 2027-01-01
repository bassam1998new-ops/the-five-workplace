import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Notice } from "./Notice";

const meta = {
  title: "Notice",
  component: Notice,
  args: { icon: "#", children: "Could not save." },
  parameters: { look: "popup" },
} satisfies Meta<typeof Notice>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Bad: Story = {
  args: {
    tone: "bad",
    action: (
      <Button size="sm" variant="paper">
        Try again
      </Button>
    ),
  },
};
export const Good: Story = { args: { tone: "good", children: "Saved." } };
export const Waiting: Story = { args: { tone: "waiting", children: "Waiting for your lead." } };
export const Plain: Story = { args: { children: "Only you see this." } };
