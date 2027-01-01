"use client";

import * as Primitive from "@radix-ui/react-dropdown-menu";
import { Fragment, type ReactElement, type ReactNode } from "react";
import { cx } from "../cx";
import { NIGHT_EDGE } from "../Dialog/edge";
import { useWpPortal } from "../ThemeRoot";

interface MenuItem {
  readonly label: string;
  readonly onSelect: () => void;
  readonly disabled?: boolean;
  /** Drawn before the words and hidden from screen readers, which have the words. */
  readonly icon?: ReactNode;
  /** It deletes or ends something: red, under a line of its own. */
  readonly danger?: boolean;
}

export interface MenuProps {
  /** The button that opens it. Its name is also the menu's name. */
  readonly trigger: ReactElement;
  readonly items: readonly MenuItem[];
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
}

export function Menu({ trigger, items, ...state }: MenuProps): ReactElement {
  const portal = useWpPortal();
  return (
    <Primitive.Root {...state}>
      <Primitive.Trigger asChild>{trigger}</Primitive.Trigger>
      <Primitive.Portal container={portal}>
        <Primitive.Content
          loop
          align="start"
          sideOffset={8}
          className={cx(
            "wp-popup wp-rise z-50 max-h-(--radix-dropdown-menu-content-available-height) max-w-[min(20rem,var(--radix-dropdown-menu-content-available-width))] min-w-48 overflow-y-auto rounded-menu bg-surface p-2 text-head shadow-lift",
            NIGHT_EDGE,
          )}
        >
          {items.map((item) => (
            <Fragment key={item.label}>
              {item.danger && <Primitive.Separator className="my-0.5 border-t border-line" />}
              <Primitive.Item
                disabled={item.disabled ?? false}
                onSelect={item.onSelect}
                className={cx(
                  "flex min-h-row-h cursor-pointer items-center gap-3 rounded-row px-4 py-2 text-body wrap-anywhere wp-ring-inside data-disabled:cursor-default data-disabled:opacity-40 data-highlighted:bg-tint pointer-coarse:min-h-row-h-touch",
                  item.danger && "text-danger-text",
                )}
              >
                {item.icon && (
                  <span aria-hidden="true" className="shrink-0">
                    {item.icon}
                  </span>
                )}
                {item.label}
              </Primitive.Item>
            </Fragment>
          ))}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
