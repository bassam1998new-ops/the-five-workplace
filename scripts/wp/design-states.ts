// Usage: node scripts/wp/design-states.ts <issue number>. Prints the empty side-by-side table of a story.
import { say, shout } from "../quality/lib/output.ts";
import { emptyTable } from "./lib/design-table.ts";
import { frozenScreens, frozenStories } from "./lib/frozen-design.ts";

const issue = Number(process.argv[2]);
const stories = frozenStories();
if ((stories.get(issue)?.screens.size ?? 0) === 0) {
  shout(`#${process.argv[2] ?? ""} has no frozen screens (docs/ISSUE-SCREENS.md).`);
  process.exitCode = 1;
} else say(emptyTable(issue, frozenScreens(), stories));
