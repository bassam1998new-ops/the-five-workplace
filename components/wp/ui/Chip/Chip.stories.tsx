import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Chip } from "./Chip";

const meta = { title: "Chip", component: Chip, args: { children: "6 seats" } } satisfies Meta<typeof Chip>;

export default meta;

export const Soft: StoryObj<typeof meta> = {};
export const Ink: StoryObj<typeof meta> = { args: { tone: "ink" } };
