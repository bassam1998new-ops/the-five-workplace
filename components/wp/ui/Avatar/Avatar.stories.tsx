import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar } from "./Avatar";
import { BROKEN_PICTURE, SAMPLE_PICTURE } from "./sample-picture";

const meta = { title: "Avatar", component: Avatar, args: { name: "Maya", tint: "lilac" } } satisfies Meta<
  typeof Avatar
>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Main: Story = {};
export const Small: Story = { args: { size: "sm", tint: "sky" } };
export const Available: Story = { args: { presence: { state: "available", label: "Available" } } };
export const InCall: Story = { args: { presence: { state: "in-call", label: "In a call" } } };
export const Focusing: Story = { args: { presence: { state: "focusing", label: "Focusing" } } };
export const WithPicture: Story = { args: { picture: SAMPLE_PICTURE } };
export const BrokenPicture: Story = { args: { picture: BROKEN_PICTURE } };
