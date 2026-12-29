// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import NotFoundPage from "../../../app/not-found";
import MarketingLayout from "../../../app/(site)/layout";
import MarketingNotFound from "../../../app/(site)/not-found";
import { SiteMain } from "../../../components/site/frame";

vi.mock("next/navigation", () => ({ usePathname: () => "/unknown" }));

afterEach(cleanup);

function expectLandmarks(): void {
  expect(screen.getAllByRole("navigation", { name: "Main" })).toHaveLength(1);
  expect(screen.getAllByRole("main")).toHaveLength(1);
  expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
}

it("places each marketing route between the same header and footer", () => {
  render(
    <MarketingLayout>
      <SiteMain>
        <h1>Example page</h1>
      </SiteMain>
    </MarketingLayout>,
  );

  expectLandmarks();
  expect(within(screen.getByRole("main")).getByRole("heading", { name: "Example page" })).toBeDefined();
});

it("uses the same 404 content and landmarks for an unknown address and a missing marketing page", () => {
  render(<NotFoundPage />);
  expectLandmarks();
  const main = screen.getByRole("main");
  expect(within(main).getByRole("heading", { name: "This room is empty" })).toBeDefined();
  expect(within(main).getByRole("link", { name: "Back to the front desk" }).getAttribute("href")).toBe("/");
  expect(within(main).getByRole("link", { name: "Get help" }).getAttribute("href")).toBe("/help");

  cleanup();
  render(
    <MarketingLayout>
      <MarketingNotFound />
    </MarketingLayout>,
  );
  expectLandmarks();
  expect(
    within(screen.getByRole("main")).getByText("The page has moved or never had a desk here."),
  ).toBeDefined();
});
