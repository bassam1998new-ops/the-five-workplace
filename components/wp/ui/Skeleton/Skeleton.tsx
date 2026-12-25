import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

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
        <span key={line} aria-hidden="true" className="h-4 rounded-inner bg-surface2 last:w-3/4" />
      ))}
    </div>
  );
}
