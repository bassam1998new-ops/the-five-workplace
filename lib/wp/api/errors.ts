export type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 410 | 412 | 413 | 422 | 429 | 500;

/** Clients translate by code; the message is the plain fallback for logs and outside callers. */
const MESSAGES: Record<ErrorStatus, string> = {
  400: "The request is not valid.",
  401: "Sign in to continue.",
  403: "You do not have access to this.",
  404: "Not found.",
  409: "The current state does not allow this.",
  410: "This has expired.",
  412: "This was changed by someone else. Load it again.",
  413: "The request is too large.",
  422: "The request was refused by a rule.",
  429: "Too many requests. Try again later.",
  500: "Something went wrong.",
};

export class WpError extends Error {
  override readonly name = "WpError";
  readonly code: string;
  readonly status: ErrorStatus;
  readonly details: Record<string, unknown> | undefined;

  /** Seconds, for an answer that names a time to come back. */
  readonly retryAfter: number | undefined;

  constructor(code: string, status: ErrorStatus, details?: Record<string, unknown>, retryAfter?: number) {
    super(code);
    this.code = code;
    this.status = status;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

/** An answer can carry a person's data or a new session cookie, so nothing on the way may keep it. */
export const NOT_CACHED = "private, no-store";

/** The error envelope of SPEC.md section 6. */
export function errorResponse(error: WpError, requestId: string): Response {
  const { code, status, details, retryAfter } = error;
  const headers = new Headers({ "X-Request-Id": requestId, "Cache-Control": NOT_CACHED });
  if (retryAfter !== undefined) headers.set("Retry-After", String(retryAfter));
  return Response.json(
    { error: { code, message: MESSAGES[status], details, request_id: requestId } },
    { status, headers },
  );
}
