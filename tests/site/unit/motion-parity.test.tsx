// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import postcss, { type Root } from "postcss";
import { afterEach, expect, it, vi } from "vitest";
import { OfficeDoor } from "../../../components/site/product-pages/additional/StartPage";
import { OfficeWalkExample } from "../../../components/site/product-pages/examples/OfficeWalkExample";
import { ReportExample } from "../../../components/site/product-pages/examples/ReportExample";
import { TaskExample } from "../../../components/site/product-pages/examples/TaskExample";

function stubPlayback(reduced = false) {
  const media = Object.assign(new EventTarget(), { matches: reduced });
  const observed = new Map<Element, (entries: { isIntersecting: boolean }[]) => void>();
  vi.stubGlobal("matchMedia", () => media);
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      private target: Element | undefined;
      private readonly callback: (entries: { isIntersecting: boolean }[]) => void;
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        this.callback = callback;
      }
      observe(target: Element): void {
        this.target = target;
        observed.set(target, this.callback);
      }
      disconnect(): void {
        if (this.target) observed.delete(this.target);
      }
    },
  );
  vi.useFakeTimers();
  return {
    targets: () => [...observed.keys()],
    report: (isIntersecting: boolean) => {
      act(() => {
        for (const callback of observed.values()) callback([{ isIntersecting }]);
      });
    },
    reduce: (next: boolean) => {
      act(() => {
        media.matches = next;
        media.dispatchEvent(new Event("change"));
      });
    },
  };
}

function elapsed(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function element(container: HTMLElement, selector: string): HTMLElement {
  const found = container.querySelector<HTMLElement>(selector);
  expect(found).not.toBeNull();
  if (!found) throw new Error(`Missing example element: ${selector}`);
  return found;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("walks before each conversation for its actual distance and waits at the destination", () => {
  const playback = stubPlayback();
  const { container } = render(
    <OfficeWalkExample>
      <div />
    </OfficeWalkExample>,
  );
  playback.report(true);
  const walker = element(container, ".me");
  expect(walker.style.getPropertyValue("--t")).toBe("0ms");
  expect(container.querySelector(".tk2")).toBeNull();
  act(() => {
    vi.advanceTimersToNextFrame();
  });
  act(() => {
    vi.advanceTimersToNextFrame();
  });
  expect(walker.classList.contains("go")).toBe(true);
  expect(walker.style.getPropertyValue("--t")).toBe("600ms");
  expect(element(container, ".wk").style.getPropertyValue("--pd")).toBe("480ms");
  elapsed(599);
  expect(container.querySelector(".tk2")).toBeNull();
  elapsed(1);
  expect(screen.getByText("Maya")).toBeDefined();
  expect(walker.classList.contains("go")).toBe(false);

  elapsed(3399);
  expect(screen.getByText("Maya")).toBeDefined();
  elapsed(1);
  expect(container.querySelector(".tk2")).toBeNull();
  elapsed(600);
  expect(screen.getByText("Meeting room")).toBeDefined();

  elapsed(2600 + 600);
  expect(screen.getByText("Lina")).toBeDefined();
  elapsed(3200);
  expect(container.querySelector(".tk2")).toBeNull();
  expect(Number.parseFloat(walker.style.getPropertyValue("--t"))).toBeCloseTo(1166.5, 1);
  expect(element(container, ".wk").style.getPropertyValue("--pd")).toBe("800ms");
  elapsed(1165);
  expect(container.querySelector(".tk2")).toBeNull();
  elapsed(2);
  expect(screen.getByText("Atlas, your agent")).toBeDefined();

  playback.report(false);
  elapsed(30000);
  expect(screen.getByText("Atlas, your agent")).toBeDefined();
  expect(walker.classList.contains("go")).toBe(false);
});

it("types exactly one character every 45ms and reveals the result after the final character", () => {
  const playback = stubPlayback();
  const { container } = render(<TaskExample />);
  const typed = () => element(container, ".big-in span").textContent;
  const result = () => element(container, ".res");
  const phrases = [
    "Send the client deck to Omar on Friday",
    "Test the new phone menu with Sara tomorrow",
    "Welcome the new hire with Maya on Monday",
  ] as const;
  playback.report(true);
  for (const phrase of phrases) {
    expect(typed()).toBe("");
    expect(result().hidden).toBe(true);
    elapsed(44);
    expect(typed()).toBe("");
    elapsed(1);
    expect(typed()).toBe(phrase[0]);
    elapsed((phrase.length - 1) * 45 - 1);
    expect(typed()).toBe(phrase.slice(0, -1));
    expect(result().hidden).toBe(true);
    elapsed(1);
    expect(typed()).toBe(phrase);
    expect(result().hidden).toBe(false);
    elapsed(6200 - phrase.length * 45);
  }
  playback.report(false);
  elapsed(30000);
  expect(typed()).toBe(phrases[0]);
  expect(result().hidden).toBe(false);
});

it("shows complete static examples for reduced motion and cancels visible timers on preference change", () => {
  const playback = stubPlayback(true);
  const { container } = render(
    <>
      <OfficeWalkExample>
        <div />
      </OfficeWalkExample>
      <TaskExample />
    </>,
  );
  playback.report(true);
  elapsed(30000);
  expect(screen.getByText("Maya")).toBeDefined();
  expect(element(container, ".res").hidden).toBe(false);
  expect(element(container, ".big-in span").textContent).toBe("Send the client deck to Omar on Friday");

  playback.reduce(false);
  elapsed(90);
  expect(element(container, ".big-in span").textContent).toBe("Se");
  playback.reduce(true);
  elapsed(30000);
  expect(screen.getByText("Maya")).toBeDefined();
  expect(element(container, ".me").classList.contains("go")).toBe(false);
  expect(element(container, ".res").hidden).toBe(false);
  expect(element(container, ".big-in span").textContent).toBe("Send the client deck to Omar on Friday");
});

it("observes the report card itself and retains that observed chart when the question changes", () => {
  const playback = stubPlayback();
  render(<ReportExample />);
  const chart = screen.getByRole("group", { name: "Illustrated report" });
  expect(playback.targets()).toEqual([chart]);
  playback.report(true);
  elapsed(5199);
  expect(chart.textContent).toContain("16 this week, 11 fewer than last week");
  elapsed(1);
  expect(screen.getByRole("group", { name: "Illustrated report" })).toBe(chart);
  expect(chart.textContent).toContain("You have 5 open tasks");
  elapsed(5200);
  expect(chart.textContent).toContain("Employee Portal, at 57%");
  playback.report(false);
  elapsed(30000);
  expect(chart.textContent).toContain("Employee Portal, at 57%");
});

it("restarts only the name sign while typing a company name", () => {
  const view = render(<OfficeDoor company="" />);
  const before = screen.getByText("Your company");
  view.rerender(<OfficeDoor company="Example Office" />);
  expect(before.isConnected).toBe(false);
  expect(screen.getByText("Example Office").className).toBe("sign");
  expect(screen.getByRole("img", { name: "Dina waves from an open doorway" })).toBeDefined();
});

function values(root: Root, selector: string, property: string): string[] {
  const result: string[] = [];
  root.walkRules(selector, (rule) => {
    rule.walkDecls(property, (decl) => {
      result.push(decl.value);
    });
  });
  return result;
}

it("keeps the frozen example heights, white task receipt, and all four floor fill colors", () => {
  const css = postcss.parse(readFileSync("components/site/product-pages/product-content.css", "utf8"));
  const frozen = postcss.parse(readFileSync("prototype/marketing/site.css", "utf8"));
  expect(values(css, ":where(.site-product-content) .task-example", "min-height")).toEqual(
    values(frozen, "#tk", "min-height"),
  );
  expect(values(css, ":where(.site-product-content) .task-example .res", "background")).toEqual(
    values(frozen, "#tk .res", "background"),
  );
  expect(values(css, ":where(.site-product-content) .report-example .crd", "min-height")).toEqual(
    values(frozen, "#rr", "min-height"),
  );

  const fills = (root: Root, name: string): string[] => {
    const rules: string[] = [];
    root.walkAtRules("keyframes", (at) => {
      if (at.params !== name) return;
      at.walkRules((rule) => {
        rule.walkDecls("fill", (decl) => {
          rules.push(`${rule.selector.replace(/\s/gu, "")}:${decl.value.toLowerCase()}`);
        });
      });
    });
    return rules;
  };
  expect(fills(css, "wp-site-floors")).toEqual(fills(frozen, "floors"));
  expect(values(css, ":where(.site-product-content) .floor .g", "animation")).toEqual([
    "wp-site-floors 20s infinite",
  ]);
  expect(values(css, ":where(.site-product-content) .wk .me.go svg", "animation")).toEqual([
    "wp-site-step 0.34s infinite alternate ease-in-out",
  ]);
  let scrollPreference: string | undefined;
  css.walkAtRules("media", (media) => {
    media.walkRules("html:has(.site-product-content)", (rule) => {
      rule.walkDecls("scroll-behavior", (decl) => {
        if (decl.value === "smooth") scrollPreference = media.params;
      });
    });
  });
  expect(scrollPreference).toBe("(prefers-reduced-motion: no-preference)");

  const additional = postcss.parse(
    readFileSync("components/site/product-pages/additional/additional-content.css", "utf8"),
  );
  expect(values(additional, ":where(.site-product-content) .solo .sign", "animation")).toEqual([
    "wp-site-sign-pop 0.5s cubic-bezier(0.3, 1.8, 0.5, 1)",
  ]);
});
