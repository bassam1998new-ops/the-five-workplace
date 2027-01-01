// One person's own day. Company things stay shared; tasks for agents, hours, reviews, pins and notifications belong to the person who is signed in.
{
  const { E, G } = window.TLE, on_ = (id, x) => ({ id, mk: 'yousef', ...x });
  DOC.q1 = { en: ['One place for your whole team', ['Chat, tasks, meetings and your office, together in one app.', 'Start free and invite your team in a minute.'], 'Try it free'], ar: ['مكان واحد لكل فريقك', ['المحادثات والمهام والاجتماعات ومكتبك في تطبيق واحد.', 'ابدأ مجانًا وادعُ فريقك في دقيقة.'], 'جرّبه مجانًا'] };

  const first = {
    yousef: () => ({
      // his own two jobs: the text he checks now, and the photos
      tj: [
        on_('yh', { s: 'Home page', pid: 'web', by: 'yousef', due: 'Today, 2:00 PM', why: 'The old text is two years old.', end: 'The new home page text is on the page.', vars: { n: { l: 'Longest text, words', v: 30 } }, log: [], N: [[{ id: 'a', ag: 'nova', t: 'Write the text', k: 'text', dn: 1, at: '11:01', u: ['n'], src: 'your note', dr: ['One place for your whole team', 'Chat, tasks, meetings and your office, together in one app.', 'Start free and invite your team in a minute.'], f: 'The text is under {n} words.' }], [{ id: 'b', ag: 'you', mk: 'yousef', k: 'check', t: 'Check the text', of: 'a', jid: 'q1', j: 'q1', ask: 'The text is under {n} words. Can we use it?', y: 'You asked for it.' }], [{ id: 'c', ag: 'forge', t: 'Put it on the page', k: 'code', src: 'Nova’s text', dr: ['The new text is on the test page.', 'It fits on a phone.'], f: 'The text is on the test page.' }], [{ id: 'd', ag: 'atlas', t: 'Try it on 3 screens', k: 'check', src: 'the page', dr: ['Phone, tablet and laptop: it fits.'], ck: { of: 'c' }, f: 'It fits on 3 screens.' }]] }),
        on_('yp', { s: 'About page photos', pid: 'web', by: 'yousef', due: 'Today, 3:00 PM', why: 'The old photos have people who left.', end: 'The new photos are on the page.', vars: { n: { l: 'Photos', v: 12 } }, log: [], N: [[{ id: 'a', ag: 'forge', t: 'Crop {n} photos', k: 'table', u: ['n'], src: 'the photo folder', jid: 'q3', j: 'q3', dr: ['{n} photos are square now.'], f: 'All {n} photos are square.' }, { id: 'b', ag: 'atlas', t: 'Find the style', k: 'search', src: 'our colours', jid: 'q2', j: 'q2', dr: ['Two styles fit our colours.'], f: 'The style is clear.' }], [{ id: 'c', ag: 'you', mk: 'yousef', k: 'check', t: 'Choose the best 6', of: 'a', ask: 'All {n} photos have the same style. Can we use the best 6?', y: 'Your team is in the photos.' }], [{ id: 'd', ag: 'forge', t: 'Put them on the page', k: 'code', src: 'your 6 photos', dr: ['6 photos are on the test page.'], f: 'The photos are on the page.' }]] })
      ],
      jobs: [
        on_('q1', { tj: 'yh', stp: 'b', dc: 'b', ag: 'nova', t: 'Home page text', st: 'ready', v: 2, p: 1, pj: 'web', by: '28 words' }),
        on_('q2', { tj: 'yp', stp: 'b', ag: 'atlas', t: 'Photo styles for the About page', st: 'ask', p: .7, pj: 'web', q: 'Two styles fit our colours. Which one do you want?', opt: ['Warm light', 'Plain white', 'Show me both'] }),
        on_('q3', { tj: 'yp', stp: 'a', ag: 'forge', t: 'Crop 12 team photos to square', st: 'work', p: .55, at: '11:40', pj: 'web' }),
        on_('q4', { ag: 'dina', t: 'Plan for the design review', st: 'done', p: 1, at: '9:20', pj: 'web' }), on_('q5', { ag: 'sage', t: 'Reply about the icon licence', st: 'done', p: 1, at: '8:50', pj: 'web' })
      ],
      sched: [
        on_('cy1', { t: 'Design news in five lines', ag: 'atlas', f: 'week', d: 1, s: 540, to: 'me', cr: 3, runs: 'oooooo' }), on_('cy2', { t: 'My plan for tomorrow', ag: 'dina', f: 'wd', s: 1170, to: 'me', cr: 2, runs: 'oooooo' }), on_('cy3', { t: 'Icons without a name', ag: 'forge', f: 'week', d: 1, s: 600, to: 'task', cr: 5, runs: 'ooxo' })
      ],
      lib: [
        on_('ly1', { n: 'Home page text.docx', k: 'doc', pj: 'web', ag: 'nova', d: 0, at: '11:01', v: 2, job: 'q1', L: ['One place for your whole team', 'Chat, tasks, meetings and your office, together in one app.', 'Start free and invite your team in a minute.', 'Try it free'], o: 'The all-in-one platform for modern teamwork.' }),
        on_('ly2', { n: 'Photo styles.xlsx', k: 'sheet', pj: 'web', ag: 'atlas', d: 0, at: '10:52', v: 1, job: 'q2', G: [['Style', 'Fits', 'Photos'], ['Warm light', 'Yes', '12'], ['Plain white', 'Yes', '12'], ['Dark room', 'No', '4']] }),
        on_('ly3', { n: 'Plan for the design review', k: 'doc', pj: 'web', ag: 'dina', d: 0, at: '9:20', v: 1, job: 'q4', L: ['Plan for the design review', 'Show the icons first, 5 minutes.', 'Then the About page photos, 10 minutes.', 'Ask Lina which size she wants in the lobby.'] })
      ],
      ev: [
        on_('ey1', { d: 20, s: 570, e: 660, t: 'Icons, quiet work', c: 'lilac', i: 'headphones' }), on_('ey2', { d: 20, s: 900, e: 930, t: 'Feedback with Sara', c: 'peach', room: 'focus', who: ['sara', 'yousef'], by: 'yousef' }), on_('ey3', { d: 23, s: 690, e: 720, t: '1:1 with Lina', c: 'lilac', room: 'focus', who: ['lina', 'yousef'], by: 'lina' }),
        on_('ey4', { d: 24, s: 780, e: 840, t: 'Team photo day', c: 'butter', room: 'lounge', who: ['maya', 'sara', 'yousef'], by: 'maya' }), on_('ey5', { d: 26, s: 840, e: 885, t: 'Design crit', c: 'mint', room: 'meet', who: ['lina', 'sara', 'yousef'], by: 'lina', rep: 1 })
      ],
      wf: [
        { id: 'wy1', mk: 'yousef', n: 'Ask Lina for a look', w: 'done', A: [{ k: 'ask', x: '', to: 'lina' }], on: 1, last: 'Lina was asked', at: 'Thu 19, 4:10 PM', runs: [['Thu 19, 4:10 PM', 1, 'Lina was asked'], ['Tue 17, 2:32 PM', 1, 'Lina was asked']] },
        { id: 'wy2', mk: 'yousef', n: 'Ready for my meetings', w: 'meet', A: [{ k: 'msg', x: 'Bring the icons and the photos', to: 'yousef' }], on: 1, last: 'Sent to you', at: 'Mon 16, 9:30', runs: [['Mon 16, 9:30', 1, 'Sent to you']] }
      ],
      rev: [
        { id: 'ry1', dir: 'in', by: 'sara', ag: 'sage', n: 'Welcome board for the lobby', k: 'doc', pj: 'web', due: 'Today', v: 2, st: 'wait', note: 'Does the first line fit on one row?', L: ['Welcome board for the lobby', 'Good morning. We are happy you are here.', 'Coffee is on the left, the front desk is on the right.', 'Wi-Fi name: The Five Guest'], o: 'Welcome to our premises.' },
        { id: 'ry2', dir: 'in', by: 'lina', ag: 'nova', n: 'Words for the About page', k: 'doc', pj: 'web', due: 'Monday', v: 1, st: 'wait', note: 'Tell me if the text is too long for your layout.', L: ['Words for the About page', 'We are 25 people in Cairo, and soon in Dubai.', 'We build tools that give people their day back.', 'Come and say hello.'] },
        { id: 'ry3', dir: 'out', by: 'lina', ref: 'ly3', st: 'acc', due: 'Today', note: 'Good plan. See you at 2.' }, { id: 'ry4', dir: 'out', by: 'maya', ref: 'l10', st: 'open', due: 'Monday' }
      ],
      ownsk: [['Icon check', 'Look at the size, the line and the name of every icon before it goes out']], asked: { 'app-hubspot': 1 },
      hrs: { w: 0, d: 4, who: 'me', sent: {}, weeks: {
        0: { L: [E(0, 'Product page icons', 'web', 300), E(0, 'First-week checklist', 'hr', 120), E(1, 'About page layout', 'web', 330), E(1, 'Meet the team', 'hr', 120), E(2, 'Menu icons', 'web', 360), E(2, 'App screens', 'mob', 120), E(3, 'Menu icons', 'web', 270), E(3, 'Read the handbook', 'hr', 120), E(4, 'Icons, quiet work', 'web', 120)], G: [G(0, 'Sprint planning', 60, 'Meeting'), G(3, 'Focus booths', 45, 'You were there')] },
        [-1]: { L: [E(0, 'Homepage icons', 'web', 300), E(0, 'Welcome pack', 'hr', 120), E(1, 'Homepage icons', 'web', 330), E(1, 'Read the handbook', 'hr', 120), E(2, 'About page layout', 'web', 360), E(2, 'Meet the team', 'hr', 120), E(4, 'About page layout', 'web', 300), E(4, 'First-week checklist', 'hr', 90)], G: [] } } },
      hm: { ...window.hmNew(), mdone: {}, pins: [{ id: 'q1', by: 'lina', t: 'Bring the icons to the review', s: 'Design review at 2', c: 'lilac', b: 'Open', a: 'open:event:rev' }, { id: 'q2', by: 'sara', t: 'Look at the lobby mockup', s: 'From #design-crit', c: 'peach', b: 'Check', a: 'chk:c3' }, { id: 'q3', by: 'yousef', t: 'Ask Maya for the photo day list', c: 'butter', note: 1 }, { id: 'q4', by: 'yousef', t: 'Use the new lilac on the About page', c: 'butter', note: 1 }] }
    })
  };

  // private chats and notifications for the second person
  const Y = S.box.yousef, chatY = (who, t, un, ...ms) => ({ id: who, k: AG[who] ? 'agent' : 'direct', ...(AG[who] ? { ag: who } : { who }), t, un, ms });
  Y.chats = [Y.chats.find((c) => c.id === 'karim'),
    chatY('nova', '11:01', 0, M('yousef', '10:20', 'I need short text for the top of our home page.'), M('nova', '11:01', 'The text is ready, in English and Arabic.', { job: 'q1' })),
    chatY('sara', '10:58', 1, M('yousef', '10:31', 'Is the lobby mockup ready?'), M('sara', '10:58', 'Yes. Can you look before lunch?', { photo: 'island.webp' })),
    chatY('lina', '9:30', 0, M('yousef', '9:12', 'The menu icons are done. Two sizes, day and night.'), M('lina', '9:30', 'Your icons look great. Bring them to the review at 2.', { re: { '🎉': ['yousef'] } })),
    chatY('dina', '9:20', 0, M('dina', '9:02', 'Your first-week checklist has two steps left.'), M('dina', '9:20', 'Your plan for the design review is ready.', { job: 'q4' })),
    chatY('maya', 'Thu', 0, M('maya', '3:40 PM', 'Photo day is on Tuesday at 1. Can you bring the list?'), M('yousef', '3:52 PM', 'Yes, you get it on Monday.')),
    chatY('omar', 'Thu', 0, M('omar', '1:15 PM', 'Please write down the open questions for the client call.'), M('yousef', '1:20 PM', 'On it.'))];
  ['maya', 'omar'].forEach((k) => { Y.chats.find((c) => c.id === k).day = 'Thursday'; });
  Y.hist = [{ id: 'job-q1', mk: 'yousef', app: 'Nova', who: 'nova', t: 'Home page text is ready', go: 'result:q1', b: [['Approve', 'approve:q1'], ['Open', 'ngo:job-q1']], at: '11:01', ag: 1 }, { id: 'chat-sara', app: 'Sara', who: 'sara', t: 'Yes. Can you look before lunch?', go: 'thread:sara', reply: 'sara', at: '10:58' }, { id: 'job-q2', mk: 'yousef', app: 'Atlas', who: 'atlas', t: 'Which photo style do you want?', go: 'watch:q2', b: [['Warm light', 'nans:q2:0'], ['Plain white', 'nans:q2:1']], at: '10:52', ag: 1 }, ...Y.hist];
  Y.hist.find((n) => n.id === 'chat-sara').app = P.sara.n;

  // hand the phone's own things over when another person signs in
  const own_ = (L, p) => L.filter((x) => x.mk === p), rest_ = (L, p) => L.filter((x) => x.mk !== p), box = {}, LISTS = [['jobs', () => S, 'jobs'], ['tj', () => S, 'tj'], ['sched', () => S.ax, 'sched'], ['lib', () => S.ax, 'lib'], ['ev', () => S, 'ev'], ['wf', () => S.flw, 'L']];
  const put = (p) => {
    const b = box[p] = { ...(box[p] || {}), hm: S.hm, rev: S.ax.rev, ownsk: S.ax.ownsk, asked: S.asked, later: S.later, resp: S.resp, note: S.note, chkn: '', order: S.chats.map((c) => c.id), hrs: { w: S.hrs.w, d: S.hrs.d, who: S.hrs.who, sent: S.hrs.sent, weeks: S.hrs.weeks } };
    if (p !== 'karim') LISTS.forEach(([k, o, f]) => { b[k] = own_(o()[f], p); o()[f] = rest_(o()[f], p); });
  };
  const take = (p) => {
    const b = box[p] || first[p]?.(); if (!b) return;
    if (p !== 'karim') LISTS.forEach(([k, o, f]) => { o()[f] = [...(b[k] || []), ...rest_(o()[f], p)]; });
    S.hm = b.hm; S.ax.rev = b.rev; S.ax.ownsk = b.ownsk; S.asked = b.asked || {}; S.later = b.later; S.resp = b.resp || {}; S.note = b.note || ''; Object.assign(S.hrs, b.hrs); S.tag = ''; S.lsel = null;
    const at = (c) => { const m = /^(\d+):(\d+)( PM)?$/.exec(c.t || ''); return c.live ? 2000 : c.pin ? 1999 : m ? (+m[1] + (m[3] && +m[1] < 12 ? 12 : 0)) * 60 + +m[2] : -1; };
    if (b.order) S.chats.sort((x, y) => { const i = b.order.indexOf(x.id), j = b.order.indexOf(y.id); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); else S.chats.sort((x, y) => at(y) - at(x));
  };
  const sw0 = on.swap; on.swap = () => { put(S.me); sw0(); take(S.me); sync(); };
  const ck0 = on.chkd; on.chkd = (id, y) => { ck0(id, y); if (S.chkd[id] && id === 'c3') { S.hm.pins = S.hm.pins.filter((p) => p.id !== 'q2'); sync(); } };

  // a member may suggest a change to what the company shares
  const SUG = { mem: ['Suggest a fact', 'Something every agent should know'], base: ['Suggest a basic', 'How should agents always work?'], rules: ['Suggest a rule', 'When should an agent ask first?'], flow: ['Ask for a change', 'What should be different?'] };
  on.axsug = (k) => { closeOver(); const w = S.flw.L.find((x) => 'flow-' + x.id === k), g = SUG[w || /^agent-/.test(k) ? 'flow' : k], n = w?.n || AG[k.slice(6)]?.n; S.sg = { t: '', w: n }; sheet(() => `<div class="sh">${face('karim', 52, { dot: false })}<div class="lt"><h2>${g[0]}</h2>${n ? `<p>${esc(n)}</p>` : ''}</div></div><div class="pad"><label class="fld"><textarea id="sgt" placeholder="${g[1]}" data-in="sgt">${esc(S.sg.t)}</textarea></label></div><div class="foot">${btn('Send to Karim', 'sggo', 'cta big wx-full' + (S.sg.t.trim() ? '' : ' dis'))}</div>`); };
  on.sgt = (ev, el) => { S.sg.t = el.value; sync(); };
  on.sggo = () => { const q = S.sg, t = q.t.trim(); if (!t || noNet()) return; say('karim', S.me, `${q.w ? q.w : 'For all agents'}: ${t}`); push('thread', { id: 'karim' }); sync(); };
}
