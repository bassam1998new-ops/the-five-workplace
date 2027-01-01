import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Chip } from "./Chip";

const meta = { title: "Chip", component: Chip, args: { children: "6 seats" } } satisfies Meta<typeof Chip>;

export default meta;

export const Soft: StoryObj<typeof meta> = {};
export const Ink: StoryObj<typeof meta> = { args: { tone: "ink" } };
export const States: StoryObj<typeof meta> = {
  render: () => (
    <div className="flex gap-2">
      <Chip tone="good">Active</Chip>
      <Chip tone="waiting">Waiting</Chip>
      <Chip tone="bad">Late</Chip>
    </div>
  ),
};

// Arabic sample text, not reviewed by the owner; only the pictures need it.
export const ArabicText: StoryObj<typeof meta> = {
  tags: ["arabic-only"],
  globals: { locale: "ar" },
  render: () => (
    <div className="flex gap-2">
      <Chip>قيد التنفيذ</Chip>
      <Chip tone="ink">متأخرة</Chip>
      <Chip>مكتملة</Chip>
    </div>
  ),
};
