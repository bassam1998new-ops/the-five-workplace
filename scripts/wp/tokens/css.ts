import {
  LOOKS,
  lookOf,
  nameOf,
  textOf,
  themeOf,
  type TextStyle,
  type Look,
  type Theme,
  type Token,
} from "./model.ts";

const variable = (parts: readonly string[]): string => `--wp-${parts.join("-")}`;

const family = (names: readonly string[]): string =>
  names.map((name) => (name.includes(" ") ? `'${name}'` : name)).join(", ");

/** The CSS custom properties of one token. */
function declarations(token: Token): [string, string][] {
  const name = variable(nameOf(token));
  switch (token.type) {
    case "fontFamily":
      return [[name, family(token.value as string[])]];
    case "cubicBezier":
      return [[name, `cubic-bezier(${(token.value as number[]).join(", ")})`]];
    case "typography": {
      const style = token.value as TextStyle;
      const parts: [string, string][] = [
        [`${name}-family`, family(style.fontFamily)],
        [`${name}-weight`, String(style.fontWeight)],
        [`${name}-size`, style.fontSize],
        [`${name}-line-height`, String(style.lineHeight)],
        [`${name}-letter-spacing`, style.letterSpacing],
      ];
      return token.textTransform === undefined
        ? parts
        : [...parts, [`${name}-transform`, token.textTransform]];
    }
    default:
      return [[name, textOf(token)]];
  }
}

/** The Tailwind theme variables that make utilities such as `bg-page` or `text-title-l` follow a token. */
function themeEntries(token: Token): [string, string][] {
  const [group = "", ...rest] = nameOf(token);
  const short = rest.join("-");
  const use = (suffix = ""): string => `var(${variable(nameOf(token))}${suffix})`;
  switch (token.type) {
    case "color":
    case "shadow":
    case "fontFamily":
      return [[`--${group}-${short}`, use()]];
    case "cubicBezier":
      return [["--ease-wp", use()]];
    case "typography":
      return [
        [`--text-${short}`, use("-size")],
        [`--text-${short}--line-height`, use("-line-height")],
        [`--text-${short}--letter-spacing`, use("-letter-spacing")],
        [`--text-${short}--font-weight`, use("-weight")],
      ];
    case "dimension":
      if (group === "radius") return [[`--radius-${short}`, use()]];
      return group === "size" ? [[`--spacing-${short}`, use()]] : [];
    default:
      return [];
  }
}

const block = (selector: string, entries: readonly [string, string][]): string =>
  `${selector} {\n${entries.map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n}\n`;

export function css(tokens: readonly Token[], header: string): string {
  const everywhere = tokens.filter((token) => lookOf(token) === undefined);
  const of = (theme: Theme | undefined): Token[] => everywhere.filter((token) => themeOf(token) === theme);
  const inLook = (look: Look): Token[] => tokens.filter((token) => lookOf(token) === look);
  const day = [...of("day"), ...of(undefined)];
  const base = tokens.find((token) => token.path.join(".") === "space.base");
  if (base === undefined) throw new Error("The space.base token is missing");
  // Tailwind multiplies `--spacing` at build time and on pages outside `.wp`, so it carries the value.
  const theme: [string, string][] = [["--spacing", textOf(base)], ...day.flatMap(themeEntries)];
  return [
    `/* ${header} */\n`,
    block("@theme inline", theme),
    block(".wp", day.flatMap(declarations)),
    block(".wp.t-night", of("night").flatMap(declarations)),
    ...(Object.keys(LOOKS) as Look[]).map((look) => block(LOOKS[look], inLook(look).flatMap(declarations))),
  ].join("\n");
}
