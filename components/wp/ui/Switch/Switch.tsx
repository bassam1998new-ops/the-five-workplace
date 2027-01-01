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
        "wp-tap inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-pill bg-surface2 p-0.75 wp-ring",
        "disabled:cursor-default disabled:opacity-40",
        "data-[state=checked]:bg-cta-bg in-[.wp-popup]:bg-surface3 in-[.wp-popup]:data-[state=checked]:bg-signal-on",
        className,
      )}
    >
      {/* A margin, not a shift: it runs toward the end of the line in both directions. */}
      <Primitive.Thumb className="wp-slide size-5.5 rounded-pill bg-signal-paper shadow-soft data-[state=checked]:ms-5 data-[state=checked]:bg-cta-fg in-[.wp-popup]:data-[state=checked]:bg-signal-paper" />
    </Primitive.Root>
  );
}
