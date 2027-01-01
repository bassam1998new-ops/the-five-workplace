import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

const TONES = {
  soft: "bg-tint text-head",
  ink: "bg-signal-ink text-signal-paper",
  good: "bg-signal-good text-signal-good-text",
  waiting: "bg-signal-butter text-signal-ink",
  bad: "bg-signal-bad text-signal-bad-text",
};

export interface ChipProps extends ComponentProps<"span"> {
  readonly tone?: keyof typeof TONES;
}

export function Chip({ tone = "soft", className, ...props }: ChipProps): ReactElement {
  return (
    <span
      {...props}
      className={cx(
        "inline-flex h-chip-h shrink-0 items-center gap-2 rounded-pill px-2.5 text-label font-semibold whitespace-nowrap",
        TONES[tone],
        className,
      )}
    />
  );
}
