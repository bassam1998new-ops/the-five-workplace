import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LiveChip } from "./LiveChip";

const meta = { title: "LiveChip", component: LiveChip, args: { children: "Live" } } satisfies Meta<
  typeof LiveChip
>;

export default meta;

export const Live: StoryObj<typeof meta> = {};
