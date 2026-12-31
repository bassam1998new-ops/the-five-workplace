import { randomUUID, randomUUIDv7 } from "node:crypto";
import { isPublicMarketingPath } from "../../shared/site-routes";
import { isVisit } from "../domain/visit";

const TIMEOUT_MS = 1500;
const MOST_PER_MINUTE = 600;
const SENDER = "the-five-workplace/1.0.0";

function headersOf(key: string, now: string): Record<string, string> {
  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    "User-Agent": SENDER,
    "PostHog-Sdk-Info": SENDER,
    "PostHog-Request-Id": randomUUID(),
    "PostHog-Attempt": "1",
    "PostHog-Request-Timestamp": now,
  };
}

/** Each visit gets a new random id, so no two of them can be tied to one person. */
function bodyOf(page: string, now: string): string {
  const id = randomUUIDv7();
  const visit = {
    event: "wp_site_page_opened",
    uuid: id,
    distinct_id: id,
    timestamp: now,
    options: { process_person_profile: false },
    properties: { page, $geoip_disable: true, $is_server: true },
  };
  return JSON.stringify({ created_at: now, batch: [visit] });
}

async function send(key: string, region: string, page: string): Promise<void> {
  const now = new Date().toISOString();
  const answer = await fetch(`https://${region}.i.posthog.com/i/v1/analytics/events`, {
    method: "POST",
    headers: headersOf(key, now),
    body: bodyOf(page, now),
    redirect: "error",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!answer.ok) throw new Error(`PostHog answered ${String(answer.status)}`);
}

let minute = 0;
let sent = 0;

/** Anybody can ask for a page as often as they like, and every visit sent can cost money. */
function hasRoom(): boolean {
  const now = Math.floor(Date.now() / 60_000);
  if (now !== minute) {
    minute = now;
    sent = 0;
  }
  sent += 1;
  return sent <= MOST_PER_MINUTE;
}

/** Counts a visit without a cookie. It never throws: a page must open when the counter is down. */
export async function countVisit(method: string, path: string, headers: Headers): Promise<void> {
  const key = process.env["WP_POSTHOG_KEY"];
  const region = process.env["WP_POSTHOG_REGION"];
  if (!key || (region !== "eu" && region !== "us")) return;
  if (!isPublicMarketingPath(path) || !isVisit(method, headers) || !hasRoom()) return;
  try {
    await send(key, region, path);
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : typeof error;
    process.stderr.write(`${JSON.stringify({ level: "error", event: "visit_not_counted", reason })}\n`);
  }
}
