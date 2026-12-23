/** Where things live, in one place. Folder names follow SPEC.md section 2. */

/** Folders that hold Workplace app code and its tests (SPEC.md section 2). */
const APP_SOURCE_ROOTS = [
  "app/",
  "components/wp/",
  "lib/wp/",
  "scripts/wp/",
  "tests/wp/",
  "supabase/migrations/",
  "engine/",
] as const;

/** Deliberately bad and good samples used only by the self-test. Never checked as normal code. */
export const FIXTURES_ROOT = "tooling/quality-fixtures/";

/** Where every check writes its machine-readable report (git-ignored). */
export const REPORT_DIR = ".quality";

/** The Rust workspace of the office engine and server (SPEC.md section 7a, OFF-1). */
export const RUST_WORKSPACE_DIR = "engine";

/** The one list of reasons for every direct dependency. */
export const DEPENDENCIES_DOC = "docs/DEPENDENCIES.md";

/** Dependencies that may break a dependency rule, each with a reason. */
export const DEPS_ALLOWLIST = "tooling/deps-allowlist.json";

const TS_EXTENSIONS = [".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs"];

function isTypeScriptLike(path: string): boolean {
  return TS_EXTENSIONS.some((extension) => path.endsWith(extension));
}

const isRustFile = (path: string): boolean => path.endsWith(".rs");
const isSqlFile = (path: string): boolean => path.endsWith(".sql");

export function isAppSource(path: string): boolean {
  return APP_SOURCE_ROOTS.some((root) => path.startsWith(root));
}

export function isFixture(path: string): boolean {
  return path.startsWith(FIXTURES_ROOT);
}

export interface FileCount {
  readonly app: number;
  readonly tooling: number;
}

/** Splits repo-relative paths into app files and everything else (the checks' own code, config). */
export function countByArea(paths: Iterable<string>): FileCount {
  let app = 0;
  let tooling = 0;
  for (const path of paths) {
    if (isAppSource(path)) app += 1;
    else tooling += 1;
  }
  return { app, tooling };
}

/** How many app code files of each kind exist: tells the guard which checks must see app files. */
export interface AppCode {
  readonly typescript: number;
  readonly rust: number;
  readonly sql: number;
}

export function appCodeIn(paths: Iterable<string>): AppCode {
  let typescript = 0;
  let rust = 0;
  let sql = 0;
  for (const path of paths) {
    if (!isAppSource(path)) continue;
    if (isTypeScriptLike(path)) typescript += 1;
    else if (isRustFile(path)) rust += 1;
    else if (isSqlFile(path)) sql += 1;
  }
  return { typescript, rust, sql };
}
