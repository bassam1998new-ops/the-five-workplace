/** The runner's database port, over one connection. */
import postgres from "postgres";
import { say } from "../../quality/lib/output.ts";
import type { Applied, Migration } from "./plan.ts";
import type { Database } from "./run.ts";

export interface Connection extends Database {
  /** `core.contract_version()` of this database (contract item H2); never a made-up number. */
  coreContract: () => Promise<number>;
  close: () => Promise<void>;
}

const LOCAL = ["localhost", "127.0.0.1"];
const SHAPE = "The database address must be postgres://user:password@host:port/database, with one host";

function parse(address: string): URL {
  // A parse error of the platform carries the whole address, and the logs are public.
  if (!URL.canParse(address)) throw new Error(SHAPE);
  const url = new URL(address);
  const known = ["postgres:", "postgresql:"].includes(url.protocol);
  if (!known || url.hostname === "" || url.hostname.includes(",")) throw new Error(SHAPE);
  return url;
}

/** TLS for every other machine. `require` encrypts but does not check the certificate. */
export function tlsFor(address: string): { ssl?: "require" | "verify-full" } {
  const url = parse(address);
  if (LOCAL.includes(url.hostname)) return {};
  const modes = ["sslmode", "ssl"].map((name) => url.searchParams.get(name) ?? "");
  if (modes.some((mode) => mode === "disable" || mode === "false")) {
    throw new Error("TLS cannot be switched off for a database on another machine: remove sslmode=disable");
  }
  const checked =
    modes.some((mode) => mode.startsWith("verify-")) || url.searchParams.get("sslrootcert") === "system";
  return { ssl: checked ? "verify-full" : "require" };
}

interface Failure {
  readonly name?: string;
  readonly code?: string;
  readonly message?: string;
}

/** What may be printed: never the host, the user or the address. */
function printable(error: unknown, secrets: readonly string[]): Error {
  const { name, code = "unknown", message = "" } = error as Failure;
  // Classes 08, 28 and 3D are about the connection, the login and the database's name.
  if (name === "PostgresError" && !["08", "28", "3D"].includes(code.slice(0, 2))) {
    const hidden = secrets.reduce((text, secret) => text.replaceAll(secret, "***"), message);
    return new Error(`${hidden} (SQLSTATE ${code})`);
  }
  return new Error(
    `The database connection failed (code ${code}). Check the address in the variable, that the database can be reached from here and that the role may log in; then run again.`,
  );
}

async function record(sql: postgres.Sql, migration: Migration, contract: number): Promise<void> {
  await sql.begin(async (transaction) => {
    // HR shares the database: a file that waits for a lock makes HR's writes queue behind it.
    await transaction`set local lock_timeout = '5s'`;
    await transaction`set local statement_timeout = '60s'`;
    await transaction.unsafe(migration.sql);
    await transaction`
      insert into workplace.schema_migrations (version, name, checksum, applied_by, core_contract)
      values (${migration.version}, ${migration.name}, ${migration.checksum}, current_user, ${contract})`;
  });
}

export function connect(address: string): Connection {
  const url = parse(address);
  const secrets = [url.username, url.password, url.hostname]
    .map(decodeURIComponent)
    .filter((secret) => secret !== "");
  const sql = postgres(address, {
    max: 1,
    ...tlsFor(address),
    onnotice: (notice) => {
      say(String(notice["message"]));
    },
  });
  const ask = async <T>(work: () => PromiseLike<T>): Promise<T> => {
    try {
      return await work();
    } catch (error: unknown) {
      throw printable(error, secrets);
    }
  };
  return {
    async missingSchemas() {
      const rows = await ask(
        () => sql<{ name: string }[]>`
          select name from unnest(array['workplace', 'workplace_api']) as name
          where not coalesce(has_schema_privilege(to_regnamespace(name)::oid, 'create'), false)`,
      );
      return rows.map((row) => row.name);
    },
    async history() {
      const [table] = await ask(
        () => sql`select to_regclass('workplace.schema_migrations') is not null as present`,
      );
      if (table?.["present"] !== true) return [];
      return await ask(() => sql<Applied[]>`select version, checksum from workplace.schema_migrations`);
    },
    async apply(migration, contract) {
      await ask(() => record(sql, migration, contract));
    },
    async coreContract() {
      const [found] = await ask(
        () => sql`select to_regprocedure('core.contract_version()') is not null as present`,
      );
      if (found?.["present"] !== true) {
        throw new Error(
          "This database has no core.contract_version(): HR delivers it (contract item H2). Nothing was applied.",
        );
      }
      const [row] = await ask(() => sql`select core.contract_version() as version`);
      return Number(row?.["version"]);
    },
    async close() {
      await sql.end();
    },
  };
}
