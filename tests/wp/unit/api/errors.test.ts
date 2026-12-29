import { afterEach, describe, expect, it, vi } from "vitest";
import { raisedError } from "../../../../lib/wp/api/core-errors";
import { errorResponse, WpError } from "../../../../lib/wp/api/errors";
import { reportFailure } from "../../../../lib/wp/api/report";

const raise = (message: string, code = "P0001") => ({ message, code, details: null, hint: null });

const ROWS: readonly [status: number, sqlstate: string, codes: string][] = [
  [403, "42501", "authority_denied WP_NO_ACCESS"],
  [404, "P0001", "CORE_PERSON_NOT_FOUND CORE_GROUP_NOT_FOUND CORE_INVITE_NOT_FOUND WP_PERSON_NOT_FOUND"],
  [409, "P0001", "CORE_REVISION_CONFLICT CORE_PERSON_LEFT CORE_PRODUCT_OFF CORE_INVITE_USED"],
  [409, "P0001", "cannot_demote_company_owner cannot_remove_company_owner cannot_offboard_company_owner"],
  [409, "P0001", "CORE_PERSON_HAS_LOGIN CORE_SEAT_FULL CORE_SEAT_OWNER CORE_SEAT_NOT_WAITING"],
  [410, "P0001", "CORE_INVITE_EXPIRED"],
  [422, "P0001", "CORE_INVALID_ROLE CORE_INVALID_COMPANY_NAME CORE_CROSS_ORG_GROUP_MEMBER"],
  [422, "P0001", "CORE_NO_EMAIL CORE_SEAT_NOT_MEMBER"],
];
const CASES = ROWS.flatMap(([status, sqlstate, codes]) =>
  codes.split(" ").map((code) => [code, status, sqlstate] as const),
);

describe("what database functions raise", () => {
  it.each(CASES)("answers %s with %i", (code, status, sqlstate) => {
    expect(raisedError(raise(code, sqlstate), {})).toMatchObject({ code, status });
  });

  it("reads the numbers of the seat errors", () => {
    expect(raisedError(raise("CORE_SEAT_LIMIT:workplace:free:10:11"), {})).toMatchObject({
      code: "CORE_SEAT_LIMIT",
      status: 409,
      details: { product: "workplace", plan: "free", limit: 10, wouldHave: 11 },
    });
    expect(raisedError(raise("CORE_SEAT_TOO_MANY:workplace:10:12"), {})).toMatchObject({
      code: "CORE_SEAT_TOO_MANY",
      status: 409,
      details: { product: "workplace", places: 10, chosen: 12 },
    });
  });

  it("takes the status of a Workplace code from the route", () => {
    expect(raisedError(raise("WP_ROOM_TAKEN"), { WP_ROOM_TAKEN: 409 })).toMatchObject({ status: 409 });
    expect(raisedError(raise("WP_ROOM_TAKEN"), {})).toBeNull();
  });

  it.each([
    raise('duplicate key value violates unique constraint "people_email_key"', "23505"),
    raise("authority_denied"),
    raise("CORE_SEAT_LIMIT:workplace:free:10:11", "XX000"),
    raise("constructor"),
    new Error("CORE_PRODUCT_OFF"),
    "CORE_PRODUCT_OFF",
    null,
  ])("leaves anything else unknown: %o", (error) => {
    expect(raisedError(error, {})).toBeNull();
  });
});

describe("the error envelope", () => {
  it("carries the code, a message, the details and the request id", async () => {
    const response = errorResponse(new WpError("WP_NO_ACCESS", 403, { area: "office" }), "the-id");

    expect(response.status).toBe(403);
    expect(response.headers.get("x-request-id")).toBe("the-id");
    expect(await response.json()).toEqual({
      error: {
        code: "WP_NO_ACCESS",
        message: "You do not have access to this.",
        details: { area: "office" },
        request_id: "the-id",
      },
    });
  });
});

describe("the failure log", () => {
  const release = "a".repeat(40);
  const requestIdHash = "19fe5033f99b463e7215b40f97020f8692810bbdef293e782b81553fbdf54a22";

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  async function logged(error: unknown): Promise<string> {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("WP_GIT_SHA", release);
    const written = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    await reportFailure({ requestId: "the-id", operationId: "getHealth", error });
    expect(written).toHaveBeenCalledOnce();
    const line = written.mock.calls[0]?.[0];
    if (typeof line !== "string") throw new TypeError("Expected a structured text error log");
    return line;
  }

  function expectLog(line: string, name: string): void {
    const actual: unknown = JSON.parse(line);
    if (
      typeof actual !== "object" ||
      actual === null ||
      !("time" in actual) ||
      typeof actual.time !== "string"
    ) {
      throw new TypeError("Expected a structured log with an ISO timestamp");
    }
    expect(new Date(actual.time).toISOString()).toBe(actual.time);
    expect(actual).toEqual({
      level: "error",
      event: "wp_server_error",
      surface: "api",
      location: "getHealth",
      name,
      request_id_hash: requestIdHash,
      release,
      time: actual.time,
    });
  }

  it("names the error and admitted operation without raw request identity, stack, or message", async () => {
    const line = await logged(new TypeError("password=hunter2\nsecond line"));
    expectLog(line, "TypeError");
    expect(line).not.toMatch(/the-id|errors\.test\.ts|stack|hunter2|second line/u);
  });

  it("classifies arbitrary database errors without exposing SQLSTATE, code, or private details", async () => {
    const line = await logged(raise("Key (email)=(someone@example.com) exists", "23505"));
    expectLog(line, "UnknownError");
    expect(line).not.toMatch(/the-id|stack|sqlstate|23505|"code"|email|example\.com/u);
  });
});
