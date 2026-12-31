// Fields you choose from instead of typing: date, time, list, person, photo. And buttons that open a real page of the app.
// In Compose: DatePickerDialog, TimePicker, ModalBottomSheet with radio rows, PickVisualMedia. The words and limits are here.
const PICK = (() => {
  const ph = $('#phone'), MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], NOW = [2026, 10, 20];
  const DATE = new RegExp(`^(Today, )?(\\d{1,2}) (${MON.join('|')})( \\d{4})?$`), TIME = /^\d{1,2}:\d\d( [AP]M)?$/;
  const num = (d) => d[0] * 372 + d[1] * 31 + d[2], days = (y, m) => new Date(y, m + 1, 0).getDate();
  const read = (v) => { const m = DATE.exec(v.trim()); if (!m) return null; const k = MON.indexOf(m[3]); return [m[4] ? +m[4] : k < 10 ? 2027 : 2026, k, +m[2]]; };
  const lab = (l) => { const e = l.querySelector('.x-lb'); return (e?.firstChild?.textContent || '').trim(); };
  const box = (l) => l.querySelector('.x-sel,[data-pk]');
  const val = (l) => { const b = box(l); return b.tagName === 'INPUT' ? b.value : [...b.childNodes].filter((n) => n.nodeType === 3 || !n.matches?.('.xi')).map((n) => n.textContent).join('').trim(); };
  function put(l, v) {
    if (!box(l)) mark(); const b = box(l); if (!b) return; if (b.tagName === 'INPUT') { b.value = v; b.dispatchEvent(new Event('input', { bubbles: true })); } else { const i = b.querySelector('.xi'); b.replaceChildren(document.createTextNode(v), ...(i ? [i] : [])); }
    // a right choice clears the fault, and the main button works again
    if (l.classList.contains('x-bad')) { l.classList.remove('x-bad'); l.querySelector('.x-er')?.remove(); l.closest('.x-win')?.querySelectorAll('.x-foot [disabled],.x-bs.x-eq [disabled]').forEach((x) => { x.disabled = false; x.classList.remove('x-off'); }); }
    play(b, [{ transform: 'scale(.97)' }, { transform: 'none' }], 300); mark(); after(l.closest('.x-win'));
  }
  // numbers that come from the fields: the length of a time entry, the days of a leave
  const hrs = (v) => { const [h, m] = v.split(/[: ]/).map(Number); return (/[AP]M/.test(v) ? h % 12 + (/PM/.test(v) ? 12 : 0) : h) * 60 + m; };
  function after(w) {
    if (!w) return; const g = (n) => [...w.querySelectorAll('.x-in')].find((x) => lab(x) === n), a = g('From'), b = g('To'); if (!a || !b || !box(a) || !box(b)) return; const len = [...w.querySelectorAll('.x-in')].find((x) => /^Length/.test(x.textContent.trim()))?.querySelector('b');
    if (len && TIME.test(val(a))) { const t = (hrs(val(b)) - hrs(val(a)) + 1440) % 1440; len.textContent = `${Math.floor(t / 60)}h ${String(t % 60).padStart(2, '0')}m`; return; }
    const row_ = (n) => [...w.querySelectorAll('div>span:first-child')].find((x) => x.textContent.trim() === n)?.nextElementSibling, D = row_('Days'), L = row_('Left after'), x = read(val(a)), y = read(val(b)); if (!D || !x || !y) return;
    let n = 0; for (const d = new Date(...x), e = new Date(...y); d <= e; d.setDate(d.getDate() + 1)) if (d.getDay() !== 5 && d.getDay() !== 6) n++;
    const half = [...w.querySelectorAll('.x-ro')].find((r) => /^Half a day/.test(r.textContent.trim()))?.querySelector('.x-sw'); if (half?.classList.contains('x-on')) n = Math.max(0, n - .5);
    const have = { Annual: 14, Sick: 88, Casual: 4 }[w.querySelector('.x-sg .x-on')?.textContent.trim()] ?? 14, no = n > have || !n; D.textContent = n; if (L) L.textContent = n > have ? 'Not enough' : have - n; let p = w.querySelector('.pkw'); if (n > have) { if (!p) { p = document.createElement('p'); p.className = 'pkw'; p.setAttribute('role', 'alert'); D.parentElement.parentElement.after(p); } p.textContent = `You have ${have} days. This is ${n}.`; } else p?.remove(); const go = w.querySelector('.x-foot .x-p,.x-bs .x-p'); if (go) { go.disabled = no; go.classList.toggle('x-off', no); }
  }
  // a quick length sets the date
  addEventListener('click', (e) => { const b = e.target.closest?.('#over .x-sg button'), w = b?.closest('.x-win'); if (!w) return; setTimeout(() => { const n = { '30 days': 30, '90 days': 90, '1 year': 365 }[b.textContent.trim()], l = [...w.querySelectorAll('.x-in')].find((x) => lab(x) === 'Access ends on'); if (n && l) { const d = new Date(2027, 2, 21 + n); put(l, `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`); } else if (w.closest('[data-wid^="14.1"]') || w.matches('[data-wid^="14.1"]')) after(w); }, 60); });
  addEventListener('click', (e) => { const b = e.target.closest?.('#over .x-sw'), w = b?.closest('[data-wid^="14.1"]'); if (w) setTimeout(() => after(w), 60); });
  const near = (l, name) => [...(l.closest('.x-win,.x-page,.wx')?.querySelectorAll('.x-in') || [])].find((x) => x !== l && lab(x) === name && box(x));

  // ---- what each field offers
  const DEP = ['Design', 'Engineering', 'Finance', 'Marketing', 'Operations', 'People', 'Sales', 'Support'], COLS = ['Full name', 'Work email', 'Job title', 'Department', 'Phone', 'Not in the file'], AI = ['Small', 'Standard', 'Strong'], HERE = ['Runs on Workplace AI', 'Off'];
  const LIST = { Country: ['Bahrain', 'Egypt', 'France', 'Germany', 'India', 'Jordan', 'Kuwait', 'Lebanon', 'Morocco', 'Oman', 'Qatar', 'Saudi Arabia', 'Spain', 'Turkey', 'United Arab Emirates', 'United Kingdom', 'United States'], Department: DEP, Choose: DEP, Role: [['Admin', 'People, plan and settings'], ['Team lead', 'Own team'], ['Member', 'Office, chat and work']], Room: () => Object.values(ROOMS).map((r) => r.n), Name: COLS, Email: COLS, 'Quick answers': AI, 'Harder answers': AI, 'Hardest answers': AI, Search: HERE, 'Speech to text': HERE, 'Voice call': HERE, 'Keep pictures for': ['30 days', '60 days', '90 days'], Day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], 'Answers go to': () => S.chats.filter((c) => c.k === 'channel').map((c) => `# ${c.n}`), 'Part of the day': ['Morning, until 1:00', 'Afternoon, from 1:00'], 'Time zone': ['London, UTC+0', 'Berlin, UTC+1', 'Cairo, UTC+2', 'Istanbul, UTC+3', 'Riyadh, UTC+3', 'Dubai, UTC+4', 'Karachi, UTC+5', 'Mumbai, UTC+5:30', 'New York, UTC-5'] };
  const men = (no = []) => Object.keys(P).filter((x) => !/^c\d/.test(x) && !P[x].guest && !no.includes(x)).map((x) => [P[x].n, P[x].r || '', x]);
  const offer = (l) => { const n = lab(l), v = val(l); let o = /^(Manager|Who runs it)$/.test(n) ? men() : LIST[n]; if (COLS.includes(v) && n !== 'Department') o = COLS; else if (n === 'Team') o = DEP; if (typeof o === 'function') o = o(); o = (o || [v]).map((x) => (Array.isArray(x) ? x : [x])); return o.some((x) => x[0] === v) ? o : [[v], ...o]; };

  let K = null; // the open picker
  function list(title, opts, cur, f) {
    K = { opts, f, q: '' }; const long = opts.length > 8;
    return sheet(() => { const q = (K?.q || '').toLowerCase(), L = K ? K.opts.map((o, i) => [o, i]).filter(([o]) => o[0].toLowerCase().includes(q)) : []; return `<div class="sh"><h2>${esc(title)}</h2></div>${long ? `<div class="pad"><label class="fld"><input id="pkq" placeholder="Search" data-in="pkq" autocomplete="off" value="${esc(K?.q || '')}"></label></div>` : ''}<div class="pkl" role="radiogroup">${L.map(([o, i]) => `<div class="li" data-k="pk${i}" data-a="pkset:${i}" role="radio" tabindex="0" aria-checked="${o[0] === cur}">${o[2] ? face(o[2], 44, { dot: false }) : ''}<div class="lt"><b>${esc(o[0])}</b>${o[1] ? `<small>${esc(o[1])}</small>` : ''}</div>${o[0] === cur ? `<span class="pkc">${ic('check')}</span>` : ''}</div>`).join('') || `<p class="pkn">Nothing with “${esc(K?.q || '')}”</p>`}</div>`; }, { cls: long ? 'tall' : '' });
  }
  on.pkq = (ev, el) => { if (K) { K.q = el.value; sync(); } };
  on.pkset = (i) => { const k = K; if (!k) return; const o = k.opts[i]; back(); if (typeof IME !== 'undefined' && IME.open) { IME.hide(); } if (top_()?.el?.querySelector?.('.pkl')) back(); K = null; k.f(o); };

  function date(l, past) {
    const v0 = val(l), n = lab(l), cur = read(v0) || NOW, from = n === 'To' && near(l, 'From') ? read(val(near(l, 'From'))) : null, min = past ? [2026, 9, 1] : from && num(from) > num(NOW) ? from : NOW, max = past ? NOW : null;
    K = { d: num(cur) < num(min) ? null : cur, y: cur[0], m: cur[1] }; if (!K.d) { K.y = min[0]; K.m = min[1]; }
    const inYear = / \d{4}$/.test(v0);
    K.ok = () => { const d = K.d; back(); const t = num(d) === num(NOW) && !inYear ? 'Today, ' : ''; put(l, `${t}${d[2]} ${MON[d[1]]}${inYear ? ' ' + d[0] : ''}`); if (n === 'From') { const to = near(l, 'To'), x = to && read(val(to)); if (x && num(x) < num(d)) put(to, `${t}${d[2]} ${MON[d[1]]}${inYear ? ' ' + d[0] : ''}`); } };
    dialog(() => { const { d, y, m } = K, first = new Date(y, m, 1).getDay(), WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; const prev = y > min[0] || m > min[1];
      return `<h2>${esc(n || 'Date')}</h2><p class="pkd">${d ? `${WD[new Date(...d).getDay()]}, ${d[2]} ${MON[d[1]]} ${d[0]}` : 'Pick a day'}</p><div class="mgh"><b>${MON[m]} ${y}</b><button class="ib" data-a="pkm:-1" aria-label="Month before" ${prev ? '' : 'disabled'}>${ic('chevron_left')}</button><button class="ib" data-a="pkm:1" aria-label="Next month" ${max && (y > max[0] || (y === max[0] && m >= max[1])) ? 'disabled' : ''}>${ic('chevron_right')}</button></div><div class="mgd pkg" data-k="mg${y}-${m}">${(window.Ar && window.Ar.is ? 'حنثرخجس' : 'SMTWTFS').split('').map((x) => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(first)}${Array.from({ length: days(y, m) }, (_, i) => i + 1).map((k) => { const z = num([y, m, k]); return `<button class="${d && z === num(d) ? 'on' : ''} ${z === num(NOW) ? 'td' : ''}" ${z < num(min) || (max && z > num(max)) ? 'disabled' : ''} aria-label="${k} ${MON[m]}" data-a="pkday:${k}">${k}</button>`; }).join('')}</div><div class="row">${btn('Cancel', 'back', 'text sm')}${btn('Set', 'pkok', 'cta sm' + (d ? '' : ' dis'))}</div>`; }, { cls: 'pkb' });
  }
  on.pkm = (n) => { K.m += +n; if (K.m > 11) { K.m = 0; K.y++; } if (K.m < 0) { K.m = 11; K.y--; } sync(); };
  on.pkday = (k) => { K.d = [K.y, K.m, +k]; sync(); }; on.pkok = () => { if (K && (K.d || K.t != null)) K.ok(); };

  function time(l) {
    const n = lab(l), mm = hrs, two = (v) => String(v).padStart(2, '0'), fr = n === 'To' && near(l, 'From') ? mm(val(near(l, 'From'))) : null, night = !!l.closest('[data-wid^="9.10"]') || (WEB.now()?.id === '3.7' && WEB.now().st === 'time');
    K = { t: TIME.test(val(l)) ? mm(val(l)) : 1020 }; K.ok = () => { const t = K.t; back(); put(l, hma(t)); };
    dialog(() => { const t = K.t, h = Math.floor(t / 60), m = t % 60, bad = fr != null && !night && t <= fr, len = fr == null ? 0 : (t - fr + 1440) % 1440, st = (a, s, i) => `<button data-a="pkt:${a}" aria-label="${s}">${ic(i)}</button>`;
      return `<h2>${esc(n || 'Time')}</h2><div class="tp2">${st(60, 'Hour later', 'expand_less')}${st(5, '5 minutes later', 'expand_less')}<b class="c-lilac" data-k="h${h}">${(h + 11) % 12 + 1}</b><b data-k="m${m}">${two(m)}</b>${st(-60, 'Hour earlier', 'expand_more')}${st(-5, '5 minutes earlier', 'expand_more')}</div><div class="hs pkq">${[0, 15, 30, 45].map((x) => `<button class="chip ${m === x ? 'on' : ''}" data-a="pkmin:${x}">:${two(x)}</button>`).join('')}</div><div style="height:10px"></div>${seg([['0', 'AM'], ['1', 'PM']], h > 11 ? '1' : '0', 'pkap')}${bad ? '<p class="ge">The end must be after the start</p>' : fr != null ? `<p class="pkd">${[Math.floor(len / 60) ? `${Math.floor(len / 60)} h` : '', len % 60 ? `${len % 60} min` : ''].filter(Boolean).join(' ')}${t <= fr ? ', ends the next day' : ''}</p>` : ''}<div class="row">${btn('Cancel', 'back', 'text sm')}${btn('Set', 'pkok', 'cta sm' + (bad ? ' dis' : ''))}</div>`; }, { cls: 'pkb' });
  }
  on.pkt = (n) => { K.t = (K.t + +n + 1440) % 1440; sync(); }; on.pkap = (v) => { K.t = K.t % 720 + +v * 720; sync(); }; on.pkmin = (n) => { K.t = Math.floor(K.t / 60) * 60 + +n; sync(); };

  // Android's own photo picker: no permission needed, one picture
  const PH_ = ['welcome.jpg', 'dina-team.webp', 'island.webp', 'island2.webp', 'k-rocket.webp', 'k-trophy.webp'];
  function photos(f) { K = { ph: f }; sheet(() => `<div class="sh"><h2>Photos</h2></div><div class="pg">${PH_.map((q, i) => `<button data-a="pkph:${i}" aria-label="Picture ${i + 1}"><img src="assets/${q}" alt=""></button>`).join('')}</div>`); }
  on.pkph = (i) => { const k = K; back(); K = null; k?.ph?.(PH_[i]); };
  function note(title, ok) { sheet(() => `<div class="sh"><h2>${title}</h2></div><div class="pad"><label class="fld"><textarea id="pkn" placeholder="What Dina should know" data-in="pknt"></textarea></label></div><div class="foot">${btn('Save', 'pkns', 'cta big')}</div>`); K = { x: '', ok2: ok }; setTimeout(() => $('#pkn')?.focus(), 380); }
  on.pknt = (ev, el) => { if (K) K.x = el.value; }; on.pkns = () => { const k = K; if (!k?.x.trim()) { $('#pkn')?.focus(); return; } closeTop(); k.ok2(k.x.trim()); };
  const closeTop = () => { if (typeof IME !== 'undefined' && IME.open) IME.hide(); back(); };

  function openField(l) { const b = box(l); if (!b || l.closest('.skz,[inert]')) return; if (typeof IME !== 'undefined' && IME.open) IME.hide(); const v = val(l); if (DATE.test(v.trim())) date(l); else if (TIME.test(v) || b.dataset.pk === 'time') time(l); else list(lab(l) || 'Choose', offer(l), v, (o) => { put(l, o[0]); }); }
  // date and time fields look like fields but never open the keyboard
  function mark() {
    ph.querySelectorAll('.wx .x-in').forEach((l) => { const i = l.querySelector(':scope>input'); if (i && !i.dataset.pk && i.type === 'text' && (DATE.test(i.value) || TIME.test(i.value) || /^(In|Out)$/.test(lab(l)))) { i.dataset.pk = TIME.test(i.value) || /^(In|Out)$/.test(lab(l)) ? 'time' : 'date'; i.readOnly = true; i.tabIndex = -1; l.classList.add('x-pk'); i.insertAdjacentHTML('afterend', `<i class="ic xi x-pki" aria-hidden="true">${i.dataset.pk === 'time' ? 'schedule' : 'today'}</i>`); }
      const s = l.querySelector(':scope>.x-sel'), si = s?.querySelector('.xi'); if (si && DATE.test(val(l).trim()) && si.textContent !== 'event') si.textContent = 'event'; if (s || i?.dataset.pk) { const e = s || i, t = `${lab(l)}: ${val(l)}`; if (e.getAttribute('aria-label') !== t) { e.setAttribute('role', 'button'); e.setAttribute('aria-haspopup', 'dialog'); e.setAttribute('aria-label', t); if (s) s.tabIndex = 0; } } });
  }
  let w = 0; new MutationObserver(() => { if (!w) w = requestAnimationFrame(() => { w = 0; mark(); }); }).observe(ph, { subtree: true, childList: true });
  addEventListener('click', (e) => { if (e.defaultPrevented) return; const l = e.target.closest?.('.wx .x-in'); if (!l || !box(l)) return; e.preventDefault(); openField(l); }, true);
  addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const l = e.target.closest?.('.wx .x-in'); if (l && e.target.matches('.x-sel')) { e.preventDefault(); openField(l); } });

  // ---- buttons that open something we have
  const show = (a, b) => WEB.show(a, b), txt = (el) => { const c = el.cloneNode(true); c.querySelectorAll('.ic').forEach((x) => x.remove()); return c.textContent.trim(); };
  const whoIn = (el) => { let p = el; for (let i = 0; i < 6 && p; i++, p = p.parentElement) { const k = Object.keys(P).find((x) => x !== S.me && !/^c\d/.test(x) && p.textContent.includes(P[x].f)); if (k) return k; } return 'lina'; };
  const chatWith = (el) => { const k = whoIn(el); if (typeof S.call !== 'undefined' && !S.call?.state) S.call = null; on.dm(k); };
  const setBtn = (el, t) => { const s = el.querySelector('span'); if (s) s.textContent = t; };
  // a filter keeps only the rows with that word
  const filter = (el, all, L) => list(all, [[all], ...L], el.dataset.pick || all, ([v]) => { el.dataset.pick = v === all ? '' : v; setBtn(el, v); el.classList.toggle('x-p', v !== all); const pg = el.closest('.wx'), ps = [...pg.querySelectorAll('[data-pick]')].map((x) => x.dataset.pick).filter(Boolean); let n = 0; const R_ = [...pg.querySelectorAll('.x-ls .x-ro')]; R_.forEach((r) => { const y = ps.every((p) => r.textContent.toLowerCase().includes(p.toLowerCase())); r.style.display = y ? '' : 'none'; n += y; }); pg.querySelector('.pkn')?.remove(); if (!n) pg.querySelector('.x-ls')?.insertAdjacentHTML('beforebegin', '<p class="pkn">Nobody here</p>'); });
  const LINK = {
    'Opens the people list': () => show('5.6', 'list'), 'Opens New task': () => on.addtask(), 'Opens status': () => on.moods(), 'Opens your profile': () => show('12.12', 'page'), 'Opens New space': () => on.newchan(),
    'Opens your pictures': (el) => photos(() => { snack('Picture added'); setBtn(el, 'Change picture'); }),
    'Opens roles': (el) => (/^Change/.test(txt(el)) ? list('Role', LIST.Role.map((x) => [...x]), 'Member', ([v]) => snack(`Role changed to ${v}`)) : filter(el, 'Every role', LIST.Role.map((x) => [x[0]]))),
    'Opens departments': (el) => filter(el, 'Every department', DEP.map((x) => [x])),
    'Opens Lina': () => on.person('lina'), 'Opens the chat': chatWith, 'Opens chat': chatWith, 'Opens a message to Lina': () => on.dm('lina'), 'Opens the chat with Maya': () => on.dm('maya'),
    'Opens sound': (el) => list('Sound', [['Phone'], ['Speaker']], 'Phone', ([v]) => snack(`Sound: ${v}`)),
    'Opens the task': () => act('open:task:t1'), Open: () => act('open:task:t1'), 'Open reports': () => { popAll(true); S.wtab = 'reports'; goTab('work'); sync(); },
    'Shows everyone': () => list('Everyone', men(), '', (o) => on.person(o[2])), 'Opens the question': () => push('dina'),
    'Opens a line to write': () => note('Something to remember', () => snack('Dina will remember this')),
    'Opens the list': (el) => { const t = txt(el); if (/^Add$/.test(t)) { photos(() => { setBtn(el, 'Change'); snack('Doctor note added'); }); return; } if (/^Change/.test(t)) { const r = el.closest('.x-ro'), s = r?.querySelector('.x-m small'); list(words0(r) || 'Choose', men([S.me]), s?.textContent || '', ([v]) => { if (s) s.textContent = v; }); return; } list(t, men([S.me]), '', (o) => snack(/^Add/.test(t) ? `${P[o[2]].f} was added` : `You picked ${P[o[2]].f}`)); },
  };
  const words0 = (r) => r?.querySelector('.x-m strong')?.textContent.trim();
  const w1 = on.w; on.w = (ev, el) => { const g = el.dataset.go || '', f = g[0] === '!' && LINK[g.slice(1).replace(/~$/, '')]; if (f) f(el); else w1(ev, el); };
  // ---- 3.7 in the list beside the phone: each picker on a real sheet
  const X = WEB.X, field = (n) => [...ph.querySelectorAll('#over .wx .x-in'), ...ph.querySelectorAll('.x-in')].find((l) => lab(l) === n && l.getClientRects().length), go = (n, f) => { const l = field(n); if (l) { openField(l); f?.(); } };
  const SH = { list: ['Short list', '5.6', 'edit', () => go('Department')], who: ['A person', '5.6', 'edit', () => go('Manager')], long: ['Long list', '12.12', 'page', () => go('Time zone')], none: ['Nothing found', '12.12', 'page', () => go('Time zone', () => { K.q = 'xyz'; sync(); })], day: ['Date', '14.1', 'ask', () => go('To')], pickday: ['Date, none picked yet', '5.1', 'date', () => go('Access ends on')], time: ['Time', '9.10', 'edit', () => go('To')], wrong: ['Time, ends too early', '9.10', 'edit', () => go('To', () => { K.t = 540; sync(); })], few: ['Not enough days', '14.1', 'ask', () => { const l = field('To'); if (l) put(l, '15 December'); }], photo: ['A picture', '3.5', 'form', () => photos(() => snack('Picture added'))] };
  WEB.S('3.7', 'Choosing: date, time, list, person, picture', 'Home', Object.entries(SH).map(([k, v]) => `${k}:${v[0]}`).join('|'), (s) => X[SH[s][1]].f(SH[s][2]).replace(/data-go="(?!(?:x|bk)["!])([a-z]\w*)/g, `data-go="${SH[s][1]}:$1`));
  WEB.HOSTS['3.7'] = (s) => { const h = WEB.HOSTS[SH[s][1]]; return typeof h === 'function' ? h(SH[s][2]) : h; };
  X['3.7'].pre = (s) => setTimeout(() => { if (WEB.now()?.id === '3.7' && WEB.now().st === s && document.querySelectorAll('#over>.ov').length === (SH[s][1] === '12.12' ? 0 : 1)) SH[s][3](); }, 420);
  // ---- tabs and search that really filter
  const TEAM = { Design: ['Lina', 'Sara', 'Rana', 'Daniel'], Engineering: ['Nour', 'Ziad'], Admins: ['Karim', 'Omar', 'Maya'] };
  const has = (n, L) => L.some((x) => n.textContent.includes(x));
  const TABS_ = { '1.2': (r_, t) => !TEAM[t] || has(r_, TEAM[t]), '4.12': (r_, t) => t === 'All' || /Waiting/.test(r_.textContent) === (t === 'Waiting'), '7.8': (r_, t) => t === 'All' || (t === 'Plants' ? /plant|tree|flower/i : /desk|chair/i).test(r_.textContent) };
  function sift(pg) {
    const inn = pg.querySelector('.x-srch input'), qv = (inn?.value || '').trim().toLowerCase(), id = WEB.now()?.id, tab_ = pg.querySelector('.x-sg .x-on')?.textContent.trim(), f = TABS_[id], tiles = /item/i.test(inn?.placeholder || '') || id === '7.8';
    let L = [...pg.querySelectorAll(tiles ? '.x-g .x-cd.x-t' : '.x-ro,.x-opt')].filter((x) => (!inn || inn.compareDocumentPosition(x) & 4)); if (!L.length) return; if (/person|people/i.test(inn?.placeholder || '')) L = L.filter((x) => x.parentElement === L[0].parentElement);
    let n = 0; L.forEach((x) => { const y = (!qv || x.textContent.toLowerCase().includes(qv)) && (!f || f(x, tab_)); if (y && x.style.display === 'none') play(x, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 260); x.style.display = y ? '' : 'none'; n += y; });
    pg.querySelector('.pkn')?.remove(); if (!n) (L[0].closest('.x-ls,.x-g') || L[0]).insertAdjacentHTML('beforebegin', `<p class="pkn">${qv ? `Nothing with “${esc(inn.value.trim())}”` : 'Nobody here'}</p>`);
  }
  addEventListener('input', (e) => { const l = e.target.closest?.('.wx .x-srch'); if (l) sift(l.closest('.x-win') || l.closest('.wx')); });
  // timesheets already decided, one list for each tab
  const DONE = { Approved: [['nour', '40h 00m'], ['lina', '38h 30m']], 'Sent back': [['maya', '41h 00m']] };
  addEventListener('click', (e) => {
    const b = e.target.closest?.('.wx .x-sg button'); if (!b) return; const id = WEB.now()?.id, t = b.textContent.trim(), pg = b.closest('.x-win') || b.closest('.wx');
    if (id === '9.1' && t !== 'Cancelled') { setTimeout(() => { popAll(true); S.wtab = 'tasks'; goTab('work'); sync(); }, 200); return; }
    if (id === '9.9') { setTimeout(() => { const ls_ = pg.querySelector('.x-ls'); if (!ls_) return; ls_.dataset.first ??= ls_.innerHTML; const k = DONE[t]; ls_.innerHTML = k ? k.map(([p, h]) => `<div class="x-ro">${WEB.av(p)}<span class="x-m"><strong>${P[p].n}</strong><small>Week of 9 Nov · ${h}</small></span><span class="x-r"><span class="x-tg ${t === 'Approved' ? 'x-ok' : 'x-coral'}">${t}</span></span></div>`).join('') : ls_.dataset.first; play(ls_, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 260); }, 60); return; }
    if (TABS_[id]) setTimeout(() => sift(pg), 60);
  });
  // the last pill opens the real picker, then shows what was picked
  addEventListener('click', (e) => {
    const b = e.target.closest?.('.wx .x-pls [data-p1]'); if (!b) return; const t = b.dataset.any || b.textContent.trim(), kind = t === 'Other time' ? 'time' : t === 'Pick a day' || (t === 'Other' && /Today/.test(b.parentElement.textContent)) ? 'date' : ''; if (!kind) return; b.dataset.any = t;
    const l = document.createElement('label'); l.className = 'x-in'; l.innerHTML = `<span class="x-lb">${kind === 'time' ? 'Time' : 'Day'}</span><input data-pk="${kind}" value="${kind === 'time' ? '10:00 AM' : '20 November'}">`; l.firstElementChild.nextElementSibling.addEventListener('input', (v) => { b.textContent = v.target.value; });
    if (kind === 'time') time(l); else date(l, t === 'Other');
  });
  // "Add Hana" follows the person picked
  addEventListener('click', (e) => { const o = e.target.closest?.('#over .x-opt'), w = o?.closest('.x-win'); if (!w) return; const b = [...w.querySelectorAll('.x-foot button span,.x-bs button span')].find((x) => /^Add [A-Z][a-z]+$/.test(x.textContent)), n = o.textContent.trim().split(' ')[0]; if (b && n) b.textContent = `Add ${n}`; });
  // text buttons: on and off for the next words, a list starts a new line
  addEventListener('click', (e) => { const b = e.target.closest?.('.wx [data-fmt]'); if (!b) return; const ta = b.closest('.x-win,.wx').querySelector('textarea'), k = b.dataset.fmt; if (k === 'link') { snack('Select a word first'); return; } if (k === 'list' && ta) { ta.value += `${ta.value.endsWith('\n') || !ta.value ? '' : '\n'}• `; ta.focus(); ta.scrollTop = ta.scrollHeight; } else { const y = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', y); b.classList.toggle('x-p', y); } });

  mark(); Object.assign(LINK, {
    'Pick one': (el) => { const t = txt(el), o = /^In/.test(t) ? S.chats.filter((c) => c.k === 'channel').map((c) => [`#${c.n}`]) : t === 'Person' || P_(el) ? men().map((x) => [x[0], x[1], x[2]]) : [['Invited'], ['Removed'], ['Changed'], ['Exported'], ['Signed in']]; if (/^(Before|After)/.test(t)) { dayFor(el, t); return; } el.dataset.nm ??= t; if (/^In/.test(t)) list(t, [['Everywhere'], ...o], '', ([v]) => setBtn(el, v === 'Everywhere' ? 'In' : v)); else filter(el, t === 'Action' || el.dataset.nm === 'Action' ? 'Every action' : 'Everyone', o); },
    'Pick days': (el) => dayFor(el, 'From'),
  });
  const P_ = (el) => el.dataset.nm === 'Person', dayFor = (el, t) => { const l = document.createElement('label'); l.className = 'x-in'; l.innerHTML = `<span class="x-lb">${esc(t.split(' ')[0])}</span><input data-pk="date" value="20 November">`; l.querySelector('input').addEventListener('input', (v) => setBtn(el, `${/^From/.test(t) ? 'From' : t.split(' ')[0]} ${bareDay(v.target.value)}`)); date(l, true); }, bareDay = (v) => v.replace(/^Today, /, '').replace(/^(\d+ \w{3})\w*/, '$1');
  return { open: openField, list, date, time, photos, LINK };
})();
