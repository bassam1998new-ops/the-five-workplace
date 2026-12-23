# Self-test samples for the automatic checks

`pnpm checks:self-test` runs each check against these samples. Every sample in `bad/` must make its check fail on the rule it was written for, and every sample in `good/` must pass. If a check stops failing on its bad sample, the self-test fails, so a check can never go quiet without anyone seeing it.

These files are wrong on purpose. Normal runs of the checks skip this folder. The list of samples and the rule each one must trip is in `scripts/quality/self-test-cases.ts`.
