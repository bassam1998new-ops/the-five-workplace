/** Which migrations to apply, in what order, and why none may be (SPEC.md section 24). */
import { createHash } from "node:crypto";

export interface Migration {
  readonly file: string;
  readonly version: string;
  readonly name: string;
  readonly sql: string;
  readonly checksum: string;
  readonly contract: number;
}

export interface Applied {
  readonly version: string;
  readonly checksum: string;
}

const FILE = /^(\d{14})_wp_([a-z0-9_]+)\.sql$/u;
const HEADER = /^-- requires-core-contract: ([1-9]\d*)\r?(\n|$)/u;

function migration(file: string, sql: string): Migration {
  const [, version, name] = FILE.exec(file) ?? [];
  if (version === undefined || name === undefined) {
    throw new Error(`${file} is not named <YYYYMMDDHHMMSS>_wp_<short_name>.sql`);
  }
  const contract = HEADER.exec(sql)?.[1];
  if (contract === undefined) throw new Error(`${file} does not start with "-- requires-core-contract: <N>"`);
  const checksum = createHash("sha256").update(sql).digest("hex");
  return { file, version, name, sql, checksum, contract: Number(contract) };
}

/** The files of supabase/migrations, checked and in name order. */
export function migrations(files: ReadonlyMap<string, string>): Migration[] {
  const all = [...files.keys()].sort().map((file) => migration(file, files.get(file) ?? ""));
  const twice = all.find((one, i) => one.version === all[i - 1]?.version);
  if (twice !== undefined) throw new Error(`Two migrations have the version ${twice.version}`);
  return all;
}

/** What the history does not have yet. A pushed migration is never edited or removed. */
export function pending(all: readonly Migration[], history: readonly Applied[]): Migration[] {
  const known = new Map(all.map((one) => [one.version, one]));
  for (const applied of history) {
    const file = known.get(applied.version);
    if (file === undefined) throw new Error(`Applied migration ${applied.version} has no file any more`);
    if (file.checksum !== applied.checksum) {
      throw new Error(`${file.file} was changed after it was applied; put the change in a new file`);
    }
  }
  const done = new Set(history.map((applied) => applied.version));
  const toApply = all.filter((one) => !done.has(one.version));
  // Run out of order, a database with a history and a new one would end up different.
  const newest = [...done].sort().at(-1) ?? "";
  const late = toApply.find((one) => one.version < newest);
  if (late !== undefined) {
    throw new Error(`${late.file} is older than the applied migration ${newest}; rename it with a new date`);
  }
  return toApply;
}

/** Stops the whole run, so that no file of it is applied. */
export function assertContract(toApply: readonly Migration[], database: number): void {
  if (!Number.isInteger(database) || database < 1) {
    throw new Error(
      `The core contract number of the database is not a whole number of 1 or more: ${String(database)}`,
    );
  }
  const early = toApply.find((one) => one.contract > database);
  if (early === undefined) return;
  throw new Error(
    `Workplace migration ${early.file} needs core contract ${String(early.contract)}; database has ${String(database)}. Land the core change first (the-five-hr repo).`,
  );
}
