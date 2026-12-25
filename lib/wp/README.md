# lib/wp

The application, domain and infrastructure code, one folder per context ([SPEC.md](../../docs/SPEC.md) sections 1a, 1b and 2). Each context has `domain/`, `application/`, `infra/`, `ports.ts` and `index.ts`; other contexts import only its `index.ts`.

## What goes here

- `shared/`: code with no context of its own, such as the page language.
- `api/`: the route kit, the fetch client and the files `pnpm wp:openapi:gen` writes to `generated/` (never edited by hand), WP-2 (#14).
- `design/`: design tokens, WP-60 (#75).
- `access/`: who is calling and what they may do, WP-1 (#13) and WP-4 (#16), then one folder per context with that context's first story.
