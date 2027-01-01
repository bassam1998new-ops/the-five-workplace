export interface Problem {
  readonly code?: string | undefined;
  readonly status?: number | undefined;
}

/** Codes only: a message can hold the person's email. */
export function report(step: string, { code, status }: Problem): void {
  const line = { level: "error", event: "account_step_failed", step, code, status };
  process.stderr.write(`${JSON.stringify(line)}\n`);
}
