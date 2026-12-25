import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

const TONES = {
  main: "bg-cta-bg text-cta-fg",
  alert: "bg-signal-coral text-signal-ink",
};

export interface BadgeProps extends ComponentProps<"span"> {
  readonly tone?: keyof typeof TONES;
}

/** A count beside something that already names what is counted. */
export function Badge({ tone = "main", className, ...props }: BadgeProps): ReactElement {
  return (
    <span
      {...props}
      className={cx(
        "inline-flex h-5.5 min-w-5.5 shrink-0 items-center justify-center rounded-pill px-1.5 text-caption font-semibold tabular-nums",
        TONES[tone],
        className,
      )}
    />
  );
}
