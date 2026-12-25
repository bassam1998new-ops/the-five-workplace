import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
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
export const Live: Story = { args: { live: "Live" } };
export const Garden: Story = { args: { room: "garden", title: "Garden" } };
