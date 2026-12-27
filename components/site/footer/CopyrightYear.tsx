"use client";

import { useSyncExternalStore } from "react";
import type { ReactElement } from "react";

const subscribe = (): (() => void) => () => undefined;
const yearNow = (): number => new Date().getFullYear();

/**
 * A page can be built once and served into a later year, so the browser reads its own clock.
 * Hydration starts from the server's year, which keeps both renders identical.
 */
export function CopyrightYear({ serverYear }: { readonly serverYear: number }): ReactElement {
  const year = useSyncExternalStore(subscribe, yearNow, () => serverYear);
  return <>{year}</>;
}
