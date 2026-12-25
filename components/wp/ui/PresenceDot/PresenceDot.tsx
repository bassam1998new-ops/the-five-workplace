import type { ReactElement } from "react";
import { PresenceMark, type PresenceMarkProps, type PresenceState } from "./PresenceMark";

/** Away is not one of them: its grey is too faint to stand without its word, so it needs PresenceLabel. */
export type DotState = Exclude<PresenceState, "away">;

export interface PresenceDotProps extends Omit<PresenceMarkProps, "state" | "children"> {
  readonly state: DotState;
  /** The state in words, for screen readers. */
  readonly label: string;
}

export function PresenceDot({ label, ...props }: PresenceDotProps): ReactElement {
  return <PresenceMark {...props} role="img" aria-label={label} />;
}
