"use client";

import * as Primitive from "@radix-ui/react-dialog";
import {
  useCallback,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { cx } from "../cx";
import { IconButton } from "../IconButton";
import { useWpPortal } from "../ThemeRoot";
import { ReachToasts } from "../Toast/reach";
import { Ask, type Unsaved } from "./ask";
import { NIGHT_EDGE } from "./edge";
import { MoreBelow } from "./more-below";

export interface ModalProps {
  /** Shown at the top, and the name a screen reader gives the popup. */
  readonly title: string;
  /** What a screen reader adds to the title, and the eye sees under it. */
  readonly line?: string | undefined;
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
  /** Pass it only while there is typed text to lose: Escape, the veil and the cross then ask first. */
  readonly unsaved?: Unsaved | undefined;
}

// A closing popup only fades: what lies under it must already answer a pointer.
const LEAVING = "wp-leave data-[state=closed]:pointer-events-none!";

function Heading({
  title,
  line,
  closeLabel,
}: Pick<ModalProps, "title" | "line" | "closeLabel">): ReactElement {
  return (
    <div className="grid gap-1.5">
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
      {line !== undefined && (
        <Primitive.Description className="text-body text-quiet wrap-anywhere">{line}</Primitive.Description>
      )}
    </div>
  );
}

// A press on the veil must not take the focus to the page: it would leave the text.
function stay(event: MouseEvent): void {
  event.preventDefault();
}

interface Opener {
  readonly remember: () => void;
  readonly giveBack: (event: Event) => void;
}

/**
 * Radix only knows the way back to its own trigger, so whatever opened the popup is kept. Some
 * browsers do not focus a pressed button, so a trigger wins over what had the focus at the time.
 */
function useOpener(trigger: RefObject<HTMLElement | null>): Opener {
  const opener: RefObject<Element | null> = useRef(null);
  return {
    remember: () => {
      opener.current = document.activeElement;
    },
    // Radix calls this once the popup has left the page. Sooner, the opener would still be hidden
    // from screen readers and the move would go unheard.
    giveBack: (event) => {
      event.preventDefault();
      const target = trigger.current ?? opener.current;
      // A reader who has gone elsewhere during the fade is not pulled back.
      if (document.activeElement === document.body && target instanceof HTMLElement) target.focus();
    },
  };
}

function useClosing({ open, defaultOpen = false, onOpenChange, unsaved }: Partial<ModalProps>) {
  const [own, setOwn] = useState(defaultOpen);
  const [asking, setAsking] = useState(false);
  const shown = open ?? own;
  if (asking && !(shown && unsaved)) setAsking(false);
  const close = (next: boolean): void => {
    setAsking(false);
    setOwn(next);
    onOpenChange?.(next);
  };
  return {
    shown,
    asking,
    keep: (): void => {
      setAsking(false);
    },
    discard: (): void => {
      close(false);
    },
    // A second Escape, or press on the veil, goes back to the text rather than throwing it away.
    change: (next: boolean): void => {
      if (next || !unsaved) close(next);
      else setAsking((was) => !was);
    },
  };
}

interface Typing {
  readonly box: RefObject<HTMLDivElement | null>;
  readonly remember: (event: FocusEvent<HTMLElement>) => void;
  readonly goBack: () => void;
}

/**
 * Where the reader was typing. It cannot be read when the question is asked: a press on the cross
 * or the veil has moved the focus off the text by then.
 */
function useTyping(): Typing {
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLElement | null>(null);
  return {
    box,
    // The box takes the focus on the way past it by keyboard, which must not lose the field.
    remember: (event) => {
      if (event.target !== event.currentTarget) field.current = event.target;
    },
    goBack: useCallback(() => {
      (field.current?.isConnected ? field.current : box.current)?.focus();
    }, []),
  };
}

/** What Dialog and Sheet share; they differ only in where the box sits and how it arrives. */
export function Modal({
  title,
  line,
  closeLabel,
  children,
  footer,
  trigger,
  className,
  unsaved,
  ...held
}: ModalProps & { readonly className: string }): ReactElement {
  const portal = useWpPortal();
  const { shown, asking, keep, discard, change } = useClosing({ ...held, unsaved });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const opener = useOpener(triggerRef);
  const { box, remember, goBack } = useTyping();
  return (
    <Primitive.Root open={shown} onOpenChange={change}>
      {trigger && (
        <Primitive.Trigger asChild ref={triggerRef}>
          {trigger}
        </Primitive.Trigger>
      )}
      <Primitive.Portal container={portal}>
        <Primitive.Overlay className={cx("fixed inset-0 z-50 bg-veil", LEAVING)} onMouseDown={stay} />
        <Primitive.Content
          {...(line === undefined && { "aria-describedby": undefined })}
          onOpenAutoFocus={opener.remember}
          onCloseAutoFocus={opener.giveBack}
          className={cx(
            "wp-popup fixed z-50 flex flex-col gap-4 bg-surface p-6 text-head shadow-lift",
            NIGHT_EDGE,
            LEAVING,
            className,
          )}
        >
          <ReachToasts />
          <Heading title={title} line={line} closeLabel={closeLabel} />
          {/* Reachable by keyboard, so long text with nothing to press in it can still be scrolled. */}
          <div
            data-scroll
            ref={box}
            onFocus={remember}
            tabIndex={0}
            className="min-h-0 scroll-pb-8 overflow-y-auto overscroll-contain wp-ring"
          >
            {children}
            <MoreBelow />
          </div>
          {asking && unsaved ? (
            <Ask {...unsaved} onKeep={keep} onDiscard={discard} goBack={goBack} />
          ) : (
            footer && <div className="flex flex-wrap justify-end gap-2">{footer}</div>
          )}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
