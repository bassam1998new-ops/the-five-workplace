/** Against a real, empty, throwaway PostgreSQL only: run by job db-migrate-check of ci.yml. */
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import { main, migrationFiles } from "../../../scripts/wp/migrate/cli";
import { connect } from "../../../scripts/wp/migrate/database";
import { migrate } from "../../../scripts/wp/migrate/run";

const url = process.env["WP_DB_URL"] ?? "";
const database = connect(url);
const files = migrationFiles();
/** A second client: the part of HR, which writes while the runner wants its lock. */
const other = postgres(url, { max: 3 });
const waiting = async () =>
  (await other`select count(*)::int as n from pg_locks where not granted`)[0]?.["n"] as number;
const run = (contract = 2, extra: [string, string][] = []) =>
  migrate({
    files: new Map([...files, ...extra]),
    database,
    contract: () => Promise.resolve(contract),
    checkOnly: false,
  });

afterAll(async () => {
  await database.close();
  await other.end();
});

describe("the runner on PostgreSQL, as a role that owns only Workplace's schemas", () => {
  it("applies nothing on a database whose core has no number", async () => {
    await expect(main(["--database-url-env", "WP_DB_URL"], { WP_DB_URL: url })).rejects.toThrow(
      "has no core.contract_version()",
    );
    expect(await database.history()).toEqual([]);
  });

  it("applies nothing on a database where HR has not made the schemas", async () => {
    const bare = new URL(url);
    bare.pathname = "/postgres";
    const run = main(["--database-url-env", "WP_DB_URL"], { WP_DB_URL: bare.href });

    await expect(run).rejects.toThrow("Schema workplace and workplace_api is missing");
  });

  it("may not make a schema itself, not even past the guard", async () => {
    await expect(other`create schema workplace_extra`).rejects.toThrow("permission denied for database");
  });

  it("may not change the schema of the job worker", async () => {
    await expect(other`create table wp_dbos.extra (x int)`).rejects.toThrow("permission denied for schema");
  });

  it("applies every file to an empty database, records each and applies none twice", async () => {
    expect(await run()).toEqual([...files.keys()].sort());
    expect(await database.history()).toHaveLength(files.size);
    expect(await run()).toEqual([]);
  });

  it("applies nothing when a file needs a newer core", async () => {
    const newer = "-- requires-core-contract: 3\ncreate table workplace.newer (x int);\n";

    await expect(run(2, [["29990101000000_wp_newer.sql", newer]])).rejects.toThrow("database has 2");
    expect(await database.history()).toHaveLength(files.size);
  });

  it(
    "gives up on a lock, leaves nothing behind and lets the queued writer through",
    { timeout: 30_000 },
    async () => {
      await other`create table workplace.busy (x int)`;
      const holder = await other.reserve();
      await holder`begin`;
      await holder`insert into workplace.busy values (1)`;
      const sql =
        "-- requires-core-contract: 1\ncreate table workplace.early (x int);\nalter table workplace.busy add column y int;\n";

      const stopped = run(2, [["29990101000000_wp_busy.sql", sql]]).then(String, String);
      await expect.poll(waiting).toBe(1);
      const writer = other`insert into workplace.busy values (2)`.execute();
      await expect.poll(waiting).toBe(2);
      expect(await stopped).toContain("lock timeout");
      await writer;
      await holder`commit`;
      holder.release();

      const [left] = await other`select to_regclass('workplace.early') is null as gone`;
      expect(left?.["gone"]).toBe(true);
      expect(await database.history()).toHaveLength(files.size);
    },
  );

  it("leaves nothing behind of a file that fails half way", async () => {
    const half =
      "-- requires-core-contract: 1\ncreate table workplace.half (x int);\ncreate table workplace.half (x int);\n";
    const again = "-- requires-core-contract: 1\ncreate table workplace.half (x int);\n";

    await expect(run(2, [["29990101000000_wp_half.sql", half]])).rejects.toThrow("already exists");
    expect(await run(2, [["29990101000000_wp_half.sql", again]])).toEqual(["29990101000000_wp_half.sql"]);
  });
});
