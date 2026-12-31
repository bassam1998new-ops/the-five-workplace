import { describe, expect, it } from "vitest";
import { askCode, signIn } from "../../../../lib/wp/access/application/sign-in";
import { createLimit } from "../../../../lib/wp/access/domain/tries";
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
    await expect(askCode(fakeVisitor(accounts), guards, "SARA@example.com", false)).resolves.toBe("too-many");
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
    await expect(signIn(fakeVisitor(accounts), guards, EMAIL, "000001")).resolves.toBe("too-many");
  });

  it.each(["wrong", "too-many", "failed"] as const)(
    "reads no account after the answer %s",
    async (answer) => {
      const accounts = fakeAccounts(accountIn(ACME), { checkCode: () => Promise.resolve(answer) });
      await expect(signIn(fakeVisitor(accounts), looseGuards(), EMAIL, "123456")).resolves.toBe(answer);
      expect(accounts.current).not.toHaveBeenCalled();
    },
  );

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
