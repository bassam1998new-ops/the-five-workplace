// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { CompanySignIn } from "../../../../components/wp/access/CompanySignIn";
import { SignInPage } from "../../../../app/wp/(auth)/signin/SignInPage";
import { stubPopupLayout } from "../ui/popup-dom";
import { pageDom, press, show, type } from "./page-dom";

stubPopupLayout();
pageDom();

it("says that no company has its own sign-in yet", async () => {
  show(<CompanySignIn />);
  type("Work email", "sara@example.com");
  await press(/Continue/u);
  expect(screen.getByText("SSO isn't set up for this domain. Use Google or your password.")).toBeTruthy();
});

it("changes the language of the browser and loads the page again", () => {
  const reload = vi.fn();
  vi.stubGlobal("location", { reload });
  show(<SignInPage passwordIsNew={false} />);
  fireEvent.click(screen.getByRole("button", { name: "العربية" }));
  expect(document.cookie).toContain("wp_locale=ar");
  expect(reload).toHaveBeenCalledOnce();
});
