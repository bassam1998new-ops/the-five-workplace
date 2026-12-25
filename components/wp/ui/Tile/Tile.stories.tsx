import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Tile } from "./Tile";

const meta = { title: "Tile", component: Tile, args: { children: "6 seats" } } satisfies Meta<typeof Tile>;

export default meta;

export const Main: StoryObj<typeof meta> = {};
