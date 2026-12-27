// A locked room: knock, wait, go in. And booking a room: everything that can go wrong, and cancelling your own booking.
{ const other = (k) => !!S.lk?.[k] && S.lk[k] !== S.me, inside = (k) => inRoom(k).filter((i) => i !== S.me), names = (L) => L.map((i) => P[i].f).join(', ').replace(/, ([^,]*)$/, ' and $1'); window.roomLocked = other;
  let kT = 0; const off = () => clearTimeout(kT);
  const card = (ic0, c, h, p) => `<div class="sh">${tile(ic0, c, 'cookie4', 60)}<div class="lt"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div></div>`, foot = (...b) => `<div class="foot row eq">${b.join('')}</div>`;
  const KS = () => { const { k, st, note } = S.kr, r = ROOMS[k], L = inside(k), w = L[0], n = esc(note.trim()); if (!r) return '';
    if (st === 'wait') return `${card('front_hand', 'lilac', `Knocking on ${esc(r.n)}`, n && `“${n}”`)}<div class="knw">${loader(64)}</div>${foot(btn('Cancel', 'knx', 'tonal big'))}`;
    if (st === 'no') return `${card('schedule', 'cloud', 'Not now', `${P[w]?.f || 'They'} will come back to you.`)}${foot(btn('Close', 'knx', 'tonal big'), w ? btn(`Message ${P[w].f}`, `knmsg:${w}`, 'cta big') : '')}`;
    if (st === 'quiet') return `${card('schedule', 'cloud', 'Nobody answered', 'Try again later.')}${foot(btn('Close', 'knx', 'tonal big'), btn('Knock again', 'kngo', 'cta big'))}`;
    if (st === 'empty' || !w) return `${card('lock', 'cloud', esc(r.n), 'Locked. Nobody is inside to let you in.')}${foot(btn('Close', 'knx', 'tonal big'))}`;
    return `${card('lock', r.c, esc(r.n), st === 'mem' ? 'For chosen people. Knock to come in.' : `Locked. ${names(L)} ${L.length > 1 ? 'are' : 'is'} inside`)}<div class="pad"><label class="fld"><input placeholder="Add a short note" maxlength="60" data-in="knote" value="${esc(note)}"></label></div>${foot(btn('Knock', 'kngo', 'cta big', 'front_hand'))}`; };
  const open = (k, st, note = '') => { off(); S.kr = { k, st, note }; sheet(KS, { off }); };
  on.knockroom = (k) => { if (noNet()) return; closeOver(); open(k, !inside(k).length ? 'empty' : may(k) ? 'out' : 'mem'); };
  on.knote = (ev, el) => { S.kr.note = el.value; }; on.knx = () => { off(); closeOver(); }; on.knmsg = (i) => { off(); closeOver(); act(`open:thread:${i}`); };
  on.kngo = () => { if (noNet()) return; S.kr.st = 'wait'; sync(); off(); const { k } = S.kr; kT = setTimeout(() => { if (S.kr.k !== k || S.kr.st !== 'wait') return; const w = inside(k)[0]; closeOver(); if (!w) return; letIn(k, w); }, 3200); };
  const letIn = (k, w) => { delete S.lk[k]; sync(); try { navigator.vibrate?.(20); } catch { /* no */ } snack(`${P[w].f} let you in`); walk(k); };
  on.knlet = (i) => { S.kq = S.kq.filter((x) => x !== i); snack(`${P[i].f} comes in`); if (S.kq.length) sync(); else closeOver(); };
  // the list beside the phone
  WEB.S('7.5', 'Knock on a room', 'Main', 'out:Outside|wait:Knocking|in:Somebody knocks|many:Three people knock|yes:Let in|no:Not now|quiet:No answer|empty:Nobody inside|mem:Chosen people only', () => '');
  const X5 = WEB.X['7.5']; X5.over = 1; let kept = null;
  window.knockOff = () => { off(); if (!kept) return; Object.assign(S, kept); kept = null; ACT = {}; ackey = ''; if (tab === 'office') people(); };
  X5.pre = (s) => { popAll(true); goTab('office'); if (!kept) kept = { lk: S.lk, loc: S.loc, pos: S.pos, door: S.door, who: S.who }; S.seen.office = 1; S.omap = 0; S.lk = { ...kept.lk, focus: 'sara' }; const n = 'Two minutes about the header';
    if (s === 'in' || s === 'many') { S.lk = { lounge: S.me }; S.loc = 'lounge'; S.pos = [18.2, 23.6, 0]; ackey = ''; people(); if (s === 'in') { S.door = 'maya'; S.kn1 = 1; ohud(); sync(); return; } S.kq = ['maya', 'nour', 'lina'].map((i) => (i === 'nour' ? 'sara' : i)); sheet(() => `<div class="sh"><h2>${S.kq.length} ${S.kq.length > 1 ? 'people are' : 'person is'} knocking</h2></div>${S.kq.map((i) => li({ k: i, lead: face(i, 44), t: P[i].n, s: i === 'maya' ? '“' + n + '”' : P[i].r, end: btn('Let in', `knlet:${i}`, 'cta sm') })).join('')}${foot(btn('Not now', 'knx', 'tonal big'))}`); return; }
    if (s === 'yes') { S.lk = { ...kept.lk }; delete S.lk.focus; sync(); setTimeout(() => snack('Sara let you in', 'Go in', () => walk('focus')), 60); return; } if (s === 'empty') S.lk = { game: 'omar' }; open(s === 'empty' ? 'game' : 'focus', s, s === 'wait' ? n : ''); };

  // ---- booking: your bookings, cancel, and the problems
  const mineB = () => S.ev.filter((e) => e.room && /^b\d/.test(e.id) && (e.d > 20 || e.e > mins())).sort((a, b) => a.d - b.d || a.s - b.s);
  const bk0 = R.book; R.book = () => { const b = S.bk; if (!b) return ''; let h = bk0(); const st = b.st, cut = (x) => { const i = h.indexOf('<div class="slots pad">'), j = h.indexOf('<div class="pad"><label class="fld"><input id="bkt"'), z = h.indexOf('</div></div><div class="foot2">', j); h = h.slice(0, i) + x + h.slice(z + 6); }, foot0 = () => { h = h.slice(0, h.indexOf('<div class="foot2">')); };
    if (st === 'load') { cut(`<div class="slots pad" aria-busy="true">${'<i class="slot sk"></i>'.repeat(12)}</div>`); foot0(); return h; }
    if (st === 'bad') { cut(empty('k-cone', 'The times did not load', '', btn('Try again', 'bkretry', 'cta'))); foot0(); return h; }
    if (st === 'role') { cut(`<div class="err bkn">${ic('lock')}<span>Team leads and up can book this room.</span></div>`); foot0(); return h; }
    const free = /<button class="slot[^"]*"\s+data-a/.test(h); if (!free) { cut(empty('k-idle', b.d === 20 ? 'No free time left today' : `No free time on ${dl(b.d)}`, '', b.d < 27 ? btn('Next day', `bk:d:${b.d === 20 ? 23 : b.d + 1}`, 'cta') : '')); foot0(); }
    if (st === 'fast') h = h.replace('<div class="slots pad">', `<div class="err bkn c-butter">${ic('schedule')}<span>That time was just booked. Pick another.</span></div><div class="slots pad">`);
    const M_ = mineB(); if (M_.length) h = h.replace('</div><div class="foot2">', `<h3 class="st">Your bookings</h3>${M_.map((e) => li({ k: e.id, lead: tile(ROOMS[e.room].i, ROOMS[e.room].c), t: ROOMS[e.room].n, s: `${dl(e.d)}, ${hm(e.s)} to ${hma(e.e)}`, end: btn('Cancel', `bkask:${e.id}`, 'tonal sm') })).join('')}</div><div class="foot2">`); return h; };
  Object.assign(R.book, bk0);
  const bk1 = on.bk; on.bk = (k, v) => { delete S.bk.st; bk1(k, v); }; on.bkretry = () => { S.bk.st = 'load'; sync(); setTimeout(() => { if (S.bk?.st === 'load') { delete S.bk.st; sync(); } }, 900); };
  on.bkask = (id) => { const e = evt(id); if (!e) return; dialog(() => `<h2>Cancel this booking?</h2><p>${ROOMS[e.room].n}, ${dl(e.d)}, ${hm(e.s)} to ${hma(e.e)}</p><div class="row">${btn('Keep it', 'back', 'text sm')}${btn('Cancel booking', `bkdel:${id}`, 'red sm')}</div>`); };
  on.bkdel = (id) => { const e = evt(id); closeOver(); if (noNet()) return; if (pageTop()?.name === 'event') back(); S.ev = S.ev.filter((x) => x !== e); sync(); snack('Booking cancelled', 'Undo', () => { S.ev.push(e); sync(); }); };
  const ev1 = R.event; R.event = (p) => { const h = ev1(p), e = evt(p.id); return !e || !/^b\d/.test(e.id) || !e.room ? h : h.replace(/(<\/div>)(<button class="fab"[\s\S]*)?$/, `<div class="pad" style="margin-top:18px">${btn('Cancel booking', `bkask:${e.id}`, 'tonal big').replace('class="', 'style="width:100%" class="')}</div>$1$2`); }; Object.assign(R.event, ev1);
  const gone7 = WEB.X['7.7'].f; WEB.S('7.7', 'Book a room', 'Main', 'list:Pick a time|mine:Your bookings|ask:Cancel?|fast:Someone was faster|role:Not allowed|none:No free time|load:Loading|bad:Could not load|gone:Room was removed', (s) => (s === 'gone' ? gone7(s) : ''));
  const X7 = WEB.X['7.7']; X7.over = 1; X7.pre = (s) => { S.ev = S.ev.filter((e) => !/^b(smp|full)/.test(e.id) && !e.smp); if (s === 'gone') { X7.over = 0; return; } X7.over = 1; popAll(true); goTab('office'); on.book('meet'); const b = S.bk;
    if (s === 'mine' || s === 'ask') S.ev.push({ id: 'b9001', smp: 1, d: 20, s: 780, e: 840, t: 'Client call', c: 'butter', room: 'meet', who: [S.me] }); if (s === 'none') S.ev.push({ id: 'full', smp: 1, d: 20, s: 540, e: 1080, t: 'Company day', c: 'sky', room: 'meet', who: ['maya'] });
    if (['fast', 'role', 'load', 'bad'].includes(s)) b.st = s; sync(); if (s === 'ask') on.bkask('b9001'); };
  // Sara works with the door closed
  const lk0 = () => { S.lk = S.co === 'five' && S.me === 'karim' ? { focus: 'sara' } : {}; }; lk0(); const co0 = on.co; on.co = (c) => { const r = co0(c); lk0(); return r; };
}
