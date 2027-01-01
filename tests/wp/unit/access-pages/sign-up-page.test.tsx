// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignUpPage } from "../../../../app/wp/(auth)/signup/SignUpPage";
import { stubPopupLayout } from "../ui/popup-dom";
import { done, pageDom, press, refused, show, title, type } from "./page-dom";

const START = "POST /auth/new-account";
const FINISH = "POST /auth/new-account/finish";
const PASSWORD = "Correct horse 9";
const PERSON = {
  email: "sara@harbor.example",
  password: PASSWORD,
  firstName: "Sara",
  lastName: "Nabil",
  locale: "en",
  termsAccepted: true,
};

stubPopupLayout();
const server = pageDom();

beforeEach(() => {
  show(<SignUpPage />);
});

const says = (code: string, status: number) => () => Response.json({ error: { code } }, { status });
const opened = (next: string) => () => Response.json({ next }, { status: 201 });
const submit = () => press(/^Create account$/u);

function fill(): void {
  type("First name", " Sara ");
  type("Last name", "Nabil");
  type("Company name", "Harbor Studio");
  type("Work email", PERSON.email);
  type("Password", PASSWORD);
  type("Confirm password", PASSWORD);
  fireEvent.click(screen.getByRole("checkbox"));
}
async function askCode(): Promise<void> {
  server.answers[START] = done;
  fill();
  await submit();
  await title("Check your email");
}
async function sendCode(): Promise<void> {
  type("Code from the email", "481920");
  await press(/^Verify email$/u);
}

describe("the form", () => {
  it("names every field that is missing, and asks nothing", async () => {
    await submit();
    expect(screen.getByText("Fill in the 6 highlighted fields.")).toBeTruthy();
    for (const words of [
      "Enter your first name.",
      "Enter your last name.",
      "Enter your company name.",
      "Enter your work email.",
      "Create a password.",
      "Accept the Terms and Privacy Policy to continue.",
    ])
      expect(screen.getByText(words)).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("First name"));
    expect(server.sent).toEqual([]);
  });

  it("checks the email and both passwords", async () => {
    fill();
    type("Work email", "sara");
    type("Confirm password", "other");
    await submit();
    expect(screen.getByText("Enter a valid email address.")).toBeTruthy();
    expect(screen.getByText("The two passwords don't match yet.")).toBeTruthy();
    type("Confirm password", "");
    expect(screen.getByText("Type your password again.")).toBeTruthy();
    type("Password", "short");
    expect(screen.getByText("Meet all three password checks.")).toBeTruthy();
    expect(server.sent).toEqual([]);
  });

  it("asks for a work email only from a company", () => {
    const note = "Use your work email so teammates can find you.";
    type("Work email", "sara@gmail.com");
    expect(screen.getByText(note)).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "A freelancer" }));
    expect(screen.queryByText(note)).toBeNull();
    expect(screen.queryByLabelText("Company name")).toBeNull();
  });

  it("says when nothing was sent", async () => {
    fill();
    await submit();
    expect(await screen.findByText("Couldn't create your account. Try again in a moment.")).toBeTruthy();
    server.answers[START] = refused(429, { "retry-after": "540" });
    await submit();
    expect(await screen.findByText("You asked for many codes. Try again in 9 minutes.")).toBeTruthy();
  });

  it("brings the answer above the long form into view", async () => {
    const shown = vi.spyOn(Element.prototype, "scrollIntoView");
    fill();
    await submit();
    const answer = await screen.findByText("Couldn't create your account. Try again in a moment.");
    expect(shown.mock.contexts).toEqual([answer.closest("[role=alert]")]);
  });

  it("does not ask while the computer is offline", async () => {
    fill();
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    fireEvent(window, new Event("offline"));
    expect(await screen.findByText("You are offline. Connect to create your account.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Create account" }).hasAttribute("disabled")).toBe(true);
  });
});

describe("the code", () => {
  it.each([
    ["office", "/wp"],
    ["companies", "/wp/choose-company"],
    ["sign-in", "/wp/signin"],
  ])("opens the account and goes on to %s", async (next, address) => {
    await askCode();
    server.answers[FINISH] = opened(next);
    await sendCode();
    await screen.findByText("Email verified");
    expect(server.goTo).toHaveBeenCalledExactlyOnceWith(address);
    const office = { name: "Harbor Studio", accountType: "company" };
    expect(server.sent).toEqual([PERSON, { person: PERSON, code: "481920", office }]);
  });

  it("names a freelancer's office after them", async () => {
    server.answers = { [START]: done, [FINISH]: opened("office") };
    fill();
    fireEvent.click(screen.getByRole("radio", { name: "A freelancer" }));
    await submit();
    await title("Check your email");
    await sendCode();
    await screen.findByText("Email verified");
    expect(server.sent[1]).toMatchObject({ office: { name: "Sara Nabil", accountType: "freelancer" } });
  });
});

describe("a code that does not work", () => {
  it("is short or wrong", async () => {
    await askCode();
    type("Code from the email", "48");
    fireEvent.submit(screen.getByLabelText("Code from the email"));
    expect(screen.getByText("Enter the 6-digit code.")).toBeTruthy();
    server.answers[FINISH] = says("WP_CODE_WRONG", 422);
    await sendCode();
    await screen.findByText("That code doesn't match. Check it and try again.");
    type("Code from the email", "48192");
    expect(screen.queryByText(/doesn't match/u)).toBeNull();
  });

  it("sends a new code by itself when the old one expired", async () => {
    await askCode();
    server.answers[FINISH] = says("WP_CODE_OLD", 410);
    await sendCode();
    await screen.findByText("That code has expired. We sent you a new one.");
    expect(screen.getByLabelText<HTMLInputElement>("Code from the email").value).toBe("");
    expect(server.sent).toHaveLength(3);
  });

  it("stops after too many tries", async () => {
    await askCode();
    server.answers[FINISH] = refused(429, { "retry-after": "60" });
    await sendCode();
    await screen.findByText("Too many tries. Wait 1 minute.");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Verify email" }).disabled).toBe(true);
  });

  it("sends another code after half a minute", async () => {
    await askCode();
    expect(screen.getByText("Resend in 0:30")).toBeTruthy();
    const later = Date.now() + 31_000;
    const clock = vi.spyOn(Date, "now").mockReturnValue(later);
    await screen.findByRole("button", { name: "Resend code" }, { timeout: 2000 });
    clock.mockRestore();
    await press(/^Resend code$/u);
    await screen.findByText("Resend in 0:30");
    expect(server.sent).toEqual([PERSON, PERSON]);
  });

  it("goes back for another email with everything still typed", async () => {
    await askCode();
    await press(/^Change email$/u);
    await title("Create your account");
    expect(screen.getByLabelText<HTMLInputElement>("Work email").value).toBe(PERSON.email);
    expect(screen.getByLabelText<HTMLInputElement>("Password").value).toBe(PASSWORD);
  });
});

describe("what only the code brings to light", () => {
  it("shows the way in for an address with an account", async () => {
    await askCode();
    server.answers[FINISH] = says("WP_ACCOUNT_EXISTS", 409);
    await sendCode();
    await screen.findByText("This email already has an account.");
    expect(screen.getByRole("link", { name: "Sign in instead" }).getAttribute("href")).toBe("/wp/signin");
    type("Work email", "nabil@harbor.example");
    expect(screen.queryByText("This email already has an account.")).toBeNull();
  });

  it("asks for a better password, and uses the same code again", async () => {
    await askCode();
    server.answers[FINISH] = says("WP_PASSWORD_LEAKED", 422);
    await sendCode();
    await screen.findByText(/known data breaches/u);
    type("Password", "Better horse 10");
    type("Confirm password", "Better horse 10");
    server.answers[FINISH] = opened("office");
    await submit();
    await vi.waitFor(() => {
      expect(server.goTo).toHaveBeenCalledExactlyOnceWith("/wp");
    });
    expect(server.sent.at(-1)).toMatchObject({ code: "481920", person: { password: "Better horse 10" } });
    expect(server.sent).toHaveLength(3);
  });
});
