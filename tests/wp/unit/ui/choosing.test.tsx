// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ChoiceCards, Notice, ProgressLine } from "../../../../components/wp/ui";

afterEach(cleanup);

it("names each card by its title, tells its detail, and calls back with the picked one", () => {
  const pick = vi.fn();
  render(
    <ChoiceCards
      label="Who can come in"
      value="all"
      onValueChange={pick}
      choices={[
        { value: "all", title: "Everyone" },
        { value: "team", title: "One team", detail: "You choose which" },
      ]}
    />,
  );
  expect(screen.getByRole("radio", { name: "Everyone" }).getAttribute("aria-checked")).toBe("true");

  fireEvent.click(screen.getByRole("radio", { name: "One team", description: "You choose which" }));

  expect(pick).toHaveBeenCalledWith("team");
});

it.each([
  [62, "62"],
  [-5, "0"],
  [140, "100"],
])("shows %d percent as %s", (percent, shown) => {
  render(<ProgressLine label="Upload" percent={percent} />);

  expect(screen.getByRole("progressbar", { name: "Upload" }).getAttribute("aria-valuenow")).toBe(shown);
});

it("speaks up only for what went wrong", () => {
  render(
    <>
      <Notice tone="bad">Could not save.</Notice>
      <Notice tone="good">Saved.</Notice>
    </>,
  );

  expect(screen.getByRole("alert").textContent).toBe("Could not save.");
  expect(screen.getByRole("status").textContent).toBe("Saved.");
});
