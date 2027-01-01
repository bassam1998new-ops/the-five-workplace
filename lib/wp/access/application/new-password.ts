import { isGoodPassword } from "../../shared/domain/new-password";
import type { TooManyTries } from "../domain/tries";
import type { NewPasswordAnswer } from "../ports";
import { withWait, type Guards, type Visitor } from "./sign-in";

type Answer = Exclude<NewPasswordAnswer, "too-many"> | "weak" | TooManyTries;

/** Sets the password of whoever opened the link. A weak one is refused first, because the link works once. */
export async function setNewPassword(
  { accounts, from, now }: Visitor,
  { checks }: Guards,
  token: string,
  password: string,
): Promise<Answer> {
  if (!isGoodPassword(password)) return "weak";
  return checks.take(token, from, now) ?? withWait(await accounts.changePassword(token, password));
}
