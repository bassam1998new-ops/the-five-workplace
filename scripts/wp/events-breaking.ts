// Usage: node scripts/wp/events-breaking.ts [base-commit]. Fails when an app in use would lose part of a live event.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { say } from "../quality/lib/output.ts";
import { fileAtBase } from "./lib/base-file.ts";
import { breakingEventChanges } from "./live-events/breaking.ts";
import { EVENTS_FILE, parseContract } from "./live-events/contract.ts";

const root = join(import.meta.dirname, "..", "..");
const base = process.argv[2] ?? "origin/main";

const before = await fileAtBase(root, base, EVENTS_FILE);
const after = parseContract(await readFile(join(root, EVENTS_FILE), "utf8"));
const changes = before === null ? [] : breakingEventChanges(parseContract(before), after);
if (changes.length === 0) {
  say(`No live event lost anything since ${base}.`);
} else {
  const advice =
    "Installed apps still read the old shape. Keep it, and add a new field or a new event beside it.";
  say(
    `${EVENTS_FILE} breaks the apps since ${base}:\n${changes.map((change) => `- ${change}`).join("\n")}\n${advice}`,
  );
  process.exitCode = 1;
}
