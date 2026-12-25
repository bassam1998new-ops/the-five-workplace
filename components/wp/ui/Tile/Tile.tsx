import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

/** A box inside a panel. */
export function Tile({ className, ...props }: ComponentProps<"div">): ReactElement {
  return <div {...props} className={cx("rounded-tile bg-surface2 p-4", className)} />;
}
