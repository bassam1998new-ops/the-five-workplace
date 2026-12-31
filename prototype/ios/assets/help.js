// Help chat (3.11). Dina answers only with the words of the Help page and names that page. No answer: a person gets the question.
// This is not her own chat: she does not look at anybody's work here. A card number or password is hidden before it is kept.
{
  const HA = [
    ['(invite|add|bring).*(people|person|someone|member|colleague|team ?mate)(?!.*(channel|meeting|project|call|task|chat|event|team\\b))', 'How do I invite people?', 'If you have permission to invite people, invite colleagues through Teams. Sharing a link to a meeting or an explicitly shared item is not a company invitation. People are not added automatically from The Five HR.', 'Getting started', ['Open Teams', 'open:teams']],
    ['who can hear|can .*hear (me|us)', 'Who can hear me?', 'When your microphone is on, people nearby or in the same room may hear you. Check who is near you and the microphone button in the office.', 'Office and calls', ['Open the office', 'hto:office']],
    ['interrupt|disturb|(set|stay|be|in) focus', 'How do I stop people from interrupting?', 'Set your status to Focus, or lock the room. People can still knock.', 'Office and calls', ['Set my status', 'moods']],
    ['how many.*(call|meeting)|fit in a call|big call', 'How many people fit in a call?', '4 on Free. Any number on Team, Pro and Business.', 'Office and calls'],
    ['furniture|(change|edit|move|add).*(floor|desk|rooms?\\b)', 'How do I change the floor?', 'Open Edit the floor, then move rooms and furniture. Tap Save when it looks right.', 'Office and calls', ['Edit the floor', 'web:7.8', 1]],
    ['credits? go|see.*credit|cost of', 'Where do the credits go?', 'Each result shows what it cost. The month’s total is at the top of the Agents page.', 'Dina and agents', ['Open Agents', 'hto:agents']],
    ['run out|no (more )?credits|all (our|my|the) credits|out of credits', 'What if we use all our credits?', 'Chat, calls and projects go on as before. Dina and the agents wait until next month, or you add more.', 'Paying'],
    ['own agent|connect.*(agent|claude|chatgpt)|claude|chatgpt', 'How do I connect my own agent?', 'Open Agents, then Toolbox, and tap Connect. You choose what it can read and do.', 'Dina and agents', ['Open Agents', 'hto:agents']],
    ['on (her|your) own|without asking|send things', 'Will Dina send things on her own?', 'No. She shows you the message or the change and waits for your yes.', 'Dina and agents'],
    ['guests? (count|cost|pay|take)|(count|pay for).*guest', 'Do guests count?', 'A guest sees only what you share. They do not take a place in your team.', 'Paying'],
    ['back to free|downgrade', 'Can we go back to Free?', 'Yes. You see exactly what changes, and you choose who stays, before you confirm.', 'Paying'],
    ['outgrow|more than 20|(office|we) (is|are) full', 'What happens when we outgrow Free?', 'You choose the Team plan. Nobody loses access while you decide.', 'Paying'],
    ['credit', 'What are Dina credits?', 'Dina and the agents use credits when they work. Each plan includes a monthly amount, and you see the cost of a task before it starts.', 'Dina and agents', ['Open Agents', 'hto:agents']],
    ['price|\\bcosts?\\b(?!.*credit)|how much (is|are|do|does)(?!.*credit)|(the|our|my|which|team|pro|free) plan|plans|upgrade', 'How do I change the plan?', 'Free is $0, Team is $179 a month and Pro is $599 a month, for the whole company. The owner reviews and confirms plan changes. Upgrades take effect after payment; downgrades and cancellations take effect at the next bill. Authorised billing people can pay, on the web.', 'Paying', ['See the plans', 'hplan', 1]],
    ['how do (i|we) leave( workplace| the (five|company|office))?\\W*$|leave (workplace|the five)|close (the|our|my) office|export|delete (our|the|my) (company|office)', 'How do I leave?', 'Company owners manage office closure and can export company data, excluding private messages. Each person can export their own data.', 'Account'],
    ['(my|no|the|a|get.*|verification) code', 'I did not get my code', 'Look in spam, then ask for a new one. Your company may also block unknown senders.', 'Account']];
  const NUM = /(?:\d[ -]?){12,19}/, mask = (t) => t.replace(/(?:\d[ -]?){12,19}/g, '•••• ').replace(/(password|passcode)( is|:)? +\S+/i, '$1 ••••').trim();
  const H = () => { if (!S.hc || S.hc.me !== S.me) S.hc = { me: S.me, L: [], last: '', no: 1048 }; return S.hc; }, mail = () => `${S.me}@thefive.space`, owner_ = () => boss() || (newCo() && S.me === 'omar');
  const paintH = () => { const p = pageTop(); if (p?.name === 'help') draw(p); }, low = () => setTimeout(() => { const b = pageTop()?.name === 'help' && $('.body', pageTop().el); if (b) b.scrollTo({ top: 1e6, behavior: still ? 'auto' : 'smooth' }); }, 60);
  const per = (x, o) => ({ x, per: 1, ...o }), THEN = 'Then a person should look at it. I send this chat along.';
  const answer = (t) => {
    const q = t.toLowerCase();
    if (NUM.test(q) || /password( is|:)/.test(q)) return per('I hid that number. Never write a card number or a password here. If this is about a payment, a person can help you.');
    if (/human|real person|a person|angry|terrible|useless|refund|charged|twice|refused|lost|gone|deleted|hacked|stolen|locked out|can.?t sign|cannot sign/.test(q)) return per('A person should look at this. I send your question and this chat, so you do not write it again.');
    if (/is .*down|not working|outage|slow/.test(q)) return per('You can see it on our status page. It shows every part of Workplace and changes by itself.', { stat: 1 });
    if (/\bmy (task|hour|day|leave|time|pay|meeting|project)/.test(q)) return { x: 'That is about your own work. Ask me on my own page: there I can see your tasks and hours.', own: t };
    const i = HA.findIndex((r) => new RegExp(r[0]).test(q));
    return i >= 0 ? { x: HA[i][2], src: i } : per('I do not have an answer for this, and I will not guess. A person can answer you.');
  };
  const me_ = (x) => ({ id: 'h' + uid++, me: 1, x }), her = (o) => ({ id: 'h' + uid++, ...o });

  // ---------- the chat ----------
  const row = (m, last) => {
    if (m.me) return `<div class="mg own in" data-k="${m.id}"><div class="mr1"><div class="bb"><p>${esc(m.x)}</p></div></div></div>`;
    if (m.sent) return `<div class="hok in" data-k="${m.id}"><i>${ic('check')}</i><h2>Ticket ${m.sent}</h2><p>A person answers by email within one day.</p><small>${mail()}</small></div>`;
    const W = m.x.split(' '), s = m.src != null && HA[m.src], end = (m.an ? W.length * .035 : 0) + .1, bt = [];
    if (s?.[4] && (!s[4][2] || owner_())) bt.push(btn(s[4][0], s[4][1], 'tonal sm'));
    if (m.stat) bt.push(btn('See the status', 'hstat', 'tonal sm'));
    if (m.own) bt.push(btn('Ask there', `hown:${m.id}`, 'cta sm'));
    if (m.per && !m.did) bt.push(btn('Send it to a person', 'hhand', (m.stat ? 'tonal' : 'cta') + ' sm', 'person'));
    return `<div class="hma in" data-k="${m.id}"><p class="dx">${m.an ? W.map((w, k) => `<i class="hw" style="animation-delay:${(k * .035).toFixed(2)}s">${esc(w)} </i>`).join('') : esc(m.x)}</p>${s || bt.length ? `<div class="hmb" style="animation-delay:${m.an ? end.toFixed(2) : 0}s">${s ? `<button class="hlpg" data-a="hpage">${ic('description')}<span>Help page, ${s[3]}</span></button>` : ''}${bt.length ? `<div class="row wrap">${bt.join('')}</div>` : ''}${s && m.fb === 'y' ? `<div class="hfb ok" data-k="fb">${ic('check')}<b>Good</b></div>` : s && last && m.fb !== 'n' ? `<div class="hfb" data-k="fb"><span>Did this help?</span><button data-a="hyes:${m.id}">Yes</button><button data-a="hno:${m.id}">No</button></div>` : ''}</div>` : ''}</div>`;
  };
  R.help = () => {
    const h = H(), v = S.hdr || '', stop = h.lim || h.down, L = h.L;
    const hi = `<div class="hhi in"><img src="assets/dina-headset.webp" alt=""><h1 class="h2">Hi ${esc(me().f)}</h1><p>I am Dina, an AI. Ask me how Workplace works.</p></div><div class="hqs">${[0, 1, 4, 13].map((k, i) => `<button class="in" style="--i:${i + 1}" data-a="hq:${k}"><span>${HA[k][1]}</span>${ic('chevron_right')}</button>`).join('')}</div>`;
    const no = `<div class="hhi in"><img src="assets/dina-headset.webp" alt=""><h1 class="h2">${h.lim ? 'Enough for today' : 'I cannot answer right now'}</h1><p>${h.lim ? 'That was a lot of questions for one day. Write to a person, and ask me again tomorrow.' : 'A person can.'}</p><div class="hhb">${btn('Write to a person', h.lim ? 'hhand' : 'web:3.5:form', 'cta big', 'person')}${h.down ? btn('See the status', 'hstat', 'tonal big') : ''}</div></div>`;
    return `<header class="bar">${ib('arrow_back', 'back', 'Back')}<div class="tb hth"><span class="hfa"><img src="assets/dina-headset.webp" alt=""></span><span class="bt"><b>Dina<em class="hai">AI</em></b><small>Help</small></span></div>${L.length ? ib('edit_square', 'hnew', 'New chat') : ''}</header>${S.offline ? `<div class="off c-cloud" data-k="of">${ic('cloud_off')}<span>You are offline. Your text stays here.</span></div>` : ''}<div class="body msgs ${L.length && !stop ? '' : 'hnw'}">${stop ? no : L.length ? L.map((m, i) => row(m, i === L.length - 1)).join('') + (h.busy ? '<div class="hma in" data-k="hb"><span class="ddt" role="status" aria-label="Dina is writing"><i></i><i></i><i></i></span></div>' : '') : hi}</div>${stop ? '' : `<footer class="cmp hcm"><div class="cr"><div class="cin"><input id="in-help" data-in="hdr" data-enter="hsend" placeholder="Ask about Workplace" value="${esc(v)}" autocomplete="off"></div><button class="ib d snd" data-k="snd" data-a="hsend" aria-label="Send" ${v.trim() && !h.busy && !S.offline ? '' : 'disabled'}>${ic('send')}</button></div></footer>`}`;
  };
  R.help.ready = (el) => { const b = $('.body', el); if (H().L.length) b.scrollTop = 1e6; };
  on.hdr = (ev, el) => { S.hdr = el.value; paintH(); };
  const ask = (t) => { const h = H(), x = (t || '').trim(); if (!x || h.busy) return; if (noNet()) return; h.L.forEach((m) => { m.an = 0; }); h.last = mask(x); h.L.push(me_(h.last)); h.busy = 1; S.hdr = ''; const i = $('#in-help'); if (i) i.value = ''; paintH(); low(); setTimeout(() => { if (S.hc !== h || !h.busy) return; h.busy = 0; h.L.push(her({ ...answer(x), an: 1 })); paintH(); low(); }, still ? 60 : 1100); };
  on.hsend = () => ask($('#in-help')?.value || S.hdr); on.hq = (k) => ask(HA[k][1]);
  on.hnew = () => { const n = H().no; S.hc = null; H().no = n; S.hdr = ''; paintH(); };
  on.hyes = (id) => { H().L.find((m) => m.id === id).fb = 'y'; paintH(); };
  on.hno = (id) => { const h = H(); h.L.forEach((m) => { m.an = 0; }); h.L.find((m) => m.id === id).fb = 'n'; h.L.push(her(per(THEN, { an: 1 }))); paintH(); low(); };
  on.hpage = () => { if (!noNet()) snack('The Help page opens in your browser'); }; on.hstat = () => { if (!noNet()) snack('The status page opens in your browser'); };
  on.hplan = () => on.web('2.1', newCo() ? 'free' : 'team');
  on.hto = (t) => { popAll(); goTab(t); };
  on.hown = (id) => { S.drafts.dina = H().L.find((m) => m.id === id).own; push('dina'); };

  // ---------- to a person: the question is already filled in, the email comes from the account ----------
  on.hhand = () => { const h = H(); S.hh = { x: h.last, er: '', st: '' }; sheet(() => { const f = S.hh, off = S.offline; return `<div class="sh"><h2>Send it to a person</h2></div><div class="pad hhs">${f.st === 'fail' || off ? `<div class="hnt ${off ? 'c-butter' : 'c-coral'}" data-k="nt" role="alert">${ic(off ? 'cloud_off' : 'error')}<span>${off ? 'You are offline. Your text stays here.' : 'Not sent. Try again.'}</span></div>` : ''}<label class="hlb" for="hht">Your question</label><div class="fld ${f.er ? 'bad' : ''}"><textarea id="hht" data-in="hht">${esc(f.x)}</textarea></div>${f.er ? `<p class="her" role="alert">${f.er}</p>` : ''}<div class="hgo">${H().L.length ? `<span>${ic('chat_bubble')}This chat goes with it</span>` : ''}<span>${ic('mail')}${mail()}</span></div></div><div class="foot">${btn(f.st === 'send' ? 'Sending' : 'Send', 'hgo', 'cta big').replace('class="', `style="width:100%" ${f.st === 'send' || off ? 'disabled ' : ''}class="`)}</div>`; }); };
  on.hht = (ev, el) => { S.hh.x = el.value; if (S.hh.er && el.value.trim()) { S.hh.er = ''; sync(); } };
  on.hgo = () => { const f = S.hh, h = H(), t = mask(f.x.trim()); if (f.st === 'send') return; if (!t) { f.er = 'Write a few words first'; sync(); $('#hht')?.focus(); return; } if (noNet()) return; f.st = 'send'; f.er = ''; sync(); setTimeout(() => { if (S.hh !== f || f.st !== 'send') return; closeOver(); h.L.forEach((m) => { m.did = 1; m.an = 0; }); if (t !== h.last) h.L.push(me_(t)); h.last = t; h.lim = 0; h.L.push(her({ sent: h.no++ })); paintH(); low(); }, still ? 60 : 900); };

  // ---------- the states in the list ----------
  const Q0 = HA[1][1], CALL = 'I cannot hear anyone in the call.';
  NDX.def('3.11', 'Help chat', 'hi:First line|busy:Writing|ans:Answer with its source|yes:It helped|no:It did not help|none:No answer, no guess|pay:About money|stat:Is it down?|work:About my own work|safe:Card number hidden|hand:Send to a person|er:Empty text|send:Sending|sent:Sent|fail:Not sent|off:Offline|lim:Too many questions today|down:AI is down', (s) => {
    NDX.open('karim'); goTab('now', true); S.hc = null; S.hdr = ''; S.hh = null; const h = H(), put = (q, a) => { h.last = mask(q); h.L.push(me_(h.last), her(a || answer(q))); };
    if (s === 'busy') { h.L.push(me_(Q0)); h.busy = 1; } if (['ans', 'yes', 'no'].includes(s)) put(Q0); if (s === 'yes') h.L[1].fb = 'y'; if (s === 'no') { h.L[1].fb = 'n'; h.L.push(her(per(THEN))); }
    if (s === 'none') put('Can we rent an office in the real world?'); if (s === 'pay') put('You charged us twice'); if (s === 'stat') put('Is Workplace down?'); if (s === 'work') put('How many hours did my day have?'); if (s === 'safe') put('My card 4000 1200 3400 7305 is refused');
    if (['hand', 'er', 'send', 'fail'].includes(s)) put(CALL, answer('a person')); if (s === 'sent') { put(CALL, answer('a person')); h.L[1].did = 1; h.L.push(her({ sent: h.no++ })); }
    if (s === 'off') { S.offline = 1; S.hdr = Q0; } if (s === 'lim' || s === 'down') h[s] = 1;
    push('help'); if (['hand', 'er', 'send', 'fail'].includes(s)) { on.hhand(); if (s === 'er') { S.hh.x = ''; S.hh.er = 'Write a few words first'; } if (s === 'send' || s === 'fail') S.hh.st = s; }
  });
}

// ---------- a schedule starts its own job when its time comes ----------
// Work that only comes back to the person needs no check and is in the Library at once. Everything else waits for a yes.
{
  const TXT = { c2: ['Inbox, Friday 20 November', '4 emails need an answer today.', 'The Dubai office asks for a date for the visit.', 'Two people ask about the open designer job.', 'One bill came in. It is in the finance folder.'], c6: ['Your meetings on Monday', '10:00 Weekly plan, with Lina and Omar.', '2:00 Client call. The last notes are on page 2.'], cy1: ['Design news in five lines', 'Bigger touch areas are the new normal.', 'Two apps moved their menu to the bottom.', 'Warm greys are back.'], cy2: ['Your plan for tomorrow', 'Icons first, then the About page.', 'Feedback with Sara at 3:00.'] };
  const run_ = (c) => S.jobs.find((j) => j.sch === c.id && j.st === 'work'), busy_ = (ag, x) => S.jobs.some((j) => j !== x && j.ag === ag && j.st === 'work' && !j.q);
  const start = (c) => { const q = busy_(c.ag), j = { id: 'j' + uid++, sch: c.id, ag: c.ag, t: c.t, st: 'work', p: .02, at: hm(mins() + (q ? 20 : 12)), fast: 1, fresh: q ? 0 : 1, q: q ? 1 : 0, auto: c.to === 'me' ? 1 : 0, mk: c.mk || (newCo() ? S.me : 'karim') }; S.jobs.unshift(j); S.credits -= c.cr || 2; S.used = { ...S.used, [c.ag]: (S.used?.[c.ag] || 0) + (c.cr || 2) }; sync(); if (tab === 'agents' && own(j)) snack(`${AG[c.ag].n} ${q ? 'does this next' : 'started on schedule'}: ${c.t}`, 'Look', () => push('watch', { id: j.id })); return j; };
  const done = (j) => { const L = TXT[j.sch] || [j.t, 'Everything is in here, ready to read.'], l = { id: 'l' + uid++, n: `${L[0]}.docx`, k: 'doc', pj: newCo() ? null : 'web', ag: j.ag, d: 0, at: clock(), v: 1, job: null, mk: j.mk, L }; S.ax.lib.unshift(l); Object.assign(j, { st: 'done', p: 1, at: clock(), lf: l.id }); const c = S.ax.sched.find((x) => x.id === j.sch); if (c) c.runs = ((c.runs || '') + 'o').slice(-6); };
  window.SCHED = { start, done, run: run_ };
  const F0 = window.F8 || (window.F8 = {}), h0 = F0.hold; F0.hold = (j) => (j.q && busy_(j.ag, j)) || !!h0?.(j);
  let was = null; const t0 = tick; tick = function () {
    const m = mins(), a = was; was = m;
    if (S.ax && a != null && m > a && m - a < 3 && !S.offline && !S.ax.hold) S.ax.sched.forEach((c) => { if (c.off || c.bad || c.s == null || ['trig', 'ask'].includes(c.f) || c.s <= a || c.s > m || !SCHON(c, 20)) return; start(c); });
    S.jobs.forEach((j) => { if (j.q && j.st === 'work' && !busy_(j.ag, j)) { j.q = 0; j.fresh = 1; j.at = hm(mins() + 12); } if (j.auto && j.st === 'work' && j.p > .95) { done(j); sync(); } });
    return t0.apply(this, arguments);
  };
  const w0 = R.watch; R.watch = (p) => { const j = job(p.id); let h = w0(p); if (!j?.sch) return h; if (j.q) h = h.replace(`Ready about ${j.at}`, 'Does this next').replace(/<b>\d+%<\/b>/, '').replace(AG[j.ag].desk + '.webp', AG[j.ag].pic + '.webp'); return j.lf ? h.replace(btn('Check it', `rescheck:${j.id}`, 'cta big'), btn('Open it', `lfo:${j.lf}`, 'cta big')) : h; };
  on.lfo = (id) => push('libf', { id });
}
// from the Help list it opens on top, so Back goes to the list again
{ const w0 = on.w; on.w = (ev, el) => (el.dataset.go === '3.11:hi' ? push('help') : w0(ev, el)); }
