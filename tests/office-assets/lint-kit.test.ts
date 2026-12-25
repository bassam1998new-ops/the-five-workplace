import { rmSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { lint } from "../../scripts/wp/office-kit/lint.ts";
import { catalogue, goodKit, ITEM, KEY, write } from "./fixture.ts";

it("passes a complete kit", async () => {
  expect(await lint(await goodKit())).toEqual({ items: 1, problems: [] });
});

it.each([
  ["a file with a wrong name", "src/export/Floor.glb", "Floor.glb: not a kit name (kit_<group>_<name>_v<n>)"],
  ["an orphan .glb", "src/export/kit_floor_old_v1.glb", "kit_floor_old_v1.glb: not in the catalogue"],
])("fails %s", async (_, file, message) => {
  const office = await goodKit();
  write(office, file, "");

  expect((await lint(office)).problems).toEqual([message]);
});

it("fails an item without a lock entry", async () => {
  const office = await goodKit();
  write(office, "src/export/export-lock.json", "{}");

  expect((await lint(office)).problems).toEqual([`${KEY}: no entry in the export lock`]);
});

it("fails a script that changed after the export", async () => {
  const office = await goodKit();
  write(office, `tools/blender/items/${KEY}.py`, "changed");

  expect((await lint(office)).problems).toEqual([
    `${KEY}: tools/blender/items/${KEY}.py changed since the export (script_sha256)`,
  ]);
});

it("fails an item with a missing file", async () => {
  const office = await goodKit();
  rmSync(path.join(office, `src/kit/${KEY}.blend`));

  expect((await lint(office)).problems).toEqual([`${KEY}: no .blend`]);
});

it.each([
  [{ width: 1.1 }, `${KEY}: reaches outside its footprint along x`],
  [{ floor: 0.1 }, `${KEY}: does not start at floor height 0`],
])("fails a shape like %o", async (glb, message) => {
  expect((await lint(await goodKit(glb))).problems).toEqual([message]);
});

it.each([
  [{ animations: ["open"] }, `${KEY}: no animation "open"`],
  [{ group: "wall" }, `${KEY}: the name does not say the group, wall`],
])("fails a catalogue entry that says %o", async (change, message) => {
  const office = await goodKit();
  catalogue(office, [{ ...ITEM, ...change }]);

  expect((await lint(office)).problems).toEqual([message]);
});
