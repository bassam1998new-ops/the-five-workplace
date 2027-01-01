// The first day of the AI agents, for a new company. The office is dark, Dina turns the lights on, says who she is and asks one question.
// Then she walks with the owner on the real Agents page: every step is a real button and ends with something you can see.
// Uses the card, the bubble and the light of walk.js. The place is kept in S.ax.first. Only the owner sets this up, everyone else can ask for it.
{
  const NAME = { nova: 'Nova', rio: 'Rio', sage: 'Sage', atlas: 'Atlas', penn: 'Penn', forge: 'Forge' }, JK = ['mkt', 'sales', 'sup', 'res', 'write', 'web'], F = () => S.ax.first || (S.ax.first = {}), W = WALK, chev = ic('chevron_right');

  // ---------- who works here: a new company starts with Dina, then only the people it hired ----------
  const BASE = ['dina', 'nova', 'sage', 'atlas', 'forge'], O0 = Object.fromEntries(BASE.map((k) => [k, AG[k]]));
  const fit = () => { const nw = newCo(), hg = S.ax.hg || {}, L = nw ? (F().hire || ['dina']).filter((k) => S.ax.a[k]) : BASE;
    BASE.forEach((k) => { const v = nw && hg[k] ? hg[k] : AG[k]?.hg || !AG[k] ? O0[k] : AG[k]; if (nw || AG[k]) Object.defineProperty(AG, k, { enumerable: L.includes(k), writable: true, configurable: true, value: v }); });
    Object.keys({ ...AG, ...hg }).forEach((k) => { if (BASE.includes(k)) return; if (nw && hg[k] && L.includes(k)) AG[k] = hg[k]; else if (nw || AG[k]?.hg) delete AG[k]; }); };
  const crew_ = () => Object.keys(AG).filter((x) => x !== 'dina' && !S.ax.a[x]?.off), nm1 = () => AG[crew_()[0]]?.n || 'Nova', and = (L) => (L.length < 2 ? L[0] || '' : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`);
  const add = (id, g) => { if (!newCo()) return; g.hg = 1; S.ax.hg = { ...S.ax.hg, [id]: g }; F().hire = [...new Set([...(F().hire || ['dina']), id])]; fit(); };
  const hire = (k) => { const J = AXK.JOB[k], id = J[2], a = JSON.parse(JSON.stringify(S.ax.a.sage)); a.skills = [...a.skills.slice(0, 3), ...J[4]]; const g = { n: NAME[id], r: J[0], c: J[3], s: 'cookie9', cast: id, pic: `hero-${id}`, desk: `desk-${id}` }; axAdd(id, g, a); add(id, g); };
  const role = (a) => Object.keys(AXK.JOB).find((k) => AXK.JOB[k][0] === AG[a]?.r) || 'own';

  // ---------- who fits a job, and how Dina splits a big one: only between people who are really here ----------
  const RX = { mkt: /post|campaign|launch|linkedin|\bads?\b|instagram/i, sales: /email|offer|follow|lead|deal|buyer/i, sup: /refund|help|answer|reply|support|upset/i, res: /compare|research|find|rival|market|price/i, write: /blog|story|article|text|report|copy/i, web: /site|link|page|web|bug|form/i, hr: /leave|onboard|payroll|hire/i, fin: /invoice|expense|budget|bill/i };
  const best = (t) => { const L = crew_(); if (!L.length) return 'dina'; const s = L.map((a) => [a, (t.match(new RegExp(RX[role(a)]?.source || '$^', 'gi')) || []).length]).sort((a, b) => b[1] - a[1]); return s[0][1] || L.length < 2 ? s[0][0] : 'dina'; };
  const big = (t) => crew_().length > 1 && (/\b(plan|launch week|everything|campaign)\b/i.test(t) || crew_().filter((a) => RX[role(a)]?.test(t)).length > 1);
  const PART = { mkt: ['Posts', 'Writes the posts'], sales: ['Email', 'Writes the email'], sup: ['Help page', 'Writes the help page'], res: ['Facts', 'Finds the facts'], write: ['Long text', 'Writes the long text'], web: ['Website', 'Checks the website'], hr: ['People', 'Looks at the people side'], fin: ['Costs', 'Counts the costs'], own: ['First draft', 'Makes a first draft'] };
  const parts = (t) => { const L = crew_(), hit = L.filter((a) => RX[role(a)]?.test(t)); return (hit.length > 1 ? hit : L).slice(0, 3).map((a) => [a, PART[role(a)][1]]); };
  const EX = { mkt: '3 LinkedIn posts about our launch for our customers, short and friendly', sales: 'A follow-up email to people who asked for a price, two lines', sup: 'A help page about refunds for new customers, step by step', res: 'Compare 3 rival prices for me on one page, cheapest first', write: 'A blog post about our new feature for customers, in simple words', web: 'Check our site for broken links and show me the list first', own: 'One page about our company for new customers, in simple words' };
  const EX2 = () => { const N = { mkt: '3 posts', sales: 'one short email', sup: 'a help page', res: 'a list of rivals', write: 'a blog post', web: 'a check of our site', hr: 'a plan for the team', fin: 'a small budget', own: 'one page of text' }; return `Plan our launch week: ${and(crew_().slice(0, 3).map((a) => N[role(a)]))} for our customers`; };
  Object.assign(RESX, {
    a_mkt: { kind: 'text', langs: { en: ['3 posts about the launch', ['1. We open on 12 January. One place for your whole project.', '2. Tired of ten tools? Bring your work here. The first month is free.', '3. Three days to go. What should we show you first?']] } },
    a_sales: { kind: 'mail', act: 'send', to: 'People who asked for a price', sub: 'The price you asked for', L: ['Hello,', 'It is $20 a month, and the first month is free.', 'Shall we talk on Tuesday?'] },
    a_mail: { kind: 'mail', act: 'send', to: 'Our customers', sub: 'We open on 12 January', L: ['Hello,', 'We open on 12 January, one place for your whole project.', 'The first month is free. Shall we show you around?'] },
    a_sup: { kind: 'text', langs: { en: ['How to get your money back', ['1. Open your order and press Refund.', '2. Tell us why. One line is enough.', '3. The money is back in 5 days.']] } },
    a_res: { kind: 'table', G: [['Rival', 'Per person', 'Agents'], ['Papertrail', '$9', 'No'], ['Northdesk', '$12', 'Yes'], ['Loopwork', '$19', 'Yes']], best: 1 },
    a_write: { kind: 'text', langs: { en: ['Our new feature, in simple words', ['You asked for one place to see all your work.', 'Now you have it. Open the app and everything is there.', 'It is free for every customer from 12 January.']] } },
    a_web: { kind: 'table', G: [['Link', 'Page', 'Works'], ['Contact', 'Home', 'No'], ['Prices', 'Footer', 'No'], ['About', 'Home', 'Yes']] }
  });
  const vague = (t) => { const s = t.trim(); return s.split(/\s+/).length < 5 || !/\b(for|to)\b/i.test(s); };

  // ---------- the steps ----------
  const LV = [['new', 'New', 'Start with one teammate', 'dina-wave', 'sky'], ['mid', 'Normal', 'Run a small team', 'dina-team', 'mint'], ['pro', 'Advanced', 'Work that runs by itself', 'dina-tablet', 'peach']];
  const ORD = { new: ['hire', 'job', 'watch', 'check', 'free'], mid: ['hire', 'job', 'check', 'apps', 'free'], pro: ['hire', 'job', 'check', 'week', 'cred', 'key'] };
  const two = () => (F().lv || 'new') !== 'new', job1 = () => S.jobs.find((j) => isNeed(j)) || S.jobs.find((j) => j.st === 'work') || S.jobs[0];
  const home = (t = 'office') => { popAll(true); closeOver(); goTab('agents'); S.atab = t; const b = $('.t-agents .body'); if (b) b.scrollTop = 0; }, desk = (a) => `.ax-dk[data-k="${a}"]`;
  const tab_ = (t) => () => S.atab === t, val = (q) => W.val(q), txt = () => S.gt?.t || '', onP = (n) => () => pageTop()?.name === n;
  const row_ = (k) => `[data-a="agp:${crew_()[0]}:${k}"]`;
  // pts: [0 page, 1 sheet][part, line, when, {h: words to fill in, y: button, f: what it does}]. The first one that fits is where she sits
  const STEP = {
    hire: () => { const n = crew_().length, m = S.mk, g = AG[m?.born] || m?.g, on_ = onP('agnew'); return { t: two() ? 'Hire two teammates' : 'Hire your first teammate', s: 'Hire', ok: n >= (two() ? 2 : 1) && !(on_() && !(m?.on?.s > 4)), go: home, d: [n > 1 ? `${and(crew_().map((a) => AG[a].n))} are in` : `${nm1()} is in`, 'You can hire more people any time.'], pts: [
      [0, '.mkj', 'Pick the help you need most. I set up the rest to fit the job.', () => on_() && m?.i === 1 && !m.jp],
      [0, '.foot2 .btn', `${g?.n} fits this job. Change anything you like.`, () => on_() && m?.i > 0 && m.i < 6, { y: 'Go to the end', f: () => on.mkto(6) }],
      [0, '.foot2 .btn', `This is ${g?.n}. The name and the look are yours to change.`, () => on_() && !m?.i, { y: 'Go to the end', f: () => on.mkto(6) }],
      [0, '[data-a="mkcrew"]', `${g?.n} is ready. Bring ${g?.n} to the crew.`, () => on_() && m?.i === 6],
      [0, '.foot2', 'One more teammate, then the first job.', () => on_() && m?.on?.s > 4, { y: 'Hire one more', f: () => { home(); setTimeout(() => on.mknew(), 420); } }],
      [0, '.ax-new', n ? 'One more. Press + again.' : 'This place is free. Press + to hire someone.', () => !pageTop() && S.atab === 'office']] }; },
    job: () => ({ t: two() ? 'Give a job for two' : 'Give the first job', s: 'Give a job', ok: S.jobs.length > 0, go: home, d: S.jobs.length > 1 ? ['They work at the same time', 'You see everything they do, right here.'] : ['The job is given', 'It is real work, not a test.'], pts: [
      [1, '#gtt', 'Write it like you ask a person: what, for whom, and how.', () => !txt().trim(), { h: ex() }],
      [1, '#gtt', 'Too open. Say what it is, for whom, and how it should look.', () => vague(txt()), { h: ex() }],
      [1, '[data-a="gtgo"]', S.gt?.all ? 'This is my plan: who does which part. Say yes and they start.' : `${AG[S.gt?.ag || best(txt())]?.n} ${S.gt?.ag ? 'can do it' : 'is the best fit'}. Press here to start.`, () => 1],
      [0, '.ax-ask', two() ? 'Ask here. I split a big job between them.' : 'Ask here. Every job starts in this box.', () => !pageTop() && S.atab === 'office']] }),
    watch: () => { const j = job1(), n = AG[j?.ag]?.n; return { t: 'Look over the shoulder', s: 'Look inside', go: home, d: ['That is live work', 'You can look, talk or stop it at any time.'], pts: [
      [1, '[data-a^="axpkgo"]', 'Press here to see the work.', () => 1],
      [0, '.ax-tk', 'Press the work to see it live.', onP('thread')],
      [0, '.ax-lp', 'This is written right now.', onP('watch'), { y: 'Got it' }],
      [0, desk(j?.ag), `Press ${n} to see the work while it is written.`, () => !pageTop() && S.atab === 'office']] }; },
    check: () => { const j = job1(), n = AG[j?.ag]?.n, rd = j && isNeed(j), dn = S.jobs.length && !S.jobs.some((x) => x.st !== 'done' && !x.back), bk = S.jobs.some((x) => x.back); return { t: 'Check the work', s: 'Check the work', ok: dn, go: home, d: bk ? ['You sent it back', 'They fix it from your words and bring it again.'] : ['Approved', 'Good work earns points, and points open more freedom.'], pts: [
      [1, '[data-a^="axpkgo"]', rd ? 'It is ready. Press here.' : `${n} is still working.`, () => 1],
      [0, '.foot2', 'Read it first. Names, prices and days are where AI slips.', onP('result')],
      [0, '[data-a^="rescheck"]', 'It is ready. Press here.', () => onP('watch')() && rd],
      [0, '.ax-tk', rd ? 'It is ready. Press it.' : `${n} is still working.`, onP('thread')],
      [0, '[data-a="axthru"]', 'The work is ready. Nothing leaves the company until you say yes.', () => !pageTop() && S.atab === 'office' && rd],
      [0, desk(j?.ag), `${n} is still working. It takes a few seconds.`, () => !pageTop() && S.atab === 'office' && !rd],
      [0, '', `${n} is still working. It takes a few seconds.`, () => onP('watch')() && !rd]] }; },
    free: () => ({ t: 'Decide what needs your yes', s: 'Freedom', go: () => { home('team'); S.tm = crew_()[0]; }, d: ['You are the boss', 'Nothing leaves the company until you say yes.'], pts: [
      [0, '.sel', 'Everyone starts here and shows you every step. More freedom opens with good work.', () => onP('agset')() && pageTop().p?.k === 'free', { y: 'Got it' }],
      [0, row_('free'), 'Freedom is what they may do without asking. Press it.', () => !pageTop() && S.atab === 'team']] }),
    apps: () => ({ t: 'See where your apps connect', s: 'Your apps', go: () => home('tools'), d: ['Your apps wait here', 'Connect one when you need it.'], pts: [
      [0, '[data-a="open:appd:slack"]', 'One sign in opens it. They only read, until you allow more.', () => onP('tool')() && pageTop().p?.id === 'conn', { y: 'Got it' }],
      [0, '[data-a="open:tool:conn"]', 'Slack, Drive and more connect here. Press it.', () => !pageTop() && S.atab === 'tools']] }),
    key: () => ({ t: 'Bring your own AI', s: 'Your own AI', go: () => home('tools'), d: ['Your AI can work here too', 'With your own key, the work uses your own plan.'], pts: [
      [0, '[data-a="open:brain:claude"]', 'Already pay for Claude or ChatGPT? Press one and add your key.', () => onP('tool')() && pageTop().p?.id === 'brains', { y: 'Maybe later' }],
      [0, '.fld', 'With your own key, the work uses your own plan.', () => onP('brain')(), { y: 'Got it' }],
      [0, '[data-a="open:tool:brains"]', 'Everyone thinks with The Five AI now. Press Brains.', () => !pageTop() && S.atab === 'tools']] }),
    week: () => ({ t: 'Plan work that repeats', s: 'Weekly work', ok: S.ax.sched.length > 0, go: () => { home('tasks'); S.atk = 'sched'; }, d: ['It runs by itself now', 'It still waits for your yes.'], pts: [
      [0, '#scx', 'What should come back by itself?', () => onP('schnew')() && !val('#scx'), { h: 'Week report: what we finished this week and what comes next' }],
      [0, '[data-a="scgo"]', 'Pick when it comes, then plan it.', () => onP('schnew')()],
      [0, '[data-a="scnew"]', 'Work that repeats starts here. Press it.', () => !pageTop() && S.atab === 'tasks']] }),
    cred: () => ({ t: 'Set what a day may cost', s: 'Daily cost', go: () => { home('team'); S.tm = crew_()[0]; }, d: ['The day has a limit', `${nm1()} stops there until tomorrow.`], pts: [
      [0, '.ax-lm', `Press plus or minus. At the limit ${nm1()} stops until tomorrow.`, () => onP('agset')(), { y: 'Got it' }],
      [0, row_('set'), 'What a day may cost is in Settings. Press it.', () => !pageTop() && S.atab === 'team']] })
  };
  const ex = () => (two() && crew_().length > 1 ? EX2() : EX[crew_()[0] ? role(crew_()[0]) : 'own']);
  const ids = () => ORD[F().lv || 'new'], isOk = (k) => !!F().dn?.[k] || !!STEP[k]().ok, nx_ = () => ids().find((k) => !isOk(k) && !F().sk?.[k]);
  const run = (k) => { const f = F(); W.look = ''; f.on = 1; f.out = 0; f.bk = ''; f.cur = k; W.ask = 0; W.at = Date.now(); S.hud = null; STEP[k]().go(); sync(); };
  const mark = (k) => { F().dn = { ...F().dn, [k]: 1 }; }, skip = (k) => { const f = F(); f.sk = { ...f.sk, [k]: 1 }; f.cur = ''; f.bk = k; f.no = 1; closeOver(); sync(); };
  const halt = () => { const f = F(); Object.assign(f, { on: 0, cur: '', bk: '', cd: 3, met: 1, out: Date.now() }); W.ask = 0; home(); sync(); setTimeout(() => scr($('.t-agents .awl')), 120); };
  const all_ = () => ids().every(isOk), done_ = () => { const f = F(); Object.assign(f, { on: 0, cur: '', bk: '', fin: 1 }); home(); party(); sync(); setTimeout(() => sheet(() => { const N = crew_().map((a) => AG[a].n); return `<div class="gdh"><img src="assets/dina-celebrate.webp" alt=""><h1>Your AI team is ready</h1><p>${N.length ? `${and(N)} ${N.length > 1 ? 'know' : 'knows'} what to do. ` : ''}When you are not sure, ask me.${all_() ? '' : ' What you skipped waits in the office.'}</p><div class="gdb">${btn('Done', 'back', 'tonal big')}${btn('Give a job', 'awjob', 'cta big')}</div></div>`; }, { cls: 'gds' }), 380); };
  on.awjob = () => { closeOver(); setTimeout(() => on.givetask(), 260); };
  on.awstep = (k) => { const f = F(); if (F8.none()) k = 'hire'; else if ((k === 'watch' || k === 'check') && !S.jobs.length) k = 'job'; if (!f.lv && !F8.none()) Object.assign(f, { lv: 'new', met: 1, lit: 1, cd: 3 }); if (!f.lv) { f.met = 0; f.lit = 1; f.rdy = 1; f.want = k; f.out = 0; sync(); const b = $('.t-agents .body'); if (b) b.scrollTop = 0; return; } f.sk = { ...f.sk, [k]: 0 }; run(k); };
  on.awx = () => { F().x = 1; sync(); snack('Hidden', 'Undo', () => { F().x = 0; sync(); }); };
  const list = () => { const f = F(); if (!newCo() || !F8.can() || !f.met || f.on || f.x || all_()) return ''; const L = ids(), n = L.filter(isOk).length, c = ['mint', 'peach', 'sky', 'butter', 'lilac', 'lime']; return `<section class="awl" data-k="awl"><div class="wx-h3"><h3>${n ? `${n} of ${L.length} steps done` : 'Start your AI team'}</h3>${btn('Hide', 'awx', 'text sm')}</div>${L.map((k, i) => { const o = isOk(k); return li({ k: 'aw' + k, c: o ? 'dnx' : '', lead: o ? tile('check', 'cloud', 'cookie9', 40) : `<span class="awn c-${c[i]}">${i + 1}</span>`, t: STEP[k]().t, a: o ? '' : `awstep:${k}`, end: o ? '' : chev }); }).join('')}</section>`; };

  // ---------- the dark office, who is who, one question ----------
  const hi = () => { const f = F(); if (!f.rdy && !f.tm) { f.tm = 1; const a = S.ax; setTimeout(() => { if (S.ax !== a) return; f.tm = 0; if (tab !== 'agents' || S.locked) return; f.rdy = 1; sync(); }, still ? 60 : 3000); }
    const who = (im, t, s) => `<div class="awr">${im}<span class="lt"><b>${t}</b><small>${s}</small></span></div>`, pic = (k) => `<img src="assets/hero-${k}.webp" alt="">`;
    const p = !f.rdy ? '' : f.lit ? `<section class="awp" data-k="awq"><h1>How much have you used AI?</h1><div class="awq">${LV.map((x, i) => `<button class="c-${x[4]} in" style="--i:${i}" data-a="awlv:${x[0]}"><img src="assets/${x[3]}.webp" alt=""><span class="lt"><b>${x[1]}</b><small>${x[2]}</small></span>${ic('chevron_right')}</button>`).join('')}</div>${btn('Not now', 'awno', 'text')}</section>`
      : `<section class="awp awh" data-k="awh"><img class="awd" src="assets/dina-wave.webp" alt="Dina"><h1>Hi ${esc(me().f)}, I am Dina</h1><p>I manage your AI team</p><div class="aws">${who(face(S.me, 40, { dot: false }), 'You', 'Say what you need and approve the result')}${who(face('dina', 40, { dot: false }), 'Dina, manager', 'Picks who does it and watches the work')}${who(`<span class="awt">${pic('nova')}${pic('atlas')}</span>`, 'Your AI team', 'Does the work and asks when not sure')}</div><div class="row eq">${btn('Not now', 'awno', 'tonal big')}${btn('Turn on the lights', 'awlit', 'cta big')}</div></section>`;
    return `<div class="aw0 ${f.lit ? 'lit' : ''} ${f.rdy ? 'up' : ''}" data-k="aw0">${AXROOM()}${p}</div>`; };
  on.awlit = () => { F().lit = 1; sync(); };
  on.awlv = (k) => { const f = F(), w = f.want; Object.assign(f, { lv: k, met: 1, on: 1, cd: f.cd || 0, want: '' }); W.ask = 0; W.at = Date.now(); if (w && f.cd >= 3) { run(ids().includes(w) ? w : nx_()); return; } sync(); };
  on.awno = () => halt();
  const nobody = () => `<div class="f8d in"><div class="f8im c-cloud"><img src="assets/dina-wave.webp" alt=""></div><h1>Nobody works here yet</h1><p>${F().asked ? 'Omar knows. You get a notice when the team is ready.' : 'Omar can build the team.'}</p>${F().asked ? '' : btn('Ask Omar', 'f8ask', 'cta big')}</div>`;
  on.f8ask = () => { if (noNet()) return; F().asked = 1; if (!chat('omar')) S.chats.unshift({ id: 'omar', k: 'direct', who: 'omar', t: '', un: 0, ms: [] }); say('omar', S.me, 'Can you build our AI team? I have work for it.'); sync(); snack('Sent to Omar', 'Open', () => push('thread', { id: 'omar' })); };

  // ---------- she walks: her three cards, your turn, what it did ----------
  const CARD = () => [[desk('dina'), 'This is me', 'Not sure who should do it? Give it to me.'], ['.t-agents .tabs, .tabs', 'Four places', 'Office is who works now. Tasks, team and tools are next to it.'], ['.ax-ask', 'The job box', 'Ask here. Every job starts in this box.']];
  // bring a part into view by moving only the page it is on, never the phone itself
  const scr = (e) => { const b = e?.closest('.body'); if (!b) return; const r = e.getBoundingClientRect(), z = b.getBoundingClientRect(), k = z.height / b.offsetHeight || 1; b.scrollTop += (r.top + Math.min(r.height, z.height * .6) / 2 - z.top) / k - b.offsetHeight * .42; };
  const look = (q) => { if (!q || q.startsWith('txt:') || W.look === q || W.over()) return; const pg = pageTop(), e = (pg?.el || $('.t-agents'))?.querySelector(q.split(',')[0]); if (!e?.getClientRects().length) return; const r = e.getBoundingClientRect(), b = e.closest('.body')?.getBoundingClientRect(), nv = pg ? 1e6 : $('#nav').getBoundingClientRect().top; if (b && (r.bottom > Math.min(b.bottom, nv) - 6 || r.top < b.top)) { W.look = q; scr(e); } };
  W.ag = () => {
    if (!newCo() || !F8.can() || S.locked || S.gate || S.shade || S.inc || tab !== 'agents') return 0;
    const f = F(), sh = W.over(), pg = pageTop(), A = { all: halt, allT: 'All steps' }; if (F8.on()) { W.none(); return 1; }
    if (f.out) { if (Date.now() - f.out < 700) { W.none(); return 1; } const e = !sh && !pg && W.el('.awl'); if (!e) { f.out = 0; W.none(); return 1; } W.talk('agout', { pic: 'wave', no: 1, t: 'I am here when you want', p: 'Your steps wait here. Press one to go on.', yes: 'Got it', spot: e, go: () => { f.out = 0; } }); return 1; }
    if (!f.on) return 0; if (pg?.name === 'call') { W.none(); return 1; }
    if ((f.cd || 0) < 3) { if (sh || pg) { W.none(); return 1; } if (S.atab !== 'office') { S.atab = 'office'; sync(); } const C = CARD(), i = f.cd || 0, [q, t, p] = C[i]; look(q); W.talk(`agc${i}`, { pic: ['wave', 'point', 'tasks'][i], t, p, n: 3, i, spot: W.el(q), yes: i < 2 ? 'Next' : 'Let’s do it', auto: i < 2 ? 6 : 0, one: 'These cards', ...A, go: () => { f.cd = i + 1; if (i === 2) run(nx_()); }, skip: () => { f.cd = 3; run(nx_()); } }); return 1; }
    if (f.cur && isOk(f.cur)) { mark(f.cur); f.bk = f.cur; f.cur = ''; f.no = 0; }
    if (sh && f.bk) { W.none(); return 1; }
    if (f.bk) { const T = STEP[f.bk](), n = nx_(); if (S.hud) S.hud = null; if (!n && f.no) { done_(); return 1; } if (W.key[0] !== 't') document.activeElement?.blur?.();
      W.talk(`agk${f.bk}${f.no}`, { pic: f.no ? 'point' : 'celebrate', t: f.no ? 'No problem' : T.d[0], p: f.no ? 'It waits for you in the office.' : T.d[1], no: n ? 0 : 1, yes: n ? `Next: ${STEP[n]().s}` : 'Finish', auto: n ? 8 : 0, one: 'The next step', ...A, go: () => (n ? run(n) : done_()), skip: () => skip(n) }); return 1; }
    const k = f.cur || nx_(); if (!k) { done_(); return 1; } f.cur = k; const T = STEP[k](), pl = sh ? 1 : 0, Q = T.pts.filter((q) => q[0] === pl && q[3]()); if (Q[0]) look(Q[0][1]); const q = Q.find((z) => !z[1] || W.el(z[1])), o = q?.[4] || {}, L = ids();
    if (!q) { if (sh || pg?.name === 'agnew' || Q[0]) { W.none(); return 1; } W.bubble(`agb${k}`, { n: L.indexOf(k) + 1, of: L.length, p: T.t, yes: 'Take me there', go: () => run(k), skip: () => skip(k), ...A }); return 1; }
    W.bubble(`ag${k}|${q[2]}`, { n: L.indexOf(k) + 1, of: L.length, p: q[2], e: q[1] ? W.el(q[1]) : null, help: o.h ? ['Write one for me', o.h] : null, yes: o.y, ok: o.y ? o.f || (() => mark(k)) : null, skip: () => skip(k), ...A }); return 1;
  };

  // hire() is for the list beside the phone. stay: after giving a job she keeps you in the office, so you see them sit and work
  window.F8 = { fit, add, hire, best, big, parts, role, NAME, JK, own: list, can: () => (S.wk ? S.me === 'omar' : S.co !== 'harbor'), on: () => newCo() && !F().met, none: () => newCo() && !crew_().length, stay: () => newCo() && !!F().on && F().cur === 'job',
    id: (g) => newCo() && NAME[g.cast] === g.n && !Object.keys(AG).includes(g.cast) && g.cast, res: (a, t) => (t === 1 && role(a) === 'sales' ? 'a_mail' : t === EX[role(a)] || t === 1 ? RESX['a_' + role(a)] && 'a_' + role(a) : ''), part: (a) => PART[role(a)][0],
    quiet: () => newCo() && !!F().on, first: () => !!F().on && F().cur === 'hire', hold: (j) => newCo() && j.p > .82 && F().on && tab === 'agents' && ids().includes('watch') && !isOk('watch') && !F().sk?.watch };
  { const c0 = PSX.clear; PSX.clear = () => { c0(); if (S.co[0] === 'n') { S.vault[S.co] = Object.fromEntries(SLICE.map((k) => [k, S[k]])); S.co = 'five'; Object.assign(S, S.vault.five); } fit(); }; const k0 = on.co; on.co = (...a) => { k0(...a); fit(); }; const r0 = R.agents; R.agents = () => { fit(); if (!F8.on()) return r0(); const h = r0(), a = h.indexOf('<div class="tabs"'), can = F8.can(); return a < 0 ? h : `${h.slice(0, a)}${offBar()}<div class="body ax ${can ? 'awb' : 'f8t'}" data-k="aw${can ? 1 : 0}">${can ? hi() : nobody()}</div>`; }; Object.assign(R.agents, r0); }
  // good work earns points
  const ap = on.approve; on.approve = (id, ...a) => { const j = job(id), w = j?.st; ap(id, ...a); if (newCo() && w !== 'done' && j?.st === 'done') { const x = S.ax.a[j.ag]; if (x) x.xp = Math.min(100, (x.xp || 0) + 20); } };

  // ---------- the states in the list ----------
  F8.show = (s) => {
    S.ax = axNew(); S.jobs = []; S.tj = []; S.used = {}; S.credits = 160; S.mk = null; S.gt = null; S.sc = null; S.chats = S.chats.filter((c) => !(c.k === 'agent' || c.id === 'crew')); fit(); const f = F(), lv = /^(plan|both|apps)/.test(s) ? 'mid' : /^(week|cred|key)/.test(s) ? 'pro' : 'new'; W.ask = 0; W.demo = s; W.look = '';
    popAll(true); goTab('agents'); S.atab = 'office'; if (s === 'dark') { f.tm = 1; sync(); return; } f.rdy = 1; if (s === 'hi') { sync(); return; } f.lit = 1; if (s === 'level') { sync(); return; } Object.assign(f, { met: 1, on: 1, lv, cd: 3 });
    const team_ = () => { hire('mkt'); if (lv !== 'new') hire('sales'); }, give = (st, p) => { const L = lv === 'new' ? [['nova', EX.mkt]] : parts(EX2()).map(([a]) => [a, `${PART[role(a)][0]} for “Plan our launch week”`]); L.forEach(([a, t]) => { const j = newJob(t, a); Object.assign(j, { res: F8.res(a, 1), st, p }); if (st !== 'work' || p) j.fast = 0; }); }, at = (k) => { ids().slice(0, ids().indexOf(k)).forEach(mark); run(k); };
    const c = { me: 0, tabs: 1, box: 2 }[s]; if (c != null) { f.cd = c; sync(); return; }
    if (s === 'hire') at('hire'); else if (s === 'pick' || s === 'fit' || s === 'bring') { at('hire'); on.mknew(); if (s !== 'pick') { on.mkr('mkt'); if (s === 'bring') on.mkto(6); } } else if (s === 'in') { team_(); f.cur = 'hire'; }
    else { team_(); if (s === 'later') { f.lv = ''; halt(); f.out = 0; } else if (s === 'stop') { mark('hire'); mark('job'); give('work', .3); halt(); }
      else if (['job', 'write', 'open', 'best', 'plan'].includes(s)) { at('job'); if (s !== 'job') { on.givetask(); const t = { open: 'Some posts', best: EX.mkt, plan: EX2() }[s]; if (t) setTimeout(() => { const i = $('#gtt'); if (i) i.value = t; on.gt(0, { value: t }); }, 420); } }
      else if (s === 'given' || s === 'both') { give('work', .12); f.cur = 'job'; } else if (s === 'watch' || s === 'live') { give('work', .45); at('watch'); if (s === 'live') push('watch', { id: S.jobs[0].id }); }
      else if (['busy', 'check', 'read', 'yes', 'back'].includes(s)) { give(s === 'busy' ? 'work' : 'ready', s === 'busy' ? .6 : 1); at('check'); if (s === 'read') push('result', { id: S.jobs[0].id }); if (s === 'yes') Object.assign(S.jobs[0], { st: 'done', at: clock() }); if (s === 'back') Object.assign(S.jobs[0], { st: 'work', p: .2, v: 2, back: 'Make it shorter' }); }
      else if (s === 'end') { give('done', 1); done_(); } else { give('done', 1); const p = s.endsWith('2'), k = p ? s.slice(0, -1) : s; at(k); if (p) ({ free: () => on.agp(crew_()[0], 'free'), cred: () => on.agp(crew_()[0], 'set'), apps: () => push('tool', { id: 'conn' }), key: () => push('tool', { id: 'brains' }), week: () => on.scnew() })[k](); } }
    sync(); setTimeout(W.draw, 60);
  };
}
