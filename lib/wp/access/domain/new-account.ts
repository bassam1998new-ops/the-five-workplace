/** Who somebody says they are, before their email is proven. */
export interface NewPerson {
  readonly email: string;
  readonly password: string;
  readonly firstName: string;
  readonly lastName: string;
  /** The language of the email with the code. */
  readonly locale: "en" | "ar";
}

/** One try to open an account. The ticket ties it to this browser, so a code alone opens nothing. */
export interface Attempt {
  readonly id: string;
  readonly ticket: string;
}
