import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PresenceDot } from "./PresenceDot";

/**
 * Colour is never the only sign of a state: it is also in the accessible name, and in the tooltip or
 * the word beside the dot.
 */
const meta = {
  title: "PresenceDot",
  component: PresenceDot,
  args: { state: "available", label: "Available" },
} satisfies Meta<typeof PresenceDot>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Available: Story = {};
export const InCall: Story = { args: { state: "in-call", label: "In a call" } };
export const Focusing: Story = { args: { state: "focusing", label: "Focusing" } };
