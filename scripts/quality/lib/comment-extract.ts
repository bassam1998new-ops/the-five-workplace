import ts from "typescript";

/** One comment as written, with the 1-based line it starts on. */
export interface Comment {
  readonly line: number;
  /** The comment exactly as written, markers included ("// x", "/* x *\/"). */
  readonly raw: string;
}

export type CommentLanguage = "typescript" | "rust" | "sql";

export function languageOf(path: string): CommentLanguage | null {
  if (/\.[cm]?[jt]sx?$/u.test(path)) return "typescript";
  if (path.endsWith(".rs")) return "rust";
  if (path.endsWith(".sql")) return "sql";
  return null;
}

function lineAt(text: string, offset: number): number {
  let line = 1;
  for (let index = 0; index < offset; index += 1) {
    if (text.charCodeAt(index) === 10) line += 1;
  }
  return line;
}

/** Uses the TypeScript parser, so comment markers inside strings, templates and regexes are never mistaken. */
function typescriptComments(path: string, text: string): Comment[] {
  const kind = path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, false, kind);
  const seen = new Map<number, Comment>();
  const collect = (ranges: readonly ts.CommentRange[] | undefined): void => {
    for (const range of ranges ?? []) {
      if (!seen.has(range.pos)) {
        seen.set(range.pos, { line: lineAt(text, range.pos), raw: text.slice(range.pos, range.end) });
      }
    }
  };
  const visit = (node: ts.Node): void => {
    collect(ts.getLeadingCommentRanges(text, node.getFullStart()));
    collect(ts.getTrailingCommentRanges(text, node.getEnd()));
    for (const child of node.getChildren(source)) visit(child);
  };
  visit(source);
  return [...seen.values()].sort((a, b) => a.line - b.line);
}

interface Lexer {
  readonly text: string;
  index: number;
  readonly comments: Comment[];
}

function readLineComment(lexer: Lexer): void {
  const start = lexer.index;
  const end = lexer.text.indexOf("\n", start);
  lexer.index = end === -1 ? lexer.text.length : end;
  lexer.comments.push({ line: lineAt(lexer.text, start), raw: lexer.text.slice(start, lexer.index) });
}

/** Rust and Postgres both nest block comments. */
function readBlockComment(lexer: Lexer): void {
  const start = lexer.index;
  let depth = 0;
  while (lexer.index < lexer.text.length) {
    const pair = lexer.text.slice(lexer.index, lexer.index + 2);
    if (pair === "/*") {
      depth += 1;
      lexer.index += 2;
    } else if (pair === "*/") {
      depth -= 1;
      lexer.index += 2;
      if (depth === 0) break;
    } else {
      lexer.index += 1;
    }
  }
  lexer.comments.push({ line: lineAt(lexer.text, start), raw: lexer.text.slice(start, lexer.index) });
}

function skipQuoted(lexer: Lexer, quote: string, backslashEscapes: boolean): void {
  lexer.index += 1;
  while (lexer.index < lexer.text.length) {
    const char = lexer.text[lexer.index];
    if (backslashEscapes && char === "\\") {
      lexer.index += 2;
    } else if (char === quote) {
      lexer.index += 1;
      if (quote === "'" && !backslashEscapes && lexer.text[lexer.index] === "'") lexer.index += 1;
      else return;
    } else {
      lexer.index += 1;
    }
  }
}

/** r"...", r#"..."#, br##"..."## */
function skipRustRawString(lexer: Lexer): boolean {
  const match = /^b?r(#*)"/u.exec(lexer.text.slice(lexer.index, lexer.index + 260));
  if (match === null) return false;
  const closing = `"${match[1] ?? ""}`;
  const end = lexer.text.indexOf(closing, lexer.index + match[0].length);
  lexer.index = end === -1 ? lexer.text.length : end + closing.length;
  return true;
}

/** A char literal ('a', '\n', '\u{1F600}') rather than a lifetime ('a). */
function skipRustCharOrLifetime(lexer: Lexer): void {
  const char = /^'(?:\\(?:u\{[0-9a-fA-F]{1,6}\}|x[0-9a-fA-F]{2}|.)|[^\\'\n])'/u.exec(
    lexer.text.slice(lexer.index, lexer.index + 12),
  );
  lexer.index += char === null ? 1 : char[0].length;
}

function rustStep(lexer: Lexer): void {
  const { text, index } = lexer;
  const pair = text.slice(index, index + 2);
  const char = text[index] ?? "";
  const previous = index === 0 ? " " : (text[index - 1] ?? " ");
  if (pair === "//") readLineComment(lexer);
  else if (pair === "/*") readBlockComment(lexer);
  else if (/[\w]/u.test(previous) || !skipRustRawString(lexer)) {
    if (char === '"') skipQuoted(lexer, '"', true);
    else if (char === "'") skipRustCharOrLifetime(lexer);
    else lexer.index += 1;
  }
}

function skipDollarQuote(lexer: Lexer): boolean {
  const match = /^\$([A-Za-z_]\w*)?\$/u.exec(lexer.text.slice(lexer.index, lexer.index + 64));
  if (match === null) return false;
  const end = lexer.text.indexOf(match[0], lexer.index + match[0].length);
  lexer.index = end === -1 ? lexer.text.length : end + match[0].length;
  return true;
}

function sqlStep(lexer: Lexer): void {
  const { text, index } = lexer;
  const pair = text.slice(index, index + 2);
  const char = text[index] ?? "";
  if (pair === "--") readLineComment(lexer);
  else if (pair === "/*") readBlockComment(lexer);
  else if (char === "'") skipQuoted(lexer, "'", /[eE]/u.test(text[index - 1] ?? ""));
  else if (char === '"') skipQuoted(lexer, '"', false);
  else if (char !== "$" || !skipDollarQuote(lexer)) lexer.index += 1;
}

function lex(text: string, step: (lexer: Lexer) => void): Comment[] {
  const lexer: Lexer = { text, index: 0, comments: [] };
  while (lexer.index < text.length) step(lexer);
  return lexer.comments;
}

/** Every comment in a file, in order. */
export function extractComments(path: string, text: string): Comment[] {
  switch (languageOf(path)) {
    case "typescript":
      return typescriptComments(path, text);
    case "rust":
      return lex(text, rustStep);
    case "sql":
      return lex(text, sqlStep);
    case null:
      return [];
  }
}
