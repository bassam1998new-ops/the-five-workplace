import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { STATES } from "../Button/story-states";
import { Checkbox } from "./Checkbox";

const meta = {
  title: "Checkbox",
  component: Checkbox,
  args: { "aria-label": "Invite" },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Checked: Story = STATES.on;
export const Disabled: Story = STATES.disabled;
export const Focused: Story = STATES.focused;
export const InPopup: Story = STATES.inPopup;
export const OnInPopup: Story = STATES.onInPopup;
