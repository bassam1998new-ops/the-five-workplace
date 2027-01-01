import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

// Uneven, as lines of words are.
const WIDTHS = ["w-full", "w-[86%]", "w-[94%]", "w-[70%]", "w-[90%]"];

export interface SkeletonProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is loading, for screen readers. */
  readonly label: string;
  readonly lines?: number;
}

export function Skeleton({ label, lines = 3, className, ...props }: SkeletonProps): ReactElement {
  return (
    <div {...props} role="status" className={cx("flex flex-col gap-3", className)}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }, (_, line) => (
        <span
          key={line}
          aria-hidden="true"
          className={cx("wp-shimmer h-7 rounded-inner", WIDTHS[line % WIDTHS.length])}
        />
      ))}
    </div>
  );
}
