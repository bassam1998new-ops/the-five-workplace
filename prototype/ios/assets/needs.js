// Everything that can wait for a person, and what an alert looks like while something happens.
// Shown from the list beside the phone. The rules for the real app are in CHANGES.md, round 40.
// One situation: k id, nm words in the face row, w person or agent (or i icon), c colour, tag, t title, sub, doc or rows,
// then opts (one of many answers) or a (two buttons, the main one last). An answer is [button, what the phone says after, where it goes].
{
  const rowsH = (L) => `<div class="ndr">${L.map((r) => `<span>${P[r[0]] || AG[r[0]] ? face(r[0], 34, { dot: false }) : tile(r[0], 'white', 'circle', 34)}<b>${r[1]}</b>${r[2] ? `<small>${r[2]}</small>` : ''}</span>`).join('')}</div>`;
  DK.gen = ({ k, s }) => ({ c: s.c, tag: s.tag, t: s.t, sub: s.sub, body: s.doc ? `<div class="doc"><b>${s.doc[0]}</b><small>${s.doc[1]}</small></div>` : s.rows ? rowsH(s.rows) : '', opts: s.opts?.map((x) => x[0]), eq: s.eq, oa: 'nd', a: s.a?.map((x, i, A) => [x[0], `nd:${k}:${i}`, i === A.length - 1 ? 'cta' : 'white']), right: s.a?.at(-1)[0] || 'Look', open: s.o || '', pic0: s.w && AG[s.w] && !s.rows ? AG[s.w].pic : '', who: s.w && P[s.w] && !s.rows && !s.doc ? s.w : '', ico: !s.w && !s.rows && !s.doc ? s.i : '', note: s.note ? `<div class="ndn">${s.note[0] === 'load' ? loader(22) : ic(s.note[0])}<span>${s.note[1]}</span></div>` : '' });
  const G = (s) => ({ k: s.k, kind: 'gen', s });
  on.nd = (k, i) => { const n = S.nd0?.find((x) => x.k === k); if (!n) return; const r = (n.s.opts || n.s.a)[+i]; if (r[2] && !r[1]) { act(r[2], $('#phone')); return; } fly(1).then(() => { const was = S.nd0; if (!was) return; S.nd0 = was.filter((x) => x !== n); if (S.front === k) S.front = ''; sync(); nudge(); if (r[1]) snack(r[1], 'Undo', () => { S.nd0 = was; S.front = k; sync(); }); if (r[2]) act(r[2], $('#phone')); }); };
  on.nx = (id, st) => WEB.show(id, st, S.wk || id.startsWith('25.') ? {} : { fresh: 1 });

  const real = (id) => { const j = jobs0().find((x) => x.id === id); return { k: id, kind: j.st, j, r: 1 }; };
  const SET = {
    23.1: ['From agents and Dina', 'karim', [
      ['ready', 'Work is ready', real('j1')], ['ask', 'Asks a question', real('j2')], ['stuck', 'Is stuck', real('j3')],
      ['more', 'Three pieces at once', { nm: 'Nova, 3 pieces', w: 'nova', c: 'peach', tag: ['visibility', 'Ready to check'], t: '3 posts are ready', rows: [['description', 'We are hiring designers', '86 words'], ['description', 'A day in our team', '94 words'], ['description', 'Meet Sara', '71 words']], a: [['Look at each', '', 'open:agent:nova'], ['Approve all 3', '3 posts approved']] }],
      ['again', 'New version after your notes', { nm: 'Nova, version 4', w: 'nova', c: 'peach', tag: ['sync', 'Changed after your notes'], t: 'Careers page copy', doc: ['Join a team that ships work it is proud of', 'Version 4, 2 lines changed'], a: [['Send back', '', 'open:result:j1'], ['Approve', 'Approved']] }],
      ['post', 'Wants to post outside', { nm: 'Nova wants to post', w: 'nova', c: 'lilac', tag: ['language', 'Goes outside the company'], t: 'Post this on LinkedIn?', doc: ['We are hiring designers in Cairo', 'Today at 2:00 PM'], a: [['Don’t post', 'Nova will not post it'], ['Post it', 'Nova posts it at 2:00 PM']] }],
      ['send', 'Dina wants to send', { nm: 'Dina asks first', w: 'dina', c: 'lilac', tag: ['send', 'Dina asks first'], t: 'Send the meeting notes to 6 people?', sub: 'Weekly sync', a: [['Don’t send', 'Not sent'], ['Send', 'Sent to 6 people']] }],
      ['stop', 'Did not finish', { nm: 'Sage stopped', w: 'sage', c: 'coral', tag: ['error', 'Stopped'], t: 'The support emails did not open', sub: 'Answer 12 support emails', a: [['Take it back', 'It is yours again'], ['Try again', 'Sage tries again']] }],
      ['cred', 'Out of credits', { nm: 'Nova has no credits', w: 'nova', c: 'butter', tag: ['bolt', 'Out of credits'], t: 'Give Nova 20 more credits?', sub: 'Three posts are half done', a: [['Wait until Monday', 'Nova goes on when credits are back'], ['Give 20', 'Nova is working again']] }],
      ['conn', 'Needs an app', { nm: 'Atlas needs an app', w: 'atlas', c: 'butter', tag: ['link', 'Needs an app'], t: 'Connect Google Drive?', sub: 'The price list is there', a: [['Go on without it', 'Atlas goes on without it'], ['Connect', '', 'nx:10.41:ask']] }],
      ['acc', 'Wants to read a channel', { nm: 'Forge asks for access', w: 'forge', c: 'mint', tag: ['lock', 'Asks for access'], t: 'Let Forge read design-crit?', sub: 'For the footer links', a: [['Not now', 'Forge goes on without it'], ['Let it read', 'Forge can read design-crit']] }]
    ]],
    23.2: ['From chat and calls', 'karim', [
      ['ment', 'Someone names you', { nm: 'Omar named you', w: 'omar', c: 'sky', tag: ['tag', 'In general'], t: 'Karim, can you book the room for Monday at 10?', o: 'open:thread:general', opts: [['Yes, I book it', 'Sent to general'], ['Ask Lina to do it', 'Sent to general'], ['Write a reply', '', 'open:thread:general']] }],
      ['wait', 'Waits for your answer', { nm: 'Lina waits', w: 'lina', c: 'lilac', tag: ['schedule', 'Since yesterday'], t: 'Can you look before the review at 2?', sub: 'Lina Youssef', o: 'open:thread:lina', a: [['Tell Lina later', 'Lina knows you answer later'], ['Answer', '', 'open:thread:lina']] }],
      ['must', 'Must read', { nm: 'Maya: must read', w: 'maya', c: 'peach', tag: ['priority_high', 'Must read'], t: 'New leave policy from 1 Dec', sub: '18 of 25 people read it', o: 'open:thread:general', a: [['Open', '', 'open:thread:general'], ['I read it', 'Maya knows you read it']] }],
      ['poll', 'A vote ends today', { nm: 'Vote in social', i: 'bar_chart', c: 'lime', tag: ['bar_chart', 'Ends at 1:00 PM'], t: 'Where do we eat on Friday?', eq: 1, opts: [['Zooba', 'You voted for Zooba'], ['Koshary corner', 'You voted for Koshary corner'], ['I am not coming', 'Thank you, it is noted']] }],
      ['knock', 'Knocks at your desk', { nm: 'Sara knocks', w: 'sara', c: 'mint', tag: ['front_hand', 'At your desk now'], t: 'Sara wants to talk', a: [['Not now', 'Sara knows you are busy'], ['Let Sara in', 'Sara is at your desk']] }],
      ['miss', 'Missed call', { nm: 'Omar called', w: 'omar', c: 'coral', tag: ['call_end', 'Missed at 10:52'], t: 'Omar called you', a: [['Write', '', 'open:thread:omar'], ['Call back', 'Calling Omar']] }],
      ['fail', 'Your message did not go', { nm: 'Not sent', i: 'error', c: 'coral', tag: ['error', 'Not sent'], t: 'Your message to Omar did not go out', sub: '“The deck is ready”', a: [['Delete', 'Deleted'], ['Send again', 'Sent to Omar']] }]
    ]],
    23.3: ['From tasks and the calendar', 'karim', [
      ['late', 'A task is late', { k: 't6', kind: 'late', r: 1 }],
      ['chk', 'Work to check', { nm: 'Yousef’s work', w: 'yousef', c: 'lime', tag: ['visibility', 'Waits for your check'], t: 'Lobby signs, second size', sub: 'Yousef Adel', a: [['Send back', '', 'nx:18.2:wait'], ['Approve', 'Yousef knows it is approved']] }],
      ['give', 'Someone gives you a task', { nm: 'Lina gave you a task', w: 'lina', c: 'lilac', tag: ['task_alt', 'New for you'], t: 'Choose the lobby plants', sub: 'Due Wed 25 Nov', a: [['I can’t', 'Lina knows you can’t'], ['I do it', 'It is in your tasks']] }],
      ['block', 'Someone waits for your work', { nm: 'Yousef waits', w: 'yousef', c: 'butter', tag: ['front_hand', 'Can’t go on without you'], t: 'Yousef needs your chat list', sub: 'Due Wed 25 Nov', a: [['Open the task', '', 'open:task:t2'], ['Start it now', 'Timer started']] }],
      ['pro', 'A project is late', { nm: 'Product Website is late', i: 'work', c: 'coral', tag: ['flag', '11 days behind'], t: 'Product Website', rows: [['check', '7 of 12 pages done', ''], ['event', 'Launch', '4 Dec'], ['lina', 'Lina leads it', '']], a: [['Ask Lina', 'Asked Lina'], ['Set a new date', '', 'open:project:web']] }],
      ['inv', 'An invitation', { nm: 'Lina invites you', w: 'lina', c: 'sky', tag: ['event', 'Mon 23 Nov, 10:00'], t: 'Homepage check', sub: '30 min, Meeting room', opts: [['Accept', 'You are going'], ['Another time', '', 'nx:9.4:time'], ['Decline', 'Lina knows you can’t come']] }],
      ['clash', 'Two things at the same time', { nm: 'Two at 10:00', i: 'event_repeat', c: 'butter', tag: ['event_repeat', 'Same time'], t: 'Monday at 10:00', rows: [['event', 'Client call', '10:00 to 11:00'], ['event', 'Homepage check', '10:00 to 10:30']], a: [['Keep both', 'Both stay'], ['Move Homepage check', 'Lina gets a new time: 11:00']] }],
      ['room', 'Your room is given away', { nm: 'Your room', i: 'door_front', c: 'coral', tag: ['door_front', '5 min left'], t: 'Are you coming to the Meeting room?', sub: 'Booked for 11:15', a: [['Give it away', 'The room is free again'], ['On my way', 'The room stays yours']] }],
      ['note', 'Notes with tasks for you', { nm: 'Notes are ready', w: 'dina', c: 'lilac', tag: ['checklist', 'From Weekly sync'], t: '2 tasks are for you', rows: [['task_alt', 'Send the client deck', 'Fri 27'], ['task_alt', 'Book the room for Monday', 'Today']], a: [['Read the notes', '', 'open:event:sync'], ['Add both', '2 tasks added']] }],
      ['time', 'A timer stopped', { nm: 'Timer stopped', i: 'timer', c: 'cloud', tag: ['timer', 'Stopped at 10:20'], t: 'Did you go on working?', sub: 'Book the meeting room for the client call', a: [['No, keep 24 min', '24 min saved'], ['Yes, until now', '1 h 20 min saved']] }]
    ]],
    23.4: ['For owners and admins', 'karim', [
      ['join', 'Asks to join', { nm: 'Salma asks to join', i: 'person', c: 'sky', tag: ['waving_hand', 'Asks to join'], t: 'Salma Farid', sub: 'salma@bluespace.example', a: [['Not now', 'Salma gets a kind answer'], ['Let Salma in', 'Salma is in']] }],
      ['acc', 'Asks for access', { nm: 'Yousef asks for access', w: 'yousef', c: 'lime', tag: ['lock', 'Asks for access'], t: 'Salary review 2027', sub: 'Yousef Adel, Designer', a: [['Not now', 'Yousef knows'], ['Give access', 'Yousef can open it']] }],
      ['cred', 'Asks for credits', { nm: 'Lina asks for credits', w: 'lina', c: 'butter', tag: ['bolt', 'Asks for credits'], t: 'Lina needs 20 more this week', sub: '45 left in the reserve', a: [['Not now', 'Lina knows'], ['Give 20', 'Lina has 20 more']] }],
      ['place', 'Asks for a place', { nm: 'Daniel asks for a place', i: 'person', c: 'mint', tag: ['groups', '20 of 20 places used'], t: 'Daniel Reyes waits for a place', sub: '“I finish Product Website this week”', a: [['Not now', '', 'nx:1.13:no'], ['See places', '', 'nx:1.13:all']] }],
      ['off', 'Asks for time off', { nm: 'Maya asks for time off', w: 'maya', c: 'peach', tag: ['wb_sunny', 'Asks for time off'], t: 'Mon 23 Nov, 1 day', rows: [['event', 'Days left after this', '13'], ['groups', 'Also away that day', 'Nobody'], ['task_alt', 'Due that day', '1 task']], a: [['Not now', '', 'nx:14.1:no'], ['Approve', 'Maya is off on Monday']] }],
      ['hrs', 'Task time to approve', { nm: '3 people sent task time', i: 'schedule', c: 'lilac', tag: ['schedule', '9 to 13 Nov'], t: '3 people sent their task time', rows: [['nour', 'Nour Sami', '38h'], ['sara', 'Sara Nabil', '40h'], ['yousef', 'Yousef Adel', '46h, 6 extra']], a: [['Look at each', '', 'nx:9.9:list'], ['Approve all 3', '3 weeks approved']] }],
      ['pay', 'Payment did not go through', { nm: 'Payment failed', i: 'payments', c: 'coral', tag: ['payments', 'Fix it by 15 December'], t: 'We couldn’t take your payment', sub: 'Visa ending 4242', a: [['See the bill', '', 'nx:1.1:bill'], ['Pay on the web', '', 'nx:2.10:go']] }],
      ['card', 'Your card ends soon', { nm: 'Card ends soon', i: 'payments', c: 'butter', tag: ['payments', 'Ends in January'], t: 'Visa ending 4242 ends soon', a: [['Later', 'You see this again in December'], ['Change card', '', 'nx:2.10:soon']] }],
      ['sign', 'A new sign-in', { nm: 'New sign-in', i: 'smartphone', c: 'coral', tag: ['key', '10:41, Cairo'], t: 'Was this you?', sub: 'Chrome on Windows', a: [['Not me', '', 'nx:12.12:pw'], ['It was me', 'Thank you']] }],
      ['own', 'Asked to be backup owner', { nm: 'Backup owner', w: 'omar', c: 'sky', tag: ['key', 'Omar said yes'], t: 'Omar can be your backup owner', sub: 'Omar takes over if you are away for long', a: [['Not now', 'Nothing changed'], ['Make it so', 'Omar is your backup owner']] }],
      ['agent', 'An agent wants to come in', { nm: 'A new agent', i: 'smart_toy', c: 'mint', tag: ['smart_toy', 'Lina brought it'], t: 'Let Echo into the company?', rows: [['chat_bubble', 'Reads', 'design-crit'], ['task_alt', 'Works on', 'Its own tasks']], a: [['No', 'Echo stays out'], ['Let it in', 'Echo is in']] }]
    ]],
    23.5: ['For a member', 'yousef', [
      ['back', 'Work sent back', { nm: 'Karim sent it back', w: 'karim', c: 'butter', tag: ['sync', 'Sent back'], t: 'Lobby signs, second size', sub: '“Make the arrow bigger, please”', a: [['Ask Karim', '', 'open:thread:karim'], ['Work on it', 'It is on top of your tasks']] }],
      ['give', 'A new task', { nm: 'Karim gave you a task', w: 'karim', c: 'lilac', tag: ['task_alt', 'New for you'], t: 'Draw icons for the Employee Portal', sub: 'Due Fri 27 Nov', a: [['I can’t', 'Karim knows'], ['I do it', 'It is in your tasks']] }],
      ['chk', 'Asked to check', { nm: 'Sara asks you', w: 'sara', c: 'mint', tag: ['visibility', 'Waits for your check'], t: 'New photos for the homepage', sub: 'Sara Nabil', a: [['Send back', '', 'nx:18.2:wait'], ['Looks good', 'Sara knows']] }],
      ['hrs', 'Send your task time', { k: 'hours', kind: 'hours', r: 1 }],
      ['hback', 'Task time sent back', { nm: 'Fix your task time', i: 'schedule', c: 'coral', tag: ['schedule', 'Sent back by Karim'], t: 'Tuesday is missing', rows: [['event', 'Mon 9 Nov', '8h'], ['priority_high', 'Tue 10 Nov', '0h'], ['event', 'Wed 11 Nov', '7h 30m']], a: [['I was off', 'Karim knows'], ['Add Tuesday', '', 'nx:9.10:add']] }],
      ['terms', 'New join terms', { nm: 'Read and accept', i: 'description', c: 'sky', tag: ['description', 'From The Five Space'], t: 'The join terms changed', sub: 'Accept by 27 Nov', a: [['Later', 'You see this again tomorrow'], ['Read them', '', 'nx:4.11:new']] }],
      ['cred', 'Your credits are used', { nm: 'Credits are used', i: 'bolt', c: 'butter', tag: ['bolt', 'Until Monday 00:00'], t: 'You used your AI for this week', a: [['Wait', 'They come back on Monday'], ['Ask for more', 'Karim got your request']] }]
    ]]
  };
  Object.entries(SET).forEach(([, x]) => x[2].forEach((r) => { if (!r[2].r) r[2] = G({ k: 'z' + r[0], ...r[2] }); else if (r[2].kind === 'late') r[2] = { ...r[2], t: tasks0().find((t) => t.id === 't6') }; }));

  // ---------- one way in, one way out ----------
  let kp = null; const TM = [];
  const after = (ms, f) => TM.push(setTimeout(() => { f(); sync(); }, ms)), halt = () => { TM.splice(0).forEach(clearTimeout); };
  const c0 = PSX.clear; PSX.clear = () => { halt(); if (kp) { const k = kp; kp = null; Object.assign(S, k.s); const c = chat('lina'); if (c && k.lina) { c.ms = k.lina; c.un = k.un; c.typing = null; } S.nd0 = null; S.nrep = null; S.hud = null; S.psq = 0; } c0(); };
  const open = (me_) => { halt(); if (!kp) { const c = chat('lina'); kp = { s: Object.fromEntries(['me', 'hist', 'offline', 'dnd', 'front', 'later', 'lv0', 'timer'].map((x) => [x, S[x]])), lina: c?.ms.slice(), un: c?.un }; } popAll(true); S.psq = 1; S.later = []; S.hud = null; S.nrep = null; S.me = me_ || 'karim'; clearTimeout(hudT); };
  const def = (id, t, st, f, bd = 'Home') => { WEB.S(id, t, bd, st, () => ''); const X = WEB.X[id]; X.over = 1; X.bd = () => ''; X.pre = f; };
  window.NDX = { G, open, after, def, SET };

  // ---------- 23: each situation, with its neighbours behind it ----------
  Object.entries(SET).forEach(([id, [t, who, L]]) => def(id, t, L.map((r) => `${r[0]}:${r[1]}`).join('|'), (s) => { open(who); goTab('now', true); S.nd0 = L.map((r) => r[2]); S.front = L.find((r) => r[0] === s)[2].k; sync(); rowSee(); }));
  const pickN = (a, b) => SET[a][2].find((r) => r[0] === b)[2], with_ = (n, o) => ({ ...n, s: { ...n.s, ...o } });
  def('23.6', 'How it behaves', 'one:One|two:Two|many:Twelve|new:One more comes in|later:Later|done:Answered, with Undo|gone:Someone else answered|wait:Sending|fail:Not sent|off:Offline|clear:All clear', (s) => {
    open(); goTab('now', true); const A = [pickN(23.1, 'ready'), pickN(23.2, 'ment'), pickN(23.4, 'off'), pickN(23.3, 'inv')], one = pickN(23.4, 'off');
    S.nd0 = { one: [one], two: A.slice(0, 2), many: [...A, ...SET[23.4][2].slice(0, 4).map((r) => r[2]), ...SET[23.3][2].slice(1, 5).map((r) => r[2])], clear: [], wait: [with_(one, { note: ['load', 'Sending'] }), ...A.slice(0, 2)], fail: [with_(one, { note: ['error', 'Not sent. Try again'] }), ...A.slice(0, 2)], off: [with_(one, { note: ['cloud_off', 'You are offline. Your answer goes out later'] }), ...A.slice(0, 2)], gone: [with_(one, { c: 'cloud', tag: ['check', 'Omar approved it'], a: [['OK', '']] }), ...A.slice(0, 2)] }[s] || A.slice(0, 3); S.front = S.nd0[0]?.k || '';
    if (s === 'off') S.offline = 1; if (s === 'done') { S.front = 'zoff'; after(700, () => on.nd('zoff', 1)); } if (s === 'later') after(700, () => on.later('j1'));
    if (s === 'new') after(1100, () => { const n = pickN(23.2, 'knock'); S.nd0 = [...S.nd0, n]; }); sync(); rowSee(); });
  R.ndall = () => `${bar('Everything that can wait', { keep: 1 })}<div class="body">${Object.values(SET).map(([t, , L]) => `<h3 class="st">${t}</h3>${L.map((r) => { const n = r[2], d = DK[n.kind](n), w = n.s?.w || n.j?.ag || n.t?.who, bt = d.opts || d.a.map((x) => x[0]); return li({ k: t + r[0], lead: w ? face(w, 44, { dot: false }) : tile(n.s?.i || 'schedule', d.c, 'circle', 44), t: r[1], s: bt.join(', '), a: `nx:${Object.keys(SET).find((q) => SET[q][0] === t)}:${r[0]}`, end: ic('chevron_right') }); }).join('')}`).join('')}</div>`;
  def('23.7', 'The whole list', 'all:All of them', () => { open(); goTab('now', true); S.nd0 = []; push('ndall'); sync(); });

  // ---------- 24: it happens now ----------
  const lv = (c, lead, t, s, p, bts = [], chip = ['', ''], end = '') => ({ h: `<div class="nc lu c-${c}" data-k="lz${t.length}">${lead}<div class="lt"><b>${t}</b><small>${s}</small>${p == null ? '' : wavy(p, { w: 220 })}${bts.length ? `<div class="na">${bts.map((x) => `<button data-a="${x[1]}">${x[0]}</button>`).join('')}</div>` : ''}</div>${end}</div>`, chip });
  const put = (n) => { S.hist = [n, ...S.hist.filter((x) => x.id !== n.id)]; S.hud = n; };
  const LN = (o) => ({ id: 'zlina', app: 'Lina Youssef', who: 'lina', go: 'thread:lina', reply: 'lina', at: '11:16', t: 'Can you look before the review at 2?', ...o }), L2 = ['Can you look before the review at 2?', 'I moved the button up'];
  const CH = {
    one: LN(), more: LN({ L: L2, n: 2 }), type: LN({ L: L2, n: 2, ty: 1 }), sent: LN({ L: [L2[1], 'You: Looks good, go'], reply: '' }), ans: LN({ L: ['You: Looks good, go', 'Thank you. Sending it now'] }),
    ment: { id: 'zom', app: 'Omar in general', who: 'omar', go: 'thread:general', reply: 'general', at: '11:16', t: 'Karim, can you book the room?', hl: 'Karim' },
    many: { id: 'zcr', app: 'design-crit', i: 'forum', go: 'thread:crit', at: '11:16', n: 5, L: ['Yousef: New icons are up', 'Sara: The second one', 'Lina: Same, the second'], b: [['Reply', 'nx:24.1:one'], ['Mark as read', 'nclear']] },
    photo: { id: 'zph', app: 'Sara Nabil', who: 'sara', go: 'thread:crit', at: '11:16', L: ['Lobby mockup, third try'], im: 'island.webp', reply: 'sara' },
    talk: { id: 'ztk', app: 'Lina and Sara are talking', i: 'headphones', go: 'thread:crit', at: 'Now', t: 'In design-crit', b: [['Join', 'nx:8.6:in'], ['Not now', 'nclear']] }
  };
  const huddle = () => lv('mint', `<span>${faces(['lina', 'sara'], 38)}</span>`, 'design-crit', 'Lina and Sara are talking, 2:10', null, [], ['headphones', '2 in'], `<button class="btn cta sm" data-a="nx:8.6:in">Join</button>`);
  const chatNow = (n, reply) => { S.nrep = reply ? 'zlina' : null; if (n) put(n); else { S.hud = null; } };
  const typeIn = (t) => [...t].forEach((_, i) => TM.push(setTimeout(() => { const e = $('#nr'); if (e) e.value = t.slice(0, i + 1); }, 250 + i * 55)));
  def('24.1', 'A chat, live', 'play:Watch it happen|one:A message|more:One more, same alert|type:Still writing|reply:Reply in the alert|sent:Your answer is out|ans:The answer|ment:Someone names you|many:A busy channel|photo:A picture|talk:People start to talk|bar:The talk, live|open:You are in that chat|quiet:Do not disturb|lock:On the lock screen|chip:Small, in the Dynamic Island', (s) => {
    open(); goTab('now', true); S.hist = []; S.lv0 = null;
    if (s === 'play') { after(700, () => chatNow(CH.one)); after(2700, () => chatNow(LN({ ty: 1 }))); after(4300, () => chatNow(CH.more)); after(6200, () => { chatNow(CH.more, 1); typeIn('Looks good, go'); }); after(8400, () => chatNow(CH.sent)); after(9700, () => chatNow({ ...CH.sent, ty: 1 })); after(11200, () => chatNow(CH.ans)); after(14500, () => chatNow(null)); }
    else if (s === 'reply') { chatNow(CH.more, 1); sync(); typeIn('Looks good, go'); } else if (s === 'bar') { S.lv0 = huddle(); shadeOn(); } else if (s === 'chip') S.lv0 = huddle();
    else if (s === 'open') { const c = chat('lina'); c.un = 0; push('thread', { id: 'lina' }); after(900, () => { c.typing = 'lina'; }); after(2400, () => say('lina', 'lina', 'I moved the button up')); }
    else if (s === 'quiet') { S.dnd = true; S.hist = [CH.more]; } else if (s === 'lock') { S.hist = [CH.more, CH.ment]; on.lock(); } else { const n = CH[s]; if (s === 'talk') S.lv0 = huddle(); put(n); } sync(); });

  const T3 = 'Three posts about the careers page', nv = (t, o) => ({ id: 'znova', app: 'Nova', who: 'nova', go: 'agent:nova', at: '11:16', t, ...o }), st = (k) => ['Read the careers page', 'Write 3 posts', 'Check the words'].map((x, i) => [x, i < k ? 2 : i === k ? 1 : 0]);
  const AW = {
    start: [nv(`Started: ${T3}`, { p: .04, st: st(0) }), lv('peach', face('nova', 40), T3, 'Nova, ready about 11:28', .04, [['Watch', 'nx:10.32:live']], ['smart_toy', '4%'])],
    step: [nv('Writing post 2 of 3', { p: .5, st: st(1) }), lv('peach', face('nova', 40), 'Writing post 2 of 3', 'Nova, ready about 11:28', .5, [['Watch', 'nx:10.32:live']], ['smart_toy', '50%'])],
    ask: [nv('Which tone do you want?', { p: .5, b: [['Friendly', 'nx:24.2:going'], ['Formal', 'nx:24.2:going']] }), lv('butter', face('nova', 40), 'Which tone do you want?', 'Nova waits for you', .5, [['Friendly', 'nx:24.2:going'], ['Formal', 'nx:24.2:going']], ['front_hand', 'Asks'])],
    going: [nv('Friendly it is. Writing post 3 of 3', { p: .78, st: st(1) }), lv('peach', face('nova', 40), 'Writing post 3 of 3', 'Nova, ready about 11:30', .78, [['Watch', 'nx:10.32:live']], ['smart_toy', '78%'])],
    ready: [nv('Three posts are ready', { p: 1, b: [['Approve', 'nx:24.2:done'], ['Open', 'nx:23.1:more']] }), lv('mint', face('nova', 40), 'Three posts are ready', 'Nova', 1, [['Approve', 'nx:24.2:done'], ['Open', 'nx:23.1:more']], ['check', 'Ready'])],
    done: [nv('Thank you. They go out at 2:00 PM'), null],
    bad: [nv('The folder did not open', { p: .5, b: [['Try again', 'nx:24.2:step'], ['Take it back', 'nclear']] }), lv('coral', face('nova', 40), 'Nova stopped', 'The folder did not open', .5, [['Try again', 'nx:24.2:step'], ['Take it back', 'nclear']], ['error', 'Stopped'])],
    cred: [nv('Out of credits. 2 posts are safe', { p: .66, b: [['Give 20 credits', 'nx:24.2:going'], ['Wait until Monday', 'nclear']] }), lv('butter', face('nova', 40), 'Out of credits', 'Nova waits, 2 posts are safe', .66, [['Give 20 credits', 'nx:24.2:going']], ['bolt', 'Waits'])]
  };
  const show2 = (k, big = 1) => { const x = AW[k]; S.lv0 = x[1]; if (big) put(x[0]); else S.hud = null; };
  def('24.2', 'An agent’s work, live', 'play:Watch it happen|start:It starts|step:Halfway|ask:It asks you|going:You answered|ready:Ready|done:Approved|bad:It stopped|cred:Out of credits|two:Two agents at once|bar:Pulled down|lock:On the lock screen|lockask:It asks, phone is locked|chip:Small, in the Dynamic Island', (s) => {
    open(); goTab('now', true); S.hist = []; S.lv0 = null; const two = () => { const a = AW.step[1], b = lv('mint', face('forge', 40), 'Fix the broken footer links', 'Forge, ready about 11:35', .72, [], ['smart_toy', '']); return { h: a.h + b.h, chip: ['smart_toy', '2 agents'] }; };
    if (s === 'play') { after(600, () => show2('start')); after(3000, () => show2('start', 0)); after(4200, () => show2('step')); after(6600, () => show2('ask')); after(9600, () => show2('going')); after(12000, () => show2('going', 0)); after(13200, () => show2('ready')); }
    else if (s === 'two') { S.lv0 = two(); shadeOn(); } else if (s === 'bar') { show2('step', 0); shadeOn(); } else if (s === 'chip') show2('step', 0); else if (s === 'lock') { show2('step', 0); on.lock(); } else if (s === 'lockask') { show2('ask', 0); on.lock(); }
    else { show2(s); if (s === 'going') { after(2400, () => show2('going', 0)); after(3600, () => show2('ready')); } if (s === 'done') after(3400, () => { S.hud = null; }); } sync(); });

  R.nparts = () => { const g = (t, L) => `<h3 class="st">${t}</h3>${L.map((n) => `<div class="npt">${typeof n === 'string' ? n : nCard({ ...n, id: 'p' + n.id })}</div>`).join('')}`; return `${bar('Alert parts', { keep: 1 })}<div class="body">${g('A message', [CH.one, CH.more, CH.type, CH.sent])}${g('Named, group, picture', [CH.ment, CH.many, CH.photo])}${g('Something to answer', [AW.ask[0], CH.talk])}${g('Work with steps', [AW.start[0], AW.step[0], AW.ready[0]])}${g('It went wrong', [AW.bad[0], AW.cred[0]])}${g('Live bars', [huddle().h, AW.step[1].h, AW.ready[1].h])}</div>`; };
  def('24.3', 'Alert parts', 'all:All of them', () => { open(); goTab('now', true); S.hist = []; push('nparts'); sync(); });
}
