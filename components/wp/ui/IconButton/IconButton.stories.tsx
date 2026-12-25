import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { STATES } from "../Button/story-states";
import { IconButton } from "./IconButton";

const meta = {
  title: "IconButton",
  component: IconButton,
  args: {
    variant: "main",
    label: "Invite",
    children: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Main: Story = { tags: ["picture-hover", "picture-pressed"] };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Quiet: Story = { args: { variant: "quiet" } };
export const Danger: Story = { args: { variant: "danger" } };
export const Large: Story = { args: { size: "lg" } };
export const Disabled: Story = STATES.disabled;
export const Loading: Story = STATES.loading;
export const Focused: Story = STATES.focused;
