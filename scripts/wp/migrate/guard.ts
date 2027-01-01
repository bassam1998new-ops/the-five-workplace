/**
 * The schema guard (WP-126): a migration may change objects in Workplace's own schemas only, and
 * SQL the scan cannot judge is refused. It reads text, so it does not see what a called function
 * does, nor a write through a view whose name a later file changed. The real guard is in the
 * database: the role `workplace_migrator` and HR's own check after every change (contract item H3).
 * The rules of that check are here too, so a file fails on its pull request and not at the deploy.
 */
import { statements, symbol, tokens, type Token } from "./sql.ts";
import { createdView, DDL, named, openings, skip, targets, word, writes } from "./targets.ts";

const SCHEMAS = ["workplace", "workplace_api"];
const STARTS = [
  "create",
  "alter",
  "drop",
  "grant",
  "revoke",
  "insert",
  "update",
  "delete",
  "truncate",
  "merge",
  "comment",
  "do",
];
/** What a statement inside a body may start with, besides an assignment. */
const SQL_BODY = [...STARTS, "select", "with"];
const PLPGSQL_BODY = [
  ...SQL_BODY,
  "perform",
  "return",
  "raise",
  "end",
  "null",
  "exit",
  "continue",
  "open",
  "close",
  "fetch",
  "move",
  "get",
  "assert",
];
const REFUSED = ["set_config", "copy", "attach", "detach", "inherits", "atomic", "explain", "prepare"];
const PARTS = ["column", "constraint", "default", "not", "expression", "identity", "attribute"];
const ROUTINES = ["function", "procedure", "routine"];

const isRoutine = (s: readonly Token[], i: number): boolean =>
  ["create", "alter"].includes(word(s, i)) && ROUTINES.includes(word(s, skip(s, i + 1)));
const isBlock = (s: readonly Token[], i: number): boolean =>
  word(s, i) === "do" &&
  (word(s, i + 1) === "language" || ["dollar", "string"].includes(s[i + 1]?.kind ?? ""));

/** Only the empty search_path forces every name in a function to be written in full. */
function emptiesSearchPath(s: readonly Token[], i: number): boolean {
  if (s[i]?.text !== "search_path" || !(symbol(s[i + 1], "=") || word(s, i + 1) === "to")) return false;
  return s[i + 2]?.kind === "string" && s[i + 2]?.text === "" && !symbol(s[i + 3], ",");
}

/** `execute` outside a trigger or a grant runs SQL that is not there to be read. */
function isDynamic(s: readonly Token[], i: number): boolean {
  if (word(s, i) !== "execute") return false;
  const calls = ["function", "procedure"].includes(word(s, i + 1)) && s[i + 3]?.text === ".";
  return !calls && !["on", ","].includes(s[i + 1]?.text ?? "");
}

/** `all` holds `create` too. What another role makes in our schemas would escape HR's check. */
function letsCreate(s: readonly Token[], i: number): boolean {
  const on = s.findIndex((_, at) => at > i && word(s, at) === "on");
  return (
    word(s, i) === "grant" &&
    word(s, on + 1) === "schema" &&
    s.slice(i, on).some((_, at) => ["create", "all"].includes(word(s, i + at)))
  );
}

/** A DDL word `targets` did not read may only be a part of an ALTER, or a privilege of a GRANT. */
function isStray(s: readonly Token[], i: number): boolean {
  if (!DDL.includes(word(s, i))) return false;
  const read = openings(s);
  if (read.includes(i)) return false;
  const first = word(s, read[0] ?? i);
  if (first === "alter") return !PARTS.includes(word(s, i + 1));
  const on = s.findIndex((_, at) => word(s, at) === "on");
  return !["grant", "revoke"].includes(first) || (i > on && word(s, i + 1) !== "option");
}

/** In plpgsql too: a qualified target of `into` could as well be a table of another schema. */
function intoQualified(s: readonly Token[], i: number): boolean {
  if (word(s, i) !== "into" || ["insert", "merge"].includes(word(s, i - 1))) return false;
  const name = word(s, i + 1) === "strict" ? i + 2 : i + 1;
  return symbol(s[name + 1], ".");
}

/** `cascade` also reaches what depends on an object, in whatever schema that is. */
function spreads(s: readonly Token[], i: number): boolean {
  if (word(s, i) !== "cascade") return false;
  return !(word(s, i - 2) === "on" && ["delete", "update"].includes(word(s, i - 1)));
}

const RULES: readonly (readonly [(s: readonly Token[], i: number) => boolean, string])[] = [
  [(s, i) => named(s, i) && REFUSED.includes(s[i]?.text ?? ""), "it cannot be judged"],
  [isDynamic, "dynamic SQL cannot be judged"],
  [spreads, "cascade can reach objects of another schema"],
  [isStray, "a change is named where it cannot be judged"],
  [intoQualified, "select into may only fill a variable of the block"],
  [
    (s, i) => ["create", "alter", "drop"].includes(word(s, i)) && word(s, i + 1) === "schema",
    "HR makes the schemas, never a migration (contract item H3)",
  ],
  [(s, i) => word(s, i) === "set" && word(s, i + 1) === "schema", "an object is never moved between schemas"],
  [
    (s, i) => named(s, i) && s[i]?.text === "search_path" && !emptiesSearchPath(s, i),
    "search_path may only be set to ''",
  ],
  [letsCreate, "no other role may create in these schemas"],
  [
    (s, i) => named(s, i) && s[i]?.text === "auth" && symbol(s[i + 1], "."),
    "our role cannot use auth; the caller is core.my_person(core.current_org())",
  ],
  [(s, i) => word(s, i) === "owner" && word(s, i + 1) === "to", "the owner of an object never changes"],
  [(s, i) => word(s, i) === "disable" && word(s, i + 1) === "row", "every table keeps row level security"],
  [(s, i) => word(s, i) === "no" && word(s, i + 1) === "force", "every table keeps row level security"],
];

/** A routine may set nothing but an empty search_path, and one that runs as its owner must set it. */
function routineShape(s: readonly Token[]): string | null {
  if (!s.some((_, i) => isRoutine(s, i))) return null;
  const other = s.some(
    (_, i) => word(s, i) === "reset" || (word(s, i) === "set" && !emptiesSearchPath(s, i + 1)),
  );
  if (other) return "a routine may only set search_path to ''";
  const asOwner = s.some((_, i) => word(s, i) === "security" && word(s, i + 1) === "definer");
  const emptied = s.some((_, i) => word(s, i) === "set" && emptiesSearchPath(s, i + 1));
  if (asOwner && !emptied) return "a security definer routine must set search_path to ''";
  // HR's work can set these off: a deleted person, and the daily purge.
  const setOffByHr = s.some(
    (_, i) => (word(s, i) === "returns" && word(s, i + 1) === "trigger") || word(s, i) === "purge_org",
  );
  const asCaller = s.some((_, i) => word(s, i) === "security" && word(s, i + 1) === "invoker");
  const created = s.some((_, i) => isRoutine(s, i) && word(s, i) === "create");
  return setOffByHr && (asCaller || (created && !asOwner))
    ? "a trigger function and purge_org must be security definer"
    : null;
}

/** Past the words of plpgsql that lead up to a statement: `if .. then`, `for .. loop`, labels. */
function lead(s: readonly Token[], from: number): number {
  let i = from;
  for (;;) {
    const here = word(s, i);
    const until = ["if", "elsif", "elseif", "case", "when"].includes(here) ? "then" : "loop";
    if (symbol(s[i], "<") && symbol(s[i + 1], "<")) i += 5;
    else if (["begin", "else", "loop", "exception"].includes(here)) i += 1;
    else if (until === "then" || ["for", "foreach", "while"].includes(here)) {
      const end = s.findIndex((_, at) => at > i && word(s, at) === until);
      if (end === -1) return i;
      i = end + 1;
    } else return i;
  }
}

function assigns(s: readonly Token[], from: number): boolean {
  if (!named(s, from)) return false;
  let i = from + 1;
  while (symbol(s[i], ".")) i += 2;
  if (symbol(s[i], "[")) i = s.findIndex((_, at) => at > i && symbol(s[at], "]")) + 1;
  return symbol(s[i], "=") || (symbol(s[i], ":") && symbol(s[i + 1], "="));
}

/** The statements of a body that do not start the way a body's statement may. */
function strangeStarts(body: readonly Token[][], plpgsql: boolean): Token[][] {
  let declaring = false;
  return body.filter((s) => {
    if (!plpgsql) return !SQL_BODY.includes(word(s, 0));
    if (declaring && word(s, 0) !== "begin") return false;
    const at = lead(s, 0);
    declaring = word(s, at) === "declare";
    if (declaring || at >= s.length) return false;
    return !PLPGSQL_BODY.includes(word(s, at)) && !assigns(s, at);
  });
}

interface Body {
  readonly sql: string;
  readonly plpgsql: boolean;
}

/** The code inside a function or a `do` block; its quoting and language must be ones the scan reads. */
function bodies(s: readonly Token[]): Body[] {
  const block = s.some((_, i) => isBlock(s, i));
  if (!block && !s.some((_, i) => isRoutine(s, i))) return [];
  let plpgsql = true;
  s.forEach((token, i) => {
    const language = word(s, i - 1) === "language";
    if (language && !["sql", "plpgsql"].includes(token.text))
      throw new Error(`Language ${token.text} cannot be read`);
    if (language && token.text === "sql") plpgsql = false;
    if (token.kind === "string" && !language && (block || word(s, i - 1) === "as"))
      throw new Error("Quote a body with $$");
  });
  return s.filter((token) => token.kind === "dollar").map((token) => ({ sql: token.text, plpgsql }));
}

const shown = (s: readonly Token[]): string =>
  s
    .slice(0, 6)
    .map((token) => token.text)
    .join(" ");

function reasons(s: readonly Token[], body: Body | null, views: ReadonlySet<string>): string[] {
  const found = RULES.filter(([broken]) => s.some((_, i) => broken(s, i))).map(([, reason]) => reason);
  const odd = routineShape(s);
  if (odd !== null) found.push(odd);
  // In the SQL language `select .. into` makes a table; in plpgsql it fills a variable.
  const makes =
    body?.plpgsql !== true &&
    s.some((_, i) => word(s, i) === "into" && !["insert", "merge"].includes(word(s, i - 1)));
  if (makes) found.push("select into makes a table");
  if (targets(s).some((names) => names === null || names.some((name) => !SCHEMAS.includes(name.schema)))) {
    found.push(`changes something outside ${SCHEMAS.join(", ")}, or does not name its schema`);
  }
  if (writes(s).some((name) => views.has(`${name.schema}.${name.object}`)))
    found.push("writes through a view");
  return found;
}

function check(sql: string, body: Body | null, views: ReadonlySet<string>): string[] {
  const all = statements(tokens(sql));
  const strange =
    body === null ? all.filter((s) => !STARTS.includes(word(s, 0))) : strangeStarts(all, body.plpgsql);
  const problems = strange.map((s) => `not a statement a migration may hold: ${shown(s)}`);
  return problems.concat(
    all.flatMap((s) => [
      ...reasons(s, body, views).map((reason) => `${reason}: ${shown(s)}`),
      ...bodies(s).flatMap((inner) => check(inner.sql, inner, views)),
    ]),
  );
}

/** The views a file creates, to hand to `refusals` for every file of the folder. */
export function viewsOf(sql: string): string[] {
  return statements(tokens(sql)).flatMap((s) => [
    ...[createdView(s) ?? []].flat(),
    ...bodies(s).flatMap((body) => viewsOf(body.sql)),
  ]);
}

/** Why a migration may not run; empty when it may. `views` are the views of all the files. */
export function refusals(sql: string, views: ReadonlySet<string> = new Set()): string[] {
  try {
    return check(sql, null, new Set([...views, ...viewsOf(sql)]));
  } catch (error: unknown) {
    return [error instanceof Error ? error.message : String(error)];
  }
}
