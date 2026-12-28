import type { CSSProperties } from "react";

export function illustrationStyle(values: Readonly<Record<string, string | number>>): CSSProperties {
  return values as CSSProperties;
}
