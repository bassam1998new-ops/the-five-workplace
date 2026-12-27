import type { SourceIssue } from "./issues";

type FrontMatterScalar = string | number | boolean;
export type FrontMatterValue = FrontMatterScalar | readonly FrontMatterScalar[];

export interface SourceLine {
  readonly line: number;
  readonly text: string;
}

export interface FrontMatterField {
  readonly key: string;
  readonly value: FrontMatterValue;
  readonly line: number;
}

export interface FrontMatterResult {
  readonly ok: boolean;
  readonly delimited: boolean;
  readonly issues: readonly SourceIssue[];
  readonly fields: readonly FrontMatterField[];
  readonly values: Readonly<Record<string, FrontMatterValue>>;
  readonly bodyLines: readonly SourceLine[];
  readonly bodyStartLine: number;
}

const ALLOWED_KEYS = new Set([
  "action",
  "version",
  "model_class",
  "output_schema",
  "max_output_tokens",
  "temperature",
  "cache_layout",
  "cache_ttl",
  "notes",
]);

const KEY_NAME = /^[a-z][a-z0-9_]*$/u;
const INTEGER = /^-?\d+$/u;
const DECIMAL = /^-?(?:\d+\.\d*|\.\d+)$/u;

interface QuoteStep {
  readonly quote: string | null;
  readonly escaped: boolean;
  readonly consumed: number;
}

function advanceQuote(quote: string | null, escaped: boolean, char: string, next: string): QuoteStep {
  if (quote === null) {
    return { quote: char === '"' || char === "'" ? char : null, escaped: false, consumed: 1 };
  }
  if (quote === '"') {
    if (escaped) return { quote, escaped: false, consumed: 1 };
    if (char === "\\") return { quote, escaped: true, consumed: 1 };
    return { quote: char === '"' ? null : quote, escaped: false, consumed: 1 };
  }
  if (char === "'" && next === "'") return { quote, escaped: false, consumed: 2 };
  return { quote: char === "'" ? null : quote, escaped: false, consumed: 1 };
}

function stripComment(raw: string): string {
  const start = raw.search(/\S/u);
  const opener = start === -1 ? "" : raw.charAt(start);
  const quoteStart = opener === '"' || opener === "'" ? start : -1;
  let quote: string | null = null;
  let escaped = false;
  for (let index = 0; index < raw.length;) {
    const char = raw.charAt(index);
    if (quote === null && char === "#" && (index === 0 || /\s/u.test(raw.charAt(index - 1)))) {
      return raw.slice(0, index);
    }
    if (quote !== null || index === quoteStart) {
      const step = advanceQuote(quote, escaped, char, raw.charAt(index + 1));
      quote = step.quote;
      escaped = step.escaped;
      index += step.consumed;
      continue;
    }
    index += 1;
  }
  return raw;
}

function closingBracketIndex(raw: string): number {
  let quote: string | null = null;
  let escaped = false;
  for (let index = 1; index < raw.length;) {
    const char = raw.charAt(index);
    const step = advanceQuote(quote, escaped, char, raw.charAt(index + 1));
    if (quote === null && char === "]") return index;
    quote = step.quote;
    escaped = step.escaped;
    index += step.consumed;
  }
  return -1;
}

function splitListItems(inner: string): string[] {
  const items: string[] = [];
  let current = "";
  let quote: string | null = null;
  let escaped = false;
  for (let index = 0; index < inner.length;) {
    const char = inner.charAt(index);
    if (quote === null && char === ",") {
      items.push(current);
      current = "";
      index += 1;
      continue;
    }
    const step = advanceQuote(quote, escaped, char, inner.charAt(index + 1));
    quote = step.quote;
    escaped = step.escaped;
    current += inner.slice(index, index + step.consumed);
    index += step.consumed;
  }
  items.push(current);
  return items;
}

const ESCAPES: Record<string, string> = { '"': '"', "\\": "\\", n: "\n", t: "\t", r: "\r" };

function parseQuoted(raw: string, line: number, issues: SourceIssue[]): string | undefined {
  const quote = raw.charAt(0);
  let value = "";
  for (let index = 1; index < raw.length;) {
    const char = raw.charAt(index);
    if (char === quote) {
      if (quote === "'" && raw.charAt(index + 1) === "'") {
        value += "'";
        index += 2;
        continue;
      }
      if (raw.slice(index + 1).trim() !== "") {
        issues.push({ line, code: "front-matter-value", message: "Unexpected text after a quoted value." });
        return undefined;
      }
      return value;
    }
    if (quote === '"' && char === "\\") {
      const next = raw.charAt(index + 1);
      const decoded = ESCAPES[next];
      if (decoded === undefined) {
        issues.push({
          line,
          code: "front-matter-value",
          message: "Unknown escape sequence in a quoted value.",
        });
        return undefined;
      }
      value += decoded;
      index += 2;
      continue;
    }
    value += char;
    index += 1;
  }
  issues.push({ line, code: "front-matter-value", message: "A quoted value must close with its quote." });
  return undefined;
}

function parseScalar(raw: string, line: number, issues: SourceIssue[]): FrontMatterScalar | undefined {
  if (raw.startsWith('"') || raw.startsWith("'")) return parseQuoted(raw, line, issues);
  if (raw.startsWith("[")) {
    issues.push({ line, code: "front-matter-value", message: "A list cannot hold another list." });
    return undefined;
  }
  if (raw === "true") return true;
  if (raw === "false") return false;
  if (INTEGER.test(raw) || DECIMAL.test(raw)) return Number(raw);
  return raw;
}

function parseList(raw: string, line: number, issues: SourceIssue[]): FrontMatterValue | undefined {
  const close = closingBracketIndex(raw);
  if (close === -1) {
    issues.push({ line, code: "front-matter-value", message: "A list must end with ]." });
    return undefined;
  }
  if (raw.slice(close + 1).trim() !== "") {
    issues.push({ line, code: "front-matter-value", message: "Unexpected text after a list." });
    return undefined;
  }
  const inner = raw.slice(1, close).trim();
  if (inner === "") return [];
  const before = issues.length;
  const values: FrontMatterScalar[] = [];
  for (const rawItem of splitListItems(inner)) {
    const item = rawItem.trim();
    if (item === "") {
      issues.push({ line, code: "front-matter-value", message: "A list item is empty." });
      continue;
    }
    const value = parseScalar(item, line, issues);
    if (value !== undefined) values.push(value);
  }
  return issues.length === before ? values : undefined;
}

function parseValue(raw: string, line: number, issues: SourceIssue[]): FrontMatterValue | undefined {
  if (raw.startsWith("[")) return parseList(raw, line, issues);
  return parseScalar(raw, line, issues);
}

function sourceLines(source: string): SourceLine[] {
  const clean = source.startsWith("\uFEFF") ? source.slice(1) : source;
  return clean.split(/\r?\n/u).map((text, index) => ({ line: index + 1, text }));
}

function parseField(
  text: string,
  line: number,
  issues: SourceIssue[],
  seen: ReadonlyMap<string, number>,
): FrontMatterField | undefined {
  if (/^\s/u.test(text)) {
    issues.push({
      line,
      code: "front-matter-indent",
      message: "Front matter is flat; a line must not be indented.",
    });
    return undefined;
  }
  const colon = text.indexOf(":");
  if (colon === -1) {
    issues.push({ line, code: "front-matter-syntax", message: "A front matter line is `key: value`." });
    return undefined;
  }
  const key = text.slice(0, colon).trim();
  if (!KEY_NAME.test(key)) {
    issues.push({ line, code: "front-matter-key", message: `"${key}" is not a front matter key.` });
    return undefined;
  }
  if (!ALLOWED_KEYS.has(key)) {
    issues.push({ line, code: "front-matter-unknown-key", message: `Unknown front matter key "${key}".` });
    return undefined;
  }
  const firstLine = seen.get(key);
  if (firstLine !== undefined) {
    issues.push({
      line,
      code: "front-matter-duplicate",
      message: `Front matter key "${key}" is set twice (first on line ${String(firstLine)}).`,
    });
    return undefined;
  }
  const raw = stripComment(text.slice(colon + 1)).trim();
  if (raw === "") {
    issues.push({ line, code: "front-matter-value", message: `Key "${key}" needs a value.` });
    return undefined;
  }
  const value = parseValue(raw, line, issues);
  return value === undefined ? undefined : { key, value, line };
}

export function parseFrontMatter(source: string): FrontMatterResult {
  const lines = sourceLines(source);
  const issues: SourceIssue[] = [];
  if (lines[0]?.text.trim() !== "---") {
    issues.push({
      line: 1,
      code: "front-matter-delimiter",
      message: "A prompt file starts with front matter after ---.",
    });
    return { ok: false, delimited: false, issues, fields: [], values: {}, bodyLines: [], bodyStartLine: 1 };
  }
  const close = lines.findIndex((line, index) => index > 0 && line.text.trim() === "---");
  if (close === -1) {
    issues.push({
      line: 1,
      code: "front-matter-delimiter",
      message: "Front matter must end with a line ---.",
    });
    return { ok: false, delimited: false, issues, fields: [], values: {}, bodyLines: [], bodyStartLine: 1 };
  }
  const fields: FrontMatterField[] = [];
  const values: Record<string, FrontMatterValue> = {};
  const seen = new Map<string, number>();
  for (const line of lines.slice(1, close)) {
    const trimmed = line.text.trim();
    if (trimmed === "" || trimmed.startsWith("#")) continue;
    const field = parseField(line.text, line.line, issues, seen);
    if (field === undefined) continue;
    seen.set(field.key, field.line);
    fields.push(field);
    values[field.key] = field.value;
  }
  return {
    ok: issues.length === 0,
    delimited: true,
    issues,
    fields,
    values,
    bodyLines: lines.slice(close + 1),
    bodyStartLine: close + 2,
  };
}
