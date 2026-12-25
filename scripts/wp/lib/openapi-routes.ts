import { globSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, posix, sep } from "node:path";
import { parseSpec, SPEC_FILE, type Spec } from "./openapi.ts";
import { METHODS, readRouteModule, type Handler } from "./route-handlers.ts";

const API_FOLDER = "app/api/workplace/v1";

/** The URL path Next.js serves a folder under, or null for a private folder, which it does not route. */
function urlPath(folder: string): string | null {
  const segments = folder === "." ? [] : folder.split("/");
  if (segments.some((segment) => segment.startsWith("_"))) return null;
  const routed = segments.filter((segment) => !/^\(.*\)$/u.test(segment));
  return `/${routed.map((segment) => segment.replace(/^\[([^.[\]]+)\]$/u, "{$1}")).join("/")}`;
}

/** `METHOD /path` of every operation in the file, with its operationId. */
function specOperations({ paths = {} }: Spec): Map<string, string> {
  return new Map(
    Object.entries(paths).flatMap(([path, item]) =>
      Object.entries(item)
        .filter(([method]) => METHODS.includes(method.toUpperCase()))
        .map(([method, operation]) => [`${method.toUpperCase()} ${path}`, operation.operationId ?? ""]),
    ),
  );
}

function handlerProblem(key: string, handler: Handler, expected: string | undefined): string | null {
  if (expected === undefined) return `ROUTE_NOT_IN_SPEC ${key}`;
  if (handler.operationId === null) return `ROUTE_WITHOUT_DEFINE_ROUTE ${key}`;
  if (handler.operationId === expected) return null;
  return `ROUTE_WRONG_OPERATION_ID ${key}: ${handler.operationId} instead of ${expected}`;
}

interface FileCheck {
  readonly served: readonly string[];
  readonly problems: readonly string[];
}

async function checkFile(root: string, file: string, spec: ReadonlyMap<string, string>): Promise<FileCheck> {
  const path = urlPath(posix.dirname(posix.relative(API_FOLDER, file)));
  if (path === null) return { served: [], problems: [] };
  if (path.includes("[")) return { served: [], problems: [`ROUTE_CATCH_ALL ${file}: not allowed`] };
  const { handlers, exportsAll } = readRouteModule(file, await readFile(join(root, file), "utf8"));
  const served: string[] = [];
  const problems = exportsAll ? [`ROUTE_EXPORT_ALL ${file}: name each handler`] : [];
  for (const handler of handlers) {
    const key = `${handler.method} ${path}`;
    served.push(key);
    const problem = handlerProblem(key, handler, spec.get(key));
    if (problem !== null) problems.push(`${problem} (${file})`);
  }
  return { served, problems };
}

/** Every difference between the route handlers under `root` and its OpenAPI file. */
export async function checkRoutes(root: string): Promise<string[]> {
  const spec = specOperations(parseSpec(await readFile(join(root, SPEC_FILE), "utf8")));
  const files = globSync(`${API_FOLDER}/**/route.{ts,tsx,js,jsx}`, { cwd: root })
    .map((file) => file.split(sep).join("/"))
    .sort();
  const checks = await Promise.all(files.map((file) => checkFile(root, file, spec)));
  const served = new Set(checks.flatMap((check) => check.served));
  const missing = [...spec.keys()]
    .filter((key) => !served.has(key))
    .map((key) => `SPEC_WITHOUT_ROUTE ${key}`);
  return [...checks.flatMap((check) => check.problems), ...missing];
}
