import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Panel } from "./Panel";

const meta = {
  title: "Panel",
  component: Panel,
  args: { children: "Open workspace · 2 of 8" },
  parameters: { frame: "paper" },
} satisfies Meta<typeof Panel>;

export default meta;

export const Main: StoryObj<typeof meta> = {};
