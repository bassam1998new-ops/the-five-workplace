import { LONGEST_OFFICE_NAME } from "../../shared/office-name";
import { officesOf } from "../domain/account";
import type { NewOffice, OpenOfficeAnswer } from "../ports";
import type { Visitor } from "./sign-in";

export type NewOfficeAnswer = OpenOfficeAnswer | { readonly result: "signed-out" | "bad-name" };

/** Opens an office for the signed-in person. A company they already own under this name is used, not copied. */
export async function openOffice({ accounts, choice }: Visitor, wanted: NewOffice): Promise<NewOfficeAnswer> {
  const name = wanted.name.trim();
  if (name === "" || name.length > LONGEST_OFFICE_NAME) return { result: "bad-name" };
  const account = await accounts.current();
  if (account === null) return { result: "signed-out" };
  if (account === "unavailable") return { result: "failed" };
  const office = await accounts.openOffice({ ...wanted, name });
  if (office.result === "opened") choice.remember(office.orgId);
  return office;
}

/** Works in one of the person's own offices from now on. */
export async function chooseOffice(
  { accounts, choice }: Visitor,
  orgId: string,
): Promise<"chosen" | "signed-out" | "no-access" | "not-loaded"> {
  const account = await accounts.current();
  if (account === null) return "signed-out";
  if (account === "unavailable") return "not-loaded";
  if (!officesOf(account).some((office) => office.orgId === orgId)) return "no-access";
  choice.remember(orgId);
  return "chosen";
}

/** Turns Workplace on in a company the person owns, and works there from now on. */
export async function turnOnWorkplace(
  { accounts, choice }: Visitor,
  orgId: string,
): Promise<"on" | "signed-out" | "not-owner" | "failed"> {
  const account = await accounts.current();
  if (account === null) return "signed-out";
  if (account === "unavailable") return "failed";
  const answer = await accounts.turnOnWorkplace(orgId);
  if (answer === "on") choice.remember(orgId);
  return answer;
}
