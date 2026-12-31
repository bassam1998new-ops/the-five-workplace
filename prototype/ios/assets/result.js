// Checking an agent's work. One page for every task: who made it on top, the work in the middle, Send back and one main button at the bottom.
// The agent sends three answers: kind (how to draw it), sides (what the switch shows, if anything), act (what happens after yes).
{
  const ACT = { approve: ['Approve', 'Approved'], use: ['Use this one', 'Picked'], send: ['Send it', 'Sent'], post: ['Post it', 'Posted'], live: ['Put it live', 'It is live'] };
  const LANG = { en: 'English', ar: 'العربية', fr: 'Français', de: 'Deutsch', tr: 'Türkçe' };
  const HOME = DOC.q1;
  const RES = {
    q1: { kind: 'text', langs: DOC.q1 }, j1: { kind: 'text', langs: DOC.j1 },
    j2: { kind: 'table', G: [['Link', 'Page', 'Fixed'], ['Privacy', 'Footer', 'Yes'], ['Terms', 'Footer', 'Yes'], ['Careers', 'Footer', 'Yes']] },
    j3: { kind: 'table', G: [['Rival', 'Per person', 'Agents'], ['Papertrail', '$9', 'No'], ['Northdesk', '$12', 'Yes'], ['Loopwork', '$19', 'Yes']] },
    j9: { kind: 'web', act: 'live', sides: [['see', 'Preview'], ['chg', 'Changes'], ['tst', 'Tests']], langs: { en: ['Write to us', 'Your email', 'Your message', 'Send'] } },
    j4: { kind: 'text', langs: { en: ['Onboarding checklist', ['Day 1: pick up your laptop and your entry card.', 'Say hello in #general. One line is enough.', 'Week 1: meet your team in three short calls.', 'Finish your profile and add a photo.']] } },
    j5: { kind: 'text', langs: { en: ['Plan for the onboarding refresh', ['New people said there are too many forms on day 1.', 'A shorter checklist, one welcome email, one call a day.', 'The first person tries it on Monday.']] } },
    q2: { kind: 'other', L: ['The style you picked, on every photo', 'The same light and the same crop', 'Ready for the About page'] },
    q3: { kind: 'table', G: [['Photo', 'Square', 'Face'], ['Lina', 'Yes', 'Yes'], ['Omar', 'Yes', 'Yes'], ['Sara', 'Yes', 'Yes'], ['Maya', 'Yes', 'Yes']] },
    one: { ag: 'nova', t: 'Job ad for a designer', kind: 'text', langs: { en: ['Designer, full time', ['You draw screens people use every day.', 'You work with two designers and four engineers.', 'From home or from our Cairo office.'], 'Apply'] } },
    many: { ag: 'nova', t: 'Home page text', kind: 'text', langs: { ...HOME, fr: ['Un seul endroit pour toute l’équipe', ['Discussions, tâches, réunions et bureau, dans une seule application.', 'Commencez gratuitement.'], 'Essayer'], de: ['Ein Ort für das ganze Team', ['Chat, Aufgaben, Termine und Büro in einer App.', 'Kostenlos starten.'], 'Testen'], tr: ['Tüm ekip için tek yer', ['Sohbet, görevler, toplantılar ve ofis tek uygulamada.', 'Ücretsiz başlayın.'], 'Dene'] } },
    pics: { ag: 'nova', t: 'Picture for the launch post', kind: 'pics', act: 'use', P: ['k-rocket', 'k-trophy', 'k-flag', 'k-post'] },
    table: { ag: 'atlas', t: 'Prices for new laptops', kind: 'table', G: [['Laptop', 'Each', 'For 4'], ['13 inch, light', '$900', '$3,600'], ['14 inch', '$1,100', '$4,400'], ['16 inch', '$1,600', '$6,400']], best: 1 },
    mail: { ag: 'sage', t: 'Answer to Harbor Studio', kind: 'mail', act: 'send', to: 'Harbor Studio', sub: 'Your logo files are ready', L: ['Hello,', 'The logo files are ready, in color and in black.', 'Tell us if you need another size.', 'Thank you'], file: 'Logo files.zip' },
    post: { ag: 'nova', t: 'Launch post', kind: 'post', act: 'post', net: 'linkedin', L: 'Our new app is here. Chat, tasks, meetings and your office, in one place.', img: 'k-rocket' },
    web: { ag: 'forge', t: 'Contact page', kind: 'web', act: 'live', sides: [['see', 'Preview'], ['chg', 'Changes'], ['tst', 'Tests']], langs: { en: ['Write to us', 'Your email', 'Your message', 'Send'], ar: ['راسلنا', 'بريدك الإلكتروني', 'رسالتك', 'إرسال'] } },
    plan: { ag: 'sage', t: 'First week for Farida', kind: 'plan', D: [['Mon', 'Laptop and entry card', 'nour'], ['Mon', 'Lunch with the team', 'lina'], ['Tue', 'Look at the brand files', 'sara'], ['Wed', 'First small task', 'lina'], ['Thu', 'Talk about the week', 'omar']] },
    file: { ag: 'atlas', t: 'Report about our users', kind: 'file', n: 'User report.pdf', pages: 6, L: ['What users told us', 'We asked 24 people about their first week.', 'Most of them liked the office and the chat.', 'Eight people did not find the calendar.'] },
    sound: { ag: 'nova', t: 'Welcome message for calls', kind: 'sound', len: '0:18', L: 'Hello, and thank you for calling The Five. Someone will be with you in a moment.' },
    other: { ag: 'atlas', t: 'Desk plan for the third floor', kind: 'other', n: 'Desk plan.dwg', size: '2.4 MB', L: ['24 desks, 4 more than now', 'Two quiet corners by the window', 'The printer moved to the hall'] }
  };
  window.RESX = RES; const rs = (id) => RES[job(id)?.res || id] || { kind: 'other', L: ['Made from your note and the project files'] }, act = (id) => ACT[rs(id).act || 'approve'];
  let ui = {}; const U = (id) => (ui.id === id ? ui : (ui = { id, side: '', ln: 'en', pick: 0, when: '', play: 0 }));
  window.RWORD = (j) => (rs(j.id).act === 'post' && U(j.id).when ? `Goes out ${U(j.id).when}` : act(j.id)[1]);
  window.RCHIP = (id) => ({ text: ['Make it shorter', 'Warmer tone', ...(rs(id).langs?.ar ? ['Fix the Arabic'] : []), ...(id === 'j1' ? ['Add the salary range'] : [])], pics: ['Another style', 'Brighter', 'Less detail'], table: ['Check the numbers', 'Add a column'], mail: ['Make it shorter', 'Warmer tone'], post: ['Make it shorter', 'Another picture'], web: ['Bigger button', 'Fewer boxes'], plan: ['Fewer steps', 'More time'], sound: ['Slower', 'Another voice'] }[rs(id).kind] || ['Make it shorter', 'More detail', 'Check the numbers']);
  const tb = (G, best) => `<table class="ax-tb">${G.map((r, i) => `<tr class="${best && i === best ? 'bst' : ''}">${r.map((c) => (i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</table>`;
  const card = (h, k = '', c = '') => `<div class="rcd ${c}" data-k="rc${k}">${h}</div>`;
  const V = {
    text: (r, id, u) => { const D = r.langs[u.ln] || r.langs.en, ar = u.ln === 'ar'; return `<div class="rcd" ${ar ? 'dir="rtl" lang="ar"' : ''} data-k="rc${u.ln}"><h2>${D[0]}</h2>${D[1].map((x) => `<p>${x}</p>`).join('')}${D[2] ? `<span class="rbt">${D[2]}</span>` : ''}</div>`; },
    pics: (r, id, u) => `<div class="rpx pad">${r.P.map((p, i) => `<button class="${u.pick === i ? 'on' : ''} c-${['lilac', 'butter', 'mint', 'sky'][i]}" data-a="rspick:${id}:${i}" aria-pressed="${u.pick === i}" aria-label="Picture ${i + 1}"><img src="assets/${p}.webp" alt="">${u.pick === i ? ic('check') : ''}</button>`).join('')}</div>`,
    shots: (r) => SHOTS(r.P, r.N, r.v),
    table: (r) => card(tb(r.G, r.best)),
    mail: (r) => card(`<div class="rto"><span>To</span><b>${r.to}</b></div><div class="rto"><span>Subject</span><b>${r.sub}</b></div>${r.L.map((x) => `<p>${x}</p>`).join('')}${r.file ? `<div class="rfl">${ic('attach_file')}${r.file}</div>` : ''}`),
    post: (r, id, u) => `${card(`<div class="rpo">${lgo(r.net, 30)}<div class="lt"><b>The Five</b><small>LinkedIn</small></div></div><p>${r.L}</p><div class="rpi c-lilac"><img src="assets/${r.img}.webp" alt=""></div>`)}<div class="grp">${li({ lead: ic('schedule'), t: 'When', a: `rswhen:${id}`, end: `<span class="q">${u.when || 'Now'}</span>${ic('chevron_right')}` })}</div>`,
    web: (r, id, u) => { const s = u.side || 'see', D = r.langs[u.ln] || r.langs.en; return card(s === 'see' ? `<div class="ax-web" ${u.ln === 'ar' ? 'dir="rtl" lang="ar"' : ''}><i></i><b>${D[0]}</b><span class="fl">${D[1]}</span><span class="fl tl">${D[2]}</span><span class="fl go">${D[3]}</span></div>` : s === 'chg' ? [['add', 'New Send button', 'Black, easier to see'], ['edit', 'Shorter form', 'Two boxes, it was five'], ['delete', 'Old phone number', 'Taken off']].map((x) => `<div class="rrw">${ic(x[0])}<div class="lt"><b>${x[1]}</b><small>${x[2]}</small></div></div>`).join('') : ['Sends the message', 'Shows a mistake in the email', 'Works on a small phone', 'Can be read aloud'].map((x) => `<div class="rrw ok">${ic('check_circle')}<div class="lt"><b>${x}</b></div></div>`).join(''), s + u.ln); },
    plan: (r) => card(r.D.map((d, i) => `<div class="rrw"><time>${i && r.D[i - 1][0] === d[0] ? '' : d[0]}</time><div class="lt"><b>${d[1]}</b><small>${P[d[2]]?.f || ''}</small></div>${face(d[2], 30, { dot: false })}</div>`).join('')),
    file: (r) => card(`<div class="rpg"><h2>${r.L[0]}</h2>${r.L.slice(1).map((x) => `<p>${x}</p>`).join('')}<small>1 of ${r.pages}</small></div>`) + `<div class="grp">${li({ lead: ic('description'), t: r.n, s: `${r.pages} pages`, a: 'rsopen', end: ic('chevron_right') })}</div>`,
    sound: (r, id, u) => card(`<div class="rsn"><button class="ib d" data-a="rsplay:${id}" aria-label="${u.play ? 'Pause' : 'Play'}">${ic(u.play ? 'pause' : 'play_arrow')}</button><span class="rwv ${u.play ? 'go' : ''}">${[8, 14, 22, 12, 26, 18, 10, 24, 30, 16, 12, 22, 28, 14, 20, 10, 24, 16, 8, 18, 26, 12, 16, 8].map((h, i) => `<i style="height:${h}px;--i:${i}"></i>`).join('')}</span><small>${r.len}</small></div><p>${r.L}</p>`),
    other: (r) => (r.n ? `<div class="grp">${li({ lead: ic('draft'), t: r.n, s: r.size, a: 'rsopen', end: ic('download') })}</div>` : '') + card(`<h3>What is in it</h3>${r.L.map((x) => `<p>${x}</p>`).join('')}`)
  };
  // one switch at most. Sides win; the language is then a small button beside it. Four languages or more become one button with a list
  const top = (r, id, u) => { const L = Object.keys(r.langs || {}), lb = (c = '') => `<button class="rlg ${c}" data-a="rslang:${id}" aria-label="Language">${LANG[u.ln] || LANG.en}${ic('expand_more')}</button>`; return r.sides ? `<div class="pad rtp">${seg(r.sides, u.side || r.sides[0][0], `rsside:${id}`)}${L.length > 1 ? lb() : ''}</div>` : L.length > 3 ? `<div class="pad rtp">${lb()}</div>` : L.length > 1 ? `<div class="pad rtp">${seg(L.map((x) => [x, LANG[x]]), u.ln, `rsln:${id}`)}</div>` : ''; };
  const rdy = R.result.ready;
  R.result = ({ id }) => { const j = job(id); if (!j) return bar(''); const r = rs(id), u = U(id), ok = j.st === 'done', w = act(id);
    return `${bar(esc(j.t), { acts: ib('receipt_long', `open:run:${id}`, 'How it was done') + ib('share', `shareres:${id}`, 'Share') })}<div class="body rs"><div class="pad row rsh">${face(j.ag, 40)}<div class="lt"><h1>${esc(j.t)}</h1><small>${AG[j.ag].n} made this for ${own(j) ? 'you' : P[j.mk]?.f || 'the team'}, version ${j.v || 1}</small></div>${ok ? `<span class="pill c-mint">${ic('check')}${RWORD(j)}</span>` : ''}</div>${top(r, id, u)}${V[r.kind](r, id, u)}
    ${j.back ? li({ lead: face(S.me, 40, { dot: false }), t: `“${esc(j.back)}”`, s: 'Your note, now fixed' }) : ''}</div>${!own(j) ? '' : ok ? (['send', 'post', 'live'].includes(r.act) ? '' : `<div class="foot2">${btn('Send back', `sendback:${id}`, 'tonal big')}</div>`) : `<div class="foot2">${btn('Send back', `sendback:${id}`, 'tonal big')}${btn(r.act === 'post' && u.when ? 'Plan the post' : w[0], `approve:${id}`, 'cta big')}</div>`}`; };
  if (rdy) R.result.ready = rdy;
  on.rsside = (id, k) => { U(id).side = k; sync(); }; on.rsln = (id, k) => { U(id).ln = k; closeOver(); sync(); }; on.rspick = (id, i) => { U(id).pick = +i; sync(); }; on.rsopen = () => snack('Opens the file');
  on.rslang = (id, ev, el) => menu(el, Object.keys(rs(id).langs).map((k) => [U(id).ln === k ? 'check' : 'translate', `rsln:${id}:${k}`, LANG[k]]));
  on.rsplay = (id) => { const u = U(id); u.play = u.play ? 0 : 1; sync(); };
  on.rswhen = (id) => sheet(() => `<div class="sh"><h2>When</h2></div><div class="grp">${['Now', 'Today at 3:00 PM', 'Monday at 9:00 AM'].map((x) => li({ t: x, a: `rswg:${id}:${x.replace(/:/g, '.')}`, end: (U(id).when || 'Now') === x.replace('Today', 'today').replace(/^Now$/, 'Now') ? ic('check') : '' })).join('')}</div>`);
  on.rswg = (id, x) => { x = x.replace(/(\d)\.(\d)/, '$1:$2'); U(id).when = x === 'Now' ? '' : x.replace('Today', 'today'); closeOver(); sync(); };
  // what changes something real asks once
  const ap0 = on.approve; on.approve = (id, y) => { const j = job(id); if (j && rs(id).act === 'live' && y !== 'yes') { dialog(() => `<h2>Put it live?</h2><p>Everyone who opens the website sees it.</p><div class="row dact">${btn('Not yet', 'back', 'text')}${btn('Put it live', `rslive:${id}`, 'cta')}</div>`); return; } if (['send', 'post', 'live'].includes(rs(id).act) && noNet()) return; ap0(id); };
  on.rslive = (id) => { closeOver(); setTimeout(() => on.approve(id, 'yes'), 260); };
  NST('10.54', 'Check an agent’s work', 'text:Text, two languages|one:Text, one language|many:Text, five languages|pics:Pictures|table:Table|mail:Email|post:Social post|when:Post, pick a time|web:Website|chg:Website, changes|tst:Website, tests|live:Put it live?|plan:Plan|file:File|sound:Sound|other:Something new|back:Send back|done:Approved|sent:Sent', (s) => {
    ui = {}; const k = { when: 'post', chg: 'web', tst: 'web', live: 'web', back: 'text', done: 'text', sent: 'mail' }[s] || s, r = RES[k] || { ag: 'nova', t: 'Home page text' }, id = 'rz' + k;
    S.jobs.push({ id, res: k === 'text' ? 'q1' : k, ag: r.ag, t: r.t, st: ['done', 'sent'].includes(s) ? 'done' : 'ready', v: 1, p: 1, pj: 'web', mk: S.me }); push('result', { id });
    if (s === 'chg' || s === 'tst') U(id).side = s; if (s === 'when') on.rswhen(id); if (s === 'live') on.approve(id); if (s === 'back') on.sendback(id);
  });
}
