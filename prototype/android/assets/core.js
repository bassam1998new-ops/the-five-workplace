// Shapes, small DOM diff, back stack, sheets, gestures. Everything else builds on this file.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ic = (n, c = '') => `<i class="ic ${c}" aria-hidden="true">${n}</i>`;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Material shapes as polygons with the same number of points, so they morph into each other ----------
const N = 72;
const poly = (f) => 'polygon(' + Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI - Math.PI / 2, r = f(a + Math.PI / 2) * 50; return (50 + r * Math.cos(a)).toFixed(1) + '% ' + (50 + r * Math.sin(a)).toFixed(1) + '%'; }).join(',') + ')';
const wave = (n, d, p = 0) => (a) => 1 - d + d * Math.cos(n * a + p);
const flat = (n, soft) => (a) => { const s = (2 * Math.PI) / n, m = ((((a + s / 2) % s) + s) % s) - s / 2, k = Math.cos(Math.PI / n) / Math.cos(Math.abs(m) - Math.PI / n); return Math.min(1, k * (1 - soft) + soft * .93); };
const box = (e) => (a) => { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return Math.min(1, Math.pow(Math.pow(c, e) + Math.pow(s, e), -1 / e)) * (e > 2 ? .96 : 1); };
const SH = {
  circle: poly(() => 1), square: poly((a) => box(7)(a)), cookie4: poly(wave(4, .085, Math.PI)), cookie6: poly(wave(6, .07)), cookie7: poly(wave(7, .06)), cookie9: poly(wave(9, .05)), cookie12: poly(wave(12, .04)),
  clover: poly((a) => .62 + .38 * Math.pow(Math.abs(Math.sin(2 * a)), .7)), flower: poly((a) => .74 + .26 * Math.pow(Math.abs(Math.sin(4 * a)), .8)), sunny: poly((a) => .84 + .16 * Math.pow(.5 + .5 * Math.cos(8 * a), .8)),
  penta: poly(flat(5, .35)), gem: poly(flat(6, .3)), tri: poly(flat(3, .45)), arch: poly((a) => { const c = Math.cos(a); return c > 0 ? 1 : box(5)(a) * .98; }), burst: poly((a) => .8 + .2 * Math.pow(.5 + .5 * Math.cos(12 * a), .7)), oval: poly((a) => { const x = Math.sin(a - .7), y = Math.cos(a - .7); return 1 / Math.sqrt(x * x / .5 + y * y); })
};
{ const st = document.createElement('style');
  // damped springs written as linear() so CSS and Compose feel alike
  const spring = (z, w, n = 40) => 'linear(' + Array.from({ length: n + 1 }, (_, i) => { const t = i / n, wd = w * Math.sqrt(1 - z * z); return i === n ? 1 : (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t))).toFixed(3); }).join(',') + ')';
  const ok = CSS.supports('transition-timing-function', 'linear(0,1)');
  st.textContent = ':root{' + Object.entries(SH).map(([k, v]) => `--s-${k}:${v}`).join(';') + `;--spring:${ok ? spring(.62, 13) : 'cubic-bezier(.3,1.5,.6,1)'};--soft:${ok ? spring(.85, 9) : 'cubic-bezier(.2,0,0,1)'}}` +
    '@keyframes loader{' + ['sunny', 'cookie9', 'penta', 'arch', 'cookie4', 'clover', 'gem', 'sunny'].map((k, i, a) => `${(i / (a.length - 1) * 100).toFixed(1)}%{clip-path:var(--s-${k});rotate:${i * 100}deg}`).join('') + '}' +
    '@keyframes talk{0%,100%{clip-path:var(--s-cookie9)}25%{clip-path:var(--s-sunny)}50%{clip-path:var(--s-flower)}75%{clip-path:var(--s-cookie7)}}' +
    '@keyframes hear{0%{clip-path:var(--s-cookie7);rotate:0deg;scale:1}25%{clip-path:var(--s-flower);scale:1.08}50%{clip-path:var(--s-cookie12);scale:.96}75%{clip-path:var(--s-sunny);scale:1.1}100%{clip-path:var(--s-cookie7);rotate:103deg;scale:1}}';
  document.head.append(st); }
const loader = (s = 48) => `<span class="loader" style="--z:${s}px"><b></b></span>`;
const EASE = () => getComputedStyle(document.documentElement).getPropertyValue('--soft') || 'ease';
const SPR = () => getComputedStyle(document.documentElement).getPropertyValue('--spring') || 'ease';
const play = (el, kf, ms = 420, easing) => { const a = el.animate(kf, { duration: still ? 1 : ms, easing: easing || 'cubic-bezier(.2,0,0,1)', fill: 'both' }); return new Promise((r) => { a.onfinish = () => { try { a.commitStyles?.(); } catch { /* gone */ } a.cancel(); r(); }; setTimeout(r, ms + 120); }); };

// wavy progress line, straight for what is left
const wavy = (p, o = {}) => { const w = o.w || 300, h = o.h || 14, m = h / 2, x = clamp(p, 0, 1) * w; let d = `M0 ${m}`; for (let i = 0; i <= w + 40; i += 10) d += `q5 ${(i / 10) % 2 ? 6 : -6} 10 0`; return `<svg class="wavy ${o.c || ''}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${Math.round(p * 100)}%"><line x1="${Math.min(w - 3, x + 9)}" x2="${w - 3}" y1="${m}" y2="${m}" class="t"/><circle cx="${w - 3}" cy="${m}" r="2.2" class="d"/><svg x="0" y="0" ${p < .01 ? 'display="none"' : ''} width="${Math.max(4, x)}" height="${h}" overflow="hidden"><path d="${d}" class="v"/></svg></svg>`; };

// ---------- diff: keeps nodes, so toggles slide and shapes morph when state changes ----------
function morph(a, b) {
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.nodeType !== 1) return;
  for (const t of b.getAttributeNames()) if (a.getAttribute(t) !== b.getAttribute(t)) a.setAttribute(t, b.getAttribute(t));
  for (const t of a.getAttributeNames()) if (!b.hasAttribute(t) && t !== 'data-was') a.removeAttribute(t);
  if (a.hasAttribute('data-keep')) return;
  if (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') { if (document.activeElement !== a && a.value !== b.value) a.value = b.value; return; }
  kids(a, b);
}
const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-k') : null);
function kids(a, b) {
  const map = {}, old = [...a.childNodes].filter((n) => !n._bye); old.forEach((n) => { const k = keyOf(n); if (k) map[k] = n; });
  const free = old.filter((n) => !keyOf(n)); let cur = a.firstChild; const used = new Set();
  const skip = () => { while (cur && cur._bye) cur = cur.nextSibling; };
  for (const n of [...b.childNodes]) {
    skip(); const k = keyOf(n); let m = null;
    if (k) m = map[k] && map[k].nodeName === n.nodeName ? map[k] : null; else { const i = free.findIndex((f) => !used.has(f) && f.nodeName === n.nodeName && (f.nodeType !== 1 || (f.classList[0] || '') === (n.classList[0] || ''))); if (i >= 0) m = free[i]; }
    if (m) { used.add(m); m._mv = 0; if (m !== cur && cur && m.contains(document.activeElement)) { while (cur !== m) { const x = cur; cur = cur.nextSibling; x._mv = 1; a.append(x); } } if (m !== cur) a.insertBefore(m, cur); else cur = cur.nextSibling; morph(m, n); } else a.insertBefore(n, cur);
  }
  for (const n of old) if (!used.has(n)) {
    if (!n._mv && keyOf(n) && n.offsetHeight > 8 && !still && !n.closest('[data-cut]')) { n._bye = true; n.style.overflow = 'hidden'; n.style.pointerEvents = 'none'; const h = n.offsetHeight; n.animate([{ height: h + 'px', opacity: 1 }, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: 0 }], { duration: 260, easing: 'cubic-bezier(.3,0,.2,1)' }).onfinish = () => n.remove(); setTimeout(() => n.remove(), 400); } else n.remove();
  }
}
function paint(el, html) { const t = document.createElement('template'); t.innerHTML = html.trim(); window.ARP && ARP(t.content, el); if (!el.firstChild) { el.append(t.content); return; } const w = document.createElement('div'); w.append(t.content); kids(el, w); }

// ---------- pages, tabs and everything that can be closed with back ----------
const R = {}, on = {}, TABS = ['now', 'office', 'chat', 'work', 'agents'];
let tab = 'now', stack = [], tabEl = {}, zc = 1, K = 1, uid = 1;
const top_ = () => stack[stack.length - 1];
const pageTop = () => { for (let i = stack.length - 1; i >= 0; i--) if (stack[i].kind === 'page') return stack[i]; return null; };
function draw(o) { const f = R[o.name]; if (!f) return; let h = f(o.p || {}, o); if (S.ps) h = PSX.run(h, o); const first = !o.el.firstChild; paint(o.el, h); if (first) after(o); }
function after(o) { const s = $('.body', o.el); if (s) { s.addEventListener('scroll', () => onScroll(o.el, s), { passive: true }); onScroll(o.el, s); } if (R[o.name].ready) R[o.name].ready(o.el, o.p || {}, o); }
function onScroll(el, s) { const p = clamp((s.scrollTop - 6) / 46, 0, 1); el.style.setProperty('--p', p.toFixed(2)); el.classList.toggle('lift', s.scrollTop > 6); const d = s.scrollTop - (s._l || 0); if (Math.abs(d) > 6) { el.classList.toggle('down', d > 0 && s.scrollTop > 40); s._l = s.scrollTop; } }
let lazy = 0;
function sync() { cancelAnimationFrame(lazy); lazy = requestAnimationFrame(syncNow); }
function syncNow() {
  if (G && typeof G.own === 'object') { G.dirty = 1; return; } // never repaint under a moving finger
  { const h = document.documentElement, v = night() ? 'dark' : 'light'; if (h.dataset.theme !== v) { h.classList.add('swap'); h.dataset.theme = v; setTimeout(() => h.classList.remove('swap'), 60); } }
  const t = pageTop(), i = stack.indexOf(t);
  if (S.inApp !== false && !S.gate) { const o = tabEl[tab]; if (o) draw(o); }
  stack.forEach((o, k) => { if (o.kind !== 'page' || k >= i - 1) draw2(o); });
  drawNav(); drawDock(); drawSys();
}
const draw2 = (o) => (o.kind === 'page' ? draw(o) : o.kind === 'sheet' || o.kind === 'dialog' ? paint(o.in, S.ps ? PSX.run(o.f(o), o) : o.f(o)) : 0);
function goTab(n, quiet) {
  if (S.gate) return; if (S.ps && !quiet) PSX.clear(); if (n === tab && tabEl[n] && !quiet) { popAll(); const s = $('.body', tabEl[n].el); s?.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  popAll(); const old = tabEl[tab]; tab = n; S.sel = null; if (!tabEl[n]) { const el = document.createElement('section'); el.className = 'page tab t-' + n; $('#views').prepend(el); tabEl[n] = { kind: 'tab', name: n, el, p: {} }; }
  draw(tabEl[n]); TABS.forEach((k) => tabEl[k] && (tabEl[k].el.hidden = k !== n)); if (old && old.name !== n && !quiet) play(tabEl[n].el, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], 300, EASE()); sync();
}
const rectIn = (el) => { const a = el.getBoundingClientRect(), p = $('#phone').getBoundingClientRect(); return { x: (a.left - p.left) / K, y: (a.top - p.top) / K, w: a.width / K, h: a.height / K }; };
const inset = (r, rad = 24) => `inset(${Math.max(0, r.y)}px ${Math.max(0, 412 - r.x - r.w)}px ${Math.max(0, PH - r.y - r.h)}px ${Math.max(0, r.x)}px round ${rad}px)`;
let PH = 915;
function push(name, p = {}, from) {
  while (top_() && top_().kind !== 'page') { const o = stack.pop(); gone(o); }
  const t = pageTop(); if (t && t.name === name && JSON.stringify(t.p) === JSON.stringify(p)) return;
  const el = document.createElement('section'); el.className = 'page p-' + name; el.style.zIndex = 10 + ++zc; const o = { kind: 'page', name, p, el, id: uid++ }; if (from && from.isConnected && from.getBoundingClientRect().height > 20) o.from = rectIn(from);
  $('#views').append(el); stack.push(o); draw(o);
  o.from ? play(el, [{ clipPath: inset(o.from), opacity: .4 }, { opacity: 1, offset: .3 }, { clipPath: 'inset(0 0 0 0 round 0px)', opacity: 1 }], 460, EASE()) : play(el, [{ transform: 'translateX(28%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, EASE());
  sync(); return o;
}
function gone(o, fast) {
  o.off?.(); if (o.kind === 'mode') return; const e = o.el; e.style.pointerEvents = 'none'; const kill = () => e.remove(); if (fast) return kill();
  if (o.kind === 'page') { const kf = o.from ? [{ clipPath: 'inset(0 0 0 0 round 28px)', opacity: 1 }, { opacity: 1, offset: .6 }, { clipPath: inset(o.from), opacity: 0 }] : [{ opacity: 1 }, { transform: 'translateX(30%) scale(.94)', opacity: 0 }]; play(e, kf, 300).then(kill); }
  else if (o.kind === 'sheet') { play($('.scrim', e), [{}, { opacity: 0 }], 240); play($('.sheet', e), [{}, { transform: 'translateY(105%)' }], 260, 'cubic-bezier(.3,0,.8,.3)').then(kill); }
  else play(e, [{}, { opacity: 0 }], 140).then(kill);
}
// the phone's own back swipe closes the keyboard first; a button or a save always closes the page (see meet.js)
function sysBack() { if (typeof IME !== 'undefined' && IME.open) { IME.hide(); return true; } return back(); }
function back() { if (typeof IME !== 'undefined' && IME.open) { IME.hide(); return true; } if (R.shadeOpen()) { on.shade('0'); return true; } if (S.pick) { S.pick = null; sync(); return true; } const o = top_(); if (!o) { if (S.sel) { S.sel = null; sync(); return true; } if (S.gate) return false; if (tab !== 'now') { goTab('now'); return true; } return false; } if (o.name === 'call') { on.callmin(); return true; } if (S.ps) PSX.clear(); stack.pop(); gone(o); sync(); return true; }
function popAll(fast) { while (stack.length) gone(stack.pop(), fast); }
function closeOver() { while (top_() && top_().kind !== 'page') gone(stack.pop()); sync(); }

function sheet(f, o = {}) { $('#snack').replaceChildren();
  const el = document.createElement('div'); el.className = 'ov'; el.innerHTML = `<div class="scrim" data-a="back"></div><div class="sheet ${o.cls || ''}" role="dialog" aria-modal="true"><div class="grab"><b></b></div><div class="in"></div></div>`; $('#over').append(el);
  const s = { kind: 'sheet', el, in: $('.in', el), f, off: o.off, id: uid++, d: o.d || {} }; stack.push(s); paint(s.in, f(s)); play($('.scrim', el), [{ opacity: 0 }, { opacity: 1 }], 260); play($('.sheet', el), [{ transform: 'translateY(100%)' }, { transform: 'none' }], 460, EASE()); o.ready?.(s); sync(); return s;
}
function dialog(f, o = {}) { const el = document.createElement('div'); el.className = 'ov dg'; el.innerHTML = `<div class="scrim" data-a="back"></div><div class="dialog ${o.cls || ''}" role="alertdialog"><div class="in"></div></div>`; $('#over').append(el); const s = { kind: 'dialog', el, in: $('.in', el), f, off: o.off, d: o.d || {} }; stack.push(s); paint(s.in, f(s)); play(el, [{ opacity: 0 }, { opacity: 1 }], 160); play($('.dialog', el), [{ transform: 'scale(.86) translateY(16px)' }, { transform: 'none' }], 420, SPR()); return s; }
function menu(at, items) {
  const r = rectIn(at), el = document.createElement('div'); el.className = 'ov mn'; const up = r.y > PH * .55, right = r.x + r.w / 2 > 206;
  el.innerHTML = `<div class="scrim clear" data-a="back"></div><div class="menu" role="menu" style="${up ? `bottom:${PH - r.y + 6}px` : `top:${r.y + r.h + 6}px`};${right ? `right:${Math.max(12, 412 - r.x - r.w)}px` : `left:${Math.max(12, r.x)}px`};transform-origin:${right ? 'right' : 'left'} ${up ? 'bottom' : 'top'}">${items.map((m) => (m ? `<button role="menuitem" class="${m[3] || ''}" data-a="menupick:${m[1]}">${ic(m[0])}<span>${esc(m[2])}</span></button>` : '<hr>')).join('')}</div>`;
  $('#over').append(el); stack.push({ kind: 'menu', el }); play($('.menu', el), [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320, SPR());
}
on.menupick = (...a) => { const el = a.pop(), ev = a.pop(); const o = stack.pop(); if (o) gone(o); setTimeout(() => act(a.join(':'), el, ev), 30); };
on.back = () => back();
on.go = (n) => goTab(n);
on.open = (n, id, ev, el) => { if (typeof id !== 'string') { el = ev; id = null; } push(n, id ? { id } : {}, el?.closest('[data-from]') || null); };

let snT = 0;
function snack(t, label, fn) { const b = $('#snack'); clearTimeout(snT); b.innerHTML = `<div class="snack"><span>${esc(t)}</span>${label ? `<button>${esc(label)}</button>` : ''}</div>`; const s = b.firstChild; play(s, [{ transform: 'translateY(40px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, SPR()); const off = () => s.isConnected && play(s, [{}, { opacity: 0, transform: 'scale(.94)' }], 160).then(() => s.remove()); if (label) $('button', s).onclick = () => { fn(); off(); }; snT = setTimeout(off, label ? 5200 : 3000); }

function act(s, el, ev) { const a = s.split(':'), f = on[a[0]]; if (!f) { console.error('no action', s); return; } f(...a.slice(1), ev, el); }
const rest = (a) => a.filter((x) => typeof x === 'string');

// ---------- touch: one place decides who owns a drag ----------
var G = null; let noClick = 0;
const pt = (e) => { const r = $('#phone').getBoundingClientRect(); return { x: (e.clientX - r.left) / K, y: (e.clientY - r.top) / K }; };
function ripple(el, p) { const r = rectIn(el); if (r.w > 411 && r.h > 300) return; const cs = getComputedStyle(el), d = document.createElement('div'); d.className = 'rip'; const z = 2 * Math.hypot(r.w, r.h); d.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;border-radius:${cs.borderRadius};clip-path:${cs.clipPath};color:${cs.color}`; d.innerHTML = `<b style="left:${p.x - r.x - z / 2}px;top:${p.y - r.y - z / 2}px;width:${z}px;height:${z}px"></b>`; $('#phone').append(d); setTimeout(() => d.remove(), 520); }
function down(e) {
  if (e.button) return; if (G) { G.multi = true; return; } const p = pt(e), t = e.target, a = t.closest('[data-a],[data-l]');
  G = { x: p.x, y: p.y, p, t, e: e.pointerType, id: e.pointerId, t0: performance.now(), v: 0, vy: 0, lx: p.x, ly: p.y, lt: performance.now() };
  if (a && !t.closest('input,textarea') && !a.matches('.scrim')) ripple(a, p);
  const l = t.closest('[data-l]'); if (l) G.lp = setTimeout(() => { if (G && !G.own) { G.own = 'long'; noClick = performance.now() + 60000; try { navigator.vibrate?.(12); } catch { /* no */ } act(l.dataset.l, l, e); } }, 420);
  const h = t.closest('[data-hold]'); if (h) { G.own = 'hold'; G.h = h; on.hold(h, 'down', G, e); }
  const c = t.closest('[data-drag]'); if (c && DR[c.dataset.drag]) { G.d = DR[c.dataset.drag]; G.del = c; }
}
const DR = {}; // name: {axis:'x'|'y'|'xy', start, move, end}
function pick(dx, dy) {
  const t = G.t, hz = Math.abs(dx) > Math.abs(dy) * 1.1;
  if (t.closest('[data-edge]') && hz) { const s = t.closest('[data-edge]').dataset.edge; if ((s === 'l') === dx > 0) return DR.back; }
  if (t.closest('#gest') && dy < 0) return DR.home;
  if (t.closest('#status') && dy > 0) return DR.shade;
  if (G.d && (G.d.axis === 'xy' || (G.d.axis === 'x') === hz)) { if (!G.d.ok || G.d.ok(G, dx, dy)) return G.d; }
  const sw = t.closest('[data-sw]'); if (sw && hz) { G.del = sw; return DR.row; }
  const sh = t.closest('.sheet'); if (sh && !hz && dy > 0) { const sc = t.closest('.scroll'); if (!sc || sc.scrollTop < 1) { G.del = sh; return DR.sheet; } }
  const tabs = t.closest('[data-tabs]'); if (tabs && hz && !t.closest('.hs')) { G.del = tabs; return DR.tabs; }
  const b = t.closest('.body'); if (b?.dataset.pull != null && !hz && dy > 0 && b.scrollTop < 1) { G.del = b; return DR.pull; }
  if (G.e === 'mouse') { const s = hz ? t.closest('.hs') : t.closest('.scroll,.body'); if (s) { G.del = s; return hz ? DR.mx : DR.my; } }
  return null;
}
function move(e) {
  if (!G || e.pointerId !== G.id) return; const p = pt(e), dx = p.x - G.x, dy = p.y - G.y, n = performance.now(); if (n - G.lt > 8) { G.v = G.v * .3 + ((p.x - G.lx) / (n - G.lt)) * .7; G.vy = G.vy * .3 + ((p.y - G.ly) / (n - G.lt)) * .7; G.lx = p.x; G.ly = p.y; G.lt = n; } G.p = p; G.dx = dx; G.dy = dy;
  if (G.own === 'hold') { on.hold(G.h, 'move', G, e); return; }
  if (!G.own && Math.hypot(dx, dy) > 8) { clearTimeout(G.lp); const d = pick(dx, dy); G.own = d || 'none'; if (d) { noClick = n + 60000; try { $('#phone').setPointerCapture(e.pointerId); } catch { /* ended */ } d.start?.(G); } else if (G.e === 'mouse') noClick = n + 60000; }
  if (typeof G.own === 'object') G.own.move?.(G);
}
function up(e) { if (!G || e.pointerId !== G.id) return; clearTimeout(G.lp); const g = G; G = null; if (performance.now() - g.lt > 90) g.v = g.vy = 0; if (g.own === 'hold') { on.hold(g.h, e.type === 'pointercancel' ? 'cancel' : 'up', g, e); noClick = performance.now() + 60; return; } if (typeof g.own === 'object') { g.dx = g.dx || 0; g.dy = g.dy || 0; g.own.end?.(g, e.type === 'pointercancel'); } if (g.own) noClick = performance.now() + 60; if (g.dirty) sync(); }
addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('touchmove', (e) => { if (G && G.own && G.own !== 'none' && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('contextmenu', (e) => { if (e.target.closest('#phone')) e.preventDefault(); });
addEventListener('dragstart', (e) => e.preventDefault());
addEventListener('click', (e) => { if (performance.now() < noClick) { noClick = 0; e.preventDefault(); e.stopPropagation(); return; } noClick = 0; const a = e.target.closest('[data-a]'); if (a && !a.disabled) act(a.dataset.a, a, e); }, true);
addEventListener('keydown', (e) => { if (e.key === 'Escape') sysBack(); if (e.key === 'Enter' && e.target.dataset?.enter) { e.preventDefault(); act(e.target.dataset.enter, e.target, e); } });
addEventListener('input', (e) => { if (e.target.dataset?.in) act(e.target.dataset.in, e.target, e); });

// predictive back: the page shrinks under the finger and shows where back goes
DR.back = {
  start(g) { const o = top_(); g.side = g.t.closest('[data-edge]').dataset.edge; g.o = o; const ar = $('#backarrow'); ar.className = g.side; ar.innerHTML = ic('arrow_back'); ar.style.top = g.y - 28 + 'px'; g.root = !o && tab === 'now' && !S.sel && !S.gate; g.el = S.locked || R.shadeOpen() ? null : !o ? (g.root ? $('#win') : null) : o.kind === 'page' ? o.el : o.kind === 'sheet' ? $('.sheet', o.el) : null; if (g.root) $('#launcher').classList.add('peek'); if (g.el) g.el.classList.add('bk'); },
  move(g) { const q = clamp(Math.abs(g.dx) / 150, 0, 1), e = 1 - (1 - q) * (1 - q), ar = $('#backarrow'); g.q = q; ar.style.setProperty('--q', e); ar.classList.toggle('go', q > .42); if (g.el) { const s = 1 - .1 * e, x = (g.side === 'l' ? 1 : -1) * 14 * e, y = clamp(g.dy * .08, -20, 20) * e; g.el.style.transform = `translate(${x}px,${y}px) scale(${s})`; g.el.style.borderRadius = 32 * e + 'px'; } },
  end(g, c) { const ar = $('#backarrow'); ar.className = ''; const ok = !c && (g.q > .42 || Math.abs(g.v) > .5); if (g.el) { const el = g.el, t = el.style.transform; el.classList.remove('bk'); el.style.transform = ''; el.style.borderRadius = ''; if (ok && g.root) { on.home(null, null, t); return; } if (ok && g.o) { if (g.o.name === 'call') { on.callmin(); return; } stack.pop(); const o = g.o; o.off?.(); if (o.kind === 'page') { el.style.pointerEvents = 'none'; play(el, [{ transform: t, opacity: 1, borderRadius: '32px' }, { transform: t + ` translateX(${g.side === 'l' ? 90 : -90}px) scale(.9)`, opacity: 0, borderRadius: '32px' }], 220).then(() => el.remove()); } else gone(o); sync(); return; } play(el, [{ transform: t }, { transform: 'none' }], 300, SPR()); $('#launcher').classList.remove('peek'); } else if (ok) { if (!sysBack()) $('#launcher').classList.remove('peek'); } }
};
// side lists: bring one item to the reading edge, also from right to left
const toEdge = (h, o, pad = 16, how) => { const a = o.getBoundingClientRect(), b = h.getBoundingClientRect(), k = b.width / h.offsetWidth || 1, d = (window.Ar?.is ? a.right - b.right + pad * k : a.left - b.left - pad * k) / k; h.scrollTo({ left: h.scrollLeft + d, behavior: how || 'auto' }); };
DR.row = { // swipe a list row
  start(g) { g.f = $('.swf', g.del); g.acts = g.del.dataset.sw.split('|'); g.f.style.transition = 'none'; g.m = window.Ar?.is ? -1 : 1; },
  move(g) { let x = g.dx; if ((x * g.m > 0 && !g.acts[0]) || (x * g.m < 0 && !g.acts[1])) x *= .12; g.rx = x; g.f.style.transform = `translateX(${x}px)`; g.del.classList.toggle('r', x * g.m > 0); g.del.classList.toggle('lf', x * g.m < 0); const h = Math.abs(x) > 92; if (h !== g.hot) { g.hot = h; g.del.classList.toggle('hot', h); if (h) try { navigator.vibrate?.(8); } catch { /* no */ } } },
  end(g, c) { const a = g.rx * g.m > 0 ? g.acts[0] : g.acts[1], ok = !c && a && (Math.abs(g.rx) > 92 || (Math.abs(g.v) > .7 && Math.abs(g.rx) > 40)); g.f.style.transition = ''; const el = g.del; if (ok) { const stay = a.startsWith('~'); g.f.style.transform = stay ? '' : `translateX(${g.rx > 0 ? 420 : -420}px)`; setTimeout(() => { act(a.replace('~', ''), el, null); setTimeout(() => { el.classList.remove('r', 'lf', 'hot'); g.f.style.transform = ''; }, stay ? 200 : 420); }, stay ? 0 : 150); } else { g.f.style.transform = ''; setTimeout(() => el.classList.remove('r', 'lf', 'hot'), 240); } }
};
DR.sheet = { move(g) { g.del.style.transform = `translateY(${Math.max(0, g.dy)}px)`; }, end(g) { const el = g.del, y = Math.max(0, g.dy); el.style.transform = ''; if (y > 120 || g.vy > .6) { const o = top_(); if (o?.kind === 'sheet') { stack.pop(); o.off?.(); play($('.scrim', o.el), [{}, { opacity: 0 }], 220); play(el, [{ transform: `translateY(${y}px)` }, { transform: 'translateY(105%)' }], 220).then(() => o.el.remove()); sync(); } } else play(el, [{ transform: `translateY(${y}px)` }, { transform: 'none' }], 360, SPR()); } };
DR.tabs = { move(g) { g.del.style.transform = `translateX(${g.dx * .35}px)`; g.del.style.opacity = 1 - Math.min(.5, Math.abs(g.dx) / 400); }, end(g) { const el = g.del; el.style.transform = ''; el.style.opacity = ''; if (Math.abs(g.dx) > 70 || Math.abs(g.v) > .5) on.tabstep(el.dataset.tabs, (g.dx < 0) !== !!window.Ar?.is ? 1 : -1); else play(el, [{ transform: `translateX(${g.dx * .35}px)` }, { transform: 'none' }], 300, SPR()); } };
DR.my = { start(g) { g.s = g.del.scrollTop; }, move(g) { g.del.scrollTop = g.s - g.dy; }, end(g) { let v = -g.vy * 16; const el = g.del; const f = () => { if (Math.abs(v) < .4 || G) return; el.scrollTop += v; v *= .94; requestAnimationFrame(f); }; f(); } };
DR.mx = { start(g) { g.s = g.del.scrollLeft; g.del.style.scrollSnapType = 'none'; }, move(g) { g.del.scrollLeft = g.s - g.dx; }, end(g) { const el = g.del; const w = el.dataset.snap ? +el.dataset.snap : 0; if (w) el.scrollTo({ left: Math.round((el.scrollLeft - g.v * 180) / w) * w, behavior: 'smooth' }); else el.scrollBy({ left: -g.v * 160, behavior: 'smooth' }); setTimeout(() => { el.style.scrollSnapType = ''; }, 420); } };
DR.pull = { start(g) { g.i = document.createElement('div'); g.i.className = 'ptr'; g.i.innerHTML = loader(38); g.del.parentNode.append(g.i); }, move(g) { const y = Math.min(96, Math.max(0, g.dy) * .5); g.yy = y; g.i.style.transform = `translate(-50%,${y}px) scale(${Math.min(1, y / 60)})`; }, end(g) { const i = g.i; if (g.yy > 56) { i.classList.add('on'); setTimeout(() => { play(i, [{}, { transform: 'translate(-50%,0) scale(0)' }], 220).then(() => i.remove()); if (S.offline) snack('You are offline'); sync(); }, 1300); } else play(i, [{}, { transform: 'translate(-50%,0) scale(0)' }], 180).then(() => i.remove()); } };

// ---------- small parts used everywhere ----------
const btn = (t, a, c = 'tonal', i = '') => `<button class="btn ${c}" data-a="${a}">${i ? ic(i) : ''}<span>${esc(t)}</span></button>`;
const ib = (i, a, l, c = '') => `<button class="ib ${c}" data-a="${a}" aria-label="${esc(l)}">${ic(i)}</button>`;
const chip = (t, a, sel, i) => `<button class="chip ${sel ? 'on' : ''}" data-a="${a}" aria-pressed="${!!sel}">${ic(sel && !i ? 'check' : i || 'check', sel || i ? '' : 'no')}<span>${esc(t)}</span></button>`;
const seg = (items, cur, a, c = '') => `<div class="seg ${c}" role="tablist">${items.map(([k, t, i]) => `<button role="tab" aria-selected="${k === cur}" class="${k === cur ? 'on' : ''}" data-a="${a}:${k}">${i ? ic(i) : ''}<span>${esc(t)}</span></button>`).join('')}</div>`;
const sw = (v, a, l) => `<button class="switch ${v ? 'on' : ''}" role="switch" aria-checked="${!!v}" aria-label="${esc(l)}" data-a="${a}"><b>${ic(v ? 'check' : 'close')}</b></button>`;
const bar = (t, o = {}) => `<header class="bar">${o.lead ?? ib('arrow_back', 'back', 'Back')}<div class="bt">${o.keep ? `<b>${t}</b>` : `<b class="fade">${t}</b>`}${o.sub ? `<small>${o.sub}</small>` : ''}</div>${o.acts || ''}</header>`;
const head = (t, s = '') => `<div class="head ${t.length < 23 && !/[<&]/.test(t) ? 'sm' : ''}"><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div>`;
const li = (o) => `<div class="li ${o.c || ''}" ${o.k ? `data-k="${o.k}"` : ''} ${o.a ? `data-a="${o.a}" role="button" tabindex="0"` : ''} ${o.l ? `data-l="${o.l}"` : ''} ${o.from ? 'data-from' : ''}>${o.lead || ''}<div class="lt"><b>${o.t}</b>${o.s ? `<small>${o.s}</small>` : ''}</div>${o.end || ''}</div>`;
const swipe = (k, right, left, inner, o = {}) => `<div class="sw" data-k="${k}" data-sw="${right ? (right[2] || '') + right[1] : ''}|${left ? (left[2] || '') + left[1] : ''}">${right ? `<div class="swb a ${right[3] || ''}"><span>${ic(right[0])}</span></div>` : ''}${left ? `<div class="swb b ${left[3] || ''}"><span>${ic(left[0])}</span></div>` : ''}<div class="swf">${inner}</div></div>`;
const empty = (img, t, s, b = '') => `<div class="empty in"><img src="assets/${img}.webp" alt=""><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}${b}</div>`;

// large text: the phone says its text size, the whole app takes the roomy layout (.lgt)
const largeText = () => document.documentElement.classList.toggle('lgt', parseFloat(getComputedStyle(document.documentElement).fontSize) >= 20.8); largeText(); addEventListener('resize', largeText);
