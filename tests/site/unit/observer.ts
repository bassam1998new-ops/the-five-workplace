import { act } from "@testing-library/react";
import { vi } from "vitest";

/** jsdom lays nothing out, so the test says when an element is on screen. */
export function stubObserver(): { report: (isIntersecting: boolean) => void; watching: () => number } {
  const live = new Set<(entries: unknown[]) => void>();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      private readonly callback: (entries: unknown[]) => void;
      constructor(callback: (entries: unknown[]) => void) {
        this.callback = callback;
      }
      observe = (): void => void live.add(this.callback);
      disconnect = (): void => void live.delete(this.callback);
    },
  );
  return {
    report: (isIntersecting) => {
      act(() => {
        for (const callback of live) callback([{ isIntersecting }]);
      });
    },
    watching: () => live.size,
  };
}
