import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("takes every letter spacing of the text sizes away from Arabic", () => {
  const theme = readFileSync("lib/wp/design/generated/wp-theme.css", "utf8");
  const spaced = [...theme.matchAll(/(--wp-type-[\w-]+-letter-spacing): (?!0em)/gu)].map((match) => match[1]);
  const arabic = /\.wp:lang\(ar\),\s*\.wp :lang\(ar\) \{([^}]*)\}/u.exec(
    readFileSync("app/wp/wp.css", "utf8"),
  );

  expect(spaced).not.toEqual([]);
  for (const name of spaced) expect(arabic?.[1]).toContain(`${String(name)}: 0em;`);
});
