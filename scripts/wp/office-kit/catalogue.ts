/** The kit catalogue and its schema (assets/office/KIT.md). */
import { readFileSync } from "node:fs";
import path from "node:path";
import { Ajv2020 } from "ajv/dist/2020.js";

export interface KitItem {
  readonly key: string;
  readonly group: string;
  readonly footprint: readonly [number, number];
  readonly animations?: readonly string[];
  readonly tri_budget?: number;
  readonly byte_budget?: number;
}

export const OFFICE = path.resolve(import.meta.dirname, "../../../assets/office");

const readJson = (file: string): unknown => JSON.parse(readFileSync(file, "utf8"));

export function readCatalogue(office: string): { items: KitItem[]; problems: string[] } {
  const validate = new Ajv2020({ allErrors: true }).compile(
    readJson(path.join(OFFICE, "kit/catalogue.schema.json")) as object,
  );
  const catalogue = readJson(path.join(office, "kit/catalogue.json"));
  if (!validate(catalogue)) {
    const errors = validate.errors ?? [];
    const problems = errors.map((e) => `catalogue.json: ${e.instancePath} ${String(e.message)}`);
    return { items: [], problems };
  }
  return { items: (catalogue as { items: KitItem[] }).items, problems: [] };
}
