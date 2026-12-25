import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ReactElement } from "react";
import { STATES } from "../Button/story-states";
import { Tabs, type TabsProps } from "./Tabs";

function Switching(props: TabsProps): ReactElement {
  const [open, setOpen] = useState(props.value);
  return <Tabs {...props} value={open} onValueChange={setOpen} />;
}

const meta = {
  title: "Tabs",
  component: Tabs,
  render: (args) => <Switching {...args} />,
  args: {
    label: "Meeting room",
    value: "people",
    onValueChange: () => undefined,
    tabs: [
      { value: "people", label: "People · 7", content: "2 here now" },
      { value: "rooms", label: "Rooms · 8", content: "6 seats" },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;

export const FirstOpen: StoryObj<typeof meta> = {};
export const SecondOpen: StoryObj<typeof meta> = { args: { value: "rooms" } };
export const Focused: StoryObj<typeof meta> = STATES.focused;
