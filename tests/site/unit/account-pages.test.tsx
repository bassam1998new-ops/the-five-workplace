// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SignInPage } from "../../../components/site/product-pages/additional/SignInPage";
import { StartPage } from "../../../components/site/product-pages/additional/StartPage";

const EMAIL = "sara@example.com";
const OFFICE = { id: "0b0e6f0a-4a0e-4c55-9a55-3f6f0f1f0a01", name: "Acme", role: "owner" };
const ME = { email: EMAIL, workspaces: [OFFICE] };

type Answer = readonly [status: number, body?: unknown];
const refused = (status: number, code: string): Answer => [status, { error: { code } }];

const asked: { path: string; body: unknown }[] = [];
let answers: Record<string, Answer[]> = {};

/** Each address gives its answers in turn, and the last one again after that. */
function answer(next: Record<string, Answer[]>): void {
  answers = next;
}

beforeEach(() => {
  asked.length = 0;
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal("fetch", (path: string, init: { readonly body?: string }) => {
    asked.push({ path, body: init.body === undefined ? undefined : JSON.parse(init.body) });
    const queue = answers[path] ?? [];
    const [status, body] = (queue.length > 1 ? queue.shift() : queue[0]) ?? [500];
    return Promise.resolve(new Response(body === undefined ? null : JSON.stringify(body), { status }));
  });
});
afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  vi.unstubAllGlobals();
});

const CODE = "/api/workplace/v1/auth/code";
const SESSION = "/api/workplace/v1/auth/session";
const ACCOUNT = "/api/workplace/v1/me";
const OFFICES = "/api/workplace/v1/workspaces";

function type(label: string, value: string): void {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
function press(name: string): void {
  fireEvent.click(screen.getByRole("button", { name }));
}
async function enterCode(code: string): Promise<void> {
  const first = await screen.findByLabelText("Digit 1");
  fireEvent.paste(first, { clipboardData: { getData: () => code } });
}
function askToSignIn(): void {
  render(<SignInPage />);
  type("Email address (personal or work)", EMAIL);
  press("Send the code");
}
function askToStart(): void {
  render(<StartPage />);
  type("Company name", "Acme");
  type("Email address (personal or work)", EMAIL);
  press("Continue");
}

it("signs in with the emailed code and offers the way to the desk", async () => {
  answer({ [CODE]: [[204]], [SESSION]: [[200, ME]] });
  askToSignIn();
  const firstBox = await screen.findByLabelText("Digit 1");
  await waitFor(() => {
    expect(document.activeElement).toBe(firstBox);
  });
  expect(screen.getByText(`Sent to ${EMAIL}`)).toBeTruthy();
  await enterCode("123456");
  const title = await screen.findByRole("heading", { name: "Welcome back" });
  await waitFor(() => {
    expect(document.activeElement).toBe(title);
  });
  expect(screen.getByRole("link", { name: "Go to my desk" }).getAttribute("href")).toBe("/wp");
  expect(asked).toEqual([
    { path: CODE, body: { email: EMAIL, newAccount: false } },
    { path: SESSION, body: { email: EMAIL, code: "123456" } },
  ]);
});

it("empties the boxes after a wrong code and lets the person try again", async () => {
  answer({ [CODE]: [[204]], [SESSION]: [refused(422, "WP_CODE_WRONG"), [200, ME]] });
  askToSignIn();
  await enterCode("000000");
  await screen.findByText("That code is wrong or too old. Try again or ask for a new one.");
  expect(screen.getByLabelText<HTMLInputElement>("Digit 1").value).toBe("");
  await enterCode("123456");
  await screen.findByRole("heading", { name: "Welcome back" });
});

it("sends a new code when asked", async () => {
  answer({ [CODE]: [[204]] });
  askToSignIn();
  await screen.findByLabelText("Digit 1");
  press("Send a new code");
  await screen.findByText("A new code is on its way.");
  expect(asked.filter(({ path }) => path === CODE)).toHaveLength(2);
});

it("keeps the typed address when the person goes back to change it", async () => {
  answer({ [CODE]: [[204]] });
  askToSignIn();
  await screen.findByLabelText("Digit 1");
  press("Change the email");
  expect(screen.getByLabelText<HTMLInputElement>("Email address (personal or work)").value).toBe(EMAIL);
});

it("tells a person without an office so, next to the way to open one", async () => {
  answer({ [CODE]: [[204]], [SESSION]: [[200, { ...ME, workspaces: [] }]] });
  askToSignIn();
  await enterCode("123456");
  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toBe("There is no office for this email yet.");
  });
  expect(screen.getByRole("link", { name: "Start free" }).getAttribute("href")).toBe("/start");
});

it.each([
  [refused(409, "WP_SIGN_IN_NOT_CONNECTED"), "Sign-in is not connected yet. No code was sent."],
  [refused(429, "WP_TOO_MANY_TRIES"), "Too many tries. Wait a few minutes and try again."],
  [refused(500, "WP_CODE_NOT_SENT"), "We could not send the code. Try again."],
] as const)("stays on the first step after %j", async (reply, words) => {
  answer({ [CODE]: [reply] });
  askToSignIn();
  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toBe(words);
  });
  expect(screen.queryByLabelText("Digit 1")).toBeNull();
});

it("says so when the connection drops", async () => {
  vi.stubGlobal("fetch", () => Promise.reject(new TypeError("offline")));
  askToSignIn();
  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toBe("We could not send the code. Try again.");
  });
});

it("opens an office: code, colleagues, welcome", async () => {
  answer({
    [CODE]: [[204]],
    [SESSION]: [[200, { ...ME, workspaces: [] }]],
    [OFFICES]: [[201, { id: OFFICE.id }]],
  });
  askToStart();
  await enterCode("123456");
  await screen.findByRole("heading", { name: "Who sits with you?" });
  expect(screen.getByRole("img", { name: "Step 3 of 3" })).toBeTruthy();
  press("Do this later");
  await screen.findByRole("heading", { name: "Welcome to Acme" });
  expect(screen.getByRole("link", { name: "Go to my desk" }).getAttribute("href")).toBe("/wp");
  expect(asked).toEqual([
    { path: CODE, body: { email: EMAIL, newAccount: true } },
    { path: SESSION, body: { email: EMAIL, code: "123456" } },
    { path: OFFICES, body: { name: "Acme" } },
  ]);
});

it("never says an invite was sent while invites are not connected", async () => {
  answer({ [CODE]: [[204]], [SESSION]: [[200, ME]], [OFFICES]: [[201, { id: OFFICE.id }]] });
  askToStart();
  await enterCode("123456");
  await screen.findByRole("heading", { name: "Who sits with you?" });
  type("Colleague 1", "omar@example.com");
  press("Invite and continue");
  expect(screen.getByRole("alert").textContent).toBe("Invites are not connected yet. No email was sent.");
});

it("does not ask for another code when only the office failed to open", async () => {
  answer({
    [CODE]: [[204]],
    [SESSION]: [[200, ME]],
    [OFFICES]: [refused(500, "WP_OFFICE_NOT_OPENED"), [201, { id: OFFICE.id }]],
  });
  askToStart();
  await enterCode("123456");
  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toBe("We could not open your office. Try again.");
  });
  press("Continue");
  await screen.findByRole("heading", { name: "Who sits with you?" });
  expect(asked.filter(({ path }) => path === CODE)).toHaveLength(1);
});

/** Holds the answer of one address back until the test lets it go. */
function holdBack(held: string): () => void {
  const { fetch } = globalThis;
  const gate = Promise.withResolvers<undefined>();
  vi.stubGlobal("fetch", async (path: string, init: RequestInit) => {
    if (path === held) await gate.promise;
    return fetch(path, init);
  });
  return () => {
    gate.resolve(undefined);
  };
}

it("keeps the address as it was sent while the code is on its way", async () => {
  answer({ [CODE]: [[204]] });
  const letGo = holdBack(CODE);
  askToSignIn();
  await waitFor(() => {
    expect(screen.getByLabelText<HTMLInputElement>("Email address (personal or work)").readOnly).toBe(true);
  });
  letGo();
  await screen.findByText(`Sent to ${EMAIL}`);
});

it("keeps the company name and address while the sign-up is on its way", async () => {
  answer({ [CODE]: [refused(500, "WP_CODE_NOT_SENT")] });
  const letGo = holdBack(CODE);
  askToStart();
  await waitFor(() => {
    expect(screen.getByLabelText<HTMLInputElement>("Company name").readOnly).toBe(true);
  });
  expect(screen.getByLabelText<HTMLInputElement>("Email address (personal or work)").readOnly).toBe(true);
  letGo();
  await waitFor(() => {
    expect(screen.getByLabelText<HTMLInputElement>("Company name").readOnly).toBe(false);
  });
});

it("does not leave the code step while the office is opening", async () => {
  answer({ [CODE]: [[204]], [SESSION]: [[200, ME]], [OFFICES]: [[201, { id: OFFICE.id }]] });
  askToStart();
  const letGo = holdBack(OFFICES);
  await enterCode("123456");
  await screen.findByText("Opening your office…");
  press("Change the email");
  expect(screen.getByLabelText("Digit 1")).toBeTruthy();
  letGo();
  await screen.findByRole("heading", { name: "Who sits with you?" });
  expect(asked.filter(({ path }) => path === CODE)).toHaveLength(1);
});

it("asks for a new code when the sign-in ended before the office opened", async () => {
  answer({ [CODE]: [[204]], [SESSION]: [[200, ME]], [OFFICES]: [refused(401, "WP_SIGNED_OUT")] });
  askToStart();
  await enterCode("123456");
  await waitFor(() => {
    expect(screen.getByRole("alert").textContent).toBe("Your sign-in ended. Press Continue for a new code.");
  });
  press("Continue");
  await screen.findByLabelText("Digit 1");
  expect(asked.filter(({ path }) => path === CODE)).toHaveLength(2);
});

it("loads the account again, without a new code, when it did not load the first time", async () => {
  answer({ [CODE]: [[204]], [SESSION]: [refused(500, "WP_ACCOUNT_NOT_LOADED")], [ACCOUNT]: [[200, ME]] });
  askToSignIn();
  await enterCode("123456");
  expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeTruthy();
  expect(asked.filter(({ path }) => path === CODE)).toHaveLength(1);
});

it("says what to do when the account still does not load", async () => {
  const away = refused(500, "WP_ACCOUNT_NOT_LOADED");
  answer({ [CODE]: [[204]], [SESSION]: [away], [ACCOUNT]: [away] });
  askToSignIn();
  await enterCode("123456");
  const words = "We could not load your account. Wait a minute and ask for a new code.";
  expect(await screen.findByText(words)).toBeTruthy();
});
