import { tidyEmail } from "../../shared/email";
import { isGoodPassword } from "../../shared/new-password";
import type { NewPerson } from "../domain/new-account";
import { TooManyTries } from "../domain/tries";
import type { AccountRefusal, AttemptMemory, NewAccounts, NewOffice } from "../ports";
import { openOffice } from "./offices";
import { CODE, type Guards, type Visitor } from "./sign-in";

/** What only signing up needs, next to the visitor. */
export interface SignUp {
  readonly newAccounts: NewAccounts;
  readonly memory: AttemptMemory;
}

type StartAnswer = "sent" | AccountRefusal | TooManyTries;
/** Once the account is there, nothing is refused any more: the person goes on from where the steps stopped. */
type FinishAnswer = "office" | "no-office" | "signed-out" | AccountRefusal | TooManyTries;

interface Finish {
  readonly person: NewPerson;
  readonly code: string;
  readonly office: NewOffice;
}

/** With the tidied email, or what the page should have caught already. */
function checked(typed: NewPerson): NewPerson | "bad-email" | "password-weak" {
  const email = tidyEmail(typed.email);
  if (email === undefined) return "bad-email";
  return isGoodPassword(typed.password) ? { ...typed, email } : "password-weak";
}

/** Emails the code. Nobody learns here whether the address has an account. */
export async function startAccount(
  { from, now }: Visitor,
  { sends }: Guards,
  { newAccounts, memory }: SignUp,
  typed: NewPerson,
): Promise<StartAnswer> {
  const person = checked(typed);
  if (typeof person === "string") return person;
  const wait = sends.take(person.email, from, now);
  if (wait !== undefined) return wait;
  const earlier = memory.read();
  let answer = await newAccounts.start(person, from, earlier);
  if (answer === "start-again" && earlier !== undefined) {
    memory.forget();
    answer = await newAccounts.start(person, from, undefined);
  }
  if (typeof answer === "string" || answer instanceof TooManyTries) return answer;
  memory.keep(answer.attempt);
  return "sent";
}

/** Opens the account, signs in and opens the office. */
export async function finishAccount(
  visitor: Visitor,
  { checks }: Guards,
  { newAccounts, memory }: SignUp,
  { person: typed, code, office }: Finish,
): Promise<FinishAnswer> {
  const person = checked(typed);
  if (typeof person === "string") return person;
  if (!CODE.test(code)) return "code-wrong";
  const attempt = memory.read();
  if (attempt === undefined) return "start-again";
  const { accounts, choice, from, now } = visitor;
  const wait = checks.take(person.email, from, now);
  if (wait !== undefined) return wait;

  const answer = await newAccounts.finish(person, from, attempt, code);
  if (answer === "start-again") memory.forget();
  if (answer !== "made") return answer;
  memory.forget();
  if ((await accounts.checkPassword(person.email, person.password)) !== "signed-in") return "signed-out";
  choice.forget();
  return (await openOffice(visitor, office)).result === "opened" ? "office" : "no-office";
}
