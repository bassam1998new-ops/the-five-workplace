import type { Comment } from "./comment-extract.ts";

/**
 * The usual wordings of a comment that defends a test or a check instead of fixing it (AGENTS.md,
 * "No AI-slop comments"). What a test covers, and why its setup is needed, is not a defence.
 */

const TEST = String.raw`\b(?:tests?|specs?|assertions?|expectations?|snapshots?|checks?|suite|lint|linter|ci|build|coverage)\b`;
const GREEN = String.raw`\b(?:pass|passes|passing|passed|green|happy|succeeds?)\b`;
const LOOSEN = String.raw`\b(?:relax|loosen|weaken|soften|lower|bypass)(?:s|es|ed|ing)?\b`;
const FAILURE = String.raw`\b(?:failures?|failing|fails?|errors?)\b`;

const EXCUSES: readonly RegExp[] = [
  new RegExp(String.raw`${TEST} (?:\w+ )?${GREEN} (?:because|since|as|anyway|either way|by design)\b`, "iu"),
  new RegExp(String.raw`\bso (?:that )?(?:\w+ ){0,3}?${TEST} (?:\w+ )?${GREEN}`, "iu"),
  new RegExp(
    String.raw`\b(?:make|makes|making|keep|keeps|keeping|get|gets|getting|let|lets) (?:\w+ ){0,3}?${TEST} (?:\w+ )?${GREEN}`,
    "iu",
  ),
  new RegExp(String.raw`\b(?:to|just) (?:satisfy|please|appease|silence|quiet) (?:\w+ ){0,3}?${TEST}`, "iu"),
  new RegExp(String.raw`${LOOSEN} (?:\w+ ){0,4}?${TEST}|${TEST} (?:\w+ ){0,3}?${LOOSEN}`, "iu"),
  new RegExp(String.raw`${LOOSEN} (?:so|because|since|until|for now)\b`, "iu"),
  /\bflak(?:y|es|iness)\b/iu,
  new RegExp(
    String.raw`${FAILURE} (?:\w+ )?(?:is|are) (?:\w+ )?(?:fine|ok|okay|harmless|unrelated|acceptable|known|pre-?existing)\b`,
    "iu",
  ),
  new RegExp(String.raw`\b(?:known|unrelated|pre-?existing|acceptable) (?:\w+ )?${FAILURE}`, "iu"),
  new RegExp(String.raw`\b(?:good|close) enough for (?:now|(?:\w+ )?${TEST})`, "iu"),
  new RegExp(
    String.raw`\b(?:updated|changed|adjusted|corrected|rewritten|edited) to match (?:the )?(?:new|current|actual)\b`,
    "iu",
  ),
  new RegExp(
    String.raw`\b(?:old|previous|former|expected) (?:value|number|result|expectation|assertion|snapshot) was (?:wrong|outdated|incorrect|stale)\b`,
    "iu",
  ),
];

export interface Paragraph {
  readonly line: number;
  readonly text: string;
}

const isLineComment = (raw: string): boolean => /^(?:\/\/|--)/u.test(raw);

function plainText(raw: string): string {
  return raw
    .replace(/^\/\*+!?|\*+\/$/gu, "")
    .split(/\r?\n/u)
    .map((line) => line.replace(/^\s*(?:\/\/[/!]?|--|\*)?\s?/u, "").trim())
    .join(" ")
    .trim();
}

/** Line comments under each other are one text, so an excuse that runs over two lines is read whole. */
export function paragraphs(comments: readonly Comment[]): Paragraph[] {
  const found: { line: number; last: number; text: string; lines: boolean }[] = [];
  for (const { line, raw } of comments) {
    const before = found.at(-1);
    const lines = isLineComment(raw);
    if (before?.lines === true && lines && line === before.last + 1) {
      before.text += ` ${plainText(raw)}`;
      before.last = line;
    } else {
      found.push({ line, last: line, text: plainText(raw), lines });
    }
  }
  return found.map(({ line, text }) => ({ line, text }));
}

export function defendsATest(text: string): boolean {
  return EXCUSES.some((excuse) => excuse.test(text));
}
