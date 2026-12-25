# tests/wp

Workplace tests ([SPEC.md](../../docs/SPEC.md) section 24).

## What goes here

- `unit/`: domain rules, use cases and components, without a database; every story adds its own.
- `integration/`: route handlers and repositories, from WP-2 (#14).
- `rls/`: pgTAP tests of the access rules of every table, from WP-1 (#13).
- `visual/`: a picture and an accessibility test of every Storybook story ([visual/README.md](visual/README.md)).
- `e2e/`: Playwright flows, from WP-3 (#15).
