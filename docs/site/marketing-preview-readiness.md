# Marketing source preview: E12

This review branch starts at main a27a0f6660131051ba362dec5b5520baeea63e66. The independent frame commit 7b1d2d7edbf469003c21c28c48f6ca0006f5001c is followed by an exact local replay of the four commits in open PR #284 (head 6fa2fe872137e45c9815e28f2f34cc46ab9abed1). PR #284 is still explicitly held for owner review; the replay is not a merge or approval.

## Source delivered for the preview

The home and seven product pages use the actual frozen page sections, shared header/footer/film/rise/next-page/company-name/last-call components, local font files and exact approved media. The runtime does not read, serve or inject prototype HTML or its script. The illustrative animations use bounded client state, visibility and motion preferences, with the initial example present in server-rendered words. These are examples, not records or actual actions.

Every route is private-review source, not a verified live launch. Each preview page has its own prototype title and description, share image and explicit noindex. The actual canonical marketing origin is an owner decision. No submission, external API call, billing change, or provider integration was added.

## Real dependencies before release

- #246: PR #284 owner review, exact desktop/phone comparison and actual focused tests.
- #247: the canonical plans reader (#18) must supply the Home pricing cards and Office call-limit/recording availability claims. The preview omits those plan-specific sections/lines rather than hardcode prices, limits or plan names. The owner's replacement Office film is also pending. All other existing sections are built from the frozen markup.
- #248: actual Plans settings (#18) and approved final legal text. Prices, Compare, Teams, Security, About, Help, Contact, Privacy and Terms are not implemented in this preview.
- #249: actual onboarding (#76) and invite/terms (#17) flows; the company-name and Start links preserve the real intended /start destination but do not pretend signup works yet. Apps are not in stores; badges are display only. Contact must have the approved recipient and actual safe send/rate-limit implementation.
- #250: actual canonical domain, production sitemap/robots/llms and structured Offer facts, private-route noindex and analytics/AI-bot evidence. Do not publish or index this isolated preview.
- #251: local fonts, fixed dimensions, approved desktop/phone film cuts, visibility, reduced motion/data checks are in source. Actual browser performance and accessibility measurements have not been run.
- #252: owner-selected address, HTTPS, DNS/email/contact checks, search console and actual go-live approval.

The frozen English design is preserved; Arabic text is not invented. The actual RTL comparison, accessibility audit, complete desktop/phone side-by-side and end-to-end signup/contact prerequisites remain open. No issue is closed or release claimed from source-only changes.
