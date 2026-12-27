// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { NextPage } from "../../../components/site/next-page";

afterEach(cleanup);

it("is one link, named by its title and line, with a picture that is only decoration", () => {
  render(
    <NextPage
      href="/dina"
      title="Dina"
      colour="#B3CEE2"
      line="Notes and follow-up"
      picture={{ src: "/site/media/dina.webp", width: 1920, height: 1080 }}
    />,
  );

  const link = screen.getByRole("link", { name: "Dina Notes and follow-up" });
  expect(link.getAttribute("href")).toBe("/dina");
  expect(link.querySelector("img")?.getAttribute("alt")).toBe("");
});

it("draws neither a picture nor a line when the page has none", () => {
  render(<NextPage href="/prices" title="Prices" colour="#CBE9D3" />);

  const link = screen.getByRole("link", { name: "Prices" });
  expect(link.querySelector("img, p")).toBeNull();
});
