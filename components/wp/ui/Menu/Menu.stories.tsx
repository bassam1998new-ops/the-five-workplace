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
