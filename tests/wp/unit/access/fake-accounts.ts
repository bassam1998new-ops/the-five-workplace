import { vi, type Mock } from "vitest";
import type { FiveAccount } from "../../../../lib/wp/access/domain/account";
import { createLimit } from "../../../../lib/wp/access/domain/tries";
import type { Guards, Visitor } from "../../../../lib/wp/access/application/sign-in";
import type { Accounts } from "../../../../lib/wp/access/ports";

export const ACME = { orgId: "org-acme", name: "Acme", role: "owner" } as const;
export const BLUE = { orgId: "org-blue", name: "Blue Harbor", role: "member" } as const;
export const HR_ONLY = { orgId: "org-hr", name: "HR only", role: null } as const;

export function accountIn(...companies: FiveAccount["companies"]): FiveAccount {
  return { email: "sara@example.com", companies };
}

type FakeAccounts = { readonly [Name in keyof Accounts]: Mock<Accounts[Name]> };

export function fakeAccounts(
  account: FiveAccount | null | "unavailable",
  over: Partial<Accounts> = {},
): FakeAccounts {
  return {
    sendCode: vi.fn(over.sendCode ?? (() => Promise.resolve("sent"))),
    checkCode: vi.fn(over.checkCode ?? (() => Promise.resolve("signed-in"))),
    current: vi.fn(over.current ?? (() => Promise.resolve(account))),
    openOffice: vi.fn(over.openOffice ?? (() => Promise.resolve({ result: "opened", orgId: "org-new" }))),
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
