/** Against a real, empty, throwaway PostgreSQL only: run by .github/workflows/wp-db.yml. */
import { afterAll, describe, expect, it } from "vitest";
import { main, migrationFiles } from "../../../scripts/wp/migrate/cli";
import { connect } from "../../../scripts/wp/migrate/database";
import { migrate } from "../../../scripts/wp/migrate/run";

const url = process.env["WP_DB_URL"] ?? "";
const database = connect(url);
const files = migrationFiles();
const run = (contract = 1, extra: [string, string][] = []) =>
  migrate({
    files: new Map([...files, ...extra]),
    database,
    contract: () => Promise.resolve(contract),
    checkOnly: false,
  });

afterAll(async () => {
  await database.close();
});

describe("the runner on PostgreSQL, as a role that owns only Workplace's schemas", () => {
  it("applies nothing on a database without core", async () => {
    await expect(main(["--database-url-env", "WP_DB_URL"], { WP_DB_URL: url })).rejects.toThrow(
      "has no core.contract_version()",
    );
    expect(await database.history()).toEqual([]);
  });

  it("applies every file to an empty database, records each and applies none twice", async () => {
    expect(await run()).toEqual([...files.keys()].sort());
    expect(await database.history()).toHaveLength(files.size);
    expect(await run()).toEqual([]);
  });

  it("applies nothing when a file needs a newer core", async () => {
    const newer = "-- requires-core-contract: 2\ncreate table workplace.newer (x int);\n";

    await expect(run(1, [["29990101000000_wp_newer.sql", newer]])).rejects.toThrow("database has 1");
    expect(await database.history()).toHaveLength(files.size);
  });

  it("leaves nothing behind of a file that fails half way", async () => {
    const half =
      "-- requires-core-contract: 1\ncreate table workplace.half (x int);\ncreate table workplace.half (x int);\n";
    const again = "-- requires-core-contract: 1\ncreate table workplace.half (x int);\n";

    await expect(run(1, [["29990101000000_wp_half.sql", half]])).rejects.toThrow("already exists");
    expect(await run(1, [["29990101000000_wp_half.sql", again]])).toEqual(["29990101000000_wp_half.sql"]);
  });
});
