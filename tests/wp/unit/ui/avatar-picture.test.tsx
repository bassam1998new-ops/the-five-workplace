// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Avatar, FaceStack } from "../../../../components/wp/ui";

afterEach(cleanup);

const avatar = (): HTMLElement => screen.getByRole("img", { name: "Maya" });
const picture = (): HTMLImageElement | null => avatar().querySelector("img");
const icon = (): SVGElement | null => avatar().querySelector("svg");

function loaded(): HTMLImageElement {
  const image = picture();
  if (image === null) throw new Error("no picture");
  return image;
}

describe("an Avatar with a picture", () => {
  it("keeps the icon while loading, then shows only the picture under the same name", async () => {
    render(<Avatar name="Maya" picture="/people/maya.png" />);
    expect(icon()).not.toBeNull();

    expect(loaded().src).toMatch(/\/people\/maya\.png$/u);
    expect(loaded().getAttribute("alt")).toBe("");
    fireEvent.load(loaded());

    await waitFor(() => {
      expect(icon()).toBeNull();
    });
    expect(picture()).not.toBeNull();
    expect(screen.getAllByRole("img", { name: /.+/u })).toEqual([avatar()]);
  });

  it.each([undefined, ""])("shows the icon alone when the address is %o", (address) => {
    render(<Avatar name="Maya" picture={address} />);

    expect(picture()).toBeNull();
    expect(icon()).not.toBeNull();
  });

  it("falls back to the icon when it fails, and tries a new address", () => {
    const { rerender } = render(<Avatar name="Maya" picture="/people/gone.png" />);
    fireEvent.error(loaded());

    expect(picture()).toBeNull();
    expect(icon()).not.toBeNull();

    rerender(<Avatar name="Maya" picture="/people/new.png" />);
    expect(loaded().src).toMatch(/\/people\/new\.png$/u);
  });

  it("falls back when it failed before the page became interactive", async () => {
    const element = <Avatar name="Maya" picture="/people/gone.png" />;
    const container = document.body.appendChild(document.createElement("div"));
    const server = new DOMParser().parseFromString(renderToString(element), "text/html");
    // React writes its preload link ahead of the picture, which the parser files under head.
    container.replaceChildren(...server.head.childNodes, ...server.body.childNodes);
    // What a browser does when a broken picture is given its address again.
    vi.spyOn(HTMLImageElement.prototype, "src", "set").mockImplementation(function (this: HTMLImageElement) {
      this.dispatchEvent(new Event("error"));
    });
    const root = await act(() => hydrateRoot(container, element));

    expect(picture()).toBeNull();
    expect(icon()).not.toBeNull();

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("stays hidden from screen readers when decorative", () => {
    const { container } = render(<Avatar decorative picture="/people/maya.png" />);

    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("img")?.closest("[aria-hidden='true']")).not.toBeNull();
  });
});

it("passes each face's picture through a FaceStack", () => {
  render(<FaceStack label="In the room" faces={[{ id: "1", name: "Maya", picture: "/people/maya.png" }]} />);

  expect(picture()?.src).toMatch(/\/people\/maya\.png$/u);
});
