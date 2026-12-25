import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

// Each package is named in full, so the unused-dependency check sees that it is used.
const require = createRequire(import.meta.url);

/** The faces of the design tokens; the weights are the ones issue #75 lists (Data, `font`). */
const FAMILIES = [
  {
    id: "inter-tight",
    manifest: require.resolve("@fontsource/inter-tight/package.json"),
    name: "Inter Tight",
    weights: [600, 700, 800],
    subsets: ["latin", "latin-ext"],
  },
  {
    id: "poppins",
    manifest: require.resolve("@fontsource/poppins/package.json"),
    name: "Poppins",
    weights: [400, 500, 600],
    subsets: ["latin", "latin-ext"],
  },
  // Latin text is drawn by the faces above, which come first in both stacks.
  {
    id: "ibm-plex-sans-arabic",
    manifest: require.resolve("@fontsource/ibm-plex-sans-arabic/package.json"),
    name: "IBM Plex Sans Arabic",
    weights: [400, 500, 600, 700],
    subsets: ["arabic"],
  },
] as const;

export const FONT_DIR = "public/wp/fonts";
const FONT_CSS = "lib/wp/design/fonts/wp-fonts.css";

const HEADER = '/* Generated from the @fontsource packages by "pnpm wp:fonts". Do not edit. */\n';

export interface FontFile {
  readonly path: string;
  readonly content: Buffer;
}

interface Face {
  readonly family: (typeof FAMILIES)[number];
  readonly weight: number;
  readonly subset: string;
}

/** The package states which characters each subset holds; the browser downloads only those it needs. */
async function unicodeRange(dir: string, file: string, weight: number): Promise<string> {
  const css = await readFile(join(dir, `${String(weight)}.css`), "utf8");
  const block = css.split("@font-face").find((part) => part.includes(`/${file})`));
  const range = /unicode-range: ([^;]+);/u.exec(block ?? "")?.[1];
  if (range === undefined) throw new Error(`No unicode-range for ${file}`);
  return range;
}

async function face({ family, weight, subset }: Face): Promise<{ file: FontFile; rule: string }> {
  const dir = dirname(family.manifest);
  const name = `${family.id}-${subset}-${String(weight)}-normal.woff2`;
  const rule = `@font-face {
  font-family: "${family.name}";
  font-style: normal;
  font-display: swap;
  font-weight: ${String(weight)};
  src: url("/wp/fonts/${name}") format("woff2");
  unicode-range: ${await unicodeRange(dir, name, weight)};
}
`;
  return { file: { path: `${FONT_DIR}/${name}`, content: await readFile(join(dir, "files", name)) }, rule };
}

/** The font files, their licences and their `@font-face` rules, as `pnpm wp:fonts` writes them. */
export async function fontFiles(): Promise<FontFile[]> {
  const faces = await Promise.all(
    FAMILIES.flatMap((family) =>
      family.weights.flatMap((weight) => family.subsets.map((subset) => face({ family, weight, subset }))),
    ),
  );
  const licences = await Promise.all(
    FAMILIES.map(async ({ id, manifest }) => ({
      path: `${FONT_DIR}/LICENSE-${id}.txt`,
      content: await readFile(join(dirname(manifest), "LICENSE")),
    })),
  );
  const css = Buffer.from([HEADER, ...faces.map((one) => one.rule)].join("\n"));
  return [...faces.map((one) => one.file), ...licences, { path: FONT_CSS, content: css }];
}
