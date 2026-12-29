type ErrorSurface = "api" | "marketing" | "workplace" | "server";

const ERROR_NAMES = [
  "Error",
  "TypeError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "URIError",
  "AggregateError",
  "AbortError",
  "MissingVersionError",
  "WpError",
] as const;

type SafeErrorName = (typeof ERROR_NAMES)[number] | "UnknownError";

type RedactedFailure = "UnknownError" | "unconfirmed" | undefined;

/** Normalize a caught telemetry failure to its explicit safe outcome, without opening untrusted error values. */
export function redactTelemetryFailure<Outcome extends RedactedFailure>(
  _caught: unknown,
  safeOutcome: Outcome,
): Outcome {
  return safeOutcome;
}

export function safeErrorName(error: unknown): SafeErrorName {
  try {
    if (!(error instanceof Error)) return "UnknownError";
    const actual = error.name;
    const name = ERROR_NAMES.find((candidate) => candidate === actual);
    return name ?? "UnknownError";
  } catch (error: unknown) {
    // Errors can be proxies or have hostile accessors; never propagate them to telemetry.
    return redactTelemetryFailure(error, "UnknownError");
  }
}

export interface ServerError {
  readonly event: "wp_server_error";
  readonly surface: ErrorSurface;
  readonly location: string;
  readonly name: SafeErrorName;
  readonly request_id_hash?: string;
}

export interface MarketingDocument {
  readonly event: "wp_marketing_document_view";
  readonly page: string;
}

export function isDocumentNavigation(method: string, headers: Headers): boolean {
  if (method !== "GET") return false;
  if (headers.get("sec-fetch-dest") !== "document" || headers.get("sec-fetch-mode") !== "navigate") {
    return false;
  }
  if (headers.has("rsc") || headers.has("next-router-prefetch") || headers.has("x-middleware-prefetch")) {
    return false;
  }
  return !["purpose", "sec-purpose"].some((key) =>
    /\b(?:prefetch|prerender)\b/iu.test(headers.get(key) ?? ""),
  );
}
