import { createClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { supabaseAccounts } from "../../../../lib/wp/access/infra/supabase-accounts";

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
const ACCOUNT = {
  version: 1,
  userId: ORG,
  email: EMAIL,
  companies: [{ orgId: ORG, name: "Acme", role: "owner", isOwner: true, ownerName: "Sara" }],
};

type Answer = readonly [status: number, body: unknown];

/** The real client library, talking to answers a test chooses per address. */
function accountsAnswering(answers: Readonly<Record<string, Answer>>) {
  const asked: { path: string; body: unknown }[] = [];
  const client = createClient("https://accounts.example.com", "publishable", {
    auth: { persistSession: true, autoRefreshToken: false, storageKey: "test" },
    global: {
      fetch: (input, init) => {
        const path = new URL(input instanceof Request ? input.url : input).pathname;
        asked.push({ path, body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined });
        const [status, body] = answers[path] ?? [404, { message: "no such address" }];
        return Promise.resolve(Response.json(body, { status }));
      },
    },
  });
  return { accounts: supabaseAccounts(client), asked };
}

const written = vi.spyOn(process.stderr, "write");
beforeEach(() => {
  written.mockReturnValue(true);
});

describe("sending a code", () => {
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

  it.each([
    [429, "too-many"],
    [500, "failed"],
  ] as const)("turns %i into %s", async (status, expected) => {
    const { accounts } = accountsAnswering({
      "/auth/v1/otp": [status, { code: "x", message: `for ${EMAIL}` }],
    });
    await expect(accounts.sendCode(EMAIL, false)).resolves.toBe(expected);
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
      companies: [{ orgId: ORG, name: "Acme", role: "owner" }],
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

describe("the signed-in person", () => {
  it("is nobody without a session, and nothing is asked", async () => {
    const { accounts, asked } = accountsAnswering({});
    await expect(accounts.current()).resolves.toBeNull();
    expect(asked).toEqual([]);
  });

  const signedInWith = async (account: Answer) => {
    const { accounts } = accountsAnswering({
      "/auth/v1/verify": [200, SESSION],
      "/auth/v1/user": [200, USER],
      "/rest/v1/rpc/my_account": account,
    });
    await accounts.checkCode(EMAIL, "123456");
    return accounts;
  };

  it("is nobody when the database refuses the account", async () => {
    const accounts = await signedInWith([403, { code: "42501", message: "authority_denied" }]);
    await expect(accounts.current()).resolves.toBeNull();
  });

  it("is an error, not a signed-out person, when the database is down", async () => {
    const accounts = await signedInWith([500, { code: "XX000", message: "down" }]);
    await expect(accounts.current()).rejects.toThrow("XX000");
  });

  it("is an error when the answer changed shape", async () => {
    const accounts = await signedInWith([200, { ...ACCOUNT, version: 2 }]);
    await expect(accounts.current()).rejects.toThrow();
  });
});

describe("opening an office", () => {
  it("asks for it by name", async () => {
    const { accounts, asked } = accountsAnswering({
      "/rest/v1/rpc/workplace_create_company": [200, { orgId: ORG, personId: ORG }],
    });
    await expect(accounts.openOffice("Acme")).resolves.toEqual({ result: "opened", orgId: ORG });
    expect(asked[0]?.body).toEqual({ p_name: "Acme" });
  });

  it.each([
    ["CORE_TOO_MANY_COMPANIES", "too-many"],
    ["something else", "failed"],
  ])("turns %s into %s", async (message, result) => {
    const { accounts } = accountsAnswering({
      "/rest/v1/rpc/workplace_create_company": [400, { code: "P0001", message }],
    });
    await expect(accounts.openOffice("Acme")).resolves.toEqual({ result });
  });
});
