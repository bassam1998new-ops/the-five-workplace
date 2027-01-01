// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ForgotPage } from "../../../../app/wp/(auth)/forgot/ForgotPage";
import { ResetPage } from "../../../../app/wp/(auth)/reset/ResetPage";
import { stubPopupLayout } from "../ui/popup-dom";
import { done, pageDom, press, refused, show, title, type } from "./page-dom";

const EMAIL = "sara@example.com";
const GOOD = "Correct horse 9";

stubPopupLayout();
const server = pageDom();

describe("a forgotten password", () => {
  const ask = async (): Promise<void> => {
    show(<ForgotPage />);
    type("Work email", EMAIL);
    await press(/Send reset link/u);
  };

  it("sends a link and says where to look", async () => {
    server.answers["POST /auth/reset-link"] = done;
    await ask();
    await title("Check your inbox");
    expect(screen.getByText(EMAIL)).toBeTruthy();
    expect(server.sent).toEqual([{ email: EMAIL }]);
    expect((await screen.findByRole("button", { name: /^Resend in 0:/u })).hasAttribute("disabled")).toBe(
      true,
    );
  });

  it("says when too many links were asked for", async () => {
    server.answers["POST /auth/reset-link"] = refused(429, { "Retry-After": "60" });
    await ask();
    expect(await screen.findByText("You asked for many links. Try again in 1 minute.")).toBeTruthy();
  });

  it("says when the link could not be sent", async () => {
    await ask();
    expect(await screen.findByText("Couldn't send the link. Try again in a moment.")).toBeTruthy();
  });
});

describe("setting a new password", () => {
  const save = async (password: string, again: string): Promise<void> => {
    type("New password", password);
    type("Confirm password", again);
    await press(/Update password/u);
  };

  it("uses the link, then goes to sign in", async () => {
    server.answers["POST /auth/new-password"] = done;
    show(<ResetPage token="abc" />);
    await save(GOOD, GOOD);
    await vi.waitFor(() => {
      expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp/signin?password=new");
    });
    expect(server.sent).toEqual([{ token: "abc", password: GOOD }]);
  });

  it.each([
    ["", "", "Create a password."],
    ["short", "short", "Meet all three password checks."],
    [GOOD, "", "Type your password again."],
    [GOOD, "Correct horse", "The two passwords don't match yet."],
  ])("keeps the link while %j and %j are not ready", async (password, again, words) => {
    show(<ResetPage token="abc" />);
    await save(password, again);
    expect(screen.getByText(words)).toBeTruthy();
    expect(server.sent).toEqual([]);
  });

  it("shows both passwords at once", async () => {
    show(<ResetPage token="abc" />);
    await press(/Show password/u);
    expect(screen.getByLabelText("New password").getAttribute("type")).toBe("text");
    expect(screen.getByLabelText("Confirm password").getAttribute("type")).toBe("text");
  });

  it("warns about Caps Lock", () => {
    show(<ResetPage token="abc" />);
    fireEvent.keyDown(screen.getByLabelText("New password"), { key: "A", modifierCapsLock: true });
    expect(screen.getByText("Caps Lock is on")).toBeTruthy();
  });

  it("offers a new link when this one is old", async () => {
    server.answers["POST /auth/new-password"] = refused(410);
    show(<ResetPage token="abc" />);
    await save(GOOD, GOOD);
    await title("This reset link no longer works");
    await press(/Send a new link/u);
    expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp/forgot");
  });

  it("says so at once when the address holds no link", async () => {
    show(<ResetPage token={undefined} />);
    expect(await title("This reset link no longer works")).toBeTruthy();
  });

  it("keeps the form when the server had a problem", async () => {
    server.answers["POST /auth/new-password"] = refused(500);
    show(<ResetPage token="abc" />);
    await save(GOOD, GOOD);
    expect(await screen.findByText("Couldn't change your password. Try again in a moment.")).toBeTruthy();
  });
});
