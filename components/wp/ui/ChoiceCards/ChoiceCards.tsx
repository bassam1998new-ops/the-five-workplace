"use client";

import * as Primitive from "@radix-ui/react-radio-group";
import { useId, type ReactElement, type ReactNode } from "react";
import { cx } from "../cx";

const TINTS = { lilac: "bg-room-focus-booths", butter: "bg-signal-butter" };

interface Choice {
  readonly value: string;
  readonly title: string;
  readonly detail?: string;
  /** Drawn on the card and hidden from screen readers, which have the title. */
  readonly icon?: ReactNode;
  /** The colour behind the icon. */
  readonly tint?: keyof typeof TINTS;
  readonly disabled?: boolean;
}

export interface ChoiceCardsProps {
  /** Names the group for a screen reader. */
  readonly label: string;
  readonly choices: readonly Choice[];
  /** Null while nothing is chosen. */
  readonly value: string | null;
  readonly onValueChange: (value: string) => void;
  readonly className?: string;
}

/** Pick one of a few cards that stand beside each other. */
export function ChoiceCards({ label, choices, className, ...props }: ChoiceCardsProps): ReactElement {
  const id = useId();
  return (
    <Primitive.Root
      {...props}
      aria-label={label}
      className={cx("grid auto-cols-fr grid-flow-col gap-2.5", className)}
    >
      {choices.map(({ value, title, detail, icon, tint = "lilac", disabled = false }) => (
        <Primitive.Item
          key={value}
          value={value}
          disabled={disabled}
          aria-labelledby={`${id}-${value}-title`}
          {...(detail !== undefined && { "aria-describedby": `${id}-${value}-detail` })}
          className="group wp-press flex cursor-pointer flex-col items-start gap-3.75 rounded-menu bg-surface2 p-5 text-start inset-ring-head wp-ring disabled:cursor-default disabled:opacity-40 data-[state=checked]:inset-ring-3"
        >
          {icon !== undefined && (
            <span
              aria-hidden="true"
              className={cx(
                "grid size-13 place-items-center rounded-row text-signal-ink [&>svg]:size-5",
                TINTS[tint],
              )}
            >
              {icon}
            </span>
          )}
          <span className="min-w-0 wrap-anywhere">
            <span id={`${id}-${value}-title`} className="block font-semibold text-head">
              {title}
            </span>
            {detail !== undefined && (
              <span id={`${id}-${value}-detail`} className="block text-label text-quiet">
                {detail}
              </span>
            )}
          </span>
          <span
            aria-hidden="true"
            className="size-6.75 rounded-pill inset-ring-[2.5px] inset-ring-surface3 group-data-[state=checked]:inset-ring-9 group-data-[state=checked]:inset-ring-head"
          />
        </Primitive.Item>
      ))}
    </Primitive.Root>
  );
}
