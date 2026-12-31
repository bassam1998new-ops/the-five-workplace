const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const on = (id, f) => { const e = document.getElementById(id); if (e) f(e); };
const Z = (n) => `media/${n}.webp`;
const person = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5.5 20c.4-3.6 3-5.4 6.5-5.4s6.1 1.8 6.5 5.4"/></svg>';
$$('.av').forEach((e) => { e.innerHTML = person; });
const keep = { get: (k) => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
/* what people type is shown as text only */
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* menu */
const mb = $$('[data-menu]'), panel = (b) => $('#' + b.dataset.menu);
const menu = (id) => mb.forEach((b) => { const o = b.dataset.menu === id; panel(b).hidden = !o; b.setAttribute('aria-expanded', o); });
mb.forEach((b) => { b.onclick = () => menu(panel(b).hidden ? b.dataset.menu : ''); });
document.addEventListener('click', (e) => { if (!e.target.closest('.menu .w,[data-menu]') || e.target.closest('.menu a')) menu(''); });
document.addEventListener('keydown', (e) => { const b = mb.find((x) => x.getAttribute('aria-expanded') === 'true' && x.offsetParent); if (e.key === 'Escape' && b) { menu(''); b.focus(); } });

/* company name, carried to the sign-up page */
$$('[data-co]').forEach((f) => { const i = $('input', f); i.value = keep.get('co'); f.onsubmit = (e) => { e.preventDefault(); keep.set('co', i.value.trim()); const a = document.createElement('a'); a.href = 'start.html'; document.body.append(a); a.click(); a.remove(); }; });

/* things that play by themselves: one step at a time, only while on screen, still for people who asked for less motion */
const play = (el, n, show, ms) => { let k = 0, seen = 0, t; show(0); if (calm.matches) return; const go = () => { clearTimeout(t); if (seen && !document.hidden) t = setTimeout(() => { k = (k + 1) % n; show(k); go(); }, ms(k)); }; new IntersectionObserver((a) => { seen = a.at(-1).isIntersecting; go(); }, { threshold: .2 }).observe(el); document.addEventListener('visibilitychange', go); };
/* keeps a speech bubble inside its box */
const fit = (b, box) => { b.style.marginLeft = ''; const z = box.getBoundingClientRect(), r = b.getBoundingClientRect(), hw = b.offsetWidth / 2, mid = r.left + r.width / 2, l = Math.max(z.left, 0), e = Math.min(z.right, innerWidth), over = Math.max(0, mid + hw - e + 12) - Math.max(0, l + 12 - mid + hw); if (over) b.style.marginLeft = -over + 'px'; };

/* the company name goes on the sign above the door */
$$('[data-co]').forEach((f) => { const s = $('.end [data-sign]'); if (!s || !f.closest('.end')) return; const i = $('input', f), p = () => { s.textContent = i.value.trim() || 'Your company'; }; i.addEventListener('input', p); p(); });

/* first screen: a person and an agent talk in turns, left and right */
on('big', (T) => { const W = [['Dina', 21.6, 48, 'Good morning. You have two meetings today.', 0], ['Omar', 52.4, 41.5, 'Can we launch on Friday?', 1], ['Claude', 35.1, 54, 'The contract is read. Two things to fix.', 0], ['Tarek', 80.5, 57, 'Best of three?', 1], ['ChatGPT', 30.8, 61.500, 'Three headlines are ready for you.', 0], ['Lina', 86.8, 47.500, 'Good to see you, even from Dubai.', 1], ['Gemini', 45, 58.500, 'I checked all 12 files.', 0], ['Maya', 71.5, 52.500, 'Let’s take this one outside.', 1]];
  const say = (k) => { const w = W[k]; $(`.say2[data-s="${w[4]}"]`, T)?.remove(); T.insertAdjacentHTML('beforeend', `<div class="say2" data-s="${w[4]}" style="left:${w[1]}%;top:${w[2]}%"><small>${w[0]}</small>${w[3]}</div>`); fit(T.lastElementChild, $('#home')); };
  const small = innerWidth < 700; if (!small) say(7); play(T, 8, (k) => { if (small) $$('.say2', T).forEach((e) => e.remove()); say(k); }, () => 2600); });

/* a morning on the floor: rooms and people sit where the picture shows them */
on('wmap', (m) => { const box = $('#wk'), X = (x) => (x - 361) * 2 / 1980 * 100, Y = (y) => ((y - 72) * 2 - 150) / 1230 * 100;
  /* where to walk, who speaks, where the bubble sits, what they say, how long it stays */
  const S = [[790, 505, 'Maya', 752, 432, 'Morning! Can you look at the homepage with me?', 3400], [842, 500, 'Meeting room', 842, 458, 'Omar and Lina are inside. You knock.', 2600], [940, 480, 'Lina', 998, 402, 'Come in! Dina is taking the notes.', 3200], [1105, 590, 'Atlas, your agent', 1151, 543, 'May I email the three suppliers for their prices?', 3400], [965, 690, 'Yousef', 1017, 605, 'Coffee? Tell me about the launch.', 3200], [745, 420, 'Dina', 708, 368, 'Your notes are ready. Three tasks for today.', 3400]];
  m.insertAdjacentHTML('beforeend', '<div class="me"><svg viewBox="0 0 44 62" aria-hidden="true"><ellipse cx="22" cy="58" rx="19" ry="4" fill="#0002"/><path d="M13 44h7v14h-7zM24 44h7v14h-7z" fill="#2c3050"/><rect x="7" y="25" width="30" height="24" rx="7" fill="#F6C945"/><rect x="10" y="4" width="24" height="23" rx="9" fill="#F1C9A2"/><path d="M9 14C8 4 14 1 22 1s15 3 13 13c-3-5-7-6-13-6S12 10 9 14z" fill="#3a2a24"/></svg><span>You</span></div>');
  const me = $('.me', m); let x = 770, y = 432, t; const far = (k) => { const a = S[k], b = S[(k + S.length - 1) % S.length]; return Math.max(.6, Math.hypot(a[0] - b[0], a[1] - b[1]) / 170) * 1000; };
  const put = () => { me.style.left = X(x) + '%'; me.style.top = Y(y) + '%'; if (innerWidth < 761) box.style.setProperty('--px', -Math.min(47.3, Math.max(0, X(x) - 26)) + '%'); };
  me.style.setProperty('--t', '0s'); put();
  /* phones: the floor slides under the walker; the bubble is placed again if the slide ends late */
  m.addEventListener('transitionend', (e) => { const b = $('.tk2', m); if (e.target === m && b) fit(b, box); });
  play(box, S.length, (k) => { const s = S[k], d = calm.matches ? 0 : far(k); me.style.setProperty('--t', d + 'ms'); me.classList.toggle('go', d > 0); box.style.setProperty('--pd', Math.min(800, d * .8) + 'ms'); x = s[0]; y = s[1]; put(); $('.tk2', m)?.remove(); clearTimeout(t);
    t = setTimeout(() => { me.classList.remove('go'); m.insertAdjacentHTML('beforeend', `<div class="tk2" style="left:${X(s[3])}%;top:${Y(s[4])}%"><b>${s[2]}</b>${s[5]}</div>`); fit($('.tk2', m), box); }, d); }, (k) => far(k) + S[k][6]); });

/* Dina: a question, an answer, a yes, and it is done */
on('ask', (ask) => { const Q = [['What did we decide about the offsite?', 'Cairo Hub, 26 November. Lina confirmed it in #general. Shall I add it to the calendar?', 'Yes, add it', 'Added for 26 November.'], ['Find 30 minutes with Omar', 'You are both free tomorrow, 2:00 to 2:30. Shall I send the invite?', 'Yes, send it', 'Sent for tomorrow at 2:00.'], ['Turn the meeting into tasks', 'Three tasks: mockups for Lina, pricing copy for Maya, the launch date for Omar. Create them?', 'Yes, create them', 'Done. All three were told.']];
  play(ask, 3, (k) => { ask.innerHTML = Q[k].map((t, j) => `<div class="${j % 2 ? 'an' : 'qu'}" style="--k:${j}">${j % 2 ? `<img src="${Z('dina-wave')}" alt="">` : ''}<p>${t}</p></div>`).join(''); }, () => 9000); });

/* a task that types itself */
on('tk', (t) => { const A = [['Send the client deck to Omar on Friday', 'Send the client deck', 'Omar', 'Friday', 'Product Website'], ['Test the new phone menu with Sara tomorrow', 'Test the new phone menu', 'Sara', 'Tomorrow', 'Mobile App'], ['Welcome the new hire with Maya on Monday', 'Welcome the new hire', 'Maya', 'Monday', 'HR Onboarding']]; let h;
  play(t, 3, (k) => { const a = A[k]; clearInterval(h); t.innerHTML = `<p class="big-in"><span></span><i></i></p><div class="res" hidden><b>${a[1]}</b><div class="tags"><span style="--c:#D3CDF6">${a[2]}</span><span style="--c:#F6D06A">${a[3]}</span><span style="--c:#CBE9D3">${a[4]}</span></div></div>`; const s = $('span', t), done = () => { $('.res', t).hidden = false; }; if (calm.matches) { s.textContent = a[0]; return done(); } let n = 0; h = setInterval(() => { s.textContent = a[0].slice(0, ++n); if (n >= a[0].length) { clearInterval(h); done(); } }, 45); }, () => 6200); });

/* questions to the reports */
on('rq', (q) => { const A = [['How many things got done?', '16 this week, 11 fewer than last week', [['26 Oct', 20], ['2 Nov', 34], ['9 Nov', 27], ['This week', 16]], ''], ['Who has the most to do?', 'You have 5 open tasks. Lina and Sara have one each', [['You', 5], ['Yousef', 3], ['Maya', 3], ['Omar', 2], ['Lina', 1], ['Sara', 1]], ''], ['Which project is furthest?', 'Employee Portal, at 57%', [['Employee Portal', 57], ['HR Onboarding', 50], ['Product Website', 25], ['Mobile App', 20]], '%']], r = $('#rr');
  q.innerHTML = A.map((a) => `<li>${a[0]}</li>`).join(''); play(r, 3, (k) => { const a = A[k], m = a[3] ? 100 : Math.max(...a[2].map((x) => x[1])); $$('li', q).forEach((b, j) => b.classList.toggle('on', j === k)); r.innerHTML = `<h3>${a[1]}</h3><div class="bars">${a[2].map((x) => `<div><span>${x[0]}</span><i style="--w:${x[1] / m * 100}%"></i><b>${x[1]}${a[3]}</b></div>`).join('')}</div>`; }, () => 5200); });


/* help */
on('hq', (h) => { h.oninput = () => { const w = h.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0; $$('#hk>div').forEach((g) => { let m = 0; $$('details', g).forEach((d) => { const ok = w.every((x) => d.textContent.toLowerCase().includes(x)); d.hidden = !ok; d.open = ok && w.length > 0; m += ok; }); g.hidden = !m; n += m; }); $('#hn').hidden = !!n; }; });

/* contact */
const mail = (v) => /^\S+@\S+\.\S{2,}$/.test(v);
on('cf', (f) => {
  const about = () => { const n = { '#finance': 'The Five Finance', '#sales': 'The Five Sales' }[location.hash]; if (n) $('#c-m').value = `Tell me when ${n} is ready.`; }; about(); addEventListener('hashchange', about);
  f.onsubmit = (e) => { e.preventDefault(); const bad = !$('#c-n').value.trim() ? ['c-n', 'Tell us your name.'] : !mail($('#c-e').value) ? ['c-e', 'Check the email address.'] : !$('#c-m').value.trim() ? ['c-m', 'Write a short message.'] : 0; if (bad) { $('#c-r').textContent = bad[1]; $('#' + bad[0]).focus(); return; } const v = $('#c-e').value; f.innerHTML = '<div class="res" style="--r:var(--card);--rf:var(--fg)" role="status"><b>We have your message</b><span></span></div>'; $('span', f).textContent = `The answer goes to ${v}.`; }; });

/* six boxes for the code */
const code = (box, done) => { const I = $$('input', box); I.forEach((i, k) => { i.oninput = () => { const d = i.value.replace(/\D/g, ''); i.value = d.slice(0, 1); if (d.length > 1) [...d].slice(0, 6 - k).forEach((c, j) => { I[k + j].value = c; }); (I[Math.min(5, k + Math.max(1, d.length))] || i).focus(); if (!d) i.focus(); if (I.every((x) => x.value)) done(); }; i.onkeydown = (e) => { if (e.key === 'Backspace' && !i.value && k) I[k - 1].focus(); }; }); I[0].focus({ preventScroll: true }); };
const boxes = '<div class="code" role="group" aria-label="Six-digit code">' + [1, 2, 3, 4, 5, 6].map((k) => `<input id="otp-${k}" name="otp-${k}" inputmode="numeric" autocomplete="${k === 1 ? 'one-time-code' : 'off'}" aria-label="Digit ${k}">`).join('') + '</div>';

/* the product itself: replace with the real app address at launch */
const APP = 'https://claude.ai/artifact/' + (/iPhone|iPad/.test(navigator.userAgent) ? 'ARQpLtkSYwHWkDbe5puE5e' : /Android/.test(navigator.userAgent) ? 'CU6TJxHL3aBsr76DEY9JrZ' : 'LNSevGdNb9KV7fR1WVtHWD');
/* sign in */
on('si', (s) => { const ask = (v = '') => { s.innerHTML = '<h1>Good to see you</h1><p class="lead">We send a code to your work email.</p><form class="fm" novalidate><label>Work email<input id="s-e" name="email" type="email" autocomplete="email"></label><button class="b">Send the code</button><p class="err" role="alert"></p></form><p>No office yet? <a href="start.html">Start free</a></p>'; const i = $('#s-e'); i.value = v; $('form', s).onsubmit = (e) => { e.preventDefault(); if (!mail(i.value)) { $('.err', s).textContent = 'Check the email address.'; i.focus(); return; } next(i.value); }; };
  const next = (v) => { s.innerHTML = `<h1>Enter the code</h1><p class="lead">Sent to ${esc(v)}</p><div class="fm">${boxes}<p role="status" style="font-weight:600;min-height:26px"></p></div><button class="lnk" data-n>Send a new code</button> &nbsp; <button class="lnk" data-c>Change the email</button>`; const m = $('[role=status]', s); code($('.code', s), () => { m.textContent = 'Opening your office…'; setTimeout(() => { s.innerHTML = `<h1 tabindex="-1" style="outline:0">Welcome back</h1><p class="lead">Dina kept your desk as you left it.</p><a class="b" href="${APP}" target="_blank" rel="noopener">Go to my desk</a>`; $('h1', s).focus({ preventScroll: true }); }, 900); }); $('[data-c]', s).onclick = () => ask(v); $('[data-n]', s).onclick = () => { m.textContent = 'A new code is on its way.'; $$('input', s).forEach((x) => { x.value = ''; }); $('input', s).focus(); }; };
  ask(); });

/* first minute inside: Dina shows the office, then you sit down */
const arrive = (box, co, sent) => { const W = [['Dina', 21.6, 50, 'Welcome! This is your front desk. Guests come in here.'], ['Dina', 33.6, 75, 'This desk is yours.'], ['Atlas', 29.2, 41, 'Hi, I do the research. Give me a first task.'], ['Dina', 53, 42, 'You meet in here. I take the notes.'], ['Dina', 38.500, 62, sent ? 'We keep these desks for the people you invited.' : 'These desks are for your team.']];
  box.outerHTML = `<section class="home in" id="in"><div class="w"><h1 tabindex="-1" style="outline:0">Welcome to ${esc(co)}</h1><p class="lead">${sent ? (sent === 1 ? 'One invite is' : ['', '', 'Two', 'Three'][sent] + ' invites are') + ' on the way. ' : ''}Your agents have already sat down.</p><a class="b" href="${APP}" target="_blank" rel="noopener">Go to my desk</a></div><div class="hq" id="mine"><img src="${Z('eve')}" width="2400" height="1350" alt="Your new office from above: Dina at the front desk, agents at work and free desks for the team"></div></section>`;
  const T = $('#mine'); $('#in h1').focus({ preventScroll: true }); scrollTo({ top: 0 });
  setTimeout(() => play(T, W.length, (k) => { const w = W[k]; $('.say2', T)?.remove(); T.insertAdjacentHTML('beforeend', `<div class="say2" style="left:${w[1]}%;top:${w[2]}%"><small>${w[0]}</small>${w[3]}</div>`); fit(T.lastElementChild, $('#in')); }, () => 3000), calm.matches ? 0 : 1250); };

/* open an office */
on('st', (s) => { let co = keep.get('co'), em = '', sent = 0; const sign = $('#sign'), dots = $('#dots');
  const paint = () => { sign.textContent = co || 'Your company'; sign.classList.remove('pop'); void sign.offsetWidth; sign.classList.add('pop'); };
  const step = (k) => { dots.innerHTML = [0, 1, 2].map((j) => `<i class="${j <= k ? 'on' : ''}"></i>`).join(''); [name, verify, team, done][k](); if (!k || k === 3) return; $('h1', s).tabIndex = -1; if (k !== 1) $('h1', s).focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  const form = (h, p, body, b, ok) => { s.innerHTML = `<h1 style="outline:0">${h}</h1><p class="lead">${p}</p><form class="fm" novalidate>${body}<button class="b">${b}</button><p class="err" role="alert"></p></form>`; $('form', s).onsubmit = (e) => { e.preventDefault(); const m = ok(); if (m) $('.err', s).textContent = m; }; };
  function name() { form('Put your name above the door', 'Free, with the full product.', '<label>Company name<input id="n-co" name="company" maxlength="28" autocomplete="organization"></label><label>Work email<input id="n-e" name="email" type="email" autocomplete="email"></label>', 'Continue', () => { if (!co) { $('#n-co').focus(); return 'Type your company name.'; } em = $('#n-e').value; if (!mail(em)) { $('#n-e').focus(); return 'Check the email address.'; } step(1); }); const i = $('#n-co'); i.value = co; $('#n-e').value = em; i.oninput = () => { co = i.value.trim(); keep.set('co', co); paint(); }; }
  function verify() { s.innerHTML = `<h1 style="outline:0">Check your email</h1><p class="lead">Enter the code we sent to ${esc(em)}</p><div class="fm">${boxes}</div><button class="lnk">Change the email</button>`; code($('.code', s), () => setTimeout(() => step(2), 350)); $('.lnk', s).onclick = () => step(0); }
  function team() { form('Who sits with you?', 'They get an email with a link to the front door.', [1, 2, 3].map((k) => `<label>Colleague ${k}<input id="t-${k}" name="email-${k}" type="email" autocomplete="off"></label>`).join(''), 'Invite and continue', () => { const v = [1, 2, 3].map((k) => $('#t-' + k)); const bad = v.find((x) => x.value && !mail(x.value)); if (bad) { bad.focus(); return 'Check this email address.'; } sent = v.filter((x) => x.value).length; step(3); }); $('form', s).insertAdjacentHTML('afterend', '<button class="lnk">Do this later</button>'); $('.lnk', s).onclick = () => { sent = 0; step(3); }; }
  /* the door opens, you go through it, and you stand in your own office */
  function done() { paint(); const box = $('.solo'); box.classList.add('open'); setTimeout(() => arrive(box, co, sent), calm.matches ? 0 : 1000); }
  paint(); step(0); });

/* films of the product can be stopped */

/* videos play only while they are on screen */
const vids = $$('[data-v]'), may = (v) => !calm.matches;
const vo = new IntersectionObserver((a) => a.forEach((x) => { x.isIntersecting && may(x.target) ? x.target.play().catch(() => {}) : x.target.pause(); }));
vids.forEach((v) => vo.observe(v)); calm.onchange = () => vids.forEach((v) => may(v) ? v.play().catch(() => {}) : v.pause());
const mo = new IntersectionObserver((a) => a.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); mo.unobserve(x.target); } }));
$$('.mv').forEach((e) => mo.observe(e));

/* help chat: only the words of our pages, else a person */
on('hask', (o) => {
  const P = $('#askp'), L = $('#ask-l'), I = $('#ask-i'), A = JSON.parse($('#ask-d').textContent);
  const KEY = [['(invite|add|bring).*(people|person|someone|member|colleague|team ?mate)(?!.*(channel|meeting|project|call|task|chat|event|team\\b))', 'How do I invite people?'], ['who can hear|can .*hear (me|us)', 'Who can hear me?'], ['interrupt|disturb|(set|stay|be|in) focus', 'How do I stop people from interrupting?'], ['how many.*(call|meeting)|fit in a call|big call', 'How many people fit in a call?'], ['furniture|(change|edit|move|add).*(floor|desk|rooms?\\b)', 'How do I change the floor?'], ['credits? go|see.*credit|cost of', 'Where do the credits go?'], ['run out|no (more )?credits|all (our|my|the) credits|out of credits', 'What if we use all our credits?'], ['own agent|connect.*(agent|claude|chatgpt)|claude|chatgpt', 'How do I connect my own agent?'], ['on (her|your) own|without asking|send things', 'Will Dina send things on her own?'], ['guests? (count|cost|pay|take)|(count|pay for).*guest', 'Do guests count?'], ['back to free|downgrade', 'Can we go back to Free?'], ['outgrow|more than 20|(office|we) (is|are) full', 'What happens when we outgrow Free?'], ['credit', 'What are Dina credits?'], ['alone|try it', 'Can I try it alone first?'], ['open an office|get started|start free|sign up', 'How do I open an office?'], ['price|\\bcosts?\\b(?!.*credit)|how much (is|are|do|does)(?!.*credit)|(the|our|my|which|team|pro|free) plan|plans|upgrade', 'How do I change the plan?'], ['how do (i|we) leave( workplace| the (five|company|office))?\\W*$|leave (workplace|the five)|close (the|our|my) office|export|delete (our|the|my) (company|office)', 'How do I leave?'], ['(my|no|the|a|get.*|verification) code', 'I did not get my code']];
  const say = (t, me) => { const p = document.createElement(me ? 'p' : 'div'); p.className = me ? 'me' : 'a'; p.textContent = t; L.append(p); L.scrollTop = L.scrollHeight; return p; };
  const link = (d, t, h) => { const a = document.createElement('a'); a.href = h; a.textContent = t; d.append(a); return d; };
  const hide = (t) => t.replace(/(?:\d[ -]?){12,19}/g, '•••• ').replace(/(password|passcode)( is|:)? +\S+/i, '$1 ••••');
  const person2 = (d, q) => { link(d, 'Write to a person', 'contact.html'); $('a', d).onclick = () => keep.set('ask', q); };
  const reply = (raw) => { const q = raw.toLowerCase(), h = hide(raw);
    if (h !== raw) return person2(say('I hid that. Never write a card number or a password here. A person can help you with a payment.'), h);
    if (/human|real person|a person|refund|charged|twice|refused|lost|hacked|stolen|locked out|can.?t sign|cannot sign/.test(q)) return person2(say('A person should look at this. Your question goes along.'), h);
    if (/\bdown\b|not working|outage|slow/.test(q)) return link(say('You can see it on our status page.'), 'See the status', 'status.html');
    if (/price|cost|how much/.test(q)) return link(say('Free is $0, Team is $179 a month and Pro is $599 a month, for the whole company.'), 'See the prices', 'prices.html');
    const k = KEY.find((r) => new RegExp(r[0]).test(q)), a = A.find((r) => r[0] === raw) || (k && A.find((r) => r[0] === k[1]));
    if (!a) return person2(say('I do not have an answer for this, and I will not guess. A person can answer you.'), h);
    const s = document.createElement('small'); s.textContent = (a[2] === 'Prices' ? 'Prices page' : 'Help page, ' + a[2]); say(a[1]).append(s); };
  let busy = 0; const ask = (t) => { t = t.trim(); if (!t || busy) return; busy = 1; $$('button', L).forEach((b) => b.remove()); say(hide(t), 1); I.value = ''; const d = document.createElement('div'); d.className = 'a dt'; d.innerHTML = '<i></i><i></i><i></i>'; L.append(d); L.scrollTop = L.scrollHeight; setTimeout(() => { d.remove(); reply(t); L.scrollTop = L.scrollHeight; busy = 0; I.focus({ preventScroll: true }); }, 800); };
  const show = (v) => { P.hidden = !v; o.setAttribute('aria-expanded', v); if (!v) { o.focus(); return; } if (!L.children.length) { say('Hi. I am Dina, an AI. Ask me how Workplace works.'); ['How do I open an office?', 'Can I try it alone first?', 'Who can hear me?', 'What happens when we outgrow Free?'].forEach((q) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); L.append(b); }); } I.focus({ preventScroll: true }); };
  o.onclick = () => show(true); $('#ask-x').onclick = () => show(false); P.onkeydown = (e) => { if (e.key === 'Escape') show(false); }; $('#ask-f').onsubmit = (e) => { e.preventDefault(); ask(I.value); };
});
on('cf', () => { const q = keep.get('ask'), m = $('#c-m'); if (q && !m.value) { m.value = q; keep.set('ask', ''); } });
