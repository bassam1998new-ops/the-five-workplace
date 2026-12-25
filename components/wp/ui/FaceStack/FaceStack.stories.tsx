import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BROKEN_PICTURE, SAMPLE_PICTURE } from "../Avatar/sample-picture";
import { FaceStack, type Face } from "./FaceStack";

const faces: readonly Face[] = [
  { id: "maya", name: "Maya", tint: "lilac", presence: { state: "available", label: "Available" } },
  { id: "omar", name: "Omar", tint: "sky", presence: { state: "in-call", label: "In a call" } },
  { id: "lina", name: "Lina", tint: "peach", presence: { state: "focusing", label: "Focusing" } },
];

const meta = {
  title: "FaceStack",
  component: FaceStack,
  args: { label: "In the meeting room", faces },
  parameters: { pictureTarget: "ul" },
} satisfies Meta<typeof FaceStack>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Stacked: Story = { tags: ["picture-hover"] };
export const More: Story = { args: { more: { count: 4, label: "4 more people" } } };
export const Pictures: Story = {
  args: {
    faces: [
      { id: "maya", name: "Maya", tint: "lilac", picture: SAMPLE_PICTURE },
      { id: "omar", name: "Omar", tint: "sky", picture: BROKEN_PICTURE },
    ],
  },
};
export const Focused: Story = {
  play: ({ canvasElement }: { readonly canvasElement: Element }): void => {
    canvasElement.querySelector("ul")?.focus();
  },
};
