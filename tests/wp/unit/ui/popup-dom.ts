import { fireEvent, screen } from "@testing-library/react";
import { beforeAll } from "vitest";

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
