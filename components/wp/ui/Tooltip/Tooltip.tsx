"use client";

import * as Primitive from "@radix-ui/react-tooltip";
import { useState, type ComponentPropsWithRef, type ReactElement } from "react";
import { wpTokens } from "../../../../lib/wp/design/generated/tokens";
import { useWpPortal } from "../ThemeRoot";

/** Other parts, a menu's opener for one, hand their own button props on to the control. */
export interface TooltipProps extends Omit<ComponentPropsWithRef<"button">, "children"> {
  /**
   * A hint only. A touch screen never shows it, so the control keeps its own name and nothing a
   * person needs is written here alone.
   */
  readonly text: string;
  readonly children: ReactElement;
  readonly defaultOpen?: boolean;
}

const DELAY_MS = Number.parseFloat(wpTokens.motion.duration["tip-delay"]);
const GAP_PX = Number.parseFloat(wpTokens.space["3"]);

export function Tooltip({ text, children, defaultOpen = false, ...control }: TooltipProps): ReactElement {
  const portal = useWpPortal();
  const [open, setOpen] = useState(defaultOpen);
  // The hint would lie over what the control has just opened.
  const expanded = control["aria-expanded"] === true || control["aria-expanded"] === "true";
  if (open && expanded) setOpen(false);
  return (
    <Primitive.Provider delayDuration={DELAY_MS}>
      <Primitive.Root
        open={open && !expanded}
        onOpenChange={(next) => {
          setOpen(next && !expanded);
        }}
      >
        <Primitive.Trigger asChild {...control}>
          {children}
        </Primitive.Trigger>
        <Primitive.Portal container={portal}>
          {/* One line, which wraps only where it would otherwise leave the screen. */}
          <Primitive.Content
            sideOffset={GAP_PX}
            collisionPadding={GAP_PX}
            className="wp-tip z-50 w-max max-w-(--radix-tooltip-content-available-width) rounded-pill bg-toast-bg px-3 py-2 font-ui text-label font-semibold wrap-anywhere text-toast-fg shadow-lift"
          >
            {text}
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </Primitive.Provider>
  );
}
