"use client";

import * as Primitive from "@radix-ui/react-dialog";
import { useRef, type ReactElement, type ReactNode } from "react";
import { cx } from "../cx";
import { IconButton } from "../IconButton";
import { useWpPortal } from "../ThemeRoot";

export interface ModalProps {
  /** Shown at the top, and the name a screen reader gives the popup. */
  readonly title: string;
  /** Names the close button, which shows a cross only. */
  readonly closeLabel: string;
  readonly children: ReactNode;
  /** Buttons that stay in view while the content scrolls. */
  readonly footer?: ReactNode;
  /** The button that opens it. Leave it out when the screen holds `open` itself. */
  readonly trigger?: ReactElement;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
}

/** What Dialog and Sheet share; they differ only in where the box sits and how it arrives. */
export function Modal({
  title,
  closeLabel,
  children,
  footer,
  trigger,
  className,
  ...state
}: ModalProps & { readonly className: string }): ReactElement {
  const portal = useWpPortal();
  const opener = useRef<Element | null>(null);
  return (
    <Primitive.Root {...state}>
      {trigger && <Primitive.Trigger asChild>{trigger}</Primitive.Trigger>}
      <Primitive.Portal container={portal}>
        <Primitive.Overlay className="fixed inset-0 z-50 bg-veil" />
        <Primitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            opener.current = document.activeElement;
          }}
          onCloseAutoFocus={(event) => {
            // Radix only knows the way back to its own trigger.
            if (trigger || !(opener.current instanceof HTMLElement)) return;
            event.preventDefault();
            opener.current.focus();
          }}
          className={cx("fixed z-50 flex flex-col gap-4 bg-surface p-6 text-head shadow-lift", className)}
        >
          <div className="flex items-center gap-3">
            <Primitive.Title className="min-w-0 flex-1 font-head text-title-m wrap-break-word">
              {title}
            </Primitive.Title>
            <Primitive.Close asChild>
              <IconButton label={closeLabel} variant="quiet">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-4 fill-none stroke-current stroke-2"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </IconButton>
            </Primitive.Close>
          </div>
          {/* Reachable by keyboard, so long text with nothing to press in it can still be scrolled. */}
          <div
            data-scroll
            tabIndex={0}
            className="min-h-0 overflow-y-auto overscroll-contain outline-head focus-visible:outline-2"
          >
            {children}
          </div>
          {footer && <div className="flex flex-wrap justify-end gap-2">{footer}</div>}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
