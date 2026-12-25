/**
 * The schema guard (WP-126): a migration may change objects in Workplace's own schemas only, and
 * SQL the scan cannot judge is refused. It reads text, so it does not see what a called function
 * does, nor a write through a view whose name a later file changed: the database role of contract
 * item H3 is the real guard.
 */
import { statements, symbol, tokens, type Token } from "./sql.ts";
import { createdView, named, skip, targets, word, writes } from "./targets.ts";

const SCHEMAS = ["workplace", "workplace_api", "wp_dbos"];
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

const RULES: readonly (readonly [(s: readonly Token[], i: number) => boolean, string])[] = [
  [(s, i) => named(s, i) && REFUSED.includes(s[i]?.text ?? ""), "it cannot be judged"],
  [isDynamic, "dynamic SQL cannot be judged"],
  [(s, i) => word(s, i) === "set" && word(s, i + 1) === "schema", "an object is never moved between schemas"],
  [
    (s, i) => named(s, i) && s[i]?.text === "search_path" && !emptiesSearchPath(s, i),
    "search_path may only be set to ''",
  ],
  [(s, i) => word(s, i) === "owner" && word(s, i + 1) === "to", "the owner of an object never changes"],
  [(s, i) => word(s, i) === "disable" && word(s, i + 1) === "row", "every table keeps row level security"],
  [(s, i) => word(s, i) === "no" && word(s, i + 1) === "force", "every table keeps row level security"],
];

/** A routine may set nothing but an empty search_path; `create schema` may hold nothing but a name. */
function shape(s: readonly Token[]): string | null {
  if (s.some((_, i) => isRoutine(s, i))) {
    const other = s.some(
      (_, i) => word(s, i) === "reset" || (word(s, i) === "set" && !emptiesSearchPath(s, i + 1)),
    );
    if (other) return "a routine may only set search_path to ''";
  }
  const schema = s.findIndex((_, i) => word(s, i) === "create" && word(s, i + 1) === "schema");
  if (schema === -1 || s.length === skip(s, schema + 2) + 1) return null;
  return "create schema takes a name and nothing after it";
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
  const odd = shape(s);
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
