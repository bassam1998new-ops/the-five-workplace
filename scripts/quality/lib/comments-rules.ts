import { extractComments, languageOf, type Comment } from "./comment-extract.ts";
import { defendsATest, paragraphs } from "./test-excuse.ts";

/**
 * A comment says why, and only when the code cannot show it (AGENTS.md, "No AI-slop comments").
 * These rules find the comments that never say why: commented-out code, step narration,
 * change history, talking to the reader, and banners. A comment that defends a test is found in every
 * kind of comment, doc comments and lint reasons included.
 */

export interface CommentFinding {
  readonly path: string;
  readonly line: number;
  readonly rule: string;
  readonly text: string;
}

interface CommentRule {
  readonly id: string;
  readonly reason: string;
  readonly test: (text: string) => boolean;
}

const CODE_KEYWORD =
  /^(?:const|let|var|function|class|interface|type|enum|import|export|return|await|throw|if|else|for|while|switch|case|try|catch|fn|pub|use|impl|struct|mod|match|loop|unsafe|async|select|insert|update|delete|create|alter|drop|grant|revoke)\b/u;
const CODE_CHARACTERS = /[;{}()=<>[\]]/u;

function looksLikeCode(text: string): boolean {
  if (/^[{}()[\];,]+$/u.test(text)) return true;
  if (CODE_KEYWORD.test(text) && CODE_CHARACTERS.test(text)) return true;
  if (/[;{]\s*$/u.test(text) && CODE_CHARACTERS.test(text.slice(0, -1))) return true;
  if (/^[\w.$[\]]+\s*(?:[+\-*/]?=)\s*[^=\s].*;$/u.test(text)) return true;
  if (/^(?:await\s+)?[\w.$]+(?:::\w+)*!?\(.*\)\s*[;?]?$/u.test(text)) return true;
  return /^\.\w+\(.*\)\s*;?$/u.test(text);
}

const RULES: readonly CommentRule[] = [
  {
    id: "commented-out-code",
    reason: "commented-out code; delete it (git keeps the history)",
    test: looksLikeCode,
  },
  {
    id: "step-narration",
    reason: "narrates steps the code already shows; delete it or say why",
    test: (text) => /^(?:step\s*\d+\b|now\b|first,|then\b|next,|finally\b)/iu.test(text),
  },
  {
    id: "change-history",
    reason: "tells change history; that belongs in the commit message",
    test: (text) =>
      /^(?:changed|updated|added|removed|fixed|refactored|renamed|replaced|previously)\b/iu.test(text) ||
      /^(?:new|old)\s*(?:[:-]|$)/iu.test(text),
  },
  {
    id: "reader-talk",
    reason: "talks to the reader; state the reason plainly or delete it",
    test: (text) =>
      /^(?:note:|nb:|as you can see|let's|let us|we\s|here we|here's|you can|you'll|don't forget|remember to|keep in mind|please\b)/iu.test(
        text,
      ),
  },
];

const BANNER = /^(?:\/\/|--|#)?\s*[=\-*#~_/]{4,}|[=\-*#~_]{8,}/u;
const BLOCK_BANNER = /^\/\*{3,}/u;

/** Comments that are required or that document an API: never judged by the rules above. */
const ALLOWED = [
  /^\/\/\/|^\/\/!|^\/\*\*(?!\*)|^\/\*!/u,
  /^\/\/\s*SAFETY:/u,
  /^\/\/\s*@ts-expect-error\s+\S/u,
  /^(?:\/\/|\/\*)\s*eslint-disable(?:-next-line|-line)?\s+[\w@/-]+(?:\s*,\s*[\w@/-]+)*\s+--\s+\S/u,
  /SPDX-License-Identifier:|^\s*(?:\/\/|--|\/\*)\s*Copyright\b/u,
  /^--\s*requires-core-contract:\s*\d+\s*$/u,
];

function commentLines(raw: string): string[] {
  const body = raw.startsWith("/*")
    ? raw.slice(2, raw.endsWith("*/") ? -2 : undefined)
    : raw.replace(/^(?:\/\/|--)/u, "");
  return body.split(/\r?\n/u).map((line) => line.replace(/^\s*\*?\s?/u, "").trim());
}

function judge(path: string, comment: Comment): CommentFinding[] {
  const first = comment.raw.trimStart();
  if (BLOCK_BANNER.test(first) || BANNER.test(first.split("\n")[0] ?? "")) {
    return [{ path, line: comment.line, rule: "banner", text: first.slice(0, 120) }];
  }
  if (ALLOWED.some((pattern) => pattern.test(first))) return [];
  const findings: CommentFinding[] = [];
  commentLines(comment.raw).forEach((text, offset) => {
    if (text.length === 0) return;
    const rule = BANNER.test(text) ? { id: "banner" } : RULES.find((candidate) => candidate.test(text));
    if (rule !== undefined) {
      findings.push({ path, line: comment.line + offset, rule: rule.id, text: text.slice(0, 120) });
    }
  });
  return findings;
}

/** Every slop comment in one file. Files in other languages give no findings. */
export function scanComments(path: string, text: string): CommentFinding[] {
  if (languageOf(path) === null) return [];
  const comments = extractComments(path, text);
  const excuses = paragraphs(comments)
    .filter((paragraph) => defendsATest(paragraph.text))
    .map(({ line, text: excuse }) => ({ path, line, rule: "test-excuse", text: excuse.slice(0, 120) }));
  return [...comments.flatMap((comment) => judge(path, comment)), ...excuses];
}

const REASONS = new Map<string, string>([
  ...RULES.map((rule): [string, string] => [rule.id, rule.reason]),
  ["banner", "banner or divider line; delete it"],
  ["test-excuse", "defends a test instead of fixing it; fix the code or the test and delete this"],
]);

export function formatCommentFinding(finding: CommentFinding): string {
  const reason = REASONS.get(finding.rule) ?? finding.rule;
  return `${finding.path}:${String(finding.line)} [${finding.rule}] ${reason}: ${finding.text}`;
}
