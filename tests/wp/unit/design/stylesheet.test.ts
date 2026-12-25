import tailwind from "@tailwindcss/postcss";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import postcss from "postcss";
import { expect, it } from "vitest";

const root = join(import.meta.dirname, "../../../..");

// No Workplace page exists yet, so `next build` does not compile this stylesheet.
it("compiles the Workplace stylesheet with both themes", async () => {
  const from = join(root, "app/wp/wp.css");
  const { css } = await postcss([tailwind({ base: root })]).process(readFileSync(from, "utf8"), { from });

  expect(css).toContain(".wp.t-night");
  expect(css).toContain("--wp-color-page");
  expect(css).toContain('url("/wp/fonts/poppins-latin-400-normal.woff2")');
}, 30_000);
