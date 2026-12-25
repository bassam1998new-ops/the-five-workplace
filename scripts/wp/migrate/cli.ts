/** `pnpm wp:migrate [--check-only] [--database-url-env <NAME>]` (docs/runbooks/migrations.md). */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { say, shout } from "../../quality/lib/output.ts";
import { connect } from "./database.ts";
import { migrate } from "./run.ts";

const FOLDER = path.resolve(import.meta.dirname, "../../../supabase/migrations");

export function migrationFiles(folder = FOLDER): Map<string, string> {
  const names = readdirSync(folder).filter((name) => name.endsWith(".sql"));
  return new Map(names.map((name) => [name, readFileSync(path.join(folder, name), "utf8")]));
}

export async function main(args: string[], env: Readonly<Record<string, string | undefined>>): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      "check-only": { type: "boolean", default: false },
      "database-url-env": { type: "string", default: "WP_MIGRATOR_DB_URL" },
    },
  });
  const name = values["database-url-env"];
  const url = env[name];
  if (url === undefined || url === "") throw new Error(`Set ${name} to the address of the database`);
  const database = connect(url);
  try {
    const checkOnly = values["check-only"];
    const contract = database.coreContract;
    const files = await migrate({ files: migrationFiles(), database, contract, checkOnly });
    say(
      files.length === 0
        ? "Nothing to apply."
        : `${checkOnly ? "Would apply" : "Applied"}: ${files.join(", ")}`,
    );
  } finally {
    await database.close();
  }
}

if (import.meta.main) {
  main(process.argv.slice(2), process.env).catch((error: unknown) => {
    shout(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
