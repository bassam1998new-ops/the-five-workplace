import { readFile } from "node:fs/promises";
import { join } from "node:path";
import * as prettier from "prettier";
import { listRepoFiles } from "../lib/files.ts";
import { verdict, type Step } from "./context.ts";

export const format: Step = async (context) => {
  const candidates = context.files ?? (await listRepoFiles(context.root));
  const ignorePath = [join(context.root, ".prettierignore"), join(context.root, ".gitignore")];
  const checked: string[] = [];
  const problems: string[] = [];
  for (const path of candidates) {
    const absolute = join(context.root, path);
    const info = await prettier.getFileInfo(absolute, { ignorePath });
    if (info.ignored || info.inferredParser === null) continue;
    checked.push(path);
    const options = (await prettier.resolveConfig(absolute)) ?? {};
    const formatted = await prettier.check(await readFile(absolute, "utf8"), {
      ...options,
      filepath: absolute,
    });
    if (!formatted) problems.push(`${path}: not formatted; run pnpm format`);
  }
  return verdict(problems, checked, "unformatted files");
};
