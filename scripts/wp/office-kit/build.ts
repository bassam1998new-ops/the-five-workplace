/** Compress catalogue models and check the geometry a client actually decodes. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { validateBytes } from "gltf-validator";
import { overBudget } from "./budget.ts";
import { readCatalogue, type KitItem } from "./catalogue.ts";
import { kitIO, measureDocument } from "./glb.ts";

interface BuildResult {
  readonly rows: string[];
  readonly problems: string[];
}

async function validate(bytes: Uint8Array, stage: string): Promise<string[]> {
  const { issues } = await validateBytes(bytes, { format: "glb" });
  const messages = issues.messages
    .filter((issue) => issue.severity <= 1)
    .map((issue) => stage + " " + issue.code + " " + issue.message);
  if (issues.numErrors > 0) throw new Error(messages.join("; "));
  return messages;
}

async function buildItem(office: string, item: KitItem, result: BuildResult): Promise<void> {
  const filename = item.key + ".glb";
  const raw = readFileSync(path.join(office, "src/export", filename));
  const warnings = await validate(raw, "source");
  const io = await kitIO();
  const source = await io.readBinary(raw);
  if (source.getRoot().listTextures().length > 0) throw new Error("The kit uses vertex colours only.");
  source.createExtension(EXTMeshoptCompression).setRequired(true);
  const packed = await io.writeBinary(source);
  const decoded = await io.readBinary(packed);
  const compression = decoded
    .getRoot()
    .listExtensionsRequired()
    .find((ext) => ext instanceof EXTMeshoptCompression);
  if (!compression) throw new Error("Missing Meshopt compression.");
  compression.dispose();
  // Khronos checks the expanded accessors because it cannot decode Meshopt buffer views.
  warnings.push(...(await validate(await io.writeBinary(decoded), "decoded")));
  const measured = measureDocument(decoded, packed.byteLength);
  const problems = overBudget(item, measured);
  result.rows.push(
    [
      item.key,
      String(measured.triangles) + " triangles",
      String(measured.bytes) + " bytes",
      "0 errors",
      String(warnings.length) + " warnings",
      ...warnings,
    ].join("\t"),
  );
  result.problems.push(...problems);
  if (problems.length === 0) writeFileSync(path.join(office, "build/kit", filename), packed);
}

export async function build(office: string): Promise<BuildResult> {
  const { items, problems } = readCatalogue(office);
  const result: BuildResult = { rows: [], problems };
  if (items.length === 0 && problems.length === 0) problems.push("The kit catalogue is empty.");
  if (problems.length > 0) return result;
  mkdirSync(path.join(office, "build/kit"), { recursive: true });
  for (const item of items) {
    try {
      await buildItem(office, item, result);
    } catch (error) {
      problems.push(item.key + ": " + (error instanceof Error ? error.message : String(error)));
    }
  }
  return result;
}
