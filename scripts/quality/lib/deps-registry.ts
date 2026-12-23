import type { RegistryAnswer, RegistryLookup } from "./deps-checks.ts";

const USER_AGENT = "the-five-workplace-deps-verify (https://github.com/bassam1998new-ops/the-five-workplace)";

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

async function getJson(url: string): Promise<{ status: number; body: unknown }> {
  const response = await fetch(url, {
    headers: { accept: "application/json", "user-agent": USER_AGENT },
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status === 404) return { status: 404, body: null };
  if (!response.ok) throw new Error(`${url} answered HTTP ${String(response.status)}`);
  return { status: response.status, body: await response.json() };
}

async function npmLookup(name: string, version: string): Promise<RegistryAnswer> {
  const { status, body } = await getJson(`https://registry.npmjs.org/${name.replace("/", "%2F")}`);
  if (status === 404) return { kind: "no-such-package" };
  const document = asRecord(body);
  const published = asRecord(document["time"])[version];
  const meta = asRecord(asRecord(document["versions"])[version]);
  if (typeof published !== "string") return { kind: "no-such-version" };
  const deprecated = meta["deprecated"];
  return {
    kind: "found",
    publishedAt: new Date(published),
    withdrawn: typeof deprecated === "string" ? `deprecated: ${deprecated}` : null,
  };
}

async function cratesLookup(name: string, version: string): Promise<RegistryAnswer> {
  const crate = await getJson(`https://crates.io/api/v1/crates/${encodeURIComponent(name)}`);
  if (crate.status === 404) return { kind: "no-such-package" };
  const exact = await getJson(
    `https://crates.io/api/v1/crates/${encodeURIComponent(name)}/${encodeURIComponent(version)}`,
  );
  if (exact.status === 404) return { kind: "no-such-version" };
  const meta = asRecord(asRecord(exact.body)["version"]);
  const created = meta["created_at"];
  if (typeof created !== "string") throw new Error(`crates.io gave no date for ${name}@${version}`);
  return {
    kind: "found",
    publishedAt: new Date(created),
    withdrawn: meta["yanked"] === true ? "yanked" : null,
  };
}

/** Looks a version up in the official registry: registry.npmjs.org or crates.io. */
export const officialRegistry: RegistryLookup = (ecosystem, name, version) =>
  ecosystem === "npm" ? npmLookup(name, version) : cratesLookup(name, version);
