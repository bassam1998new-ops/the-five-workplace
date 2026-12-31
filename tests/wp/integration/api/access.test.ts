import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as askCode } from "../../../../app/api/workplace/v1/auth/code/route";
import { DELETE as signOut, POST as signIn } from "../../../../app/api/workplace/v1/auth/session/route";
import { GET as getMe } from "../../../../app/api/workplace/v1/me/route";
import { PUT as choose } from "../../../../app/api/workplace/v1/me/workspace/route";
import { POST as createWorkspace } from "../../../../app/api/workplace/v1/workspaces/route";
import { zError } from "../../../../lib/wp/api/generated/zod.gen";
import { visitorOfRequest } from "../../../../lib/wp/access/server";
import type { FiveAccount } from "../../../../lib/wp/access/domain/account";
import type { Accounts } from "../../../../lib/wp/access/ports";
import { accountIn, fakeAccounts, fakeVisitor } from "../../unit/access/fake-accounts";

vi.mock("../../../../lib/wp/access/server", async () => {
  const { looseGuards } = await import("../../unit/access/fake-accounts");
  return { visitorOfRequest: vi.fn(), guards: looseGuards() };
});

const ACME = { orgId: "0b0e6f0a-4a0e-4c55-9a55-3f6f0f1f0a01", name: "Acme", role: "owner" } as const;
const BLUE = { orgId: "0b0e6f0a-4a0e-4c55-9a55-3f6f0f1f0a02", name: "Blue Harbor", role: "member" } as const;
const HR_ONLY = { orgId: "0b0e6f0a-4a0e-4c55-9a55-3f6f0f1f0a03", name: "HR only", role: null } as const;
const EMAIL = "sara@example.com";

type Route = (req: NextRequest, segments: { params: Promise<Record<string, string>> }) => Promise<Response>;

function send(route: Route, body?: unknown, headers: Record<string, string> = {}): Promise<Response> {
  const request = new NextRequest("https://workplace.example.com/api", {
    method: "POST",
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return route(request, { params: Promise.resolve({}) });
}

function comesFrom(
  account: FiveAccount | null | "unavailable",
  over: Partial<Accounts> = {},
  chosenBefore?: string,
) {
  const visitor = fakeVisitor(fakeAccounts(account, over), chosenBefore);
  vi.mocked(visitorOfRequest).mockResolvedValue(visitor);
  return visitor;
}

async function codeOf(response: Response): Promise<string> {
  return zError.parse(await response.json()).error.code;
}

const ROUTES = [
  ["ask a code", askCode, { email: EMAIL, newAccount: false }],
  ["sign in", signIn, { email: EMAIL, code: "123456" }],
  ["sign out", signOut, undefined],
  ["choose", choose, { id: ACME.orgId }],
  ["create", createWorkspace, { name: "New Co" }],
] as const satisfies readonly (readonly [string, Route, unknown])[];

beforeEach(() => {
  comesFrom(null);
});
afterEach(() => {
  vi.mocked(visitorOfRequest).mockReset();
});

describe("every change", () => {
  it.each(ROUTES)("refuses to %s for another website", async (_name, route, body) => {
    const visitor = comesFrom(accountIn(ACME));
    const response = await send(route, body, { "sec-fetch-site": "cross-site" });
    expect(response.status).toBe(403);
    expect(visitor.accounts.signOut).not.toHaveBeenCalled();
    expect(visitor.chosen()).toBeUndefined();
  });

  it.each(ROUTES)(
    "says so when it cannot %s because accounts are not connected",
    async (_name, route, body) => {
      vi.mocked(visitorOfRequest).mockResolvedValue(null);
      const response = await send(route, body, { "sec-fetch-site": "same-origin" });
      expect(response.status).toBe(409);
      await expect(codeOf(response)).resolves.toBe("WP_SIGN_IN_NOT_CONNECTED");
    },
  );
});

describe("an older browser that does not name the site", () => {
  it.each([
    ["https://evil.example.net", 403],
    ["https://workplace.example.com", 204],
    ["null", 403],
  ])("compares the address of the page: %s", async (origin, status) => {
    comesFrom(accountIn(ACME));
    expect((await send(signOut, undefined, { origin, host: "workplace.example.com" })).status).toBe(status);
  });
});

describe("while the accounts service is away", () => {
  it.each([
    ["sign in", signIn, { email: EMAIL, code: "123456" }, "WP_ACCOUNT_NOT_LOADED"],
    ["read me", getMe, undefined, "WP_ACCOUNT_NOT_LOADED"],
    ["choose", choose, { id: ACME.orgId }, "WP_ACCOUNT_NOT_LOADED"],
    ["create", createWorkspace, { name: "New Co" }, "WP_OFFICE_NOT_OPENED"],
  ] as const)("does not call the person signed out on %s", async (_name, route, body, code) => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const visitor = comesFrom("unavailable");
    const response = await send(route, body);
    expect(response.status).toBe(500);
    await expect(codeOf(response)).resolves.toBe(code);
    expect(visitor.accounts.signOut).not.toHaveBeenCalled();
  });
});

describe("POST /auth/code", () => {
  it("answers 204 and passes on whether an account may start", async () => {
    const visitor = comesFrom(null);
    const response = await send(askCode, { email: EMAIL, newAccount: true });
    expect(response.status).toBe(204);
    expect(visitor.accounts.sendCode).toHaveBeenCalledExactlyOnceWith(EMAIL, true);
  });

  it.each([
    ["too-many", 429, "WP_TOO_MANY_TRIES"],
    ["failed", 500, "WP_CODE_NOT_SENT"],
  ] as const)("turns %s into %i", async (answer, status, code) => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    comesFrom(null, { sendCode: () => Promise.resolve(answer) });
    const response = await send(askCode, { email: EMAIL, newAccount: false });
    expect(response.status).toBe(status);
    await expect(codeOf(response)).resolves.toBe(code);
  });

  it("refuses an address that is not one", async () => {
    const response = await send(askCode, { email: "sara", newAccount: false });
    expect(response.status).toBe(422);
    await expect(codeOf(response)).resolves.toBe("WP_EMAIL_INVALID");
  });
});

describe("POST /auth/session", () => {
  it("answers with the offices only, never with a company the person cannot enter", async () => {
    comesFrom(accountIn(ACME, HR_ONLY));
    const response = await send(signIn, { email: EMAIL, code: "123456" });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      email: EMAIL,
      workspaces: [{ id: ACME.orgId, name: "Acme", role: "owner" }],
    });
  });

  it.each([
    ["wrong", 422, "WP_CODE_WRONG"],
    ["too-many", 429, "WP_TOO_MANY_TRIES"],
    ["failed", 500, "WP_CODE_NOT_CHECKED"],
  ] as const)("turns %s into %i", async (answer, status, code) => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    comesFrom(accountIn(ACME), { checkCode: () => Promise.resolve(answer) });
    const response = await send(signIn, { email: EMAIL, code: "123456" });
    expect(response.status).toBe(status);
    await expect(codeOf(response)).resolves.toBe(code);
  });

  it("refuses an account that may not be used", async () => {
    const response = await send(signIn, { email: EMAIL, code: "123456" });
    expect(response.status).toBe(403);
    await expect(codeOf(response)).resolves.toBe("WP_ACCOUNT_REFUSED");
  });
});

describe("DELETE /auth/session", () => {
  it("ends the session and forgets the company", async () => {
    const visitor = comesFrom(accountIn(ACME), {}, ACME.orgId);
    const response = await send(signOut);
    expect(response.status).toBe(204);
    expect(visitor.accounts.signOut).toHaveBeenCalledOnce();
    expect(visitor.chosen()).toBeUndefined();
  });
});

describe("GET /me", () => {
  it("answers 401 without a session", async () => {
    expect((await send(getMe)).status).toBe(401);
  });

  it("is never kept by a cache", async () => {
    expect((await send(getMe)).headers.get("cache-control")).toBe("private, no-store");
    comesFrom(accountIn(ACME));
    expect((await send(getMe)).headers.get("cache-control")).toBe("private, no-store");
  });

  it("lists every office", async () => {
    comesFrom(accountIn(ACME, BLUE, HR_ONLY));
    const answer = (await (await send(getMe)).json()) as { workspaces: { name: string }[] };
    expect(answer.workspaces.map(({ name }) => name)).toEqual(["Acme", "Blue Harbor"]);
  });
});

describe("PUT /me/workspace", () => {
  it("works in one of my offices", async () => {
    const visitor = comesFrom(accountIn(ACME, BLUE));
    expect((await send(choose, { id: BLUE.orgId })).status).toBe(204);
    expect(visitor.chosen()).toBe(BLUE.orgId);
  });

  it("refuses a company I cannot enter, and a caller without a session", async () => {
    comesFrom(accountIn(ACME, HR_ONLY));
    expect((await send(choose, { id: HR_ONLY.orgId })).status).toBe(403);
    comesFrom(null);
    expect((await send(choose, { id: ACME.orgId })).status).toBe(401);
  });
});

describe("POST /workspaces", () => {
  it("opens an office and works in it", async () => {
    const visitor = comesFrom(accountIn(), {
      openOffice: () => Promise.resolve({ result: "opened", orgId: ACME.orgId }),
    });
    const response = await send(createWorkspace, { name: "Acme" });
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({ id: ACME.orgId });
    expect(visitor.chosen()).toBe(ACME.orgId);
  });

  it.each([
    ["too-many", 429, "WP_TOO_MANY_OFFICES"],
    ["failed", 500, "WP_OFFICE_NOT_OPENED"],
  ] as const)("turns %s into %i", async (result, status, code) => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    comesFrom(accountIn(), { openOffice: () => Promise.resolve({ result }) });
    const response = await send(createWorkspace, { name: "Acme" });
    expect(response.status).toBe(status);
    await expect(codeOf(response)).resolves.toBe(code);
  });

  it("asks for a name and for a session", async () => {
    expect((await send(createWorkspace, { name: "Acme" })).status).toBe(401);
    comesFrom(accountIn());
    expect((await send(createWorkspace, { name: "  " })).status).toBe(422);
  });
});
