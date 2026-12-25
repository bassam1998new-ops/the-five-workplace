/** The runner's database port, over one connection. */
import postgres from "postgres";
import { say } from "../../quality/lib/output.ts";
import type { Applied } from "./plan.ts";
import type { Database } from "./run.ts";

export interface Connection extends Database {
  /** `core.contract_version()` of this database (contract item H2); never a made-up number. */
  coreContract: () => Promise<number>;
  close: () => Promise<void>;
}

export function connect(url: string): Connection {
  const sql = postgres(url, {
    max: 1,
    onnotice: (notice) => {
      say(String(notice["message"]));
    },
  });
  return {
    async history() {
      const [table] = await sql`select to_regclass('workplace.schema_migrations') is not null as present`;
      if (table?.["present"] !== true) return [];
      return await sql<Applied[]>`select version, checksum from workplace.schema_migrations`;
    },
    async apply(migration, contract) {
      await sql.begin(async (transaction) => {
        await transaction.unsafe(migration.sql);
        await transaction`
          insert into workplace.schema_migrations (version, name, checksum, applied_by, core_contract)
          values (${migration.version}, ${migration.name}, ${migration.checksum}, current_user, ${contract})`;
      });
    },
    async coreContract() {
      const [found] = await sql`select to_regprocedure('core.contract_version()') is not null as present`;
      if (found?.["present"] !== true) {
        throw new Error(
          "This database has no core.contract_version(): HR delivers it (contract item H2). Nothing was applied.",
        );
      }
      const [row] = await sql`select core.contract_version() as version`;
      return Number(row?.["version"]);
    },
    async close() {
      await sql.end();
    },
  };
}
