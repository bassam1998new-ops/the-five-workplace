"use client";

import * as Primitive from "@radix-ui/react-tooltip";
import type { ReactElement } from "react";
import { useWpPortal } from "../ThemeRoot";

export interface TooltipProps {
  /**
   * A hint only. A touch screen never shows it, so the control keeps its own name and nothing a
   * person needs is written here alone.
   */
  readonly text: string;
  readonly children: ReactElement;
  readonly defaultOpen?: boolean;
}

export function Tooltip({ text, children, defaultOpen = false }: TooltipProps): ReactElement {
  const portal = useWpPortal();
  return (
    <Primitive.Provider delayDuration={400}>
      <Primitive.Root defaultOpen={defaultOpen}>
        <Primitive.Trigger asChild>{children}</Primitive.Trigger>
        <Primitive.Portal container={portal}>
          <Primitive.Content
            sideOffset={8}
            collisionPadding={8}
            className="wp-rise z-50 max-w-64 rounded-inner bg-toast-bg px-3 py-2 text-label text-toast-fg shadow-lift"
          >
            {text}
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </Primitive.Provider>
  );
}
