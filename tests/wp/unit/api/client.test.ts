import { describe, expect, it } from "vitest";
import { createWorkplaceClient } from "../../../../lib/wp/api/client";
import { zGetHealthResponse } from "../../../../lib/wp/api/generated/zod.gen";

describe("the Workplace API client", () => {
  it("calls the path under the base URL and returns the typed answer", async () => {
    const asked: string[] = [];
    const health = { status: "ok", version: "test-commit", time: new Date().toISOString() };
    const client = createWorkplaceClient({
      baseUrl: "https://workplace.example.com/api/workplace/v1",
      fetch: (request) => {
        asked.push(`${request.method} ${request.url}`);
        return Promise.resolve(Response.json(health));
      },
    });

    const { data } = await client.GET("/health");

    expect(asked).toEqual(["GET https://workplace.example.com/api/workplace/v1/health"]);
    expect(zGetHealthResponse.parse(data)).toEqual(health);
  });
});
