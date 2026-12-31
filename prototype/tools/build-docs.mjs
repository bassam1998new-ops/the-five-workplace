// Writes every generated list about the frozen prototypes. Run after new pictures or a new frozen version:
//   node prototype/tools/build-docs.mjs
// Reads designed.json, agents.json, android.json, ios.json, marketing.json and issue-links.json in this folder.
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
const sorted = (groups) => Object.entries(groups).sort(([a], [b]) => Number(a) - Number(b));

const designed = json('prototype/tools/designed.json');
const android = json('prototype/tools/android.json');
const ios = json('prototype/tools/ios.json');
const versions = json('prototype/FROZEN.json').versions;
const marketing = json('prototype/tools/marketing.json');
const agents = json('prototype/tools/agents.json');
const links = json('prototype/tools/issue-links.json');
const byId = { designed: new Map(designed.map((x) => [x.id, x])), android: new Map(android.map((x) => [x.id, x])), ios: new Map(ios.map((x) => [x.id, x])), marketing: new Map(marketing.map((x) => [x.file, x])) };
for (const l of links.stories) for (const kind of Object.keys(byId)) for (const id of l[kind] ?? []) if (!byId[kind].has(id)) throw new Error(`#${l.number}: no ${kind} screen "${id}"`);
const waiting = (kind, id) => links.stories.filter((l) => l[kind]?.includes(id)).map((l) => issue(l.number)).join(', ') || 'none yet';
for (const l of links.stories) for (const g of l.agents ?? []) if (!agents.some((x) => x.group === g)) throw new Error(`#${l.number}: no Agents group "${g}"`);
const anchor = (s) => s.toLowerCase().replaceAll(' ', '-');
const picture = (f) => { if (!fs.existsSync(ROOT + f)) throw new Error(`No picture ${f}`); return f; };

// The everyday screens: SCREENS.json, SCREENS.md and one page per board, from the catalog and the pictures on disk.
const STATE = { normal: 'Normal day', 'first-visit': 'First visit', 'after-hours': 'After hours', 'busy-day': 'Busy day', night: 'Night', 'night-first-visit': 'Night · first visit', 'night-after-hours': 'Night · after hours', 'night-busy-day': 'Night · busy day' };
const catalog = json('prototype/tools/catalog.json');
const popups = new Map(json('prototype/SCREENS.json').map((s) => [s.id, s.popups]));
const stories = json('docs/ISSUE-SCREENS.json').filter((x) => x.type === 'story');
const here = (n) => links.moved[n] ?? n;
const usedBy = (id) => [...stories.filter((s) => !s.added_with_frozen_prototypes && s.screens.includes(id)).map((s) => here(s.number)), ...links.stories.filter((l) => l.everyday?.includes(id)).map((l) => l.number)].map(issue).join(', ') || 'none yet';
const shots = (s, st) => {
  const base = `prototype/screens/${s.board.toLowerCase()}/${s.id}--${st}`;
  const out = [picture(`${base}.jpg`)];
  for (let n = 2; fs.existsSync(`${ROOT}${base}--${n}.jpg`); n++) out.push(`${base}--${n}.jpg`);
  return out;
};
const pictures = new Map(catalog.map((s) => [s.id, Object.fromEntries(s.states.map((st) => [st, shots(s, st)]))]));
const shell = json('prototype/SCREENS.json').filter((s) => !catalog.some((c) => c.id === s.id) && s.id === 'shell');
write('prototype/SCREENS.json', JSON.stringify([...catalog.map((s) => ({ id: s.id, board: s.board, title: s.title, url: `project/${s.url}`, pictures: Object.fromEntries(Object.entries(pictures.get(s.id)).map(([st, f]) => [st, f.map((x) => x.replace('prototype/', ''))])), popups: popups.get(s.id) ?? [] })), ...shell], null, 1));
const block = (s, st, n, level, to) => `${level} ${STATE[st]}${n.length > 1 ? ` (${n.length} pictures, top to bottom)` : ''}\n\n${n.map((f, i) => `![${s.title}, ${STATE[st]}, ${i + 1} of ${n.length}](${to}${f})`).join('\n')}`;
const opens = (rows, to) => ['What opens when you click on this screen. Click the same control in the prototype to see it move.', '', '| Click | Opens | Picture |', '|---|---|---|', ...rows.map((x) => `| ${cell(x.click)} | ${x.kind === 'status' || x.kind === 'alert' ? 'Message' : 'Window'}: ${cell(x.title)} | [picture](${to}${x.picture}) |`)].join('\n');
const boards = [...new Set(catalog.map((s) => s.board))];
const boardTitle = Object.fromEntries([...read('prototype/SCREENS.md').matchAll(/^## (.+)\n[\s\S]*?\]\(project\/(\w+)\.dc\.html/gm)].map((m) => [m[2], m[1]]));
for (const b of boards) {
  const own = catalog.filter((s) => s.board === b);
  write(`prototype/screens/${b.toLowerCase()}.md`, [`# ${boardTitle[b] ?? b} · prototype screens\n`, `Board file: [\`project/${b}.dc.html\`](../project/${b}.dc.html). Back to the [screen catalogue](../SCREENS.md).\n`, ...own.flatMap((s) => {
    const rows = popups.get(s.id) ?? [];
    return [`<a id="${s.id}"></a>\n`, `## ${s.title}\n`, `Screen id \`${s.id}\`. ${s.desc}. Open [\`${s.url}\`](../project/${s.url}). Issues: ${usedBy(s.id)}.\n`, ...s.states.map((st) => `${block(s, st, pictures.get(s.id)[st], '###', '../').replaceAll('../prototype/', '../')}\n`), ...(rows.length ? [`### Pop-ups and messages (${rows.length})\n`, `${opens(rows, '../')}\n`] : [])];
  })].join('\n'));
}
const total = catalog.reduce((n, s) => n + s.states.length, 0);
const files = [...pictures.values()].flatMap((x) => Object.values(x).flat()).length;
const popCount = [...catalog.map((s) => s.id), 'shell'].reduce((n, id) => n + (popups.get(id)?.length ?? 0), 0);
write('prototype/SCREENS.md', [`# Desktop: the everyday screens\n`, `Every everyday screen of the frozen desktop prototype (${versions.desktop.version}) in every state, at 1440 × 900. A built screen looks like its pictures and behaves like its board. Long pages have more than one picture, top to bottom.\n`, `More desktop screens: [DESIGNED.md](DESIGNED.md) (flows, problems, rare cases) and [agents-more.md](agents-more.md) (the Agents board's own screens).\n`, '| State | What it shows | How to open it |', '|---|---|---|', "| Normal day | The seeded company mid-morning | Open any screen |", "| First visit | A new company with nothing set up | `project/Home.dc.html#new-company`, then the screen |", '| After hours | Friday evening, everyone gone | `project/Home.dc.html#after-hours`, then the screen |', '| Busy day | Agents only: a full day | `project/Agents.dc.html#go-busy-office` |', '| Night | Each state above in the dark theme (Mini mode has no Night theme) | The moon button in the top bar, then the state |\n', `${catalog.length} screens, ${total} screen states, ${files} pictures, ${popCount} pictured pop-ups and messages. A pop-up that is not pictured is still binding: open it in the prototype.\n`, 'Shared parts: [app shell pop-ups](screens/shell.md) · [motion clips](screens/motion.md).', ...boards.flatMap((b) => [`\n## ${boardTitle[b] ?? b}\n`, '| Screen | Id | States | Pop-ups | Issues |', '|---|---|---|---|---|', ...catalog.filter((s) => s.board === b).map((s) => `| [${cell(s.title)}](screens/${b.toLowerCase()}.md#${s.id}) | \`${s.id}\` | ${s.states.map((st) => STATE[st]).join(' · ')} | ${popups.get(s.id)?.length || '—'} | ${usedBy(s.id)} |`)])].join('\n'));

// Epic pages show the same pictures: bring each screen's section up to date.
const byScreen = new Map(catalog.map((s) => [s.id, s]));
const refresh = (text) => text.replace(/(<a id="i\d+-[\w-]+"><\/a>\n\n### .*\(`([\w-]+)`\)\n\n.*\n)([\s\S]*?)(?=\n<a id="|\n## |\n<!-- later|$)/g, (all, head, id, body) => {
  const s = byScreen.get(id);
  if (!s) return '';
  let out = body.replace(/#### (Normal day|First visit|After hours|Busy day|Night)(?: \(.*\))?\n\n(?:!\[.*\n?)+/g, (old, name) => {
    const st = Object.keys(STATE).find((k) => STATE[k] === name);
    return pictures.get(id)[st] ? `${block(s, st, pictures.get(id)[st], '####', '../../')}\n` : '';
  });
  const rows = popups.get(id) ?? [];
  out = out.replace(/#### Pop-ups and messages \(\d+\)[\s\S]*$/, rows.length ? `#### Pop-ups and messages (${rows.length})\n\n${opens(rows, '../../prototype/')}\n` : '');
  return `${head}${out}`;
});

const DESKTOP_GROUPS = { '01': 'When a company has more people than its plan allows', '02': 'Plans, paying and bills', '03': 'Parts every page shares, and Home', '04': 'Signing in and joining a company', '05': 'Guests, people and teams', '06': 'Chat, files, search and alerts', '07': 'The office and rooms', '08': 'Calls, huddles, notes and recordings', '09': 'Work, calendar and time', 10: 'Dina, AI credits and agents', 11: 'Phone browser and desktop app', 12: 'The Five apps, security and my account', 13: 'Monitoring', 15: 'Legal and launch', 16: 'Internal console', 17: 'Live alerts and Needs you', 18: 'From Free to Team, The Five HR beside Workplace, and the first steps', 19: 'Setup and the first days with both apps', 20: 'Help for customers: the chat, tickets, Slack notes and the status page' };
const PHONE_GROUPS = { ...DESKTOP_GROUPS, 11: 'The app on the phone', 14: 'Time off, attendance and pay', 17: 'Every page: first day, loading, slow, stuck, offline, not allowed', 18: 'Every action: waiting, done, failed, undo', 19: 'Before you are in: opening, sign in, joining', 20: 'Notifications', 21: 'Live bars and the lock screen', 22: 'The keyboard', 23: 'Needs you: every kind', 24: 'Live alerts from chat and agents', 25: 'The first days: Omar and Yousef, with both apps', 26: 'Only on the iPhone' };

const pages = (list, groups, kind, folder, back, open, pic) => {
  fs.mkdirSync(ROOT + folder, { recursive: true });
  for (const [g, title] of sorted(groups)) {
    const own = list.filter((x) => group(x.id) === g);
    if (!own.length) continue;
    const out = [`# ${Number(g)}. ${title}\n`, `[Back to the list](${back})\n`];
    for (const x of own) {
      out.push(`<a id="s${at(x.id)}"></a>\n`, `## ${x.id} ${x.title}\n`, `Open: \`${open(x)}\`. Issues: ${waiting(kind, x.id)}.\n`, '| State | Name in the link | Picture |', '|---|---|---|');
      for (const [st, name] of x.states) out.push(`| ${cell(name)} | \`${st}\` | [picture](${pic(x, st)}) |`);
      out.push('', x.states.map(([st, name]) => `<img src="${pic(x, st)}" alt="${x.id} ${name.replaceAll('"', '')}" title="${name.replaceAll('"', '')}" width="${kind === 'designed' ? 420 : 200}">`).join('\n'), '');
    }
    write(`${folder}/${g}.md`, out.join('\n'));
  }
};
const index = (list, groups, kind, folder) => sorted(groups).flatMap(([g, title]) => {
  const own = list.filter((x) => group(x.id) === g);
  if (!own.length) return [];
  return [`\n## ${Number(g)}. ${title}\n`, '| Screen | States | Issues |', '|---|---|---|', ...own.map((x) => `| [${x.id} ${cell(x.title)}](${folder}/${g}.md#s${at(x.id)}) | ${x.states.length} | ${waiting(kind, x.id)} |`)];
});
const count = (list) => list.reduce((n, x) => n + x.states.length, 0);

pages(designed, DESKTOP_GROUPS, 'designed', 'prototype/designed', '../DESIGNED.md', (x) => `project/${x.board}.dc.html#x-${x.id}:${x.states[0][0]}`, (x, st) => { picture(`prototype/screens/designed/${x.id}--${st}.webp`); return `../screens/designed/${x.id}--${st}.webp`; });
write('prototype/DESIGNED.md', ['# Desktop: designed screens, one by one\n', `${designed.length} screens and flows in ${count(designed)} states, drawn into the frozen desktop prototype (${versions.desktop.version}). The numbers are the same as in [docs/design-requests](../docs/design-requests/README.md) and in the issues.\n`, 'Open any state with its link: `project/<Board>.dc.html#x-<number>:<state>`, for example `project/Work.dc.html#x-9.4:ask`. The everyday screens (Home, Office, Chat and so on) are in [SCREENS.md](SCREENS.md). For scripts: [tools/designed.json](tools/designed.json).', ...index(designed, DESKTOP_GROUPS, 'designed', 'designed')].join('\n'));

write('prototype/agents-more.md', ['# Agents board: its own screens\n', `${agents.reduce((n, g) => n + g.states.length, 0)} more screens of the frozen Agents board. Open one with \`project/Agents.dc.html#go-<name>\`. The everyday Agents screens are in [screens/agents.md](screens/agents.md). For scripts: [tools/agents.json](tools/agents.json).\n`, ...agents.flatMap((g) => [`## ${g.group}\n`, `Issues: ${links.stories.filter((l) => l.agents?.includes(g.group)).map((l) => issue(l.number)).join(', ') || 'none yet'}\n`, '| Name in the link | Picture |', '|---|---|', ...g.states.map((s) => `| \`${s}\` | [picture](${picture(`prototype/screens/agents-more/${s}.webp`).replace('prototype/', '')}) |`), '', g.states.map((s) => `<img src="screens/agents-more/${s}.webp" alt="Agents ${s}" title="${s}" width="420">`).join('\n'), ''])].join('\n'));

for (const [kind, name, list] of [['android', 'Android', android], ['ios', 'iPhone', ios]]) {
  pages(list, PHONE_GROUPS, kind, `prototype/${kind}/pages`, '../SCREENS.md', (x) => `${kind}/index.html#${x.id}:${x.states[0][0]}`, (x, st) => { picture(`prototype/${kind}/screens/${x.id}--${st}.webp`); return `../screens/${x.id}--${st}.webp`; });
  write(`prototype/${kind}/SCREENS.md`, [`# ${name}: every screen and state\n`, `${list.length} screens in ${count(list)} states, from the frozen ${name} prototype.\n`, `Open any state with its link: \`${kind}/index.html#<number>:<state>\`, for example \`${kind}/index.html#17.1:off\`. For scripts: [../tools/${kind}.json](../tools/${kind}.json).\n`, `Android and iPhone use the same numbers for the same thing. Numbers 1 to 13 and 15 mean the same thing as on the desktop, with these exceptions: 3.7 to 3.11, 10.29 to 10.63, 11.3 and 11.6 to 11.10 are phone screens of their own. Groups 14 and 17 to ${kind === 'ios' ? '26' : '25'} are phone screens of their own too: 17 to 19 on the desktop are something else, and group 14 is not group 14 of the design requests.${kind === 'ios' ? ' Group 26 exists only on the iPhone.' : ''}`, ...index(list, PHONE_GROUPS, kind, 'pages')].join('\n'));
}

write('prototype/marketing/SCREENS.md', ['# Marketing site: every page\n', `${marketing.length} pages, each pictured at 1440 and at 393 wide, top to bottom.\n`, '| Page | File | Desktop | Phone | Issues |', '|---|---|---|---|---|', ...marketing.map((m) => { const n = m.file.replace('.html', ''); return `| ${m.title} | [\`${m.file}\`](${m.file}) | [picture](${picture(`prototype/marketing/screens/${n}--desktop.webp`).replace('prototype/marketing/', '')}) | [picture](${picture(`prototype/marketing/screens/${n}--phone.webp`).replace('prototype/marketing/', '')}) | ${waiting('marketing', m.file)} |`; })].join('\n'));

const arabic = json('prototype/tools/arabic.json');
write('prototype/ARABIC.md', ['# Arabic: every main screen\n', `${arabic.length} screens of the frozen prototypes in Arabic. Every other screen and state has its Arabic too: open it in the running prototype with the language on العربية. The words: [arabic/words.json](arabic/words.json). How they sound: [arabic/README.md](arabic/README.md).\n`, ...[['computer', 'Computer', 420], ['android', 'Android', 200], ['ios', 'iPhone', 200]].flatMap(([app, name, width]) => {
  const own = arabic.filter((x) => x.app === app);
  return [`## ${name}\n`, own.map((x) => `<img src="${picture(`prototype/screens/arabic/${app}-${x.id}.webp`).replace('prototype/', '')}" alt="${x.title.replaceAll('"', '')}" title="${x.title.replaceAll('"', '')}" width="${width}">`).join('\n'), ''];
})].join('\n'));

const show = (kind, ids, to) => (ids ?? []).map((id) => {
  if (kind === 'marketing') return `[${byId.marketing.get(id).title}](${to}prototype/marketing/${id})`;
  return `[${id}](${to}prototype/${kind === 'designed' ? 'designed' : `${kind}/pages`}/${group(id)}.md#s${at(id)})`;
}).join(', ');
const desk = (l, to) => [show('designed', l.designed, to), ...(l.agents ?? []).map((g) => `[Agents: ${g}](${to}prototype/agents-more.md#${anchor(g)})`)].filter(Boolean).join(', ');
const table = ['<!-- frozen-screens -->', '## Frozen screens per story\n', 'Every number opens the page with all its states and pictures. Desktop numbers are extra to the everyday screens in the table above.\n', '| Story | Desktop | Android | iPhone | Marketing |', '|---|---|---|---|---|', ...links.stories.filter((l) => ['designed', 'agents', 'android', 'ios', 'marketing'].some((k) => l[k]?.length)).map((l) => `| ${issue(l.number)} ${cell(l.title)} | ${desk(l, '../') || '—'} | ${show('android', l.android, '../') || '—'} | ${show('ios', l.ios, '../') || '—'} | ${show('marketing', l.marketing, '../') || '—'} |`), '<!-- /frozen-screens -->', ''].join('\n');
const map = read('docs/ISSUE-SCREENS.md').replace(/<!-- frozen-screens -->[\s\S]*?<!-- \/frozen-screens -->\n+/, '');
write('docs/ISSUE-SCREENS.md', map.replace('## Screens without a story', `${table}\n## Screens without a story`));

const old = json('docs/ISSUE-SCREENS.json').filter((x) => !x.added_with_frozen_prototypes);
const linked = new Map(links.stories.map((l) => [l.old ?? l.number, l]));
const extra = (l) => ({ issue: l.number, designed: l.designed ?? [], agents: l.agents ?? [], android: l.android ?? [], ios: l.ios ?? [], marketing: l.marketing ?? [] });
const known = new Set(old.map((x) => x.number));
write('docs/ISSUE-SCREENS.json', JSON.stringify([...old.map((x) => ({ ...x, issue: here(x.number), ...(linked.has(x.number) ? extra(linked.get(x.number)) : {}) })), ...links.stories.filter((l) => !known.has(l.old ?? l.number)).map((l) => ({ number: l.number, title: l.title, type: 'story', added_with_frozen_prototypes: true, screens: l.everyday ?? [], ...extra(l) }))], null, 1));

const parts = (l, to) => [['Desktop', desk(l, to)], ['Android', show('android', l.android, to)], ['iPhone', show('ios', l.ios, to)], ['Marketing', show('marketing', l.marketing, to)]].filter(([, s]) => s).map(([t, s]) => `${t} ${s}`).join(' · ');
const later = { E7: (n) => n >= 155 && n <= 165, E9: (n) => (n >= 167 && n <= 174) || (n >= 253 && n <= 258), E12: (n) => n >= 246 && n <= 252 };
for (const f of fs.readdirSync(`${ROOT}docs/epics`)) {
  const text = refresh(read(`docs/epics/${f}`)).replace(/^\*\*Frozen screens:\*\*.*\n\n/gm, '').replace(/\n<!-- later-stories -->[\s\S]*?<!-- \/later-stories -->\n?/, '');
  const own = text.replace(/^(## \[#(\d+)\]\(.*)\n\n/gm, (line, head, n) => {
    const l = links.stories.find((s) => s.number === Number(n));
    return l && parts(l, '../../') ? `${head}\n\n**Frozen screens:** ${parts(l, '../../')}\n\n` : line;
  });
  const clean = own.replace(/(\*\*Frozen screens:\*\* .*\n\n)No prototype screen: .*\n\n/g, '$1');
  const more = links.stories.filter((l) => later[f.replace('.md', '')]?.(l.number) || l.epic === f.replace('.md', ''));
  write(`docs/epics/${f}`, more.length ? `${clean.trimEnd()}\n\n<!-- later-stories -->\n## Stories with their frozen screens\n\n${more.map((l) => `- ${issue(l.number)} ${l.title}: ${parts(l, '../../')}`).join('\n')}\n<!-- /later-stories -->` : clean);
}

for (const f of fs.readdirSync(`${ROOT}docs/design-requests`).filter((x) => /^\d/.test(x))) {
  const text = read(`docs/design-requests/${f}`).replace(/^\*\*Frozen design:\*\*.*\n\n/gm, '');
  write(`docs/design-requests/${f}`, text.replace(/^### (\d+\.\d+) .*\n\n/gm, (line, id) => {
    const phone = links.requests14[id];
    const note = phone ? (phone.length ? `Android ${show('android', phone, '../../')}. iPhone ${show('ios', phone.filter((x) => byId.ios.has(x)), '../../') || 'has its own way: see the iPhone list'}.` : 'not drawn yet.') : !links.notDrawn[id] && byId.designed.has(id) ? `${show('designed', [id], '../../')} in ${byId.designed.get(id).states.length} states. Build exactly that.` : (links.notDrawn[id] ?? 'not drawn yet.');
    return `${line}**Frozen design:** ${note}\n\n`;
  }));
}
console.log(`Desktop ${designed.length}/${count(designed)}, Android ${android.length}/${count(android)}, iPhone ${ios.length}/${count(ios)}, marketing ${marketing.length}, stories ${links.stories.length}`);
