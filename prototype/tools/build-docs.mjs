// Writes every generated list about the frozen prototypes. Run after new pictures or a new frozen version:
//   node prototype/tools/build-docs.mjs
// Reads designed.json, agents.json, android.json, marketing.json and issue-links.json in this folder.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (f) => fs.readFileSync(ROOT + f, 'utf8');
const json = (f) => JSON.parse(read(f));
const write = (f, text) => fs.writeFileSync(ROOT + f, text.trimEnd() + '\n');
const ISSUES = 'https://github.com/bassam1998new-ops/the-five-workplace/issues/';
const issue = (n) => `[#${n}](${ISSUES}${n})`;
const cell = (s) => String(s).replaceAll('|', '/');
const at = (id) => id.replace('.', '-');
const group = (id) => id.split('.')[0].padStart(2, '0');

const designed = json('prototype/tools/designed.json');
const android = json('prototype/tools/android.json');
const marketing = json('prototype/tools/marketing.json');
const agents = json('prototype/tools/agents.json');
const links = json('prototype/tools/issue-links.json');
const byId = { designed: new Map(designed.map((x) => [x.id, x])), android: new Map(android.map((x) => [x.id, x])), marketing: new Map(marketing.map((x) => [x.file, x])) };
for (const l of links.stories) for (const kind of Object.keys(byId)) for (const id of l[kind] ?? []) if (!byId[kind].has(id)) throw new Error(`#${l.number}: no ${kind} screen "${id}"`);
const waiting = (kind, id) => links.stories.filter((l) => l[kind]?.includes(id)).map((l) => issue(l.number)).join(', ') || 'none yet';
for (const l of links.stories) for (const g of l.agents ?? []) if (!agents.some((x) => x.group === g)) throw new Error(`#${l.number}: no Agents group "${g}"`);
const anchor = (s) => s.toLowerCase().replaceAll(' ', '-');
const picture = (f) => { if (!fs.existsSync(ROOT + f)) throw new Error(`No picture ${f}`); return f; };

const DESKTOP_GROUPS = { '01': 'When a company has more people than its plan allows', '02': 'Plans, paying and bills', '03': 'Parts every page shares, and Home', '04': 'Signing in and joining a company', '05': 'Guests, people and teams', '06': 'Chat, files, search and alerts', '07': 'The office and rooms', '08': 'Calls, huddles, notes and recordings', '09': 'Work, calendar and time', 10: 'Dina, AI credits and agents', 11: 'Phone browser and desktop app', 12: 'The Five apps, security and my account', 13: 'Monitoring', 15: 'Legal and launch', 16: 'Internal console' };
const ANDROID_GROUPS = { ...DESKTOP_GROUPS, 11: 'The app on the phone', 14: 'Time off, attendance and pay', 17: 'Every page: first day, loading, slow, stuck, offline, not allowed', 18: 'Every action: waiting, done, failed, undo', 19: 'Before you are in: opening, sign in, joining', 20: 'Notifications', 21: 'Live bars and the lock screen', 22: 'The keyboard' };

const pages = (list, groups, kind, folder, back, open, pic) => {
  fs.mkdirSync(ROOT + folder, { recursive: true });
  for (const [g, title] of Object.entries(groups)) {
    const own = list.filter((x) => group(x.id) === g);
    if (!own.length) continue;
    const out = [`# ${Number(g)}. ${title}\n`, `[Back to the list](${back})\n`];
    for (const x of own) {
      out.push(`<a id="s${at(x.id)}"></a>\n`, `## ${x.id} ${x.title}\n`, `Open: \`${open(x)}\`. Issues: ${waiting(kind, x.id)}.\n`, '| State | Name in the link | Picture |', '|---|---|---|');
      for (const [st, name] of x.states) out.push(`| ${cell(name)} | \`${st}\` | [picture](${pic(x, st)}) |`);
      out.push('', x.states.map(([st, name]) => `<img src="${pic(x, st)}" alt="${x.id} ${name.replaceAll('"', '')}" title="${name.replaceAll('"', '')}" width="${kind === 'android' ? 200 : 420}">`).join('\n'), '');
    }
    write(`${folder}/${g}.md`, out.join('\n'));
  }
};
const index = (list, groups, kind, folder) => Object.entries(groups).flatMap(([g, title]) => {
  const own = list.filter((x) => group(x.id) === g);
  if (!own.length) return [];
  return [`\n## ${Number(g)}. ${title}\n`, '| Screen | States | Issues |', '|---|---|---|', ...own.map((x) => `| [${x.id} ${cell(x.title)}](${folder}/${g}.md#s${at(x.id)}) | ${x.states.length} | ${waiting(kind, x.id)} |`)];
});
const count = (list) => list.reduce((n, x) => n + x.states.length, 0);

pages(designed, DESKTOP_GROUPS, 'designed', 'prototype/designed', '../DESIGNED.md', (x) => `project/${x.board}.dc.html#x-${x.id}:${x.states[0][0]}`, (x, st) => { picture(`prototype/screens/designed/${x.id}--${st}.webp`); return `../screens/designed/${x.id}--${st}.webp`; });
write('prototype/DESIGNED.md', ['# Desktop: designed screens, one by one\n', `${designed.length} screens and flows in ${count(designed)} states, drawn into the frozen desktop prototype (V358). The numbers are the same as in [docs/design-requests](../docs/design-requests/README.md) and in the issues.\n`, 'Open any state with its link: `project/<Board>.dc.html#x-<number>:<state>`, for example `project/Work.dc.html#x-9.4:ask`. The everyday screens (Home, Office, Chat and so on) are in [SCREENS.md](SCREENS.md). For scripts: [tools/designed.json](tools/designed.json).', ...index(designed, DESKTOP_GROUPS, 'designed', 'designed')].join('\n'));

write('prototype/agents-more.md', ['# Agents board: its own screens\n', `${agents.reduce((n, g) => n + g.states.length, 0)} more screens of the frozen Agents board. Open one with \`project/Agents.dc.html#go-<name>\`. The everyday Agents screens are in [screens/agents.md](screens/agents.md). For scripts: [tools/agents.json](tools/agents.json).\n`, ...agents.flatMap((g) => [`## ${g.group}\n`, `Issues: ${links.stories.filter((l) => l.agents?.includes(g.group)).map((l) => issue(l.number)).join(', ') || 'none yet'}\n`, '| Name in the link | Picture |', '|---|---|', ...g.states.map((s) => `| \`${s}\` | [picture](${picture(`prototype/screens/agents-more/${s}.webp`).replace('prototype/', '')}) |`), '', g.states.map((s) => `<img src="screens/agents-more/${s}.webp" alt="Agents ${s}" title="${s}" width="420">`).join('\n'), ''])].join('\n'));

pages(android, ANDROID_GROUPS, 'android', 'prototype/android/pages', '../SCREENS.md', (x) => `android/index.html#${x.id}:${x.states[0][0]}`, (x, st) => { picture(`prototype/android/screens/${x.id}--${st}.webp`); return `../screens/${x.id}--${st}.webp`; });
write('prototype/android/SCREENS.md', ['# Android: every screen and state\n', `${android.length} screens in ${count(android)} states, from the frozen Android prototype.\n`, 'Open any state with its link: `android/index.html#<number>:<state>`, for example `android/index.html#17.1:off`. For scripts: [../tools/android.json](../tools/android.json).\n', 'Numbers 1 to 13 and 15 mean the same thing as on the desktop, with these exceptions: 3.7 to 3.10, 10.30 to 10.52, 11.3 and 11.6 to 11.10 are phone screens of their own. Groups 14 and 17 to 22 exist only here; group 14 is not the same as group 14 in the design requests.', ...index(android, ANDROID_GROUPS, 'android', 'pages')].join('\n'));

write('prototype/marketing/SCREENS.md', ['# Marketing site: every page\n', `${marketing.length} pages, each pictured at 1440 and at 393 wide, top to bottom.\n`, '| Page | File | Desktop | Phone | Issues |', '|---|---|---|---|---|', ...marketing.map((m) => { const n = m.file.replace('.html', ''); return `| ${m.title} | [\`${m.file}\`](${m.file}) | [picture](${picture(`prototype/marketing/screens/${n}--desktop.webp`).replace('prototype/marketing/', '')}) | [picture](${picture(`prototype/marketing/screens/${n}--phone.webp`).replace('prototype/marketing/', '')}) | ${waiting('marketing', m.file)} |`; })].join('\n'));

const show = (kind, ids, to) => (ids ?? []).map((id) => {
  if (kind === 'marketing') return `[${byId.marketing.get(id).title}](${to}prototype/marketing/${id})`;
  return `[${id}](${to}prototype/${kind === 'designed' ? 'designed' : 'android/pages'}/${group(id)}.md#s${at(id)})`;
}).join(', ');
const desk = (l, to) => [show('designed', l.designed, to), ...(l.agents ?? []).map((g) => `[Agents: ${g}](${to}prototype/agents-more.md#${anchor(g)})`)].filter(Boolean).join(', ');
const table = ['<!-- frozen-screens -->', '## Frozen screens per story\n', 'Every number opens the page with all its states and pictures. Desktop numbers are extra to the everyday screens in the table above.\n', '| Story | Desktop | Android | Marketing |', '|---|---|---|---|', ...links.stories.filter((l) => ['designed', 'agents', 'android', 'marketing'].some((k) => l[k]?.length)).map((l) => `| ${issue(l.number)} ${cell(l.title)} | ${desk(l, '../') || '—'} | ${show('android', l.android, '../') || '—'} | ${show('marketing', l.marketing, '../') || '—'} |`), '<!-- /frozen-screens -->', ''].join('\n');
const map = read('docs/ISSUE-SCREENS.md').replace(/<!-- frozen-screens -->[\s\S]*?<!-- \/frozen-screens -->\n+/, '');
write('docs/ISSUE-SCREENS.md', map.replace('## Screens without a story', `${table}\n## Screens without a story`));

const old = json('docs/ISSUE-SCREENS.json').filter((x) => !x.added_with_frozen_prototypes);
const linked = new Map(links.stories.map((l) => [l.old ?? l.number, l]));
const extra = (l) => ({ issue: l.number, designed: l.designed ?? [], agents: l.agents ?? [], android: l.android ?? [], marketing: l.marketing ?? [] });
const known = new Set(old.map((x) => x.number));
write('docs/ISSUE-SCREENS.json', JSON.stringify([...old.map((x) => (linked.has(x.number) ? { ...x, ...extra(linked.get(x.number)) } : x)), ...links.stories.filter((l) => !known.has(l.old ?? l.number)).map((l) => ({ number: l.number, title: l.title, type: 'story', added_with_frozen_prototypes: true, screens: [], ...extra(l) }))], null, 1));

const parts = (l, to) => [['Desktop', desk(l, to)], ['Android', show('android', l.android, to)], ['Marketing', show('marketing', l.marketing, to)]].filter(([, s]) => s).map(([t, s]) => `${t} ${s}`).join(' · ');
const later = { E7: (n) => n >= 155 && n <= 165, E9: (n) => (n >= 167 && n <= 174) || (n >= 253 && n <= 258), E12: (n) => n >= 246 && n <= 252 };
for (const f of fs.readdirSync(`${ROOT}docs/epics`)) {
  const text = read(`docs/epics/${f}`).replace(/^\*\*Frozen screens:\*\*.*\n\n/gm, '').replace(/\n<!-- later-stories -->[\s\S]*?<!-- \/later-stories -->\n?/, '');
  const own = text.replace(/^(## \[#(\d+)\]\(.*)\n\n/gm, (line, head, n) => {
    const l = links.stories.find((s) => s.number === Number(n));
    return l && parts(l, '../../') ? `${head}\n\n**Frozen screens:** ${parts(l, '../../')}\n\n` : line;
  });
  const more = links.stories.filter((l) => later[f.replace('.md', '')]?.(l.number));
  write(`docs/epics/${f}`, more.length ? `${own.trimEnd()}\n\n<!-- later-stories -->\n## Stories with their frozen screens\n\n${more.map((l) => `- ${issue(l.number)} ${l.title}: ${parts(l, '../../')}`).join('\n')}\n<!-- /later-stories -->` : own);
}

for (const f of fs.readdirSync(`${ROOT}docs/design-requests`).filter((x) => /^\d/.test(x))) {
  const text = read(`docs/design-requests/${f}`).replace(/^\*\*Frozen design:\*\*.*\n\n/gm, '');
  write(`docs/design-requests/${f}`, text.replace(/^### (\d+\.\d+) .*\n\n/gm, (line, id) => {
    const phone = links.requests14[id];
    const note = phone ? (phone.length ? `Android ${show('android', phone, '../../')}. iPhone: not frozen yet.` : 'not drawn yet.') : byId.designed.has(id) ? `${show('designed', [id], '../../')} in ${byId.designed.get(id).states.length} states. Build exactly that.` : (links.notDrawn[id] ?? 'not drawn yet.');
    return `${line}**Frozen design:** ${note}\n\n`;
  }));
}
console.log(`Desktop ${designed.length}/${count(designed)}, Android ${android.length}/${count(android)}, marketing ${marketing.length}, stories ${links.stories.length}`);
