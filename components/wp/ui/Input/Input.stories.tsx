import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { STATES } from "../Button/story-states";
import { Input } from "./Input";

const meta = {
  title: "Input",
  component: Input,
  args: { "aria-label": "Room name", placeholder: "Room name" },
  parameters: {
    docs: {
      description: {
        component:
          "A text field has no focus ring and no box: focus colours its own border and lifts its fill. An invalid field keeps the red border while focused.",
      },
    },
  },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { defaultValue: "Meeting room" } };
export const Disabled: Story = STATES.disabled;
export const Focused: Story = {
  play: ({ canvasElement }) => {
    canvasElement.querySelector("input")?.focus();
  },
};
export const InvalidFocused: Story = { ...Focused, args: { "aria-invalid": true } };
