// Check in and check out are attendance; the timer on a task is something else (9.8).
// Every check in and every check out is verified. From home or anywhere else: the face check (look at the camera, turn your head).
// At the office: the face check or the office code, as the company chose. A mixed company first asks "Where are you today?".
{
  const { X, HOSTS, b, bs, ti, tg, ro, ls, inp, op, sg, bill, tl, em, pwin, pg, load, own, i } = WEB, go = i('right');
  const dd = () => window.CK || { no: 'out', just: 'in', t: '11:16 AM', w: '2 h 14 min', c: '2:14' };
  const clk = (t, s, c = '') => `<div class="clk ${c}"><b>${t}</b><span>${s}</span></div>`;
  // where this check happens (office), whether the person leaves, whether they only changed place, and the place that counts now
  let ofc = 0, out = 0, mv = 0, away = 0, pl = 'home'; const r0 = window.CKR; window.CKR = () => { ofc = out = mv = away = 0; pl = 'home'; r0?.(); };
  window.CKP = (v) => { if (v) pl = v; return { home: 'home', office: 'office', else: 'Garden Tower' }[pl]; }; window.CKL = () => (out ? 'out' : mv ? 'move' : '');
  const END = { '25.12': ['25.11', 'end'], '25.6': ['25.6', 'out'] };
  const step = (s) => ({ live: 'turn', oface: 'turn', olive: 'turn', enrol: 'enrolled', qr: 'scan', oqr: 'scan', find: 'okof', turn: out ? 'END' : ofc ? (conf().ckloc ? 'find' : 'okof') : 'ok', scan: out ? 'END' : 'okof' }[s]);
  window.CKNEXT = (id, s) => { if (!step(s)) return; setTimeout(() => { const w = WEB.now(); if (!w || w.id !== id || w.st !== s) return; const n = step(s); if (n !== 'END') return WEB.show(id, n); if (window.CKOUT) { const f = window.CKOUT; window.CKOUT = null; return f(); } const e = END[id] || [id, 'done']; WEB.show(e[0], e[1]); }, { qr: 3200, oqr: 3200, enrol: 3200, scan: 1500, find: 1700, turn: 2300 }[s] || 2600); };
  const wrong = (icn, t, s, bt) => pg('Check in', '', em(icn, t, s, `<div class="bs col" style="width:100%">${bt}</div>`));
  const redo = () => (out ? 'olive' : ofc ? 'oface' : 'live'), again = () => b('Try again', redo(), 'p w'), askhr = () => b('Ask Maya to count today', 'ask', 'w'), code = () => (ofc && conf().ckcode ? b('Use the office code', out ? 'oqr' : 'qr', 'w') : '');
  const DAYS = (sent) => [['Fri 20', '9:02, home', 'In', 'ok'], ['Thu 19', '8:58 to 17:04, home', '8 h 06'], ['Wed 18', '9:05, home, no check out', sent ? 'Waiting' : 'Fix', sent ? 'wn' : 'no'], ['Tue 17', '9:21 to 17:30, office', 'Late', 'wn'], ['Mon 16', '8:55 to 17:00, home', '8 h 05']];
  const OCT = [['Fri 30', '8:57 to 17:02, home', '8 h 05'], ['Thu 29', '9:00 to 17:10, office', '8 h 10'], ['Wed 28', 'No check in', 'Missing', 'no'], ['Thu 8', 'Annual', 'Time off', 'lilac'], ['Thu 1', 'Company day off', 'Closed', 'cloud']];
  const kp = (a) => `<div class="kp">${a.map((x) => `<div><b>${x[0]}</b><small>${x[1]}</small></div>`).join('')}</div>`, days = (L) => ls(L.map((r) => ro('', r[0], r[1], r[3] ? tg(r[2], r[3]) : r[2], r[3] === 'no' ? 'fix' : '')));
  // what the company turned on in The Five HR: people at home (ckh), at the office (ckof); at the office: face check, office code, location
  const conf = () => (window.CKC && CKC()) || S.cs, two = () => conf().ckh && conf().ckof, desk = () => (conf().cklive ? 'oface' : 'qr');
  window.CKS = () => (two() ? 'where' : conf().ckof ? desk() : 'live'); // where the Check in button goes
  document.addEventListener('click', (e) => { const n = e.target.closest('[data-ckw]'); if (n) { S.cs.ckh = n.dataset.ckw !== '1' ? 1 : 0; S.cs.ckof = n.dataset.ckw !== '0' ? 1 : 0; } }, true);
  window.CKW = () => `<div class="opts">${[['house', 'mint', 'From home'], ['desk', 'sky', 'At the office'], ['users', 'lilac', 'Both']].map((x, k) => op(x[2], '', k === (two() ? 2 : conf().ckof ? 1 : 0), ti(x[0], x[1])).replace('<button', `<button data-ckw="${k}"`)).join('')}</div>`;
  const here = (k) => (mv && pl === k ? 'You are here now' : ''), places = () => ls([ro(ti('house', 'mint'), 'Home', here('home') || (mv ? '' : 'Most of your days'), go, here('home') ? 'x' : 'live'), ro(ti('desk', 'sky'), 'Office', here('office'), go, here('office') ? 'x' : desk()), ro(ti('pin', 'butter'), 'Somewhere else', 'A client, a trip, a café', go, 'else')]);
  // the camera: one screen for the face check and the office code
  const cam = (h, body, o = {}) => `<section data-w="page" data-x="1" data-dark="1" class="page inc cko"><h1>${h}</h1>${o.pill !== undefined && conf().cklive && conf().ckcode ? `<div CLASS="ckp">${sg(['Face check', 'Office code'], o.pill, out ? ['olive', 'oqr'] : ['oface', 'qr'])}</div>` : ''}${body}<div class="foot">${o.no === 0 ? '' : b('Cancel', out || mv ? dd().back || 'in' : dd().no, 'w')}</div></section>`;
  const FACE = (k) => { const w = /^(lina|maya|sara|dalia|hana|rana|nour)$/.test(S.me) ? 'w' : 'm'; return `<img src="assets/face-${w}.webp" alt="">${k === 'trn' ? `<img src="assets/face-${w}2.webp" alt="">` : ''}`; };
  const facev = (k) => `<div CLASS="ckf ${k || ''}">${own(`<span CLASS="ckb">${FACE(k)}</span><svg viewBox="0 0 220 280"><rect x="4" y="4" width="212" height="272" rx="106" pathLength="100"/></svg>`)}</div>`, scn = '<div class="scn"><i></i></div>';

  X['14.2'].f = (s) => {
    const d = dd(), rows = ls([ro(ti('cal', 'lilac'), 'My month', '13 days in', go, 'days')]), T = mv ? '11:16' : '9:02';
    if (['out', 'where'].includes(s)) ofc = out = mv = away = 0; if (s === 'end') { out = 1; mv = 0; ofc = pl === 'office'; } if (s === 'in') out = mv = 0;
    // where
    if (s === 'out') return pg('Attendance', '', clk('9:02', 'Not checked in') + bs([b('Check in', CKS(), 'p w')], 'col') + rows);
    if (s === 'where') return pwin('Where are you today?', '', places(), null, 'md');
    if (s === 'move') { out = 0; mv = 1; return pwin('Where are you now?', '', places(), null, 'md'); }
    if (s === 'else') { away = 1; return pwin('Somewhere else', '', inp('Where', 'Garden Tower, with a client'), [b('Back', mv ? 'move' : 'where'), b('Go on', 'live', 'p')], 'md'); }
    // the check
    if (s === 'live') { ofc = out = 0; return cam('Look here', facev()); }
    if (s === 'oface') { ofc = 1; out = 0; return cam('Look here', facev(), { pill: 0 }); }
    if (s === 'olive') { out = 1; ofc = pl === 'office'; return cam('Look here to check out', facev(), ofc ? { pill: 0 } : {}); }
    if (s === 'turn') return cam('Turn your head slowly', facev('trn'));
    if (s === 'qr' || s === 'oqr') { ofc = 1; out = s === 'oqr' ? 1 : 0; return cam('Scan the office code', scn, { pill: 1 }); }
    if (s === 'scan') return pg(out ? 'Check out' : 'Check in', '', `<div style="padding:26px 0 10px">${load('')}</div>` + tl([['ok', 'Office code', 'Read'], ['on', out ? 'Checked out' : 'Checked in', '', '', 'clock']]));
    if (s === 'find') return pg('Check in', '', `<div style="padding:26px 0 10px">${load('')}</div>` + tl([['ok', 'Face check', 'It is you'], ['on', 'Your location', '', '', 'pin'], ['', 'Checked in', '', '', 'clock']]) + bs([b('Cancel', d.no, 'w')], 'col'));
    if (s === 'ok' || s === 'okof') { pl = s === 'okof' ? 'office' : away ? 'else' : 'home'; const p = !two() ? '' : pl === 'home' ? ', at home' : pl === 'office' ? ', at the office' : ', Garden Tower'; return pg('Check in', '', clk(T, `You are in${p}`, 'on') + bs([b('Done', mv ? d.back || 'in' : d.just, 'p w')], 'col')); }
    // the first time
    if (s === 'notice') return pg('Set up your face check', '', ls([ro(ti('user', 'peach'), 'A quick look at the camera', 'When you check in and check out'), ro(ti('lock', 'mint'), 'Your picture is private', 'Only HR can see it, with the place and time'), ro(ti('shield', 'sky'), 'Checked by Amazon Web Services', 'In Europe'), ro(ti('hash', 'lilac'), 'You can say no', conf().ckof && conf().ckcode ? 'Use the office code, or ask Maya to count the day' : 'Then Maya counts your days')]) + bs([b('I agree', 'cam', 'p w'), b('No, not for me', 'x!Maya knows', 'w')], 'col'));
    if (s === 'cam') return WEB.ask0('video', '“Workplace” would like to access the camera', [['Allow', 'enrol'], ["Don't Allow", 'camoff']], 'Checks that it is you when you check in and check out.');
    if (s === 'enrol') return cam('Look here, then turn slowly', facev('trn'));
    if (s === 'enrolled') return pg('Check in', '', clk('9:02', 'You are in', 'on') + tl([['ok', 'Your face is saved', 'Today, 9:02'], ['on', 'Maya confirms it is you', 'Only this once'], ['', 'Ready for every day', '', '', 'check']]) + bs([b('Done', d.just, 'p w')], 'col'));
    // when it does not work
    if (s === 'face1') return wrong('user', 'We could not see your face well', 'Stand in good light and show your whole face.', again() + code());
    if (s === 'nomatch') return wrong('user', 'This does not look like you', 'Take off a mask, a cap or dark glasses.', again() + code() + askhr());
    if (s === 'locked') return wrong('lock', 'Three tries used', 'Your time is kept: 9:02.', b('Ask Maya to count today', 'ask', 'p w') + code());
    if (s === 'camoff') return wrong('video', 'The camera is off', 'Turn it on for Workplace to check in.', b('Open phone settings', `${redo()}!The camera is on`, 'p w') + askhr());
    if (s === 'noans') return wrong('cloud', 'The check did not answer', 'Your time is kept: 9:02.', again() + code() + askhr());
    if (s === 'badqr') return wrong('warn', 'This code does not work', 'It is old, or from another office.', b('Scan again', out ? 'oqr' : 'qr', 'p w') + (conf().cklive ? b('Use the face check', out ? 'olive' : 'oface', 'w') : askhr()));
    if (s === 'off') return pg('Attendance', '', clk('9:02', 'Saved on this phone') + WEB.nt('We check it when you are back online.', 'wn', 'cloud') + rows);
    if (s === 'gps') return WEB.ask0('pin', 'Allow “Workplace” to use your location?', [['Allow Once', 'find'], ['Allow While Using App', 'find'], ["Don't Allow", 'gpsoff']], 'Checks that you are at the office when you check in.');
    if (s === 'gpsoff') { ofc = 1; return wrong('pin', 'Location is off', 'Turn it on to check in at the office.', b('Open phone settings', 'find!Location is on', 'p w') + code() + (two() ? b('Check in from home', 'ok', 'w') : '')); }
    if (s === 'far') { ofc = 1; return wrong('pin', 'You are not at the office', 'You are 2.4 km away.', (two() ? b('Check in from home', 'ok', 'p w') + b('Try again', 'find', 'w') : b('Try again', 'find', 'p w')) + code()); }
    if (s === 'in' || s === 'late') { const L = { home: ['house', 'mint', 'Home'], office: ['desk', 'sky', 'Office'], else: ['pin', 'butter', 'Garden Tower'] }[pl]; return pg('Attendance', '', clk(s === 'in' ? '2:14' : '9:24', s === 'in' ? 'In since 9:02' : 'In, 24 min late', 'on') + bs([...(s === 'late' ? [b('Say why', 'why', 'p w')] : []), b('Check out', 'end', s === 'late' ? 'w' : 'p w')], 'col') + ls([...(two() ? [ro(ti(L[0], L[1]), L[2], 'Where you are now', b('Change', 'move', 'sm'))] : []), ro(ti('cal', 'lilac'), 'My month', '13 days in', go, 'days')])); }
    if (s === 'why') return pwin('In at 9:24', 'Lina and Maya see this', inp('Why?', 'The internet was down', { ta: 2 }), [b('Cancel', 'late'), b('Send', 'in!Sent', 'p')]);
    if (s === 'end') return pwin('Check out?', `In since 9:02, ${d.w}. You cannot undo this.`, '', [b('Not yet', d.back || 'in'), b('Check out', 'olive', 'p')], 'ct');
    if (s === 'done') return pg('Attendance', '', clk(d.c, `Checked out at ${d.t}`) + bill([['In', `9:02 AM${two() ? ', ' + CKP() : ''}`], ['Out', d.t], ...(d.pm ? [['Break', '30 min']] : []), ['Worked', d.w, 'tt']]) + bs([b('Ask Maya to fix it', 'fixout', 'w')], 'col') + rows);
    if (s === 'ask') return pwin('Ask Maya to count today', 'Friday 20 November', `<div class="g">${inp('In', '9:02')}${inp('Why', 'The face check did not work', { ta: 2 })}</div>`, [b('Cancel', 'out'), b('Send', 'wait', 'p')]);
    if (s === 'wait') return pg('Attendance', '', clk('9:02', 'Maya is looking') + tl([['ok', 'You asked', 'Today, 9:04 AM'], ['on', 'Maya is looking', ''], ['', 'Counted', '', '', 'check']]) + bs([b('Message Maya', '!Opens the chat with Maya', 'w', 'chat')], 'col'));
    if (s === 'counted') return pg('Attendance', '', clk('9:02', 'Maya counted your day', 'on') + bs([b('Done', d.just, 'p w')], 'col') + rows);
    if (s === 'refused') return pg('Attendance', '', clk('9:02', 'Not counted') + ls([ro(P.maya ? WEB.av('maya') : '', 'Maya', '“Please try the face check once more.”')]) + bs([b('Try again', redo(), 'p w'), b('Message Maya', '!Opens the chat with Maya', 'w', 'chat')], 'col'));
    if (s === 'fixout') return pwin('Friday 20 November', '', `<div class="g">${inp('In', '9:02')}${inp('Out', '18:30')}${inp('Why', 'I checked out too early', { ta: 2 })}</div>`, [b('Cancel', 'done'), b('Send', 'done!Maya looks at it', 'p')]);
    if (s === 'fix') return pwin('Wednesday 18 November', '', `<div class="g">${inp('In', '9:05')}${inp('Out', '17:10')}${inp('Why', 'I forgot to check out', { ta: 2 })}</div>`, [b('Cancel', 'days'), b('Send', 'fixed!Maya looks at it', 'p')]);
    if (s === 'oct') return pg('October', '', bs([b('September', '!Opens September', ''), b('November', 'days', '')], 'eq') + kp([['15', 'days in'], ['5', 'days off'], ['1', 'day missing'], ['121 h', 'worked']]) + days(OCT));
    if (S.day1) return pg('November', '', kp([['1', 'day in'], ['0', 'times late']]) + days([['Fri 20', '9:02, home', 'In', 'ok']]));
    return pg('November', '', bs([b('October', 'oct', '')], 'eq') + kp([['13', 'days in'], ['1', 'sick day'], ['2', 'times late'], ['104 h', 'worked']]) + days(DAYS(s === 'fixed'))); };
  X['14.2'].pre = (s) => CKNEXT('14.2', s);
  HOSTS['14.2'] = (s) => ['14.2', { where: 'out', else: 'out', gps: 'out', cam: 'notice', fix: 'days', fixout: 'done', ask: 'out', why: 'late' }[s] || 'in'];
}
