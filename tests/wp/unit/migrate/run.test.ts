import { describe, expect, it } from "vitest";
import { main, migrationFiles } from "../../../../scripts/wp/migrate/cli";
import { migrate, type Database } from "../../../../scripts/wp/migrate/run";

const FIRST = "20260101000000_wp_first.sql";
const SECOND = "20260102000000_wp_second.sql";
const file = (table: string, contract = 1) =>
  `-- requires-core-contract: ${String(contract)}\ncreate table ${table} (x int);\n`;

/** A history kept in memory; the real one is exercised by the database tests. */
function memory() {
  const applied: { version: string; checksum: string }[] = [];
  const database: Database = {
    missingSchemas: () => Promise.resolve([]),
    history: () => Promise.resolve([...applied]),
    apply: ({ version, checksum }) => {
      applied.push({ version, checksum });
      return Promise.resolve();
    },
  };
  return { applied, database };
}

const run = (database: Database, files: Record<string, string>, checkOnly = false, contract = 1) =>
  migrate({
    files: new Map(Object.entries(files)),
    database,
    contract: () => Promise.resolve(contract),
    checkOnly,
  });
const two = { [SECOND]: file("workplace.b"), [FIRST]: file("workplace.a") };

describe("a migration run", () => {
  it("applies what is pending, in order, once", async () => {
    const { database, applied } = memory();

    expect(await run(database, two)).toEqual([FIRST, SECOND]);
    expect(applied.map((one) => one.version)).toEqual(["20260101000000", "20260102000000"]);
    expect(await run(database, two)).toEqual([]);
  });

  it("applies nothing when only checking", async () => {
    const { database, applied } = memory();

    expect(await run(database, two, true)).toEqual([FIRST, SECOND]);
    expect(applied).toEqual([]);
  });

  it.each([
    [file("workplace.b", 2), "needs core contract 2; database has 1"],
    [file("core.b"), "changes something outside"],
    ["create table workplace.b (x int);", "does not start with"],
  ])("applies nothing when a later file is %j", async (bad, reason) => {
    const { database, applied } = memory();

    await expect(run(database, { [FIRST]: file("workplace.a"), [SECOND]: bad })).rejects.toThrow(reason);
    expect(applied).toEqual([]);
  });

  it.each([true, false])(
    "applies nothing where HR has not made the schemas (only checking: %j)",
    async (only) => {
      const { database, applied } = memory();
      const without = { ...database, missingSchemas: () => Promise.resolve(["workplace", "workplace_api"]) };

      await expect(run(without, two, only)).rejects.toThrow("Schema workplace and workplace_api is missing");
      expect(applied).toEqual([]);
    },
  );

  it("stops on a file changed after it was applied", async () => {
    const { database } = memory();
    await run(database, two);

    await expect(run(database, { ...two, [FIRST]: file("workplace.c") })).rejects.toThrow(
      "was changed after",
    );
  });

  it.each([[[]], [["--database-url-env", "OTHER"]]])("needs the address of a database (%j)", async (args) => {
    await expect(main(args, { DATABASE_URL: "postgres://elsewhere" })).rejects.toThrow(
      "to the address of the database",
    );
  });

  it("accepts the migrations of this repository", async () => {
    const files = Object.fromEntries(migrationFiles());
    const newestCore = Number.MAX_SAFE_INTEGER;

    expect(await run(memory().database, files, true, newestCore)).toEqual(Object.keys(files).sort());
  });
});
