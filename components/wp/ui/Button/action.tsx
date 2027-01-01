"use client";

import type { ComponentProps, MouseEvent, ReactElement } from "react";
import { cx } from "../cx";

const VARIANTS = {
  main: "bg-cta-bg text-cta-fg",
  secondary: "bg-tint text-head",
  quiet:
    "text-quiet hover:bg-hover hover:text-head in-[.wp-popup]:text-head in-[.wp-popup]:inset-ring-[1.5px] in-[.wp-popup]:inset-ring-line",
  // For a coloured strip, where the soft fill of the others would not show.
  paper: "bg-signal-paper text-signal-ink",
  // Ink, not white: white on coral is too faint to read at this size.
  danger: "bg-signal-coral text-signal-ink",
};

type ButtonVariant = keyof typeof VARIANTS;

export interface ActionProps extends ComponentProps<"button"> {
  readonly variant?: ButtonVariant | undefined;
  readonly loading?: boolean | undefined;
}

// Also stops the form submit, which a browser starts as a click even when Enter was pressed.
function swallow(event: MouseEvent): void {
  event.preventDefault();
  event.stopPropagation();
}

/** What Button and IconButton share: the fill and the states. */
export function Action({
  variant = "secondary",
  loading = false,
  disabled,
  onClick,
  type = "button",
  className,
  children,
  ...props
}: ActionProps): ReactElement {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      // Not `disabled`: the browser would take keyboard focus away from a button that is only waiting.
      {...(loading && { "aria-busy": true, "aria-disabled": true })}
      onClick={loading ? swallow : onClick}
      className={cx(
        "wp-press inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill whitespace-nowrap",
        "wp-ring disabled:cursor-default disabled:opacity-40 aria-disabled:cursor-default aria-disabled:opacity-40",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}
