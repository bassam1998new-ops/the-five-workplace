import type { TextStyle, Token } from "./model.ts";

type Tree = Map<string, unknown>;

function valueOf(token: Token): unknown {
  if (token.type !== "typography") return token.value;
  const style = token.value as TextStyle;
  return token.textTransform === undefined ? style : { ...style, textTransform: token.textTransform };
}

const plain = (tree: Tree): object =>
  Object.fromEntries(
    [...tree].map(([key, value]) => [key, value instanceof Map ? plain(value as Tree) : value]),
  );

export function typescript(tokens: readonly Token[], header: string): string {
  const root: Tree = new Map();
  for (const token of tokens) {
    let node = root;
    for (const part of token.path.slice(0, -1)) {
      const next = (node.get(part) as Tree | undefined) ?? new Map<string, unknown>();
      node.set(part, next);
      node = next;
    }
    node.set(token.path.at(-1) ?? "", valueOf(token));
  }
  return `// ${header}\nexport const wpTokens = ${JSON.stringify(plain(root), null, 2)} as const;\n`;
}
