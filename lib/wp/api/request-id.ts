import { randomUUIDv7 } from "node:crypto";
import * as z from "zod";

const UUID = z.uuid();

/** The caller's `X-Request-Id` when it is a UUID, so one id follows a request across services. */
export function requestIdFrom(headers: Headers): string {
  const sent = UUID.safeParse(headers.get("x-request-id"));
  return sent.success ? sent.data : randomUUIDv7();
}
