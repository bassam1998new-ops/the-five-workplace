import { isDatabaseError } from "./core-errors";

export interface Failure {
  readonly requestId: string;
  readonly operationId: string;
  readonly error: unknown;
}

/** The frames only: an error's message can quote a row, a request body or a secret. */
function framesOf(error: Error): string {
  const stack = (error.stack ?? "").replace(error.message, "");
  return stack
    .split("\n")
    .filter((line) => /^\s+at /u.test(line))
    .join("\n");
}

/** The one place an unexpected server error is recorded; an error tracker joins here. */
function record(place: Readonly<Record<string, string>>, error: unknown): void {
  const known =
    error instanceof Error ? { name: error.name, stack: framesOf(error) } : { name: typeof error };
  const line = {
    level: "error",
    ...place,
    ...known,
    ...(isDatabaseError(error) ? { sqlstate: error.code } : {}),
  };
  process.stderr.write(`${JSON.stringify(line)}\n`);
}

export function reportFailure({ requestId, operationId, error }: Failure): void {
  record({ request_id: requestId, operation_id: operationId }, error);
}

/** The route is the file's pattern, such as `/wp/[space]`: the address itself can hold a name or an id. */
export function reportPageFailure(route: string, error: unknown): void {
  record({ route }, error);
}
