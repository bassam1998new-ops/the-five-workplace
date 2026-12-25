/** Which objects a statement changes, by schema and name. */
import { symbol, type Token } from "./sql.ts";

interface Name {
  /** "" when the SQL does not write it. */
  readonly schema: string;
  readonly object: string;
}

export const DDL = ["create", "alter", "drop", "grant", "revoke"];
const MODIFIERS = [
  "or",
  "replace",
  "unique",
  "unlogged",
  "materialized",
  "constraint",
  "concurrently",
  "if",
  "not",
  "exists",
  "only",
];
/** What may follow "update" or "truncate" when the word is a clause or an event, not a write. */
const CLAUSES = ["on", "or", "of", "set", "skip", "nowait", "loop", "limit", "offset", "using", "to", "with"];
const RELATIONS = ["table", "view", "function", "procedure", "type", "domain", "sequence"];

/** A word of the language; a quoted name never counts as one. */
export function word(s: readonly Token[], i: number): string {
  const token = s[i];
  return token?.kind === "word" ? token.text : "";
}

export const named = (s: readonly Token[], i: number): boolean =>
  s[i]?.kind === "word" || s[i]?.kind === "name";

export function skip(s: readonly Token[], i: number): number {
  return MODIFIERS.includes(word(s, i)) ? skip(s, i + 1) : i;
}

function afterGroup(s: readonly Token[], i: number): number {
  let depth = 0;
  for (let at = i; at < s.length; at += 1) {
    if (symbol(s[at], "(")) depth += 1;
    if (symbol(s[at], ")")) depth -= 1;
    if (depth === 0) return at + 1;
  }
  return s.length;
}

/** The one name at `i`; `bare` when it is a schema itself. */
function nameAt(s: readonly Token[], i: number, bare: boolean): Name {
  const first = named(s, i) ? (s[i]?.text ?? "") : "";
  if (bare) return { schema: first, object: "" };
  if (s[i + 1]?.text !== ".") return { schema: "", object: first };
  return { schema: first, object: s[i + 2]?.text ?? "" };
}

/** A comma-separated list of names. */
function names(s: readonly Token[], start: number, bare = false): Name[] {
  const found: Name[] = [];
  for (let i = skip(s, start); ; i += 1) {
    found.push(nameAt(s, i, bare));
    i = afterName(s, i);
    if (s[i]?.text !== ",") return found;
  }
}

/** Past a name, its further parts and its argument or column list. */
function afterName(s: readonly Token[], i: number): number {
  let at = s[i + 1]?.text === "." ? i + 3 : i + 1;
  while (s[at]?.text === ".") at += 2;
  return symbol(s[at], "(") ? afterGroup(s, at) : at;
}

function afterOn(s: readonly Token[], from: number): number | null {
  for (let i = from; i < s.length; i += 1) {
    if (symbol(s[i], "(")) i = afterGroup(s, i) - 1;
    else if (word(s, i) === "on") return i + 1;
  }
  return null;
}

function privilegeTargets(s: readonly Token[], verb: number): Name[] | null {
  const on = afterOn(s, verb);
  if (on === null) return null;
  if (word(s, on) === "schema") return names(s, on + 1, true);
  if (word(s, on) === "all") return word(s, on + 3) === "schema" ? names(s, on + 4, true) : null;
  return names(s, [...RELATIONS, "routine"].includes(word(s, on)) ? on + 1 : on);
}

function objectTargets(s: readonly Token[], verb: number): Name[] | null {
  const at = skip(s, verb + 1);
  const kind = word(s, at);
  const action = word(s, verb);
  if (kind === "schema") return action === "alter" ? null : names(s, at + 1, true);
  if (RELATIONS.includes(kind)) return names(s, at + 1);
  if (kind === "index" && action !== "create") return names(s, at + 1);
  if (!["index", "trigger", "policy"].includes(kind)) return null;
  const on = afterOn(s, at);
  return on === null ? null : names(s, on);
}

function commentTargets(s: readonly Token[], on: number): Name[] | null {
  const kind = word(s, on + 1);
  if (["constraint", "trigger", "policy"].includes(kind)) {
    const table = afterOn(s, on + 2);
    return table === null ? null : names(s, table);
  }
  const name = kind === "materialized" ? on + 3 : on + 2;
  return names(s, name, kind === "schema");
}

/** What a data change at `i` writes to; undefined when the word is not one (`on delete cascade`). */
function dataTargets(s: readonly Token[], i: number): Name[] | undefined {
  const verb = word(s, i);
  if (verb === "insert" || verb === "merge") return word(s, i + 1) === "into" ? names(s, i + 2) : undefined;
  if (verb === "delete") return word(s, i + 1) === "from" ? names(s, i + 2) : undefined;
  if (verb !== "update" && verb !== "truncate") return undefined;
  if (["do", "on", "key"].includes(word(s, i - 1))) return undefined;
  const name = skip(s, word(s, i + 1) === "table" ? i + 2 : i + 1);
  return named(s, name) && !CLAUSES.includes(word(s, name)) ? names(s, name) : undefined;
}

/** The tables and views whose rows a statement changes. */
export function writes(s: readonly Token[]): Name[] {
  return s.flatMap((_, i) => dataTargets(s, i) ?? []);
}

/** A DDL word that opens a statement; the later ones are its clauses ("alter table x drop column y"). */
export function openings(s: readonly Token[]): number[] {
  const all = s.map((_, i) => i).filter((i) => DDL.includes(word(s, i)));
  return all.filter((i, nth) => nth === 0 || ["then", "else", "loop", "begin"].includes(word(s, i - 1)));
}

/** Everything a statement changes; null stands for a change whose object cannot be found. */
export function targets(s: readonly Token[]): (Name[] | null)[] {
  const found: (Name[] | null)[] = openings(s).map((i) =>
    ["grant", "revoke"].includes(word(s, i)) ? privilegeTargets(s, i) : objectTargets(s, i),
  );
  s.forEach((_, i) => {
    if (word(s, i) === "comment" && word(s, i + 1) === "on") found.push(commentTargets(s, i + 1));
    if (word(s, i) === "partition" && word(s, i + 1) === "of") found.push(names(s, i + 2));
    const data = dataTargets(s, i);
    if (data !== undefined) found.push(data);
  });
  return found;
}

/** The view a statement creates, as `schema.name`. */
export function createdView(s: readonly Token[]): string | null {
  const create = s.findIndex((_, i) => word(s, i) === "create");
  const at = create === -1 ? -1 : skip(s, create + 1);
  const kind = at === -1 ? "" : word(s, word(s, at) === "recursive" ? at + 1 : at);
  if (kind !== "view") return null;
  const [name] = names(s, word(s, at) === "recursive" ? at + 2 : at + 1);
  return name === undefined ? null : `${name.schema}.${name.object}`;
}
