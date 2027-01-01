# tests/wp

Workplace tests ([SPEC.md](../../docs/SPEC.md) section 24).

## What goes here

- `unit/`: domain rules, use cases and components, without a database; every story adds its own.
- `integration/`: route handlers and repositories, from WP-2 (#14).
- `db/`: the migrations and the list of permissions on a throwaway PostgreSQL (job `db-migrate-check`). The access rules of every table are tested in pgTAP, in `supabase/tests/`; `helpers/people.psql` there makes two companies with a person in every role.
- `visual/`: a picture and an accessibility test of every Storybook story ([visual/README.md](visual/README.md)).
- `e2e/`: Playwright flows, from WP-3 (#15).
