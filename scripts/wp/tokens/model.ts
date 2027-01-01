/** The resolved tokens as the generators read them, and a token colour as channels. */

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

export const THEMES = ["day", "night"] as const;
export type Theme = (typeof THEMES)[number];

const isTheme = (part: string | undefined): part is Theme => THEMES.some((theme) => theme === part);

/** The theme of a token that differs between Day and Night, else undefined. */
export const themeOf = (token: Token): Theme | undefined =>
  isTheme(token.path[1]) ? token.path[1] : undefined;

/**
 * Parts of the app that give a few colours another value: the pop-ups with the guide and the newer pages,
 * and a call. The selector is the class that the part wears.
 */
export const LOOKS = {
  "popup-day": ".wp .wp-popup",
  "popup-night": ".wp.t-night .wp-popup",
  call: ".wp .wp-call",
} as const;
export type Look = keyof typeof LOOKS;

const isLook = (part: string | undefined): part is Look => part !== undefined && Object.hasOwn(LOOKS, part);

export const lookOf = (token: Token): Look | undefined => (isLook(token.path[1]) ? token.path[1] : undefined);

/** The token's name without its theme or look, so a part asks for one colour everywhere. */
export const nameOf = (token: Token): string[] =>
  token.path.filter((part, index) => index !== 1 || !(isTheme(part) || isLook(part)));

export function textOf(token: Token): string {
  if (typeof token.value === "string" || typeof token.value === "number") return String(token.value);
  throw new Error(`Token ${token.path.join(".")} has no single value`);
}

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
