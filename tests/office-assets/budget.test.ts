import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { budget, overBudget } from "../../scripts/wp/office-kit/budget.ts";
import { main } from "../../scripts/wp/office-kit/cli.ts";
import { catalogue, goodKit, ITEM, KEY } from "./fixture.ts";

const item = { key: KEY, group: "floor", footprint: [2, 2] } as const;

afterEach(() => {
  process.exitCode = 0;
});

it.each([
  [item, { triangles: 40_001, bytes: 1 }, `${KEY}: 40001 triangles, the budget is 40000`],
  [item, { triangles: 1, bytes: 1_048_577 }, `${KEY}: 1048577 bytes, the budget is 1048576`],
  [{ ...item, tri_budget: 10 }, { triangles: 11, bytes: 1 }, `${KEY}: 11 triangles, the budget is 10`],
])("fails %o with %o", (entry, measured, message) => {
  expect(overBudget(entry, measured)).toEqual([message]);
});

it("measures the files of the catalogue's items", async () => {
  const office = await goodKit({ triangles: 12 });
  catalogue(office, [{ ...ITEM, tri_budget: 10 }]);
  const { rows, problems } = await budget(office, path.join(office, "src/export"));

  expect(rows.join()).toContain("12 triangles");
  expect(problems).toEqual([`${KEY}: 12 triangles, the budget is 10`]);
});

it("fails an item with no file to measure", async () => {
  const office = await goodKit();

  expect((await budget(office, office)).problems).toEqual([`${KEY}: no .glb in ${office}`]);
});

it("ends with an error code when a check fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const office = await goodKit();
  await main(["budget", office], office);

  expect(process.exitCode).toBe(1);
});

it("ends cleanly on a good kit", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
  const office = await goodKit();
  await main(["budget", `${office}/src/export`], office);

  expect(log).toHaveBeenCalledWith("Kit budgets passed: 1 items.");
});
