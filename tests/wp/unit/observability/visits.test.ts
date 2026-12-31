import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { countVisit } from "../../../../lib/wp/observability/infra/visits";

const OPENED = { "sec-fetch-dest": "document", "sec-fetch-mode": "navigate" };
const answer = vi.fn<typeof fetch>();
const written = vi.fn<typeof process.stderr.write>();

const open = (path: string, headers: Record<string, string> = {}, method = "GET") =>
  countVisit(method, path, new Headers({ ...OPENED, ...headers }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.stubEnv("WP_POSTHOG_KEY", "phc_test");
  vi.stubEnv("WP_POSTHOG_REGION", "eu");
  vi.stubGlobal(
    "fetch",
    answer.mockReset().mockImplementation(() => Promise.resolve(new Response("{}"))),
  );
  vi.spyOn(process.stderr, "write").mockImplementation(written.mockReset().mockReturnValue(true));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("counting a visit", () => {
  it("sends the page and nothing about the person", async () => {
    await open("/prices", {
      cookie: "session=secret",
      referer: "https://example.com/?from=secret",
      "user-agent": "secret",
      "x-forwarded-for": "secret",
    });

    expect(answer).toHaveBeenCalledOnce();
    const [address, sent] = answer.mock.calls[0] ?? [];
    expect(address).toBe("https://eu.i.posthog.com/i/v1/analytics/events");
    expect(sent?.body).toContain('"properties":{"page":"/prices","$geoip_disable":true,"$is_server":true}');
    expect(sent?.body).toContain('"process_person_profile":false');
    expect(JSON.stringify(sent)).not.toContain("secret");
  });

  it("gives every visit another id", async () => {
    await open("/");
    await open("/");

    const ids = answer.mock.calls.map(
      ([, sent]) => /distinct_id\W+([\w-]+)/u.exec(JSON.stringify(sent))?.[1],
    );
    expect(ids[0]).toBeDefined();
    expect(ids[0]).not.toBe(ids[1]);
  });

  it.each([
    ["sign-in", "/signin", {}, "GET"],
    ["the app", "/wp", {}, "GET"],
    ["an unknown address", "/someone@example.com", {}, "GET"],
    ["a check of the headers", "/", {}, "HEAD"],
    ["a move inside the site", "/", { "sec-fetch-dest": "empty", "sec-fetch-mode": "cors" }, "GET"],
    ["a page fetched in advance", "/", { "sec-purpose": "prefetch;prerender" }, "GET"],
  ])("leaves out %s", async (_what, path, headers, method) => {
    await open(path, headers, method);

    expect(answer).not.toHaveBeenCalled();
  });

  it("does nothing until the owner sets the key", async () => {
    vi.stubEnv("WP_POSTHOG_KEY", "");
    await open("/");

    expect(answer).not.toHaveBeenCalled();
    expect(written).not.toHaveBeenCalled();
  });
});

describe("when counting goes wrong", () => {
  it.each([
    ["is refused", () => Promise.resolve(new Response(null, { status: 401 })), "PostHog answered 401"],
    ["cannot be reached", () => Promise.reject(new TypeError("fetch failed")), "fetch failed"],
  ])("writes one line when PostHog %s, and does not throw", async (_what, reply, reason) => {
    answer.mockImplementation(reply);
    await expect(open("/")).resolves.toBeUndefined();

    expect(answer).toHaveBeenCalledOnce();
    expect(JSON.parse(String(written.mock.calls[0]?.[0]))).toEqual({
      level: "error",
      event: "visit_not_counted",
      reason,
    });
  });

  it("stops at 600 visits a minute, and starts again in the next one", async () => {
    vi.advanceTimersByTime(60_000);
    await Promise.all(Array.from({ length: 601 }, () => open("/")));
    expect(answer).toHaveBeenCalledTimes(600);

    vi.advanceTimersByTime(60_000);
    await open("/");
    expect(answer).toHaveBeenCalledTimes(601);
  });
});
