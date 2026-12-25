import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fireEvent } from "storybook/test";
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

// By keyboard, as a person would, so the chosen row shows its ring and check mark.
export const Open: Story = {
  args: { defaultValue: "meeting" },
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector("button");
    if (field) await fireEvent.keyDown(field, { key: "Enter" });
  },
};
export const OpenInvalid: Story = { ...Open, args: { "aria-invalid": true } };
// Longer than the screen is wide, so the list has to stop there and wrap.
export const OpenLongOption: Story = {
  ...Open,
  args: {
    defaultValue: "meeting",
    options: [
      { value: "meeting", label: "Meeting room" },
      {
        value: "long",
        label:
          "The quiet corner on the second floor, past the kitchen and the print room, next to the big window over the garden",
      },
    ],
  },
};

// Arabic sample text, not reviewed by the owner; only the pictures need it.
export const ArabicText: Story = {
  tags: ["arabic-only"],
  globals: { locale: "ar" },
  args: {
    label: "اسم المشروع",
    placeholder: "اسم المشروع",
    defaultValue: "progress",
    options: [
      { value: "progress", label: "قيد التنفيذ" },
      { value: "late", label: "متأخرة" },
      { value: "done", label: "مكتملة" },
    ],
  },
  ...(Open.play && { play: Open.play }),
};
