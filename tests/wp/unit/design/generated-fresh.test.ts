import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { expect, it } from "vitest";
import { generate } from "../../../../scripts/wp/tokens/build";

const root = join(import.meta.dirname, "../../../..");

it("has committed exactly what pnpm wp:tokens writes", async () => {
  const files = await generate(root);
  const committed = readdirSync(join(root, "lib/wp/design/generated"));

  expect(committed.sort()).toStrictEqual(files.map((file) => basename(file.path)).sort());
  expect(files.map((file) => readFileSync(join(root, file.path), "utf8"))).toStrictEqual(
    files.map((file) => file.content),
  );
});
