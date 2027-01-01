import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fireEvent, screen } from "storybook/test";
import { NewCompany } from "./NewCompany";

const nothing = (): void => undefined;

async function typeName(): Promise<void> {
  await fireEvent.change(await screen.findByRole("textbox"), { target: { value: "Karim Consulting" } });
}

const meta = {
  title: "New company",
  component: NewCompany,
  args: {
    open: true,
    companies: ["The Five Space"],
    onCreate: nothing,
    onClose: nothing,
  },
  play: typeName,
} satisfies Meta<typeof NewCompany>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ask: Story = { args: { onGoTo: nothing } };
export const NameIsEmpty: Story = {
  args: { onGoTo: nothing },
  play: async () => {
    await fireEvent.submit((await screen.findByRole("textbox")).closest("form") ?? document.body);
  },
};
export const SettingUp: Story = { args: { creating: "busy" } };
export const Failed: Story = { args: { creating: "failed", onGoTo: nothing } };
export const ManyCompanies: Story = {
  args: { companies: ["The Five Space", "Blue Harbor", "Cedar Studio"] },
};
export const Freelancer: Story = {
  args: { onGoTo: nothing },
  play: async () => {
    await typeName();
    const [, freelancer] = await screen.findAllByRole("radio");
    if (freelancer) await fireEvent.click(freelancer);
  },
};
