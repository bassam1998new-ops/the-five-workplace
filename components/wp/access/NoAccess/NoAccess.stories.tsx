import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NoAccess } from "./NoAccess";

const nothing = (): void => undefined;

const meta = {
  title: "No access",
  component: NoAccess,
  args: {
    reason: { why: "ended", company: "The Five Space" },
    onChoose: nothing,
    onCreate: nothing,
    onSignOut: nothing,
  },
  parameters: { frame: "page" },
} satisfies Meta<typeof NoAccess>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ended: Story = {};
export const Never: Story = {
  args: { reason: { why: "never", company: "The Five Space", ownerName: "Karim" } },
};
export const InNoCompany: Story = { args: { reason: { why: "no-company" } } };
