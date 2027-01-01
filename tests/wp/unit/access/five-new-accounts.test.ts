import { afterEach, beforeEach, expect, it, vi, type MockInstance } from "vitest";
import { TooManyTries } from "../../../../lib/wp/access/domain/tries";
import { fiveNewAccounts } from "../../../../lib/wp/access/infra/five-new-accounts";
import { ATTEMPT } from "./fake-accounts";

const PERSON = {
  email: "sara@example.com",
  password: "Correct horse 9",
  firstName: "Sara",
  lastName: "Nabil",
  locale: "ar",
} as const;
const DETAILS = { password: PERSON.password, firstName: "Sara", lastName: "Nabil", termsAccepted: true };
const FROM = "192.0.2.1";

const accounts = fiveNewAccounts("https://accounts.example.com/api", "key");
const fetched = vi.fn<typeof fetch>();
let written: MockInstance<typeof process.stderr.write>;

beforeEach(() => {
  vi.stubGlobal("fetch", fetched);
  written = vi.spyOn(process.stderr, "write").mockReturnValue(true);
});
afterEach(() => {
  fetched.mockReset();
  vi.unstubAllGlobals();
});

const answers = (status: number, body: unknown): void => {
  fetched.mockResolvedValueOnce(Response.json(body, { status }));
};
const bodyOf = (init: RequestInit | undefined): unknown => {
  if (typeof init?.body !== "string") throw new Error("the service was not asked");
  return JSON.parse(init.body);
};
const finish = () => accounts.finish(PERSON, FROM, ATTEMPT, "481920");

it("starts, and asks again for the same attempt", async () => {
  const started = { ok: true, attemptId: ATTEMPT.id, ticket: ATTEMPT.ticket, retryAfterSeconds: 30 };
  answers(200, started);
  await expect(accounts.start(PERSON, FROM, undefined)).resolves.toEqual({ attempt: ATTEMPT });
  answers(200, started);
  await accounts.start(PERSON, FROM, ATTEMPT);

  const bodies = fetched.mock.calls.map(([, init]) => bodyOf(init));
  const first = { ...DETAILS, clientIp: FROM, email: PERSON.email, locale: "ar" };
  expect(bodies).toEqual([first, { ...first, attemptId: ATTEMPT.id, ticket: ATTEMPT.ticket }]);
  expect(fetched.mock.calls[0]?.[0]).toBe("https://accounts.example.com/api/start");
  expect(new Headers(fetched.mock.calls[0]?.[1]?.headers).get("authorization")).toBe("Bearer key");
});

it("finishes with the code", async () => {
  answers(200, { ok: true });
  await expect(finish()).resolves.toBe("made");
  const [address, init] = fetched.mock.calls[0] ?? [];
  expect(address).toBe("https://accounts.example.com/api/finish");
  expect(bodyOf(init)).toEqual({
    ...DETAILS,
    clientIp: FROM,
    attemptId: ATTEMPT.id,
    ticket: ATTEMPT.ticket,
    code: "481920",
  });
});

it.each([
  [400, { reason: "code_wrong", field: "code", attemptsRemaining: 3 }, "code-wrong"],
  [400, { reason: "code_expired" }, "code-old"],
  [400, { reason: "start_again" }, "start-again"],
  [400, { reason: "password_weak" }, "password-weak"],
  [400, { reason: "password_leaked" }, "password-leaked"],
  [400, { reason: "invalid", field: "lastName" }, "bad-name"],
  [400, { reason: "invalid", field: "email" }, "bad-email"],
  [409, { reason: "has_account" }, "has-account"],
  [409, { reason: "invited" }, "invited"],
  [429, { reason: "too_many" }, new TooManyTries(60_000)],
  [429, { reason: "too_many", retryAfterSeconds: 5 }, new TooManyTries(5000)],
])("reads %i %o", async (status, refusal, expected) => {
  answers(status, { ok: false, ...refusal });
  await expect(finish()).resolves.toEqual(expected);
  expect(written).not.toHaveBeenCalled();
});

it.each([
  [401, { ok: false, reason: "unauthorized" }],
  [400, { ok: false, reason: "invalid", field: "clientIp" }],
  [503, { ok: false, reason: "unavailable" }],
  [200, { surprise: true }],
])("fails and reports %i %o, without the person", async (status, body) => {
  answers(status, body);
  await expect(finish()).resolves.toBe("failed");
  expect(written).toHaveBeenCalledOnce();
  expect(String(written.mock.calls[0]?.[0])).not.toMatch(/sara|horse/iu);
});

it.each([new TypeError("fetch failed"), new DOMException("too late", "TimeoutError")])(
  "fails without an answer: %o",
  async (error) => {
    fetched.mockRejectedValueOnce(error);
    await expect(finish()).resolves.toBe("failed");
  },
);
