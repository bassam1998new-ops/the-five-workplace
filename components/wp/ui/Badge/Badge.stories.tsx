import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge } from "./Badge";

const meta = { title: "Badge", component: Badge, args: { children: "7" } } satisfies Meta<typeof Badge>;

export default meta;

export const Main: StoryObj<typeof meta> = {};
export const Alert: StoryObj<typeof meta> = { args: { tone: "alert", children: "2" } };
