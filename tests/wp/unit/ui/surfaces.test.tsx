// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { EmptyState, ErrorState, Panel, Skeleton, Tile } from "../../../../components/wp/ui";
import * as emptyStories from "../../../../components/wp/ui/EmptyState/EmptyState.stories";
import * as errorStories from "../../../../components/wp/ui/ErrorState/ErrorState.stories";
import * as panelStories from "../../../../components/wp/ui/Panel/Panel.stories";
import * as skeletonStories from "../../../../components/wp/ui/Skeleton/Skeleton.stories";
import * as tileStories from "../../../../components/wp/ui/Tile/Tile.stories";

afterEach(cleanup);

describe("Panel and Tile", () => {
  it("pass their name and content on", () => {
    render(
      <Panel aria-label="Rooms">
        <Tile>6 seats</Tile>
      </Panel>,
    );

    expect(screen.getByRole("region", { name: "Rooms" }).textContent).toBe("6 seats");
  });

  it("brings the panel in with a rise", () => {
    render(<Panel aria-label="Rooms" />);

    expect(screen.getByRole("region").classList.contains("wp-rise")).toBe(true);
  });
});

describe("Skeleton", () => {
  it("says what is loading, hides its bars and does not move", () => {
    render(<Skeleton label="Loading rooms" lines={2} />);
    const status = screen.getByRole("status");
    const bars = [...status.querySelectorAll("[aria-hidden]")];

    expect(status.textContent).toBe("Loading rooms");
    expect(bars).toHaveLength(2);
    expect(bars.some((bar) => bar.className.includes("animate"))).toBe(false);
  });
});

describe("EmptyState and ErrorState", () => {
  it("shows the title, hides the icon and does not interrupt", () => {
    render(<EmptyState title="No rooms yet" icon={<svg data-testid="icon" />} />);

    expect(screen.getByRole("heading", { name: "No rooms yet" })).toBeDefined();
    expect(screen.getByTestId("icon").parentElement?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("lets a drawing stand without the square", () => {
    render(<EmptyState title="No tasks yet" picture={<svg data-testid="drawing" />} />);

    const holder = screen.getByTestId("drawing").parentElement;
    expect(holder?.getAttribute("aria-hidden")).toBe("true");
    expect(holder?.classList.contains("bg-room-focus-booths")).toBe(false);
  });

  it("announces the error and tries again when asked", () => {
    const retry = vi.fn();
    render(<ErrorState title="Couldn't load" icon={null} retryLabel="Try again" onRetry={retry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByRole("alert").textContent).toContain("Couldn't load");
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("cannot be asked twice while it is retrying", () => {
    const retry = vi.fn();
    render(<ErrorState title="Couldn't load" icon={null} retryLabel="Try again" onRetry={retry} retrying />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).not.toHaveBeenCalled();
  });
});

const stories = [
  ...Object.values(composeStories(emptyStories, preview)),
  ...Object.values(composeStories(errorStories, preview)),
  ...Object.values(composeStories(panelStories, preview)),
  ...Object.values(composeStories(skeletonStories, preview)),
  ...Object.values(composeStories(tileStories, preview)),
];

it.each(stories)("renders the %# surface story with its words", (Story) => {
  const { container } = render(<Story />);

  expect(container.textContent).not.toBe("");
});
