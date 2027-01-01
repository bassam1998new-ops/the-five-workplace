const EMAIL = /^\S+@\S+\.\S{2,}$/u;
const LONGEST = 254;

/** The address as the accounts service keeps it, or undefined when it cannot be one. */
export function tidyEmail(typed: string): string | undefined {
  const email = typed.trim().toLowerCase();
  return email.length <= LONGEST && EMAIL.test(email) ? email : undefined;
}
