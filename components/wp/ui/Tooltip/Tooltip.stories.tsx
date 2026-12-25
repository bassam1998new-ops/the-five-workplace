import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { IconButton } from "../IconButton";
import { Tooltip } from "./Tooltip";

const meta = {
  title: "Tooltip",
  component: Tooltip,
  args: {
    text: "Copy the link to this room",
    children: (
      <IconButton label="Copy link">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2">
          <path d="M9 9h11v11H9zM5 15H4V4h11v1" />
        </svg>
      </IconButton>
    ),
  },
} satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
// Longer than a phone is wide: the one place the hint may take a second line.
export const OpenLongText: Story = {
  args: {
    defaultOpen: true,
    text: "Copy the link to the quiet corner on the second floor, past the kitchen and the print room",
  },
};
