import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FaceStack } from "../FaceStack";
import { PaperBar } from "./PaperBar";

const meta = {
  title: "PaperBar",
  component: PaperBar,
  args: { children: "2 here now" },
  parameters: { frame: "paper" },
} satisfies Meta<typeof PaperBar>;

export default meta;

export const Main: StoryObj<typeof meta> = {};
export const WithFaces: StoryObj<typeof meta> = {
  args: {
    children: (
      <FaceStack
        label="In the meeting room"
        faces={[
          { id: "maya", name: "Maya", tint: "lilac", presence: { state: "available", label: "Available" } },
          { id: "omar", name: "Omar", tint: "sky" },
        ]}
        more={{ count: 4, label: "4 more people" }}
      />
    ),
  },
};
