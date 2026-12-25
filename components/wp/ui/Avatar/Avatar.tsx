import { UserRound } from "lucide-react";
import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { PresenceDot, type DotState } from "../PresenceDot";

const TINTS = {
  butter: "bg-room-meeting",
  lime: "bg-room-open-workspace",
  sky: "bg-room-team-desks",
  lilac: "bg-room-focus-booths",
  peach: "bg-room-lounge",
  cloud: "bg-room-game-corner",
  mint: "bg-room-garden",
};

export type AvatarTint = keyof typeof TINTS;

const SIZES = {
  sm: { circle: "size-8", icon: "size-3.75" },
  md: { circle: "size-11", icon: "size-5" },
};

export interface AvatarPresence {
  readonly state: DotState;
  readonly label: string;
}

/** Either it names the person, or the text beside it already does. */
type AvatarNaming =
  | { readonly name: string; readonly decorative?: never }
  | { readonly decorative: true; readonly name?: never };

export type AvatarProps = Omit<ComponentProps<"span">, "children"> &
  AvatarNaming & {
    readonly tint?: AvatarTint | undefined;
    readonly size?: keyof typeof SIZES | undefined;
    readonly presence?: AvatarPresence | undefined;
  };

export function Avatar({
  name,
  decorative,
  tint = "cloud",
  size = "md",
  presence,
  className,
  ...props
}: AvatarProps): ReactElement {
  return (
    <span
      {...props}
      aria-hidden={decorative}
      className={cx("relative inline-flex shrink-0 rounded-pill", className)}
    >
      <span
        {...(name !== undefined && { role: "img", "aria-label": name })}
        className={cx(
          "inline-flex items-center justify-center rounded-pill text-signal-ink",
          SIZES[size].circle,
          TINTS[tint],
        )}
      >
        <UserRound aria-hidden="true" className={SIZES[size].icon} strokeWidth={1.9} />
      </span>
      {presence !== undefined && (
        <PresenceDot {...presence} className="absolute -end-px -bottom-px border-2 border-surface" />
      )}
    </span>
  );
}
