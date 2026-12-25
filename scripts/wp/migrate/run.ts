/** One migration run: every check first, then the pending files in order (SPEC.md section 24). */
import { refusals, viewsOf } from "./guard.ts";
import { assertContract, migrations, pending, type Applied, type Migration } from "./plan.ts";

export interface Database {
  /** Workplace's schemas that are not there, or that this role may not fill. */
  missingSchemas: () => Promise<readonly string[]>;
  /** Empty when the history table is not there yet: the first file makes it. */
  history: () => Promise<readonly Applied[]>;
  /** Runs one file and records it, in one transaction. */
  apply: (migration: Migration, contract: number) => Promise<void>;
}

export interface Run {
  readonly files: ReadonlyMap<string, string>;
  readonly database: Database;
  /** The core contract number of this database. */
  readonly contract: () => Promise<number>;
  readonly checkOnly: boolean;
}

function guard(all: readonly Migration[]): void {
  const views = new Set(all.flatMap((one) => viewsOf(one.sql)));
  const refused = all.flatMap((one) => refusals(one.sql, views).map((reason) => `${one.file}: ${reason}`));
  if (refused.length > 0) throw new Error(refused.join("\n"));
}

/** The files that were applied, or with `checkOnly` would be. Throws before the first one if any may not run. */
export async function migrate({ files, database, contract, checkOnly }: Run): Promise<string[]> {
  const all = migrations(files);
  guard(all);
  const missing = await database.missingSchemas();
  if (missing.length > 0) {
    throw new Error(
      `Schema ${missing.join(" and ")} is missing, or this role may not create in it: HR makes it in a core migration (contract item H3). Nothing was applied.`,
    );
  }
  const toApply = pending(all, await database.history());
  const version = await contract();
  assertContract(toApply, version);
  if (!checkOnly) {
    for (const migration of toApply) await database.apply(migration, version);
  }
  return toApply.map((one) => one.file);
}
