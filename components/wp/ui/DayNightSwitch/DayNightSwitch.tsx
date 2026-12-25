"use client";

import * as Primitive from "@radix-ui/react-switch";
import type { ReactElement } from "react";
import { useWpTheme } from "../ThemeRoot";

const ICON = "size-4 fill-none stroke-current stroke-[1.9]";
// Under the knob in one theme and in sight in the other, so it shows where the knob can go.
const TRACK_ICON = `${ICON} absolute top-5 text-quiet`;

function Sun({ className }: { readonly className: string }): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
    </svg>
  );
}

function Moon({ className }: { readonly className: string }): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z" />
    </svg>
  );
}

/** The sun and moon knob that changes the theme of the whole Workplace. */
export function DayNightSwitch({ label }: { readonly label: string }): ReactElement {
  const { theme, setTheme } = useWpTheme();
  return (
    <Primitive.Root
      aria-label={label}
      checked={theme === "night"}
      onCheckedChange={(night) => {
        setTheme(night ? "night" : "day");
      }}
      className="wp-tap group relative flex h-14 w-23 shrink-0 cursor-pointer rounded-pill bg-surface p-2 shadow-soft outline-head focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Sun className={`${TRACK_ICON} inset-s-4`} />
      <Moon className={`${TRACK_ICON} inset-e-4`} />
      <Primitive.Thumb className="wp-slide relative grid size-10 place-items-center rounded-pill bg-signal-butter text-signal-ink data-[state=checked]:ms-9 data-[state=checked]:rotate-360 data-[state=checked]:bg-room-focus-booths">
        <Sun className={`${ICON} group-data-[state=checked]:hidden`} />
        <Moon className={`${ICON} hidden group-data-[state=checked]:block`} />
      </Primitive.Thumb>
    </Primitive.Root>
  );
}
