import { UserRound } from "lucide-react";
import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";
import { PresenceDot, type DotState } from "../PresenceDot";
import { AvatarPicture } from "./AvatarPicture";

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
  sm: { circle: "size-8", icon: "size-3.75", pixels: 32 },
  md: { circle: "size-11", icon: "size-5", pixels: 44 },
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
    /** The address of the person's picture. The icon stands in when there is none or it fails. */
    readonly picture?: string | undefined;
  };

export function Avatar({
  name,
  decorative,
  tint = "cloud",
  size = "md",
  presence,
  picture,
  className,
  ...props
}: AvatarProps): ReactElement {
  const icon = <UserRound aria-hidden="true" className={SIZES[size].icon} strokeWidth={1.9} />;

  return (
    <span {...props} className={cx("relative inline-flex shrink-0 rounded-pill", className)}>
      <span
        {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name })}
        className={cx(
          "relative inline-flex items-center justify-center overflow-hidden rounded-pill text-signal-ink",
          SIZES[size].circle,
          TINTS[tint],
        )}
      >
        {picture === undefined || picture === "" ? (
          icon
        ) : (
          <AvatarPicture key={picture} src={picture} pixels={SIZES[size].pixels}>
            {icon}
          </AvatarPicture>
        )}
      </span>
      {presence !== undefined && <PresenceDot {...presence} onFace className="absolute end-px bottom-px" />}
    </span>
  );
}
