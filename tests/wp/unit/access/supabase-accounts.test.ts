import { createClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { supabaseAccounts } from "../../../../lib/wp/access/infra/supabase-accounts";
import { codeSender } from "../../../../lib/wp/access/infra/supabase-sign-in";

const ORG = "0b0e6f0a-4a0e-4c55-9a55-3f6f0f1f0a01";
const EMAIL = "sara@example.com";
const USER = {
  id: ORG,
  aud: "authenticated",
  email: EMAIL,
  app_metadata: {},
  user_metadata: {},
  created_at: "",
};
const SESSION = {
  access_token: "header.payload.signature",
  refresh_token: "refresh",
  token_type: "bearer",
  expires_in: 3600,
  user: USER,
};
const COMPANY = {
  orgId: ORG,
  personId: ORG,
  name: "Acme",
  role: "owner",
  isOwner: true,
  ownerName: "Sara",
  productState: "free",
  otherProducts: ["The Five HR"],
};
const ACCOUNT = { version: 1, userId: ORG, name: null, email: EMAIL, companies: [COMPANY] };

const ADDRESS = "https://accounts.example.com";

type Answer = readonly [status: number, body: unknown];

/** The real client library, talking to answers a test chooses per address. */
function accountsAnswering(answers: Readonly<Record<string, Answer>>, sendMs = 0) {
  const asked: { path: string; body: unknown }[] = [];
  const kept = new Map<string, string>();
  const global = {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(input instanceof Request ? input.url : input).pathname;
      asked.push({ path, body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined });
      const [status, body] = answers[path] ?? [404, { message: "no such address" }];
      return Promise.resolve(new Response(status === 204 ? null : JSON.stringify(body), { status }));
    },
  };
  const storage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  };
  const session = createClient(ADDRESS, "publishable", {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: false, storageKey: "test", storage },
    global,
  });
  return {
    accounts: supabaseAccounts(session, codeSender(ADDRESS, "publishable", global), sendMs),
    asked,
    kept,
  };
}

let written: MockInstance<typeof process.stderr.write>;
beforeEach(() => {
  written = vi.spyOn(process.stderr, "write").mockReturnValue(true);
});

describe("sending a code", () => {
  it.each([
    [200, {}],
    [422, { code: "otp_disabled", message: "Signups not allowed" }],
  ] as const)("takes as long for an address with an account as for one without: %i", async (status, body) => {
    vi.useFakeTimers();
    const { accounts } = accountsAnswering({ "/auth/v1/otp": [status, body] }, 2000);
    const answered = vi.fn();
    const sent = accounts.sendCode(EMAIL, false).then(answered);
    await vi.advanceTimersByTimeAsync(1999);
    expect(answered).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await sent;
    expect(answered).toHaveBeenCalledExactlyOnceWith("sent");
    vi.useRealTimers();
  });

  it.each([true, false])("lets an unknown address start an account only when asked: %s", async (mayStart) => {
    const { accounts, asked } = accountsAnswering({ "/auth/v1/otp": [200, {}] });
    await expect(accounts.sendCode(EMAIL, mayStart)).resolves.toBe("sent");
    expect(asked[0]?.body).toMatchObject({ email: EMAIL, create_user: mayStart });
  });

  it("does not tell a stranger that an address has no account", async () => {
    const { accounts } = accountsAnswering({
      "/auth/v1/otp": [422, { error_code: "otp_disabled", msg: "Signups not allowed for otp" }],
    });
    await expect(accounts.sendCode(EMAIL, false)).resolves.toBe("sent");
  });

  it("leaves nothing in the browser that differs between a known and an unknown address", async () => {
    const known = accountsAnswering({ "/auth/v1/otp": [200, {}] });
    await known.accounts.sendCode(EMAIL, false);
    expect(known.kept.size).toBe(0);
  });

  it.each([
    [429, true, "too-many"],
    [500, true, "failed"],
    [503, false, "failed"],
    // Only an address with an account gets this far, so these answers would give it away.
    [429, false, "sent"],
    [500, false, "sent"],
  ] as const)("turns %i with a new account allowed: %s into %s", async (status, mayStart, expected) => {
    const { accounts } = accountsAnswering({
      "/auth/v1/otp": [status, { code: "x", message: `for ${EMAIL}` }],
    });
    await expect(accounts.sendCode(EMAIL, mayStart)).resolves.toBe(expected);
    expect(written).toHaveBeenCalled();
    expect(JSON.stringify(written.mock.calls)).not.toContain(EMAIL);
  });
});

describe("checking a code", () => {
  it("signs in, then reads the person's companies as that person", async () => {
    const { accounts, asked } = accountsAnswering({
      "/auth/v1/verify": [200, SESSION],
      "/auth/v1/user": [200, USER],
      "/rest/v1/rpc/my_account": [200, ACCOUNT],
    });
    await expect(accounts.checkCode(EMAIL, "123456")).resolves.toBe("signed-in");
    await expect(accounts.current()).resolves.toMatchObject({
      email: EMAIL,
      companies: [{ orgId: ORG, name: "Acme", role: "owner", workplaceOn: true }],
    });
    expect(asked.at(-1)).toEqual({ path: "/rest/v1/rpc/my_account", body: { p_product: "workplace" } });
  });

  it("calls an old or mistyped code wrong", async () => {
    const { accounts } = accountsAnswering({
      "/auth/v1/verify": [403, { error_code: "otp_expired", msg: "Token has expired or is invalid" }],
    });
    await expect(accounts.checkCode(EMAIL, "123456")).resolves.toBe("wrong");
  });
});

describe("checking a password", () => {
  const token = "/auth/v1/token";

  it("signs in", async () => {
    const { accounts, asked } = accountsAnswering({ [token]: [200, SESSION] });
    await expect(accounts.checkPassword(EMAIL, "secret")).resolves.toBe("signed-in");
    expect(asked[0]?.body).toMatchObject({ email: EMAIL, password: "secret" });
  });

  it.each([
    [400, "invalid_credentials", "wrong"],
    [429, "over_request_rate_limit", "too-many"],
    [500, "unexpected_failure", "failed"],
  ] as const)("turns %i %s into %s", async (status, error_code, expected) => {
    const { accounts } = accountsAnswering({ [token]: [status, { error_code, msg: EMAIL }] });
    await expect(accounts.checkPassword(EMAIL, "secret")).resolves.toBe(expected);
    expect(JSON.stringify(written.mock.calls)).not.toContain(EMAIL);
  });
});

describe("a forgotten password", () => {
  const PAGE = "https://workplace.example.com/reset";

  it.each([
    [200, "sent"],
    // Only an address with an account gets this far, so this answer would give it away.
    [429, "sent"],
    [503, "failed"],
  ] as const)("turns %i for the link into %s", async (status, expected) => {
    const { accounts, kept } = accountsAnswering({ "/auth/v1/recover": [status, {}] });
    await expect(accounts.sendResetLink(EMAIL, PAGE)).resolves.toBe(expected);
    expect(kept.size).toBe(0);
  });

  const CHANGES = {
    "/auth/v1/verify": [200, SESSION],
    "/auth/v1/user": [200, USER],
    "/auth/v1/logout": [204, null],
  } as const satisfies Record<string, Answer>;

  it("changes the password, ends every session and leaves none here", async () => {
    const { accounts, asked, kept } = accountsAnswering(CHANGES);
    await expect(accounts.changePassword("token", "new")).resolves.toBe("changed");
    expect(asked).toMatchObject([
      { path: "/auth/v1/verify", body: { token_hash: "token", type: "recovery" } },
      { path: "/auth/v1/user", body: { password: "new" } },
      { path: "/auth/v1/logout" },
    ]);
    expect(kept.size).toBe(0);
  });

  it.each([
    ["/auth/v1/verify", 403, "otp_expired", "old-link"],
    ["/auth/v1/verify", 500, "x", "failed"],
    ["/auth/v1/user", 422, "same_password", "changed"],
    ["/auth/v1/user", 500, "x", "failed"],
  ] as const)("turns %s %i %s into %s", async (path, status, error_code, expected) => {
    const { accounts } = accountsAnswering({ ...CHANGES, [path]: [status, { error_code, msg: "x" }] });
    await expect(accounts.changePassword("token", "new")).resolves.toBe(expected);
  });
});

describe("the signed-in person", () => {
  it("is nobody without a session, and nothing is asked", async () => {
    const { accounts, asked } = accountsAnswering({});
    await expect(accounts.current()).resolves.toBeNull();
    expect(asked).toEqual([]);
  });

  const signedInWith = async (account: Answer, user: Answer = [200, USER]) => {
    const { accounts } = accountsAnswering({
      "/auth/v1/verify": [200, SESSION],
      "/auth/v1/user": user,
      "/rest/v1/rpc/my_account": account,
    });
    await accounts.checkCode(EMAIL, "123456");
    return accounts;
  };

  it("is nobody when the database refuses the account", async () => {
    const accounts = await signedInWith([403, { code: "42501", message: "authority_denied" }]);
    await expect(accounts.current()).resolves.toBeNull();
  });

  it.each([null, "off"])("has Workplace off in a company whose state is %s", async (productState) => {
    const accounts = await signedInWith([200, { ...ACCOUNT, companies: [{ ...COMPANY, productState }] }]);
    await expect(accounts.current()).resolves.toMatchObject({ companies: [{ workplaceOn: false }] });
  });

  it("is unavailable, not signed out, when the database is down", async () => {
    const accounts = await signedInWith([500, { code: "XX000", message: "down" }]);
    await expect(accounts.current()).resolves.toBe("unavailable");
  });

  it("is unavailable when the answer changed shape", async () => {
    const accounts = await signedInWith([200, { ...ACCOUNT, version: 2 }]);
    await expect(accounts.current()).resolves.toBe("unavailable");
  });

  it.each([
    [403, null],
    [429, "unavailable"],
    [503, "unavailable"],
  ] as const)("tells an ended session from a sign-in service that is away: %i", async (status, expected) => {
    const accounts = await signedInWith([200, ACCOUNT], [status, { error_code: "x", msg: "x" }]);
    await expect(accounts.current()).resolves.toBe(expected);
  });
});

describe("opening an office", () => {
  it("asks for it by name and kind", async () => {
    const { accounts, asked } = accountsAnswering({
      "/rest/v1/rpc/workplace_create_company": [200, { orgId: ORG, personId: ORG }],
    });
    await expect(accounts.openOffice({ name: "Acme", accountType: "freelancer" })).resolves.toEqual({
      result: "opened",
      orgId: ORG,
    });
    expect(asked[0]?.body).toEqual({ p_name: "Acme", p_account_type: "freelancer" });
  });

  it.each([
    ["CORE_TOO_MANY_COMPANIES", "too-many"],
    ["something else", "failed"],
  ])("turns %s into %s", async (message, result) => {
    const { accounts } = accountsAnswering({
      "/rest/v1/rpc/workplace_create_company": [400, { code: "P0001", message }],
    });
    await expect(accounts.openOffice({ name: "Acme", accountType: "company" })).resolves.toEqual({ result });
  });
});

describe("turning on Workplace", () => {
  const rpc = "/rest/v1/rpc/workplace_open";

  it("asks for that company", async () => {
    const { accounts, asked } = accountsAnswering({ [rpc]: [200, true] });
    await expect(accounts.turnOnWorkplace(ORG)).resolves.toBe("on");
    expect(asked[0]?.body).toEqual({ p_org: ORG });
  });

  it.each([
    [403, "42501", "not-owner"],
    [500, "XX000", "failed"],
  ])("turns %i %s into %s", async (status, code, answer) => {
    const { accounts } = accountsAnswering({ [rpc]: [status, { code, message: "x" }] });
    await expect(accounts.turnOnWorkplace(ORG)).resolves.toBe(answer);
  });
});
