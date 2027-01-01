import type { RustTool } from "./steps/context.ts";

/**
 * One case per rule the owner asked for: each bad sample must fail its check, and the problem
 * lines must mention the rule, so a check that fails for some other reason does not count.
 * Each good sample must pass its check.
 */
export interface SelfTestCase {
  /** Path under tooling/quality-fixtures/: a file, or a folder for knip, dupes, test and Rust. */
  readonly sample: string;
  readonly check: "lint" | "knip" | "dupes" | "stubs" | "comments" | "deps" | "test" | "rust";
  readonly expect: "fail" | "pass";
  /** Text one problem line must contain when the sample fails. */
  readonly mention?: string;
  readonly rustTools?: readonly RustTool[];
}

const bad = (
  sample: string,
  check: SelfTestCase["check"],
  mention: string,
  rustTools?: readonly RustTool[],
): SelfTestCase => ({
  sample: `bad/${sample}`,
  check,
  expect: "fail",
  mention,
  ...(rustTools === undefined ? {} : { rustTools }),
});

const good = (
  sample: string,
  check: SelfTestCase["check"],
  rustTools?: readonly RustTool[],
): SelfTestCase => ({
  sample: `good/${sample}`,
  check,
  expect: "pass",
  ...(rustTools === undefined ? {} : { rustTools }),
});

export const CASES: readonly SelfTestCase[] = [
  bad("any.ts", "lint", "@typescript-eslint/no-explicit-any"),
  bad("ts-ignore.ts", "lint", "@typescript-eslint/ban-ts-comment"),
  bad("eslint-disable-no-reason.ts", "lint", "eslint-comments/require-description"),
  bad("empty-catch.ts", "lint", "swallows the error"),
  bad("long-file.ts", "lint", "[max-lines]"),
  bad("long-function.ts", "lint", "[max-lines-per-function]"),
  bad("focused.test.ts", "lint", "vitest/no-focused-tests"),
  bad("skipped.test.ts", "lint", "vitest/no-disabled-tests"),
  bad("no-expect.test.ts", "lint", "vitest/expect-expect"),
  bad("console.ts", "lint", "[no-console]"),
  bad("floating-promise.ts", "lint", "@typescript-eslint/no-floating-promises"),
  bad("old-workplace-import.ts", "lint", "[no-restricted-imports]"),
  bad("business-number.ts", "lint", "A business number is typed in code"),
  bad("plan-name.ts", "lint", "A plan name is typed in code"),
  bad("boundaries/lib/wp/chat/domain/message.ts", "lint", "Layer rule (SPEC.md section 1b): wp-domain"),
  bad(
    "boundaries/components/wp/chat/imports-infra.ts",
    "lint",
    "wp-presentation may not import ../../../lib/wp/chat/infra/message-repo.ts",
  ),
  bad(
    "boundaries/components/wp/chat/imports-supabase.ts",
    "lint",
    "wp-presentation may not import @supabase/supabase-js",
  ),
  good("boundaries/components/wp/chat/uses-api-client.ts", "lint"),
  good("boundaries/app/(site)/page.ts", "lint"),
  good("boundaries/app/not-found.tsx", "lint"),
  bad(
    "boundaries/app/(site)/imports-infra.ts",
    "lint",
    "site-presentation may not import ../../lib/wp/chat/infra/message-repo.ts",
  ),
  bad(
    "boundaries/components/site/imports-supabase.ts",
    "lint",
    "site-presentation may not import @supabase/supabase-js",
  ),
  bad("core-import.ts", "lint", "[no-restricted-imports]"),
  bad("conditional-hook.tsx", "lint", "[react-hooks/rules-of-hooks]"),
  bad("plain-img.tsx", "lint", "[@next/next/no-img-element]"),
  bad("physical-direction.tsx", "lint", "[wp/logical-css]"),
  bad("physical-direction.css", "lint", "[css/prefer-logical-properties]"),
  bad("todo-stub.ts", "stubs", "[marker-comment]"),
  bad("todo-stub.ts", "stubs", "[unfinished-stub]"),
  bad("rust-todo/src/lib.rs", "stubs", "[rust-stub-macro]"),
  bad("knip-unused-export", "knip", "exports: forgottenHelper"),
  bad("knip-unused-dependency", "knip", "dependencies: smol-toml"),
  bad("dupes", "dupes", "copies"),
  bad("deps-fake-package/package.json", "deps", "no such package in the official registry"),
  bad("commented-out-code.ts", "comments", "[commented-out-code]"),
  bad("commented_out_code.rs", "comments", "[commented-out-code]"),
  bad("step-narration.ts", "comments", "[step-narration]"),
  bad("change-history.ts", "comments", "[change-history]"),
  bad("banner.ts", "comments", "[banner]"),
  bad("reader-talk.ts", "comments", "[reader-talk]"),
  bad("test-excuse.ts", "comments", "[test-excuse]"),
  bad("test-failing", "test", "adds two numbers"),
  bad("coverage-domain", "test", 'does not meet "lib/wp/*/domain/**" threshold'),
  bad("coverage-application", "test", 'does not meet "lib/wp/*/application/**" threshold'),
  bad("coverage-overall", "test", "does not meet global threshold"),
  bad("rust-unwrap", "rust", "clippy::unwrap_used", ["clippy"]),
  bad("rust-todo", "rust", "clippy::todo", ["clippy"]),
  bad("rust-unused-dep", "rust", "itoa", ["machete"]),
  bad("rust-unformatted", "rust", "Diff in", ["fmt"]),
  good("logical-direction.tsx", "lint"),
  good("logical-direction.css", "lint"),
  good("allowed-comments.ts", "lint"),
  good("allowed-comments.ts", "comments"),
  good("allowed-comments.ts", "stubs"),
  good("allowed_comments.rs", "comments"),
  good("requires-core-contract.sql", "comments"),
  good("requires-core-contract.sql", "stubs"),
  good("covered", "test"),
  good("rust-crate", "rust", ["fmt", "clippy", "test"]),
];
