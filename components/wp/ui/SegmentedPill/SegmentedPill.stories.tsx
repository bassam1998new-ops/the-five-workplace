import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ReactElement } from "react";
import { SegmentedPill, type SegmentedPillProps } from "./SegmentedPill";

function Picking(props: SegmentedPillProps): ReactElement {
  const [chosen, setChosen] = useState(props.value);
  return <SegmentedPill {...props} value={chosen} onValueChange={setChosen} />;
}

const meta = {
  title: "SegmentedPill",
  component: SegmentedPill,
  render: (args) => <Picking {...args} />,
  args: {
    label: "Show",
    value: "people",
    onValueChange: () => undefined,
    options: [
      { value: "people", label: "People · 7" },
      { value: "rooms", label: "Rooms · 8" },
    ],
  },
} satisfies Meta<typeof SegmentedPill>;

export default meta;

type Story = StoryObj<typeof meta>;

export const First: Story = {};
export const Second: Story = { args: { value: "rooms" } };
export const Disabled: Story = { args: { disabled: true } };
export const Focused: Story = {
  play: ({ canvasElement }) => {
    canvasElement.querySelector("button")?.focus();
  },
};
export const InPopup: Story = { parameters: { look: "popup" } };
