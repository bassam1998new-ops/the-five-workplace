# app/wp

Every Workplace page, under the real URL segment `/wp` ([SPEC.md](../../docs/SPEC.md) section 2). Pages read and change data through the typed client of the HTTP API (`lib/wp/api/client.ts`), the same API the phones use, and draw with `components/wp`. They never import infrastructure or a Supabase client (section 1b).

## What goes here

- `(shell)/`: the app shell, WP-60-b (#108), then one story per page.
- `(auth)/`: sign-in, sign-up and invites, WP-4 (#16) and WP-5 (#17).
