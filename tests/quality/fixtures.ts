import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");

/** Reads a self-test sample, so unit tests share the samples instead of copying bad code. */
export function sample(path: string): string {
  return readFileSync(join(ROOT, "tooling", "quality-fixtures", path), "utf8");
}

export const REPO_ROOT = ROOT;

/** Writes a file of a throwaway project, with its folders. */
export async function writeIn(root: string, path: string, text: string): Promise<void> {
  await mkdir(dirname(join(root, path)), { recursive: true });
  await writeFile(join(root, path), text);
}
