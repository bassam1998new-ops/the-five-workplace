import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { EmptyState } from "./EmptyState";

const meta = {
  title: "EmptyState",
  component: EmptyState,
  args: {
    title: "No rooms yet",
    children: "Add the first room of your office.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9}>
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
} satisfies Meta<typeof EmptyState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Main: Story = {};
export const WithAction: Story = { args: { action: <Button variant="main">Add a room</Button> } };
