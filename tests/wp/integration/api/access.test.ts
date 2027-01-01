import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as askCode } from "../../../../app/api/workplace/v1/auth/code/route";
import { POST as finishAccount } from "../../../../app/api/workplace/v1/auth/new-account/finish/route";
import { POST as startAccount } from "../../../../app/api/workplace/v1/auth/new-account/route";
import { POST as setNewPassword } from "../../../../app/api/workplace/v1/auth/new-password/route";
import { POST as signInWithPassword } from "../../../../app/api/workplace/v1/auth/password/route";
import { POST as askResetLink } from "../../../../app/api/workplace/v1/auth/reset-link/route";
import { DELETE as signOut, POST as signIn } from "../../../../app/api/workplace/v1/auth/session/route";
import { PUT as turnOnWorkplace } from "../../../../app/api/workplace/v1/companies/[companyId]/workplace/route";
import { GET as getMe } from "../../../../app/api/workplace/v1/me/route";
import { PUT as choose } from "../../../../app/api/workplace/v1/me/workspace/route";
import { POST as createWorkspace } from "../../../../app/api/workplace/v1/workspaces/route";
import { zError } from "../../../../lib/wp/api/generated/zod.gen";
import { signUpOfRequest, visitorOfRequest } from "../../../../lib/wp/access/server";
import { TooManyTries } from "../../../../lib/wp/access/domain/tries";
import type { FiveAccount } from "../../../../lib/wp/access/domain/account";
import type { Accounts } from "../../../../lib/wp/access/ports";
import * as fakes from "../../unit/access/fake-accounts";

vi.mock("../../../../lib/wp/access/server", async () => {
  const { looseGuards } = await import("../../unit/access/fake-accounts");
  return { visitorOfRequest: vi.fn(), signUpOfRequest: vi.fn(), guards: looseGuards() };
});

const ACME = { ...fakes.ACME, orgId: "0b0e6f0a-4a0e-4c55-9a55-3f6f0f1f0a01" };
const BLUE = { ...fakes.BLUE, orgId: "0b0e6f0a-4a0e-4c55-9a55-3f6f0f1f0a02" };
const HR_ONLY = { ...fakes.HR_ONLY, orgId: "0b0e6f0a-4a0e-4c55-9a55-3f6f0f1f0a03" };
const EMAIL = "sara@example.com";
const { accountIn, ATTEMPT, fakeAccounts, fakeSignUp, fakeVisitor } = fakes;
const PERSON = {
  email: EMAIL,
  password: "Correct horse 9",
  firstName: "Sara",
  lastName: "Nabil",
  locale: "en",
  termsAccepted: true,
};
const FINISH = { person: PERSON, code: "481920", office: { name: "Harbor Studio", accountType: "company" } };

type Route = (req: NextRequest, segments: { params: Promise<Record<string, string>> }) => Promise<Response>;

function send(route: Route, body?: unknown, headers: Record<string, string> = {}): Promise<Response> {
  const request = new NextRequest("https://workplace.example.com/api", {
    method: "POST",
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return route(request, { params: Promise.resolve({}) });
}

const turnOn: Route = (req) =>
  turnOnWorkplace(req, { params: Promise.resolve({ companyId: HR_ONLY.orgId }) });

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
  ["sign in with a password", signInWithPassword, { email: EMAIL, password: "secret" }],
  ["ask a reset link", askResetLink, { email: EMAIL }],
  ["set a new password", setNewPassword, { token: "token", password: "Correct horse 9" }],
  ["start an account", startAccount, PERSON],
  ["finish an account", finishAccount, FINISH],
  ["sign out", signOut, undefined],
  ["choose", choose, { id: ACME.orgId }],
  ["create", createWorkspace, { name: "New Co" }],
  ["turn on Workplace", turnOn, undefined],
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
    expect(response.headers.get("retry-after")).toBe(status === 429 ? "60" : null);
  });

  it("refuses an address that is not one", async () => {
    const response = await send(askCode, { email: "sara", newAccount: false });
    expect(response.status).toBe(422);
    await expect(codeOf(response)).resolves.toBe("WP_EMAIL_INVALID");
  });
});

describe("POST /auth/session", () => {
  it("answers with every company, and with the offices the person may enter", async () => {
    comesFrom(accountIn(ACME, HR_ONLY));
    const response = await send(signIn, { email: EMAIL, code: "123456" });
    expect(response.status).toBe(200);
    const { orgId, ...acme } = ACME;
    const { orgId: hrOnlyId, ...hrOnly } = HR_ONLY;
    await expect(response.json()).resolves.toEqual({
      name: "Sara",
      email: EMAIL,
      companies: [
        { id: orgId, ...acme },
        { id: hrOnlyId, ...hrOnly },
      ],
      workspaces: [{ id: orgId, name: "Acme", role: "owner" }],
    });
  });

  it.each([
    ["wrong", 422, "WP_CODE_WRONG", "WP_PASSWORD_WRONG"],
    ["too-many", 429, "WP_TOO_MANY_TRIES", "WP_TOO_MANY_TRIES"],
    ["failed", 500, "WP_SIGN_IN_NOT_CHECKED", "WP_SIGN_IN_NOT_CHECKED"],
  ] as const)("turns %s into %i, also for a password", async (answer, status, code, passwordCode) => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const check = () => Promise.resolve(answer);
    comesFrom(accountIn(ACME), { checkCode: check, checkPassword: check });
    const withCode = await send(signIn, { email: EMAIL, code: "123456" });
    expect(withCode.status).toBe(status);
    await expect(codeOf(withCode)).resolves.toBe(code);
    const withPassword = await send(signInWithPassword, { email: EMAIL, password: "secret" });
    expect(withPassword.status).toBe(status);
    await expect(codeOf(withPassword)).resolves.toBe(passwordCode);
  });

  it("refuses an account that may not be used", async () => {
    const response = await send(signIn, { email: EMAIL, code: "123456" });
    expect(response.status).toBe(403);
    await expect(codeOf(response)).resolves.toBe("WP_ACCOUNT_REFUSED");
  });
});

describe("a forgotten password", () => {
  it("sends the link to our own page, whatever host the request names", async () => {
    const visitor = comesFrom(null);
    const response = await send(askResetLink, { email: EMAIL }, { host: "evil.example.net" });
    expect(response.status).toBe(204);
    expect(visitor.accounts.sendResetLink).toHaveBeenCalledExactlyOnceWith(
      EMAIL,
      "https://workplace.thefive.space/wp/reset",
    );
  });

  it.each([
    ["changed", "Correct horse 9", 204, undefined],
    ["changed", "short", 422, "WP_PASSWORD_WEAK"],
    ["old-link", "Correct horse 9", 410, "WP_LINK_OLD"],
    ["too-many", "Correct horse 9", 429, "WP_TOO_MANY_TRIES"],
    ["failed", "Correct horse 9", 500, "WP_PASSWORD_NOT_CHANGED"],
  ] as const)("turns %s with %j into %i", async (answer, password, status, code) => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    comesFrom(null, { changePassword: () => Promise.resolve(answer) });
    const response = await send(setNewPassword, { token: "token", password });
    expect(response.status).toBe(status);
    expect(code === undefined ? undefined : await codeOf(response)).toBe(code);
  });
});

describe("a new account", () => {
  it("sends the code, and opens account and office with it", async () => {
    const visitor = comesFrom(accountIn());
    const signUp = fakeSignUp();
    vi.mocked(signUpOfRequest).mockResolvedValue(signUp);
    expect((await send(startAccount, PERSON)).status).toBe(204);
    expect(signUp.kept()).toEqual(ATTEMPT);
    const opened = await send(finishAccount, FINISH);
    expect([opened.status, await opened.json()]).toEqual([201, { next: "office" }]);
    expect(visitor.chosen()).toBe("org-new");
  });

  it.each([
    ["password-leaked", 422, "WP_PASSWORD_LEAKED"],
    ["code-old", 410, "WP_CODE_OLD"],
    ["has-account", 409, "WP_ACCOUNT_EXISTS"],
    ["failed", 500, "WP_ACCOUNT_NOT_OPENED"],
    [new TooManyTries(61_000), 429, "WP_TOO_MANY_TRIES"],
  ] as const)("answers %s with %i", async (refusal, status, code) => {
    comesFrom(null);
    const finish = () => Promise.resolve(refusal);
    vi.mocked(signUpOfRequest).mockResolvedValue(fakeSignUp({ finish }, ATTEMPT));
    const answer = await send(finishAccount, FINISH);
    expect([answer.status, await codeOf(answer)]).toEqual([status, code]);
  });

  it("asks for the agreement to the terms", async () => {
    vi.mocked(signUpOfRequest).mockResolvedValue(fakeSignUp());
    expect((await send(startAccount, { ...PERSON, termsAccepted: false })).status).toBe(400);
  });

  it("stays closed while Workplace may not open accounts", async () => {
    vi.mocked(signUpOfRequest).mockResolvedValue(null);
    const answer = await send(startAccount, PERSON);
    expect([answer.status, await codeOf(answer)]).toEqual([409, "WP_SIGN_UP_NOT_CONNECTED"]);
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

describe("PUT /companies/{companyId}/workplace", () => {
  it("turns Workplace on and works there", async () => {
    const visitor = comesFrom(accountIn(ACME, HR_ONLY));
    expect((await send(turnOn)).status).toBe(204);
    expect(visitor.accounts.turnOnWorkplace).toHaveBeenCalledExactlyOnceWith(HR_ONLY.orgId);
    expect(visitor.chosen()).toBe(HR_ONLY.orgId);
  });

  it.each([
    ["not-owner", 403, "WP_NOT_OWNER"],
    ["failed", 500, "WP_WORKPLACE_NOT_TURNED_ON"],
  ] as const)("turns %s into %i", async (answer, status, code) => {
    vi.spyOn(process.stderr, "write").mockReturnValue(true);
    comesFrom(accountIn(HR_ONLY), { turnOnWorkplace: () => Promise.resolve(answer) });
    const response = await send(turnOn);
    expect(response.status).toBe(status);
    await expect(codeOf(response)).resolves.toBe(code);
  });

  it("asks for a session", async () => {
    expect((await send(turnOn)).status).toBe(401);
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
