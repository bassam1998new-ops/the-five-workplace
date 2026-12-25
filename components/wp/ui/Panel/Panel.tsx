import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

export function Panel({ className, ...props }: ComponentProps<"section">): ReactElement {
  return <section {...props} className={cx("wp-rise rounded-card bg-surface p-6 shadow-soft", className)} />;
}
