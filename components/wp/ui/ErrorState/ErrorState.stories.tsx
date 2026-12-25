import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ErrorState } from "./ErrorState";

const meta = {
  title: "ErrorState",
  component: ErrorState,
  args: {
    title: "Couldn't load this page",
    retryLabel: "Try again",
    onRetry: () => undefined,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9}>
        <path d="M12 4 3 20h18L12 4Zm0 6v4m0 3v.01" />
      </svg>
    ),
  },
} satisfies Meta<typeof ErrorState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Main: Story = {};
export const Retrying: Story = { args: { retrying: true } };
