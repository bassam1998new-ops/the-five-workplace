import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Sheet } from "./Sheet";
import { askByEscape, LONG_NOTES, scrollToEnd, UNSAVED_NOTE } from "../Dialog/story-content";

const meta = {
  title: "Sheet",
  component: Sheet,
  args: {
    title: "Room details",
    closeLabel: "Close",
    trigger: <Button>Open</Button>,
    children: "Who is in the room, and what it is for.",
  },
} satisfies Meta<typeof Sheet>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
export const LongContent: Story = {
  args: {
    defaultOpen: true,
    footer: <Button>Done</Button>,
    children: LONG_NOTES,
  },
};
export const LongContentAtEnd: Story = { ...LongContent, play: scrollToEnd };
export const UnsavedText: Story = { args: { ...UNSAVED_NOTE } };
export const AsksBeforeClosing: Story = { ...UnsavedText, play: askByEscape };
