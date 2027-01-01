// A big goal for Dina: she thinks it through (you can read it), asks one question, shows a plan, hands the parts out, and the team answers her in this chat.
// Real tasks: the Agents tab, the crew chat and the review page show the same work.
window.TEAM = (() => {
  const D = DX, others = () => Object.keys(AG).filter((x) => x !== 'dina' && !S.ax.a[x]?.off), who_ = (id) => (AG[id] && !S.ax.a[id]?.off ? id : others()[0] || 'dina'), wd = (n) => ['No', 'One', 'Two', 'Three', 'Four', 'Five'][n] || n, low = (t) => (/^[A-Z]{2}|^I /.test(t) ? t : (t[0] || '').toLowerCase() + t.slice(1)), cap = (t) => t[0].toUpperCase() + t.slice(1);
  const find = (id) => S.dina.find((q) => q.id === id) || Object.values(S.dw.C || {}).flat().flatMap((c) => c.ms).find((q) => q.id === id), last = () => S.dina[S.dina.length - 1];
  const res = (k, o) => { RESX[k] = o; return k; }, tx = (h, L, b) => ({ kind: 'text', langs: { en: [h, L, ...(b ? [b] : [])] } }), tab = (...G) => ({ kind: 'table', G });

  // ---------- the goals. P = parts: agent, title, minutes, what comes back, Dina's request, its answer, word on the way, word at the end ----------
  const GOALS = {
    dubai: {
      m: /dubai|new office|open (our|the|a|an).*office/, n: 'Dubai office opening', steps: ['Reading the Dubai project', 'Reading the calendar'],
      th: ['They want the Dubai office open by January 15.', 'The project says 0 of 12 desks are ready, and the fit-out is late. That is the real risk, so it goes first.', 'Guests need time to plan, so the invitation should be written this week.', 'I do not know how big the day should be. That changes the invitation, so I ask.'],
      x: 'We can move this forward today. One thing first: how big should the opening be?', qs: ['A big opening', 'A quiet start'],
      plan: (a) => (/quiet/i.test(a) ? 'Then we keep it small, just the team.' : 'Good, then guests come too.'),
      P: (a) => { const q = /quiet/i.test(a); return [
        ['atlas', 'What is still open', 4, res('t_dub1', tab(['Still open', 'Who', 'By'], ['12 desks', 'Omar', 'Jan 8'], ['Internet', 'Omar', 'Jan 6'], ['Entry cards', 'Nour', 'Jan 12'], ['Sign at the door', 'Lina', 'Jan 13'])), 'Atlas, what is still open for the office? Desks first.', 'On it. I read the project and the emails.', 'Four things are open. The desks are the late one.', 'Done. One table, with names and dates.'],
        ['nova', q ? 'Note for the team' : 'Invitation for the guests', 5, res('t_dub2', q ? tx('We open in Dubai', ['On January 15 our Dubai office opens its doors.', 'We start small. Breakfast at 9:00, then a normal day.', 'If you travel, tell Nour before January 5.']) : { kind: 'mail', act: 'send', to: 'Guests in Dubai', sub: 'Come and see our new office', L: ['Hello,', 'On January 15 we open our office in Dubai.', 'Come by at 5:00, meet the team and have a coffee with us.', 'Tell us if you can come.'], file: 'Invitation.pdf' }), q ? 'Nova, write a short note for the team.' : 'Nova, write the invitation. Warm, five lines.', 'On it. What time do we start?', q ? 'First version is ready.' : 'First version is ready. I put 5:00 as the time.', 'Changed. Please look again.'],
        ['sage', 'First day, hour by hour', 6, res('t_dub3', { kind: 'plan', D: [['9:00', 'Doors open, entry cards', 'nour'], ['10:00', 'Everyone finds a desk', 'omar'], ['1:00', 'Lunch together', 'maya'], ['5:00', q ? 'Coffee for the team' : 'Guests arrive', 'karim']] }), 'Sage, plan the first day, hour by hour.', 'On it. I start when Atlas knows the desks.', 'The morning is planned.', 'Done. Nine to five, with one name for each part.'],
        ['forge', 'Dubai on our website', 4, res('t_dub4', { ...tx('Our Dubai office', ['From January 15 you find us in Dubai too.', 'Business Bay, open from 9:00 to 6:00.'], 'Get directions'), act: 'live' }), 'Forge, make a page for the office. Only a copy, not live.', 'On it. I work on a copy first.', 'The page is there, the map is next.', 'Done. It works on a small phone too.']]; },
      cross: ['sage', 'atlas', 'Atlas, how many desks are ready on day one?', 'All 12, if the order goes out by December 23.'], back: [1, 'The address is missing. Add it, please.', 'You are right. Adding it now.'],
      end: 'Everything is ready and checked. One thing to watch: the 12 desks. Omar has to order them by December 23.'
    },
    launch: {
      m: /\blaunch|campaign|release/, n: 'The launch', steps: ['Reading the launch project', 'Reading your last 12 posts'],
      th: ['They want to be ready for the launch.', 'The app is almost done. What is missing is the way people hear about it.', 'Our posts on Tuesday mornings are read the most, so the date matters more than a long text.', 'The tone is not clear. The last post was bold, the one before was friendly. I ask.'],
      x: 'I can get this ready today. One question first: how should we sound?', qs: ['Friendly', 'Bold'], plan: (a) => `${cap(low(a).replace(/[.!]$/, ''))} it is.`,
      P: () => [
        ['atlas', 'Best time to post', 3, 'best', 'Atlas, when do most people read us?', 'On it. I look at the last 12 posts.', 'Tuesdays look best so far.', 'Done. Tuesday, 10:00.'],
        ['nova', 'Launch post', 5, 'post', 'Nova, write the launch post. One picture, two lines.', 'On it. Short and clear.', 'The first version is ready.', 'Shorter now. Please look again.'],
        ['sage', 'Answers for new questions', 5, res('t_lau3', tab(['People will ask', 'We say'], ['What does it cost?', 'Free to start'], ['Does it work on my phone?', 'Yes, iPhone and Android'], ['Can I move my files?', 'Yes, in one step'])), 'Sage, what will people ask us that day?', 'On it. I read the last 40 questions.', 'Three questions come again and again.', 'Done. Three questions, three short answers.'],
        ['forge', 'Launch text for the home page', 4, res('t_lau4', { ...tx('Our new app is here', ['Chat, tasks, meetings and your office, in one place.', 'Start free. No card needed.'], 'Get the app'), act: 'live' }), 'Forge, prepare the home page. Only a copy, not live.', 'On it. I work on a copy first.', 'The top of the page is done.', 'Done. It goes live when somebody says yes.']],
      cross: ['nova', 'atlas', 'Atlas, how long are the posts people finish?', 'Under 30 words. Longer ones lose half of them.'], back: [1, 'Too long. Two lines are enough.', 'Fair. I cut it.'],
      end: 'Everything is ready and checked. Tuesday at 10:00 is the best time to post.'
    },
    hire: {
      m: /\bhir(e|ing)|recruit|find (a|an|two|three) (designer|engineer|developer|seller|person|people)/, n: 'A new designer', steps: ['Reading the open jobs', 'Looking at the team'],
      th: ['They need a new person, and soon.', 'Lina has the most open tasks in the team, so a designer helps the most.', 'A good job text and a fair salary come first. The interviews need free hours in the calendar.', 'From home or from the office changes who can apply. I ask.'],
      x: 'I can prepare all of it today. One question first: where does the person work?', qs: ['From home', 'In the office', 'Both are fine'], plan: (a) => `${cap(low(a).replace(/[.!]$/, ''))}, then.`,
      P: () => [
        ['nova', 'Job ad for a designer', 4, 'one', 'Nova, write the job ad. Clear, no big words.', 'On it. Short and warm.', 'The first version is ready.', 'Added. Please look again.'],
        ['atlas', 'What designers earn', 5, res('t_hir2', tab(['Level', 'Cairo', 'Dubai'], ['Junior', '$900', '$2,400'], ['Middle', '$1,500', '$3,800'], ['Senior', '$2,300', '$5,500'])), 'Atlas, what do designers earn in Cairo and Dubai?', 'On it. One table, with sources.', 'Cairo is done, Dubai is next.', 'Done. Two cities, three levels.'],
        ['sage', 'First week for the new person', 4, 'plan', 'Sage, plan a good first week.', 'On it. I ask Lina what helped before.', 'Monday to Wednesday is planned.', 'Done. One small thing a day.']],
      cross: ['nova', 'atlas', 'Atlas, which salary can I write in the ad?', 'Middle level in Cairo, $1,500.'], back: [0, 'Add the salary, people ask for it first.', 'Good point. Adding it.'],
      end: 'Everything is ready and checked. I can put three interview hours in your calendar next.'
    },
    upset: {
      m: /(unhappy|upset|angry|complain|losing|happier).*(customer|client|people)?|(customer|client)s?.*(unhappy|upset|angry|happier|leave|leaving)/, n: 'Happier customers', steps: ['Reading the last 40 questions', 'Reading the reviews'],
      th: ['They worry about unhappy customers.', 'Most bad messages came after the update on Monday. So it is one cause, not many.', 'We should say sorry to the people first, then repair the page they get lost on.', 'A gift can help, but it costs money. That is not my decision, so I ask.'],
      x: 'Most of them have the same problem, so we can fix it. One question first: do we offer them a free month?', qs: ['Yes, one month', 'No, only an answer'], plan: (a) => (/^y/i.test(a) ? 'Good, one free month.' : 'Then a good answer has to be enough.'),
      P: (a) => [
        ['sage', 'Why people were upset', 4, res('t_ups1', tab(['Reason', 'People'], ['Could not find the export', '14'], ['Slow answer from us', '6'], ['Price was not clear', '3'])), 'Sage, why were people upset last week?', 'On it. I read all 23 messages.', '14 of 23 could not find the export.', 'Done. Three reasons, one is big.'],
        ['nova', 'Answer to the 23 people', 4, res('t_ups2', { kind: 'mail', act: 'send', to: '23 customers', sub: 'You were right', L: ['Hello,', 'You could not find the export after our update. That was our mistake.', 'It is back on the first page.', ...(/^y/i.test(a) ? ['The next month is free for you.'] : []), 'Thank you for telling us.'], file: 'Where to find it.pdf' }), 'Nova, write one honest answer. No excuses.', 'On it. What went wrong, in one line?', 'The first version is ready.', 'Changed. Please look again.'],
        ['forge', 'Export back on the first page', 6, 'web', 'Forge, bring the export back to the first page. Only a copy.', 'On it. I work on a copy first.', 'The button is back.', 'Done. All tests are green.']],
      cross: ['nova', 'sage', 'Sage, what was the main reason?', 'The export. It moved, and nobody was told.'], back: [1, 'Say sorry in the first line, please.', 'Yes. That is better.'],
      end: 'Everything is ready and checked. Put the page live first, then send the answer.'
    }
  };
  // any other goal, in your own words
  const own_ = (q) => { const t = q.trim().replace(/[.!?]+$/, '').replace(/^(please |dina,? |can you |could you |we (want|need|have) to |i (want|need|would like) (to |you to )?|help (me|us) (to )?|our goal is (to )?)+/i, ''), n = cap(t), f = me().f; return {
    n, steps: ['Reading the project files', 'Looking at who is free'],
    th: [`The goal: ${low(t)}.`, 'It is too big for one agent. It splits well into facts, a plan and the words.', 'The facts come first, or the plan is only a guess.', 'I do not know how fast it has to be. That changes the plan, so I ask.'],
    x: 'I can start on this now. One question first: when do you need it?', qs: ['This week', 'This month', 'No rush'], plan: (a) => ({ 'this week': 'Then we keep it short.', 'this month': 'Good, that gives us time.' }[a.toLowerCase()] || 'Good, then we do it well.'),
    P: (a) => { const k = 'o' + uid++; return [
      ['atlas', 'The facts we need', 4, res(k + 'a', tab(['What we know', 'Where from'], ['What we did last time', 'Drive'], ['What it may cost', 'Finance'], ['Who has to say yes', 'Project page'])), `Atlas, we want to ${low(t)}. What do we know already?`, 'On it. I read our files first.', 'I found the notes from last time.', 'Done. One page, with sources.'],
      ['sage', 'A plan in four steps', 5, res(k + 's', { kind: 'plan', D: [['1', 'Agree on the goal', S.me], ['2', 'Get the facts and the cost', 'omar'], ['3', 'Try it with a few people', 'maya'], ['4', 'Do it, and look back', S.me]].map((x) => (P[x[2]] ? x : [x[0], x[1], S.me])) }), 'Sage, make a plan from it. Few steps, one name each.', 'On it. I wait for the facts from Atlas.', 'Two steps are clear.', 'Shorter now. Please look again.'],
      ['nova', 'A note for the team', 4, res(k + 'n', tx(n, ['Here is what we want to do, and why.', `${f} leads it. The first step starts ${/week/i.test(a) ? 'tomorrow' : 'next week'}.`, 'Ideas are welcome, also the small ones.'])), 'Nova, write a short note so everybody knows.', 'On it. Short and warm.', 'I have the first lines.', 'Done. Three lines.']]; },
    cross: ['sage', 'atlas', 'Atlas, what slowed us down last time?', 'Nobody knew who says yes. I put it on the page.'], back: [1, 'Seven steps are too many. Four are enough.', 'Right. I make it shorter.'],
    end: 'Everything is ready and checked. Read the facts first, the plan builds on them.' }; };
  const G_ = (q) => GOALS[q.G?.[0]] || own_(q.G?.[1] || '');
  const BIG = /^(please |dina,? |can you |could you )?(we (want|need|have) to |i (want|need|would like) (to |you to )|help (me|us) |our goal |open |launch |hire |grow |win |improve |organi[sz]e |prepare |get (us|the|more|our|ready) |reach |double |sell |start (a|an|our|the) |build |plan (a|an|the|our) |bring |make (our|us|the|more) |turn |save |cut |fix our )/i, SMALL = /\b(room|note|message|agenda|draft|task|calendar|day|today|week|report|page|summar|email|post|compare|free now|time off)\b/i;

  const name_ = (l) => l.replace(/^They (want|need)\b/, `${me().f} $1s`).replace(/^They worry/, `${me().f} worries`);

  // ---------- understanding ----------
  const live_ = () => S.dina.find((q) => q.a?.k === 'team' && !q.a.ok && !q.a.off);
  const goal = (q, a) => {
    const s = q.toLowerCase(), t = live_();
    if (a?.k === 'plan') { if (/small|fewer|less|shorter/.test(s) && a.P.length > 2) { a.P.pop(); return { x: `${wd(a.P.length)} parts now.`, mvp: 1 }; } if (/^(start|go|yes|ok|do it)\b/.test(s)) return { go: S.dina.find((x) => x.a === a) }; }
    if (t && !/\?$|^(what|who|how|when|find|book)\b/.test(s) && /short|long|warm|bold|friend|add|also|change|arabic|english|don.t|without|include|make it|instead/.test(s)) { const j = t.a.J.map(job).find((x) => x && x.st === 'work' && new RegExp(AG[x.ag].n, 'i').test(q)) || t.a.J.map(job).find((x) => x?.ag === who_('nova') && x.st === 'work') || t.a.J.map(job).find((x) => x?.st === 'work'); if (j) { const w = q.replace(new RegExp(`@?${AG[j.ag].n},?\\s*`, 'i'), '').replace(/[.!]$/, ''); return { tk: [['dina', j.ag, `${AG[j.ag].n}, ${me().f} says: ${low(w)}.`], [j.ag, 'dina', 'Got it. I change it now.']], x: `${AG[j.ag].n} knows. It is in the next version.` }; } }
    if (newCo() && others().length < 1) return null; const k = Object.keys(GOALS).find((x) => GOALS[x].m.test(s) && !newCo()), big = BIG.test(q) && q.trim().split(/\s+/).length > 3 && !SMALL.test(q);
    if (!(k && !/\?$/.test(s) && !/\b(post|email|message|note|room)\b/.test(s)) && !big) return null; const g = k ? GOALS[k] : own_(q); return { steps: g.steps, th: g.th.map(name_), x: g.x, qs: g.qs, G: [k || '', q] };
  };
  // Dina asked something: the next words are the answer
  const reply = (text) => { const q = S.dina.slice(0, -1).reverse().find((x) => x.by === 'dina'); if (!q?.qs || q.qa || /\?$/.test(text)) return false; answerQ(q, text); return true; };
  const answerQ = (q, text) => {
    q.qa = text; const g = G_(q), L = g.P(text).map((p) => ({ ag: who_(p[0]), t: p[1], min: p[2], res: p[3], L: p.slice(4), o: p[0] }));
    D.run_({ x: `${g.plan(text)} ${wd(L.length)} parts, and nothing goes out before you say yes.`, a: { k: 'plan', n_: g.n, P: L, an: text, G: q.G } }, '');
  };
  on.dqa = (id, i) => { const q = find(id); if (!q || q.qa || noNet()) return; S.dina.push(M(S.me, clock(), q.qs[+i])); D.keep(); answerQ(q, q.qs[+i]); };

  // ---------- drawing ----------
  const think = (q) => { const n = q.st === 'think' ? q.tw || 0 : 1e4; let c = 0; return `<div class="thk ${q.st === 'think' ? 'on' : ''}">${q.th.map((l, i) => { const W = l.split(' '), a = c; c += W.length; if (a >= n) return ''; return `<p data-k="h${i}">${q.st === 'think' ? W.slice(0, n - a).map((w) => `<i class="w">${esc(w)} </i>`).join('') : esc(l)}</p>`; }).join('')}</div>`; };
  const stream = (q, th, slow, f) => { q.th = th; q.tw = 0; q.st = 'think'; const N = th.join(' ').split(' ').length, E_ = th.reduce((a, l) => [...a, (a[a.length - 1] || 0) + l.split(' ').length], []); q.ts = Math.round((N * .05 + th.length * .4) * slow) + 1; const go = () => { q.tw++; D.paintD(); if (q.tw % 6 === 0) D.glide(); if (q.tw < N) D.wait(q, (E_.includes(q.tw) ? 420 : 48) * slow, go); else D.wait(q, 500, () => { q.o = 0; f(); }); }; D.paintD(); D.glide(); D.wait(q, 300, go); };
  const chips = (q) => (q.qa ? '' : `<div class="row wrap dch" data-k="qs">${q.qs.map((x, i) => chip(x, `dqa:${q.id}:${i}`)).join('')}</div>`);
  const NUM = (a) => a.P.filter((p) => !p.off);
  D.A.plan = (a, q) => { const L = NUM(a); return { i: 'checklist', c: 'butter', t: a.n_, s: `${L.length} ${L.length > 1 ? 'parts' : 'part'}, about ${L.length ? Math.max(...L.map((p) => p.min)) + 3 : 0} min, ${L.length * 4} credits`, b: a.P.slice(0, q.st === 'make' ? a.n || 0 : 99).map((p, i) => `<div class="drw in ${p.off ? 'off' : ''}" data-k="p${i}">${a.ok ? face(p.ag, 38, { dot: false }) : `<button class="tmw" data-a="tmag:${q.id}:${i}" aria-label="${AG[p.ag].n}, change">${face(p.ag, 38, { dot: false })}<em>${ic('expand_more')}</em></button>`}<span class="lt"><b>${esc(p.t)}</b><small>${AG[p.ag].n}, about ${p.min} min</small></span>${a.ok ? '' : `<button class="ck ${p.off ? '' : 'on'}" data-a="tmoff:${q.id}:${i}" aria-label="Keep"></button>`}</div>`).join(''), f: a.ok ? '' : btn('Start', `dact:${q.id}`, 'cta', 'play_arrow') }; };
  D.NEXT.plan = ['Make it smaller']; D.NEXT.team = null;
  const ST = { ask: 'Asked', work: 'Working on it', back: 'Changing it', done: 'Approved' };
  D.A.team = (a) => { const J = a.J.map((id) => [id, job(id)]).filter((x) => x[1]), dn = J.filter((x) => ['ready', 'done'].includes(x[1].st)).length; return { i: 'groups', c: 'lilac', ok: a.ok, t: a.n_, s: a.off ? 'Stopped' : a.ok ? 'All parts are ready' : dn ? `${dn} of ${J.length} ready` : `${AN_(J.map((x) => x[1].ag))} ${J.length > 1 ? 'are' : 'is'} on it`, b: J.map(([id, j]) => `<button class="drw in tmrw" data-k="${id}" data-a="axjob:${id}">${pring(['ready', 'done'].includes(j.st) ? 1 : j.p, 46, face(j.ag, 36, { dot: false }))}<span class="lt"><b>${esc(j.t)}</b><small data-k="s${a.S[id]}${j.st}">${j.st === 'done' ? ST.done : j.st === 'pause' ? 'Paused' : j.st === 'ready' ? `Ready, checked by ${AG[a.C?.[id]]?.n || 'Dina'}` : a.S[id] === 'check' ? `${AG[a.C?.[id]]?.n || 'Dina'} checks it` : ST[a.S[id]] || ST.work}</small></span>${j.st === 'ready' || j.st === 'done' ? `<span class="tmk in">${ic('check')}</span>` : ic('chevron_right')}</button>`).join(''), h: a.ok || !J.length ? '' : a.off ? btn('Go on', `tmon:${a.id}`, 'cta sm') : btn('Stop', `tmstop:${a.id}`, 'tonal sm') }; };
  const AN_ = (L) => D.AN(L);
  // what the team writes. The last lines are open, the rest is one tap away
  const lines = (q) => { const a = q.a, L = a.L, all = a.op, sh = all ? L : a.ok || a.off ? [] : L.slice(-3); return `<div class="tml">${L.length > 3 || (a.ok && L.length) ? `<button class="dst2b" data-a="tmall:${q.id}" aria-expanded="${!!all}">${faces([...new Set(L.map((l) => l[0]))], 24, 5)}${L.length} messages${ic(all ? 'expand_less' : 'expand_more')}</button>` : ''}${sh.map((l) => `<div class="dtk in ${l[0] === 'dina' ? 'me' : ''}" data-k="${l[3]}">${face(l[0], 28, { dot: false })}<div><small>${AG[l[0]]?.n || ''}${l[1] && l[1] !== 'dina' && AG[l[1]] ? ` <span>to ${AG[l[1]].n}</span>` : ''}</small><p class="c-${AG[l[0]]?.c}">${esc(l[2])}</p></div></div>`).join('')}${a.ty ? `<div class="dtk in ${a.ty === 'dina' ? 'me' : ''}" data-k="ty${L.length}">${face(a.ty, 28, { dot: false })}<div><small>${AG[a.ty].n}</small><p class="c-${AG[a.ty].c}"><span class="ddt"><i></i><i></i><i></i></span></p></div></div>` : ''}</div>`; };
  on.tmall = (id) => { const a = find(id).a; a.op = a.op ? 0 : 1; sync(); };
  on.tmoff = (id, i) => { const p = find(id).a.P[i]; if (!p.off && NUM(find(id).a).length < 2) { snack('Keep at least one part'); return; } p.off = p.off ? 0 : 1; sync(); };
  on.tmag = (id, i) => find(id)?.a && sheet(() => { const p = find(id).a.P[i]; return `<div class="sh"><h2>Who does it?</h2></div>${Object.keys(AG).map((x) => li({ k: x, c: x === p.ag ? 'sel' : '', lead: face(x, 44, { dot: false }), t: AG[x].n, s: S.ax.a[x]?.off ? 'Paused' : AG[x].r, a: S.ax.a[x]?.off ? '' : `tmset:${id}:${i}:${x}`, end: x === p.ag ? ic('check') : '' })).join('')}`; });
  on.tmset = (id, i, x) => { find(id).a.P[i].ag = x; closeOver(); sync(); };

  // ---------- the work itself ----------
  let gen = 0; const byA = (id) => [...S.dina, ...Object.values(S.dw.C || {}).flat().flatMap((c) => c.ms)].find((q) => q.a?.id === id);
  const checks = (a, L) => { const W_ = [...L.map((x) => x.ag), ...Object.keys(AG).filter((x) => x !== 'dina' && !S.ax.a[x]?.off)]; L.forEach((x, i) => { const from = W_.slice(i + 1).concat(W_.slice(0, i)); a.C[a.J[i]] = from.find((y) => y !== x.ag && y !== 'dina') || 'dina'; }); TJ.ext(a.id, a.n_, L, a.J); };
  const start = (q) => {
    const p = q.a, L = NUM(p), z = D.asleep(L.map((x) => x.ag)) || D.poor(L.length); if (noNet()) return; if (z) { if (z.acts?.length) { p.ok = 0; D.run_(z, ''); } else snack(z.x); return; }
    p.ok = 1; S.dq = null; const g = G_({ G: p.G }), a = { k: 'team', id: 't' + uid++, n_: p.n_, J: [], S: {}, C: {}, L: [], i: 0, end: g.end };
    L.forEach((x) => { const j = newJob(x.t, x.ag); j.res = x.res; delete j.fast; j.p = .04; j.at = hm(mins() + x.min + 2); j.tm = a.id; if (p.G[0] === 'dubai') j.pj = 'dxb'; a.J.push(j.id); a.S[j.id] = 'ask'; });
    // somebody else checks each part: the next one in this goal, or another agent who works today
    checks(a, L);
    a.Q = script(L, a.J, g, a.C); D.run_({ x: `${L.length > 1 ? 'They are' : `${AG[L[0].ag].n} is`} on it. You can go on, I tell you when it is ready.`, a, fin: (m) => loop(m) }, ''); sync();
  };
  // the conversation, in order: [from, to, words, task, state, progress]
  const nm = (t, was, now) => t.replace(new RegExp(`^${AG[was]?.n || cap(was)}, `), `${AG[now].n}, `);
  const script = (L, J, g, C = {}) => { const B = g.back, bi = L.findIndex((x) => x.t === g.P('')[B[0]]?.[1] || x.o === g.P('')[B[0]]?.[0]), ag = (o) => L.find((x) => x.o === o), out = []; const sayA = (x, i, k, st, p) => out.push([x.ag, st === 'check' ? C[J[i]] || 'dina' : 'dina', x.L[k], J[i], st, p]);
    L.forEach((x, i) => { out.push(['dina', x.ag, nm(x.L[0], x.o, x.ag), J[i], 'ask', .08]); sayA(x, i, 1, 'work', .2); });
    const [f, t, qn, an] = g.cross, F = ag(f), T = ag(t); if (F && T && F.ag !== T.ag) { out.push([F.ag, T.ag, nm(qn, t, T.ag), J[L.indexOf(F)], 'work', .35], [T.ag, F.ag, an, J[L.indexOf(T)], 'work', .5]); }
    L.forEach((x, i) => { if (i === bi) return; sayA(x, i, 2, 'work', .68); });
    L.forEach((x, i) => { if (i === bi) return; sayA(x, i, 3, 'check', .94); out.push([null, null, null, J[i], 'ready', 1]); });
    if (bi >= 0) { const x = L[bi]; sayA(x, bi, 2, 'check', .8); const c = C[J[bi]] || 'dina'; out.push([c, x.ag, B[1], J[bi], 'back', .55], [x.ag, c, B[2], J[bi], 'back', .72]); sayA(x, bi, 3, 'check', .95); out.push([C[J[bi]] || 'dina', x.ag, 'Correct now. It is ready.', J[bi], 'ready', 1]); }
    return out; };
  const put = (a, s) => { const j = job(s[3]); if (s[0]) { a.L.push([s[0], s[1], s[2], 'm' + uid++]); D.crewLog(s[0], s[1], s[2]); TJ.note(a.id, s[0], s[1], s[2], s[4]); } a.S[s[3]] = s[4]; if (j && j.st === 'work') { if (s[4] === 'back' && s[0] !== j.ag) j.v = 2; j.p = s[5]; if (s[4] === 'ready') { j.st = 'ready'; j.p = 1; j.v = j.v || 1; } } a.ty = null; a.i++; };
  const loop = (q) => {
    const a = q.a, me_ = gen, slow = S.dmode === 'deep' ? 1.4 : 1, later = (ms, f) => setTimeout(() => { if (gen === me_ && !a.off && S.jobs) f(); }, still ? Math.min(ms, 80) : ms * slow), fol = () => { if (D.live(q)) D.glide(); };
    const next = () => { if (S.offline || S.gate) { later(900, next); return; } const s = a.Q[a.i]; if (!s) { finish(q); return; } const j = job(s[3]); if (!j) { a.i++; later(20, next); return; } if (j.st === 'pause') { later(800, next); return; } if (!s[0]) { put(a, s); D.sync_(); fol(); later(500, next); return; } a.ty = s[0]; D.sync_(); fol(); later(500 + s[2].length * 14, () => { put(a, s); D.sync_(); fol(); later(s[4] === 'ask' ? 260 : 620, next); }); };
    later(500, next);
  };
  const finish = (q) => { const a = q.a, J = a.J.map(job).filter(Boolean); a.ty = null; if (!J.length) { a.ok = 1; D.sync_(); return; } a.ok = 1; q.x = `${AN_(J.map((j) => j.ag))} ${J.length > 1 ? 'are' : 'is'} done.`; const x = J.length > 1 && J.length === a.J.length ? a.end : 'It is ready and checked.'; if (D.live(q) && !S.dina.some((m) => ['work', 'think', 'talk', 'say', 'make'].includes(m.st))) { D.run_({ x, acts: [['Go through them', 'axthru', 'cta']] }, ''); return; } const ms = Object.values(S.dw.C || {}).flat().find((c) => c.ms.includes(q))?.ms || S.dina; ms.push(M('dina', clock(), x, { st: 'ok', acts: [['Go through them', 'axthru', 'cta']] })); hud({ id: a.id, app: 'Dina', who: 'dina', t: `${a.n_}: all parts are ready`, go: 'dina', b: [['Go through them', 'axthru']], ag: 1 }); D.sync_(); };
  on.tmstop = (id) => { const q = byA(id), a = q.a; a.off = 1; a.ty = null; a.J.map(job).forEach((j) => { if (j?.st === 'work') j.st = 'pause'; }); sync(); };
  on.tmon = (id) => { if (noNet()) return; const q = byA(id), a = q.a; a.off = 0; a.J.map(job).forEach((j) => { if (j?.st === 'pause') j.st = 'work'; }); sync(); loop(q); };
  const sw1 = WEB.show; WEB.show = function (...x) { gen++; return sw1.apply(this, x); };

  // ---------- for the list of screens ----------
  const go = (s) => {
    S.dw.C = null; S.dina = []; S.vc = null; S.dq = null; const T = { launch: 'Get us ready for the launch', hire: 'We need to hire a designer', upset: 'Our customers are unhappy, help us', any: 'We want to win more clinics in Dubai Marina'.replace(' in Dubai Marina', ' this winter') }[s] || 'Open our Dubai office by January 15', p = goal(T), g = p.G[0] ? GOALS[p.G[0]] : own_(T);
    push('dina'); D.A && S.dina.push(M(S.me, clock(), T)); const q = M('dina', clock(), p.x, { st: 'ok', did: p.steps, th: p.th, ts: 6, qs: p.qs, G: p.G }); S.dina.push(q); D.keep();
    if (s === 'think') { Object.assign(q, { st: 'think', tw: 38, x: '' }); delete q.qs; return; } if (['ask', 'launch', 'hire', 'upset', 'any'].includes(s)) return; if (s === 'read') { q.o = 1; return; }
    q.qa = q.qs[0]; S.dina.push(M(S.me, clock(), q.qa)); const L = g.P(q.qa).map((x) => ({ ag: who_(x[0]), t: x[1], min: x[2], res: x[3], L: x.slice(4), o: x[0] })), pl = { k: 'plan', n_: g.n, P: L, an: q.qa, G: q.G }, m = M('dina', clock(), `${g.plan(q.qa)} ${wd(L.length)} parts, and nothing goes out before you say yes.`, { st: 'ok', a: pl }); S.dina.push(m); D.keep(); const dn_ = () => setTimeout(() => { const b = $('.p-dina .body'); if (b) b.scrollTop = 1e6; }, 90);
    if (s === 'plan' || s === 'who') { S.dq = D.NEXT.plan; dn_(); if (s === 'who') setTimeout(() => on.tmag(m.id, 1), 300); return; } if (s === 'poor') { S.credits = 6; dn_(); setTimeout(() => start(m), 300); return; }
    pl.ok = 1; const a = { k: 'team', id: 't' + uid++, n_: g.n, J: [], S: {}, C: {}, L: [], i: 0, end: g.end }; L.forEach((x) => { const j = newJob(x.t, x.ag); j.res = x.res; delete j.fast; j.p = .04; j.at = hm(mins() + x.min + 2); a.J.push(j.id); a.S[j.id] = 'ask'; }); checks(a, L); a.Q = script(L, a.J, g, a.C); const t = M('dina', clock(), 'They are on it. You can go on, I tell you when it is ready.', { st: 'ok', a }); S.dina.push(t);
    const N = { go: 5, talk: 10, back: a.Q.length - 3, stop: 12 }[s] ?? a.Q.length; while (a.i < N) put(a, a.Q[a.i]); if (['go', 'talk'].includes(s)) a.ty = a.Q[a.i][0]; if (s === 'stop') on.tmstop(a.id); if (['done', 'msgs', 'left'].includes(s)) { a.ok = 1; t.x = `${AN_(L.map((x) => x.ag))} are done.`; S.dina.push(M('dina', clock(), a.end, { st: 'ok', acts: [['Go through them', 'axthru', 'cta']] })); } if (s === 'msgs') a.op = 1; if (s === 'left') { S.dina.pop(); S.dw.cur[S.me] = null; popAll(true); goTab('now'); hud({ id: a.id, app: 'Dina', who: 'dina', t: `${a.n_}: all parts are ready`, go: 'dina', b: [['Go through them', 'axthru']], ag: 1 }, 1); } D.keep(); dn_();
  };
  NST('10.62', 'A big goal for Dina', 'think:Dina thinks|read:Her thoughts, open|ask:One question|plan:The plan|who:Change the agent|go:Handing it out|talk:The team talks|back:One comes back|stop:Stopped|done:All ready|msgs:All messages|left:You were away|poor:Not enough credits|launch:The launch|hire:A new person|upset:Unhappy customers|any:In your own words', (s) => go(s));
  return { goal, reply, start, think, stream, chips, lines, live: live_ };
})();
