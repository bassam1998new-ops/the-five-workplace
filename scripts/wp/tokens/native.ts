import {
  camelCase,
  milliseconds,
  nameOf,
  parseColor,
  parseShadow,
  pixels,
  textOf,
  themeOf,
  type Rgba,
  type ShadowLayer,
  type TextStyle,
  type Theme,
  type Token,
} from "./model.ts";

/** How one phone language writes each kind of value; the walk over the tokens is the same for both. */
export interface Dialect {
  readonly color: (color: Rgba) => string;
  readonly shadow: (layer: ShadowLayer) => string;
  readonly list: (items: readonly string[]) => string;
  readonly length: (points: number) => string;
  readonly text: (style: TextStyle, transform: string | undefined) => string;
  readonly duration: (ms: number) => string;
  readonly decimal: (value: number) => string;
  readonly string: (value: string) => string;
}

export interface Member {
  readonly name: string;
  readonly value: string;
}

export interface Group {
  readonly name: string;
  readonly members: readonly Member[];
}

/** The first family of a stack is the one to load; the phone falls back to its own system faces. */
export const firstFamily = (names: readonly string[]): string => names[0] ?? "";

function write(token: Token, dialect: Dialect): string {
  switch (token.type) {
    case "color":
      return dialect.color(parseColor(textOf(token)));
    case "shadow":
      return dialect.list(parseShadow(textOf(token)).map((layer) => dialect.shadow(layer)));
    case "fontFamily":
      return dialect.list((token.value as string[]).map((name) => dialect.string(name)));
    case "typography":
      return dialect.text(token.value as TextStyle, token.textTransform);
    case "dimension":
      return dialect.length(pixels(textOf(token)));
    case "duration":
      return dialect.duration(milliseconds(textOf(token)));
    case "cubicBezier":
      return dialect.list((token.value as number[]).map((point) => dialect.decimal(point)));
    case "number":
      return dialect.decimal(Number(textOf(token)));
    default:
      return dialect.string(textOf(token));
  }
}

const memberName = (parts: readonly string[]): string => {
  const name = camelCase(parts.join("-"));
  return /^\d/u.test(name) ? `x${name}` : name;
};

/** The Day and Night members, under the same names, so a screen picks a palette once. */
export function palettes(tokens: readonly Token[], dialect: Dialect): Record<Theme, Member[]> {
  const members = (theme: string): Member[] =>
    tokens
      .filter((token) => themeOf(token) === theme)
      .map((token) => {
        const [group = "", ...rest] = nameOf(token);
        const prefix = group === "shadow" ? ["shadow"] : [];
        return { name: memberName([...prefix, ...rest]), value: write(token, dialect) };
      });
  return { day: members("day"), night: members("night") };
}

/** `Type` is taken by Swift's metatype syntax, and `Font` by SwiftUI's own type. */
const GROUP_NAMES: Readonly<Record<string, string>> = { type: "TextStyles", font: "Fonts" };

/** The tokens that do not change with the theme, one group per top-level name. */
export function groups(tokens: readonly Token[], dialect: Dialect): Group[] {
  const shared = tokens.filter((token) => themeOf(token) === undefined);
  const nameFor = (token: Token): string =>
    token.path[0] === "color" ? (token.path[1] ?? "") : (token.path[0] ?? "");
  return [...new Set(shared.map(nameFor))].map((group) => ({
    name: GROUP_NAMES[group] ?? camelCase(`-${group}`),
    members: shared
      .filter((token) => nameFor(token) === group)
      .map((token) => ({
        name: memberName(token.path.slice(token.path[0] === "color" ? 2 : 1)),
        value: write(token, dialect),
      })),
  }));
}
