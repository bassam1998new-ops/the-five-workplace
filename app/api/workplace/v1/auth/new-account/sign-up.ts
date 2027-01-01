import { TooManyTries, type finishAccount, type startAccount } from "../../../../../../lib/wp/access";
import { signUpOfRequest } from "../../../../../../lib/wp/access/server";
import { WpError } from "../../../../../../lib/wp/api";
import { tooManyTries } from "../too-many";

const REFUSED = {
  "bad-email": ["WP_EMAIL_INVALID", 422],
  "bad-name": ["WP_NAME_INVALID", 422],
  "password-weak": ["WP_PASSWORD_WEAK", 422],
  "password-leaked": ["WP_PASSWORD_LEAKED", 422],
  "code-wrong": ["WP_CODE_WRONG", 422],
  "code-old": ["WP_CODE_OLD", 410],
  "start-again": ["WP_SIGN_UP_ENDED", 410],
  "has-account": ["WP_ACCOUNT_EXISTS", 409],
  invited: ["WP_INVITE_WAITING", 409],
  failed: ["WP_ACCOUNT_NOT_OPENED", 500],
} as const;

type Answer = Awaited<ReturnType<typeof startAccount | typeof finishAccount>>;
type Refusal = Extract<Answer, keyof typeof REFUSED | TooManyTries>;

export async function signUpOf(): Promise<NonNullable<Awaited<ReturnType<typeof signUpOfRequest>>>> {
  const signUp = await signUpOfRequest();
  if (signUp === null) throw new WpError("WP_SIGN_UP_NOT_CONNECTED", 409);
  return signUp;
}

export function refused(answer: Refusal): WpError {
  if (answer instanceof TooManyTries) return tooManyTries(answer);
  const [code, status] = REFUSED[answer];
  return new WpError(code, status);
}
