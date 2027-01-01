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
export const WithPicture: Story = {
  args: {
    icon: undefined,
    picture: (
      <svg viewBox="0 0 120 100">
        <rect x="20" y="10" width="80" height="60" rx="10" fill="#C3D9F1" />
        <path d="M45 70l-12 25M75 70l12 25" stroke="#111" strokeWidth={5} strokeLinecap="round" />
      </svg>
    ),
  },
};
export const WithAction: Story = { args: { action: <Button variant="main">Add a room</Button> } };
