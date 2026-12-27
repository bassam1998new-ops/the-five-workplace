import type { SourceLine } from "./front-matter";
import type { SourceIssue } from "./issues";

export const BLOCK_NAMES = [
  "system",
  "rules",
  "company",
  "person",
  "context",
  "summary",
  "history",
  "request",
] as const;

export type BlockName = (typeof BLOCK_NAMES)[number];

export interface PromptBlock {
  readonly name: BlockName;
  readonly text: string;
  readonly line: number;
  readonly textLine: number;
}

interface MutableBlock {
  readonly name: BlockName;
  readonly headerLine: number;
  readonly lines: SourceLine[];
}

interface BlockDraft {
  readonly name: BlockName;
  readonly headerLine: number;
  readonly lines: readonly SourceLine[];
}

function isBlockName(value: string): value is BlockName {
  return BLOCK_NAMES.some((name) => name === value);
}

function blockHeading(text: string): string | undefined {
  if (!text.startsWith("#") || text.startsWith("##")) return undefined;
  return text.slice(1).trim();
}

interface BlockScan {
  readonly seen: Set<BlockName>;
  lastOrder: number;
}

function openBlock(
  heading: string,
  line: number,
  scan: BlockScan,
  issues: SourceIssue[],
): MutableBlock | undefined {
  if (heading === "") {
    issues.push({ line, code: "block-unknown", message: "A block heading needs a name after #." });
    return undefined;
  }
  if (!isBlockName(heading)) {
    issues.push({
      line,
      code: "block-unknown",
      message: `Unknown block "# ${heading}"; use ${BLOCK_NAMES.join(", ")}.`,
    });
    return undefined;
  }
  if (scan.seen.has(heading)) {
    issues.push({ line, code: "block-duplicate", message: `Block "${heading}" appears twice.` });
    return undefined;
  }
  scan.seen.add(heading);
  const order = BLOCK_NAMES.indexOf(heading);
  if (order < scan.lastOrder) {
    issues.push({
      line,
      code: "block-order",
      message: `Blocks must be in the order ${BLOCK_NAMES.join(", ")}.`,
    });
  }
  scan.lastOrder = Math.max(scan.lastOrder, order);
  return { name: heading, headerLine: line, lines: [] };
}

export function readBlocks(lines: readonly SourceLine[], issues: SourceIssue[]): PromptBlock[] {
  const drafts: MutableBlock[] = [];
  const scan: BlockScan = { seen: new Set<BlockName>(), lastOrder: -1 };
  let current: MutableBlock | null = null;
  let ignored = false;
  for (const sourceLine of lines) {
    const heading = blockHeading(sourceLine.text);
    if (heading !== undefined) {
      current = openBlock(heading, sourceLine.line, scan, issues) ?? null;
      ignored = current === null;
      if (current !== null) drafts.push(current);
      continue;
    }
    if (current === null) {
      if (!ignored && sourceLine.text.trim() !== "") {
        issues.push({
          line: sourceLine.line,
          code: "block-before",
          message: "Text must be inside a # block.",
        });
      }
      continue;
    }
    current.lines.push(sourceLine);
  }
  return drafts.map(toBlock);
}

function toBlock(draft: BlockDraft): PromptBlock {
  const first = draft.lines.findIndex((line) => line.text.trim() !== "");
  if (first === -1)
    return { name: draft.name, text: "", line: draft.headerLine, textLine: draft.headerLine + 1 };
  const last = draft.lines.findLastIndex((line) => line.text.trim() !== "");
  const kept = draft.lines.slice(first, last + 1);
  const firstLine = draft.lines[first];
  return {
    name: draft.name,
    text: kept.map((line) => line.text).join("\n"),
    line: draft.headerLine,
    textLine: firstLine === undefined ? draft.headerLine + 1 : firstLine.line,
  };
}

export function buildCacheLayout(
  layoutValues: readonly string[] | undefined,
  line: number,
  blocks: readonly PromptBlock[],
  issues: SourceIssue[],
): BlockName[] {
  if (layoutValues === undefined) return [];
  const layout: BlockName[] = [];
  const seen = new Set<BlockName>();
  let lastOrder = -1;
  for (const raw of layoutValues) {
    if (!isBlockName(raw)) {
      issues.push({
        line,
        code: "cache-layout-unknown",
        message: `cache_layout names an unknown block "${raw}".`,
      });
      continue;
    }
    if (seen.has(raw)) {
      issues.push({ line, code: "cache-layout-duplicate", message: `cache_layout lists "${raw}" twice.` });
      continue;
    }
    seen.add(raw);
    const order = BLOCK_NAMES.indexOf(raw);
    if (order < lastOrder) {
      issues.push({
        line,
        code: "cache-layout-order",
        message: `cache_layout must keep the block order ${BLOCK_NAMES.join(", ")}.`,
      });
    }
    lastOrder = Math.max(lastOrder, order);
    layout.push(raw);
  }
  const blockNames = new Set<BlockName>(blocks.map((block) => block.name));
  for (const name of layout) {
    if (!blockNames.has(name)) {
      issues.push({
        line,
        code: "cache-layout-missing",
        message: `cache_layout lists "${name}" but the file has no # ${name} block.`,
      });
    }
  }
  for (const block of blocks) {
    if (!seen.has(block.name)) {
      issues.push({
        line: block.line,
        code: "block-unlisted",
        message: `Block "${block.name}" is not in cache_layout.`,
      });
    }
  }
  return layout;
}
