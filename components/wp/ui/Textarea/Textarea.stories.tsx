import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Textarea } from "./Textarea";

const meta = {
  title: "Textarea",
  component: Textarea,
  args: { "aria-label": "Note", defaultValue: "Slides are on screen." },
} satisfies Meta<typeof Textarea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Filled: Story = {};
export const Empty: Story = { args: { defaultValue: "", placeholder: "Note" } };
export const Locked: Story = { args: { disabled: true } };
export const Typing: Story = {
  play: ({ canvasElement }) => {
    canvasElement.querySelector("textarea")?.focus();
  },
};
export const Invalid: Story = { ...Typing, args: { "aria-invalid": true } };
