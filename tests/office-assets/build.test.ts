import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { build } from "../../scripts/wp/office-kit/build.ts";
import { budget } from "../../scripts/wp/office-kit/budget.ts";
import { catalogue, goodKit, ITEM, KEY, write } from "./fixture.ts";

it("writes a Meshopt model that can be read back and budgeted", async () => {
  const office = await goodKit();
  const folder = path.join(office, "build/kit");
  const result = await build(office);
  expect(result.problems).toEqual([]);
  expect(result.rows.join()).toContain("0 errors");
  const bytes = readFileSync(path.join(folder, KEY + ".glb"));
  expect(bytes.includes("EXT_meshopt_compression")).toBe(true);
  expect((await budget(office, folder)).rows).toEqual([
    KEY + "\t2 triangles\t" + String(bytes.length) + " bytes",
  ]);
});

it("enforces the per-item budget on compressed bytes", async () => {
  const office = await goodKit();
  catalogue(office, [{ ...ITEM, byte_budget: 1 }]);
  const result = await build(office);
  expect(result.problems.join()).toContain("bytes, the budget is 1");
});

it("rejects a corrupt source with its catalogue key", async () => {
  const office = await goodKit();
  write(office, "src/export/" + KEY + ".glb", "broken");
  expect((await build(office)).problems.join()).toContain(KEY);
});

it("rejects an empty catalogue", async () => {
  const office = await goodKit();
  catalogue(office, []);
  expect((await build(office)).problems).toContain("The kit catalogue is empty.");
});
