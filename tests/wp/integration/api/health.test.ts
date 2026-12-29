import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "../../../../app/api/workplace/v1/health/route";
import { zError, zGetHealthResponse } from "../../../../lib/wp/api/generated/zod.gen";

const ask = () =>
  GET(new NextRequest("https://workplace.example.com/api/workplace/v1/health"), {
    params: Promise.resolve({}),
  });

describe("GET /api/workplace/v1/health", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("answers 200 with the commit it runs and a request id", async () => {
    vi.stubEnv("WP_GIT_SHA", "0123456789abcdef");

    const response = await ask();

    expect(response.status).toBe(200);
    expect(response.headers.get("x-request-id")).not.toBeNull();
    expect(zGetHealthResponse.parse(await response.json())).toMatchObject({
      version: "0123456789abcdef",
      parts: [
        { name: "sentry_configured", ok: false },
        { name: "posthog_configured", ok: false },
        { name: "ga4_consent_ready", ok: false },
      ],
    });
  });

  it("answers WP_INTERNAL in production when the image carries no commit", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("WP_GIT_SHA", "");
    const written = vi.spyOn(process.stderr, "write").mockReturnValue(true);

    const response = await ask();

    expect(response.status).toBe(500);
    expect(zError.parse(await response.json()).error.code).toBe("WP_INTERNAL");
    expect(String(written.mock.calls[0]?.[0])).toContain('"name":"MissingVersionError"');
  });
});
