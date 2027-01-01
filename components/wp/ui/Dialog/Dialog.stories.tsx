import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Dialog } from "./Dialog";
import { askByEscape, LONG_CONTENT, scrollToEnd, UNSAVED_NOTE } from "./story-content";

const meta = {
  title: "Dialog",
  component: Dialog,
  args: {
    title: "Leave the meeting?",
    closeLabel: "Close",
    trigger: <Button>Open</Button>,
    children: "The others stay in the room.",
  },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
// Destructive confirmations are dialogs, never sheets: a sheet reads as a side view to glance past.
export const Destructive: Story = {
  args: {
    defaultOpen: true,
    title: "Delete this room?",
    children: "Its notes go with it.",
    footer: <Button variant="danger">Delete</Button>,
  },
};
export const LongContent: Story = { args: LONG_CONTENT };
export const LongContentAtEnd: Story = { ...LongContent, play: scrollToEnd };
export const UnsavedText: Story = { args: { ...UNSAVED_NOTE, title: "Add a note" } };
export const AsksBeforeClosing: Story = { ...UnsavedText, play: askByEscape };

// Arabic sample text, not reviewed by the owner; only the pictures need it.
export const ArabicText: Story = {
  tags: ["arabic-only"],
  globals: { locale: "ar" },
  args: {
    defaultOpen: true,
    title: "حذف المهمة؟",
    closeLabel: "إلغاء",
    trigger: <Button>حذف</Button>,
    children: "لا يمكن التراجع عن الحذف.",
    footer: (
      <>
        <Button>إلغاء</Button>
        <Button variant="danger">حذف</Button>
      </>
    ),
  },
};
