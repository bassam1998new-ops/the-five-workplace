import { CHOOSE_COMPANY, OFFICE, SIGN_IN } from "../../../../components/wp/access/addresses";
import { officeNameOf, type Refusal, type SignUpForm } from "../../../../components/wp/access/SignUp";
import type { Locale } from "../../../../lib/wp/shared/i18n/locale";
import { answerOf, client, waitOf, type Reply } from "../requests";

export type Trouble =
  | { readonly kind: "refused"; readonly refusal: Refusal }
  | { readonly kind: "too-many"; readonly seconds: number }
  | { readonly kind: "code-wrong" | "code-old" | "failed" };

type StartResult = { readonly kind: "sent" } | Trouble;
/** Where to go, or what went wrong. */
type FinishResult = { readonly kind: "open"; readonly next: string } | Trouble;

interface Refused extends Reply {
  readonly error?: { readonly error: { readonly code: string } };
}

const refused = (field: Refusal["field"], error: Refusal["error"]): Trouble => ({
  kind: "refused",
  refusal: { field, error },
});

const TROUBLES = new Map<string | undefined, Trouble>([
  ["WP_EMAIL_INVALID", refused("email", "signIn.emailInvalid")],
  ["WP_ACCOUNT_EXISTS", refused("email", "signUp.emailTaken")],
  ["WP_INVITE_WAITING", refused("email", "signUp.invited")],
  ["WP_PASSWORD_WEAK", refused("password", "resetPassword.passwordWeak")],
  ["WP_PASSWORD_LEAKED", refused("password", "signUp.passwordLeaked")],
  ["WP_CODE_WRONG", { kind: "code-wrong" }],
  ["WP_CODE_OLD", { kind: "code-old" }],
  ["WP_SIGN_UP_ENDED", { kind: "code-old" }],
]);

function troubleOf(answer: Refused | null): Trouble {
  const seconds = waitOf(answer);
  if (seconds !== undefined) return { kind: "too-many", seconds };
  return TROUBLES.get(answer?.error?.error.code) ?? { kind: "failed" };
}

const personOf = ({ email, password, firstName, lastName }: SignUpForm, locale: Locale) => ({
  email,
  password,
  firstName: firstName.trim(),
  lastName: lastName.trim(),
  locale,
  termsAccepted: true as const,
});

/** Emails a code. Asking again sends another one. */
export async function startAccount(form: SignUpForm, locale: Locale): Promise<StartResult> {
  const answer = await answerOf(client().POST("/auth/new-account", { body: personOf(form, locale) }));
  return answer?.response.ok ? { kind: "sent" } : troubleOf(answer);
}

const NEXT = { office: OFFICE, companies: CHOOSE_COMPANY, "sign-in": SIGN_IN };

/** Opens the account and the office. The details go along again, because nobody kept the password. */
export async function finishAccount(form: SignUpForm, locale: Locale, code: string): Promise<FinishResult> {
  const office = { name: officeNameOf(form), accountType: form.accountType };
  const body = { person: personOf(form, locale), code, office };
  const answer = await answerOf(client().POST("/auth/new-account/finish", { body }));
  return answer?.data ? { kind: "open", next: NEXT[answer.data.next] } : troubleOf(answer);
}
