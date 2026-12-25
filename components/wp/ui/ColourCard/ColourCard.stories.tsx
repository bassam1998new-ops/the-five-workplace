import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { FaceStack } from "../FaceStack";
import { PaperBar } from "../PaperBar";
import { ColourCard } from "./ColourCard";

const meta = {
  title: "ColourCard",
  component: ColourCard,
  args: {
    room: "meeting",
    title: "Meeting room",
    children: (
      <>
        <PaperBar>2 here now</PaperBar>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="main">Join room</Button>
          <Button>Copy link</Button>
        </div>
      </>
    ),
  },
} satisfies Meta<typeof ColourCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Meeting: Story = {};
/** People with presence stand on the white bar, never straight on the room colour. */
export const Live: Story = {
  args: {
    live: "Live",
    children: (
      <PaperBar>
        <FaceStack
          label="In the meeting room"
          faces={[
            { id: "maya", name: "Maya", tint: "lilac", presence: { state: "in-call", label: "In a call" } },
            { id: "omar", name: "Omar", tint: "sky", presence: { state: "available", label: "Available" } },
          ]}
        />
        2 here now
      </PaperBar>
    ),
  },
};
export const Garden: Story = { args: { room: "garden", title: "Garden" } };
export const FrontDesk: Story = { args: { room: "front-desk", title: "Front desk" } };
