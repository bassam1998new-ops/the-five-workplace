/** Triangle and file-size budgets of the kit (assets/office/KIT.md). */
import { existsSync } from "node:fs";
import path from "node:path";
import { readCatalogue, type KitItem } from "./catalogue.ts";
import { measure, type Measured } from "./glb.ts";

const LIMITS = { triangles: 40_000, bytes: 1_048_576 };

export function overBudget(item: KitItem, measured: Pick<Measured, "bytes" | "triangles">): string[] {
  const triangles = Math.min(item.tri_budget ?? LIMITS.triangles, LIMITS.triangles);
  const bytes = Math.min(item.byte_budget ?? LIMITS.bytes, LIMITS.bytes);
  const problems: string[] = [];
  if (measured.triangles > triangles) {
    problems.push(`${item.key}: ${String(measured.triangles)} triangles, the budget is ${String(triangles)}`);
  }
  if (measured.bytes > bytes) {
    problems.push(`${item.key}: ${String(measured.bytes)} bytes, the budget is ${String(bytes)}`);
  }
  return problems;
}

export async function budget(
  office: string,
  folder: string,
): Promise<{ rows: string[]; problems: string[] }> {
  const { items, problems } = readCatalogue(office);
  const rows: string[] = [];
  for (const item of items) {
    const file = path.join(folder, `${item.key}.glb`);
    if (!existsSync(file)) {
      problems.push(`${item.key}: no .glb in ${folder}`);
      continue;
    }
    const measured = await measure(file);
    rows.push(`${item.key}\t${String(measured.triangles)} triangles\t${String(measured.bytes)} bytes`);
    problems.push(...overBudget(item, measured));
  }
  return { rows, problems };
}
