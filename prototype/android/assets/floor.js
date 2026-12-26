// Edit the floor: tap an item to put it down, drag it, turn, copy, remove, undo. Save builds it in the 3D office.
// One list of pieces is the truth: the map, the 3D office and where people can walk all read it.
const walkHit = hit; const FLOOR = (() => {
  const ph = $('#phone'), VW = 23.4, VH = 18.6, ROOM = '#5146C7';
  // half width and half depth of each item, the size it has in the 3D office
  const HALF = { desk: [1.1, .85], plant: [.36, .36], sofa: [1.2, .55], lamp: [.42, .42], board: [1.1, .3], table: [.95, .95] };
  const NAME = { desk: 'Desk', plant: 'Plant', sofa: 'Sofa', lamp: 'Lamp', board: 'Board', table: 'Table' };
  const FL0 = { ...FL }, DOORS0 = { ...DOORS }, SPOT0 = { ...SPOT }; // the rooms the office starts with
  const ROOM0 = JSON.parse(JSON.stringify(ROOMS)), FLOORC0 = { ...FLOORC };
  const nameOf = (k) => ed?.set[k]?.n || ROOM0[k].n, colOf = (k) => ed?.set[k]?.c || `var(--${FC[k]})`, baseBox = (k) => { const [x, y, w, h] = FL0[k], r = ROOM0[k], q = ed.set[k]; return { id: k, base: 1, ex: 1, x, y, w, h, n: nameOf(k), c: colOf(k), seats: q?.seats || r.cap, kind: q ? q.kind : Object.keys(KIND).find((z) => KIND[z] === r.i) || '', book: q ? q.book : !!r.book, quiet: !!q?.quiet }; };
  const KIND = { Meeting: 'groups', Focus: 'headphones', Open: 'desk', Lounge: 'weekend' };
  const clone = (v) => JSON.parse(JSON.stringify(v)); let saved = null, ed = null, busy = 0;
  const first = () => { if (!PIECES.length) buildFloor(); return { items: PIECES.map((p) => ({ id: p.id, n: p.n, x: p.x, y: p.y, r: p.r, w: p.w, own: p.own || '' })), rooms: [], set: {} }; };
  const base = () => (saved ||= first());
  const start = () => (ed ||= { ...clone(base()), hist: [], sel: null, vy: 8.1, box: null, kind: 'room' });
  const changed = () => !!ed && JSON.stringify([ed.items, ed.rooms, ed.set]) !== JSON.stringify([base().items, base().rooms, base().set]);
  const reset = () => { ed = null; window.knockOff?.(); };
  const half = (p) => { const [a, b] = HALF[p.n], w = p.n === 'sofa' ? (p.w || 2.4) / 2 : a; return p.r % 2 ? [b, w] : [w, b]; };
  const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  const rect = (p, g = 0) => { const [w, d] = half(p); return [p.x - w - g, p.y - d - g, 2 * (w + g), 2 * (d + g)]; };
  const isWall = (q) => Math.min(q[2], q[3]) < .21;
  function fault(p) {
    const a = rect(p, -.04); if (a[0] < 0 || a[1] < 0 || a[0] + a[2] > 22 || a[1] + a[3] > 34) return 'Outside the office'; const m = view?.lim; if (m && (a[0] < m[0] || a[1] < m[1] || a[0] + a[2] > m[0] + m[2] || a[1] + a[3] > m[1] + m[3])) return 'You can change only your team’s area';
    const f = FIXED.find((q) => hit(a, q)); if (f) return isWall(f) ? 'A wall is in the way' : 'Something is already here';
    if (ed.rooms.some((r) => !r.area && walls(r).some((q) => hit(a, q)))) return 'A wall is in the way';
    if (Object.values(DOORS0).some(([x, y]) => hit(a, [x - 1, y - .8, 2, 1.6]))) return 'This blocks the door'; if (ed.rooms.some((r) => !r.area && hit(a, [doorOf(r)[0] - 1, doorOf(r)[1] - .8, 2, 1.6]))) return 'This blocks the door';
    if (ed.items.some((q) => q.id !== p.id && hit(a, rect(q, -.04)))) return 'Something is already here'; return '';
  }
  const push_ = () => { ed.hist.push(clone({ items: ed.items, rooms: ed.rooms, set: ed.set })); if (ed.hist.length > 50) ed.hist.shift(); };
  const cur = () => ed?.items.find((p) => p.id === ed.sel);

  // ---- a new room: thin walls with an opening on the side that faces the walkway
  function walls(r) { const { x, y, w, h } = r, t = .2, g = Math.min(1.7, h - .8), m = y + h / 2, L = x > 11; const side = (sx, open) => (open ? [[sx - t / 2, y, t, m - g / 2 - y], [sx - t / 2, m + g / 2, t, y + h - m - g / 2]] : [[sx - t / 2, y, t, h]]); return [[x, y - t / 2, w, t], [x, y + h - t / 2, w, t], ...side(x, L), ...side(x + w, !L)]; }
  const doorOf = (r) => (r.x > 11 ? [r.x, r.y + r.h / 2, -1] : [r.x + r.w, r.y + r.h / 2, 1]);
  function boxFault(b) { if (b.w < 2.4 || b.h < 2.4) return 'Make it a little bigger'; if (ed.kind === 'area' || b.base) return ''; if (Object.keys(DOORS0).some((k) => hit([b.x, b.y, b.w, b.h], FL0[k])) || ed.rooms.some((r) => !r.area && r.id !== b.id && hit([b.x, b.y, b.w, b.h], [r.x, r.y, r.w, r.h]))) return 'Rooms can’t overlap'; if (walls(b).some((q) => ed.items.some((p) => hit(q, rect(p, -.04))) || FIXED.some((p) => hit(q, p)))) return 'Something is in the way'; return ''; }

  // ---- drawing the map
  const FC = { meet: 'butter', open: 'lime', front: 'sky', focus: 'lilac', lounge: 'peach', team: 'mint', game: 'c4', garden: 'mint' };
  const R0 = (x, y, w, h, o = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" ${o}/>`;
  const T0 = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${o.s || .95}px;font-weight:${o.w || 650};fill:${o.c || 'var(--ink)'};pointer-events:none">${esc(t)}</text>`;
  const pill = (x, y, t, bad) => { const w = t.length * .54 + 1.2, X_ = clamp(x, w / 2 - .4, 22.4 - w / 2); return `${R0(X_ - w / 2, y - 1, w, 1.5, `rx=".75" style="fill:${bad ? 'var(--red)' : 'var(--cta)'}"`)}${T0(X_, y + .08, t, { s: .92, c: bad ? '#fff' : 'var(--ctf)' })}`; };
  function shape(p) {
    const w = 'fill:var(--c0);opacity:.92', k = 'fill:var(--ink);opacity:.28', a = (p.w || 2.4) / 2, S0 = { desk: () => R0(-1.1, -.82, 2.2, 1, `rx=".22" style="${w}"`) + `<circle cx="0" cy=".56" r=".27" style="${k}"/>`, plant: () => `<circle r=".36" style="${w}"/><circle r=".17" style="fill:var(--ok);opacity:.55"/>`, sofa: () => R0(-a, -.55, 2 * a, 1.1, `rx=".3" style="${w}"`) + R0(-a, -.55, 2 * a, .3, `rx=".15" style="${k}"`), lamp: () => `<circle r=".42" style="${w}"/><circle r=".2" style="fill:var(--butter)"/>`, board: () => R0(-1.1, -.3, 2.2, .6, `rx=".1" style="${w}"`) + R0(-1.1, -.3, 2.2, .14, `rx=".07" style="${k}"`), table: () => `<circle r=".95" style="${w}"/>` };
    return `<g transform="translate(${p.x} ${p.y}) rotate(${-90 * p.r})">${S0[p.n]()}</g>`;
  }
  const dash = (q, bad, g = .22) => R0(q[0] - g, q[1] - g, q[2] + 2 * g, q[3] + 2 * g, `rx=".3" fill="none" stroke-dasharray=".5 .35" style="stroke:${bad ? 'var(--red)' : ROOM};stroke-width:.16"`);
  const roomOf = (r) => `${R0(r.x, r.y, r.w, r.h, `rx=".25" style="fill:${r.c};opacity:${r.area ? .55 : 1}"`)}${r.area ? dash([r.x, r.y, r.w, r.h], 0, 0) : walls(r).map((q) => R0(...q, 'rx=".06" style="fill:var(--ink);opacity:.5"')).join('')}`; const tag = (r) => { const w = r.n.length * .58 + 1; return `<g style="pointer-events:none">${R0(r.x + r.w / 2 - w / 2, r.y + r.h / 2 - .65, w, 1.3, 'rx=".65" style="fill:var(--bg);opacity:.92"')}${T0(r.x + r.w / 2, r.y + r.h / 2 + .33, r.n)}</g>`; };
  function draw(v) {
    const m = v.mode, RM = ed.rooms.filter((r) => m !== 'box' || r.id !== ed.box?.id), s = cur(), bad = s && m === 'items' ? fault(s) : ''; const top = [...RM, ...(m === 'box' && ed.box ? [ed.box] : [])], nm = (k, [x, y, w, d]) => { if (m === 'box' && ed.box?.id === k) return ''; const t = nameOf(k), L = [x + w / 2 - t.length * .29 - .5, y + d - 1.62, t.length * .58 + 1, 1.3]; if (top.some((q) => hit(L, [q.x, q.y, q.w, q.h]))) return ''; return `<g style="pointer-events:none">${R0(x + w / 2 - t.length * .29 - .5, y + d - 1.62, t.length * .58 + 1, 1.3, 'rx=".65" style="fill:var(--bg);opacity:.92"')}${T0(x + w / 2, y + d - .64, t)}</g>`; };
    let h = R0(-.8, -.8, 23.6, 35.6, 'rx="1" style="fill:var(--c2)"') + Object.entries(FL0).map(([k, q]) => R0(...q, `rx=".25" style="fill:${colOf(k)}"`)).join('') + RM.map(roomOf).join('') + FIXED.filter((q) => q[2] !== .44).map((q) => R0(...q, `rx="${isWall(q) ? .06 : .22}" style="fill:var(--${isWall(q) ? 'ink' : 'c0'});opacity:${isWall(q) ? .5 : .85}"`)).join('') + ed.items.filter((p) => p !== s).map(shape).join('') + Object.entries(FL0).map(([k, q]) => nm(k, q)).join('') + RM.map(tag).join('');
    if (v.lim) { const [x, y, w, d] = v.lim; h += `<path fill-rule="evenodd" d="M-2-2H26V38H-2ZM${x} ${y}V${y + d}H${x + w}V${y}Z" style="fill:var(--bg);opacity:.72"/>` + (s ? '' : pill(11, 15, 'You can change only your team’s area')); }
    if (m === 'items' && s) { const q = rect(s); h += R0(q[0] - .22, q[1] - .22, q[2] + .44, q[3] + .44, `rx=".3" style="fill:var(--${bad ? 'redc' : 'lilac'});opacity:.9"`) + shape(s) + dash(q, bad) + pill(s.x, q[1] - 1 < v.y + .6 ? q[1] + q[3] + 1.5 : q[1] - .9, bad || NAME[s.n], !!bad); }
    if (m === 'box' && ed.box) { const b = ed.box, f = boxFault(b), sm = b.w < 4.6 || b.h < 2.4; h += R0(b.x, b.y, b.w, b.h, `rx=".3" style="fill:${f ? 'var(--redc)' : b.c};opacity:.9"`) + dash([b.x, b.y, b.w, b.h], f, 0) + (sm || f ? pill(b.x + b.w / 2, b.y - 1 < v.y + .6 ? b.y + b.h + 1.7 : b.y - .9, f || b.n, !!f) : T0(b.x + b.w / 2, b.y + b.h / 2 - .1, b.n, { c: 'var(--on)' })) + (b.w > 3 && b.h > 1.4 ? T0(b.x + b.w / 2, b.y + b.h / 2 + 1.05, `${Math.round(b.w)} x ${Math.round(b.h)} m`, { s: .8, w: 500, c: f ? 'var(--ored)' : 'var(--on)' }) : '') + (b.base ? [] : corners(b)).map((c) => `<circle cx="${c[0]}" cy="${c[1]}" r=".42" style="fill:#fff;stroke:${f ? 'var(--red)' : ROOM};stroke-width:.16"/>`).join(''); }
    v.svg.setAttribute('viewBox', `-.7 ${v.y} ${VW} ${VH}`); v.svg.innerHTML = h;
  }
  const corners = (b) => [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]];
  let view = null;
  function tools() {
    if (!view) return; const q = view.page, s = cur(), set = (l, on_) => { const b = q.querySelector(`button[aria-label="${l}"]`); if (b) { b.disabled = !on_; b.classList.toggle('x-off', !on_); } }; const it = view.mode === 'items';
    set('Undo', ed.hist.length); ['Turn', 'Copy', 'Remove'].forEach((l) => set(l, it && s)); const B_ = [...q.querySelectorAll('.x-edb button')], sv = B_[B_.length - 1]; if (sv && !/…/.test(sv.textContent)) { const v = changed() || view.st === 'room' || view.st === 'area'; B_.forEach((b) => { b.disabled = !v; b.classList.toggle('x-off', !v); }); }
  }
  const refresh = () => { if (view?.svg.isConnected) { draw(view); tools(); } };
  const SVGI = { Undo: '<path d="M8.500 5.500L4 10l4.500 4.500"/><path d="M4.500 10H14a5 5 0 0 1 0 10h-3"/>', Turn: '<path d="M19 12a7 7 0 1 1-2.300-5.200"/><path d="M19.500 3.500v4.200h-4.200"/>' };

  // a room with a new name keeps it on every other page too
  const relabel = () => { const R_ = Object.keys(FL0).filter((k) => ROOMS[k].n !== ROOM0[k].n); if (R_.length) document.querySelectorAll('.wx').forEach((w) => { const T = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); for (let n; (n = T.nextNode());) R_.forEach((k) => { if (n.data.includes(ROOM0[k].n) && !n.parentElement.closest('svg')) n.data = n.data.split(ROOM0[k].n).join(ROOMS[k].n); }); }); };
  function mount() {
    relabel();
    const t = pageTop(), page = t?.name === 'web' && t.el.querySelector('.x-edf0'), svg = page && page.querySelector('.x-mf svg'); if (!svg) { view = null; return; } if (view?.svg === svg) { refresh(); return; }
    const { id, st } = t.w; start(); if (id === '7.9' && ed.box?.ex) ed.kind = ed.box.area ? 'area' : 'room'; const mode = id === '7.8' ? 'items' : id === '7.9' ? 'box' : 'none'; view = { page, svg, mode, y: ed.vy, st, lim: id === '7.8' && st === 'lina' ? FL0.team : null };
    svg.style.touchAction = 'none'; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Map of the floor'); page.querySelectorAll('button[aria-label]').forEach((b) => { const s = SVGI[b.getAttribute('aria-label')]; if (s && !b.querySelector('svg')) b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`; });
    if (mode === 'items') { if ((st === 'back' || st === 'leave') && !changed()) { push_(); ed.items.push({ id: 'n2', n: 'plant', x: 15, y: 14.9, r: 0 }); } if (st === 'ok' && !busy) { const p = { id: 'n1', n: 'plant', x: 15, y: 14.9, r: 0 }; if (!ed.items.some((q) => q.id === 'n1')) { push_(); ed.items.push(p); } ed.sel = 'n1'; } if (st === 'no') { if (!ed.items.some((q) => q.id === 'n1')) { push_(); ed.items.push({ id: 'n1', n: 'plant', x: 16.6, y: 18.9, r: 0 }); } ed.sel = 'n1'; } }
    if (mode === 'box') { ed.kind = st === 'area' ? 'area' : 'room'; const B = { over: [13.6, 14.6, 7.2, 6], small: [14.4, 14, 1.5, 1.5], area: [.3, 12.8, 8.8, 4] }[st]; if (B || !ed.box) { const [x, y, w, h] = B || [12.9, 13, 6.4, 3.7]; ed.box = { id: `r${Date.now()}`, x, y, w, h, n: st === 'area' ? 'Design talk' : 'Quiet room', c: 'var(--lilac)' }; } else if (st === 'area' && !ed.box.ex && !ed.box.t) ed.box.n = 'Design talk'; ed.sel = null; form(page, st); if (st === 'del') ask(); }
    wire_(svg); refresh();
  }
  // room sheet: the name, the size and the colour are seen on the map at once
  const fields = (page) => { const F = (re) => [...page.querySelectorAll('.x-in')].find((l) => re.test(l.firstElementChild?.textContent || '')), SW = (t) => [...page.querySelectorAll('.x-ro')].find((r) => r.querySelector('strong')?.textContent === t)?.querySelector('.x-sw'); return { name: F(/name/i)?.querySelector('input'), seats: F(/^Seats/)?.querySelector('input'), kind: [...(F(/^Kind/)?.querySelectorAll('.x-pls button') || [])], book: SW('Can be booked'), quiet: SW('Quiet room') }; };
  // the question before a room goes: the real name, who is inside and what is booked
  function ask() { const w = [...document.querySelectorAll('.x-win')].pop(), b = ed.box; if (!w || !b?.ex) return; const n = inRoom(b.id).length, e = S.ev.filter((q) => q.room === b.id).length, L = [n && `${n} ${n > 1 ? 'people are' : 'person is'} inside`, e && `${e} ${e > 1 ? 'bookings' : 'booking'} will be cancelled when you save`].filter(Boolean); w.querySelector('h2').textContent = `Delete ${b.n}?`; const p = w.querySelector('p'); p.textContent = L.length ? L.join(' and ') + '.' : 'It goes when you save.'; }
  function form(page, st) { const b0 = ed.box, q = fields(page); if (b0.base) [...page.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Delete room')?.remove(); if (q.name && st !== 'name' && (b0.ex || b0.t)) q.name.value = b0.n; if (b0.seats && q.seats) q.seats.value = b0.seats; if (b0.kind || b0.base) q.kind.forEach((k) => k.classList.toggle('x-on', k.textContent === b0.kind)); if (b0.seats) ['book', 'quiet'].forEach((k) => { q[k]?.classList.toggle('x-on', !!b0[k]); q[k]?.setAttribute('aria-checked', !!b0[k]); }); if (q.seats) { q.seats.inputMode = 'numeric'; q.seats.maxLength = 2; }
    const i = [...page.querySelectorAll('.x-in')].find((l) => /name/i.test(l.querySelector('.x-lb')?.textContent || ''))?.querySelector('input'); if (i) i.addEventListener('input', () => { ed.box.n = i.value.trim() || ' '; refresh(); }); const D = [...page.querySelectorAll('button')].filter((b) => /border-radius: ?50%/.test(b.getAttribute('style') || '') && b.style.background); D.forEach((b, k) => { b.setAttribute('aria-label', ['Yellow', 'Purple', 'Blue', 'Green', 'Peach', 'Lime'][k]); b.addEventListener('click', () => { D.forEach((z) => { z.style.boxShadow = z === b ? '0 0 0 3px var(--s),0 0 0 6px var(--h)' : ''; }); ed.box.c = b.style.background; refresh(); }); if (b0.base || b0.ex) b.style.boxShadow = b.style.background === ed.box.c ? '0 0 0 3px var(--s),0 0 0 6px var(--h)' : ''; }); }

  function wire_(svg) {
    let g = null; const at = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; }, sn = (v) => Math.round(v * 5) / 5;
    svg.addEventListener('pointerdown', (e) => {
      if (!view || view.mode === 'none') return; const [x, y] = at(e); svg.setPointerCapture?.(e.pointerId); e.stopPropagation();
      if (view.mode === 'items') { const near = (p) => { const q = rect(p, .35); return x > q[0] && x < q[0] + q[2] && y > q[1] && y < q[1] + q[3]; }, s = cur(), p = s && near(s) ? s : ed.items.filter((q) => near(q) && (!view.lim || !fault(q).startsWith('You'))).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; g = p ? { p, dx: p.x - x, dy: p.y - y, ox: p.x, oy: p.y, sh: clone({ items: ed.items, rooms: ed.rooms, set: ed.set }), was: ed.sel === p.id } : { pan: e.clientY, vy: view.y, at: [x, y] }; if (p) { ed.sel = p.id; refresh(); } }
      else { if (ed.box?.base) { g = { pan: e.clientY, vy: view.y }; return; } const b = ed.box, old = clone(b), c = b && corners(b).findIndex((q) => Math.hypot(q[0] - x, q[1] - y) < 1.1); if (b && c >= 0) { const o = corners(b)[3 - c]; g = { from: o }; } else if (b && x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) g = { bx: b.x - x, by: b.y - y }; else { g = { from: [sn(x), sn(y)], fresh: 1 }; } g.old = old; }
    });
    svg.addEventListener('pointermove', (e) => {
      if (!g) return; const [x, y] = at(e); g.mv = 1;
      if (g.p) { if (g.p.own) return; g.p.x = clamp(sn(x + g.dx), .3, 21.7); g.p.y = clamp(sn(y + g.dy), .3, 33.7); }
      else if ('pan' in g) { const k = VW / svg.getBoundingClientRect().width; ed.vy = view.y = clamp(g.vy - (e.clientY - g.pan) * k, -.7, 34.7 - VH); }
      else if (g.from) { const X_ = clamp(sn(x), 0, 22), Y_ = clamp(sn(y), 0, 34), b = ed.box; Object.assign(b, { x: Math.min(X_, g.from[0]), y: Math.min(Y_, g.from[1]), w: Math.abs(X_ - g.from[0]), h: Math.abs(Y_ - g.from[1]) }); }
      else { const b = ed.box; b.x = clamp(sn(x + g.bx), 0, 22 - b.w); b.y = clamp(sn(y + g.by), 0, 34 - b.h); }
      refresh();
    });
    const up = () => {
      if (!g) return; const q = g; g = null;
      if (q.p) { if (!q.mv) return; if (q.p.own) { snack(`${P[q.p.own]?.f || 'Someone'} sits at this desk`); return; } if (q.p.x === q.ox && q.p.y === q.oy) return; const f = fault(q.p); if (f) { q.p.x = q.ox; q.p.y = q.oy; snack(f); } else ed.hist.push(q.sh); refresh(); }
      else if ('pan' in q) { if (!q.mv) { ed.sel = null; const r = view.mode === 'items' && !view.lim && [...ed.rooms].sort((a, b) => !!b.area - !!a.area).find((r) => q.at[0] > r.x && q.at[0] < r.x + r.w && q.at[1] > r.y && q.at[1] < r.y + r.h); if (r) { ed.box = { ...clone(r), ex: 1 }; WEB.show('7.9', r.area ? 'area' : 'room'); return; } const k0 = view.mode === 'items' && !view.lim && Object.keys(FL0).find((k) => { const [x, y, w, h] = FL0[k]; return q.at[0] > x && q.at[0] < x + w && q.at[1] > y && q.at[1] < y + h; }); if (k0) { ed.box = baseBox(k0); WEB.show('7.9', 'room'); return; } refresh(); } }
      else if (q.mv) { if (q.old && (ed.box.w < 1 || ed.box.h < 1)) { Object.assign(ed.box, q.old); refresh(); return; } refresh(); const f = boxFault(ed.box); if (!f && q.from && view.st !== 'room' && view.st !== 'area') setTimeout(() => { if (view?.mode === 'box') WEB.show('7.9', ed.kind); }, 420); }
      else if (q.fresh) refresh();
    };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  }

  // ---- buttons
  let n0 = 2; const nid = () => `n${n0++}`;
  function free(p) { let best = null; const cx = 11, cy = view.y + VH / 2; for (let y = Math.max(.6, view.y + 1.6); y < Math.min(33.4, view.y + VH - 1); y += .4) for (let x = .6; x < 21.6; x += .4) { const q = { ...p, x: Math.round(x * 5) / 5, y: Math.round(y * 5) / 5 }, d = p.near ? Math.hypot(x - p.near[0], y - p.near[1]) : Math.hypot(x - cx, y - cy) + (x > 9.3 && x < 12.7 || !Object.values(FL0).some((f) => x > f[0] && x < f[0] + f[2] && y > f[1] && y < f[1] + f[3]) ? 9 : 0); if ((!best || d < best.d) && !fault(q)) best = { d, x: q.x, y: q.y }; } return best; }
  function add(n, like) { const p = { id: nid(), n, x: 0, y: 0, r: like?.r || 0, w: like?.w, near: like && [like.x, like.y] }, f = free(p); delete p.near; if (!f) { snack('No room for this here'); return; } push_(); p.x = f.x; p.y = f.y; ed.items.push(p); ed.sel = p.id; const b = view.page.closest('.body'); if (b) b.scrollTo({ top: 0, behavior: 'smooth' }); refresh(); play(view.svg.lastElementChild?.previousElementSibling || view.svg, [{ opacity: 0 }, { opacity: 1 }], 260); }
  function tool(l) {
    const s = cur(); if (l === 'Undo') { const h = ed.hist.pop(); if (h) { ed.items = h.items; ed.rooms = h.rooms; ed.set = h.set; if (!cur()) ed.sel = null; refresh(); } return; } if (!s) return;
    if (l === 'Copy') { add(s.n, s); return; } if (s.own) { snack(`${P[s.own]?.f || 'Someone'} sits at this desk`); return; }
    if (l === 'Turn') { const h = clone({ items: ed.items, rooms: ed.rooms, set: ed.set }); s.r = (s.r + 1) % 4; if (fault(s)) { const v = free({ ...s, near: [s.x, s.y] }); if (!v || v.d > 1.8) { s.r = (s.r + 3) % 4; snack('No room to turn it here'); return; } s.x = v.x; s.y = v.y; } ed.hist.push(h); refresh(); return; }
    if (l === 'Remove') { push_(); ed.items = ed.items.filter((q) => q !== s); ed.sel = null; refresh(); snack(`${NAME[s.n]} removed`, 'Undo', () => tool('Undo')); }
  }

  // ---- the 3D office
  const DAY = { butter: '#F6D06A', lilac: '#D3CDF6', sky: '#C3D9F1', mint: '#CBE9D3', peach: '#F5CBB6', lime: '#D5E39C' }; // the light of the 3D office makes the night colours
  const strip = () => Object.keys(ROOMS).forEach((k) => { if (ROOMS[k].own) [ROOMS, FL, DOORS, SPOT].forEach((o) => { delete o[k]; }); });
  const world = (cv) => { strip(); const g = GX = worldInit(cv); if (saved) build(); return g; }; // the office can open after the floor was changed
  function build() {
    const L = base(), B0 = PIECES.map((p) => ({ ...p })); FLOOR_OFF.clear(); const same = (p, q) => q && p.x === q.x && p.y === q.y && p.r === q.r; FLOOR_ADD.length = 0;
    B0.forEach((p) => { const q = L.items.find((z) => z.id === p.id); if (!same(p, q)) FLOOR_OFF.add(p.id); }); L.items.forEach((q) => { if (!same(q, B0.find((p) => p.id === q.id))) FLOOR_ADD.push({ ...q }); });
    strip(); // the old rooms go first
    Object.keys(FL0).forEach((k) => { const q = L.set?.[k]; Object.assign(ROOMS[k], { book: false, quiet: false }, clone(ROOM0[k])); FLOORC[k] = FLOORC0[k]; if (!q) return; const cn = /--(\w+)/.exec(q.c)?.[1]; Object.assign(ROOMS[k], { n: q.n, cap: q.seats, book: q.book, quiet: q.quiet }); if (KIND[q.kind]) ROOMS[k].i = KIND[q.kind]; if (DAY[cn] && q.c !== `var(--${FC[k]})`) { ROOMS[k].c = cn; FLOORC[k] = DAY[cn]; } });
    const m = buildFloor(); const wl = (q) => rbox(m, [q[2] / 2, .3, q[3] / 2], .05, '#FBF8F1', 2, TF([q[0] + q[2] / 2, .3, q[1] + q[3] / 2]));
    L.rooms.forEach((r) => { const c = DAY[/--(\w+)/.exec(r.c)?.[1]] || hex(r.c); rbox(m, [r.w / 2, .03, r.h / 2], .02, /^#[0-9a-f]{6}$/i.test(c) ? c : '#D3CDF6', 0, TF([r.x + r.w / 2, .0, r.y + r.h / 2])); if (!r.area) walls(r).forEach((q) => { wl(q); BLOCK.push(q); }); });
    FLOOR_ADD.forEach((p) => { const q = rect(p); BLOCK.push(q); const a = p.r * Math.PI / 2, s = Math.sin(a), k = Math.cos(a); if (p.n === 'desk') SEATS.push({ x: p.x + .5 * s, y: p.y + .5 * k, dir: Math.PI + a, h: .1 }); if (p.n === 'sofa') SEATS.push({ x: p.x + .1 * s, y: p.y + .1 * k, dir: a, h: .16 }); });
    rooms_(); if (GX) GX.floor = GX.vao(m);
  }
  // a saved room is a full room: room list, door and lock, booking, people, the small map and the name on the floor
  function rooms_() {
    Object.keys(MORE).forEach((k) => { delete MORE[k]; }); GRID = null;
    base().rooms.filter((r) => !r.area).forEach((r) => { ROOMS[r.id] = { n: r.n, c: /--(\w+)/.exec(r.c)?.[1] || 'lilac', cap: r.seats || 4, i: KIND[r.kind] || 'headphones', book: !!r.book, quiet: !!r.quiet, own: 1 }; FL[r.id] = [r.x, r.y, r.w, r.h]; DOORS[r.id] = doorOf(r); });
    Object.keys(FL0).forEach((k) => { SPOT[k] = SPOT0[k].filter((q, i) => (i === 0 && (k === 'front' || k === 'team')) || at(q) === k && (q[3] ? SEATS.some((s) => Math.hypot(s.x - q[0], s.y - q[1]) < .9) : !hitAt(q))); });
    Object.keys(ROOMS).forEach((k) => { if (ROOMS[k].own) { SPOT[k] = []; const [x, y, w, h] = FL[k], L = more(k); SPOT[k] = L.length ? L.slice(0, 1) : [[x + w / 2, y + h / 2, 0]]; delete MORE[k]; } });
    const ok = (k) => !!ROOMS[k]; S.ev = S.ev.filter((e) => !e.room || ok(e.room)); Object.keys(S.lk || {}).forEach((k) => { if (!ok(k)) delete S.lk[k]; }); if (S.rwait && !ok(S.rwait)) S.rwait = null; if (S.door && !Object.keys(S.lk || {}).length) S.door = null; Object.keys(WHERE).forEach((i) => { if (WHERE[i] && !ok(WHERE[i])) WHERE[i] = 'open'; });
    const me = ACT[S.me]; if (me && !me.sit && hitAt([me.x, me.y])) { const f = freeCell(me.x, me.y); S.pos = [uncell(f[0]), uncell(f[1]), 0]; } if (S.pos) S.loc = at(S.pos); S.fp = {}; ackey = '';
    const sv = $('.gmap svg'), mp = $('.map'); if (sv) sv.innerHTML = ''; if (mp) { mp.querySelectorAll('.rl').forEach((b) => b.remove()); mp.insertAdjacentHTML('beforeend', Object.keys(FL).map((k) => `<button class="rl" data-a="room:${k}"><b>${esc(ROOMS[k].n)}</b><i></i></button>`).join('')); } GX?.names?.();
  }
  const hitAt = (q) => walkHit(q[0], q[1]);
  const hex = (c) => { const m = /(\d+)\D+(\d+)\D+(\d+)/.exec(c || ''); return m ? '#' + m.slice(1, 4).map((v) => (+v).toString(16).padStart(2, '0')).join('') : c; };
  function save() { busy = 1; saved = clone({ items: ed.items, rooms: ed.rooms, set: ed.set }); WEB.show('7.10', 'busy'); setTimeout(() => { busy = 0; ed = null; view = null; build(); popAll(); goTab('office'); setTimeout(() => WEB.show('7.10', 'done'), 380); }, 1300); }

  // the room or area sheet is finished: name it, keep it
  function done(pg_) { const n= [...pg_.querySelectorAll('.x-in')].find((q) => /name/i.test(q.querySelector('.x-lb')?.textContent || ''))?.querySelector('input'), v = n?.value.trim(); if (!v) { WEB.show('7.9', 'name'); return false; } const F_ = fields(pg_), seats = parseInt(F_.seats?.value, 10); if (F_.seats && !(seats >= 1 && seats <= 20)) { snack('Seats can be 1 to 20'); F_.seats.focus(); return false; } if (F_.seats) Object.assign(ed.box, { seats, kind: F_.kind.find((k) => k.classList.contains('x-on'))?.textContent || (ed.box.base ? '' : 'Focus'), book: F_.book?.classList.contains('x-on'), quiet: F_.quiet?.classList.contains('x-on') }); ed.box.n = v; ed.box.t = 1; if ([...Object.keys(FL0).filter((k) => k !== ed.box.id).map(nameOf), ...ed.rooms.filter((r) => r.id !== ed.box.id).map((r) => r.n)].some((z) => z.toLowerCase() === v.toLowerCase())) { WEB.show('7.9', 'same'); return false; } const f = boxFault(ed.box); if (f) { snack(f); return false; } push_(); if (ed.box.base) { const { n, seats, kind, book, quiet, c } = ed.box; ed.set[ed.box.id] = { n, seats, kind, book: !!book, quiet: !!quiet, c }; ed.box = null; return true; } ed.rooms = ed.rooms.filter((r) => r.id !== ed.box.id); { const { ex, t: _t, ...r } = ed.box; ed.rooms.push({ ...r, area: ed.kind === 'area' }); } ed.box = null; return true; }
  function drop() { const b = ed.box, had = b && ed.rooms.some((r) => r.id === b.id); if (had) { push_(); ed.rooms = ed.rooms.filter((r) => r.id !== b.id); } ed.box = null; toMap(); if (had) snack(`${b.n} deleted`, 'Undo', () => { if (ed) tool('Undo'); }); }
  // back to the map: the room page goes away, the pages do not pile up
  const toMap = () => { for (let i = 0; i < 9 && pageTop()?.w?.id === '7.9'; i++) { view = null; b2(); } WEB.show('7.8', 'main'); };
  const w4 = on.w; on.w = (ev, el) => {
    const go = el.dataset.go || '', pg_ = el.closest('.x-edf0'), l = el.getAttribute('aria-label') || '', t = el.textContent.trim();
    if (pg_ && view) {
      if (['Undo', 'Turn', 'Copy', 'Remove'].includes(l)) { tool(l); return; }
      const nm = el.querySelector('b')?.textContent.trim().toLowerCase(); if (view.mode === 'items' && go === 'ok' && HALF[nm]) { add(nm); return; }
      if (go === '7.10:done') { if (view.mode === 'box' && (view.st === 'room' || view.st === 'area') && !done(pg_)) return; if (changed()) save(); return; }
      if (go === '7.8:leave' && !changed()) { reset(); back(); return; }
      if (view.mode === 'box' && go === '7.8' && /Done$/.test(t)) { if (done(pg_)) toMap(); return; }
      if (/Area deleted/.test(go) || go === 'del' && ed.box && !base().rooms.some((r) => r.id === ed.box.id)) { drop(); return; }
    }
    if (/Quiet room deleted/.test(go) && ed) { drop(); return; }
    if (/Changes discarded/.test(go)) { reset(); view = null; popAll(); snack('Changes discarded'); return; }
    w4(ev, el);
  };
  const b2 = back; back = function () { if (view?.svg.isConnected && !ph.querySelector('#over .ov') && pageTop()?.el.contains(view.svg)) { if (view.mode === 'box') { ed.box = null; toMap(); return true; } if (changed()) { WEB.show('7.8', 'leave'); return true; } reset(); } return b2(); };
  return { mount, reset, save, get ed() { return ed; }, fault, build, world };
})();
