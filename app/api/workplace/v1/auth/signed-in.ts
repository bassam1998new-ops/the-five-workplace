import { TooManyTries, type signIn } from "../../../../../lib/wp/access";
import { WpError, type ResponseOf } from "../../../../../lib/wp/api";
import { meOf } from "../visitor";
import { tooManyTries } from "./too-many";

const REFUSED = {
  refused: ["WP_ACCOUNT_REFUSED", 403],
  failed: ["WP_SIGN_IN_NOT_CHECKED", 500],
  "not-loaded": ["WP_ACCOUNT_NOT_LOADED", 500],
} as const;

/** What both ways to sign in answer. They differ only in the name of a wrong try. */
export function signedIn(
  answer: Awaited<ReturnType<typeof signIn>>,
  wrong: string,
): { status: 200; body: ResponseOf<"getMe"> } {
  if (answer instanceof TooManyTries) throw tooManyTries(answer);
  if (answer === "wrong") throw new WpError(wrong, 422);
  if (typeof answer === "string") {
    const [code, status] = REFUSED[answer];
    throw new WpError(code, status);
  }
  return { status: 200, body: meOf(answer) };
}
