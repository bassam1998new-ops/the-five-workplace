// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Dialog, Sheet, ThemeRoot } from "../../../../components/wp/ui";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

interface Watched {
  root: unknown;
  report: (isIntersecting: boolean) => void;
}

/** jsdom lays nothing out, so the test says whether the end of the text is in view. */
function stubObserver(): Watched {
  const watched: Watched = { root: null, report: () => undefined };
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(report: (entries: unknown[]) => void, options: { root: unknown }) {
        watched.root = options.root;
        watched.report = (isIntersecting) => {
          act(() => {
            report([{ isIntersecting }]);
          });
        };
      }
      observe = (): void => undefined;
      disconnect = (): void => undefined;
    },
  );
  return watched;
}

const show = (Popup: typeof Dialog): { box: HTMLElement; fade: HTMLElement } => {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <Popup title="Notes" closeLabel="Close" defaultOpen>
        Text only
      </Popup>
    </ThemeRoot>,
  );
  const dialog = screen.getByRole("dialog");
  const box = dialog.querySelector<HTMLElement>("[data-scroll]") ?? dialog;
  return { box, fade: box.querySelector<HTMLElement>("[data-fade]") ?? dialog };
};

it.each([
  ["Dialog", Dialog],
  ["Sheet", Sheet],
])("%s fades its bottom edge only while there is more below", (_, Popup) => {
  const watched = stubObserver();
  const { box, fade } = show(Popup);
  expect(watched.root).toBe(box);
  expect("more" in fade.dataset).toBe(false);

  watched.report(false);
  expect("more" in fade.dataset).toBe(true);

  watched.report(true);
  expect("more" in fade.dataset).toBe(false);
});

it("lets presses through, says nothing and leaves text with nothing to press reachable by keyboard", () => {
  const { box, fade } = show(Dialog);

  expect([...fade.classList]).toEqual(expect.arrayContaining(["pointer-events-none", "opacity-0"]));
  expect(fade.getAttribute("aria-hidden")).toBe("true");
  expect(fade.textContent).toBe("");
  box.focus();
  expect(document.activeElement).toBe(box);
  expect(box.tabIndex).toBe(0);
});
