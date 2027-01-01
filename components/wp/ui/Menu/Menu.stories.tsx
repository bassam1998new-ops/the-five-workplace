import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Menu } from "./Menu";

const meta = {
  title: "Menu",
  component: Menu,
  args: {
    trigger: <Button>Room actions</Button>,
    items: [
      { label: "Copy link", onSelect: () => undefined },
      { label: "Walk over", onSelect: () => undefined },
      { label: "Invite", onSelect: () => undefined, disabled: true },
    ],
  },
} satisfies Meta<typeof Menu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
// Longer than a phone is wide, so the list has to stop there and wrap, beside a whole icon.
export const OpenLongLabel: Story = {
  args: {
    defaultOpen: true,
    items: [
      { label: "Copy link", onSelect: () => undefined, icon: "#" },
      {
        label: "Walk over to the quiet corner on the second floor, past the kitchen and the print room",
        onSelect: () => undefined,
        icon: "#",
      },
    ],
  },
};
export const OpenWithDelete: Story = {
  args: {
    defaultOpen: true,
    items: [
      { label: "Rename", onSelect: () => undefined, icon: "#" },
      { label: "Delete", onSelect: () => undefined, icon: "#", danger: true },
    ],
  },
};
