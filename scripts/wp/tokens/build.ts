import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Ajv2020 } from "ajv/dist/2020.js";
import StyleDictionary from "style-dictionary";
import { css } from "./css.ts";
import { LOOKS, type Look, type Token } from "./model.ts";
import { sharedColours } from "./shared-colours.ts";
import { typescript } from "./typescript.ts";

const DESIGN_DIR = "lib/wp/design";
export const TOKENS_FILE = `${DESIGN_DIR}/tokens.json`;
const SCHEMA_FILE = `${DESIGN_DIR}/tokens.schema.json`;
const HEADER = `Generated from ${TOKENS_FILE} by "pnpm wp:tokens". Do not edit.`;

const FILES = [
  { name: "wp-theme.css", generate: css },
  { name: "tokens.ts", generate: typescript },
  { name: "shared-colours.json", generate: sharedColours },
] as const;

export interface GeneratedFile {
  readonly path: string;
  readonly content: string;
}

const readJson = async (path: string): Promise<object> => JSON.parse(await readFile(path, "utf8")) as object;

const names = (group: unknown): string =>
  Object.keys(group as object)
    .sort()
    .join(" ");

/** Every way the token file breaks its schema; a schema cannot compare key sets, so that is here. */
export async function problemsIn(root: string, tokens: object): Promise<string[]> {
  const ajv = new Ajv2020({ allErrors: true });
  const validate = ajv.compile(await readJson(join(root, SCHEMA_FILE)));
  if (!validate(tokens))
    return (validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message ?? ""}`);
  const { color } = tokens as { color: Record<"day" | "night" | Look, object> };
  const unknown = (Object.keys(LOOKS) as Look[]).flatMap((look) =>
    Object.keys(color[look])
      .filter((name) => !Object.hasOwn(color.day, name))
      .map((name) => `/color/${look}/${name} must be a colour that day and night have`),
  );
  return names(color.day) === names(color.night)
    ? unknown
    : ["/color day and night must have the same names", ...unknown];
}

interface DictionaryToken {
  readonly path: string[];
  readonly $type?: string;
  readonly $value?: unknown;
  readonly $extensions?: { readonly "space.thefive"?: { readonly textTransform?: string } };
}

function toToken(token: DictionaryToken): Token {
  const textTransform = token.$extensions?.["space.thefive"]?.textTransform;
  return {
    path: token.path,
    type: token.$type ?? "",
    value: token.$value,
    ...(textTransform === undefined ? {} : { textTransform }),
  };
}

/** The generated files as `pnpm wp:tokens` writes them, built from the given token tree. */
export async function generate(root: string, tokens?: object): Promise<GeneratedFile[]> {
  const source = tokens ?? (await readJson(join(root, TOKENS_FILE)));
  const problems = await problemsIn(root, source);
  if (problems.length > 0) throw new Error(`${TOKENS_FILE} is not valid:\n${problems.join("\n")}`);
  const dictionary = new StyleDictionary({
    tokens: structuredClone(source) as Record<string, object>,
    usesDtcg: true,
    log: { verbosity: "silent", warnings: "error", errors: { brokenReferences: "throw" } },
    hooks: {
      formats: Object.fromEntries(
        FILES.map((file) => [
          file.name,
          ({ dictionary: resolved }) =>
            file.generate((resolved.allTokens as DictionaryToken[]).map(toToken), HEADER),
        ]),
      ),
    },
    platforms: {
      wp: {
        // A unique name per token; without it Style Dictionary reports the shared leaf names as clashes.
        transforms: ["name/kebab"],
        buildPath: `${DESIGN_DIR}/generated/`,
        files: FILES.map((file) => ({ destination: file.name, format: file.name })),
      },
    },
  });
  // The library types this result as `{}`.
  const built = (await dictionary.formatAllPlatforms()) as Readonly<
    Record<string, readonly { readonly destination: string; readonly output: string }[]>
  >;
  return (built["wp"] ?? []).map((output) => ({ path: output.destination, content: output.output }));
}
