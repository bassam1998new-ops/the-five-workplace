// Usage: node scripts/wp/product-map.ts [--check]
// Writes the product map in docs/product/ from features.json. It fails when a frozen screen belongs to
// no feature or to two, or when a feature names a screen or story that does not exist. With --check it
// writes nothing and also fails when a page is not up to date.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { say, shout } from "../quality/lib/output.ts";
import { frozenScreens, frozenStories, readJson } from "./lib/frozen-design.ts";
import { mapProblems, type ProductMap } from "./lib/product-map.ts";
import { productPages } from "./lib/product-pages.ts";

const FOLDER = join(import.meta.dirname, "../../docs/product");
const map = readJson("docs/product/features.json") as ProductMap;
const screens = frozenScreens();
const stories = frozenStories();
const problems = mapProblems(map, screens, stories);

if (problems.length === 0) {
  for (const [name, text] of productPages(map, screens, stories)) {
    const file = join(FOLDER, name);
    if (!process.argv.includes("--check")) writeFileSync(file, text);
    else if (!existsSync(file) || readFileSync(file, "utf8") !== text) {
      problems.push(`docs/product/${name} is not up to date. Run: pnpm wp:product`);
    }
  }
}
if (problems.length > 0) {
  shout(problems.join("\n"));
  process.exitCode = 1;
} else say(`${String(map.features.length)} features hold all ${String(screens.size)} frozen screens.`);
