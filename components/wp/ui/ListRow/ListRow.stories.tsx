import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Building2 } from "lucide-react";
import { STATES } from "../Button/story-states";
import { ListRow } from "./ListRow";

const meta = {
  title: "ListRow",
  component: ListRow,
  args: { icon: <Building2 />, title: "Open workspace", detail: "2 of 8" },
} satisfies Meta<typeof ListRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const Selected: Story = { args: { selected: true } };
export const TitleOnly: Story = {
  render: ({ icon, title }) => <ListRow icon={icon} title={title} />,
};
export const Disabled: Story = STATES.disabled;
export const Focused: Story = STATES.focused;
export const SelectedFocused: Story = { ...STATES.focused, args: { selected: true } };

// Arabic sample text, not reviewed by the owner; only the pictures need it.
export const ArabicText: Story = {
  tags: ["arabic-only"],
  globals: { locale: "ar" },
  args: { title: "مراجعة التصميم", detail: "غدًا، 2:00 م" },
};
