/** The resolved tokens as the generators read them, and the values native code cannot take as CSS. */

export interface Token {
  readonly path: readonly string[];
  readonly type: string;
  readonly value: unknown;
  readonly textTransform?: string;
}

export interface TextStyle {
  readonly fontFamily: readonly string[];
  readonly fontWeight: number;
  readonly fontSize: string;
  readonly lineHeight: number;
  readonly letterSpacing: string;
}

export interface Rgba {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
  readonly alpha: number;
}

export interface ShadowLayer {
  readonly x: number;
  readonly y: number;
  readonly blur: number;
  readonly color: Rgba;
}

export const THEMES = ["day", "night"] as const;
export type Theme = (typeof THEMES)[number];

const isTheme = (part: string | undefined): part is Theme => THEMES.some((theme) => theme === part);

/** The theme of a token that differs between Day and Night, else undefined. */
export const themeOf = (token: Token): Theme | undefined =>
  isTheme(token.path[1]) ? token.path[1] : undefined;

/** The token's name without its theme, so a part asks for one colour in both themes. */
export const nameOf = (token: Token): string[] =>
  token.path.filter((part, index) => index !== 1 || !isTheme(part));

export function textOf(token: Token): string {
  if (typeof token.value === "string" || typeof token.value === "number") return String(token.value);
  throw new Error(`Token ${token.path.join(".")} has no single value`);
}

export const pixels = (value: string): number => Number(value.replace(/px$/u, ""));

export const milliseconds = (value: string): number =>
  value.endsWith("ms") ? Number(value.slice(0, -2)) : Number(value.slice(0, -1)) * 1000;

function parseHex(hex: string): Rgba {
  const digits = hex.slice(1);
  const full = digits.length === 3 ? digits.replace(/./gu, "$&$&") : digits;
  const channel = (start: number): number => Number.parseInt(full.slice(start, start + 2), 16);
  return { red: channel(0), green: channel(2), blue: channel(4), alpha: 1 };
}

const MIX = /^color-mix\(in srgb,(#[0-9a-f]+) (\d+)%,(#[0-9a-f]+)\)$/iu;

const SHEER = /^rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)$/u;

/** A token colour as channels; `color-mix` is computed the way CSS does it in sRGB. */
export function parseColor(value: string): Rgba {
  const sheer = SHEER.exec(value);
  if (sheer !== null) {
    const [, red = "", green = "", blue = "", alpha = ""] = sheer;
    return { red: Number(red), green: Number(green), blue: Number(blue), alpha: Number(alpha) / 100 };
  }
  const mix = MIX.exec(value);
  if (mix === null) return parseHex(value);
  const [, first = "", percent = "", second = ""] = mix;
  const share = Number(percent) / 100;
  const a = parseHex(first);
  const b = parseHex(second);
  const blend = (one: number, other: number): number => Math.round(one * share + other * (1 - share));
  return { red: blend(a.red, b.red), green: blend(a.green, b.green), blue: blend(a.blue, b.blue), alpha: 1 };
}

const LAYER = /^(\S+) (\S+) (\S+) rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)$/u;

/** The layers of a CSS `box-shadow` value. */
export function parseShadow(value: string): ShadowLayer[] {
  if (value === "none") return [];
  return value.split(/,\s*/u).map((layer) => {
    const parts = LAYER.exec(layer);
    if (parts === null) throw new Error(`Unreadable shadow layer: ${layer}`);
    const [, x = "", y = "", blur = "", red = "", green = "", blue = "", alpha = ""] = parts;
    return {
      x: pixels(x),
      y: pixels(y),
      blur: pixels(blur),
      color: { red: Number(red), green: Number(green), blue: Number(blue), alpha: Number(alpha) / 100 },
    };
  });
}

/** `open-workspace` as `openWorkspace`, `surface2` unchanged. */
export const camelCase = (name: string): string =>
  name.replace(/-(\w)/gu, (_, letter: string) => letter.toUpperCase());
