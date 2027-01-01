import type { ReactElement } from "react";
import { cx } from "../cx";

export interface ProgressLineProps {
  /** What is getting done, for screen readers. */
  readonly label: string;
  /** From 0 to 100. */
  readonly percent: number;
  readonly className?: string;
}

export function ProgressLine({ label, percent, className }: ProgressLineProps): ReactElement {
  const shown = Math.min(100, Math.max(0, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={shown}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cx("h-3.5 overflow-hidden rounded-pill bg-surface3", className)}
    >
      <div className="h-full rounded-pill bg-head" style={{ inlineSize: `${String(shown)}%` }} />
    </div>
  );
}
