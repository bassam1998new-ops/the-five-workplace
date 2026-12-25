import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { LiveChip } from "../LiveChip";
import { ON_COLOUR } from "../on-colour";

const ROOMS = {
  meeting: "bg-room-meeting [--wp-color-surface:var(--wp-color-room-meeting)]",
  "open-workspace": "bg-room-open-workspace [--wp-color-surface:var(--wp-color-room-open-workspace)]",
  "team-desks": "bg-room-team-desks [--wp-color-surface:var(--wp-color-room-team-desks)]",
  "focus-booths": "bg-room-focus-booths [--wp-color-surface:var(--wp-color-room-focus-booths)]",
  lounge: "bg-room-lounge [--wp-color-surface:var(--wp-color-room-lounge)]",
  "game-corner": "bg-room-game-corner [--wp-color-surface:var(--wp-color-room-game-corner)]",
  garden: "bg-room-garden [--wp-color-surface:var(--wp-color-room-garden)]",
  "front-desk": "bg-room-front-desk [--wp-color-surface:var(--wp-color-room-front-desk)]",
};

export interface ColourCardProps extends Omit<ComponentProps<"section">, "title"> {
  readonly room: keyof typeof ROOMS;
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
        "flex flex-col items-stretch gap-3 rounded-card p-4",
        "[--wp-color-tint:var(--wp-color-signal-paper)] [--wp-color-hover:var(--wp-color-signal-paper)]",
        ON_COLOUR,
        ROOMS[room],
        className,
      )}
    >
      {live !== undefined && <LiveChip className="self-start">{live}</LiveChip>}
      <h3 className="font-head text-title-l text-signal-ink">{title}</h3>
      {children}
    </section>
  );
}
