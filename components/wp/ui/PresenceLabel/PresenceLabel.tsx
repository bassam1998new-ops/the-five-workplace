import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { PresenceMark, type PresenceState } from "../PresenceDot";

export interface PresenceLabelProps extends Omit<ComponentProps<"span">, "children"> {
  readonly state: PresenceState;
  /** The state's word, from the caller so it can be Arabic. */
  readonly children: string;
  /** What the person can do about the state. A screen gives it only where they can act on it. */
  readonly hint?: string;
}

export function PresenceLabel({
  state,
  hint,
  className,
  children,
  ...props
}: PresenceLabelProps): ReactElement {
  return (
    <span {...props} className={cx("inline-flex items-center gap-3 font-semibold text-head", className)}>
      <PresenceMark state={state} aria-hidden="true" />
      {children}
      {hint !== undefined && <span className="font-normal text-quiet">{hint}</span>}
    </span>
  );
}
