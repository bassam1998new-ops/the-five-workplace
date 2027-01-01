import { CHOOSE_COMPANY, OFFICE } from "../../../../components/wp/access/addresses";
import { answerOf, client, waitOf } from "../requests";

/** Where to go, or what went wrong. */
export type SignInResult =
  | { readonly kind: "in"; readonly next: string }
  | { readonly kind: "wrong" | "failed" }
  | { readonly kind: "too-many"; readonly seconds: number };

interface Me {
  readonly workspaces: readonly unknown[];
}

async function resultOf(
  request: Promise<{ readonly response: Response; readonly data?: Me }>,
): Promise<SignInResult> {
  const answer = await answerOf(request);
  // With exactly one office the server has chosen it already.
  if (answer?.data)
    return { kind: "in", next: answer.data.workspaces.length === 1 ? OFFICE : CHOOSE_COMPANY };
  const seconds = waitOf(answer);
  if (seconds !== undefined) return { kind: "too-many", seconds };
  return { kind: answer?.response.status === 422 ? "wrong" : "failed" };
}

export const signInWithPassword = (email: string, password: string): Promise<SignInResult> =>
  resultOf(client().POST("/auth/password", { body: { email, password } }));

export const signInWithCode = (email: string, code: string): Promise<SignInResult> =>
  resultOf(client().POST("/auth/session", { body: { email, code } }));

export type SendResult =
  { readonly kind: "sent" | "failed" } | { readonly kind: "too-many"; readonly seconds: number };

export async function sendCode(email: string): Promise<SendResult> {
  const answer = await answerOf(client().POST("/auth/code", { body: { email, newAccount: false } }));
  const seconds = waitOf(answer);
  if (seconds !== undefined) return { kind: "too-many", seconds };
  return { kind: answer?.response.ok ? "sent" : "failed" };
}
