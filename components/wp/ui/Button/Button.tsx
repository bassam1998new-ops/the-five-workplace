import type { ReactElement } from "react";
import { cx } from "../cx";
import { Action, type ActionProps } from "./action";

const SIZES = {
  sm: "h-8 px-4 text-label font-semibold",
  md: "h-pill-h px-6 text-body font-semibold",
};

export interface ButtonProps extends ActionProps {
  readonly size?: keyof typeof SIZES;
  /** Only for the one main action of an area; other variants ignore it. */
  readonly shine?: boolean;
}

export function Button({
  size = "md",
  shine = false,
  variant,
  className,
  ...props
}: ButtonProps): ReactElement {
  return (
    <Action
      {...props}
      variant={variant}
      className={cx(SIZES[size], shine && variant === "main" && "wp-shine", className)}
    />
  );
}
