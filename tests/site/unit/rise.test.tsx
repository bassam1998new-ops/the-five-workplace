// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Rise } from "../../../components/site/rise";
import { stubObserver } from "./observer";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("rises once, when it is first seen, and stops watching", () => {
  const { report, watching } = stubObserver();
  render(<Rise data-testid="part">Words</Rise>);
  const risen = (): string | null => screen.getByTestId("part").getAttribute("data-risen");

  report(false);
  expect(risen()).toBe("false");

  report(true);
  expect(risen()).toBe("true");
  expect(watching()).toBe(0);
});

it("is the element the page asks for, with the page's own class", () => {
  stubObserver();
  render(
    <Rise as="ul" className="moods">
      <li>Quiet</li>
    </Rise>,
  );

  expect(screen.getByRole("list").classList.contains("moods")).toBe(true);
});
