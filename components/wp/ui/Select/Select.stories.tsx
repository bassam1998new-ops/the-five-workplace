import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Select } from "./Select";

const meta = {
  title: "Select",
  component: Select,
  args: {
    label: "Room",
    placeholder: "Room",
    options: [
      { value: "meeting", label: "Meeting room" },
      { value: "workspace", label: "Open workspace" },
    ],
  },
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NothingChosen: Story = {};
export const Chosen: Story = { args: { defaultValue: "meeting" } };
export const Unavailable: Story = { args: { disabled: true } };
export const Keyboard: Story = {
  play: ({ canvasElement }) => {
    canvasElement.querySelector("button")?.focus();
  },
};
export const Wrong: Story = { ...Keyboard, args: { "aria-invalid": true } };
