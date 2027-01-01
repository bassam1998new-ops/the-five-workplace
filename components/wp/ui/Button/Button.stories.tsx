import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { STATES } from "./story-states";
import { Button } from "./Button";

const meta = {
  title: "Button",
  component: Button,
  args: { variant: "main", children: "Join room" },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Main: Story = { tags: ["picture-hover", "picture-pressed"] };
export const Secondary: Story = { args: { variant: "secondary", children: "Copy link" } };
export const Quiet: Story = { args: { variant: "quiet", children: "Invite" } };
export const QuietInPopup: Story = { ...Quiet, parameters: { look: "popup" } };
export const Danger: Story = { args: { variant: "danger", children: "Leave" } };
export const Small: Story = { args: { size: "sm" } };
export const Shine: Story = { args: { shine: true, children: "Walk over" } };
export const Disabled: Story = STATES.disabled;
export const Loading: Story = STATES.loading;
export const Focused: Story = STATES.focused;

// Arabic sample text, not reviewed by the owner; only the pictures need it.
export const ArabicText: Story = {
  tags: ["arabic-only"],
  globals: { locale: "ar" },
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button variant="main">حفظ</Button>
      <Button>إلغاء</Button>
      <Button variant="quiet">إضافة مهمة</Button>
      <Button loading>جارٍ الحفظ…</Button>
    </div>
  ),
};
