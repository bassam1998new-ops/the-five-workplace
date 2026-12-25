import type { CSSProperties, ReactElement } from "react";

/** The look SegmentedPill and Tabs share: equal columns over one sliding butter thumb. */
export const TRACK = "relative grid h-pill-h auto-cols-fr grid-flow-col rounded-pill bg-surface2 p-1";

export const OPTION = [
  "wp-tap relative cursor-pointer rounded-pill px-4 text-body font-semibold whitespace-nowrap text-quiet outline-head",
  "focus-visible:outline-2 disabled:cursor-default disabled:opacity-40",
  "data-[state=active]:text-signal-ink data-[state=checked]:text-signal-ink",
].join(" ");

export function Thumb({ count, at }: { readonly count: number; readonly at: number }): ReactElement | null {
  if (at < 0) return null;
  const place = { "--wp-thumb-count": count, "--wp-thumb-at": at } as CSSProperties;
  return (
    <span aria-hidden="true" className="wp-thumb wp-slide rounded-pill bg-signal-butter" style={place} />
  );
}
