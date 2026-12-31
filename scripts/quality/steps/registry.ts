import { comments } from "./comments.ts";
import type { StepDefinition } from "./context.ts";
import { deps } from "./deps.ts";
import { dupes } from "./dupes.ts";
import { format } from "./format.ts";
import { guard } from "./guard.ts";
import { knip } from "./knip.ts";
import { lint } from "./lint.ts";
import { rust } from "./rust.ts";
import { stubs } from "./stubs.ts";
import { test } from "./test.ts";
import { typecheck } from "./typecheck.ts";

/** Every check, in the order `pnpm check` runs them. The guard always runs last. */
export const STEPS: readonly StepDefinition[] = [
  { id: "lint", title: "Lint (ESLint, layer rules)", run: lint },
  { id: "format", title: "Format (Prettier)", run: format },
  { id: "typecheck", title: "Types (tsc)", run: typecheck },
  { id: "test", title: "Unit tests and coverage (Vitest)", run: test },
  { id: "knip", title: "Unused code and dependencies (Knip)", run: knip },
  { id: "dupes", title: "Copied code (jscpd)", run: dupes },
  { id: "stubs", title: "Unfinished work (stubs)", run: stubs },
  { id: "comments", title: "Comments that do not say why", run: comments },
  { id: "deps", title: "Dependencies (registry, pins, reasons)", run: deps },
  { id: "rust", title: "Rust (fmt, clippy, test, machete, deny)", run: rust },
];

export const GUARD: StepDefinition = { id: "guard", title: "Guard (no empty passes)", run: guard };

/** The self-test is its own CI job; the guard also expects its result there. */
export const SELF_TEST_ID = "checks-self-test";

export function stepById(id: string): StepDefinition | undefined {
  return [...STEPS, GUARD].find((step) => step.id === id);
}
