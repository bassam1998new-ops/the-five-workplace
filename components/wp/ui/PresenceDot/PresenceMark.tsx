import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

const COLOURS = {
  available: "bg-presence-available",
  "in-call": "bg-presence-in-call",
  focusing: "bg-presence-focusing",
  away: "bg-presence-away",
};

export type PresenceState = keyof typeof COLOURS;

export interface PresenceMarkProps extends ComponentProps<"span"> {
  readonly state: PresenceState;
}

/** The colour alone. Whoever draws it has to say the state in words. */
export function PresenceMark({ state, className, ...props }: PresenceMarkProps): ReactElement {
  return (
    <span
      {...props}
      className={cx("inline-block size-dot shrink-0 rounded-pill", COLOURS[state], className)}
    />
  );
}
