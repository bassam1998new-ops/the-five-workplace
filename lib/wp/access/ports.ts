import type { FiveAccount } from "./domain/account";
import type { Attempt, NewPerson } from "./domain/new-account";
import type { TooManyTries } from "./domain/tries";

export type SendCodeAnswer = "sent" | "too-many" | "failed";
export type CheckAnswer = "signed-in" | "wrong" | "too-many" | "failed";
export type NewPasswordAnswer = "changed" | "old-link" | "too-many" | "failed";
export type OpenOfficeAnswer =
  { readonly result: "opened"; readonly orgId: string } | { readonly result: "too-many" | "failed" };

export interface NewOffice {
  readonly name: string;
  readonly accountType: "company" | "freelancer";
}

/** The Five accounts service. Each request gets its own, tied to that request's session. */
export interface Accounts {
  /** A code for an unknown address starts a new account only when `mayStart` is true. */
  readonly sendCode: (email: string, mayStart: boolean) => Promise<SendCodeAnswer>;
  readonly checkCode: (email: string, code: string) => Promise<CheckAnswer>;
  readonly checkPassword: (email: string, password: string) => Promise<CheckAnswer>;
  /** The link in the email opens `page`, with a token that works once. */
  readonly sendResetLink: (email: string, page: string) => Promise<SendCodeAnswer>;
  /** Uses up the token. The person signs in with the new password after this. */
  readonly changePassword: (token: string, password: string) => Promise<NewPasswordAnswer>;
  /** Null when nobody is signed in, or the session may not be used here. A service that is away says neither. */
  readonly current: () => Promise<FiveAccount | null | "unavailable">;
  readonly openOffice: (office: NewOffice) => Promise<OpenOfficeAnswer>;
  /** Only the owner of the company may. Where Workplace is on already, the owner gets their place in it. */
  readonly turnOnWorkplace: (orgId: string) => Promise<"on" | "not-owner" | "failed">;
  readonly signOut: () => Promise<void>;
}

/** Remembers which company this browser works in. The database checks it again on every request. */
export interface CompanyChoice {
  readonly remember: (orgId: string) => void;
  readonly forget: () => void;
}

export type AccountRefusal =
  | "bad-email"
  | "bad-name"
  | "password-weak"
  | "password-leaked"
  | "code-wrong"
  | "code-old"
  | "start-again"
  | "has-account"
  | "invited"
  | "failed";

/** Opens The Five accounts. Nothing exists, and no password is kept, until the code from the email is right. */
export interface NewAccounts {
  /** With an earlier attempt it sends another code for the same try. */
  readonly start: (
    person: NewPerson,
    from: string,
    again: Attempt | undefined,
  ) => Promise<{ readonly attempt: Attempt } | AccountRefusal | TooManyTries>;
  readonly finish: (
    person: NewPerson,
    from: string,
    attempt: Attempt,
    code: string,
  ) => Promise<"made" | AccountRefusal | TooManyTries>;
}

/** Keeps the attempt between the two steps, where no script of the page can read it. */
export interface AttemptMemory {
  readonly read: () => Attempt | undefined;
  readonly keep: (attempt: Attempt) => void;
  readonly forget: () => void;
}
