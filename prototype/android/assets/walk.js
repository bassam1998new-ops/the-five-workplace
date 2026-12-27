// Dina walks with you, on a phone. She shows a room on its real parts, becomes one small bubble that sits on the thing to touch while you do it,
// comes back when it is done and takes you to the next room. One Dina, one place on the screen at a time. Skip is always there.
// Runs after "Start" (S.steps.wk). S.steps.cur = the step you are on, bk = the step just done, v = rooms already shown, off = whole tour skipped.
{
  const FACE = (p) => `<img src="assets/dina-${p}.webp" alt="Dina">`, CO = () => esc(COS[S.co][0]), val = (q) => { const e = el(q); return !!(e && String(e.value || '').trim()); };
  const layer = () => { let L = $('#walk'); if (!L) { L = document.createElement('div'); L.id = 'walk'; $('#snack').before(L); } return L; };
  const top1 = () => stack[stack.length - 1], over = () => { const o = top1(); return o && o.kind !== 'page' ? o : null; };
  // the part of the screen in front: a sheet, a page or the tab
  const web = () => [...document.querySelectorAll('#win .wx')].filter((e) => e.getClientRects().length).pop(), scope = () => over()?.el || web() || pageTop()?.el || $('#views');
  const box = (e) => { const p = $('#win').getBoundingClientRect(), r = e.getBoundingClientRect(), z = p.width / $('#win').offsetWidth || 1; return { x: (r.left - p.left) / z, y: (r.top - p.top) / z, w: r.width / z, h: r.height / z }; };
  const seen = (e) => { if (!e || !e.getClientRects().length) return false; const b = box(e); return b.w > 0 && b.h > 0 && b.y + b.h > 60 && b.y < $('#win').offsetHeight - 20 && b.x + b.w > 8 && b.x < $('#win').offsetWidth - 8; };
  const el = (q) => { const s = q?.startsWith('#nav') ? $('#win') : scope(); if (!q || !s) return null; if (q.startsWith('txt:')) return [...s.querySelectorAll('button')].find((b) => (b.querySelector('span:last-child') || b).textContent.trim().startsWith(q.slice(4)) && seen(b)); return [...s.querySelectorAll(q)].find(seen); };
  const room = () => { const p = pageTop(); if (web()) return ''; if (p) return p.name === 'thread' ? (p.p?.id === 'general' || $('#in-general') ? 'thread' : '') : p.name; return tab === 'work' ? 'work:' + (S.wtab || 'tasks') : tab; };

  // ---------- each room once: picture, then [part, title, line] ----------
  const emp = () => S.me === 'yousef' && !S.wk?.lead;
  const ROOM = () => ({
    now: ['wave', [[$('#nav .tbr') ? '#nav .tbr' : '#nav', 'This is Now, your home', 'Every page is down here. Tap one to go there.'], ['.gdc', `${GD.list().A.length} small wins`, 'We do them together, on the real pages. Each one gives you a badge.']]],
    office: ['wave', [['.gmap', 'Rooms are real', 'Walk in and you hear the people inside. Walk out and it is quiet.']]],
    chat: ['chat', [['', 'This is Chat', 'A channel is for one subject. Direct is for one person.']]],
    thread: ['chat', [['.cmp .cin, .cmp', 'Write here', 'People who join later can read it too.']]],
    'work:projects': ['tasks', [['', 'This is where work lives', 'One project holds its tasks, files, people and time.']]],
    'work:tasks': ['tasks', [['', emp() ? 'Your work, day by day' : 'Who does what', emp() ? 'Add your own work. What others give you comes here too.' : 'Your own work, or work you give to someone.']]],
    'work:cal': ['desk', [['', 'Your week', 'Meetings and time off, in one place.']]],
    'work:reports': ['point', [['', 'Answers, not tables', 'How each person, team and project is doing.']]],
    'work:time': ['desk', [['', 'Your hours', 'The timer fills this in. Add what you forgot by hand.']]],
    'work:flows': ['tablet', [['input', 'Work that repeats', 'Say it in your words and it runs by itself.']]],
    teams: ['team', [['', 'These are your people', 'Make a team, then add people to it.']]],
    dina: ['wave', [['.cmp .cin, .cmp', 'This is my room', 'Ask me anything about your work. I ask you before I send or change something.']]],
    settings: ['tablet', [['', emp() ? 'Make it yours' : 'Everything you can change', 'Alerts, sound and how it looks.']]]
  });

  // ---------- your turn: where to go, what to touch, what it did ----------
  // pts: [sheet?, part, line, when, help]. The first one that fits is where she sits
  const names = () => { const t = team().map((k) => P[k].f); return !t.length ? 'Everyone reads it' : t.length === 1 ? `${t[0]} reads it` : t.length === 2 ? `${t[0]} and ${t[1]} read it` : `${t.length} people read it`; };
  const PLUS = '.fab, [data-a="wfab"]', press = (t = '') => (el('.fab') ? 'Press New' : 'Press +') + t + '.';
  const add = (h) => [[1, '[data-a*="addtask"]', 'Pick Task.', () => 1, 0, 0, 1], [1, '#ntt', h[1], () => !val('#ntt'), h[0]], [1, 'txt:Add', 'That is enough. Press Add.', () => val('#ntt')]];
  const TURN = {
    people: () => (S.co[0] === 'n' ? { r: 'Teams', d: 'They get a link by email and can walk right in.', win: '[data-k="inv0"]', go: () => { popAll(true); push('teams'); }, pts: [[1, 'txt:Send', 'Send it. They get a link.', () => /^\S+@\S+\.\S+$/.test(el('#inv1')?.value || '')], [1, '#inv1', 'Type one work email.', () => 1], [0, '[data-a="inv1"]', 'Press here to invite.', () => 1]] } : { r: 'Teams', d: 'They get a link by email and can walk right in.', pts: [[2, 'txt:Send', 'Check the emails, then send. Each one gets a link.', () => 1]] }),
    team: () => ({ r: 'Teams', d: 'It has its own place in the office. Add people to it any time.', win: '.phero', go: () => { popAll(true); S.tms.v = 'chart'; push('teams'); }, pts: [[1, 'txt:Create', 'The rest is ready. Press Create.', () => val('#tnn')], [1, '#tnn', 'Give it a name.', () => 1, ['Name it for me', 'Design']], [0, '[data-a="tmnew"]', 'Press here to make one.', () => 1]] }),
    hello: () => ({ r: 'Chat', win: '.mg.own .bb', d: `${names()} the moment they come in.`, go: () => { popAll(true); push('thread', { id: 'general' }); }, pts: [[0, '#in-general', 'Write one line to everyone.', () => !val('#in-general'), ['Write it for me', emp() ? 'Hello everyone, happy to be here.' : 'Hello everyone, this is our new office.']], [0, '[data-a="send:general"]', 'Now send it.', () => val('#in-general')]] }),
    meet: () => ({ r: 'Office', d: 'That is a meeting here. No link, no waiting.', go: () => { popAll(true); goTab('office'); }, pts: [[1, '[data-a="goroom:meet"]', 'Mic and camera stay off until you turn them on.', () => 1], [0, '[data-a="room:meet"]', 'Tap the Meeting room.', () => 1], [0, '.gmap', 'Open the map and pick the Meeting room.', () => 1]] }),
    project: () => ({ r: 'Projects', win: '.phero', d: 'Everyone in it sees who does what, and by when.', go: () => { popAll(true); goTab('work'); on.wtab('projects'); }, pts: [[1, '[data-a*="newproj"]', 'Pick Project.', () => 1, 0, 0, 1], [1, 'input', 'Give it a name. That is all it needs.', () => !val('input'), ['Name it for me', 'Website']], [1, 'txt:Create', 'The rest can wait. You can change it any time.', () => val('input')], [0, PLUS, press(), () => 1]] }),
    task: () => { const m = GD.m(); return { r: 'Tasks', win: m ? `[data-a="timer:${m.id}"]` : '', d: 'Press Stop when you finish. The time stays on the task.', go: () => { popAll(true); goTab('work'); S.tw = 'me'; on.wtab('tasks'); }, pts: [...add([['Give me one', 'Write the welcome post'], 'Type one thing you will do today.']), ...(m ? [[0, `[data-a="timer:${m.id}"]`, 'Press Start when you begin.', () => 1], [0, `[data-a="open:task:${m.id}"]`, 'Open your task.', () => 1]] : [[0, `[data-a="addtask"], ${PLUS}`, 'Add one thing you will do today.', () => 1]])] }; },
    give: () => ({ r: 'Tasks', win: `[data-a="open:task:${(S.fresh || []).filter((t) => t.by === S.me && t.who !== S.me).pop()?.id}"]`, d: 'You see it here when it is done.', go: () => { popAll(true); goTab('work'); S.tw = 'all'; on.wtab('tasks'); }, pts: [...add([['Give me one', 'Call the hotel'], 'Type the work, then pick who does it.']), [0, `[data-a="addtask"], ${PLUS}`, press(' and pick a person'), () => 1]] }),
    report: () => ({ r: 'Reports', win: '.pad .seg', d: 'It comes to you each week by itself.', go: () => { popAll(true); goTab('work'); on.wtab('reports'); }, pts: [[0, '.pad button', 'Pick the day your team report comes.', () => 1]] }),
    check: () => ({ r: 'Check in', d: 'Check out with the same button when you leave.', pts: [] }),
    hr: () => ({ r: 'Check in', d: 'Your team can start the day here.', pts: [] }),
    setup: () => ({ r: 'Setup', d: 'Now your first win.', pts: [] })
  };
  const G = () => S.steps, live = () => newCo() && !!G() && G().wk && !G().off && !G().hid && !S.gate && !S.locked && !S.shade && !S.inc;
  const W = window.WALK = { key: '', i: 0, rm: '', ask: 0, at: 0, demo: 0 };
  // the tour starts on Now, before it moves the person to any other page
  const start = (x, go) => { if (!x) return; W.bt = 0; W.led = Date.now(); G().v ||= {}; if (go) G().v.now = 1; if (!G().v.now) { Object.assign(G(), { wk: 1, off: 0, hi: 0, out: 0, hid: 0, cur: '', bk: '', hm: x.id }); W.ask = 0; W.rm = ''; W.lk = ''; S.hud = null; popAll(true); goTab('now'); sync(); return; } G().hm = ''; Object.assign(G(), { wk: 1, off: 0, hi: 0, out: 0, cur: x.id, bk: '', sk: 0, skp: { ...G().skp, [x.id]: 0 } }); W.ask = 0; W.at = Date.now(); S.hud = null; const t = TURN[x.id]?.(); (t?.go || x.go)(); sync(); };
  W.start = start;
  const pass = (id) => { Object.assign(G(), { skp: { ...G().skp, [id]: 1 }, cur: '', bk: id, sk: 1 }); W.ask = 0; W.bt = 0; sync(); }, stop = () => { W.ask = 0; GD.out(); };
  const fill = (h) => { const e = [...scope().querySelectorAll('textarea,input')].find(seen); if (!e) return; e.focus(); e.value = h[1]; e.dispatchEvent(new Event('input', { bubbles: true })); W.at = Date.now(); draw(); };

  // ---------- drawing: one card that moves, so she walks from place to place ----------
  let act_ = {};
  on.wk = (k) => { const f = act_[k]; if (f) f(); draw(); };
  const none = () => { const L = $('#walk'); W.key = ''; W.lit = null; if (!L) return; L.className = ''; L.querySelectorAll('.gwd,.gws,.gwr').forEach((e) => e.remove()); const c = L.querySelector('.gwc:not(.bye)'); if (c) { c.classList.add('bye'); setTimeout(() => c.remove(), still ? 0 : 200); } };
  const ASK = (one, all = 'The whole tour') => `<h2>Skip what?</h2><div class="gwf">${btn(one, 'wk:one', 'tonal sm')}${btn(all, 'wk:all', 'tonal sm')}${ib('close', 'wk:keep', 'Keep going')}</div>`;
  // the light sits on the part in every frame, so it never comes late. It covers only what you can see of the part:
  // cut by what scrolls and by every bar on top (page header, tab bar, buttons at the foot, writing box, keyboard). A cut side is straight, and the glow stops there too
  const BARS = '.bar, .foot, .foot2, .cmp, .otop';
  const cuts = (t) => { const L = [], win = $('#win'); for (let p = t.parentElement; p && p !== win; p = p.parentElement) { const c = getComputedStyle(p); if ((/auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 4) || (/auto|scroll/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 4) || p.classList.contains('body')) L.push([p, 0]); }
    const W0 = win.offsetWidth, sc = scope(); [...(sc?.querySelectorAll(BARS) || []), !over() && !web() && !pageTop() && $('#nav'), document.querySelector('#ime')].forEach((e) => { if (e && e.getClientRects().length && !e.contains(t) && !t.contains(e) && box(e).w > W0 * .6) L.push([e, 1]); }); return L; };
  const region = () => { const g = { x0: 0, y0: 0, x1: $('#win').offsetWidth, y1: $('#win').offsetHeight }, m = g.y1 / 2; (W.cuts || []).forEach(([e, bar]) => { if (!e.isConnected) return; const b = box(e); if (!b.h) return; if (bar) { if (b.y + b.h / 2 < m) g.y0 = Math.max(g.y0, b.y + b.h); else g.y1 = Math.min(g.y1, b.y); } else { g.x0 = Math.max(g.x0, b.x); g.y0 = Math.max(g.y0, b.y); g.x1 = Math.min(g.x1, b.x + b.w); g.y1 = Math.min(g.y1, b.y + b.h); } }); return g; };
  const light = () => { const s = $('#walk .gws'), G_ = $('#walk .gwr'), t = W.lit; if (!s || !t?.isConnected) return; const r = box(t), hero = t.classList.contains('phero'); if (hero) { r.h += r.y; r.y = 0; } const g = hero ? { x0: 0, y0: 0, x1: $('#win').offsetWidth, y1: $('#win').offsetHeight } : region(), c = getComputedStyle(t), x0 = Math.max(r.x, g.x0), y0 = Math.max(r.y, g.y0), x1 = Math.min(r.x + r.w, g.x1), y1 = Math.min(r.y + r.h, g.y1), ok = y1 - y0 > 10 && x1 - x0 > 10;
    W.cut = ok ? (y1 - y0) / r.h : 0; s.style.visibility = G_.style.visibility = ok ? '' : 'hidden'; if (!ok) return;
    const T = y0 > r.y + 1, B = y1 < r.y + r.h - 1, L = x0 > r.x + 1, R = x1 < r.x + r.w - 1, any = parseFloat(c.borderTopLeftRadius) || parseFloat(c.borderBottomLeftRadius), k = (v, cut) => (cut ? '0px' : any ? v.split(' ')[0] : `${Math.min(14, r.h / 2)}px`), q = [k(c.borderTopLeftRadius, T || L), k(c.borderTopRightRadius, T || R), k(c.borderBottomRightRadius, B || R), k(c.borderBottomLeftRadius, B || L)].join(' '), sz = `width:${x1 - x0}px;height:${y1 - y0}px;border-radius:${q}`;
    s.style.cssText = `left:${x0}px;top:${y0}px;${sz}`; G_.style.cssText = `left:${g.x0}px;top:${g.y0}px;width:${g.x1 - g.x0}px;height:${g.y1 - g.y0}px`; G_.firstChild.style.cssText = `left:${x0 - g.x0}px;top:${y0 - g.y0}px;${sz}`; };
  // a part half under a bar comes fully into view first
  const show_ = (t) => { const r = box(t), g = region(), room_ = g.y1 - g.y0; if (r.h > room_ || (r.y >= g.y0 - 1 && r.y + r.h <= g.y1 + 1)) return; for (let p = t.parentElement; p && p.id !== 'win'; p = p.parentElement) { if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 4) { p.scrollBy({ top: r.y < g.y0 ? r.y - g.y0 - 16 : r.y + r.h - g.y1 + 16, behavior: still ? 'auto' : 'smooth' }); return; } } };
  const run_ = () => { if (W.lit) light(); requestAnimationFrame(run_); }; requestAnimationFrame(run_);
  const put = (k, big, html, t, side) => {
    const L = layer(); let c = L.querySelector('.gwc:not(.bye)');
    if (!c) { L.innerHTML = '<div class="gwd"></div><div class="gws"></div><div class="gwr"><i></i></div><section class="gwc" role="dialog" aria-live="polite"><i class="gwa"></i><div class="gwi"></div></section>'; c = L.querySelector('.gwc'); c.classList.add('nw'); }
    const nw_ = W.key !== k; if (nw_) { W.key = k; const i = c.querySelector('.gwi'); i.innerHTML = html; i.classList.remove('go'); void i.offsetWidth; i.classList.add('go'); c.classList.toggle('sm', !big); const a = c.querySelector('.auto'); if (a) a.addEventListener('animationend', (e) => { if (e.pseudoElement === '::before' && a.isConnected && a.classList.contains('auto')) { W.own = Date.now(); on.wk('go'); } }); }
    L.className = big && t ? 'dim' : ''; const H = $('#win').offsetHeight, wd = $('#win').offsetWidth, h = c.offsetHeight, w = c.offsetWidth, s = L.querySelector('.gws'), T0 = t?.closest?.('.cin,.fld,.wx .x-in,.seg') || t, ar = c.querySelector('.gwa');
    const foot = Math.min(...[!pageTop() && $('#nav'), pageTop()?.el.querySelector('.cmp, .foot'), document.querySelector('#ime')].filter((e) => e && e.getClientRects().length).map((e) => box(e).y), H - 24);
    const r = T0 ? box(T0) : null, bar_ = pageTop()?.el.querySelector('.bar'); let y = big && !r && pageTop()?.name === 'thread' && bar_ ? box(bar_).y + box(bar_).h + 28 : foot - h - 14, x = (wd - w) / 2, up = 0;
    if (r) { const above = r.y - h - (big ? 22 : 16) > 58; if (big) { if (r.y + r.h > y - 12) y = above ? r.y - h - 22 : Math.min(H - h - 20, r.y + r.h + 22); } else { up = !above; y = above ? r.y - h - 16 : r.y + r.h + 16; x = Math.max(12, Math.min(wd - w - 12, r.x + r.w / 2 - w / 2)); } const mn = side && r.x < w + 26 && T0.closest('.menu'); if (mn) { const m = box(mn); side = 0; t = 0; y = m.y + m.h + 16; x = Math.max(12, Math.min(wd - w - 12, m.x + m.w / 2 - w / 2)); } else if (side) { x = Math.max(8, r.x - w - 18); y = r.y + r.h / 2 - h / 2; } }
    c.style.transform = `translate(${Math.round(x)}px,${Math.round(Math.max(56, y))}px)`; ar.style.cssText = side ? `right:-6px;top:${h / 2 - 8}px` : r && !big && t !== 0 ? `left:${Math.max(26, Math.min(w - 26, r.x + r.w / 2 - x)) - 8}px;${up ? 'top:-6px' : 'bottom:-6px'}` : 'opacity:0';
    W.lit = T0; if (T0) { W.cuts = cuts(T0); if (nw_) show_(T0); } light(); s.classList.toggle('on', !!r); L.querySelector('.gwr').classList.toggle('on', !!r); if (c.classList.contains('nw')) { void c.offsetWidth; c.classList.remove('nw'); }
  };
  const CONF = `<span class="gcf" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37) % 96 + 2}%;--w:${(i % 5) * 70}ms;--k:var(--${['butter', 'peach', 'mint', 'sky'][i % 4]})"></i>`).join('')}</span>`;
  const talk = (k, o) => { act_ = { go: o.go, skip: () => { W.ask = 1; }, keep: () => { W.ask = 0; }, one: () => { W.ask = 0; o.skip(); }, all: o.all || stop };
    put(`t${k}${W.ask}`, 1, `${o.win && !W.ask && !still ? CONF : ''}${FACE(o.pic)}<div class="gwx">${W.ask ? ASK(o.one || 'This step', o.allT) : `<h2>${o.t}</h2><p>${o.p}</p>${o.md || ''}<div class="gwf">${o.n > 1 ? `<span class="trd" aria-hidden="true">${Array.from({ length: o.n }, (_, i) => `<i class="${i === o.i ? 'on' : ''}"></i>`).join('')}</span>` : ''}${o.no ? '' : btn('Skip', 'wk:skip', 'text sm')}<button class="btn cta sm ${o.auto && !still && !W.demo ? 'auto' : ''}" style="--f:${o.auto || 0}s" data-a="wk:go"><span>${o.yes}</span></button></div>`}</div>`, o.spot || null); };
  const bubble = (k, o) => { act_ = { go: o.go, help: () => fill(o.help), ok: o.ok, skip: () => { W.ask = 1; }, keep: () => { W.ask = 0; }, one: () => { W.ask = 0; o.skip(); }, all: o.all || stop };
    put(`b${k}${W.ask}${o.help ? 1 : 0}`, 0, W.ask ? `${FACE('point')}<div class="gwx">${ASK('This step', o.allT)}</div>` : `${FACE('point')}<div class="gwx"><small>${o.n} of ${o.of}</small><b>${o.p}</b>${o.help || o.yes ? `<div class="gwf">${o.help ? btn(o.help[0], 'wk:help', 'cta sm', 'edit') : btn(o.yes, o.ok ? 'wk:ok' : 'wk:go', 'cta sm')}</div>` : ''}</div>${btn('Skip', 'wk:skip', 'text sm')}`, o.e, o.side); };
  const finale = () => { G().fin = 1; const f = me().f, rest = GD.list().A.some((x) => !x.done), own = S.me !== 'yousef', lead = S.wk?.lead; sheet(() => `<div class="gdh"><img src="assets/dina-celebrate.webp" alt=""><h1>You are ready, ${esc(f)}</h1><p>${rest ? 'The badges you skipped wait on Now.' : own ? 'Your team can come in and start.' : lead ? 'Your team has a project, a task and a report day.' : 'Your team knows you are here, and your first task is running.'}</p>${GD.md('', '')}<div class="gdb">${btn('Done', 'back', own ? 'tonal big' : 'cta big')}${own ? btn('Meet the AI team', 'wkai', 'cta big') : ''}</div></div>`, { cls: 'gds' }); };
  on.wkai = () => { closeOver(); popAll(true); goTab('agents'); }; W.finale = finale;

  const draw = W.draw = () => {
    if (W.demo && !live() && !S.ax?.first?.on) W.demo = 0;
    // every way out: the account is open, the light is on the row that brings her back
    const g0 = G(); if (g0?.out && newCo()) { const e = stack.length && [...document.querySelectorAll('#over [data-a="gdtour"]')].find(seen); if (Date.now() - g0.out < 560) { none(); return; } if (!e) { g0.out = 0; none(); return; } const all = GD.list().A.every((z) => z.done); talk(`out${all}`, { pic: 'wave', no: 1, t: 'Come back any time', p: all ? 'The tour stays here, in your profile.' : 'Your steps are saved here, in your profile.', yes: 'Got it', spot: e, go: () => { g0.out = 0; closeOver(); } }); return; }
    if (W.ag?.()) return; // the agents' first day, in first.js
    if (!live() || top1()?.name === 'call') { none(); return; }
    const g = G(), { A, n, nx } = GD.list(); if (g.cur && g[g.cur]) { g.bk = g.cur; g.cur = ''; g.sk = 0; W.bt = 0; }
    const x = A.find((z) => z.id === g.cur), T = x && TURN[x.id]?.(), sh = over(), wx = web(), rm = room(); g.v ||= {};
    // a place she brings you to starts at once. A place you open yourself gets 3 quiet seconds first
    const lk = `${tab}|${rm}|${pageTop()?.name || ''}`; if (rm && W.lk !== lk) { W.lk = lk; W.land = Date.now(); W.quiet = W.led && Date.now() - W.led < 6000 ? 0 : 3000; W.led = 0; }
    const place = sh ? 1 : wx ? 2 : 0, pt = T?.pts.map((q) => (q[0] === place || (q[0] === 2 && place === 1 && wx)) && q[3]() && (!q[1] || el(q[1])) ? { e: q[1] ? el(q[1]) : null, p: q[2], h: q[4], b: q[5], side: q[6] } : null).find(Boolean);
    const turn = () => { const h = pt?.h && (Date.now() - W.at > 9000 || W.demo === 'help') ? pt.h : null; bubble(`${x.id}|${pt ? pt.p : ''}`, { n: n + 1, of: A.length, p: pt ? pt.p : x.t, e: pt?.e || null, side: pt?.side, help: h, yes: pt ? pt.b : x.b, ok: pt?.b ? () => { g[x.id] = 1; } : null, go: () => start(x), skip: () => { closeOver(); pass(x.id); } }); };
    // a sheet or a window is open: she only stays when she can help inside it
    if (sh || (wx && !g.bk)) { if (pt) turn(); else none(); return; }
    // she comes back when a step is done, and takes you on
    if (g.bk) { const b = TURN[g.bk]?.() || {}, z = g.bk; if (!nx) { g.bk = ''; none(); if (!g.fin) finale(); return; } 
      // the card belongs to the page where it happened: go somewhere yourself and it is gone
      if (W.bz !== z || !W.bt) { W.bz = z; W.bt = Date.now(); W.bl = lk; } else if (W.bl !== lk) { if (Date.now() - W.bt < 1000) W.bl = lk; else { g.bk = ''; W.bz = ''; none(); return; } }
      const nr = TURN[nx.id]?.().r; if (S.hud?.id === 'mj') S.hud = null; if (W.key[0] !== 't') { document.activeElement?.blur?.(); if (typeof IME !== 'undefined' && IME.open) IME.hide(); }
      const w_ = !g.sk && b.win ? [...scope().querySelectorAll(b.win)].filter(seen).pop() : null;
      talk(`k${z}`, { pic: g.sk ? 'point' : 'celebrate', win: !g.sk, t: g.sk ? 'No problem' : GD.WON[z] || 'Done', p: g.sk ? `It waits for you on Now. Next: ${nx.t}.` : b.d || '', md: g.sk ? '' : GD.md(z, 'win'), spot: w_, yes: `Next: ${nr || nx.b}`, auto: 7, one: 'The next step', go: () => start(nx), skip: () => pass(nx.id) }); return; }
    // the goal, once, on the real page: what to do, the badge it gives, the part to use
    if (x && pt && !g.gl?.[x.id]) { if (W.rm !== `g${x.id}`) { W.rm = `g${x.id}`; W.ask = 0; W.rt = Date.now(); } if (Date.now() - W.rt < 620) { none(); return; } talk(`g${x.id}`, { pic: 'point', t: x.t, p: x.w, md: GD.md(x.id, 'aim'), spot: pt.e, yes: 'Let’s do it', one: 'This step', go: () => { g.gl = { ...g.gl, [x.id]: 1 }; W.at = Date.now(); }, skip: () => pass(x.id) }); return; }
    // a room she has not shown yet, part by part
    const R = rm === 'now' && !g.hm ? null : ROOM()[rm], hx = rm === 'now' && A.find((z) => z.id === g.hm); if (R && !g.v[rm] && !(x && pt)) { const P_ = R[1].filter((q) => !q[0] || el(q[0])); if (W.rm !== rm) { W.rm = rm; W.i = W.i0 || 0; W.i0 = 0; W.ask = 0; W.rt = Date.now(); } if (Date.now() - W.rt < 620 || (!pt && Date.now() - W.land < W.quiet)) { none(); return; } const i = Math.min(W.i, P_.length - 1), q = P_[i], last = i === P_.length - 1, mine = !!pt, end = () => { g.v[rm] = 1; W.rm = ''; W.at = Date.now(); };
      talk(`r${rm}${i}${last}${mine}`, { pic: R[0], t: q[1], p: q[2], n: P_.length, i, spot: q[0] ? el(q[0]) : null, yes: last ? (mine || hx ? 'Let’s do it' : 'Got it') : 'Next', auto: last && (!mine || hx) ? 0 : 6, one: mine ? 'This step' : 'This page', go: () => { if (!last) { W.i += 1; return; } end(); if (hx) start(hx); }, skip: () => { end(); if (hx) start(hx); else if (mine) pass(x.id); } }); return; }
    // your turn
    if (x && pt) { turn(); return; } if (Date.now() - W.land < W.quiet) { none(); return; } if (x) { turn(); return; }
    // you went somewhere else: the way back
    if (nx && tab !== 'now') { bubble(`n${nx.id}`, { n: n + 1, of: A.length, p: nx.t, yes: nx.b, go: () => start(nx), skip: () => pass(nx.id) }); return; }
    none();
  };
  setInterval(() => { try { draw(); } catch (e) { none(); throw e; } }, 300);
  // when a card goes on by itself, a finger already on its way never lands on what is behind it
  ['pointerdown', 'pointerup', 'click'].forEach((k) => window.addEventListener(k, (e) => { if (e.isTrusted && Date.now() - (W.own || 0) < 800 && e.target.closest?.('#win')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true));
  document.addEventListener('pointerdown', (e) => { W.at = Date.now(); if (e.target.closest?.('.gwc') && !e.target.closest('button')) $('#walk .auto')?.classList.remove('auto'); }, true);
  document.addEventListener('input', () => { W.at = Date.now(); }, true);
  const c0 = PSX.clear; PSX.clear = () => { W.demo = 0; W.ask = 0; W.rm = ''; W.i = 0; W.lk = ''; S.day1 = 0; if (S.steps) Object.assign(S.steps, { hi: 0, out: 0 }); W.fr = Date.now(); none(); c0(); }; GD.fresh = () => Date.now() - (W.fr || 0) < 400;

  Object.assign(W, { over, web, el, val, talk, bubble, none });

  // ---------- the states in the list ----------
  W.show = (s) => { const g = G(), all = Object.fromEntries(Object.keys(ROOM()).map((k) => [k, 1])); W.demo = s; W.ask = 0; W.rm = ''; W.i = 0; W.led = Date.now(); Object.assign(g, { wk: 1, off: 0, hid: 0, bk: '', cur: '', sk: 0, fin: 0, skp: {}, v: {} });
    const at = (id, v) => { g.v = v ? { ...all } : { now: 1 }; const A = GD.list().A, x = A.find((z) => z.id === id); g.gl = v ? { [id]: 1 } : {}; A.slice(0, A.indexOf(x)).forEach((z) => { g[z.id] = 1; }); start(x); };
    if (s === 'home') { g.people = 0; start(GD.list().A[0]); }
    else if (s === 'wins') { g.people = 0; start(GD.list().A[0]); W.i0 = 1; } else if (s === 'goal') at('hello'); else if (s === 'room') { g.v = { now: 1 }; g.people = 1; W.led = Date.now(); popAll(true); goTab('office'); } else if (s === 'turn' || s === 'help') at('hello', 1); else if (s === 'send') { at('hello', 1); setTimeout(() => fill(['', 'Hello everyone, this is our new office.']), 500); }
    else if (s === 'press') at('project', 1); else if (s === 'sheet') { at('project', 1); setTimeout(() => on.newproj(), 300); } else if (s === 'start') { at('task', 1); on.addtask(); setTimeout(() => { fill(['', 'Write the welcome post']); setTimeout(() => el('txt:Add')?.click(), 250); }, 400); }
    else if (s === 'back') { g.v = all; popAll(true); chat('general').ms.push(M(S.me, clock(), 'Hello everyone, this is our new office.')); push('thread', { id: 'general' }); const i = $('#in-general'); if (i) i.value = ''; g.people = 1; g.hello = 1; g.bk = 'hello'; } else if (s === 'skip') { at('project', 1); setTimeout(() => { W.ask = 1; draw(); }, 400); } else if (s === 'passed') { at('project', 1); pass('project'); }
    else if (s === 'out' || s === 'again') { (s === 'again' ? GD.list().A : GD.list().A.slice(0, 2)).forEach((x) => { g[x.id] = 1; }); g.fin = 1; GD.out(); }
    else if (s === 'later') { g.v = all; g.people = 1; g.hello = 1; popAll(true); goTab('work'); on.wtab('cal'); } else if (s === 'end') { GD.list().A.forEach((x) => { g[x.id] = 1; }); goTab('now'); finale(); }
    else if (s === 'give') at('give', 1); else if (s === 'report') at('report', 1); else if (s === 'meet') at('meet'); sync(); setTimeout(draw, 60); };
}
