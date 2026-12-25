import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { FIELD } from "../field";

/** A plain field; the caller names it with a label. */
export function Input({ className, type = "text", ...props }: ComponentProps<"input">): ReactElement {
  return <input {...props} type={type} className={cx(FIELD, "h-12", className)} />;
}
