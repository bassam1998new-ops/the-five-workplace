import { onlyOfficeOf, type FiveAccount } from "../domain/account";
import { TooManyTries, type Limit } from "../domain/tries";
import type { Accounts, CheckAnswer, CompanyChoice, SendCodeAnswer } from "../ports";

const EMAIL = /^\S+@\S+\.\S{2,}$/u;
const CODE = /^[0-9]{6}$/u;
const LONGEST_EMAIL = 254;
// The accounts service counts too, and does not say for how long.
const ITS_WAIT_MS = 60_000;

/** One request: whose session it carries, which company it works in, and where it came from. */
export interface Visitor {
  readonly accounts: Accounts;
  readonly choice: CompanyChoice;
  readonly from: string;
  readonly now: number;
}

export interface Guards {
  readonly sends: Limit;
  readonly checks: Limit;
}

type SendAnswer = "sent" | "failed" | "bad-email" | TooManyTries;
type SignInAnswer = FiveAccount | "wrong" | "refused" | "failed" | "not-loaded" | TooManyTries;

/** The answer of the accounts service, with a time to wait. */
export function withWait<Answer extends string>(answer: Answer): Exclude<Answer, "too-many"> | TooManyTries {
  return answer === "too-many" ? new TooManyTries(ITS_WAIT_MS) : (answer as Exclude<Answer, "too-many">);
}

function tidyEmail(value: string): string | undefined {
  const email = value.trim().toLowerCase();
  return email.length <= LONGEST_EMAIL && EMAIL.test(email) ? email : undefined;
}

async function sendTo(
  { from, now }: Visitor,
  { sends }: Guards,
  typedEmail: string,
  send: (email: string) => Promise<SendCodeAnswer>,
): Promise<SendAnswer> {
  const email = tidyEmail(typedEmail);
  if (email === undefined) return "bad-email";
  return sends.take(email, from, now) ?? withWait(await send(email));
}

export function askCode(
  visitor: Visitor,
  guards: Guards,
  typedEmail: string,
  mayStart: boolean,
): Promise<SendAnswer> {
  return sendTo(visitor, guards, typedEmail, (email) => visitor.accounts.sendCode(email, mayStart));
}

export function askResetLink(
  visitor: Visitor,
  guards: Guards,
  typedEmail: string,
  page: string,
): Promise<SendAnswer> {
  return sendTo(visitor, guards, typedEmail, (email) => visitor.accounts.sendResetLink(email, page));
}

/** Signs in and picks the company when there is only one. A session that may not be used is ended. */
async function enter(
  { accounts, choice, from, now }: Visitor,
  { checks }: Guards,
  typedEmail: string,
  check: (email: string) => Promise<CheckAnswer>,
): Promise<SignInAnswer> {
  const email = tidyEmail(typedEmail);
  if (email === undefined) return "wrong";
  const checked = checks.take(email, from, now) ?? withWait(await check(email));
  if (checked !== "signed-in") return checked;

  choice.forget();
  const account = await accounts.current();
  if (account === null) {
    await accounts.signOut();
    return "refused";
  }
  if (account === "unavailable") return "not-loaded";
  const only = onlyOfficeOf(account);
  if (only !== undefined) choice.remember(only.orgId);
  return account;
}

export async function signIn(
  visitor: Visitor,
  guards: Guards,
  typedEmail: string,
  code: string,
): Promise<SignInAnswer> {
  if (!CODE.test(code)) return "wrong";
  return enter(visitor, guards, typedEmail, (email) => visitor.accounts.checkCode(email, code));
}

/** Never says which of the two was wrong. */
export async function signInWithPassword(
  visitor: Visitor,
  guards: Guards,
  typedEmail: string,
  password: string,
): Promise<SignInAnswer> {
  if (password === "") return "wrong";
  return enter(visitor, guards, typedEmail, (email) => visitor.accounts.checkPassword(email, password));
}
