import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cx } from "../cx";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  readonly icon: ReactNode;
  readonly title: string;
  readonly action?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  action,
  className,
  children,
  ...props
}: EmptyStateProps): ReactElement {
  return (
    <div {...props} className={cx("flex flex-col items-center gap-3.5 px-2.5 py-6.5 text-center", className)}>
      <span
        aria-hidden="true"
        className="flex size-21 items-center justify-center rounded-card bg-room-focus-booths text-signal-ink [&>svg]:size-8.5"
      >
        {icon}
      </span>
      <h3 className="font-head text-title-l text-head">{title}</h3>
      {children !== undefined && <p className="max-w-110 text-quiet">{children}</p>}
      {action}
    </div>
  );
}
