import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Document, NodeIO } from "@gltf-transform/core";
import { afterEach } from "vitest";

export const KEY = "kit_floor_wood_v1";

export const ITEM = {
  key: KEY,
  group: "floor",
  ui_category: "structure",
  name: { en: "Wood floor", ar: "أرضية خشبية" },
  footprint: [2, 2],
  height_m: 0.05,
  place: "floor",
  blocks: false,
  layer: "structure",
  rot_step: 90,
};

const offices: string[] = [];

afterEach(() => {
  for (const office of offices.splice(0)) rmSync(office, { recursive: true, force: true });
});

/** A flat fan of triangles `width` metres wide, lying `floor` metres above the ground. */
export async function writeGlb(file: string, { width = 1, floor = 0, triangles = 2 } = {}): Promise<void> {
  const document = new Document();
  const buffer = document.createBuffer();
  const half = width / 2;
  const corners = new Float32Array([-half, floor, -0.5, half, floor, -0.5, half, floor, 0.5]);
  const position = document.createAccessor().setType("VEC3").setArray(corners).setBuffer(buffer);
  const indices = new Uint16Array(Array.from({ length: triangles * 3 }, (_, at) => at % 3));
  const primitive = document
    .createPrimitive()
    .setAttribute("POSITION", position)
    .setIndices(document.createAccessor().setArray(indices).setBuffer(buffer));
  const node = document.createNode().setMesh(document.createMesh().addPrimitive(primitive));
  document.createScene().addChild(node);
  await new NodeIO().write(file, document);
}

export const write = (office: string, file: string, content: string): void => {
  mkdirSync(path.dirname(path.join(office, file)), { recursive: true });
  writeFileSync(path.join(office, file), content);
};

const sha256 = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");

export const catalogue = (office: string, items: readonly object[]): void => {
  write(office, "kit/catalogue.json", JSON.stringify({ version: 1, items }));
};

/** An office folder with one item that passes every rule. */
export async function goodKit(glb: Parameters<typeof writeGlb>[1] = {}): Promise<string> {
  const office = mkdtempSync(path.join(tmpdir(), "kit-"));
  offices.push(office);
  catalogue(office, [ITEM]);
  write(office, `tools/blender/items/${KEY}.py`, "item");
  write(office, "tools/blender/kit_common.py", "common");
  write(office, `src/kit/${KEY}.blend`, "blend");
  mkdirSync(path.join(office, "src/export"), { recursive: true });
  await writeGlb(path.join(office, `src/export/${KEY}.glb`), glb);
  const entry = {
    blender: "5.2.1",
    script_sha256: sha256(path.join(office, `tools/blender/items/${KEY}.py`)),
    common_sha256: sha256(path.join(office, "tools/blender/kit_common.py")),
    glb_sha256: sha256(path.join(office, `src/export/${KEY}.glb`)),
  };
  write(office, "src/export/export-lock.json", JSON.stringify({ [KEY]: entry }));
  return office;
}
