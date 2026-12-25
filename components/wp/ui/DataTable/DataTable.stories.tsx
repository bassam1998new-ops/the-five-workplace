import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DataTable } from "./DataTable";

const meta = {
  title: "DataTable",
  component: DataTable,
  args: {
    label: "People",
    columns: [
      { key: "person", header: "Person" },
      { key: "team", header: "Department" },
      { key: "tasks", header: "Tasks", numeric: true },
    ],
    rows: [
      { id: "lina", cells: { person: "Lina", team: "Design", tasks: 12 } },
      { id: "omar", cells: { person: "Omar", team: "Operations", tasks: 4 } },
    ],
  },
} satisfies Meta<typeof DataTable>;

export default meta;

export const Main: StoryObj<typeof meta> = {};
