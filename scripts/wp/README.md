# scripts/wp

Workplace scripts that Node runs directly: no bundler, so relative imports carry their file extension.

## What goes here

- `build-tokens.ts` and `tokens/`: `pnpm wp:tokens`, which writes `lib/wp/design/generated/` from `lib/wp/design/tokens.json`; commit the result, a test fails while it is stale. WP-60 (#75).
- API contract scripts, WP-2 (#14).
- `migrate/`: the migrations runner, WP-126 (#145).
- `seed/`: the seed companies, QA-1 (#114).
