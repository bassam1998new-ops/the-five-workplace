import type { ComponentProps, ReactElement } from "react";
import { Avatar, type AvatarPresence, type AvatarTint } from "../Avatar";
import { cx } from "../cx";

export interface Face {
  readonly id: string;
  readonly name: string;
  readonly tint?: AvatarTint;
  readonly presence?: AvatarPresence;
  readonly picture?: string;
}

export interface FaceStackProps extends Omit<ComponentProps<"ul">, "children" | "aria-label"> {
  /** Names the group, for screen readers. */
  readonly label: string;
  readonly faces: readonly Face[];
  /** The people who have no face here; its label says how many in words. */
  readonly more?: { readonly count: number; readonly label: string };
}

const ITEM = cx(
  "flex group-hover:not-first:ms-0.5 group-focus-visible:not-first:ms-0.5",
  "motion-safe:transition-[margin] motion-safe:duration-(--wp-motion-duration-slide) motion-safe:ease-wp",
);

export function FaceStack({ label, faces, more, className, ...props }: FaceStackProps): ReactElement {
  return (
    <ul
      {...props}
      aria-label={label}
      // Focus spreads the faces for someone who has no pointer to hover with.
      tabIndex={0}
      // The gap keeps the ring clear of the white edge around each face.
      className={cx("group inline-flex items-center rounded-pill wp-ring [--wp-ring-gap:4px]", className)}
    >
      {faces.map(({ id, ...face }) => (
        <li key={id} className={cx(ITEM, "not-first:-ms-2.5")}>
          <Avatar {...face} size="sm" className="ring-3 ring-surface" />
        </li>
      ))}
      {/* The count overlaps less than a face does, so it stays readable. */}
      {more !== undefined && more.count > 0 && (
        <li className={cx(ITEM, "not-first:-ms-1.5")}>
          <span
            role="img"
            aria-label={more.label}
            className="inline-flex h-8 min-w-9 items-center justify-center rounded-pill bg-surface2 px-2.25 text-label font-semibold text-head ring-3 ring-surface"
          >
            <bdi dir="ltr">+{more.count}</bdi>
          </span>
        </li>
      )}
    </ul>
  );
}
