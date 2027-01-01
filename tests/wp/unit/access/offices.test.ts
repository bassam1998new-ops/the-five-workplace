import { describe, expect, it } from "vitest";
import { chooseOffice, openOffice, turnOnWorkplace } from "../../../../lib/wp/access/application/offices";
import { ACME, accountIn, BLUE, fakeAccounts, fakeVisitor, HR_ONLY } from "./fake-accounts";

const called = (name: string) => ({ name, accountType: "company" }) as const;

describe("opening an office", () => {
  it("opens it under the tidied name and works in it", async () => {
    const accounts = fakeAccounts(accountIn());
    const visitor = fakeVisitor(accounts, "org-acme");
    await expect(openOffice(visitor, called("  New Co "))).resolves.toEqual({
      result: "opened",
      orgId: "org-new",
    });
    expect(accounts.openOffice).toHaveBeenCalledExactlyOnceWith(called("New Co"));
    expect(visitor.chosen()).toBe("org-new");
  });

  it("asks a signed-out person to sign in first", async () => {
    const accounts = fakeAccounts(null);
    await expect(openOffice(fakeVisitor(accounts), called("New Co"))).resolves.toEqual({
      result: "signed-out",
    });
    expect(accounts.openOffice).not.toHaveBeenCalled();
  });

  it.each(["   ", "x".repeat(29)])("refuses the name %j", async (name) => {
    await expect(openOffice(fakeVisitor(fakeAccounts(accountIn())), called(name))).resolves.toEqual({
      result: "bad-name",
    });
  });

  it("keeps the old choice when no office opened", async () => {
    const accounts = fakeAccounts(accountIn(ACME), {
      openOffice: () => Promise.resolve({ result: "too-many" }),
    });
    const visitor = fakeVisitor(accounts, "org-acme");
    await expect(openOffice(visitor, called("New Co"))).resolves.toEqual({ result: "too-many" });
    expect(visitor.chosen()).toBe("org-acme");
  });
});

describe("choosing an office", () => {
  it("works in the chosen one", async () => {
    const visitor = fakeVisitor(fakeAccounts(accountIn(ACME, BLUE)), "org-acme");
    await expect(chooseOffice(visitor, "org-blue")).resolves.toBe("chosen");
    expect(visitor.chosen()).toBe("org-blue");
  });

  it.each(["org-hr", "org-of-someone-else"])("never enters %s", async (orgId) => {
    const visitor = fakeVisitor(fakeAccounts(accountIn(ACME, HR_ONLY)), "org-acme");
    await expect(chooseOffice(visitor, orgId)).resolves.toBe("no-access");
    expect(visitor.chosen()).toBe("org-acme");
  });

  it("asks a signed-out person to sign in first", async () => {
    await expect(chooseOffice(fakeVisitor(fakeAccounts(null)), "org-acme")).resolves.toBe("signed-out");
  });
});

describe("turning on Workplace", () => {
  it("works in the company from then on", async () => {
    const accounts = fakeAccounts(accountIn(ACME, HR_ONLY));
    const visitor = fakeVisitor(accounts, "org-acme");
    await expect(turnOnWorkplace(visitor, "org-hr")).resolves.toBe("on");
    expect(accounts.turnOnWorkplace).toHaveBeenCalledExactlyOnceWith("org-hr");
    expect(visitor.chosen()).toBe("org-hr");
  });

  it.each(["not-owner", "failed"] as const)("keeps the old choice when the answer is %s", async (answer) => {
    const accounts = fakeAccounts(accountIn(ACME), { turnOnWorkplace: () => Promise.resolve(answer) });
    const visitor = fakeVisitor(accounts, "org-acme");
    await expect(turnOnWorkplace(visitor, "org-hr")).resolves.toBe(answer);
    expect(visitor.chosen()).toBe("org-acme");
  });

  it.each([
    [null, "signed-out"],
    ["unavailable", "failed"],
  ] as const)("changes nothing while the account is %s", async (account, answer) => {
    const accounts = fakeAccounts(account);
    await expect(turnOnWorkplace(fakeVisitor(accounts), "org-hr")).resolves.toBe(answer);
    expect(accounts.turnOnWorkplace).not.toHaveBeenCalled();
  });
});
