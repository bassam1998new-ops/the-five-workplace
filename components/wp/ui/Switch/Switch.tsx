"use client";

import * as Primitive from "@radix-ui/react-switch";
import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

/** The caller names it with a label or `aria-label`. */
export function Switch({ className, ...props }: ComponentProps<typeof Primitive.Root>): ReactElement {
  return (
    <Primitive.Root
      {...props}
      className={cx(
        "wp-tap inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-pill bg-surface2 p-0.75 outline-head",
        "focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-40",
        "data-[state=checked]:bg-cta-bg",
        className,
      )}
    >
      {/* A margin, not a shift: it runs toward the end of the line in both directions. */}
      <Primitive.Thumb className="wp-slide size-5.5 rounded-pill bg-signal-paper shadow-soft data-[state=checked]:ms-5 data-[state=checked]:bg-cta-fg" />
    </Primitive.Root>
  );
}
