import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { INK_TEXT } from "../on-colour";

/** The white bar that holds the counts, people and dates of a card. */
export function PaperBar({ className, ...props }: ComponentProps<"div">): ReactElement {
  return (
    <div
      {...props}
      className={cx(
        "flex items-center gap-3 rounded-pill bg-signal-paper py-1.5 ps-4 pe-1.5 text-body",
        // A light button on white needs a tint of its own to show.
        "[--wp-color-tint:color-mix(in_srgb,var(--wp-color-signal-ink)_5%,var(--wp-color-signal-paper))]",
        INK_TEXT,
        className,
      )}
    />
  );
}
