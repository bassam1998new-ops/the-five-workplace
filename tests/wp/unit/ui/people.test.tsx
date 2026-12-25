// @vitest-environment jsdom
import { composeStories } from "@storybook/react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import preview from "../../../../.storybook-wp/preview";
import { Avatar, FaceStack, PresenceDot, PresenceLabel } from "../../../../components/wp/ui";
import * as avatarStories from "../../../../components/wp/ui/Avatar/Avatar.stories";
import * as faceStackStories from "../../../../components/wp/ui/FaceStack/FaceStack.stories";
import * as dotStories from "../../../../components/wp/ui/PresenceDot/PresenceDot.stories";
import * as labelStories from "../../../../components/wp/ui/PresenceLabel/PresenceLabel.stories";

afterEach(cleanup);

describe("Avatar", () => {
  it("is an icon named after the person, never letters", () => {
    const { container } = render(<Avatar name="Maya" />);

    expect(screen.getByRole("img", { name: "Maya" }).querySelector("svg")).not.toBeNull();
    expect(container.textContent).toBe("");
  });

  it("is hidden from screen readers when decorative", () => {
    render(<Avatar decorative />);

    expect(screen.queryByRole("img")).toBeNull();
  });

  it("still says the presence of a decorative avatar", () => {
    render(<Avatar decorative presence={{ state: "available", label: "Available" }} />);

    expect(screen.getAllByRole("img")).toEqual([screen.getByRole("img", { name: "Available" })]);
  });

  it("says the presence it shows", () => {
    render(<Avatar name="Maya" presence={{ state: "focusing", label: "Focusing" }} />);

    expect(screen.getByRole("img", { name: "Focusing" })).toBeDefined();
  });
});

describe("presence", () => {
  // The contrast of each dot is measured against this ring (tests/wp/unit/design/contrast.test.ts).
  it.each([
    ["alone", <PresenceDot key="dot" state="focusing" label="Focusing" />],
    ["on a face", <Avatar key="face" decorative presence={{ state: "focusing", label: "Focusing" }} />],
  ])("rings the dot in the surface colour %s", (_, part) => {
    render(part);
    const classes = screen.getByRole("img", { name: "Focusing" }).classList;

    expect([...classes]).toEqual(expect.arrayContaining(["ring-2", "ring-surface"]));
  });

  it("names a dot that stands alone", () => {
    render(<PresenceDot state="in-call" label="In a call" />);

    expect(screen.getByRole("img", { name: "In a call" })).toBeDefined();
  });

  it("shows the word in a label and does not read the dot", () => {
    render(<PresenceLabel state="away">Away</PresenceLabel>);

    expect(screen.getByText("Away").firstElementChild?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.queryByRole("img")).toBeNull();
  });
});

describe("FaceStack", () => {
  const faces = [
    { id: "1", name: "Maya" },
    { id: "2", name: "Omar" },
  ];

  it("is a named list of people that keyboard focus reaches", () => {
    render(<FaceStack label="In the room" faces={faces} />);
    const list = screen.getByRole("list", { name: "In the room" });
    list.focus();

    expect(document.activeElement).toBe(list);
    expect(screen.getAllByRole("img").map((face) => face.getAttribute("aria-label"))).toEqual([
      "Maya",
      "Omar",
    ]);
  });

  it.each([
    [4, 3],
    [0, 2],
  ])("with %i more people has %i items", (count, items) => {
    render(<FaceStack label="In the room" faces={faces} more={{ count, label: `${String(count)} more` }} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(items);
  });

  it("spreads on hover and focus, and moves only when motion is welcome", () => {
    render(<FaceStack label="In the room" faces={faces} />);
    const classes = [...(screen.getAllByRole("listitem")[1]?.classList ?? [])];

    expect(classes).toContain("group-hover:not-first:ms-0.5");
    expect(classes).toContain("group-focus-visible:not-first:ms-0.5");
    expect(classes.filter((name) => /transition|duration|ease/u.test(name))).toSatisfy(
      (moving: string[]) => moving.length > 0 && moving.every((name) => name.startsWith("motion-safe:")),
    );
  });

  it("takes keyboard focus in its Focused story", async () => {
    const { Focused } = composeStories(faceStackStories, preview);
    const { container } = render(<Focused />);
    await Focused.play?.({ canvasElement: container });

    expect(document.activeElement).toBe(screen.getByRole("list"));
  });
});

const stories = [
  ...Object.values(composeStories(avatarStories, preview)),
  ...Object.values(composeStories(dotStories, preview)),
  ...Object.values(composeStories(labelStories, preview)),
  ...Object.values(composeStories(faceStackStories, preview)),
];

it.each(stories)("renders the %# people story with something to read", (Story) => {
  const { container } = render(<Story />);
  const named = container.querySelector("[aria-label]");

  expect(named?.getAttribute("aria-label") ?? container.textContent).toBeTruthy();
});
