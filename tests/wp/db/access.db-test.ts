/** Who may do what, on a throwaway PostgreSQL with a stand-in for core (throwaway.sql). */
import { readFileSync } from "node:fs";
import path from "node:path";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  PERMISSIONS,
  ROLES,
  type WorkplaceAction,
  type WorkplaceRole,
} from "../../../lib/wp/access/domain/permissions";
import { migrationFiles } from "../../../scripts/wp/migrate/cli";
import { connect } from "../../../scripts/wp/migrate/database";
import { migrate } from "../../../scripts/wp/migrate/run";

const url = process.env["WP_ACCESS_DB_URL"] ?? "";
const coverage = readFileSync(path.resolve("scripts/wp/rls-coverage.sql"), "utf8");
const database = connect(url);
const sql = postgres(url, { max: 1 });

const actions = Object.keys(PERMISSIONS) as WorkplaceAction[];
const cells = actions.flatMap((action) =>
  ROLES.map((role, i): [WorkplaceAction, WorkplaceRole, string | undefined] => [
    action,
    role,
    PERMISSIONS[action][i],
  ]),
);

beforeAll(async () => {
  await migrate({ files: migrationFiles(), database, contract: () => Promise.resolve(2), checkOnly: false });
});
afterAll(async () => {
  await database.close();
  await sql.end();
});

describe("the list of permissions", () => {
  it("is the same in the database and in TypeScript", async () => {
    const rows = await sql<{ cell: string[] }[]>`
      select array[a.action, r.role, workplace.role_rule(a.action, r.role)] as cell
        from unnest(${actions}::text[]) with ordinality as a (action, a_at)
       cross join unnest(${[...ROLES]}::text[]) with ordinality as r (role, r_at)
       order by a_at, r_at`;

    expect(rows.map((row) => row.cell)).toEqual(cells);
  });
});

describe("the check of every table", () => {
  it("finds nothing wrong", async () => {
    expect(await sql.unsafe(coverage)).toEqual([]);
  });

  it.each([
    ["create table workplace.bad (x int)", "table without row level security"],
    [
      "create table workplace.bad (x int); alter table workplace.bad enable row level security; grant select on workplace.bad to authenticated",
      "open table without a policy",
    ],
    [
      "create table workplace.bad (x int); alter table workplace.bad enable row level security; grant insert on workplace.bad to authenticated",
      "authenticated may write",
    ],
    ["create view workplace_api.bad as select 1 as x", "view that skips row level security"],
    [
      "create function workplace.bad() returns int language sql security definer as 'select 1'; revoke all on function workplace.bad() from public",
      "security definer without an empty search_path",
    ],
    ["create function workplace.bad() returns int language sql as 'select 1'", "function open to everybody"],
  ])("finds: %s", async (fault, problem) => {
    const undo = new Error("undo");
    let found: unknown[] = [];
    const tried = sql.begin(async (tx) => {
      await tx.unsafe(fault);
      found = (await tx.unsafe(coverage)).map((row) => row["problem"] as unknown);
      throw undo;
    });

    await expect(tried).rejects.toBe(undo);
    expect(found).toEqual([problem]);
  });
});
