// First steps: one welcome, then one short list on Now. Each step says why in one line. Only the next one has a button. A step is done by doing it.
// The welcome waits 3 seconds on Now. Every way out opens the account and lights "Tour with Dina", which carries on or starts again.
{
  // who is looking: own = owner with Workplace, both = owner with both apps, emp = employee with The Five HR, solo = employee without it (or before check in is ready)
  const mk_ = () => !S.wk && S.co[0] === 'n', kind = () => (S.wk ? S.wk.g || 'own' : mk_() ? 'own' : 'solo'), mineIn = (id) => (chat(id)?.ms || []).filter((m) => m.by === S.me).length, far = () => (window.CKC && CKC() ? !CKC().ckof : false);
  const myPj = () => Object.values(S.pj || {}).filter((p) => p.lead === S.me).length; // only what this person made
  const hello = (w) => ({ id: 'hello', t: 'Say hello in #general', w, b: 'Open chat', go: () => { push('thread', { id: 'general' }); setTimeout(() => $('#in-general')?.focus(), 520); }, ok: () => mineIn('general') > (S.steps?.h0 || 0) });
  const HI = 'It is the first thing your team reads when they join.', nx = (id, s) => () => WEB.show(id, s);
  // add a task, then press Start on it: one step, the button changes by itself
  const old = (t) => (S.steps?.tt || []).includes(t.id), next1 = () => openMine().find((t) => !old(t)), timed = () => mine().some((t) => !old(t) && (S.timer?.id === t.id || S.logged[t.id])), TASK = (w) => { const m = next1(); return { id: 'task', t: 'Do a task with the timer', w, b: m ? 'Start the timer' : 'Add a task', go: () => { goTab('work'); S.tw = 'me'; on.wtab('tasks'); if (m) setTimeout(() => { push('task', { id: m.id }); if (S.timer?.id !== m.id) on.timer(m.id); }, 420); else setTimeout(() => on.addtask(), 420); }, ok: timed }; };
  const PROJ = (t, w) => ({ id: 'project', t, w, b: 'Make one', go: () => { goTab('work'); on.wtab('projects'); setTimeout(() => on.newproj(), 420); }, ok: () => myPj() > (S.steps?.p0 || 0) });
  const DAY = 'Your team sees that you are here.', CHECK = { id: 'check', t: 'Check in', w: 'It starts your day, and HR counts the hours.', b: 'Check in', go: () => WEB.show('25.12', CKS()) }, MEET = { id: 'meet', t: 'Walk into the Meeting room', w: 'You talk by walking over. No links to send.', b: 'Open office', go: () => { goTab('office'); setTimeout(() => on.room('meet'), 420); }, ok: () => S.loc === 'meet' && !S.steps.m0 };
  // the badges: one clay picture for each step, grey until the person really did it. Same pictures as on the computer
  const BD = { people: 'email', team: 'flag', hello: 'chatting', meet: 'idle', project: 'rocket', task: 'watch', check: 'done', hr: 'done', give: 'baton', report: 'report', setup: 'plan' }, WON = { people: 'First teammate invited', team: 'First team made', hello: 'First message sent', meet: 'First room joined', project: 'First project open', task: 'First timer running', check: 'First check in done', hr: 'First check in done', give: 'First task given', report: 'Report day set', setup: 'Setup finished' }, bdg = (id, c = '') => `<i class="bdg ${c}"><img src="assets/k-${BD[id]}.webp" alt=""></i>`;
  const LEAD = (first) => [first, hello(DAY), PROJ('Start a project for your team', 'You lead it, so you see its time and reports.'),
    { id: 'give', t: 'Give someone a task', w: 'They get it at once, with the day it is due.', b: 'Give a task', go: () => { goTab('work'); on.wtab('tasks'); setTimeout(() => { on.addtask(); S.nt.who = team()[0]; sync(); }, 420); }, ok: () => (S.fresh || []).filter((t) => t.by === S.me && t.who !== S.me).length > (S.steps?.f0 || 0) },
    { id: 'report', t: 'Pick your report day', w: 'Once a week: work done, and time from the timer.', b: 'Open Reports', go: () => { goTab('work'); on.wtab('reports'); }, ok: () => !!S.sched }];
  const L_ = {
    own: () => [{ id: 'people', t: 'Invite your first teammate', w: 'One person is enough to start.', b: 'Invite', ...(mk_() ? { go: () => { push('teams'); setTimeout(() => on.inv1(), 420); }, ok: () => (S.steps?.inv || []).length > 0 } : { go: nx('25.1', 'inv') }) }, hello(HI), MEET,
      PROJ('Make your first project', 'So everyone can see who does what.'), TASK('You see how long the work really takes.')],
    // the last step has two halves: set it up in The Five HR, then check in with the same button the team uses
    both: () => [{ id: 'team', t: 'Make your first team', w: 'Your people are here from The Five HR. Put them in a team.', b: 'Make a team', go: () => { push('teams'); setTimeout(() => on.tmnew(), 420); }, ok: () => S.tms.L.length > (S.steps?.t0 || 0) }, hello(HI),
      PROJ('Make your first project', 'So everyone can see who does what.'), TASK('Check in counts the day. The timer counts one task.'),
      S.steps?.hron ? { id: 'hr', t: 'Check in yourself', w: 'Your team checks in and out with this same button.', b: 'Check in', go: () => WEB.show('25.6', far() ? 'live' : 'oface') } : { id: 'hr', t: 'Set up check in', w: far() ? 'Turn on the face check in The Five HR.' : 'Turn on the face check and print the door code in The Five HR.', b: 'Set up', go: nx('25.6', 'setup') }],
    emp: () => (S.wk?.lead ? LEAD(CHECK) : [CHECK, hello(DAY), TASK('Check in counts your day. The timer counts one task.')]),
    solo: () => (S.wk?.lead ? LEAD(MEET) : [MEET, hello(DAY), TASK('The timer shows how long the work takes.')])
  };
  const list = () => { const D = S.steps || {}, A = L_[kind()](); if (D.stop) A.unshift({ id: 'setup', t: 'Finish setup', w: `You stopped at step ${D.stop} of 5.`, b: 'Continue', seen: 1, go: nx('2.3', 'free') }); A.forEach((x) => { x.done = !!D[x.id]; }); return { A, n: A.filter((x) => x.done).length, nx: A.find((x) => !x.done && !D.skp?.[x.id]) }; };
  const HEAD = { own: 'First steps', both: 'Start with both apps', emp: 'Your first day', solo: 'Your first day' };

  // ---------- the list on Now ----------
  const card = () => { const { A, n, nx: n0 } = list(), all = n === A.length, nx = n0 || A.find((x) => !x.done);
    return `<section class="gdc c-lilac in" data-k="gdc" aria-label="${HEAD[kind()]}"><header><img src="assets/dina-${all ? 'celebrate' : kind() === 'both' ? 'both' : 'wave'}.webp" alt=""><div class="lt"><h2>${all ? 'All done' : HEAD[kind()]}</h2><small>${n} of ${A.length} done</small></div>${btn(all ? 'Close' : 'Hide', 'gdhide', 'text sm')}</header><div class="gdp">${wavy(n / A.length)}</div>${A.map((x, k) => `<div class="gdr ${x.done ? 'ok' : ''} ${x === nx ? 'nx' : ''}" data-k="gd${x.id}">${bdg(x.id, x.done ? 'on' : x === nx ? 'aim' : '')}<div class="lt"><b>${x.done ? WON[x.id] : x.t}</b>${x === nx ? `<small>${x.w}</small>${btn(x.b, `gdo:${x.id}`, 'cta sm')}` : ''}</div>${x.done ? ic('check') : x !== nx && S.steps.skp?.[x.id] ? btn('Do it', `gdo:${x.id}`, 'tonal sm') : ''}</div>`).join('')}</section>`; };
  window.GD = { WON, md: (id, how) => { const A = list().A, n = A.filter((x) => x.done).length; return `<span class="gmd" role="img" aria-label="${n} of ${A.length} badges">${A.map((x) => bdg(x.id, `${x.done ? 'on' : ''} ${x.id === id ? how : ''}`)).join('')}</span>`; }, list, m: next1, on: () => newCo() && !!S.steps && !S.steps.hid, card: () => (GD.on() ? card() : ''), kind };
  const run = (x) => { if (x) WALK.start(x); };
  on.gdo = (id) => WALK.start(list().A.find((x) => x.id === id), 1);
  on.gdhide = () => { S.steps.hid = 1; GD.out(); };
  // every way out ends in the account, with the light on this row
  GD.out = () => { Object.assign(S.steps, { off: 1, hi: 0, cur: '', bk: '' }); popAll(true); goTab('now'); sync(); setTimeout(() => { if (!newCo() || !S.steps) return; on.account(); S.steps.out = Date.now(); }, still ? 60 : 360); };
  GD.row = (lead) => { if (!newCo() || !S.steps) return ''; const { A, n } = list(); return li({ k: 'gdtour', lead, t: 'Tour with Dina', s: n === A.length ? 'See it again' : `${n} of ${A.length} done`, a: 'gdtour', end: ic('chevron_right') }); };
  on.gdtour = () => { const g = S.steps; Object.assign(g, { hid: 0, off: 0, out: 0, hi: 0, skp: {} });
    if (list().A.every((x) => x.done)) { const keep = ['check', 'hr', 'setup', 'report']; list().A.forEach((x) => { if (!keep.includes(x.id)) g[x.id] = 0; }); Object.assign(g, { fin: 0, v: {}, gl: {}, inv: [], t0: S.tms.L.length, p0: myPj(), h0: mineIn('general'), f0: (S.fresh || []).filter((t) => t.by === S.me && t.who !== S.me).length, m0: S.loc === 'meet', tt: mine().filter((t) => S.timer?.id === t.id || S.logged[t.id]).map((t) => t.id) }); }
    popAll(true); goTab('now'); sync(); setTimeout(() => run(list().nx), still ? 60 : 300); };
  // done by doing it: one line, and the way to the next one
  setInterval(() => { if (!GD.on() || S.gate || S.locked || $('#over .ov')) return; const { A } = list(), hit = A.filter((x) => !x.done && x.ok && x.ok()); if (!hit.length) return; hit.forEach((x) => { S.steps[x.id] = 1; }); sync(); if (!S.steps.wk || S.steps.off) GD.say(); }, 600);
  GD.say = () => { const z = list().nx; if (tab === 'now' && !pageTop()) return; document.activeElement?.blur?.(); setTimeout(() => snack(z ? `Next: ${z.t}` : 'All first steps are done', z ? z.b : '', () => { popAll(true); run(z); }), 420); };

  // ---------- the one welcome ----------
  const MAP = () => [['desk', 'butter', 'Workplace', 'Office and calls, chat, projects'], ['sync', 'lilac', 'In both', 'Your people, time off, check in'], [0, 0, 'The Five HR', 'Payroll, hiring, contracts']].map((r, k) => `<div class="gdm in" style="--i:${k + 2}">${r[0] ? tile(r[0], r[1], 'cookie7', 44) : '<span class="hric"><i></i></span>'}<div class="lt"><b>${r[2]}</b><small>${r[3]}</small></div></div>`).join('');
  GD.hi = (map) => { const k = kind(), f = me().f, co = COS[S.co][0], n = ['', '', '', 'Three', 'Four', 'Five', 'Six'][list().A.length], T = { own: [`Welcome to ${co}, ${f}`, `${n} small wins and your team can start.`, 'wave'], both: [`${f}, your two apps are ready`, 'They share your people, time off and check in.', 'both'], emp: [`Welcome to ${co}, ${f}`, S.wk?.lead ? `${n} small wins, then your team can start.` : `${n} small wins and your first day has begun.`, 'wave'] }, t = map ? ['Two apps, one company', 'What you change in the middle changes in both.', 'both'] : T[k === 'solo' ? 'emp' : k];
    if (!map) S.steps.hi = 1; const o = sheet(() => `<div class="gdh"><img src="assets/dina-${t[2]}.webp" alt=""><h1>${t[0]}</h1><p>${t[1]}</p>${k === 'both' ? `<div class="gdms">${MAP()}</div>` : ''}<div class="gdb">${map ? btn('Got it', 'back', 'cta big') : btn('Not now', 'back', 'tonal big') + btn('Start', 'gdstart', 'cta big')}</div></div>`, { cls: 'gds' }); o.hi = !map; };
  // Now fades in complete, 3 quiet seconds pass on it, then she comes. Whoever goes somewhere first gets those seconds when they are back
  let t0 = 0; GD.soon = () => { S.steps.hi = 2; S.steps.v = {}; t0 = 0; };
  setInterval(() => { const g = S.steps; if (!newCo() || !g) return; if (g.m0 && S.loc !== 'meet') g.m0 = 0; if (g.hi === 1 && !stack.some((o) => o.hi)) { g.hi = 0; GD.out(); return; } if (g.hi !== 2) return; if (tab !== 'now' || top_() || S.gate || S.locked || S.shade) t0 = 0; else if (!t0) t0 = Date.now(); else if (Date.now() - t0 >= (still ? 3000 : 3650)) GD.hi(); }, 200);
  let calm = 0; GD.calm = () => { const w = $('#win'); clearTimeout(calm); w.classList.add('calm', 'calm0'); calm = setTimeout(() => { w.classList.remove('calm'); calm = setTimeout(() => w.classList.remove('calm0'), 800); }, still ? 0 : 80); };
  on.gdstart = () => { S.steps.hi = 0; closeOver(); setTimeout(() => run(list().nx), 260); };
  on.gdmap = () => GD.hi(1);
}
