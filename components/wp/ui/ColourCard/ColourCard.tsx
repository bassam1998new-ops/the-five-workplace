import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { LiveChip } from "../LiveChip";
import { ON_COLOUR } from "../on-colour";

const ROOMS = {
  meeting: "bg-room-meeting",
  "open-workspace": "bg-room-open-workspace",
  "team-desks": "bg-room-team-desks",
  "focus-booths": "bg-room-focus-booths",
  lounge: "bg-room-lounge",
  "game-corner": "bg-room-game-corner",
  garden: "bg-room-garden",
};

// What the other rooms keep in both themes; their text and parts must not follow the theme.
const PINNED = cx(
  "[--wp-color-tint:var(--wp-color-signal-paper)] [--wp-color-hover:var(--wp-color-signal-paper)]",
  ON_COLOUR,
);

// The white room: white on white needs a shadow, and at night a raised fill because shadows vanish.
const FRONT_DESK = "bg-room-front-desk shadow-soft [.t-night_&]:bg-surface2";

export interface ColourCardProps extends Omit<ComponentProps<"section">, "title"> {
  readonly room: keyof typeof ROOMS | "front-desk";
  readonly title: string;
  /** The word for "live", given while people are in the room. */
  readonly live?: string;
}

export function ColourCard({
  room,
  title,
  live,
  className,
  children,
  ...props
}: ColourCardProps): ReactElement {
  return (
    <section
      {...props}
      className={cx(
        "wp-morph flex flex-col items-stretch gap-3 rounded-card p-4",
        room === "front-desk" ? FRONT_DESK : cx(PINNED, ROOMS[room]),
        className,
      )}
    >
      {live !== undefined && <LiveChip className="self-start">{live}</LiveChip>}
      <h3 className="font-head text-title-l text-head">{title}</h3>
      {children}
    </section>
  );
}
