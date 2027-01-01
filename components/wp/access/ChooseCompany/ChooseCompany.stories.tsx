import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChooseCompany } from "./ChooseCompany";
import type { Company } from "./company";

const sample = (id: string, name: string, over: Partial<Company>): Company => ({
  id,
  name,
  role: null,
  isOwner: false,
  ownerName: "Nadia",
  workplaceOn: true,
  otherProducts: [],
  ...over,
});

const SPACE = sample("space", "The Five Space", { role: "member" });
const HARBOR = sample("harbor", "Blue Harbor", { role: "admin" });
const CEDAR = sample("cedar", "Cedar Studio", { workplaceOn: false });
const BAKERY = sample("bakery", "Karim’s Bakery", {
  isOwner: true,
  workplaceOn: false,
  otherProducts: ["The Five HR"],
});
const person = {
  name: "Daniel Reyes",
  email: "daniel@mail.example",
  companies: [SPACE, HARBOR, CEDAR, BAKERY],
};
const nothing = (): void => undefined;

const meta = {
  title: "Choose company",
  component: ChooseCompany,
  args: {
    state: { kind: "choose", person },
    onOpen: nothing,
    onTurnOn: nothing,
    onCreate: nothing,
    onRetry: nothing,
    onSignOut: nothing,
  },
  parameters: { frame: "page" },
} satisfies Meta<typeof ChooseCompany>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WholeWindow: Story = { tags: ["wide"] };
export const List: Story = {};
export const TurnOnFailed: Story = { args: { state: { kind: "choose", person, turnOnFailed: true } } };
export const Loading: Story = { args: { state: { kind: "loading" } } };
export const Failed: Story = { args: { state: { kind: "failed" } } };
export const Opening: Story = { args: { state: { kind: "opening", company: HARBOR } } };
export const WorkplaceIsOff: Story = { args: { state: { kind: "closed", company: CEDAR } } };
export const NoAccess: Story = {
  args: { state: { kind: "closed", company: { ...CEDAR, workplaceOn: true } } },
};
