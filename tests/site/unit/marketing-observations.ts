import { fireEvent, screen } from "@testing-library/react";
import type { Metadata } from "next";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect } from "vitest";

export const documentOf = (markup: string): Document => new DOMParser().parseFromString(markup, "text/html");

interface EditorialObservation {
  readonly mainCount: number;
  readonly h1Count: number;
  readonly title: string | null | undefined;
  readonly robots: Metadata["robots"];
  readonly hasDescription: boolean;
  readonly interactiveCount: number;
}

/** All editorial pages share the same read-only structure and indexing contract. */
export function editorialPage(
  element: ReactElement,
  meta: Metadata,
): {
  readonly document: Document;
  readonly observed: EditorialObservation;
} {
  const document = documentOf(renderToStaticMarkup(element));
  return {
    document,
    observed: {
      mainCount: document.querySelectorAll("main").length,
      h1Count: document.querySelectorAll("main h1").length,
      title: document.querySelector("main h1")?.textContent,
      robots: meta.robots,
      hasDescription: Boolean(meta.description),
      interactiveCount: document.querySelectorAll("main form, main input, main button").length,
    },
  };
}

export function expectedEditorialPage(title: string): EditorialObservation {
  return {
    mainCount: 1,
    h1Count: 1,
    title,
    robots: { index: false, follow: false },
    hasDescription: true,
    interactiveCount: 0,
  };
}

/** No path belongs to two groups, and no two pages share a title or a description. */
export function expectOwnRoutes(
  groups: readonly (readonly string[])[],
  pages: readonly { readonly meta: Metadata }[],
): void {
  for (const values of [
    groups.flat(),
    pages.map(({ meta }) => meta.title),
    pages.map(({ meta }) => meta.description),
  ]) {
    expect(new Set(values).size).toBe(values.length);
  }
}

/** Observe the matching and empty FAQ states before the caller checks its own navigation and clears the search. */
export function filterHelpAnswers(): {
  readonly input: HTMLElement;
  readonly observed: {
    readonly matchingCall: boolean;
    readonly unrelatedLeave: HTMLElement | null;
    readonly noAnswer: boolean;
  };
} {
  const input = screen.getByRole("searchbox", { name: "Search the answers" });
  fireEvent.change(input, { target: { value: "call Free" } });
  const matchingCall = Boolean(screen.getByText("How many people fit in a call?"));
  const unrelatedLeave = screen.queryByText("How do I leave?");
  fireEvent.change(input, { target: { value: "zzzzzzz" } });
  const noAnswer = Boolean(screen.getByText(/No answer with those words/u));
  return { input, observed: { matchingCall, unrelatedLeave, noAnswer } };
}
