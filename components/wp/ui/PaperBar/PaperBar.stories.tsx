import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PaperBar } from "./PaperBar";

const meta = { title: "PaperBar", component: PaperBar, args: { children: "2 here now" } } satisfies Meta<
  typeof PaperBar
>;

export default meta;

export const Main: StoryObj<typeof meta> = {};
