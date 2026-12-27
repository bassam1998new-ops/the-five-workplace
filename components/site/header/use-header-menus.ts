import { useEffect, type RefObject } from "react";

export type MenuId = "menu" | "prod";

interface DismissMenuOptions {
  readonly openMenu: MenuId | null;
  readonly navRef: RefObject<HTMLElement | null>;
  readonly lastTriggerRef: RefObject<HTMLButtonElement | null>;
  readonly onClose: () => void;
}

function isVisible(button: HTMLButtonElement | null): button is HTMLButtonElement {
  return button !== null && window.getComputedStyle(button).display !== "none";
}

function findTriggerToFocus(
  openMenu: MenuId,
  nav: HTMLElement | null,
  lastTrigger: HTMLButtonElement | null,
): HTMLButtonElement | null {
  if (isVisible(lastTrigger)) return lastTrigger;
  if (nav === null) return lastTrigger;
  const triggers = [...nav.querySelectorAll<HTMLButtonElement>(`[data-menu-trigger="${openMenu}"]`)];
  return triggers.find(isVisible) ?? lastTrigger ?? triggers[0] ?? null;
}

/** Closes the open header menu on outside clicks or Escape, restoring focus to its trigger. */
export function useDismissMenu({ openMenu, navRef, lastTriggerRef, onClose }: DismissMenuOptions): void {
  useEffect(() => {
    if (openMenu === null) return;

    const handleClick = (event: MouseEvent): void => {
      const { target } = event;
      if (!(target instanceof Element)) return;
      const hit = target.closest("[data-menu-card], [data-menu-trigger]");
      if (hit === null || !(navRef.current?.contains(hit) ?? false)) onClose();
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") return;
      const returnTarget = findTriggerToFocus(openMenu, navRef.current, lastTriggerRef.current);
      onClose();
      returnTarget?.focus();
    };

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu, navRef, lastTriggerRef, onClose]);
}
