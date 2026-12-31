// One story, played in Arabic: Karim opens an empty chat with Dina, asks by voice for a campaign for the new hoodie, the team works and Dina brings it back.
// The talk is camp.js (the same file as on the computer), the Arabic is arab.js. Here: the full page, the team's real tasks, files and schedule, and the story in the list beside the phone.
// Everything is played: the pictures and the video were made before and appear when their loading ends.
{
  const P_ = {}; ['studio', 'street', 'mint', 'cafe', 'cafe2', 'close', 'flat', 'selfie', 'flat2', 'close2', 'street2', 'v1', 'v2', 'v3'].forEach((k) => { P_[k] = `assets/h-${k}.webp`; }); P_.ugc = 'assets/h-ugc.mp4';
  const ROLE = { nova: 'التصميم', sage: 'المحتوى', atlas: 'الأبحاث', forge: 'الموقع', rio: 'الفيديو' };
  const MADE = {
    atlas: ['بحث المنتج', ['معظم المشترين من 20 إلى 30 سنة.', 'السؤال الأكثر تكرارًا: هل القماش ثقيل؟', 'أعلى المبيعات في الشتاء الماضي كانت مساء السبت.', 'نفد الأسود أولًا، ثم الأخضر.']],
    forge: ['رابط الشراء', ['يفتح صفحة الهودي الأخضر مباشرة.', 'يسجل كل عملية بيع من الحملة.', 'اختُبر على الجوال والكمبيوتر.']],
    nova: ['صور الحملة', ['المنتج كاملًا', 'في المقهى', 'تفاصيل القماش', 'في الشارع'], ['flat', 'cafe', 'close', 'street']],
    rio: ['فيديو الحملة', ['9 ثوانٍ، طولي، بصوت مصري.'], ['v1']],
    sage: ['منشورات الحملة', Camp.posts]
  };
  let H = null, pushed = 0; const jid = (a) => 'cj-' + a, ARon = () => { if (H && tab === 'agents') Ar.on(); else Ar.off(); };

  // ---------- Dina's page. The talk stays alive below it, so she goes on working when you leave the page ----------
  R.camp = () => '<div class="cpx"></div>';
  R.camp.ready = (el, p, o) => { if (!H) return; H.el.inert = false; requestAnimationFrame(() => H && H.el.classList.add('on')); o.off = () => { if (!H) return; H.el.classList.remove('on'); H.el.inert = true; const v = H.cp.S.vid; if (v) v.pause(); document.activeElement?.blur?.(); }; };
  const open = () => push('camp');

  function on_(e, q) {
    if (e === 'job') { const m = MADE[q.ag]; S.jobs.unshift({ id: jid(q.ag), ag: q.ag, t: q.t, st: 'work', p: .02, at: hm(mins() + 1), pj: 'web', mk: S.me, cp: 1, t0: Date.now(), dur: q.dur * 1000 }); RESX[jid(q.ag)] = m[2] ? { kind: 'shots', P: m[2].map((k) => P_[k]), N: m[1], v: q.ag === 'rio' ? P_.ugc : '' } : { kind: 'text', langs: { en: m } }; S.credits -= 5; S.used = { ...S.used, [q.ag]: (S.used?.[q.ag] || 0) + 5 }; sync(); }
    if (e === 'fin') { const j = job(jid(q.ag)), m = MADE[q.ag]; if (!j) return; j.st = 'done'; j.p = 1; j.at = clock(); S.ax.lib.unshift({ id: 'cl-' + q.ag, n: m[0], k: { nova: 'pic', rio: 'vid', sage: 'post' }[q.ag] || 'doc', pj: 'web', ag: q.ag, d: 0, at: clock(), v: 1, job: j.id, L: [m[0], ...m[1]], ...(m[2] ? { mp: m[2].map((k) => P_[k]), v_: q.ag === 'rio' ? P_.ugc : '' } : {}) }); sync(); }
    if (e === 'say') { const c = chat('crew'), say_ = (f, to, x) => { if (!H || !c) return; c.ms.push(M(f, clock(), x, { to, tk: job(jid(f)) ? jid(f) : undefined })); c.t = clock(); sync(); }; say_(q.f, q.to, q.x); if (q.r) setTimeout(() => say_(q.to, q.f, q.r), 2300 / (window.__cpSpeed || 1)); }
    if (e === 'yes') { const s = H?.cp.S.late ? 1260 : 1140; S.ax.sched = [['منشور: في الشارع', 'nova'], ['فيديو الحملة', 'rio'], ['منشور: في المقهى', 'nova'], ['منشور: تفاصيل القماش', 'nova'], ['منشور: المنتج كاملًا', 'nova']].map((x, i) => ({ id: 'cs' + i, t: x[0], ag: x[1], f: 'once', d: 21 + i, s, to: 'task', cr: 1 })); sync(); }
    if (e === 'no') { S.ax.sched = []; sync(); }
  }
  const beat = () => { let c = 0; S.jobs.forEach((j) => { if (!j.cp || j.st !== 'work') return; const p = clamp((Date.now() - j.t0) / (j.dur * 1.2), .02, .97); if (Math.round(p * 50) !== Math.round(j.p * 50)) c = 1; j.p = p; }); if (c) sync(); };

  function off() { if (!H) return; const h = H; H = null; clearInterval(h.t); const c = chat('crew'); if (c) c.bi = h.bi; h.cp.kill(); h.el.remove(); window.__cpSpeed = 1; Ar.off(); }
  function start() {
    off(); if (!pushed) { pushed = 1; const p0 = push; push = function (n, p, f) { return p0(H && (n === 'dina' || n === 'voice') ? 'camp' : n, H && n === 'dina' ? {} : p, f); }; const g0 = goTab; goTab = function (...a) { if (H) { const t = tab; if (a[0] === 'agents') Ar.on(); else if (t === 'agents') Ar.off(); } const r = g0(...a); ARon(); return r; }; const v0 = on.voice; on.voice = (...a) => { if (!H) return v0(...a); open(); H.cp.mic(); }; }
    // everybody is here and free
    Object.keys(ROLE).forEach((k) => { AG[k] = { ...(AG[k] || { n: 'Rio', c: 'mint', s: 'flower', cast: 'rio', pic: 'hero-rio', desk: 'desk-rio' }), r: ROLE[k] }; }); AGN.rio = [0, 0, 0, 0]; if (!S.ax.a.rio) S.ax.a.rio = JSON.parse(JSON.stringify(S.ax.a.nova));
    Object.values(S.ax.a).forEach((a) => { a.off = 0; }); Object.assign(S, { jobs: [], credits: 191, used: {}, lsel: null, sday: 20, atk: 'live' }); Object.assign(S.ax, { flows: [], sched: [], lib: [], rev: [], asks: [], hold: 0 }); Object.values(S.ax.conn).forEach((c) => { delete c.bad; });
    const bi = chat('crew')?.bi || 0; if (!chat('crew')) S.chats.push({ id: 'crew', k: 'crew', n: 'Crew', c: 'lilac', t: '', un: 0, bi: 0, ms: [] }); Object.assign(chat('crew'), { ms: [], un: 0, typing: null, t: '', bi: 999 });
    const el = document.createElement('section'); el.className = 'cpm'; el.setAttribute('aria-label', 'دينا'); el.inert = true; const r = document.createElement('div'); el.append(r); $('#views').append(el); const img = { hero: 'assets/dina-wave.webp', dina: 'assets/dina-wave.webp' }; Object.keys(ROLE).forEach((k) => { img[k] = `assets/hero-${k}.webp`; });
    const cp = Camp.make({ root: r, over: el, img, pic: P_, on: on_, back: true, close: () => back() }); H = { el, cp, bi, t: setInterval(beat, 500) }; const ta = $('textarea', r); if (ta) ta.dataset.enter = 'send'; const bk = $('.cp-bk', r); if (bk) bk.innerHTML = ic('arrow_back', 'mir'); ARon();
  }
  window.HOODIE = { get on() { return !!H; }, start, off };
  const sh = WEB.show; WEB.show = function (...a) { off(); return sh.apply(this, a); };

  // the finished pictures and the video, on the result page, in the library and on the file's page
  window.SHOTS = (L, N, v) => `<div class="hsh ${v ? 'v' : ''}">${v ? `<video src="${v}" poster="${L[0]}" controls playsinline loop preload="metadata"></video>` : L.map((x, i) => `<figure class="in" style="--i:${i}"><img src="${x}" alt="${esc(N?.[i] || '')}">${N?.[i] ? `<figcaption>${esc(N[i])}</figcaption>` : ''}</figure>`).join('')}</div>`;

  NST('10.63', 'A campaign by voice, in Arabic', 'start:Empty chat, team is free|done:Ready, waits for your yes|week:Scheduled', (s) => {
    start(); open(); if (s === 'start') return; window.__cpSpeed = 22; H.cp.go('عايز حملة للهودي الجديد. لسه منزلينه على الموقع'); const h = H; const w = setInterval(() => { if (H !== h) { clearInterval(w); return; } const y = $('[data-y]', h.el); if (!y || !$('.cp-im.fin', h.el) || !$('.cp-vd.fin', h.el)) return; clearInterval(w); window.__cpSpeed = 1; Object.keys(ROLE).forEach((k) => { if (job(jid(k))?.st === 'work') on_('fin', { ag: k }); }); const l = $('.cp-l', h.el); l.scrollTop = 1e6; if (s === 'week') { y.click(); setTimeout(() => { if (H === h) { popAll(true); S.atab = 'tasks'; S.atk = 'sched'; S.sday = 21; sync(); } }, 300); } }, 60);
  });
}
