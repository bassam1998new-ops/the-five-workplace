import { fireEvent, screen } from "@testing-library/react";
import { beforeAll, onTestFinished, vi } from "vitest";

/** jsdom lays nothing out, so it has neither of these; a popup's list asks for both. */
export function stubPopupLayout(): void {
  beforeAll(() => {
    Element.prototype.scrollIntoView = () => undefined;
    globalThis.ResizeObserver = class {
      observe = (): void => undefined;
      unobserve = (): void => undefined;
      disconnect = (): void => undefined;
    };
  });
}

/** Opens the list of the "Room" select by keyboard and hands back its Lounge row. */
export function openRoomList(): Promise<HTMLElement> {
  fireEvent.keyDown(screen.getByRole("combobox", { name: "Room" }), { key: "Enter" });
  return screen.findByRole("option", { name: "Lounge" });
}

/**
 * jsdom runs no animation; naming one per state is what makes Radix keep a closed part until it is
 * told the animation ended, as a browser does.
 */
export function keepClosingParts(): void {
  const style = document.createElement("style");
  style.textContent =
    '[data-state="open"] { animation-name: wp-rise } [data-state="closed"] { animation-name: wp-leave }';
  document.head.append(style);
  vi.stubGlobal("CSS", { escape: (name: string) => name });
  onTestFinished(() => {
    style.remove();
    vi.unstubAllGlobals();
  });
}
