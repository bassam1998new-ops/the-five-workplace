// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { DayNightSwitch, SegmentedPill, ThemeRoot } from "../../../../components/wp/ui";
import { wpTokens } from "../../../../lib/wp/design/generated/tokens";
import { contrast } from "../design/wcag";
import * as dayNightStories from "../../../../components/wp/ui/DayNightSwitch/DayNightSwitch.stories";
import * as pillStories from "../../../../components/wp/ui/SegmentedPill/SegmentedPill.stories";
import * as tabsStories from "../../../../components/wp/ui/Tabs/Tabs.stories";

afterEach(cleanup);

const OPTIONS = ["day", "week", "month"].map((value) => ({ value, label: value }));

// Right is forward in English and backward in Arabic, and both ends wrap round.
it.each([
  ["ltr", "day", "ArrowRight", "week"],
  ["ltr", "month", "ArrowRight", "day"],
  ["rtl", "day", "ArrowLeft", "week"],
  ["rtl", "day", "ArrowRight", "month"],
] as const)("moves the choice in %s from %s with %s to %s", async (dir, from, key, to) => {
  const pick = vi.fn();
  render(
    <ThemeRoot theme="day" dir={dir}>
      <SegmentedPill label="Range" options={OPTIONS} value={from} onValueChange={pick} />
    </ThemeRoot>,
  );
  const chosen = screen.getByRole("radio", { name: from });
  chosen.focus();
  fireEvent.keyDown(chosen, { key });

  await waitFor(() => {
    expect(pick).toHaveBeenCalledWith(to);
  });
});

it("puts the thumb on the chosen option and drops it when nothing matches", () => {
  const { container, rerender } = render(
    <SegmentedPill label="Range" options={OPTIONS} value="week" onValueChange={vi.fn()} />,
  );
  expect(container.querySelector<HTMLElement>(".wp-thumb")?.style.getPropertyValue("--wp-thumb-at")).toBe(
    "1",
  );

  rerender(<SegmentedPill label="Range" options={OPTIONS} value="year" onValueChange={vi.fn()} />);
  expect(container.querySelector(".wp-thumb")).toBeNull();
});

it("shows the panel of the tab that was picked", () => {
  const { SecondOpen, FirstOpen } = composeStories(tabsStories, preview);
  render(<FirstOpen />);
  expect(screen.getByRole("tabpanel").textContent).toBe("2 here now");
  fireEvent.mouseDown(screen.getByRole("tab", { name: "Rooms · 8" }), { button: 0 });
  expect(screen.getByRole("tabpanel").textContent).toBe("6 seats");
  cleanup();

  render(<SecondOpen />);
  expect(screen.getByRole("tab", { selected: true }).textContent).toBe("Rooms · 8");
});

it.each([
  ["tab", composeStories(tabsStories, preview).Focused],
  ["switch", composeStories(dayNightStories, preview).Focused],
])("puts keyboard focus on the %s in its Focused story", async (role, Story) => {
  const { container } = render(<Story />);
  await Story.play?.({ canvasElement: container });

  expect(document.activeElement?.getAttribute("role")).toBe(role);
  expect(document.activeElement?.classList.contains("focus-visible:outline-2")).toBe(true);
});

it("turns the whole Workplace to night and back", () => {
  const { container } = render(
    <ThemeRoot theme="day" dir="ltr">
      <DayNightSwitch label="Night mode" />
    </ThemeRoot>,
  );
  const knob = screen.getByRole("switch", { name: "Night mode" });
  fireEvent.click(knob);
  expect([container.firstElementChild?.className, knob.getAttribute("aria-checked")]).toStrictEqual([
    "wp t-night",
    "true",
  ]);
  fireEvent.click(knob);
  expect(container.firstElementChild?.className).toBe("wp");
});

const stories = [
  ...Object.values(composeStories(dayNightStories, preview)),
  ...Object.values(composeStories(pillStories, preview)),
  ...Object.values(composeStories(tabsStories, preview)),
];

it.each(stories)("renders the %# selection story", async (Story) => {
  const { container } = render(<Story />);
  await Story.play?.({ canvasElement: container });

  expect(container.querySelector("[role=radiogroup], [role=tablist], [role=switch]")).not.toBeNull();
});

it("shows a quiet sun and moon on the track that screen readers skip", () => {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <DayNightSwitch label="Night mode" />
    </ThemeRoot>,
  );
  const track = [...screen.getByRole("switch").querySelectorAll(":scope > svg")];

  expect(
    track.map((icon) => [icon.getAttribute("aria-hidden"), icon.classList.contains("text-quiet")]),
  ).toStrictEqual([
    ["true", true],
    ["true", true],
  ]);
});

it("gives the knob and every option the press", () => {
  render(
    <ThemeRoot theme="day" dir="ltr">
      <DayNightSwitch label="Night mode" />
      <SegmentedPill label="Range" options={OPTIONS} value="day" onValueChange={vi.fn()} />
    </ThemeRoot>,
  );
  const controls = [screen.getByRole("switch"), ...screen.getAllByRole("radio")];

  expect(controls.filter((control) => !control.classList.contains("wp-tap"))).toStrictEqual([]);
});

// Without the gap the ring of the chosen option melts into the thumb under it, ink on ink in Day.
it("keeps a gap between every option and its focus ring", () => {
  const { FirstOpen } = composeStories(tabsStories, preview);
  render(
    <>
      <SegmentedPill label="Range" options={OPTIONS} value="day" onValueChange={vi.fn()} />
      <FirstOpen />
    </>,
  );
  const options = [...screen.getAllByRole("radio"), ...screen.getAllByRole("tab")];
  const gapless = options.filter(
    (option) =>
      !["focus-visible:outline-2", "focus-visible:outline-offset-2"].every((name) =>
        option.classList.contains(name),
      ),
  );

  expect(gapless).toStrictEqual([]);
});

it("paints the chosen option like the main action, readable in both themes", () => {
  const { container } = render(
    <SegmentedPill label="Range" options={OPTIONS} value="day" onValueChange={vi.fn()} />,
  );

  expect(container.querySelector(".wp-thumb")?.classList.contains("bg-cta-bg")).toBe(true);
  expect(
    screen.getByRole("radio", { name: "day" }).classList.contains("data-[state=checked]:text-cta-fg"),
  ).toBe(true);
  for (const { "cta-fg": words, "cta-bg": thumb } of [wpTokens.color.day, wpTokens.color.night])
    expect(contrast(words, thumb)).toBeGreaterThanOrEqual(4.5);
});
