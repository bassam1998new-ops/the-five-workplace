import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { wpTokens } from "../../../../lib/wp/design/generated/tokens";
import { FONT_DIR, fontFiles } from "../../../../scripts/wp/fonts/build";

const root = join(import.meta.dirname, "../../../..");

it("has committed exactly what pnpm wp:fonts writes", async () => {
  const files = await fontFiles();
  const served = files.filter((file) => file.path.startsWith(FONT_DIR));

  expect(readdirSync(join(root, FONT_DIR)).sort()).toStrictEqual(
    served.map((file) => file.path.slice(FONT_DIR.length + 1)).sort(),
  );
  const stale = files.filter((file) => !readFileSync(join(root, file.path)).equals(file.content));
  expect(stale.map((file) => file.path)).toStrictEqual([]);
});

it("serves every face the font tokens name", () => {
  const css = readFileSync(join(root, "lib/wp/design/fonts/wp-fonts.css"), "utf8");
  const named = [...wpTokens.font.head, ...wpTokens.font.ui].filter((family) => family !== "sans-serif");

  expect(named.filter((family) => !css.includes(`font-family: "${family}";`))).toStrictEqual([]);
});
