// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { Field, Input, ListRow, PresenceLabel, Textarea } from "../../../../components/wp/ui";
import * as fieldStories from "../../../../components/wp/ui/Field/Field.stories";
import * as rowStories from "../../../../components/wp/ui/ListRow/ListRow.stories";
import * as labelStories from "../../../../components/wp/ui/PresenceLabel/PresenceLabel.stories";
import { wpTokens } from "../../../../lib/wp/design/generated/tokens";
import { contrast } from "../design/wcag";

afterEach(cleanup);

describe("ListRow", () => {
  it("is a button that says which row is the current one", () => {
    const pick = vi.fn();
    render(
      <>
        <ListRow icon={<svg />} title="Garden" selected onClick={pick} />
        <ListRow icon={<svg />} title="Lounge" detail="1 of 6" onClick={pick} />
      </>,
    );
    const rows = screen.getAllByRole("button");

    expect(rows.map((row) => [row.getAttribute("type"), row.getAttribute("aria-current")])).toStrictEqual([
      ["button", "true"],
      ["button", null],
    ]);
    fireEvent.click(screen.getByRole("button", { name: /Lounge.*1 of 6/u }));
    expect(pick).toHaveBeenCalledOnce();
  });

  it("keeps a selected row readable in both themes", () => {
    render(<ListRow icon={<svg />} title="Garden" selected />);
    const row = screen.getByRole("button");

    expect(row.classList.contains("bg-room-open-workspace")).toBe(true);
    expect(row.classList.contains("[--wp-color-head:var(--wp-color-signal-ink)]")).toBe(true);
    expect(contrast(wpTokens.color.signal.ink, wpTokens.color.room["open-workspace"])).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("shrinks while pressed", () => {
    render(<ListRow icon={<svg />} title="Garden" />);

    expect(screen.getByRole("button").classList.contains("wp-tap")).toBe(true);
  });
});

describe("PresenceLabel hint", () => {
  it("stands beside the word only when the screen gives it", () => {
    const { container, rerender } = render(<PresenceLabel state="focusing">Focusing</PresenceLabel>);
    expect(container.textContent).toBe("Focusing");

    rerender(
      <PresenceLabel state="focusing" hint="message or knock">
        Focusing
      </PresenceLabel>,
    );
    expect(screen.getByText("message or knock").classList.contains("text-quiet")).toBe(true);
  });
});

describe.each([
  ["Input", Input],
  ["Textarea", Textarea],
])("Field around %s", (_, Control) => {
  function field(error?: string) {
    return (
      <Field label="Note" optional="(optional)" error={error}>
        {(control) => <Control {...control} />}
      </Field>
    );
  }

  it("names the control and announces the error when it appears", () => {
    const { rerender } = render(field());
    const control = screen.getByRole("textbox", { name: "Note (optional)" });
    const alert = screen.getByRole("alert");
    expect([control.getAttribute("aria-invalid"), control.getAttribute("aria-describedby")]).toStrictEqual([
      "false",
      null,
    ]);
    expect(alert.textContent).toBe("");

    rerender(field("Too long."));
    expect(screen.getByRole("alert")).toBe(alert);
    expect(alert.textContent).toBe("Too long.");
    expect(alert.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect([control.getAttribute("aria-invalid"), control.getAttribute("aria-describedby")]).toStrictEqual([
      "true",
      alert.id,
    ]);
  });
});

it("keeps the day red for error words on a light card at night", () => {
  render(<ListRow icon={<svg />} title="Garden" selected />);

  expect(
    screen
      .getByRole("button")
      .classList.contains(`[--wp-color-danger-text:${wpTokens.color.day["danger-text"]}]`),
  ).toBe(true);
});

it("gives two fields their own ids", () => {
  render(
    <>
      <Field label="First">{(control) => <Input {...control} />}</Field>
      <Field label="Second">{(control) => <Input {...control} />}</Field>
    </>,
  );

  expect(screen.getByLabelText("First").id).not.toBe(screen.getByLabelText("Second").id);
});

const stories = [
  ...Object.values(composeStories(rowStories, preview)),
  ...Object.values(composeStories(fieldStories, preview)),
  ...Object.values(composeStories(labelStories, preview)),
];

it.each(stories)("renders the %# story with its words", (Story) => {
  const { container } = render(<Story />);

  expect(container.textContent).not.toBe("");
});
