// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { SyntheticEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, IconButton } from "../../../../components/wp/ui";

afterEach(cleanup);

describe("Button", () => {
  it("does not submit a form unless told to", () => {
    render(<Button>Join room</Button>);

    expect(screen.getByRole("button", { name: "Join room" }).getAttribute("type")).toBe("button");
  });

  it("is busy and cannot be pressed while loading", () => {
    const press = vi.fn();
    render(
      <Button loading onClick={press}>
        Join room
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Join room" });
    fireEvent.click(button);

    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(press).not.toHaveBeenCalled();
  });

  it("cannot be pressed while disabled and does not claim to be busy", () => {
    const press = vi.fn();
    render(
      <Button disabled onClick={press}>
        Invite
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Invite" });
    fireEvent.click(button);

    expect(button.getAttribute("aria-busy")).toBeNull();
    expect(press).not.toHaveBeenCalled();
  });

  it.each([
    ["main", true],
    ["secondary", false],
  ] as const)("shines on the %s action: %s", (variant, shines) => {
    render(
      <Button variant={variant} shine>
        Walk over
      </Button>,
    );

    expect(screen.getByRole("button").classList.contains("wp-shine")).toBe(shines);
  });

  it.each([{ disabled: true }, { loading: true }])("does not shine when %o", (state) => {
    render(
      <Button variant="main" shine {...state}>
        Walk over
      </Button>,
    );

    expect(screen.getByRole("button").classList.contains("wp-shine")).toBe(false);
  });
});

describe("a loading Button", () => {
  it("keeps keyboard focus when loading starts", () => {
    const { rerender } = render(<Button>Join room</Button>);
    const button = screen.getByRole("button");
    button.focus();
    rerender(<Button loading>Join room</Button>);

    expect(document.activeElement).toBe(button);
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it.each([
    [false, 1],
    [true, 0],
  ])("submits its form when loading is %s: %i times", (loading, times) => {
    const submit = vi.fn((event: SyntheticEvent) => {
      event.preventDefault();
    });
    render(
      <form onSubmit={submit}>
        <Button type="submit" loading={loading}>
          Invite
        </Button>
      </form>,
    );
    fireEvent.click(screen.getByRole("button"));

    expect(submit).toHaveBeenCalledTimes(times);
  });
});

describe("IconButton", () => {
  it("is named by its label and swaps its icon for the waiting mark", () => {
    const { rerender } = render(
      <IconButton label="Copy link">
        <svg data-testid="icon" />
      </IconButton>,
    );
    expect(screen.queryByTestId("icon")).not.toBeNull();

    rerender(
      <IconButton label="Copy link" loading>
        <svg data-testid="icon" />
      </IconButton>,
    );
    expect(screen.queryByTestId("icon")).toBeNull();
    expect(screen.getByRole("button", { name: "Copy link" }).getAttribute("aria-busy")).toBe("true");
  });
});
