/**
 * Finds unfinished work left in code: marker comments, stub bodies that only throw,
 * focused or skipped tests and filler text.
 *
 * Each pattern is written with a one-letter character class (for example
 * [T]ODO) so that this file does not match its own patterns.
 */

interface StubRule {
  readonly id: string;
  readonly reason: string;
  readonly pattern: RegExp;
  readonly appliesTo: (path: string) => boolean;
}

export interface StubFinding {
  readonly path: string;
  readonly line: number;
  readonly rule: string;
  readonly reason: string;
  readonly text: string;
}

const CODE_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".rs",
  ".sql",
  ".sh",
  ".yml",
  ".yaml",
  ".toml",
  ".css",
];

export function isScannedFile(path: string): boolean {
  return CODE_EXTENSIONS.some((extension) => path.endsWith(extension));
}

const isTsTestFile = (path: string): boolean =>
  /\.(?:test|spec)\.[cm]?[jt]sx?$/u.test(path) || /(?:^|\/)tests\//u.test(path);
const isRust = (path: string): boolean => path.endsWith(".rs");
const any = (): boolean => true;

const STUB_RULES: readonly StubRule[] = [
  {
    id: "marker-comment",
    reason: "unfinished-work marker; finish the work or open an issue, never leave a marker",
    pattern: /\b(?:[T]ODO|[F]IXME|[X]XX|[H]ACK)\b/u,
    appliesTo: any,
  },
  {
    id: "unfinished-stub",
    reason:
      "a stub that throws or returns instead of doing the work ships fake code; build the real thing or stop and release the issue",
    pattern: /\bnot[\s_-]?[i]mplemented\b/iu,
    appliesTo: any,
  },
  {
    id: "rust-stub-macro",
    reason: "a Rust stub macro panics at run time; write the real code",
    pattern: /\b(?:[t]odo|[u]nimplemented)!/u,
    appliesTo: isRust,
  },
  {
    id: "rust-ignored-test",
    reason: "an ignored Rust test does not run; fix it or delete it",
    pattern: /#\[[i]gnore\b/u,
    appliesTo: isRust,
  },
  {
    id: "focused-or-skipped-test",
    reason: "a focused, skipped or to-do test hides the rest of the suite",
    pattern: /\b(?:it|test|describe|suite|bench)\s*\.\s*(?:[o]nly|[s]kip|[t]odo)\b/u,
    appliesTo: isTsTestFile,
  },
  {
    id: "x-or-f-test",
    reason: "xit, xtest, xdescribe, fit and fdescribe skip or focus tests",
    pattern: /(?<![\w.])(?:[x]it|[x]test|[x]describe|[f]it|[f]describe)\s*\(/u,
    appliesTo: isTsTestFile,
  },
  {
    id: "filler-text",
    reason: "filler text is not real content; use the words from the prototype",
    pattern: /\b[l]orem\s+ipsum\b/iu,
    appliesTo: any,
  },
];

/** Scans one file's text and returns every finding, one per rule per line. */
export function scanText(path: string, text: string): StubFinding[] {
  const rules = STUB_RULES.filter((rule) => rule.appliesTo(path));
  const findings: StubFinding[] = [];
  text.split(/\r?\n/u).forEach((lineText, index) => {
    for (const rule of rules) {
      if (rule.pattern.test(lineText)) {
        findings.push({
          path,
          line: index + 1,
          rule: rule.id,
          reason: rule.reason,
          text: lineText.trim().slice(0, 160),
        });
      }
    }
  });
  return findings;
}

export function formatFinding(finding: StubFinding): string {
  return `${finding.path}:${String(finding.line)} [${finding.rule}] ${finding.reason}: ${finding.text}`;
}
