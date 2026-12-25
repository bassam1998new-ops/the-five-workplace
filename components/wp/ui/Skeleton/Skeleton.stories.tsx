import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Skeleton } from "./Skeleton";

const meta = { title: "Skeleton", component: Skeleton, args: { label: "Loading rooms" } } satisfies Meta<
  typeof Skeleton
>;

export default meta;

export const Lines: StoryObj<typeof meta> = {};
export const Block: StoryObj<typeof meta> = { args: { lines: 1 } };
