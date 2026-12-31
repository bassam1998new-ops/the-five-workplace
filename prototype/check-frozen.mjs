// The desktop, Android, iPhone and marketing prototypes are frozen: only the owner changes them.
//   node prototype/check-frozen.mjs            fails when a frozen file differs from FROZEN.sha256
//   node prototype/check-frozen.mjs --update   writes FROZEN.sha256 for a new version that the owner approved
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const LIST = `${HERE}FROZEN.sha256`;
// Pictures, lists and notes about a prototype are ours and may change; the prototype itself may not.
const OURS = /^((android|ios)\/(screens|pages)\/|(android|ios)\/(SCREENS|BUILD-NOTES)\.md$|marketing\/screens\/|marketing\/SCREENS\.md$|arabic\/README\.md$)/;
const files = Object.fromEntries(
  ['project', '_blob', 'android', 'ios', 'marketing', 'arabic']
    .flatMap((folder) => fs.readdirSync(HERE + folder, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('//', '/').slice(HERE.length))
    .filter((file) => !OURS.test(file))
    .sort()
    .map((file) => [file, createHash('sha256').update(fs.readFileSync(HERE + file)).digest('hex')]),
);
if (process.argv.includes('--update')) {
  fs.writeFileSync(LIST, Object.entries(files).map(([file, hash]) => `${hash}  ${file}\n`).join(''));
  console.log(`FROZEN.sha256: ${Object.keys(files).length} files. Set the version in FROZEN.json by hand.`);
} else {
  const frozen = Object.fromEntries(fs.readFileSync(LIST, 'utf8').trimEnd().split('\n').map((line) => [line.slice(66), line.slice(0, 64)]));
  const names = new Set([...Object.keys(files), ...Object.keys(frozen)]);
  const wrong = [...names].filter((file) => files[file] !== frozen[file]).map((file) => `${!files[file] ? 'missing' : !frozen[file] ? 'added' : 'changed'}: prototype/${file}`);
  if (wrong.length) {
    console.error(`${wrong.join('\n')}\n\nThe prototypes are frozen. Undo this change, or ask the owner for a new version (AGENTS.md, "build the prototype as it is").`);
    process.exit(1);
  }
  console.log(`All ${names.size} frozen files are as the owner approved them.`);
}
