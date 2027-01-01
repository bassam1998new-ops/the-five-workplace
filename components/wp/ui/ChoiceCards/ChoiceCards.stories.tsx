import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ReactElement } from "react";
import { ChoiceCards, type ChoiceCardsProps } from "./ChoiceCards";

function Picking(props: ChoiceCardsProps): ReactElement {
  const [chosen, setChosen] = useState(props.value);
  return <ChoiceCards {...props} value={chosen} onValueChange={setChosen} />;
}

const meta = {
  title: "ChoiceCards",
  component: ChoiceCards,
  render: (args) => <Picking {...args} />,
  args: {
    label: "Who can come in",
    value: "all",
    onValueChange: () => undefined,
    className: "w-100",
    choices: [
      { value: "all", title: "Everyone", detail: "The whole company", icon: "#" },
      { value: "team", title: "One team", detail: "You choose which", icon: "#", tint: "butter" },
    ],
  },
  parameters: { look: "popup" },
} satisfies Meta<typeof ChoiceCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Chosen: Story = {};
export const NothingChosen: Story = { args: { value: null } };
export const Focused: Story = {
  play: ({ canvasElement }) => {
    canvasElement.querySelector("button")?.focus();
  },
};
