import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

const DROP = {
  can: "outline-signal-on",
  cannot: "opacity-60 outline-signal-blocked",
  /** The list a card held with the keyboard is in now. */
  here: "outline-signal-focus",
};

export interface PanelProps extends ComponentProps<"section"> {
  /** While a card is held: what happens to it above this panel. */
  readonly drop?: keyof typeof DROP | undefined;
}

export function Panel({ drop, className, ...props }: PanelProps): ReactElement {
  return (
    <section
      {...props}
      className={cx(
        "wp-rise rounded-card bg-surface p-6 shadow-soft",
        drop && "outline-3 -outline-offset-3 outline-dashed",
        drop && DROP[drop],
        className,
      )}
    />
  );
}
