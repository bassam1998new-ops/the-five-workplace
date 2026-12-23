import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { listRepoFiles } from "../lib/files.ts";
import { isFixture } from "../lib/paths.ts";
import type { StepContext } from "./context.ts";

const NEVER_SCANNED = ["docs/", "prototype/", "node_modules/"];

/** The files a text scan looks at: the hook's files, or every repo file; fixtures only in the self-test. */
export async function filesToScan(
  context: StepContext,
  wanted: (path: string) => boolean,
): Promise<string[]> {
  const candidates = context.files ?? (await listRepoFiles(context.root));
  return candidates.filter(
    (path) =>
      wanted(path) &&
      !NEVER_SCANNED.some((prefix) => path.startsWith(prefix)) &&
      (context.withFixtures || !isFixture(path)),
  );
}

export async function readAll(root: string, paths: readonly string[]): Promise<[string, string][]> {
  return Promise.all(
    paths.map(async (path): Promise<[string, string]> => [path, await readFile(join(root, path), "utf8")]),
  );
}
