import { useFocusScopeBranch } from "@radix-ui/react-focus-scope";
import { useSyncExternalStore, type RefCallback } from "react";
import { current, subscribe } from "./store";

let place: HTMLElement | null = null;
const watchers = new Set<() => void>();

function move(next: HTMLElement | null): void {
  place = next;
  for (const watcher of watchers) watcher();
}

function watch(watcher: () => void): () => void {
  watchers.add(watcher);
  return () => {
    watchers.delete(watcher);
  };
}

/** Put inside a popup that holds the focus: its reader can then still get to Undo. */
export function ReachToasts(): null {
  useFocusScopeBranch(
    useSyncExternalStore(
      watch,
      () => place,
      () => null,
    ),
  );
  return null;
}

/**
 * The ref of the element round the toasts. A reader who goes there gets the focus back where it was,
 * on Tab past the end or once the last toast closes. It listens to the page's own events, because
 * Radix portals each toast and React's would pass this element by.
 */
export const holdToasts: RefCallback<HTMLElement> = (element) => {
  if (!element) return;
  let from: HTMLElement | null = null;
  const enter = ({ relatedTarget }: FocusEvent): void => {
    if (relatedTarget instanceof HTMLElement && !element.contains(relatedTarget)) from = relatedTarget;
  };
  // Radix takes Tab for itself while there is more to reach among the toasts.
  const leave = (event: KeyboardEvent): void => {
    if (event.key !== "Tab" || event.defaultPrevented || !from?.isConnected) return;
    event.preventDefault();
    from.focus();
  };
  const stop = subscribe(() => {
    if (current().some((shown) => shown.open)) return;
    if (element.contains(document.activeElement)) from?.focus();
    from = null;
  });
  element.addEventListener("focusin", enter);
  element.addEventListener("keydown", leave);
  move(element);
  return () => {
    stop();
    element.removeEventListener("focusin", enter);
    element.removeEventListener("keydown", leave);
    move(null);
  };
};
