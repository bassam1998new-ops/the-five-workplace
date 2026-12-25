/** Holds the catalogue, the item scripts, the built files and the export lock together. */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { readCatalogue, type KitItem } from "./catalogue.ts";
import { measure, type Measured } from "./glb.ts";

const BLENDER = "5.2.1";
const CELL_M = 0.5;
const TOLERANCE_M = 0.02;
const NAME = /^kit_[a-z]+_[a-z0-9_]+_v\d+$/u;

/** Where each item keeps its files, and how messages name them. */
const PARTS = [
  { folder: "tools/blender/items", extension: ".py", label: "item script" },
  { folder: "src/kit", extension: ".blend", label: ".blend" },
  { folder: "src/export", extension: ".glb", label: "raw .glb" },
] as const;

type LockEntry = Partial<Record<"blender" | "script_sha256" | "common_sha256" | "glb_sha256", string>>;

const sha256 = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");

function filesOf(office: string, folder: string, extension: string): string[] {
  const full = path.join(office, folder);
  if (!existsSync(full)) return [];
  const names = readdirSync(full).filter((name) => name.endsWith(extension));
  return names.map((name) => name.slice(0, -extension.length));
}

function readLock(office: string): Map<string, LockEntry> {
  const file = path.join(office, "src/export/export-lock.json");
  if (!existsSync(file)) return new Map();
  return new Map(Object.entries(JSON.parse(readFileSync(file, "utf8")) as Record<string, LockEntry>));
}

function names(items: readonly KitItem[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { key, group } of items) {
    if (seen.has(key)) problems.push(`${key}: twice in the catalogue`);
    seen.add(key);
    if (key.split("_")[1] !== group) problems.push(`${key}: the name does not say the group, ${group}`);
  }
  return problems;
}

function orphans(office: string, keys: ReadonlySet<string>, lock: ReadonlyMap<string, LockEntry>): string[] {
  const problems: string[] = [];
  for (const { folder, extension } of PARTS) {
    for (const name of filesOf(office, folder, extension)) {
      if (!NAME.test(name)) problems.push(`${name}${extension}: not a kit name (kit_<group>_<name>_v<n>)`);
      else if (!keys.has(name)) problems.push(`${name}${extension}: not in the catalogue`);
    }
  }
  for (const key of lock.keys()) {
    if (!keys.has(key)) problems.push(`${key}: in the export lock, not in the catalogue`);
  }
  return problems;
}

function lockProblems(office: string, key: string, entry: LockEntry | undefined): string[] {
  if (entry === undefined) return [`${key}: no entry in the export lock`];
  const problems = entry.blender === BLENDER ? [] : [`${key}: not exported with Blender ${BLENDER}`];
  const hashed = [
    ["script_sha256", `tools/blender/items/${key}.py`],
    ["common_sha256", "tools/blender/kit_common.py"],
    ["glb_sha256", `src/export/${key}.glb`],
  ] as const;
  for (const [field, relative] of hashed) {
    const file = path.join(office, relative);
    if (existsSync(file) && entry[field] !== sha256(file)) {
      problems.push(`${key}: ${relative} changed since the export (${field})`);
    }
  }
  return problems;
}

function shape(item: KitItem, { min, max, animations }: Measured): string[] {
  const problems: string[] = [];
  const axes = [
    ["x", 0, item.footprint[0]],
    ["z", 2, item.footprint[1]],
  ] as const;
  for (const [axis, at, cells] of axes) {
    const half = (cells * CELL_M) / 2 + TOLERANCE_M;
    if ((min[at] ?? 0) < -half || (max[at] ?? 0) > half) {
      problems.push(`${item.key}: reaches outside its footprint along ${axis}`);
    }
  }
  if (Math.abs(min[1] ?? 0) > TOLERANCE_M) problems.push(`${item.key}: does not start at floor height 0`);
  for (const name of item.animations ?? []) {
    if (!animations.includes(name)) problems.push(`${item.key}: no animation "${name}"`);
  }
  return problems;
}

async function itemProblems(office: string, item: KitItem, entry: LockEntry | undefined): Promise<string[]> {
  const missing = PARTS.filter(
    ({ folder, extension }) => !existsSync(path.join(office, folder, `${item.key}${extension}`)),
  ).map(({ label }) => `${item.key}: no ${label}`);
  const glb = path.join(office, "src/export", `${item.key}.glb`);
  const shaped = existsSync(glb) ? shape(item, await measure(glb)) : [];
  return [...missing, ...lockProblems(office, item.key, entry), ...shaped];
}

export async function lint(office: string): Promise<{ items: number; problems: string[] }> {
  const { items, problems } = readCatalogue(office);
  if (problems.length > 0) return { items: 0, problems };
  const lock = readLock(office);
  const keys = new Set(items.map((item) => item.key));
  problems.push(...names(items), ...orphans(office, keys, lock));
  for (const item of items) problems.push(...(await itemProblems(office, item, lock.get(item.key))));
  return { items: items.length, problems };
}
