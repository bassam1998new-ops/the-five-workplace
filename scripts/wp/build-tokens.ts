import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { generate } from "./tokens/build.ts";

const root = join(import.meta.dirname, "..", "..");

for (const file of await generate(root)) {
  await mkdir(dirname(join(root, file.path)), { recursive: true });
  await writeFile(join(root, file.path), file.content);
}
