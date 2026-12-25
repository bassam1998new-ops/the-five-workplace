import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Skeleton } from "./Skeleton";

// The lines have no width of their own, so the story gives them one.
const meta = {
  title: "Skeleton",
  component: Skeleton,
  args: { label: "Loading rooms", className: "w-60" },
} satisfies Meta<typeof Skeleton>;

export default meta;

export const Lines: StoryObj<typeof meta> = {};
export const Block: StoryObj<typeof meta> = { args: { lines: 1 } };
