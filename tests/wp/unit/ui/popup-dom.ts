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
