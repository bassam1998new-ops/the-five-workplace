import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactElement } from "react";
import { screen, userEvent } from "storybook/test";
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
  // Long enough that the toast is still there when its picture is taken.
  args: { text: "Link copied", ms: 600_000 },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Show toast" }));
  },
} satisfies Meta<typeof Demo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const WithUndo: Story = { args: { text: "Room removed", undo: () => undefined } };
export const LongText: Story = {
  args: { text: "The meeting notes were moved to the archive of the design team" },
};
