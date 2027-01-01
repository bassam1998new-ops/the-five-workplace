import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cx } from "../cx";

/** A sign on a soft square, or a drawing that stands on its own. */
type Art =
  | { readonly icon: ReactNode; readonly picture?: undefined }
  | { readonly icon?: undefined; readonly picture: ReactNode };

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> &
  Art & {
    readonly title: string;
    readonly action?: ReactNode;
  };

export function EmptyState({
  icon,
  picture,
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
        className={
          picture === undefined
            ? "flex size-21 items-center justify-center rounded-card bg-room-focus-booths text-signal-ink [&>svg]:size-8.5"
            : "[&>*]:h-41 [&>*]:w-auto"
        }
      >
        {picture ?? icon}
      </span>
      <h3 className="font-head text-title-l text-head">{title}</h3>
      {children !== undefined && <p className="max-w-110 text-quiet">{children}</p>}
      {action}
    </div>
  );
}
