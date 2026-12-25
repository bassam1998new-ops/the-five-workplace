# supabase/migrations

Forward-only migrations for the schemas `workplace` and `workplace_api` only ([SPEC.md](../../docs/SPEC.md) section 24, "Workplace migrations"). A file is named `<YYYYMMDDHHMMSS>_wp_<short_name>.sql`, starts with `-- requires-core-contract: <N>`, and is never edited after it is pushed.

## What goes here

- The runner and its checks, WP-126 (#145).
- The first tables, WP-1 (#13).
