import type { ReactElement } from "react";
import { Chip, type ChipProps } from "../Chip";

/** The word comes from the caller, so it can be Arabic; the dot alone never says "live". */
export function LiveChip({ children, ...props }: Omit<ChipProps, "tone">): ReactElement {
  return (
    <Chip {...props} tone="ink">
      <span aria-hidden="true" className="wp-pulse size-1.75 rounded-pill bg-signal-coral" />
      {children}
    </Chip>
  );
}
