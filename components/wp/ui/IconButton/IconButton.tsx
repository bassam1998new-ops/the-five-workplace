import type { ReactElement } from "react";
import { Action, type ActionProps } from "../Button";
import { cx } from "../cx";

const SIZES = {
  md: "size-icon-btn-min",
  lg: "size-icon-btn-max",
};

export interface IconButtonProps extends Omit<ActionProps, "aria-label"> {
  /** The only name the button has, because it shows no words. */
  readonly label: string;
  readonly size?: keyof typeof SIZES;
}

export function IconButton({
  label,
  size = "md",
  loading,
  className,
  children,
  ...props
}: IconButtonProps): ReactElement {
  return (
    <Action {...props} loading={loading} aria-label={label} className={cx(SIZES[size], className)}>
      {/* The waiting mark takes the icon's place, so the circle keeps its size. */}
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 rounded-pill border-2 border-current border-e-transparent motion-safe:animate-spin"
        />
      ) : (
        children
      )}
    </Action>
  );
}
