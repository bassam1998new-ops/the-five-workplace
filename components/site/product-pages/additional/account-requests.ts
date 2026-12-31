const API = "/api/workplace/v1";
const LOAD_AGAIN_MS = 500;

export type Done = { readonly ok: true } | { readonly ok: false; readonly message: string };
export type Opened =
  { readonly ok: true } | { readonly ok: false; readonly message: string; readonly signedOut: boolean };
export type SignedIn =
  { readonly ok: true; readonly offices: number } | { readonly ok: false; readonly message: string };

const WORDS: Readonly<Record<string, string>> = {
  WP_EMAIL_INVALID: "Check the email address.",
  WP_TOO_MANY_TRIES: "Too many tries. Wait a few minutes and try again.",
  WP_CODE_WRONG: "That code is wrong or too old. Try again or ask for a new one.",
  WP_ACCOUNT_REFUSED: "This account cannot sign in. Write to us and we will help.",
  WP_ACCOUNT_NOT_LOADED: "We could not load your account. Wait a minute and ask for a new code.",
  WP_SIGNED_OUT: "Your sign-in ended. Press Continue for a new code.",
  WP_OFFICE_NAME_INVALID: "Type your company name.",
  WP_TOO_MANY_OFFICES: "You opened many offices today. Try again tomorrow.",
};

interface Reply {
  readonly status: number;
  readonly body: unknown;
}

/** Null when no answer came back, such as without a connection. */
async function ask(path: string, init: RequestInit): Promise<Reply | null> {
  try {
    const response = await fetch(`${API}${path}`, init);
    const text = await response.text();
    return { status: response.status, body: text === "" ? null : (JSON.parse(text) as unknown) };
  } catch (error: unknown) {
    if (error instanceof TypeError || error instanceof SyntaxError) return null;
    throw error;
  }
}

function post(path: string, body: Readonly<Record<string, unknown>>): Promise<Reply | null> {
  return ask(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function succeeded(reply: Reply | null): reply is Reply {
  return reply !== null && reply.status < 300;
}

function codeOf(reply: Reply | null): string {
  return (reply?.body as { error?: { code?: string } } | null)?.error?.code ?? "";
}

function problem(reply: Reply | null, fallback: string, notConnected: string) {
  const code = codeOf(reply);
  const message = code === "WP_SIGN_IN_NOT_CONNECTED" ? notConnected : (WORDS[code] ?? fallback);
  return { ok: false, message } as const;
}

export async function askCode(email: string, newAccount: boolean): Promise<Done> {
  const reply = await post("/auth/code", { email, newAccount });
  if (succeeded(reply)) return { ok: true };
  const what = newAccount ? "Sign-up" : "Sign-in";
  return problem(
    reply,
    "We could not send the code. Try again.",
    `${what} is not connected yet. No code was sent.`,
  );
}

export async function signIn(email: string, code: string): Promise<SignedIn> {
  let reply = await post("/auth/session", { email, code });
  if (codeOf(reply) === "WP_ACCOUNT_NOT_LOADED") {
    // The code was right and is used up; only reading the account failed, so only that is tried again.
    await new Promise((resolve) => setTimeout(resolve, LOAD_AGAIN_MS));
    reply = await ask("/me", {});
  }
  if (succeeded(reply)) {
    return { ok: true, offices: (reply.body as { workspaces: readonly unknown[] }).workspaces.length };
  }
  return problem(reply, "We could not check the code. Try again.", "Sign-in is not connected yet.");
}

export async function openOffice(name: string): Promise<Opened> {
  const reply = await post("/workspaces", { name });
  if (succeeded(reply)) return { ok: true };
  return {
    ...problem(reply, "We could not open your office. Try again.", "Sign-up is not connected yet."),
    signedOut: codeOf(reply) === "WP_SIGNED_OUT",
  };
}
