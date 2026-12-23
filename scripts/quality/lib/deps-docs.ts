import { documentKey } from "./deps-checks.ts";
import type { Ecosystem } from "./deps-manifests.ts";

const ROW = /^\|\s*(npm|crates)\s*\|\s*`([^`]+)`\s*\|\s*(.*?)\s*\|\s*$/u;
const MINIMUM_REASON_LENGTH = 15;

export interface DocsParse {
  readonly documented: Set<string>;
  readonly problems: string[];
}

/**
 * Reads the dependency table of docs/DEPENDENCIES.md:
 * | npm | `name` | one-line reason |
 */
export function parseDependencyDocs(text: string): DocsParse {
  const documented = new Set<string>();
  const problems: string[] = [];
  text.split(/\r?\n/u).forEach((line, index) => {
    const match = ROW.exec(line);
    if (match === null) return;
    const [, ecosystem, name, reason] = match;
    if (ecosystem === undefined || name === undefined) return;
    const key = documentKey(ecosystem as Ecosystem, name);
    if ((reason ?? "").length < MINIMUM_REASON_LENGTH) {
      problems.push(`docs/DEPENDENCIES.md:${String(index + 1)}: ${key} needs a real one-line reason`);
    }
    if (documented.has(key)) {
      problems.push(`docs/DEPENDENCIES.md:${String(index + 1)}: ${key} is listed twice`);
    }
    documented.add(key);
  });
  return { documented, problems };
}
