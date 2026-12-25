/** Just enough of Postgres's lexer to tell code from comments and quoted text. */

export interface Token {
  readonly kind: "word" | "name" | "string" | "dollar" | "symbol";
  readonly text: string;
}

const LEXEME =
  /(?<skip>\s+|--[^\n\r]*)|(?<comment>\/\*)|[eE]'(?<escaped>(?:\\[\s\S]|''|[^'\\])*)'|'(?<string>(?:''|[^'])*)'|"(?<name>(?:""|[^"])*)"|\$(?<tag>(?:[A-Za-z_]\w*)?)\$(?<dollar>[\s\S]*?)\$\k<tag>\$|(?<word>[\p{L}_][\p{L}\p{N}_$]*)|(?<symbol>\$\d+|\d+|[\s\S])/uy;

function token(groups: Readonly<Record<string, string | undefined>>): Token | null {
  const { word, name, string, escaped, dollar, symbol } = groups;
  if (word !== undefined) return { kind: "word", text: word.toLowerCase() };
  if (name !== undefined) return { kind: "name", text: name.replaceAll('""', '"') };
  if (string !== undefined || escaped !== undefined) return { kind: "string", text: string ?? escaped ?? "" };
  if (dollar !== undefined) return { kind: "dollar", text: dollar };
  return symbol === undefined ? null : { kind: "symbol", text: symbol };
}

/** Where the comment that opens before `from` ends. Postgres nests them, and quotes mean nothing inside. */
function afterComment(sql: string, from: number): number {
  const marks = /\/\*|\*\//gu;
  marks.lastIndex = from;
  let depth = 1;
  for (let mark = marks.exec(sql); mark !== null; mark = marks.exec(sql)) {
    depth += mark[0] === "/*" ? 1 : -1;
    if (depth === 0) return marks.lastIndex;
  }
  throw new Error("A comment is never closed");
}

/** Throws on anything left open: what a scanner cannot read is not run. */
export function tokens(sql: string): Token[] {
  const found: Token[] = [];
  const lexeme = new RegExp(LEXEME);
  for (let match = lexeme.exec(sql); match !== null; match = lexeme.exec(sql)) {
    const groups = match.groups ?? {};
    if (groups["comment"] !== undefined) lexeme.lastIndex = afterComment(sql, lexeme.lastIndex);
    const next = token(groups);
    if (next === null) continue;
    if (next.kind === "symbol" && `'"\\$`.includes(next.text))
      throw new Error(`Unreadable SQL at ${next.text}`);
    if (next.text === "&" && found.at(-1)?.text === "u") throw new Error("Unicode escapes are not allowed");
    found.push(next);
  }
  return found;
}

export const symbol = (token: Token | undefined, text: string): boolean =>
  token?.kind === "symbol" && token.text === text;

/** Split at the semicolons that are outside every bracket. */
export function statements(all: readonly Token[]): Token[][] {
  const split: Token[][] = [[]];
  let depth = 0;
  for (const next of all) {
    if (symbol(next, "(")) depth += 1;
    if (symbol(next, ")")) depth -= 1;
    if (depth < 0) break;
    if (symbol(next, ";") && depth === 0) split.push([]);
    else split.at(-1)?.push(next);
  }
  if (depth !== 0) throw new Error("The brackets do not match");
  return split.filter((statement) => statement.length > 0);
}
