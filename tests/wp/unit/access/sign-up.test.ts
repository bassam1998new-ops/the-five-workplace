import { describe, expect, it } from "vitest";
import { finishAccount, startAccount } from "../../../../lib/wp/access/application/sign-up";
import { createLimit, TooManyTries } from "../../../../lib/wp/access/domain/tries";
import type { NewAccounts } from "../../../../lib/wp/access/ports";
import { accountIn, ATTEMPT, fakeAccounts, fakeSignUp, fakeVisitor, looseGuards } from "./fake-accounts";

const PERSON = {
  email: " Sara@Example.com ",
  password: "Correct horse 9",
  firstName: "Sara",
  lastName: "Nabil",
  locale: "en",
} as const;
const TIDY = { ...PERSON, email: "sara@example.com" };
const OFFICE = { name: "Harbor Studio", accountType: "company" } as const;
const FINISH = { person: PERSON, code: "481920", office: OFFICE };
const NEW = accountIn();

describe("asking for the code", () => {
  it("keeps the attempt, and uses it again for another code", async () => {
    const signUp = fakeSignUp();
    const visitor = fakeVisitor(fakeAccounts(null));
    await expect(startAccount(visitor, looseGuards(), signUp, PERSON)).resolves.toBe("sent");
    expect(signUp.kept()).toEqual(ATTEMPT);
    await startAccount(visitor, looseGuards(), signUp, PERSON);
    expect(signUp.newAccounts.start.mock.calls).toEqual([
      [TIDY, visitor.from, undefined],
      [TIDY, visitor.from, ATTEMPT],
    ]);
  });

  it.each([
    [{ ...PERSON, email: "sara" }, "bad-email"],
    [{ ...PERSON, password: "short" }, "password-weak"],
  ])("refuses what the page should have caught: %o", async (person, refusal) => {
    const signUp = fakeSignUp();
    const visitor = fakeVisitor(fakeAccounts(null));
    await expect(startAccount(visitor, looseGuards(), signUp, person)).resolves.toBe(refusal);
    await expect(finishAccount(visitor, looseGuards(), signUp, { ...FINISH, person })).resolves.toBe(refusal);
    expect(signUp.newAccounts.start).not.toHaveBeenCalled();
  });

  it("starts a new attempt when the earlier one ended", async () => {
    const attempt = { ...ATTEMPT, ticket: "new" };
    const start: NewAccounts["start"] = (_person, _from, again) =>
      Promise.resolve(again === undefined ? { attempt } : "start-again");
    const signUp = fakeSignUp({ start }, ATTEMPT);
    const answer = startAccount(fakeVisitor(fakeAccounts(null)), looseGuards(), signUp, PERSON);
    await expect(answer).resolves.toBe("sent");
    expect(signUp.kept()).toEqual(attempt);
  });

  it("stops an address that asks too often", async () => {
    const signUp = fakeSignUp();
    const guards = { ...looseGuards(), sends: createLimit({ place: 99, pair: 1, email: 99 }) };
    const visitor = fakeVisitor(fakeAccounts(null));
    await startAccount(visitor, guards, signUp, PERSON);
    await expect(startAccount(visitor, guards, signUp, PERSON)).resolves.toEqual(new TooManyTries(600_000));
  });
});

describe("opening the account", () => {
  it("signs in and works in the new office", async () => {
    const signUp = fakeSignUp({}, ATTEMPT);
    const visitor = fakeVisitor(fakeAccounts(NEW), "org-of-someone-else");
    await expect(finishAccount(visitor, looseGuards(), signUp, FINISH)).resolves.toBe("office");
    expect(signUp.newAccounts.finish).toHaveBeenCalledExactlyOnceWith(TIDY, visitor.from, ATTEMPT, "481920");
    expect(visitor.accounts.checkPassword).toHaveBeenCalledExactlyOnceWith(TIDY.email, TIDY.password);
    expect(visitor.accounts.openOffice).toHaveBeenCalledExactlyOnceWith(OFFICE);
    expect(visitor.chosen()).toBe("org-new");
    expect(signUp.kept()).toBeUndefined();
  });

  it("goes on without the office, or without the session, when only that failed", async () => {
    const noOffice = fakeAccounts(NEW, { openOffice: () => Promise.resolve({ result: "failed" }) });
    const noSession = fakeAccounts(NEW, { checkPassword: () => Promise.resolve("failed") });
    const finish = (accounts: typeof noOffice) =>
      finishAccount(fakeVisitor(accounts), looseGuards(), fakeSignUp({}, ATTEMPT), FINISH);
    await expect(finish(noOffice)).resolves.toBe("no-office");
    await expect(finish(noSession)).resolves.toBe("signed-out");
    expect(noSession.openOffice).not.toHaveBeenCalled();
  });

  it("does not ask with half a code, or without an attempt in this browser", async () => {
    const visitor = fakeVisitor(fakeAccounts(null));
    const signUp = fakeSignUp({}, ATTEMPT);
    await expect(finishAccount(visitor, looseGuards(), signUp, { ...FINISH, code: "48" })).resolves.toBe(
      "code-wrong",
    );
    await expect(finishAccount(visitor, looseGuards(), fakeSignUp(), FINISH)).resolves.toBe("start-again");
    expect(signUp.newAccounts.finish).not.toHaveBeenCalled();
  });

  it("keeps the attempt after a wrong code, and drops it once it ended", async () => {
    const visitor = fakeVisitor(fakeAccounts(null));
    const wrong = fakeSignUp({ finish: () => Promise.resolve("code-wrong") }, ATTEMPT);
    await expect(finishAccount(visitor, looseGuards(), wrong, FINISH)).resolves.toBe("code-wrong");
    expect(wrong.kept()).toEqual(ATTEMPT);
    const ended = fakeSignUp({ finish: () => Promise.resolve("start-again") }, ATTEMPT);
    await finishAccount(visitor, looseGuards(), ended, FINISH);
    expect(ended.kept()).toBeUndefined();
    expect(visitor.accounts.checkPassword).not.toHaveBeenCalled();
  });

  it("stops somebody who keeps guessing", async () => {
    const guards = { ...looseGuards(), checks: createLimit({ place: 99, pair: 0, email: 99 }) };
    const signUp = fakeSignUp({}, ATTEMPT);
    await expect(
      finishAccount(fakeVisitor(fakeAccounts(null)), guards, signUp, FINISH),
    ).resolves.toBeInstanceOf(TooManyTries);
    expect(signUp.newAccounts.finish).not.toHaveBeenCalled();
  });
});
