"use client";

import * as Primitive from "@radix-ui/react-checkbox";
import type { ComponentProps, ReactElement } from "react";
import { cx } from "../cx";

/** The caller names it with a label or `aria-label`. */
export function Checkbox({ className, ...props }: ComponentProps<typeof Primitive.Root>): ReactElement {
  return (
    <Primitive.Root
      {...props}
      className={cx(
        "wp-tap grid size-6 shrink-0 cursor-pointer place-items-center rounded-lg border-2 border-quiet outline-head",
        "focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-40",
        "data-[state=checked]:border-cta-bg data-[state=checked]:bg-cta-bg data-[state=checked]:text-cta-fg",
        className,
      )}
    >
      <Primitive.Indicator className="wp-pop">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-3">
          <path d="M5 13l4 4L19 7" />
        </svg>
      </Primitive.Indicator>
    </Primitive.Root>
  );
}
