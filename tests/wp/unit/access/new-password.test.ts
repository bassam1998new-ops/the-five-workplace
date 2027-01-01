import { describe, expect, it } from "vitest";
import { setNewPassword } from "../../../../lib/wp/access/application/new-password";
import { createLimit, TooManyTries } from "../../../../lib/wp/access/domain/tries";
import { fakeAccounts, fakeVisitor, looseGuards } from "./fake-accounts";

const GOOD = "Correct horse 9";

describe("setting a new password", () => {
  it("uses the link with a good password", async () => {
    const accounts = fakeAccounts(null);
    await expect(setNewPassword(fakeVisitor(accounts), looseGuards(), "token", GOOD)).resolves.toBe(
      "changed",
    );
    expect(accounts.changePassword).toHaveBeenCalledExactlyOnceWith("token", GOOD);
  });

  it.each(["Short 9", "no capital here 9", "NO SMALL HERE 9", "Nothing but letters", `Aa9${"é".repeat(40)}`])(
    "keeps the link for a better password than %j",
    async (password) => {
      const accounts = fakeAccounts(null);
      await expect(setNewPassword(fakeVisitor(accounts), looseGuards(), "token", password)).resolves.toBe(
        "weak",
      );
      expect(accounts.changePassword).not.toHaveBeenCalled();
    },
  );

  it("stops a place that tries many links", async () => {
    const visitor = fakeVisitor(fakeAccounts(null, { changePassword: () => Promise.resolve("old-link") }));
    const guards = { ...looseGuards(), checks: createLimit({ place: 1, pair: 99, email: 99 }) };
    await expect(setNewPassword(visitor, guards, "one", GOOD)).resolves.toBe("old-link");
    await expect(setNewPassword(visitor, guards, "two", GOOD)).resolves.toEqual(new TooManyTries(600_000));
  });
});
