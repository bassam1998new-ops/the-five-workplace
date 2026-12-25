import { WpError, type ErrorStatus } from "./errors";

/** The status of each `WP_*` code a route's database functions raise, from that story's own table. */
export type RaisedStatuses = Readonly<Partial<Record<`WP_${string}`, ErrorStatus>>>;

// Error codes of the shared core (docs/requests/hr-core-contract.md, A3 and the seat rules).
const CODES: Partial<Record<ErrorStatus, readonly string[]>> = {
  403: ["authority_denied", "WP_NO_ACCESS"],
  404: ["CORE_PERSON_NOT_FOUND", "CORE_GROUP_NOT_FOUND", "CORE_INVITE_NOT_FOUND", "WP_PERSON_NOT_FOUND"],
  409: [
    "CORE_REVISION_CONFLICT",
    "CORE_PERSON_LEFT",
    "CORE_PRODUCT_OFF",
    "cannot_demote_company_owner",
    "cannot_remove_company_owner",
    "cannot_offboard_company_owner",
    "CORE_INVITE_USED",
    "CORE_PERSON_HAS_LOGIN",
    "CORE_SEAT_FULL",
    "CORE_SEAT_OWNER",
    "CORE_SEAT_NOT_WAITING",
  ],
  410: ["CORE_INVITE_EXPIRED"],
  422: ["CORE_CROSS_ORG_GROUP_MEMBER", "CORE_NO_EMAIL", "CORE_SEAT_NOT_MEMBER"],
};

const STATUS_BY_CODE = new Map(
  Object.entries(CODES).flatMap(([status, codes]) =>
    codes.map((code) => [code, Number(status) as ErrorStatus] as const),
  ),
);

/** `authority_denied` and `WP_NO_ACCESS` mean "refused" only with Postgres's own privilege code. */
const REQUIRED_SQLSTATE = new Map([
  ["authority_denied", "42501"],
  ["WP_NO_ACCESS", "42501"],
]);

const SEAT_LIMIT = /^CORE_SEAT_LIMIT:([^:]+):([^:]+):(\d+):(\d+)$/u;
const SEAT_TOO_MANY = /^CORE_SEAT_TOO_MANY:([^:]+):(\d+):(\d+)$/u;
const INVALID_INPUT = /^CORE_INVALID_[A-Z_]+$/u;

interface DatabaseError {
  readonly code: string;
  readonly message: string;
}

export function isDatabaseError(error: unknown): error is DatabaseError {
  if (typeof error !== "object" || error === null) return false;
  const { code, message } = error as Record<string, unknown>;
  return typeof code === "string" && /^[0-9A-Z]{5}$/u.test(code) && typeof message === "string";
}

function seatError({ code, message }: DatabaseError): WpError | null {
  const limit = SEAT_LIMIT.exec(message);
  if (limit !== null && code === "P0001") {
    const [, product, plan, places, wouldHave] = limit;
    const details = { product, plan, limit: Number(places), wouldHave: Number(wouldHave) };
    return new WpError("CORE_SEAT_LIMIT", 409, details);
  }
  const tooMany = SEAT_TOO_MANY.exec(message);
  if (tooMany === null) return null;
  const [, product, places, chosen] = tooMany;
  const details = { product, places: Number(places), chosen: Number(chosen) };
  return new WpError("CORE_SEAT_TOO_MANY", 409, details);
}

function statusOf({ code, message }: DatabaseError, raised: RaisedStatuses): ErrorStatus | undefined {
  const required = REQUIRED_SQLSTATE.get(message);
  if (required !== undefined && required !== code) return undefined;
  if (INVALID_INPUT.test(message)) return 422;
  const own = Object.hasOwn(raised, message) ? raised[message as `WP_${string}`] : undefined;
  return STATUS_BY_CODE.get(message) ?? own;
}

/** The API error for what a core or Workplace database function raised, or null for anything else. */
export function raisedError(error: unknown, raised: RaisedStatuses): WpError | null {
  if (!isDatabaseError(error)) return null;
  const seat = seatError(error);
  if (seat !== null) return seat;
  const status = statusOf(error, raised);
  return status === undefined ? null : new WpError(error.message, status);
}
