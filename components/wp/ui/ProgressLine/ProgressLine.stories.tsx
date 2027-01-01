import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ProgressLine } from "./ProgressLine";

const meta = {
  title: "ProgressLine",
  component: ProgressLine,
  args: { label: "Upload", percent: 62, className: "w-45" },
} satisfies Meta<typeof ProgressLine>;

export default meta;

export const Part: StoryObj<typeof meta> = {};
