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
  // By night a popup must win over the theme, so its selector carries the theme's class too.
  expect(css).toContain(".wp.t-night .wp-popup");
  expect(css).toContain('url("/wp/fonts/poppins-latin-400-normal.woff2")');
  // An open list holds the focus, so the field needs the look without it.
  const marked: string[] = [];
  postcss.parse(css).walkRules(/\[data-state="open"\]/, (rule) => {
    rule.walkDecls("outline", (declaration) => void marked.push(declaration.value));
  });
  expect(marked).toContain("3px solid var(--wp-color-signal-focus)");

  // Every movement, from any part, sits behind the reduced-motion question. Only a plain fade does not ask.
  const movement: boolean[] = [];
  postcss.parse(css).walkDecls(/^(animation|transition)(-|$)|^(translate|scale)$/, (declaration) => {
    if (/^wp-fade-(in|out) /u.test(declaration.value)) return;
    let parent: postcss.Node["parent"] = declaration.parent;
    while (
      parent &&
      !(parent.type === "atrule" && "params" in parent && String(parent.params).includes("no-preference"))
    ) {
      parent = parent.parent;
    }
    movement.push(parent !== undefined);
  });
  expect(movement.length).toBeGreaterThan(0);
  expect(movement).not.toContain(false);
}, 30_000);
