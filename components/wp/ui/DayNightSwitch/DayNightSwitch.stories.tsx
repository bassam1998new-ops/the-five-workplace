import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { STATES } from "../Button/story-states";
import { DayNightSwitch } from "./DayNightSwitch";

/** It shows the theme of the surrounding ThemeRoot, so the toolbar picks its two states. */
const meta = {
  title: "DayNightSwitch",
  component: DayNightSwitch,
  args: { label: "Night mode" },
  parameters: { frame: "paper" },
} satisfies Meta<typeof DayNightSwitch>;

export default meta;

export const Following: StoryObj<typeof meta> = {};
export const Focused: StoryObj<typeof meta> = STATES.focused;
