import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");

/** Reads a self-test sample, so unit tests share the samples instead of copying bad code. */
export function sample(path: string): string {
  return readFileSync(join(ROOT, "tooling", "quality-fixtures", path), "utf8");
}

export const REPO_ROOT = ROOT;
