import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { ON_COLOUR } from "../on-colour";

/** The white bar that holds the counts, people and dates of a card. */
export function PaperBar({ className, ...props }: ComponentProps<"div">): ReactElement {
  return (
    <div
      {...props}
      className={cx(
        "flex items-center gap-3 rounded-pill bg-signal-paper py-1.5 ps-4 pe-1.5 text-body",
        ON_COLOUR,
        "[--wp-color-surface:var(--wp-color-signal-paper)]",
        // A light button on white needs a fill of its own to show.
        "[--wp-color-tint:color-mix(in_srgb,var(--wp-color-signal-ink)_5%,var(--wp-color-signal-paper))]",
        "[--wp-color-hover:color-mix(in_srgb,var(--wp-color-signal-ink)_5%,var(--wp-color-signal-paper))]",
        className,
      )}
    />
  );
}
