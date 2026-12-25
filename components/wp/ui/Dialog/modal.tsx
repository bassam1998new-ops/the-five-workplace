"use client";

import * as Primitive from "@radix-ui/react-dialog";
import { useEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from "react";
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

// A closing popup only fades: what lies under it must already answer a pointer.
const LEAVING = "wp-leave data-[state=closed]:pointer-events-none!";

function Heading({ title, closeLabel }: Pick<ModalProps, "title" | "closeLabel">): ReactElement {
  return (
    <div className="flex items-center gap-3">
      <Primitive.Title className="min-w-0 flex-1 font-head text-title-m wrap-break-word">
        {title}
      </Primitive.Title>
      <Primitive.Close asChild>
        <IconButton label={closeLabel} variant="quiet">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </IconButton>
      </Primitive.Close>
    </div>
  );
}

interface Opener {
  readonly remember: () => void;
  readonly giveBack: (event: Event) => void;
}

/**
 * Radix hands the focus back only once a closing popup has left the page, so it is given back here
 * the moment the popup closes. Some browsers do not focus a pressed button, so the trigger wins over
 * whatever had the focus at the time.
 */
function useOpener(open: boolean, trigger: RefObject<HTMLElement | null>): Opener {
  const opener: RefObject<Element | null> = useRef(null);
  const returned = useRef(false);
  const giveBack = (): void => {
    const target = trigger.current ?? opener.current;
    if (returned.current || !(target instanceof HTMLElement)) return;
    returned.current = true;
    target.focus();
  };
  useEffect(() => {
    // Radix lets go of its focus trap in the same commit, before this runs.
    if (!open) giveBack();
  });
  return {
    remember: () => {
      opener.current = document.activeElement;
      returned.current = false;
    },
    giveBack: (event) => {
      // A second move once the fade ends would pull the focus off wherever the user went meanwhile.
      event.preventDefault();
      giveBack();
    },
  };
}

/** What Dialog and Sheet share; they differ only in where the box sits and how it arrives. */
export function Modal({
  title,
  closeLabel,
  children,
  footer,
  trigger,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
}: ModalProps & { readonly className: string }): ReactElement {
  const portal = useWpPortal();
  const [own, setOwn] = useState(defaultOpen);
  const shown = open ?? own;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const opener = useOpener(shown, triggerRef);
  const change = (next: boolean): void => {
    setOwn(next);
    onOpenChange?.(next);
  };
  return (
    <Primitive.Root open={shown} onOpenChange={change}>
      {trigger && (
        <Primitive.Trigger asChild ref={triggerRef}>
          {trigger}
        </Primitive.Trigger>
      )}
      <Primitive.Portal container={portal}>
        <Primitive.Overlay className={cx("fixed inset-0 z-50 bg-veil", LEAVING)} />
        <Primitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={opener.remember}
          onCloseAutoFocus={opener.giveBack}
          className={cx(
            "fixed z-50 flex flex-col gap-4 bg-surface p-6 text-head shadow-lift",
            // The night shadow hardly shows on the dark page, so a line marks the edge there.
            "in-[.t-night]:inset-ring in-[.t-night]:inset-ring-line",
            LEAVING,
            className,
          )}
        >
          <Heading title={title} closeLabel={closeLabel} />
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
