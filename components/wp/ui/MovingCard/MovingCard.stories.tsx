import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactElement } from "react";
import { Panel, type PanelProps } from "../Panel";
import { CardSpace, MovingCard } from "./MovingCard";

const meta = {
  title: "MovingCard",
  component: MovingCard,
  args: {
    children: (
      <>
        <b className="block font-semibold text-head">Homepage copy</b>
        <small className="mt-3 block text-label text-quiet">Friday</small>
      </>
    ),
  },
  parameters: { frame: "paper" },
} satisfies Meta<typeof MovingCard>;

export default meta;

type Story = StoryObj<typeof meta>;

function List({ title, children, ...props }: PanelProps & { readonly title: string }): ReactElement {
  return (
    <Panel {...props} className="w-64">
      <h3 className="mb-3 font-head text-title-m text-head">{title}</h3>
      {children}
    </Panel>
  );
}

export const AtRest: Story = {
  render: (args) => (
    <List title="To do">
      <MovingCard {...args} />
    </List>
  ),
};

export const Lifted: Story = {
  render: (args) => (
    <List title="Lifted">
      <MovingCard {...args} lifted />
    </List>
  ),
};

export const CanDropHere: Story = {
  render: () => (
    <List title="Can drop here" drop="can">
      <CardSpace className="h-[74px]" />
    </List>
  ),
};

export const CannotDropHere: Story = {
  render: () => (
    <List title="Cannot drop here" drop="cannot">
      <div className="h-[74px]" />
    </List>
  ),
};

export const HeldWithTheKeyboard: Story = {
  render: (args) => (
    <List title="Doing" drop="here">
      <MovingCard
        {...args}
        lifted
        // The look of the keyboard focus, which a picture cannot hold on a card at rest.
        className="outline-2 outline-offset-2 outline-signal-focus"
      />
    </List>
  ),
};
