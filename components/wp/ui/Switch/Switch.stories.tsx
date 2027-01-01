import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { STATES } from "../Button/story-states";
import { Switch } from "./Switch";

const meta = {
  title: "Switch",
  component: Switch,
  args: { "aria-label": "On duty" },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = STATES.on;
export const Disabled: Story = STATES.disabled;
export const Focused: Story = STATES.focused;
export const InPopup: Story = STATES.inPopup;
export const OnInPopup: Story = STATES.onInPopup;
