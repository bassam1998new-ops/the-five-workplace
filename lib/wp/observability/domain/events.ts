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

/** Require an explicit acceptable HTML representation, never wildcard or zero-quality HTML. */
function acceptsHtml(value: string | null): boolean {
  // Browser navigation uses unquoted ranges; reject ambiguous quoted delimiters rather than misread quality.
  if (value === null || value.includes('"')) return false;
  const [html, ...duplicates] = value
    .split(",")
    .map((entry) => entry.split(";"))
    .filter(([media]) => media?.trim().toLowerCase() === "text/html");
  if (html === undefined || duplicates.length !== 0) return false;
  const quality = html
    .slice(1)
    .map((part) => part.trim())
    .filter((part) => part.split("=")[0]?.trim().toLowerCase() === "q");
  if (quality.length === 0) return true;
  if (quality.length !== 1) return false;
  const match = /^q\s*=\s*(0(?:\.[0-9]{0,3})?|1(?:\.0{0,3})?)$/iu.exec(quality[0] ?? "");
  return match !== null && Number(match[1]) > 0;
}

export function isDocumentNavigation(method: string, headers: Headers): boolean {
  if (method !== "GET") return false;
  if (headers.get("sec-fetch-dest") !== "document" || headers.get("sec-fetch-mode") !== "navigate") {
    return false;
  }
  // Next can remove flight headers before proxy. Accept must independently admit HTML.
  if (!acceptsHtml(headers.get("accept"))) return false;
  if (headers.has("rsc") || headers.has("next-router-prefetch") || headers.has("x-middleware-prefetch")) {
    return false;
  }
  return !["purpose", "sec-purpose"].some((key) =>
    /\b(?:prefetch|prerender)\b/iu.test(headers.get(key) ?? ""),
  );
}
