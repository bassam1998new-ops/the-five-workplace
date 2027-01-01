import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { EVENTS_FILE, parseContract } from "./contract.ts";
import { typescript } from "./typescript.ts";

const HEADER = `Generated from ${EVENTS_FILE} by "pnpm wp:openapi:gen". Do not edit.`;

const FILES = [{ path: "lib/wp/api/generated/live-events.gen.ts", print: typescript }] as const;

/** Writes the live events of every app from the one contract file. */
export async function generateLiveEvents(root: string): Promise<void> {
  const contract = parseContract(await readFile(join(root, EVENTS_FILE), "utf8"));
  for (const { path, print } of FILES) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), print(contract, HEADER));
  }
}
