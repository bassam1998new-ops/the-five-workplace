/* The hoodie campaign by voice, in Arabic. One part for the computer, Android and iPhone.
   Camp.make({ root, over, img, pic, logo, on, close }) draws Dina's chat into root. on(event, data) tells the office what the team does.
   Everything is played: no microphone, no picture or video is made here. */
(function () {
  if (typeof window === 'undefined' || window.Camp) return;
  const I = { mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5 11a7 7 0 0 0 14 0M12 18v3', micx: 'M9 9v3a3 3 0 0 0 5 2.200M15 10V6a3 3 0 0 0-5.800-1M5 11a7 7 0 0 0 11 5.700M19 11a7 7 0 0 1-.6 2.900M12 18v3M4 4l16 16', x: 'M18 6 6 18M6 6l12 12', up: 'M12 19V5M6 11l6-6 6 6', ok: 'M5 12l4 4 10-10', down: 'm6 9 6 6 6-6', next: 'm15 6-6 6 6 6', prev: 'm9 6 6 6-6 6', to: 'M19 12H5M11 6l-6 6 6 6', play: 'M8 5v14l11-7Z', pause: 'M8 5v14M16 5v14', snd: 'M4 9v6h4l5 4V5L8 9H4ZM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', snx: 'M4 9v6h4l5 4V5L8 9H4ZM17 9.500l5 5M22 9.500l-5 5', redo: 'M4 11a8 8 0 1 1 2 6M4 5v6h6', big: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', web: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', undo: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6' };
  const ic = (k, c) => `<svg viewBox="0 0 24 24" aria-hidden="true"${c ? ` class="${c}"` : ''}><path d="${I[k]}"></path></svg>`;
  const LG = { insta: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077', tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' };
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const words = (t, d) => t.split(' ').map((w, i) => `<i class="cp-w" style="animation-delay:${(d || 0) + i * 70}ms">${esc(w)}</i>`).join(' ');
  const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const N = { dina: 'دينا', atlas: 'أطلس', sage: 'سيج', nova: 'نوفا', rio: 'ريو', forge: 'فورج' };
  const C = { dina: ['#8B7AE0', '#E6E0FB'], atlas: ['#D1A018', '#FBEBC0'], sage: ['#5B93CF', '#DCEAF8'], nova: ['#E2685A', '#FBDDD6'], rio: ['#4BA36B', '#D8F0DE'], forge: ['#E0855B', '#FBE3D6'] };
  const ASK = 'دينا، عايز حملة للهودي الجديد. لسه منزلينه على الموقع';
  const TEAM = [
    ['atlas', 'بحث المنتج والمشترين', ['يقرأ صفحة المنتج', 'يراجع مبيعات الشتاء الماضي']],
    ['sage', 'نصوص الحملة', ['بانتظار أطلس']],
    ['nova', '4 صور للمنتج', ['بانتظار أطلس']],
    ['rio', 'فيديو قصير', ['بانتظار نص الفيديو']],
    ['forge', 'رابط الشراء', ['تنشئ رابطًا للحملة', 'تختبر الرابط على الجوال']]
  ];
  const PICS = [['flat', 'المنتج كاملًا', 'flat2'], ['cafe', 'في المقهى', 'cafe2'], ['close', 'تفاصيل القماش', 'close2'], ['street', 'في الشارع', 'street2']];
  const SCN = [['v1', 'يا جماعة، الهودي وصل!', .28, 2.3], ['v2', 'شوفوا القماش تقيل إزاي', 3.2, 5.1], ['v3', 'مش هقلعه الشتا كله', 5.55, 8.6]];
  const POST = [
    ['street', 'insta', 'السبت 21 نوفمبر', 'سيب البرد عليه. الهودي الجديد نزل على الموقع.', 'الهودي الجديد نزل.'],
    ['ugc', 'tiktok', 'الأحد 22 نوفمبر', 'مش هتقلعه الشتا كله. اللينك في البايو.', 'مش هتقلعه الشتا كله.'],
    ['cafe', 'insta', 'الاثنين 23 نوفمبر', 'الأخضر ولا الكريمي؟ قولولنا في الكومنتات.', 'الأخضر ولا الكريمي؟'],
    ['close', 'insta', 'الثلاثاء 24 نوفمبر', 'قطن تقيل، وخياطة نضيفة، ورباط طرفه معدن. الفرق في التفاصيل.', 'الفرق في التفاصيل.'],
    ['flat', 'insta', 'الأربعاء 25 نوفمبر', 'هودي، كوتشي، وسماعة. ويلا بينا.', 'ويلا بينا.']
  ];
  /* a picture that is being made: rough blocks that get finer, with a little grain */
  function grow(cv, src, get) {
    const g = cv.getContext('2d'), o = document.createElement('canvas'), q = o.getContext('2d'), im = new Image(); let on = 1, last = 0; im.src = src; cv.width = 200; cv.height = Math.round(200 * (cv.dataset.r || 1.25));
    const f = (t) => { if (!on || !cv.isConnected && t > 4000 && last) return; requestAnimationFrame(f); if (t - last < 95 || !im.naturalWidth) return; last = t; const p = Math.max(0, Math.min(1, get())), n = Math.max(3, Math.round(3 * Math.pow(44, Math.pow(p, 1.15)))), h = Math.max(3, Math.round(n * cv.height / cv.width)); o.width = n; o.height = h; const R = cv.height / cv.width, ih = im.naturalWidth * R, sy = Math.max(0, (im.naturalHeight - ih) / 2); q.drawImage(im, 0, sy, im.naturalWidth, Math.min(ih, im.naturalHeight), 0, 0, n, h); g.imageSmoothingEnabled = true; g.drawImage(o, 0, 0, cv.width, cv.height); const k = Math.round((1 - p) * 520); for (let i = 0; i < k; i++) { g.fillStyle = Math.random() > .5 ? 'rgba(255,255,255,.16)' : 'rgba(20,16,50,.13)'; const s = 2 + Math.random() * 5; g.fillRect(Math.random() * cv.width, Math.random() * cv.height, s, s); } };
    requestAnimationFrame(f); return { src: (s) => { im.src = s; }, stop: () => { on = 0; } };
  }
  /* the voice: bars that move with whoever talks */
  function wave(cv, get) {
    const g = cv.getContext('2d'), B = 34, v = new Array(B).fill(0); let on = 1; const D = Math.min(2, window.devicePixelRatio || 1);
    const f = (t) => { if (!on) return; requestAnimationFrame(f); const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== w * D) { cv.width = w * D; cv.height = h * D; } const m = get(); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, w, h); const s = w / B; for (let i = 0; i < B; i++) { const c = 1 - Math.abs(i - B / 2) / (B / 2), a = m.l * (.25 + .75 * Math.abs(Math.sin(t / 170 + i * .9) * Math.sin(t / 95 + i * 1.7))) * (.3 + .7 * c); v[i] += (a - v[i]) * .25; const y = Math.max(3, v[i] * h); g.fillStyle = m.c; g.globalAlpha = .45 + .55 * Math.min(1, v[i] * 2); g.beginPath(); g.roundRect(i * s + s * .22, (h - y) / 2, s * .56, y, s * .3); g.fill(); } };
    requestAnimationFrame(f); return () => { on = 0; };
  }
  function make(O) {
    const root = O.root, on = O.on || (() => {}), im = O.img, pic = O.pic; let T = [], dead = 0; const sp = () => window.__cpSpeed || 1;
    /* one clock: steps always run in their order, also when the page is slow or the story is played fast */
    let vt = 0, vb = 1e3, rb = Date.now(), rs = sp(); const now = () => { const q = Date.now(); vb += (q - rb) * rs; rb = q; rs = sp(); return vb; }; const run = () => { const n = now(); for (;;) { let b = null; T.forEach((t) => { if (t.due <= n && (!b || t.due < b.due)) b = t; }); if (!b || dead) return; T.splice(T.indexOf(b), 1); vt = b.due; try { b.fn(); } finally { vt = 0; } } };
    const at = (ms, fn) => { const t = { due: (vt || now()) + ms, fn }; T.push(t); return t; }, stop = (t) => { const i = T.indexOf(t); if (i >= 0) T.splice(i, 1); };
    const beat = setInterval(run, 40);
    const S = { v: null, run: 0, job: {}, img: {}, short: 0, late: 0, st: 'idle' };
    const face = (k, c) => `<span class="cp-f ${c || ''}" style="--c:${C[k][1]};--d:${C[k][0]}"><img src="${im[k]}" alt=""></span>`;
    root.classList.add('cp'); root.dir = 'rtl'; root.lang = 'ar';
    root.innerHTML = `<header class="cp-h">${O.back ? `<button type="button" class="cp-x cp-bk" data-c="close" aria-label="رجوع">${ic('prev')}</button>` : ''}${face('dina', 'l')}<div class="cp-ht"><strong>دينا</strong><small data-s></small></div>${O.back ? '' : `<button type="button" class="cp-x" data-c="close" aria-label="إغلاق">${ic('x')}</button>`}</header>
<button type="button" class="cp-st" data-c="team" hidden><span class="cp-stf"></span><span class="cp-stl"></span></button>
<div class="cp-l"><div class="cp-in"><div class="cp-0"><div class="cp-orb"><i></i><i></i><i></i><img src="${im.hero}" alt=""></div><h2>أهلًا يا كريم</h2><p class="cp-cap" aria-live="polite">الفريق كله متاح</p><div class="cp-fr">${TEAM.map((q, i) => `<span style="animation-delay:${200 + i * 70}ms">${face(q[0])}<b>${N[q[0]]}</b></span>`).join('')}</div></div></div></div>
<footer class="cp-b"><div class="cp-ch" hidden></div><div class="cp-bx"><textarea rows="1" placeholder="اكتب إلى دينا" aria-label="اكتب إلى دينا"></textarea><button type="button" class="cp-mic" data-c="mic" aria-label="التحدث إلى دينا">${ic('mic')}<span>تحدث</span></button><button type="button" class="cp-go" data-c="send" aria-label="إرسال">${ic('up')}</button></div>
<div class="cp-v" hidden><span class="cp-vf"><img src="${im.dina}" alt=""></span><span class="cp-vt"><b></b><small></small></span><canvas></canvas><button type="button" class="cp-vb" data-c="mute" aria-pressed="false" aria-label="كتم الميكروفون">${ic('mic')}</button><button type="button" class="cp-ve" data-c="end">إنهاء</button></div></footer>`;
    const $ = (s, r) => (r || root).querySelector(s), $$ = (s, r) => Array.from((r || root).querySelectorAll(s)); const L = $('.cp-l'), IN = $('.cp-in'), TA = $('textarea');
    const st = (t) => { $('[data-s]').textContent = t; }; st('جاهزة');
    let stick = 1; L.addEventListener('scroll', () => { stick = L.scrollHeight - L.scrollTop - L.clientHeight < 90; strip(); }, { passive: true });
    const down = (f) => { if (f) stick = 1; if (stick) requestAnimationFrame(() => L.scrollTo({ top: L.scrollHeight, behavior: 'smooth' })); };
    new ResizeObserver(() => { if (stick) L.scrollTo({ top: L.scrollHeight, behavior: 'smooth' }); }).observe(IN);
    const put = (h, c) => { const n = el(`<div class="cp-m ${c || ''}">${h}</div>`); IN.append(n); down(); return n; };
    const say = (t, o) => { const n = put(`${face('dina')}<div class="cp-c"><p class="cp-t">${words(t)}</p></div>`, 'd ' + ((o && o.c) || '')); talk(t); return n; };
    /* ---- voice ---- */
    let lv = 0, stopW = null; const VT = () => (S.v ? (Date.now() - S.v.t0) / 1000 : 0);
    const vs = (k) => { if (!S.v) return; S.v.st = k; const v = $('.cp-v'); v.className = 'cp-v ' + k + (S.v.mute ? ' mu' : ''); $('.cp-vt b').textContent = S.v.mute && k === 'hear' ? 'الميكروفون مغلق' : { call: 'جارٍ الاتصال', hear: 'دينا تسمعك', think: 'لحظة', say: 'دينا تتحدث', work: 'تتابع الفريق' }[k]; root.classList.toggle('cp-hear', k === 'hear' && !S.v.mute); root.classList.toggle('cp-say', k === 'say'); };
    const talk = (t) => { if (!S.v) return; vs('say'); stop(S.v.tk); S.v.tk = at(900 + t.split(' ').length * 260, () => vs(S.run && !S.fin ? 'work' : 'hear')); };
    function mic() {
      if (S.v) return; S.v = { t0: Date.now(), st: 'call' }; $('.cp-bx').hidden = true; $('.cp-v').hidden = false; chips(); vs('call'); TA.value = '';
      stopW = wave($('.cp-v canvas'), () => { const k = S.v ? S.v.st : ''; const a = k === 'say' ? .95 : k === 'hear' ? (S.v.mute ? 0 : S.v.w ? .95 : .16) : k === 'call' ? .3 : .1; lv += (a - lv) * .12; return { l: lv, c: k === 'say' ? '#C9B8FF' : '#9FE3C0' }; });
      S.vi = setInterval(() => { if (S.v) $('.cp-vt small').textContent = mmss(VT()); }, 250); $('.cp-vt small').textContent = '0:00';
      at(900, () => { vs('hear'); if (!S.run) at(700, hear); });
    }
    function hear() {
      if (!S.v || S.run) return; if (S.v.mute) { at(400, hear); return; } S.v.w = 1; const W = ASK.split(' '), cap = $('.cp-cap'), z = $('.cp-0'); if (z) z.classList.add('on'); if (cap) cap.innerHTML = ''; let i = 0;
      const f = () => { if (S.run || !S.v) return; if (S.v.mute) { at(300, f); return; } if (i < W.length) { if (cap) cap.append(el(`<i class="cp-w">${W[i]}</i>`), ' '); i++; at(230 + W[i - 1].length * 28, f); return; } S.v.w = 0; at(900, () => go(ASK, mmss(Math.max(4, VT() - 1)))); }; f();
    }
    function mute() { S.v.mute = !S.v.mute; const b = $('.cp-vb'); b.setAttribute('aria-pressed', S.v.mute); b.setAttribute('aria-label', S.v.mute ? 'تشغيل الميكروفون' : 'كتم الميكروفون'); b.innerHTML = ic(S.v.mute ? 'micx' : 'mic'); vs(S.v.st); }
    function end() { if (!S.v) return; stop(S.v.tk); clearInterval(S.vi); if (stopW) stopW(); S.v = null; $('.cp-v').hidden = true; $('.cp-bx').hidden = false; root.classList.remove('cp-hear', 'cp-say'); const z = $('.cp-0'); if (z && !S.run) { z.classList.remove('on'); $('.cp-cap').textContent = 'الفريق كله متاح'; } const b = $('.cp-vb'); b.setAttribute('aria-pressed', 'false'); b.innerHTML = ic('mic'); chips(); }
    /* ---- the conversation ---- */
    function send() { const t = TA.value.trim(); if (!t) return; TA.value = ''; size(); if (!S.run && /هودي|حمل|hoodie|campaign/i.test(t)) { go(t); return; } if (S.run) { mine(t); if (/صور/.test(t)) { at(600, () => pick('pic')); } else if (/كلام|قصر|أقصر|بوست/.test(t)) at(600, () => pick('short')); else if (/وقت|ساعة|معاد|ميعاد/.test(t)) at(600, () => pick('late')); else at(700, () => say(S.fin ? 'لو حابب تغير حاجة: الصور، النصوص، أو معاد النشر.' : 'لسه شغالين عليها. أول ما نخلص هعرضها عليك.')); return; } leave(); mine(t); at(700, () => { say('قولي محتاج إيه وأنا أوزع الشغل على الفريق.'); chips(); }); }
    const mine = (t, v) => put(`<div class="cp-c"><p class="cp-t">${v ? `<span class="cp-vm">${ic('mic')}${[5, 9, 14, 8, 12, 16, 7, 11, 6].map((h) => `<i style="height:${h}px"></i>`).join('')}<b>${v}</b></span>` : ''}${esc(t)}</p></div>`, 'me');
    const leave = () => { const z = $('.cp-0'); if (z) { z.classList.add('bye'); setTimeout(() => z.remove(), 260); } };
    function chips() { const b = $('.cp-ch'); let A = []; if (!S.v && !S.run) A = [['حملة للهودي الجديد', () => go('محتاج حملة للهودي الجديد اللي على الموقع')]]; if (S.chg) A = [['تغيير صورة', () => pick('pic')], [S.short ? 'النص الأصلي' : 'نص أقصر', () => pick('short')], [S.late ? 'النشر 7:00 م' : 'النشر 9:00 م', () => pick('late')]]; b.hidden = !A.length; b.innerHTML = ''; A.forEach((q, i) => { const n = el(`<button type="button" style="animation-delay:${i * 60}ms">${q[0]}</button>`); n.onclick = q[1]; b.append(n); }); }
    function go(t, v) {
      S.run = 1; stick = 1; leave(); chips(); st('تراجع الموقع'); at(220, () => mine(t, v)); on('start'); vs('think');
      at(1100, () => { const n = put(`${face('dina')}<div class="cp-c"><div class="cp-rs"><button type="button" class="cp-rh" aria-expanded="true"><span class="cp-sh">تفتح صفحة المنتج</span>${ic('down')}</button><div class="cp-rb"><div></div></div></div></div>`, 'd'); const R = $('.cp-rb>div', n), H = $('.cp-rh', n), hs = $('.cp-sh', n); H.onclick = () => { const o = H.getAttribute('aria-expanded') !== 'true'; H.setAttribute('aria-expanded', o); };
        const X = [['صفحة المنتج'], ['الوصف والألوان والمقاسات'], ['آخر 12 منشورًا لنا']]; X.forEach((q, i) => at(500 + i * 850, () => { R.append(el(`<span class="cp-rs1">${ic('ok')}${q[0]}</span>`)); hs.textContent = ['تقرأ تفاصيل المنتج', 'تراجع المنشورات الأنجح', 'تجهز الخطة'][i]; }));
        at(3300, () => { hs.className = ''; hs.textContent = 'راجعت 3 مصادر'; H.setAttribute('aria-expanded', 'false'); prod(); }); });
    }
    function prod() {
      put(`<div class="cp-c w"><div class="cp-pd"><img src="${pic.studio}" alt="هودي أخضر غامق"><div><span class="cp-sm">${ic('web')}من موقعنا · نُشر اليوم</span><strong>هودي قطن ثقيل</strong><b>1,450 جنيه</b><span class="cp-sw"><i style="background:#1F4A37"></i>أخضر غامق<i style="background:#EDE3D0"></i>كريمي</span><span class="cp-sz"><em>S</em><em>M</em><em>L</em><em>XL</em></span></div></div></div>`, 'd ns');
      at(1100, () => { say('تمام، لقيته. هنعمل 4 صور وفيديو قصير، وبوست كل يوم لمدة 5 أيام. الفريق بدأ.'); st('توزع المهام'); at(1900, team); });
    }
    /* ---- the team ---- */
    let CARD = null; const ring = (k) => `<svg class="cp-rg" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"></circle><circle class="v" cx="22" cy="22" r="20"></circle></svg>`;
    function team() {
      S.t0 = now(); st('الفريق يعمل'); vs('work');
      CARD = put(`<div class="cp-c w"><section class="cp-tm" aria-label="الفريق"><header><strong>الفريق يعمل</strong><small>0 من 5</small></header><div class="cp-pb"><i></i></div><ul>${TEAM.map((q, i) => `<li data-j="${q[0]}" style="animation-delay:${i * 130}ms"><span class="cp-fr1">${ring()}${face(q[0])}<em>${ic('ok')}</em></span><span><strong>${N[q[0]]}</strong><small>${q[1]}</small></span></li>`).join('')}</ul><div class="cp-tk" hidden><button type="button" class="cp-tkb" aria-expanded="false"><span class="cp-tka"></span>${ic('down')}</button><div class="cp-rb"><div class="cp-tkl"></div></div></div></section></div>`, 'd ns');
      const b = $('.cp-tkb', CARD); b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true');
      $('.cp-stf').innerHTML = TEAM.map((q) => `<span class="cp-fr1" data-j="${q[0]}">${ring()}${face(q[0])}<em>${ic('ok')}</em></span>`).join(''); $('.cp-st').hidden = false;
      job('atlas', 0, 7600); job('forge', 0, 23500);
      S.tick = setInterval(tick, 200); at(700, () => hand('dina', 'atlas', 'محتاجين نعرف مين بيشتري الهودي ده', 'هبدأ بمبيعات الشتا اللي فات'));
      at(5200, () => { hand('atlas', 'sage', 'معظمهم من 20 لـ 30 سنة، وأكتر سؤال عندهم عن القماش', 'تمام، هبني الكلام على القماش'); at(1600, () => { fin('atlas', 'معظم المشترين من 20 إلى 30 سنة'); job('sage', 0, 42500, ['تكتب شعار الحملة', 'تكتب نص الفيديو', 'تكتب 5 منشورات']); }); });
      at(8200, () => slogan());
      at(10000, () => { hand('atlas', 'nova', 'محتاجين صورة قريبة للقماش، ده أكتر حاجة بيسألوا عنها', 'تمام، ومعاها صورة في الشارع وصورة في كافيه'); at(1300, () => { job('nova', 0, 17500, ['ترتب المشاهد', 'تصمم 4 صور', 'تضبط الإضاءة', 'تعيد صورة الشارع']); images(); }); });
      at(15200, () => { hand('sage', 'rio', 'نص الفيديو جاهز: 3 جمل، كل جملة 3 ثواني', 'وصلني، هبدأ'); at(1300, () => job('rio', 0, 29500, ['يجهز المكان', 'يصور المشاهد', 'يصور المشاهد', 'يركب الصوت'])); });
      at(20400, () => { hand('atlas', 'nova', 'لون الهودي في صورة الشارع أفتح من المنتج نفسه', 'فعلًا، هعيدها'); wrong(); });
      at(24200, () => { hand('forge', 'sage', 'لينك الشراء جاهز وبيسجل كل عملية بيع', 'حطيته في كل البوستات'); at(1200, () => fin('forge', 'الرابط جاهز')); });
      at(29000, () => { hand('nova', 'sage', 'الأربع صور جاهزين', 'هكتب بوست لكل صورة'); fin('nova', '4 صور جاهزة'); });
      at(30200, video);
      at(47000, () => { hand('rio', 'dina', 'الفيديو جاهز، 9 ثواني', 'وصلني، شكرًا'); fin('rio', 'فيديو 9 ثوانٍ'); });
      at(51800, () => { hand('sage', 'dina', 'الـ5 بوستات جاهزين', 'تمام، هعرض كله على كريم'); at(1200, () => { fin('sage', '5 منشورات جاهزة'); plan(); at(2600, done); }); });
    }
    function job(k, p, dur, L) { const q = TEAM.find((x) => x[0] === k); S.job[k] = { t0: now(), dur, L: L || q[2], st: 'on' }; $$(`[data-j="${k}"]`).forEach((n) => { n.classList.remove('ok'); n.classList.add('on'); }); on('job', { ag: k, t: q[1], L: S.job[k].L, dur: dur / sp() / 1000 }); }
    function fin(k, t) { const J = S.job[k]; if (!J) return; J.st = 'ok'; J.t = t; $$(`[data-j="${k}"]`).forEach((n) => { n.classList.remove('on'); n.classList.add('ok'); const r = $('.cp-rg .v', n); if (r) r.style.strokeDashoffset = 0; }); const s = $(`li[data-j="${k}"] small`, CARD); if (s) s.textContent = t; on('fin', { ag: k, t }); tick(); }
    function tick() {
      if (!CARD) return; let ok = 0, sum = 0; TEAM.forEach((q) => { const J = S.job[q[0]]; if (!J) return; const p = J.st === 'ok' ? 1 : Math.min(.96, (now() - J.t0) / J.dur); sum += p; if (J.st === 'ok') { ok++; return; } $$(`[data-j="${q[0]}"] .cp-rg .v`).forEach((n) => { n.style.strokeDashoffset = 126 * (1 - p); }); const t = J.L[Math.min(J.L.length - 1, Math.floor(p * J.L.length))], s = $(`li[data-j="${q[0]}"] small`, CARD); if (s && s.textContent !== t) { s.textContent = t; s.classList.remove('cp-sl'); void s.offsetWidth; s.classList.add('cp-sl'); } });
      $('header small', CARD).textContent = ok + ' من 5'; $('.cp-pb i', CARD).style.width = Math.round(sum / 5 * 100) + '%'; if (ok === 5) { $('header strong', CARD).textContent = 'انتهى الفريق'; clearInterval(S.tick); }
    }
    /* agents talk to each other: one line now, the whole talk behind it */
    function hand(a, b, x, r) {
      on('say', { f: a, to: b, x, r }); const box = $('.cp-tk', CARD), now = $('.cp-tka', CARD), all = $('.cp-tkl', CARD); box.hidden = false; const line = (f, t, q) => { const h = `<span class="cp-tl">${face(f, 's')}${ic('to')}${face(t, 's')}<b>${esc(q)}</b></span>`; now.innerHTML = h; $('.cp-stl').innerHTML = h; all.append(el(`<p>${face(f, 's')}<span><strong>${N[f]}</strong> ${esc(q)}</span></p>`)); }; line(a, b, x); if (r) at(2300, () => line(b, a, r));
    }
    function slogan() { put(`<div class="cp-c"><blockquote class="cp-qt">${face('sage')}<div><strong>سيب البرد عليه</strong><small>شعار الحملة · سيج</small></div></blockquote></div>`, 'd ns'); }
    function strip() { const b = $('.cp-st'); if (!CARD) return; const r = CARD.getBoundingClientRect(), l = L.getBoundingClientRect(); b.classList.toggle('in', r.bottom < l.top + 60 && !S.fin); }
    /* ---- pictures being made ---- */
    let GAL = null;
    function images() {
      GAL = put(`<div class="cp-c w"><section class="cp-im"><header>${face('nova', 's')}<strong class="cp-sh">نوفا تصمم 4 صور</strong><small>0 من 4</small></header><div class="cp-gr">${PICS.map((q, i) => `<button type="button" class="cp-tl0" data-p="${q[0]}" style="animation-delay:${i * 90}ms" aria-label="${q[1]}"><canvas data-r="1.25"></canvas><span class="cp-tg">${q[1]}</span><b class="cp-pc">0%</b></button>`).join('')}</div></section></div>`, 'd ns'); tile('flat', 'flat', 4200); tile('cafe', 'cafe', 5600); tile('close', 'close', 7000); tile('street', 'mint', 8400);
    }
    function tile(k, src, ms, cb) {
      const n = $(`[data-p="${k}"]`, GAL), t0 = now(), d = ms; n.classList.remove('ok', 'bad'); n.classList.add('mk'); const o = $('img', n); let cv = $('canvas', n); if (!cv) { cv = el('<canvas data-r="1.25"></canvas>'); n.prepend(cv); } const pc = $('.cp-pc', n); pc.hidden = false; const p = () => (now() - t0) / d; const g = grow(cv, pic[src], p); if (o) setTimeout(() => o.remove(), 300);
      const v = setInterval(() => { pc.textContent = Math.min(99, Math.round(p() * 100)) + '%'; }, 120); at(ms, () => { clearInterval(v); g.stop(); const m = el(`<img src="${pic[src]}" alt="">`); n.append(m); n.classList.remove('mk'); n.classList.add('ok'); pc.hidden = true; setTimeout(() => cv.remove(), 700); S.img[k] = src; const c = $$('.cp-tl0.ok', GAL).length; $('header small', GAL).textContent = c + ' من 4'; if (cb) cb(); });
    }
    function wrong() {
      at(900, () => { const n = $('[data-p="street"]', GAL); n.classList.remove('ok'); n.classList.add('bad'); $('header small', GAL).textContent = '3 من 4'; const w = el(`<span class="cp-wr">${face('atlas', 's')}<span>اللون مختلف</span><i style="background:#7CC9A7"></i>${ic('to')}<i style="background:#1F4A37"></i></span>`); n.append(w);
        at(2700, () => { w.remove(); tile('street', 'street', 4200, () => { const h = $('header strong', GAL); h.className = ''; h.textContent = '4 صور جاهزة'; $('header small', GAL).textContent = 'اللون مطابق للمنتج'; $('.cp-im', GAL).classList.add('fin'); $$('.cp-tl0', GAL).forEach((b, i) => { b.onclick = () => full(i); }); }); }); });
    }
    /* full size, one after the other */
    function full(i) {
      const D = el(`<div class="cp-dl" dir="rtl" role="dialog" aria-modal="true" aria-label="الصور"><div class="cp-dlc"></div><button type="button" class="cp-x cp-dx" aria-label="إغلاق">${ic('x')}</button><button type="button" class="cp-ar p" aria-label="السابقة">${ic('prev')}</button><button type="button" class="cp-ar n" aria-label="التالية">${ic('next')}</button><div class="cp-df"><span class="cp-dn"></span><span class="cp-dt"></span><button type="button" class="cp-b2">${ic('redo')}صورة بديلة</button></div></div>`); const box = $('.cp-dlc', D); let busy = 0;
      const show = (d) => { const q = PICS[i]; box.innerHTML = `<div class="cp-fi ${d || ''}"><img src="${pic[S.img[q[0]]]}" alt="${q[1]}"></div>`; $('.cp-dn', D).textContent = q[1]; $('.cp-dt', D).innerHTML = PICS.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join(''); }; const mv = (d) => { if (busy) return; i = (i + d + 4) % 4; show(d > 0 ? 'fw' : 'bw'); };
      const shut = () => { document.removeEventListener('keydown', key, true); D.classList.add('bye'); setTimeout(() => D.remove(), 220); }; const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } else if (e.key === 'ArrowLeft') mv(1); else if (e.key === 'ArrowRight') mv(-1); }; document.addEventListener('keydown', key, true);
      $('.cp-dx', D).onclick = shut; $('.p', D).onclick = () => mv(-1); $('.n', D).onclick = () => mv(1); D.onclick = (e) => { if (e.target === D || e.target === box) shut(); }; let sx = 0; box.addEventListener('pointerdown', (e) => { sx = e.clientX; }); box.addEventListener('pointerup', (e) => { const d = e.clientX - sx; if (Math.abs(d) > 40) mv(d > 0 ? 1 : -1); });
      $('.cp-b2', D).onclick = () => { if (busy) return; busy = 1; const q = PICS[i], src = S.img[q[0]] === q[0] ? q[2] : q[0], b = $('.cp-b2', D); b.disabled = true; const f = $('.cp-fi', D), cv = el('<canvas data-r="1.25"></canvas>'), pc = el('<b class="cp-pc">0%</b>'), t0 = now(), d = 4200; f.classList.add('mk'); f.append(cv, pc); const p = () => (now() - t0) / d, g = grow(cv, pic[src], p), v = setInterval(() => { pc.textContent = Math.min(99, Math.round(p() * 100)) + '%'; }, 120); at(4200, () => { clearInterval(v); g.stop(); S.img[q[0]] = src; const t = $(`[data-p="${q[0]}"] img`, GAL); if (t) t.src = pic[src]; $$(`[data-th="${q[0]}"]`).forEach((n) => { n.src = pic[src]; }); busy = 0; b.disabled = false; if (D.isConnected) show('nw'); }); };
      show(); (O.over || root).append(D);
    }
    /* ---- the video being made ---- */
    function video() {
      const n = put(`<div class="cp-c w"><section class="cp-vd"><header>${face('rio', 's')}<strong class="cp-sh">ريو يجهز الفيديو</strong><small>المشهد 1 من 3</small></header><div class="cp-vg"><div class="cp-vp mk"><canvas data-r="1.7778"></canvas><b class="cp-pc">0%</b></div><ol>${SCN.map((q, i) => `<li><span class="cp-sc0"><img src="${pic[q[0]]}" alt=""></span><span><small>المشهد ${i + 1}</small><b>${q[1]}</b></span></li>`).join('')}<li class="cp-au"><canvas></canvas><small>الصوت</small></li></ol></div><div class="cp-ln"><i></i><i></i><i></i></div></section></div>`, 'd ns');
      const cv = $('.cp-vp canvas', n), pc = $('.cp-pc', n), LI = $$('li:not(.cp-au)', n), LN = $$('.cp-ln i', n), t0 = now(), D = 16500, sm = $('header small', n); let sc = 0; const p = () => Math.min(1, (now() - t0) / D), loc = () => { const q = p() / .27; return q >= 3 ? 1 : q % 1; }; const g = grow(cv, pic.v1, loc); LI[0].classList.add('on'); const au = wave($('.cp-au canvas', n), () => ({ l: p() > .81 ? .9 : 0, c: C.rio[0] }));
      const v = setInterval(() => { const q = p(), k = Math.min(3, Math.floor(q / .27)); pc.textContent = Math.min(99, Math.round(q * 100)) + '%'; LN.forEach((z, i) => z.style.setProperty('--p', Math.max(0, Math.min(1, q / .27 - i)))); if (k !== sc) { sc = k; LI.forEach((z, i) => { z.classList.toggle('ok', i < k); z.classList.toggle('on', i === k); }); if (k < 3) { g.src(pic['v' + (k + 1)]); sm.textContent = 'المشهد ' + (k + 1) + ' من 3'; } else { sm.textContent = 'يركب الصوت'; $('.cp-au', n).classList.add('on'); } down(); } }, 120);
      at(16500, () => { clearInterval(v); g.stop(); au(); player(n); });
    }
    function player(n) {
      const s = $('.cp-vd', n), h = $('header strong', n); h.className = ''; h.textContent = 'الفيديو جاهز'; $('header small', n).textContent = '9 ثوانٍ بالصوت'; s.classList.add('fin'); const b = $('.cp-vp', n); b.classList.remove('mk');
      b.innerHTML = `<video src="${pic.ugc}" poster="${pic.v1}" playsinline muted loop preload="auto"></video><p class="cp-cc"></p><button type="button" class="cp-pl" aria-label="تشغيل">${ic('play')}</button><button type="button" class="cp-mu">${ic('snx')}<span>تشغيل الصوت</span></button><div class="cp-tr"><i></i></div>`;
      const v = $('video', b), pl = $('.cp-pl', b), mu = $('.cp-mu', b), cc = $('.cp-cc', b), tr = $('.cp-tr', b), LI = $$('li:not(.cp-au)', n), LN = $$('.cp-ln i', n); LN.forEach((z) => z.style.setProperty('--p', 1)); v.muted = true; const go1 = () => v.play().catch(() => {});
      v.ontimeupdate = () => { const t = v.currentTime, q = SCN.find((x) => t >= x[2] && t <= x[3]); if (cc.textContent !== (q ? q[1] : '')) cc.textContent = q ? q[1] : ''; $('i', tr).style.width = t / (v.duration || 9) * 100 + '%'; const k = t < 3 ? 0 : t < 5.4 ? 1 : 2; LI.forEach((z, i) => { z.classList.remove('ok'); z.classList.toggle('on', i === k); }); }; v.onplay = () => { b.classList.add('pl'); pl.innerHTML = ic('pause'); pl.setAttribute('aria-label', 'إيقاف'); }; v.onpause = () => { b.classList.remove('pl'); pl.innerHTML = ic('play'); pl.setAttribute('aria-label', 'تشغيل'); };
      pl.onclick = () => (v.paused ? go1() : v.pause()); v.onclick = pl.onclick; mu.onclick = () => { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; go1(); } mu.innerHTML = ic(v.muted ? 'snx' : 'snd') + (v.muted ? '<span>تشغيل الصوت</span>' : ''); mu.setAttribute('aria-label', v.muted ? 'تشغيل الصوت' : 'كتم الصوت'); }; tr.onclick = (e) => { const r = tr.getBoundingClientRect(); v.currentTime = (r.right - e.clientX) / r.width * (v.duration || 9); };
      LI.forEach((z, i) => { z.setAttribute('role', 'button'); z.tabIndex = 0; z.onclick = () => { v.currentTime = [0, 3, 5.4][i]; go1(); }; z.onkeydown = (e) => { if (e.key === 'Enter') z.onclick(); }; }); new IntersectionObserver((E) => { if (E[0].isIntersecting) { if (!S.vp) go1(); } else if (!v.paused) v.pause(); }, { threshold: .5 }).observe(b); S.vid = v;
    }
    /* ---- the week and your yes ---- */
    let PLN = null; const hr = () => (S.late ? '9:00 م' : '7:00 م');
    function plan() {
      PLN = put(`<div class="cp-c w"><section class="cp-wk"><header>${face('sage', 's')}<strong>5 منشورات</strong><small>من السبت إلى الأربعاء</small></header><ul></ul></section></div>`, 'd ns'); rows();
    }
    function rows() { $('ul', PLN).innerHTML = POST.map((q, i) => `<li class="${S.ok ? 'ok' : ''}" style="animation-delay:${i * 80}ms"><button type="button" aria-expanded="false"><span class="cp-th"><img ${q[0] === 'ugc' ? '' : `data-th="${q[0]}"`} src="${q[0] === 'ugc' ? pic.v1 : pic[S.img[q[0]] || q[0]]}" alt="">${q[0] === 'ugc' ? ic('play') : ''}</span><span class="cp-wt"><small><svg class="cp-lg ${q[1]}" viewBox="0 0 24 24"><path d="${LG[q[1]]}"></path></svg>${q[2]}، ${hr()}</small><b>${S.short ? q[4] : q[3]}</b></span><em>${ic('ok')}</em></button></li>`).join(''); $$('li button', PLN).forEach((b) => { b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); }); }
    let ASKN = null;
    function done() {
      S.fin = 1; strip(); st('بانتظار ردك'); say('الحملة جاهزة: 4 صور وفيديو و5 بوستات. أنزلها في مواعيدها؟'); at(900, () => { ASKN = put('<div class="cp-c"><div class="cp-ak"></div></div>', 'd ns'); ask(); }); on('ready');
    }
    function ask() { const b = $('.cp-ak', ASKN); b.innerHTML = S.ok ? `<span class="cp-ok">${ic('ok')}جُدولت الحملة. أول منشور غدًا ${hr()}</span><button type="button" class="cp-b2 sm" data-u>${ic('undo')}تراجع</button>` : '<button type="button" class="cp-b1" data-y>جدولة الحملة</button><button type="button" class="cp-b2" data-n>تعديل</button>'; const y = $('[data-y]', b), n = $('[data-n]', b), u = $('[data-u]', b); if (y) y.onclick = () => { S.ok = 1; S.chg = 0; chips(); strip(); ask(); $$('li', PLN).forEach((z, i) => at(i * 130, () => z.classList.add('ok'))); st('الحملة مجدولة'); talk('تمام'); on('yes'); }; if (n) n.onclick = () => { S.chg = !S.chg; if (S.v) end(); chips(); setTimeout(() => down(1), 60); }; if (u) u.onclick = () => { S.ok = 0; ask(); $$('li', PLN).forEach((z) => z.classList.remove('ok')); st('بانتظار ردك'); on('no'); }; }
    function pick(k) { if (k === 'pic') { if (!GAL || !$('.cp-im.fin', GAL)) { say('الصور لسه بتتجهز.'); return; } full(1); return; } if (!PLN) { say('البوستات لسه بتتكتب.'); return; } if (k === 'short') { S.short = !S.short; say(S.short ? 'قصّرت الخمسة.' : 'رجّعت النص زي ما كان.'); } else { S.late = !S.late; say('معاد النشر بقى ' + hr() + '.'); } rows(); chips(); IN.append(PLN, ASKN); ask(); down(1); }
    /* ---- buttons ---- */
    const size = () => { TA.style.height = 'auto'; TA.style.height = Math.min(120, TA.scrollHeight) + 'px'; $('.cp-bx').classList.toggle('ty', !!TA.value.trim()); }; TA.oninput = size; TA.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; const k = b.dataset.c; if (k === 'mic') mic(); else if (k === 'mute') mute(); else if (k === 'end') end(); else if (k === 'send') send(); else if (k === 'team' && CARD) CARD.scrollIntoView({ behavior: 'smooth', block: 'start' }); else if (k === 'close' && O.close) O.close(); });
    chips(); return { mic, end, S, go, kill: () => { dead = 1; T.length = 0; clearInterval(beat); clearInterval(S.tick); clearInterval(S.vi); if (stopW) stopW(); } };
  }
  window.Camp = { make, N, C, TEAM, posts: POST.map((q) => q[2] + ': ' + q[3]) };
}());
