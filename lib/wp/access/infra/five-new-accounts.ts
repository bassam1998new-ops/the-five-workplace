import { z } from "zod";
import type { NewPerson } from "../domain/new-account";
import { TooManyTries } from "../domain/tries";
import type { AccountRefusal, NewAccounts } from "../ports";
import { report } from "./account-problem";

const LONGEST_WAIT_MS = 15_000;
// The service may leave the time out.
const ITS_WAIT_SECONDS = 60;

const STARTED = z.object({ ok: z.literal(true), attemptId: z.uuid(), ticket: z.string().min(1) });
const MADE = z.object({ ok: z.literal(true) });
const REFUSED = z.object({
  ok: z.literal(false),
  reason: z.string(),
  field: z.string().optional(),
  retryAfterSeconds: z.number().nonnegative().optional(),
});

const REASONS: Readonly<Record<string, AccountRefusal>> = {
  password_weak: "password-weak",
  password_leaked: "password-leaked",
  code_wrong: "code-wrong",
  code_expired: "code-old",
  start_again: "start-again",
  has_account: "has-account",
  invited: "invited",
};
const FIELDS: Readonly<Record<string, AccountRefusal>> = {
  email: "bad-email",
  firstName: "bad-name",
  lastName: "bad-name",
  code: "code-wrong",
};

interface Reply {
  readonly status: number;
  readonly body: unknown;
}

async function ask(address: string, key: string, body: object): Promise<Reply> {
  try {
    const response = await fetch(address, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(LONGEST_WAIT_MS),
    });
    return { status: response.status, body: await response.json() };
  } catch (error: unknown) {
    // No connection, too late, or not JSON: for the person all three are "try again".
    const gotNoAnswer =
      error instanceof TypeError || error instanceof DOMException || error instanceof SyntaxError;
    if (gotNoAnswer) return { status: 0, body: undefined };
    throw error;
  }
}

function refusalOf(step: string, { status, body }: Reply): AccountRefusal | TooManyTries {
  const refused = REFUSED.safeParse(body).data;
  if (refused?.reason === "too_many")
    return new TooManyTries((refused.retryAfterSeconds ?? ITS_WAIT_SECONDS) * 1000);
  const answer = refused?.reason === "invalid" ? FIELDS[refused.field ?? ""] : REASONS[refused?.reason ?? ""];
  if (answer !== undefined) return answer;
  report(step, { status, code: refused?.reason ?? "unknown_shape" });
  return "failed";
}

/** The account route of The Five: our server asks with its own key, and holds no key to the accounts. */
export function fiveNewAccounts(address: string, key: string): NewAccounts {
  const details = ({ password, firstName, lastName }: NewPerson, clientIp: string) => ({
    password,
    firstName,
    lastName,
    // Our own contract asks for the agreement, so nobody gets here without it.
    termsAccepted: true,
    clientIp,
  });
  return {
    start: async (person, from, again) => {
      const { email, locale } = person;
      const body = { ...details(person, from), email, locale };
      const reply = await ask(`${address}/start`, key, {
        ...body,
        ...(again && { attemptId: again.id, ticket: again.ticket }),
      });
      const started = STARTED.safeParse(reply.body).data;
      return started === undefined
        ? refusalOf("start_account", reply)
        : { attempt: { id: started.attemptId, ticket: started.ticket } };
    },
    finish: async (person, from, { id, ticket }, code) => {
      const body = { ...details(person, from), attemptId: id, ticket, code };
      const reply = await ask(`${address}/finish`, key, body);
      return MADE.safeParse(reply.body).success ? "made" : refusalOf("finish_account", reply);
    },
  };
}
