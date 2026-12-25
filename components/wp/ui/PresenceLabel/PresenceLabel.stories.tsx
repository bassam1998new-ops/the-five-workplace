import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PresenceLabel } from "./PresenceLabel";

const meta = {
  title: "PresenceLabel",
  component: PresenceLabel,
  args: { state: "available", children: "Available" },
} satisfies Meta<typeof PresenceLabel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Available: Story = {};
export const InCall: Story = { args: { state: "in-call", children: "In a call" } };
export const Focusing: Story = { args: { state: "focusing", children: "Focusing" } };
export const Away: Story = { args: { state: "away", children: "Away" } };
export const WithHint: Story = {
  args: { state: "focusing", children: "Focusing", hint: "message or knock" },
};
