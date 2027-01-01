import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Sheet } from "./Sheet";
import { askByEscape, LONG_CONTENT, scrollToEnd, UNSAVED_NOTE } from "../Dialog/story-content";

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
export const LongContent: Story = { args: LONG_CONTENT };
export const LongContentAtEnd: Story = { ...LongContent, play: scrollToEnd };
export const UnsavedText: Story = { args: { ...UNSAVED_NOTE } };
export const AsksBeforeClosing: Story = { ...UnsavedText, play: askByEscape };

// Arabic sample text, not reviewed by the owner; only the pictures need it.
// The long title and the file name show wrapping and two writing directions in one line.
export const ArabicText: Story = {
  tags: ["arabic-only"],
  globals: { locale: "ar" },
  args: {
    defaultOpen: true,
    title: "مراجعة تصميم الصفحة الرئيسية قبل الاجتماع الأسبوعي مع الفريق",
    closeLabel: "إلغاء",
    trigger: <Button>حفظ</Button>,
    footer: <Button>حفظ</Button>,
    children: (
      <>
        <p>مراجعة تصميم الصفحة الرئيسية قبل الاجتماع الأسبوعي مع الفريق</p>
        <p>ملف Homepage v2.pdf جاهز</p>
        <p>غدًا، 2:00 م</p>
      </>
    ),
  },
};
