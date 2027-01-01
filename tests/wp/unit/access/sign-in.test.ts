import { describe, expect, it } from "vitest";
import {
  askCode,
  askResetLink,
  signIn,
  signInWithPassword,
} from "../../../../lib/wp/access/application/sign-in";
import { createLimit, TooManyTries } from "../../../../lib/wp/access/domain/tries";
import { ACME, accountIn, BLUE, fakeAccounts, fakeVisitor, HR_ONLY, looseGuards } from "./fake-accounts";

const EMAIL = "sara@example.com";

describe("asking for a code", () => {
  it("sends it to the tidied address", async () => {
    const accounts = fakeAccounts(null);
    await expect(askCode(fakeVisitor(accounts), looseGuards(), " Sara@Example.com ", false)).resolves.toBe(
      "sent",
    );
    expect(accounts.sendCode).toHaveBeenCalledExactlyOnceWith(EMAIL, false);
  });

  it.each(["", "sara", "sara@example", `${"a".repeat(250)}@example.com`])(
    "never sends to %j",
    async (typed) => {
      const accounts = fakeAccounts(null);
      await expect(askCode(fakeVisitor(accounts), looseGuards(), typed, true)).resolves.toBe("bad-email");
      expect(accounts.sendCode).not.toHaveBeenCalled();
    },
  );

  it("stops one address, however it is written", async () => {
    const accounts = fakeAccounts(null);
    const guards = { ...looseGuards(), sends: createLimit({ place: 99, pair: 1, email: 99 }) };
    await askCode(fakeVisitor(accounts), guards, EMAIL, false);
    await expect(askCode(fakeVisitor(accounts), guards, "SARA@example.com", false)).resolves.toEqual(
      new TooManyTries(600_000),
    );
    expect(accounts.sendCode).toHaveBeenCalledOnce();
  });
});

describe("signing in with the code", () => {
  it("opens the only office a person has, whatever was chosen before", async () => {
    const visitor = fakeVisitor(fakeAccounts(accountIn(ACME, HR_ONLY)), "org-of-someone-else");
    await expect(signIn(visitor, looseGuards(), EMAIL, "123456")).resolves.toEqual(accountIn(ACME, HR_ONLY));
    expect(visitor.chosen()).toBe("org-acme");
  });

  it.each([[ACME, BLUE], [HR_ONLY]])(
    "picks no company when there is not exactly one office",
    async (...companies) => {
      const visitor = fakeVisitor(fakeAccounts(accountIn(...companies)), "org-of-someone-else");
      await signIn(visitor, looseGuards(), EMAIL, "123456");
      expect(visitor.chosen()).toBeUndefined();
    },
  );

  it.each(["", "12345", "1234567", "12345a", "١٢٣٤٥٦"])(
    "refuses the code %j without asking",
    async (code) => {
      const accounts = fakeAccounts(accountIn(ACME));
      await expect(signIn(fakeVisitor(accounts), looseGuards(), EMAIL, code)).resolves.toBe("wrong");
      expect(accounts.checkCode).not.toHaveBeenCalled();
    },
  );

  it("stops somebody who keeps guessing", async () => {
    const accounts = fakeAccounts(null, { checkCode: () => Promise.resolve("wrong") });
    const guards = { ...looseGuards(), checks: createLimit({ place: 99, pair: 1, email: 99 }) };
    await expect(signIn(fakeVisitor(accounts), guards, EMAIL, "000000")).resolves.toBe("wrong");
    await expect(signIn(fakeVisitor(accounts), guards, EMAIL, "000001")).resolves.toEqual(
      new TooManyTries(600_000),
    );
  });

  it.each([
    ["wrong", "wrong"],
    ["failed", "failed"],
    ["too-many", new TooManyTries(60_000)],
  ] as const)("reads no account after the answer %s", async (answer, expected) => {
    const accounts = fakeAccounts(accountIn(ACME), { checkCode: () => Promise.resolve(answer) });
    await expect(signIn(fakeVisitor(accounts), looseGuards(), EMAIL, "123456")).resolves.toEqual(expected);
    expect(accounts.current).not.toHaveBeenCalled();
  });

  it("leaves no session behind when the account may not be used here", async () => {
    const accounts = fakeAccounts(null);
    const visitor = fakeVisitor(accounts, "org-acme");
    await expect(signIn(visitor, looseGuards(), EMAIL, "123456")).resolves.toBe("refused");
    expect(accounts.signOut).toHaveBeenCalledOnce();
    expect(visitor.chosen()).toBeUndefined();
  });

  it("keeps the new session when the account cannot be read right now", async () => {
    const accounts = fakeAccounts("unavailable");
    await expect(signIn(fakeVisitor(accounts), looseGuards(), EMAIL, "123456")).resolves.toBe("not-loaded");
    expect(accounts.signOut).not.toHaveBeenCalled();
  });
});

describe("signing in with a password", () => {
  const sign = (accounts: ReturnType<typeof fakeAccounts>, password: string, guards = looseGuards()) =>
    signInWithPassword(fakeVisitor(accounts), guards, " Sara@Example.com ", password);

  it("checks the tidied address with the password exactly as typed", async () => {
    const accounts = fakeAccounts(accountIn(ACME));
    await expect(sign(accounts, " With spaces ")).resolves.toEqual(accountIn(ACME));
    expect(accounts.checkPassword).toHaveBeenCalledExactlyOnceWith(EMAIL, " With spaces ");
  });

  it("does not ask about an empty password", async () => {
    const accounts = fakeAccounts(accountIn(ACME));
    await expect(sign(accounts, "")).resolves.toBe("wrong");
    expect(accounts.checkPassword).not.toHaveBeenCalled();
  });

  it("shares its tries with the code, so a guesser cannot switch", async () => {
    const accounts = fakeAccounts(null, { checkCode: () => Promise.resolve("wrong") });
    const guards = { ...looseGuards(), checks: createLimit({ place: 99, pair: 1, email: 99 }) };
    await signIn(fakeVisitor(accounts), guards, EMAIL, "000000");
    await expect(sign(accounts, "guess", guards)).resolves.toBeInstanceOf(TooManyTries);
    expect(accounts.checkPassword).not.toHaveBeenCalled();
  });
});

describe("asking for a reset link", () => {
  it("sends it to the tidied address, for the page that opens it", async () => {
    const accounts = fakeAccounts(null);
    const page = "https://workplace.example.com/reset";
    await expect(
      askResetLink(fakeVisitor(accounts), looseGuards(), " Sara@Example.com ", page),
    ).resolves.toBe("sent");
    expect(accounts.sendResetLink).toHaveBeenCalledExactlyOnceWith(EMAIL, page);
  });
});
