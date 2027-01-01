"use client";

import * as Primitive from "@radix-ui/react-toast";
import { useState, useSyncExternalStore, type CSSProperties, type ReactElement } from "react";
import { holdToasts } from "./reach";
import { close, current, NO_TOASTS, subscribe, takeBack, type ShownToast } from "./store";

const DEFAULT_MS = 5000;

export interface ToasterProps {
  /** Names the list of toasts, and is read before each new one. */
  readonly label: string;
  readonly undoLabel: string;
}

function Toast({ shown, undoLabel }: { shown: ShownToast; undoLabel: string }): ReactElement {
  const [paused, setPaused] = useState(false);
  const ms = shown.ms ?? DEFAULT_MS;
  return (
    <Primitive.Root
      open={shown.open}
      duration={ms}
      onOpenChange={() => {
        close(shown.id);
      }}
      onPause={() => {
        setPaused(true);
      }}
      onResume={() => {
        setPaused(false);
      }}
      className="wp-rise wp-leave relative mx-auto flex w-fit max-w-full items-center gap-3 rounded-card bg-toast-bg px-6 pt-3 pb-4 text-body font-semibold text-toast-fg shadow-lift has-[button]:pe-3"
    >
      <Primitive.Title className="min-w-0 flex-1 wrap-anywhere">{shown.text}</Primitive.Title>
      {shown.undo && (
        <Primitive.Action
          altText={undoLabel}
          onClick={() => {
            takeBack(shown.id);
          }}
          className="wp-tap h-8.5 shrink-0 cursor-pointer rounded-pill bg-signal-paper/18 px-3.75 outline-current focus-visible:outline-2"
        >
          {undoLabel}
        </Primitive.Action>
      )}
      <span
        aria-hidden="true"
        data-paused={paused || undefined}
        style={{ "--wp-drain": `${String(ms)}ms` } as CSSProperties}
        className="wp-drain absolute inset-x-5 bottom-1.25 h-0.5 origin-left rounded-pill bg-current opacity-35 rtl:origin-right"
      />
    </Primitive.Root>
  );
}

/** Put one inside the ThemeRoot; `toast()` then shows from anywhere. */
export function Toaster({ label, undoLabel }: ToasterProps): ReactElement {
  const toasts = useSyncExternalStore(subscribe, current, () => NO_TOASTS);
  return (
    <Primitive.Provider label={label} swipeDirection="down">
      {toasts.map((shown) => (
        <Toast key={shown.id} shown={shown} undoLabel={undoLabel} />
      ))}
      <div ref={holdToasts}>
        {/* The list's name carries the key that jumps to it, the quick way to Undo by keyboard. */}
        <Primitive.Viewport
          label={`${label} ({hotkey})`}
          className="pointer-events-auto fixed inset-x-0 bottom-0 z-60 mx-auto flex w-[min(28rem,100%)] flex-col gap-2 p-4 wp-ring-inside empty:hidden"
        />
      </div>
    </Primitive.Provider>
  );
}
