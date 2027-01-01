// @vitest-environment jsdom
import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SignInPage } from "../../../../app/wp/(auth)/signin/SignInPage";
import { stubPopupLayout } from "../ui/popup-dom";
import { done, pageDom, press, refused, show, title, type } from "./page-dom";

const EMAIL = "sara@example.com";
const me = (offices: number) => () =>
  Response.json({
    name: "Sara",
    email: EMAIL,
    companies: [],
    workspaces: Array.from({ length: offices }, (_, id) => ({ id: String(id), name: "Acme", role: "owner" })),
  });

stubPopupLayout();
const server = pageDom();

afterEach(() => {
  vi.useRealTimers();
});

const fill = (): void => {
  type("Work email", ` ${EMAIL.toUpperCase()} `);
  type("Password", "secret");
};
const goesTo = (address: string) =>
  vi.waitFor(() => {
    expect(server.goTo).toHaveBeenCalledExactlyOnceWith(address);
  });

describe("signing in with a password", () => {
  beforeEach(() => {
    show(<SignInPage passwordIsNew={false} />);
  });

  it.each([
    [1, "/wp"],
    [2, "/wp/choose-company"],
    [0, "/wp/choose-company"],
  ])("takes a person with %i offices to %s", async (offices, address) => {
    server.answers["POST /auth/password"] = me(offices);
    fill();
    await press(/^Sign in$/u);
    await goesTo(address);
    expect(server.sent).toEqual([{ email: EMAIL, password: "secret" }]);
  });

  it("says what is missing in both fields, and asks nothing", async () => {
    await press(/^Sign in$/u);
    expect(screen.getByText("Enter your work email.")).toBeTruthy();
    expect(screen.getByText("Enter your password.")).toBeTruthy();
    type("Work email", "sara");
    await press(/^Sign in$/u);
    expect(screen.getByText("Enter a valid email address.")).toBeTruthy();
    expect(server.sent).toEqual([]);
  });

  it.each([
    ["a wrong password", refused(422), "Email or password is incorrect. Check both and try again."],
    ["a server problem", refused(500), "Couldn't sign you in. Try again in a moment."],
    ["no answer", undefined, "Couldn't sign you in. Try again in a moment."],
  ])("explains %s and keeps the email", async (_name, answer, words) => {
    if (answer) server.answers["POST /auth/password"] = answer;
    fill();
    await press(/^Sign in$/u);
    expect(await screen.findByText(words)).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>("Work email").value).toContain("SARA");
  });

  it("counts down after too many tries, then lets the person try again", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    server.answers["POST /auth/password"] = refused(429, { "Retry-After": "62" });
    fill();
    await press(/^Sign in$/u);
    const button = await screen.findByRole("button", { name: /^Try again in 1:0/u });
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("link", { name: "reset your password" }).getAttribute("href")).toBe("/wp/forgot");
    await act(() => vi.advanceTimersByTimeAsync(63_000));
    expect(screen.getByRole("button", { name: "Sign in" }).hasAttribute("disabled")).toBe(false);
  });

  it("waits for a connection", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    fireEvent(window, new Event("offline"));
    expect(await screen.findByText("You are offline. Connect to sign in.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign in" }).hasAttribute("disabled")).toBe(true);
  });
});

it("greets a person who just set a new password", () => {
  show(<SignInPage passwordIsNew />);
  expect(screen.getByRole("status").textContent).toBe(
    "Your password has been updated. Sign in with your new password.",
  );
});

describe("signing in with a code", () => {
  const askCode = async (): Promise<void> => {
    show(<SignInPage passwordIsNew={false} />);
    type("Work email", EMAIL);
    await press(/Email me a code/u);
  };
  const enter = async (code: string): Promise<void> => {
    type("Code from the email", code);
    await press(/^Sign in$/u);
  };

  it("sends one and signs in with it, however it was pasted", async () => {
    server.answers = { "POST /auth/code": done, "POST /auth/session": me(1) };
    await askCode();
    await title("Check your email");
    await enter("481 920 7");
    await goesTo("/wp");
    expect(server.sent).toEqual([
      { email: EMAIL, newAccount: false },
      { email: EMAIL, code: "481920" },
    ]);
  });

  it("does not ask about half a code", async () => {
    server.answers["POST /auth/code"] = done;
    await askCode();
    await title("Check your email");
    await enter("481");
    expect(server.sent).toHaveLength(1);
  });

  it("marks a wrong code until it is changed", async () => {
    server.answers = { "POST /auth/code": done, "POST /auth/session": refused(422) };
    await askCode();
    await title("Check your email");
    await enter("481920");
    const words = "That code is not right. Check it and try again.";
    expect(await screen.findByText(words)).toBeTruthy();
    type("Code from the email", "48192");
    expect(screen.queryByText(words)).toBeNull();
  });

  it("sends another code, and goes back to change the email", async () => {
    server.answers["POST /auth/code"] = done;
    await askCode();
    await press(/Resend code/u);
    expect(await screen.findByText("A new code is on its way")).toBeTruthy();
    await press(/Change email/u);
    await title("Welcome back");
    expect(screen.getByLabelText<HTMLInputElement>("Work email").value).toBe(EMAIL);
  });

  it("says when too many codes were asked for", async () => {
    server.answers["POST /auth/code"] = refused(429, { "Retry-After": "540" });
    await askCode();
    expect(await screen.findByText("You asked for many codes. Try again in 9 minutes.")).toBeTruthy();
    expect(screen.queryByText(/a code is on its way/u)).toBeNull();
  });

  it("stays on the page when no code could be sent", async () => {
    await askCode();
    expect(await screen.findByText("Couldn't sign you in. Try again in a moment.")).toBeTruthy();
    expect(await title("Welcome back")).toBeTruthy();
  });
});
