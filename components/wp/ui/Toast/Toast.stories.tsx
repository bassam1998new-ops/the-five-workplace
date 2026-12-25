import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactElement } from "react";
import { Button } from "../Button";
import { toast, type ToastMessage } from "./store";
import { Toaster } from "./Toaster";

function Demo(message: ToastMessage): ReactElement {
  return (
    <>
      <Button
        onClick={() => {
          toast(message);
        }}
      >
        Show toast
      </Button>
      <Toaster label="Notifications" undoLabel="Undo" />
    </>
  );
}

const meta = {
  title: "Toast",
  component: Demo,
  args: { text: "Link copied" },
} satisfies Meta<typeof Demo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const WithUndo: Story = { args: { text: "Room removed", undo: () => undefined } };
export const LongText: Story = {
  args: { text: "The meeting notes were moved to the archive of the design team", ms: 20_000 },
};
