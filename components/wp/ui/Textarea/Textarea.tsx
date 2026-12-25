import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { FIELD } from "../field";

export function Textarea({ className, ...props }: ComponentProps<"textarea">): ReactElement {
  return <textarea {...props} className={cx(FIELD, "min-h-24 py-3", className)} />;
}
