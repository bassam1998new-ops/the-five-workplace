import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

export interface MovingCardProps extends ComponentProps<"div"> {
  /** The person holds the card, with the mouse or the keyboard. */
  readonly lifted?: boolean;
}

/** A card that goes from one list to another, such as a task on the board. */
export function MovingCard({ lifted = false, className, ...props }: MovingCardProps): ReactElement {
  return (
    <div
      {...props}
      className={cx(
        "rounded-card bg-surface2 p-4",
        lifted && "-rotate-2 motion-safe:-translate-y-1.5",
        className,
      )}
    />
  );
}

/** The empty place where the held card lands. Give it the height of that card. */
export function CardSpace({ className, ...props }: ComponentProps<"div">): ReactElement {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={cx("rounded-tile border-2 border-dashed border-surface3", className)}
    />
  );
}
