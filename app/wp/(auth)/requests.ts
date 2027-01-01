import { createWorkplaceClient } from "../../../lib/wp/api/client";

export function client(): ReturnType<typeof createWorkplaceClient> {
  return createWorkplaceClient({ baseUrl: new URL("/api/workplace/v1", window.location.origin).href });
}

export interface Reply {
  readonly response: Response;
}

/** Null when no answer came back, such as without a connection. */
export async function answerOf<Answer extends Reply>(request: Promise<Answer>): Promise<Answer | null> {
  try {
    return await request;
  } catch (error: unknown) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

const LONGEST_GUESS_SECONDS = 60;

/** How long the server asks to wait, or undefined when it does not. */
export function waitOf(answer: Reply | null): number | undefined {
  if (answer?.response.status !== 429) return undefined;
  return Number(answer.response.headers.get("retry-after") ?? LONGEST_GUESS_SECONDS);
}

// A whole new page, because what the last person or company saw must not stay in memory.
export function goTo(address: string): void {
  window.location.assign(address);
}
