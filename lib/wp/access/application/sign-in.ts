import { onlyOfficeOf, type FiveAccount } from "../domain/account";
import type { Limit } from "../domain/tries";
import type { Accounts, CompanyChoice, SendCodeAnswer } from "../ports";

const EMAIL = /^\S+@\S+\.\S{2,}$/u;
const CODE = /^[0-9]{6}$/u;
const LONGEST_EMAIL = 254;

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

export type AskCodeAnswer = SendCodeAnswer | "bad-email";
export type SignInProblem = "wrong" | "too-many" | "refused" | "failed" | "not-loaded";

function tidyEmail(value: string): string | undefined {
  const email = value.trim().toLowerCase();
  return email.length <= LONGEST_EMAIL && EMAIL.test(email) ? email : undefined;
}

export async function askCode(
  { accounts, from, now }: Visitor,
  guards: Guards,
  typedEmail: string,
  mayStart: boolean,
): Promise<AskCodeAnswer> {
  const email = tidyEmail(typedEmail);
  if (email === undefined) return "bad-email";
  if (!guards.sends.take(email, from, now)) return "too-many";
  return accounts.sendCode(email, mayStart);
}

/** Signs in and picks the company when there is only one. A session that may not be used is ended. */
export async function signIn(
  { accounts, choice, from, now }: Visitor,
  guards: Guards,
  typedEmail: string,
  code: string,
): Promise<FiveAccount | SignInProblem> {
  const email = tidyEmail(typedEmail);
  if (email === undefined || !CODE.test(code)) return "wrong";
  if (!guards.checks.take(email, from, now)) return "too-many";
  const checked = await accounts.checkCode(email, code);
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
