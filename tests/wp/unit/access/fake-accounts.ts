import { vi, type Mock } from "vitest";
import type { FiveAccount } from "../../../../lib/wp/access/domain/account";
import { createLimit } from "../../../../lib/wp/access/domain/tries";
import type { Guards, Visitor } from "../../../../lib/wp/access/application/sign-in";
import type { Accounts } from "../../../../lib/wp/access/ports";

type Company = FiveAccount["companies"][number];

/** A company that uses Workplace and belongs to somebody else, unless the test says otherwise. */
function company(over: Partial<Company> & Pick<Company, "orgId" | "name" | "role">): Company {
  return { isOwner: false, ownerName: "Karim", workplaceOn: true, otherProducts: [], ...over };
}

export const ACME = company({ orgId: "org-acme", name: "Acme", role: "owner", isOwner: true });
export const BLUE = company({ orgId: "org-blue", name: "Blue Harbor", role: "member" });
export const HR_ONLY = company({
  orgId: "org-hr",
  name: "HR only",
  role: null,
  isOwner: true,
  workplaceOn: false,
  otherProducts: ["The Five HR"],
});

export function accountIn(...companies: FiveAccount["companies"]): FiveAccount {
  return { name: "Sara", email: "sara@example.com", companies };
}

type FakeAccounts = { readonly [Name in keyof Accounts]: Mock<Accounts[Name]> };

export function fakeAccounts(
  account: FiveAccount | null | "unavailable",
  over: Partial<Accounts> = {},
): FakeAccounts {
  return {
    sendCode: vi.fn(over.sendCode ?? (() => Promise.resolve("sent"))),
    checkCode: vi.fn(over.checkCode ?? (() => Promise.resolve("signed-in"))),
    checkPassword: vi.fn(over.checkPassword ?? (() => Promise.resolve("signed-in"))),
    sendResetLink: vi.fn(over.sendResetLink ?? (() => Promise.resolve("sent"))),
    changePassword: vi.fn(over.changePassword ?? (() => Promise.resolve("changed"))),
    current: vi.fn(over.current ?? (() => Promise.resolve(account))),
    openOffice: vi.fn(over.openOffice ?? (() => Promise.resolve({ result: "opened", orgId: "org-new" }))),
    turnOnWorkplace: vi.fn(over.turnOnWorkplace ?? (() => Promise.resolve("on"))),
    signOut: vi.fn(over.signOut ?? (() => Promise.resolve())),
  };
}

/** One request. Its choice is kept the way a browser would, so a test reads what is left at the end. */
interface FakeVisitor extends Visitor {
  readonly accounts: FakeAccounts;
  readonly chosen: () => string | undefined;
}

export function fakeVisitor(accounts: FakeAccounts, chosenBefore?: string): FakeVisitor {
  let chosen = chosenBefore;
  return {
    accounts,
    choice: {
      remember: (orgId: string) => {
        chosen = orgId;
      },
      forget: () => {
        chosen = undefined;
      },
    },
    from: "192.0.2.1",
    now: 0,
    chosen: () => chosen,
  };
}

export function looseGuards(): Guards {
  const loose = { place: 99, pair: 99, email: 99 };
  return { sends: createLimit(loose), checks: createLimit(loose) };
}
