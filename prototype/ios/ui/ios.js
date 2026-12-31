// The iPhone layer. The engine (assets/) holds every page, state, name and number, the same as on Android.
// This file draws them the iOS way: bars, tabs, sheets, alerts, menus, gestures, Dynamic Island, lock screen, Control Centre, widgets.
PH = 874; const IW = 402, TINT = '#5146C7';
const IOSE = 'cubic-bezier(.32,.72,0,1)'; // the curve of iOS pushes and sheets

// iPhone shapes: people are round, things are rounded squares
for (const k of Object.keys(SH)) document.documentElement.style.setProperty('--s-' + k, k === 'square' ? 'inset(0 round 27%)' : 'circle(50%)');

// ---------- parts ----------
seg = (items, cur, a, c = '') => `<div class="seg ${c}" role="tablist"><i class="th ${items.some((x) => x[0] === cur) ? '' : 'th0'}" style="--n:${items.length};--k:${Math.max(0, items.findIndex((x) => x[0] === cur))}"></i>${items.map(([k, t, i]) => `<button role="tab" aria-selected="${k === cur}" class="${k === cur ? 'on' : ''}" data-a="${a}:${k}">${i ? ic(i) : ''}<span>${esc(t)}</span></button>`).join('')}</div>`;
chip = (t, a, sel, i) => `<button class="chip ${sel ? 'on' : ''}" data-a="${a}" aria-pressed="${!!sel}">${i ? ic(i) : ''}<span>${esc(t)}</span></button>`;
sw = (v, a, l) => `<button class="switch ${v ? 'on' : ''}" role="switch" aria-checked="${!!v}" aria-label="${esc(l)}" data-a="${a}"><b></b></button>`;
ripple = (el) => { if (el.matches('.dc,.map,#lock *')) return; el.classList.add('prs'); const off = () => { setTimeout(() => el.classList.remove('prs'), 90); removeEventListener('pointerup', off); removeEventListener('pointercancel', off); }; addEventListener('pointerup', off); addEventListener('pointercancel', off); };

// ---------- the page the engine writes, put into an iPhone page ----------
const PLUS = /^(add|edit_square|add_task|person_add|group_add|upload_file|edit|calendar_add_on)$/;
window.IOS = (root, el) => {
  const bar = [...root.children].find((c) => c.matches('.bar'));
  if (bar) {
    const fab = [...root.children].find((c) => c.matches('.fab')), tabPage = el.classList?.contains('tab');
    if (fab && !fab.closest('.x-page')) { const n = $('.ic', fab)?.textContent.trim(); if (PLUS.test(n)) { const b = document.createElement('button'); b.className = 'ib plus'; b.dataset.a = fab.dataset.a; b.setAttribute('aria-label', fab.textContent.replace(n, '').trim() || 'New'); b.innerHTML = ic(n === 'edit' || n === 'edit_square' ? 'edit_square' : 'add'); const acc = $(':scope>.acc:last-child', bar); acc ? bar.insertBefore(b, acc) : bar.append(b); fab.remove(); } else fab.classList.add('go'); }
    if (tabPage) { bar.classList.add('big'); $$(':scope>.acc[data-a="open:dina"]', bar).forEach((x) => x.remove()); }
    group(bar);
  }
  tabMore(root); calv(root);
  // two filters are two pull-down buttons, not two rows of chips
  const tf = $('.hs.tf', root), tg = $('.hs.dy-tg', root);
  if (tf) { const cur = $('.chip.on', tf), all = $$('.chip', tf).map((c) => [c.dataset.a, c.innerText.replace($('.ic', c)?.textContent || '~', '').trim(), c.classList.contains('on')]), tags = tg ? $$('.chip', tg).map((c) => [c.dataset.a, $('span:last-child', c).textContent, c.classList.contains('on')]) : []; const r = document.createElement('div'); r.className = 'pds'; r.dataset.k = 'pds';
    const lb = (L) => (L.find((x) => x[2]) || [])[1]; const who = lb(all) || 'Mine', tag = lb(tags); PD.who = all; PD.tag = tags;
    r.innerHTML = `<button class="pd" data-a="pdm:who">${esc(who)}${UD}</button>${tags.length ? `<button class="pd" data-a="pdm:tag">${esc(tag || 'All tags')}${UD}</button>` : ''}`; tf.replaceWith(r); tg?.remove(); }
};
// more than five sections: four stay in sight, the rest sit under the last one
function tabMore(root) {
  const tb = $('.tabs.wx-tabs', root); if (!tb || tb.children.length < 6) return;
  const rest = [...tb.children].slice(4), cur = rest.find((b) => b.classList.contains('on')); PD.more = rest.map((b) => [b.dataset.a, b.innerText.trim(), b === cur]);
  const b = document.createElement('button'); b.className = `mor ${cur ? 'on' : ''}`; b.dataset.a = 'pdm:more'; b.innerHTML = `<span>${cur ? cur.innerHTML : 'More'}</span>${UD}`; rest.forEach((x) => x.remove()); tb.append(b);
}
// Day, Week and List share the line with the month
function calv(root) {
  const m = $('.cmh', root), sg = $('.seg [data-a^="cvw:"]', root)?.closest('.pad'); if (!m || !sg) return;
  PD.view = $$('button', sg).map((b) => [b.dataset.a, b.innerText.trim(), b.classList.contains('on')]); const b = document.createElement('button'); b.className = 'pd'; b.dataset.a = 'pdm:view'; b.innerHTML = `${esc(PD.view.find((x) => x[2])[1])}${UD}`; m.append(b); sg.remove();
}
// the + button opens a pull-down menu
on.wfab = (ev, el) => menu(el, [['add_task', 'addtask', 'Task'], lead() ? ['folder', 'newproj', 'Project'] : ['pan_tool_alt', 'askwork', 'Ask for work'], ['event', 'evnew', 'Event'], ['door_front', 'book:', 'Book a room'], ['timer', 'picktimer', 'Timer']]);
// Back goes back at once, also while the keyboard is up
{ const b0 = back; back = function () { if (IME.open) IME.hide(); return b0(); }; }
const UD = '<svg class="ud" viewBox="0 0 10 16" aria-hidden="true"><path d="M1.500 6 5 2.500 8.500 6M1.500 10 5 13.500 8.500 10"/></svg>'; const PD = {}; on.pdm = (k, ev, el) => { const L = PD[k], cur = L.find((x) => x[2]); menu(el, [...(k === 'tag' ? [[cur ? '' : 'check', cur ? cur[0] : 'nil', 'All tags']] : []), ...L.map((x) => [x[2] ? 'check' : '', x[2] ? 'nil' : x[0], x[1]])]); }; on.nil = () => {};
// buttons that belong together share one piece of glass
function group(bar) { const L = [...bar.children]; let g = null; L.forEach((c, i) => { const back = i === 0 && c.matches('.ib'); if (c.matches('.ib') && !back) { if (!g) { g = document.createElement('span'); g.className = 'gg'; bar.insertBefore(g, c); } g.append(c); } else g = null; if (back) c.classList.add('bk1'); }); }

// ---------- pushing and going back ----------
// in Arabic the pages come from the left, and the swipe back starts at the right edge
const XS = () => (window.Ar?.is ? -1 : 1);
const below = (o) => { const i = stack.indexOf(o), L = (i < 0 ? stack : stack.slice(0, i)).filter((x) => x.kind === 'page'); return L.length ? L[L.length - 1].el : S.gate ? null : tabEl[tab]?.el; };
const MODAL = { call: 1, camera: 1, photo: 1, voice: 1 };
// the page below slides a little. It never keeps a leftover position, however fast the next tap comes
const UND = new WeakMap(), under = (u, kf, ms) => { if (!u) return; UND.get(u)?.cancel(); u.style.transform = u.style.filter = ''; UND.set(u, u.animate(kf, { duration: still ? 1 : ms, easing: IOSE })); };
push = function (name, p = {}, from) {
  while (top_() && top_().kind !== 'page') { const o = stack.pop(); gone(o); }
  const t = pageTop(); if (t && t.name === name && JSON.stringify(t.p) === JSON.stringify(p)) return;
  const el = document.createElement('section'); el.className = 'page p-' + name; el.style.zIndex = 10 + ++zc; const o = { kind: 'page', name, p, el, id: uid++ }; if (from && from.isConnected && !from.matches('.li,.sw,button') && from.getBoundingClientRect().height > 60 * K) o.from = rectIn(from);
  $('#views').append(el); stack.push(o); draw(o); const u = below(o);
  if (o.from) play(el, [{ clipPath: inset(o.from, 28), opacity: .3 }, { opacity: 1, offset: .25 }, { clipPath: 'inset(0 0 0 0 round 0px)', opacity: 1 }], 480, IOSE);
  else if (MODAL[name]) play(el, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 460, IOSE);
  else { play(el, [{ transform: `translateX(${100 * XS()}%)` }, { transform: 'none' }], 460, IOSE); under(u, [{ transform: 'none', filter: 'brightness(1)' }, { transform: `translateX(${-28 * XS()}%)`, filter: 'brightness(.88)' }], 460); }
  sync(); return o;
};
gone = function (o, fast) {
  o.off?.(); if (o.kind === 'mode') return; const e = o.el; e.style.pointerEvents = 'none'; const kill = () => e.remove(); if (fast) return kill();
  if (o.kind === 'page') { if (o.from) { play(e, [{ clipPath: 'inset(0 0 0 0 round 40px)', opacity: 1 }, { opacity: 1, offset: .6 }, { clipPath: inset(o.from, 28), opacity: 0 }], 340, IOSE).then(kill); return; } if (MODAL[o.name]) { play(e, [{}, { transform: 'translateY(100%)' }], 360, IOSE).then(kill); return; } const u = below(o); play(e, [{}, { transform: `translateX(${100 * XS()}%)` }], 380, IOSE).then(kill); under(u, [{ transform: `translateX(${-28 * XS()}%)`, filter: 'brightness(.88)' }, { transform: 'none', filter: 'brightness(1)' }], 380); }
  else if (o.kind === 'sheet') { play($('.scrim', e), [{}, { opacity: 0 }], 260); play($('.sheet', e), [{}, { transform: 'translateY(110%)' }], 340, IOSE).then(kill); sunk(); }
  else if (o.kind === 'menu') play($('.menu', e), [{}, { opacity: 0, transform: 'scale(.7)' }], 180, IOSE).then(kill);
  else play(e, [{}, { opacity: 0 }], 160).then(kill);
};
// a tall sheet sits in front of the page: the page steps back
const sunk = () => requestAnimationFrame(() => $('#phone').classList.toggle('sunk', stack.some((o) => o.kind === 'sheet' && o.el.isConnected && $('.sheet', o.el).offsetHeight > 690)));
sheet = function (f, o = {}) { $('#snack').replaceChildren();
  const el = document.createElement('div'); el.className = 'ov'; el.innerHTML = `<div class="scrim" data-a="back"></div><div class="sheet ${o.cls || ''}" role="dialog" aria-modal="true"><div class="grab"><b></b></div><div class="in"></div></div>`; $('#over').append(el);
  const s = { kind: 'sheet', el, in: $('.in', el), f, off: o.off, id: uid++, d: o.d || {} }; stack.push(s); paint(s.in, f(s)); play($('.scrim', el), [{ opacity: 0 }, { opacity: 1 }], 300); play($('.sheet', el), [{ transform: 'translateY(100%)' }, { transform: 'none' }], 500, IOSE); o.ready?.(s); sync(); sunk(); setTimeout(sunk, 60); closer(s); return s;
};
const closer = (s) => requestAnimationFrame(() => { const w = $('.sheet', s.el); if (!w || $(':scope>.shx', w) || $('.cx', w) || $('.in', w).firstElementChild?.matches('.grp,.li')) return; if ($$('.in button', w).some((b) => /^(Cancel|Not now|Close|Done|OK|Keep|Stay|No)\b/.test(b.textContent.trim()))) return; const wr = w.getBoundingClientRect(), zz = wr.right - 66 * wr.width / w.offsetWidth, yy = wr.top + 60 * wr.width / w.offsetWidth; if ($$('.in button,.in input', w).some((b) => { const r = b.getBoundingClientRect(); return r.width && r.right > zz && r.top < yy; })) return; const b = document.createElement('button'); b.className = 'shx gl'; b.dataset.a = 'back'; b.setAttribute('aria-label', 'Close'); b.innerHTML = ic('close'); w.append(b); w.classList.add('hasx'); });
dialog = function (f, o = {}) { const el = document.createElement('div'); el.className = 'ov dg'; el.innerHTML = `<div class="scrim"></div><div class="dialog ${o.cls || ''}" role="alertdialog"><div class="in"></div></div>`; $('#over').append(el); const s = { kind: 'dialog', el, in: $('.in', el), f, off: o.off, d: o.d || {} }; stack.push(s); paint(s.in, f(s)); play(el, [{ opacity: 0 }, { opacity: 1 }], 200); play($('.dialog', el), [{ transform: 'scale(1.14)' }, { transform: 'none' }], 340, IOSE); return s; };

// swipe from the left edge: the page follows the finger, the page below comes with it
DR.back = {
  start(g) { const o = top_(); g.cp = o?.name === 'camp' && $('.cpm.on'); g.o = o && o.kind === 'page' && !g.cp ? o : null; g.el = S.locked || R.shadeOpen() || !g.o ? null : g.o.el; g.u = g.el ? below(g.o) : null; g.x0 = 0; },
  move(g) { if (g.cp) { g.cp.style.transition = 'none'; g.cp.style.transform = `translateX(${Math.max(0, g.dx * XS()) * XS()}px)`; return; } if (!g.el) return; const x = g.x0 = Math.max(0, g.dx * XS()), q = x / IW; g.el.style.transform = `translateX(${x * XS()}px)`; g.el.classList.add('bk'); if (g.u) { g.u.style.transform = `translateX(${-28 * XS() * (1 - q)}%)`; g.u.style.filter = `brightness(${.88 + .12 * q})`; } },
  end(g, c) { if (g.cp) { g.cp.style.transition = g.cp.style.transform = ''; const x = g.dx * XS(); if (!c && (x > IW * .4 || (g.v * XS() > .5 && x > 30))) back(); return; } if (!g.el) return; const x = g.x0 || 0, ok = !c && (x > IW * .4 || (g.v * XS() > .5 && x > 30)), el = g.el, u = g.u, q = x / IW; el.style.transform = ''; el.classList.remove('bk'); if (u) { u.style.transform = ''; u.style.filter = ''; }
    const uf = [{ transform: `translateX(${-28 * XS() * (1 - q)}%)`, filter: `brightness(${.88 + .12 * q})` }];
    if (ok && g.o.name === 'call') { on.callmin(); return; }
    if (ok) { if (S.ps) PSX.clear(); stack.splice(stack.indexOf(g.o), 1); g.o.off?.(); el.style.pointerEvents = 'none'; play(el, [{ transform: `translateX(${x * XS()}px)` }, { transform: `translateX(${100 * XS()}%)` }], 260, IOSE).then(() => el.remove()); under(u, [...uf, { transform: 'none', filter: 'brightness(1)' }], 260); sync(); }
    else { play(el, [{ transform: `translateX(${x * XS()}px)` }, { transform: 'none' }], 300, IOSE); under(u, [...uf, { transform: `translateX(${-28 * XS()}%)`, filter: 'brightness(.88)' }], 300); } }
};
{ const e0 = DR.sheet.end; DR.sheet.end = (g) => { e0(g); sunk(); }; }

// ---------- glass tab bar, with Dina beside it ----------
drawNav = function () {
  const n = $('#nav'); n.classList.toggle('hide', !!pageTop() || !!S.gate || !!S.sel || !!S.lsel); sunk(); if (S.gate) return;
  const b = { now: needs().length, chat: S.chats.reduce((a, c) => a + (c.k === 'direct' || c.un > 2 || newCo() ? c.un : 0), 0), agents: newCo() ? 0 : S.jobs.filter((j) => isNeed(j) && own(j)).length }, T = [['now', 'sunny', 'Now'], ['office', 'apartment', 'Office'], ['chat', 'chat_bubble', 'Chat'], ['work', 'task_alt', 'Work'], ['agents', 'smart_toy', 'Agents']];
  n.classList.toggle('min', !!tabEl[tab]?.el.classList.contains('down') && tab !== 'office');
  paint(n, `<div class="tbr gl"><i class="p" style="--k:${T.findIndex((t) => t[0] === tab)}"></i>${T.map((t) => `<button class="nvb ${tab === t[0] ? 'on' : ''}" data-a="go:${t[0]}" role="tab" aria-selected="${tab === t[0]}"><span class="nb">${ic(t[1])}${b[t[0]] ? `<em class="num">${b[t[0]]}</em>` : ''}</span><span>${t[2]}</span></button>`).join('')}</div><button class="di gl" data-a="open:dina" aria-label="Ask Dina"><img src="assets/dina-wave.webp" alt=""></button>`);
};
{ const s0 = onScroll; onScroll = (el, s) => { const a = el.classList.contains('down'); s0(el, s); if (a !== el.classList.contains('down') && el === tabEl[tab]?.el) $('#nav').classList.toggle('min', !a && tab !== 'office'); }; }

// ---------- status bar and Dynamic Island ----------
const GLY = { sig: '<svg viewBox="0 0 18 12" width="18"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.500" width="3" height="6.500" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg>', wifi: '<svg viewBox="0 0 17 12" width="17"><path d="M8.500 2.400c2.300 0 4.400.9 6 2.400l1.100-1.200A10.300 10.300 0 0 0 8.500.7C5.700.7 3.200 1.800 1.400 3.600l1.100 1.200a8.700 8.700 0 0 1 6-2.400Zm0 3.900c1.200 0 2.300.500 3.200 1.200l1.100-1.200a6.400 6.400 0 0 0-8.600 0l1.100 1.200c.9-.7 2-1.200 3.200-1.200Zm0 3.400a3 3 0 0 0-1.900.6L8.500 12l1.900-1.700a3 3 0 0 0-1.900-.6Z"/></svg>', plane: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M21 16v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z" transform="rotate(90 12 12)"/></svg>' };
let isX = 0; // the island is held open
const ring = (p) => `<svg class="rg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9" pathLength="100" stroke-dasharray="${Math.round(p * 100)} 100"/></svg>`, bars = (n = 5) => `<span class="ibars">${'<i></i>'.repeat(n)}</span>`;
function islandNow() {
  const c = S.call, t = S.timer, p = pageTop(), away = S.locked || !S.inApp; if (S.gate && !S.lv0) return null;
  if (S.lv0) return { k: 'lv', a: ic(S.lv0.chip[0]), b: S.lv0.chip[1], go: 'isx' , x: S.lv0.h };
  if (c && !over(c) && (c.min || away || p?.name !== 'call')) return { k: 'call', a: cFc(c.who[0] || S.me, 26), b: '<span data-t="call"></span>', col: '#5CE08A', bars: c.st === 'on', go: 'lgo:call', x: lives()[0] };
  if (S.vc && (away || !['dina', 'voice'].includes(p?.name))) return { k: 'dina', a: face('dina', 26), b: '<span data-t="vc"></span>', col: '#D3CDF6', bars: 1, go: 'dcall', x: lives().find((h) => /data-k="ld"/.test(h)) };
  if (t && t.run) { const L = lives(), i = L.findIndex((h) => /data-k="lt"/.test(h)); return { k: 'timer', a: ic('timer'), b: '<span data-t="timer"></span>', col: '#F6D06A', go: 'lgo:task', x: L[i] }; }
  if (away) { const L = lives(), m = L.find((h) => /data-k="lm"/.test(h)), j = L.find((h) => /data-k="la"/.test(h)); if (m) return { k: 'sync', a: face('lina', 26, { dot: false }), b: `<span data-t="live">${liveMin()}</span> min`, col: '#FF8577', go: 'lgo:sync', x: m }; if (j) { const jb = S.jobs.find((x) => x.fresh && x.st === 'work'); return { k: 'job', a: face(jb.ag, 26), b: ring(jb.p), col: '#F5CBB6', go: 'lgo:job', x: j }; } }
  return null;
}
function drawIsland() { const e = $('#isl'), v = islandNow(), ph = $('#phone'); if (!v || S.shade) isX = 0; e.className = v ? (isX && v.x ? 'x' : 'c') : ''; e.dataset.a = v && !isX ? v.go : ''; if (!v) delete e.dataset.a; e.dataset.l = v ? 'isx' : ''; if (!v) delete e.dataset.l; ph.classList.toggle('isl', !!v); paint(e, v ? (isX && v.x ? `<div class="xx" data-k="x${v.k}">${v.x}</div>` : `<div class="cc" data-k="${v.k}" style="color:${v.col || '#fff'}">${v.a}<span class="sp"></span>${v.bars ? bars(4) : ''}<b>${v.b}</b></div>`) : ''); }
on.isx = () => { isX = !isX; drawIsland(); live(); if (isX) { clearTimeout(on.isx.t); on.isx.t = setTimeout(() => { isX = 0; drawIsland(); live(); }, 6000); } };
drawSys = function () {
  const p = pageTop(), ph = $('#phone'), L = $('#launcher'); $('#win').classList.toggle('off', !S.inApp && !$('#win').getAnimations().length); paint(L, homeHtml());
  const dark = S.shade ? true : S.locked ? true : !S.inApp ? true : S.gate === 'welcome' || ['call', 'photo', 'camera'].includes(p?.name) || !!$('.wx.dk0,.hrgo', p?.el); ph.style.setProperty('--sc', dark ? '#fff' : 'var(--ink)'); ph.style.setProperty('--gc', (dark && !(S.inApp && !S.locked && top_()?.kind === 'sheet')) ? '#fff' : 'var(--ink)');
  paint($('#status'), `<b><span data-t="clock">${clock()}</span>${hush() ? ic(S.dnd ? 'bedtime' : 'bedtime') : ''}</b><span class="sp"></span><span class="gls">${GLY.sig}${S.offline ? GLY.plane : GLY.wifi}<i class="bat"><u></u></i></span>`);
  drawIsland(); const k = $('#lock'); k.className = S.locked ? 'on' + (S.aod ? ' aod' : '') : ''; if (S.locked) paint(k, lockHtml()); else if (k.firstChild) k.innerHTML = '';
  if (S.shade && $('.shd')) paint($('.shd'), shadeHtml()); const h = hudHtml(), H = $('#huds'); if (h) paint(H, h); else if (H.firstElementChild && !H._b) { H._b = 1; play(H.firstElementChild, [{}, { transform: 'translateY(-150%)' }], 300, IOSE).then(() => { H._b = 0; if (!hudHtml()) H.innerHTML = ''; }); }
  drawPip(); live();
};

// ---------- notifications ----------
const appI = '<span class="appi"><img src="assets/logo.png" alt=""></span>';
nIcon = (n) => (n.who ? `<span class="nwho">${face(n.who, 40, { dot: false })}${appI}</span>` : n.app === 'Mail' ? `<span class="appi big ml">${ic('mail')}</span>` : '<span class="appi big"><img src="assets/logo.png" alt=""></span>');

// ---------- Notification Centre (pull from the top) and Control Centre (pull from the top right) ----------
const cq = (i, t, a, v, c) => `<button class="cq ${v ? 'on' : ''}" style="--c:${c || '#fff'}" data-a="${a}" aria-pressed="${!!v}" aria-label="${t}">${ic(i)}</button>`;
shadeHtml = function () {
  const N_ = notif(), L = lives(), t = S.timer;
  if (S.cc) return `<div class="ccn" data-drag="shadeup"><div class="ccr"><button class="cx" data-a="shade:0" aria-label="Close">${ic('close')}</button></div><div class="ccg">
    <div class="cm m4">${cq('wifi', 'Wi-Fi', 'net', !S.offline, '#0A84FF')}<span class="cq on" style="--c:#30D158">${ic('phone')}</span>${cq('bedtime', 'Do not disturb', 'dnd', hush(), '#5E5CE6')}<span class="cq on" style="--c:#0A84FF">${ic('headphones')}</span></div>
    <button class="cm wd1 c-lilac" data-a="qdina"><img src="assets/dina-headset.webp" alt=""><b>Ask Dina</b></button>
    <button class="cm cw ${S.dot !== 'away' ? 'on' : ''}" data-a="qstat"><i class="dot ${S.dot}"></i><span class="lt"><b>My status</b><small>${DOTS[S.dot][0]}</small></span></button>
    <div class="cm sl"  data-drag="briv"><i style="height:${(S.bri ?? 1) * 100}%"></i>${ic('light_mode')}</div>
    <button class="cm sq" data-a="lock" aria-label="Lock">${ic('lock')}</button><button class="cm cw ${t?.run ? 'on' : ''}" data-a="qtimer">${ic('timer')}<span class="lt"><b>Timer</b><small>${t ? '<em data-t="timer"></em>' : 'Off'}</small></span></button><button class="cm sq ${night() ? 'nt1' : ''}" data-a="qdark" aria-label="Night">${ic(night() ? 'light_mode' : 'dark_mode')}</button></div></div>`;
  const [h, m] = clock().split(':');
  return `<div class="shin body scroll" data-drag="shadeup"><div class="lkd2">Friday 20 November</div><div class="lkt2">${h}:${m}</div>${L.length ? `<div class="ng" data-k="lv">${L.join('')}</div>` : ''}<div class="nct"><b>Notification Centre</b>${N_.length ? `<button class="cx" data-a="nclear" aria-label="Clear all">${ic('close')}</button>` : ''}</div>${N_.length ? `<div class="ng" data-k="ns">${N_.map((n) => swipe('n' + n.id, null, ['close', `ndrop:${n.id}`, '', 'c-cloud'], nCard(n))).join('')}</div>` : '<div class="nemp">No notifications</div>'}<div class="shx" data-a="shade:0"></div></div>`;
};
{ const s0 = DR.shade.start, a0 = shadeOn, o0 = shadeOff; DR.shade.start = (g) => { if (!S.shade) S.cc = g.x > IW * .62 ? 1 : 0; s0(g); }; on.shade = (v) => { if (v === '0') shadeOff(); else { S.cc = 0; shadeOn(); } }; on.ccopen = () => { S.cc = 1; shadeOn(); };
  shadeOn = (from) => { a0(from); $('.shd')?.classList.toggle('cc', !!S.cc); }; shadeOff = (y) => o0(y); }
DR.briv = { axis: 'xy', move(g) { const r = rectIn(g.del); S.bri = clamp(1 - (g.p.y - r.y) / r.h, .12, 1); $('i', g.del).style.height = S.bri * 100 + '%'; dim(); }, end() { sync(); } };

// ---------- lock screen ----------
lockHtml = () => { const [h, m] = clock().split(':');
  if (S.inc) return `<div class="lkin c-${P[S.inc.who].c}"><p>Workplace call</p><h1>${P[S.inc.who].n}</h1>${face(S.inc.who, 190, { dot: false })}<div class="lkb"><span><button class="k end" data-a="decline" aria-label="Decline">${ic('call_end')}</button>Decline</span><span><button class="k an" data-a="answer2" aria-label="Accept">${ic('call')}</button>Accept</span></div></div>`;
  return `<div class="wlp"></div><div class="lkc" data-drag="unlock" ${S.aod ? 'data-a="wake"' : ''}><div class="lkd2">Friday 20 November</div><div class="lkt2">${h}:${m}</div>${S.aod ? '' : `<div class="lks"><div class="ng" data-k="ns">${notif().slice(0, lives().length > 1 ? 2 : 3).map((n) => swipe('n' + n.id, null, ['close', `ndrop:${n.id}`, '', 'c-cloud'], nCard(n))).join('')}</div><div class="ng" data-k="lv">${lives().join('')}</div></div>`}<div class="lkq"><span class="cq">${ic('flashlight')}</span><button class="cq" data-a="unlock" aria-label="Open Workplace">${ic('apartment')}</button></div></div>`; };

// ---------- home screen with widgets ----------
homeHtml = function () {
  const n = needs(), f = n[0], g = S.gate, e = S.ev.filter((x) => myE(x) && x.d === 20 && x.s > mins() && !x.over).sort((a, b) => a.s - b.s)[0], t = S.timer, k = t ? task(t.id) : openMine()[0], who = newCo() ? [] : team().filter((x) => ['in', 'busy', 'focus'].includes(stat(x)[0]));
  const fx = f && (f.s ? f.s.t : f.kind === 'hours' ? 'Send last week’s task time' : f.t ? f.t.t : f.c ? f.c[2] : f.j.t);
  const A = [['app', `<span class="ai ink" id="appic"><img src="assets/logo.png" alt=""></span>`, 'Workplace'], ['', `<span class="ai" style="background:#fff;color:#E5483C"><small>FRI</small><b>20</b></span>`, 'Calendar'], ['', `<span class="ai" style="background:linear-gradient(#5AC8FA,#0A84FF)">${ic('mail')}</span>`, 'Mail'], ['', `<span class="ai" style="background:#fff;color:#F6A723">${ic('note')}</span>`, 'Notes']], D = [['phone', '#30D158'], ['chat_bubble', '#34C759'], ['language', '#0A84FF'], ['camera', '#8E8E93']];
  return `<div class="wlp"></div><div class="lch"><div class="wrow"><div class="wd c-butter" data-a="wgo:${g ? 'app' : f ? 'need' : 'now'}" role="button">${g ? '<b class="wt">Sign in to see your day</b><img src="assets/dina-wave.webp" alt="">' : f ? `<span class="wn">${n.length}</span><small>${n.length === 1 ? 'needs' : 'need'} you</small><b class="wt">${esc(fx)}</b>` : '<b class="wt">Nothing needs you</b><img src="assets/dina-celebrate.webp" alt="">'}</div>
  <div class="wd c-lilac ${t?.run ? 'run' : ''}" data-a="wgo:${k ? 'task' : 'work'}" role="button"><small>${t ? 'Timer' : 'Next task'}</small><b class="wt">${k && !g ? esc(k.t) : 'No task'}</b><div class="row wfo"><b class="wtm" data-t="timer">0:00</b>${k && !g ? `<button class="wplay" data-a="timer:${k.id}" aria-label="Start or pause">${ic(t?.run ? 'pause' : 'play_arrow')}</button>` : ''}</div></div></div>
  <div class="wd wide" data-a="wgo:office" role="button"><img class="isl0" src="assets/welcome.jpg" alt=""><span class="lt"><b class="wt">${g || newCo() ? 'Office' : `${inCount()} in the office`}</b>${g || !e ? '' : `<small>${esc(e.t)} at ${hma(e.s)}</small>`}</span>${g ? '' : faces(who.slice(0, 4), 34)}</div>
  <div class="apps">${A.map((a) => a[0] ? `<button data-a="wgo:${a[0]}" data-l="shortcuts">${a[1]}${n.length && !g ? `<em class="num">${n.length}</em>` : ''}<small>${a[2]}</small></button>` : `<span>${a[1]}<small>${a[2]}</small></span>`).join('')}</div>
  <div class="hsr" data-a="wgo:ask" role="button">${ic('auto_awesome')}<span>Ask Dina</span></div>
  <div class="hdk gl">${D.map((d) => `<span class="ai" style="background:${d[1]}">${ic(d[0])}</span>`).join('')}</div></div>`;
};

// ---------- alerts from iOS ----------
askPerm = function (k, cb) { if (S.perm[k] === true && k !== 'note') { cb?.(); return; } if (k === 'note' && S.perm.note === true && !S.gate) { cb?.(); return; }
  const T_ = { mic: ['Would Like to Access the Microphone', 'People hear you in calls and in the office.'], cam: ['Would Like to Access the Camera', 'People see you in video calls.'], note: ['Would Like to Send You Notifications', 'Notifications may include alerts, sounds and icon badges.'] }[k], d = document.createElement('div'); d.className = 'perm'; d.innerHTML = `<div class="scrim"></div><div class="dialog al"><h2>“Workplace” ${T_[0]}</h2><p>${T_[1]}</p><div class="row">${['Don’t Allow', 'Allow'].map((x) => `<button class="btn tonal">${x}</button>`).join('')}</div></div>`; $('#sys').append(d); play($('.scrim', d), [{ opacity: 0 }, { opacity: 1 }], 200); play($('.dialog', d), [{ transform: 'scale(1.14)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320, IOSE);
  $$('button', d).forEach((b, i) => { b.onclick = (e) => { e.stopPropagation(); S.perm[k] = !!i; play(d, [{}, { opacity: 0 }], 180).then(() => d.remove()); sync(); cb?.(); }; }); };

// ---------- the iPhone in the page ----------
fit = function () { const small = innerWidth < 760, w = small ? innerWidth : innerWidth - 300, h = innerHeight - (small ? 30 : 0), D = $('#device'), full = small && innerWidth <= 480 && h / (w / IW) >= 640; document.body.classList.toggle('framed', !small); document.body.classList.toggle('boxed', small && !full); if (full) { K = w / IW; PH = Math.round(h / K); } else if (small) { PH = h >= 640 ? 874 : 700; K = Math.min(1, (h - 20) / (PH + 28), (w - 20) / (IW + 28)); } else { PH = 874; K = Math.min(.95, (h - 24) / 902); } $('#phone').style.height = PH + 'px'; D.style.transform = `translate(-50%,-50%) scale(${K})`; $('#phone').classList.toggle('short', PH < 800); };

// ---------- time is picked on a wheel ----------
{ const IH = 36, go = (a) => { const [n, ...r] = a.split(':'); on[n](...r); }, col = (k, L, c) => `<div class="wh1" data-w1="${k}" data-c="${L.indexOf(c)}" role="listbox" aria-label="${k === 'h' ? 'Hour' : k === 'm' ? 'Minutes' : 'AM or PM'}">${L.map((x) => `<button type="button" class="${x === c ? 'on' : ''}" role="option" aria-selected="${x === c}">${x}</button>`).join('')}</div>`;
  const base = window.IOS; window.IOS = (root, el) => { base(root, el); $$('.tp2', root).forEach((t) => { const B = $$('button', t), v = $$('b', t).map((x) => x.textContent.trim()), n = B.map((b) => Math.abs(+b.dataset.a.match(/-?\d+$/)[0])), st = Math.min(...n), a = B[0].dataset.a.replace(/-?\d+$/, '').replace(':-1:', ':1:');
    const box = t.parentNode, sg = $('.seg', box), ap = sg ? $('.on', sg)?.textContent.trim() : /\bPM\b/.test($('h2', box)?.textContent || '') ? 'PM' : 'AM', M = [...new Set([...Array.from({ length: 60 / st }, (_, i) => i * st), +v[1]])].sort((x, y) => x - y).map((x) => String(x).padStart(2, '0'));
    const w = document.createElement('div'); w.className = 'whl'; w.dataset.act = a; w.innerHTML = '<i></i>' + col('h', Array.from({ length: 12 }, (_, i) => String(i || 12)), v[0]) + col('m', M, v[1].padStart(2, '0')) + col('p', ['AM', 'PM'], ap); t.replaceWith(w); sg?.remove(); $('.pkq', box)?.remove(); requestAnimationFrame(seat); }); };
  let busy = 0; const seat = () => { if (busy) return; $$('.whl .wh1').forEach((c) => { const y = +c.dataset.c * IH; if (Math.abs(c.scrollTop - y) > 1) { c._s = 1; c.scrollTop = y; } }); };
  const pickd = (c) => { const i = Math.round(c.scrollTop / IH), was = +c.dataset.c; busy = 0; if (i === was) return seat(); const t = $$('button', c), a = c.parentNode.dataset.act, d = c.dataset.w1 === 'h' ? (i - was) * 60 : c.dataset.w1 === 'm' ? +t[i].textContent - +t[was].textContent : i ? 720 : -720; go(a + d); requestAnimationFrame(seat); };
  document.addEventListener('scroll', (e) => { const c = e.target; if (!c.matches?.('.wh1')) return; if (c._s) { c._s = 0; return; } busy = 1; clearTimeout(c._t); c._t = setTimeout(() => pickd(c), 140); }, true);
  document.addEventListener('click', (e) => { const b = e.target.closest?.('.wh1 button'); if (b) b.parentNode.scrollTo({ top: [...b.parentNode.children].indexOf(b) * IH, behavior: 'smooth' }); });
}
/* a page that did not load puts the keyboard away, so Try again is in reach */
{ const w0 = WEB.show; WEB.show = function (...a) { const r = w0.apply(this, a); setTimeout(() => { if (document.querySelector('#phone [data-k=psc]') && IME.open) IME.hide(); }, 500); return r; }; }

// who waits for you: one slim row above the cards. The front one says its name, a tap brings another card to the front
