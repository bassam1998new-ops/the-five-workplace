import { tidyEmail } from "../../../../lib/wp/shared/email";
import { LONGEST_OFFICE_NAME } from "../../../../lib/wp/shared/office-name";
import { passwordErrorsOf } from "../PasswordPair";

/** Everything the person typed. */
export interface SignUpForm {
  readonly accountType: "company" | "freelancer";
  readonly firstName: string;
  readonly lastName: string;
  readonly company: string;
  readonly email: string;
  readonly password: string;
  readonly again: string;
  readonly agrees: boolean;
}

export const EMPTY_SIGN_UP: SignUpForm = {
  accountType: "company",
  firstName: "",
  lastName: "",
  company: "",
  email: "",
  password: "",
  again: "",
  agrees: false,
};

type FieldName = Exclude<keyof SignUpForm, "accountType">;

/** The name of the words, from the root of the word files. */
export type FieldError =
  | `signUp.${"firstMissing" | "lastMissing" | "termsMissing" | "emailTaken" | "invited" | "passwordLeaked"}`
  | `signIn.${"emailMissing" | "emailInvalid"}`
  | `resetPassword.${"passwordMissing" | "passwordWeak" | "againMissing" | "differ"}`
  | "newCompany.nameMissing";

/** What the server said about one field. It holds until the person changes that field. */
export interface Refusal {
  readonly field: "email" | "password";
  readonly error: FieldError;
}

const isEmpty = (typed: string): boolean => typed.trim() === "";

export function errorsOf(form: SignUpForm): ReadonlyMap<FieldName, FieldError> {
  const { password, again } = passwordErrorsOf(form);
  const errors = new Map<FieldName, FieldError>();
  if (isEmpty(form.firstName)) errors.set("firstName", "signUp.firstMissing");
  if (isEmpty(form.lastName)) errors.set("lastName", "signUp.lastMissing");
  if (form.accountType === "company" && isEmpty(form.company))
    errors.set("company", "newCompany.nameMissing");
  if (isEmpty(form.email)) errors.set("email", "signIn.emailMissing");
  else if (tidyEmail(form.email) === undefined) errors.set("email", "signIn.emailInvalid");
  if (password) errors.set("password", `resetPassword.${password}`);
  if (again) errors.set("again", `resetPassword.${again}`);
  if (!form.agrees) errors.set("agrees", "signUp.termsMissing");
  return errors;
}

/** A freelancer's office carries their own name. */
export function officeNameOf({ accountType, company, firstName, lastName }: SignUpForm): string {
  if (accountType === "company") return company.trim();
  const fullName = `${firstName.trim()} ${lastName.trim()}`;
  return fullName.length <= LONGEST_OFFICE_NAME ? fullName : firstName.trim().slice(0, LONGEST_OFFICE_NAME);
}

const PRIVATE_MAIL = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com"];

/** An address colleagues would not look for. */
export function isPrivateMail(typed: string): boolean {
  const domain = tidyEmail(typed)?.split("@").at(-1);
  return domain !== undefined && PRIVATE_MAIL.includes(domain);
}
