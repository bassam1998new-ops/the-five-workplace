"use client";

import * as Primitive from "@radix-ui/react-toast";
import { useState, useSyncExternalStore, type CSSProperties, type ReactElement } from "react";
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
      className="wp-rise wp-leave relative flex items-center gap-4 overflow-hidden rounded-tile bg-toast-bg px-5 py-3 text-body text-toast-fg shadow-lift"
    >
      <Primitive.Title className="min-w-0 flex-1 wrap-anywhere">{shown.text}</Primitive.Title>
      {shown.undo && (
        <Primitive.Action
          altText={undoLabel}
          onClick={() => {
            takeBack(shown.id);
          }}
          className="wp-tap shrink-0 cursor-pointer rounded-pill px-2 py-1 text-body font-semibold underline outline-current focus-visible:outline-2"
        >
          {undoLabel}
        </Primitive.Action>
      )}
      <span
        aria-hidden="true"
        data-paused={paused || undefined}
        style={{ "--wp-drain": `${String(ms)}ms` } as CSSProperties}
        className="wp-drain absolute inset-x-0 bottom-0 h-1 origin-left bg-current opacity-40 rtl:origin-right"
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
      {/* Known limit: while a Dialog or Sheet is open, its focus trap keeps the keyboard from Undo. */}
      {/* The list's name carries the key that jumps to it, the quick way to Undo by keyboard. */}
      <Primitive.Viewport
        label={`${label} ({hotkey})`}
        className="pointer-events-auto fixed inset-x-0 bottom-0 z-60 mx-auto flex w-[min(28rem,100%)] flex-col gap-2 p-4 outline-head empty:hidden focus-visible:outline-2 focus-visible:-outline-offset-2"
      />
    </Primitive.Provider>
  );
}
