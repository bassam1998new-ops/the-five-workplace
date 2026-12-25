// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { DataTable } from "../../../../components/wp/ui";
import * as stories from "../../../../components/wp/ui/DataTable/DataTable.stories";

afterEach(cleanup);

const { Main } = composeStories(stories, preview);

it("is a real table named by its label, with column and row headers", () => {
  render(<Main />);

  expect(screen.getByRole("table", { name: "People" })).toBeDefined();
  expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
    "Person",
    "Department",
    "Tasks",
  ]);
  expect(screen.getByRole("rowheader", { name: "Lina" })).toBeDefined();
  expect(screen.getByRole("cell", { name: "Operations" })).toBeDefined();
});

it("puts each cell under its column whatever order the data comes in", () => {
  render(
    <DataTable
      label="People"
      columns={[
        { key: "name", header: "Person" },
        { key: "tasks", header: "Tasks", numeric: true },
      ]}
      rows={[{ id: "1", cells: { tasks: 7, name: "Maya" } }]}
    />,
  );
  const row = screen.getAllByRole("row")[1];

  expect([...(row?.children ?? [])].map((cell) => cell.textContent)).toEqual(["Maya", "7"]);
});
