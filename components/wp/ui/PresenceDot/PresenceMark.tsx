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
  /** On a face the board's 12px holds the ring too, which leaves less colour. */
  readonly onFace?: boolean;
}

/** The colour alone. Whoever draws it has to say the state in words. */
export function PresenceMark({
  state,
  onFace = false,
  className,
  ...props
}: PresenceMarkProps): ReactElement {
  return (
    <span
      {...props}
      className={cx(
        "inline-block shrink-0 rounded-pill ring-2 ring-surface",
        onFace ? "size-2" : "size-dot",
        COLOURS[state],
        className,
      )}
    />
  );
}
