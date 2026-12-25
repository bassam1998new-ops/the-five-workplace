import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "../Input";
import { Select } from "../Select";
import { Textarea } from "../Textarea";
import { Field } from "./Field";

const meta = {
  title: "Field",
  component: Field,
  args: { label: "Room name", children: (control) => <Input {...control} /> },
} satisfies Meta<typeof Field>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const Optional: Story = { args: { optional: "(optional)" } };
export const Invalid: Story = { args: { error: "Give the room a name." } };
export const LongText: Story = {
  args: { label: "Note", optional: "(optional)", children: (control) => <Textarea {...control} /> },
};
export const InvalidLongText: Story = {
  args: { ...LongText.args, error: "Keep the note under 200 letters." },
};
export const PickOne: Story = {
  args: {
    label: "Room",
    children: (control) => (
      <Select
        {...control}
        placeholder="Choose a room"
        options={[
          { value: "meeting", label: "Meeting room" },
          { value: "lounge", label: "Lounge" },
        ]}
      />
    ),
  },
};
export const InvalidPickOne: Story = { args: { ...PickOne.args, error: "Choose a room." } };
