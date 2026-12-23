import { afterEach, expect, it, vi } from "vitest";
import { officialRegistry } from "../../scripts/quality/lib/deps-registry.ts";

function answers(...bodies: { status: number; body?: unknown }[]): void {
  const fetchMock = vi.fn();
  for (const { status, body } of bodies) {
    fetchMock.mockResolvedValueOnce(
      new Response(body === undefined ? null : JSON.stringify(body), { status }),
    );
  }
  vi.stubGlobal("fetch", fetchMock);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it("reads an npm version's date and deprecation", async () => {
  answers({
    status: 200,
    body: { time: { "1.0.0": "2026-01-01T00:00:00Z" }, versions: { "1.0.0": { deprecated: "use y" } } },
  });
  await expect(officialRegistry("npm", "x", "1.0.0")).resolves.toEqual({
    kind: "found",
    publishedAt: new Date("2026-01-01T00:00:00Z"),
    withdrawn: "deprecated: use y",
  });
});

it("tells a missing npm package from a missing version", async () => {
  answers({ status: 404 }, { status: 200, body: { time: {}, versions: {} } });
  await expect(officialRegistry("npm", "@scope/x", "1.0.0")).resolves.toEqual({ kind: "no-such-package" });
  await expect(officialRegistry("npm", "x", "9.9.9")).resolves.toEqual({ kind: "no-such-version" });
});

it("reads a crate version and its yanked flag", async () => {
  answers(
    { status: 200, body: {} },
    { status: 200, body: { version: { created_at: "2026-02-02T00:00:00Z", yanked: true } } },
  );
  await expect(officialRegistry("crates", "serde", "1.0.0")).resolves.toEqual({
    kind: "found",
    publishedAt: new Date("2026-02-02T00:00:00Z"),
    withdrawn: "yanked",
  });
});

it("tells a missing crate from a missing crate version, and fails on a server error", async () => {
  answers({ status: 404 }, { status: 200, body: {} }, { status: 404 }, { status: 500 });
  await expect(officialRegistry("crates", "nope", "1.0.0")).resolves.toEqual({ kind: "no-such-package" });
  await expect(officialRegistry("crates", "serde", "0.0.1")).resolves.toEqual({ kind: "no-such-version" });
  await expect(officialRegistry("npm", "x", "1.0.0")).rejects.toThrow(/HTTP 500/u);
});
