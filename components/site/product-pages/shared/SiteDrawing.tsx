import type { ReactElement } from "react";
import { DRAWINGS_0 } from "./drawings-0";
import { DRAWINGS_1 } from "./drawings-1";
import { DRAWINGS_2 } from "./drawings-2";
import { DRAWINGS_3 } from "./drawings-3";

const DRAWINGS = { ...DRAWINGS_0, ...DRAWINGS_1, ...DRAWINGS_2, ...DRAWINGS_3 };

export type SiteDrawingName = keyof typeof DRAWINGS;

export function SiteDrawing({ name }: { readonly name: SiteDrawingName }): ReactElement {
  return DRAWINGS[name];
}
