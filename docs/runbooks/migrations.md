# Workplace migrations

Workplace changes its own tables with its own runner and history (`workplace.schema_migrations`). HR's migrations and their history are never read or written (SPEC.md section 24).

## Write one

1. Add `supabase/migrations/<YYYYMMDDHHMMSS>_wp_<short_name>.sql`, dated now.
2. The first line is `-- requires-core-contract: <N>`: the lowest core contract number the file works with ([hr-core-contract.md](../requests/hr-core-contract.md)).
3. Change objects in `workplace`, `workplace_api` and `wp_dbos` only, always written with their schema, with row level security on every table. The schemas themselves come from HR's core migrations (contract item H3); a file never creates, renames or drops one. The guard (`scripts/wp/migrate/guard.ts`) refuses anything else, and what it cannot read.
4. Forward only. Never edit a pushed migration: add a new file.

## Run

`pnpm wp:migrate` reads the address of the database from `WP_MIGRATOR_DB_URL` (never `DATABASE_URL`, which on a developer's machine may be HR's), or from the variable named by `--database-url-env <NAME>`. `--check-only` does every check and applies nothing. Every check of every file happens first; then each pending file runs in its own transaction.

## When a run stops

| Message | What to do |
| --- | --- |
| `... needs core contract <N>; database has <M>` | Land the core change in the-five-hr first, then deploy again. |
| `Schema ... is missing, or this role may not create in it` | HR's core migration with contract item H3 has not run there. Never create the schema by hand. |
| `This database has no core.contract_version()` | HR has not delivered contract item H2 there. Nothing can be applied until then. |
| `... was changed after it was applied` | Restore the file as it was and put the change in a new file. |
| `... is older than the applied migration` | Rename the new file with a new date. |
| `... due to lock timeout` | HR was busy with a table the file needs. Nothing of that file was applied: run it again later. |
| `The database connection failed (code ...)` | Check the address in the variable, the network and the role's login. The message leaves the address out because the logs are public. |
| A guard reason | Rewrite the SQL. If the guard is wrong, change it by pull request with a test. |

Each file has 5 seconds to get a lock and 60 seconds for a statement.

For a database on another machine the connection is always encrypted, and `sslmode=disable` is refused. **The server's certificate is not checked** unless the address says `sslmode=verify-full` (which needs a certificate the machine trusts, or `NODE_EXTRA_CA_CERTS`): without it, somebody on the network path could pose as the database.

A file that fails leaves nothing behind; the files before it stay applied.

## Still to do (#145)

| Waits for | What |
| --- | --- |
| H2: `core.contract_version()` on the shared staging database | A test of the real read; the read-only order check on every push to `main`; the step in `deploy.yml` that runs the migrations before the app deploy. Until then that step would fail and stop every deploy of the beta, so it is not added. |
| H3: the role `workplace_migrator` and the schemas, in one HR core migration | Running as that role, which is the real limit behind the text scan. |
| The owner's answer on who owns `wp_dbos` ([contract item H3](../requests/hr-core-contract.md)) | If the worker role owns it: take `wp_dbos` off the guard's list. |
| The owner | Add the secret `WP_STAGING_MIGRATOR_DB_URL` once H3 is there. Decide whether to give the runner the database's certificate authority, so that `verify-full` can check the server. |
