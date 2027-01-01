const SHORTEST = 12;
// The accounts service reads no further than this.
const LONGEST_BYTES = 72;

export interface PasswordChecks {
  readonly long: boolean;
  readonly bothCases: boolean;
  readonly numberOrSymbol: boolean;
}

/** The three checks a new password has to pass. The page shows them, and the server repeats them. */
export function passwordChecks(password: string): PasswordChecks {
  return {
    long: password.length >= SHORTEST,
    bothCases: /\p{Ll}/u.test(password) && /\p{Lu}/u.test(password),
    numberOrSymbol: /[^\p{L}\s]/u.test(password),
  };
}

export function isGoodPassword(password: string): boolean {
  const fits = new TextEncoder().encode(password).length <= LONGEST_BYTES;
  return fits && Object.values(passwordChecks(password)).every(Boolean);
}
