// Forms. One set of rules for every form in the app: the main button checks the fields, the fault is written under its field, typing clears it.
// In Compose: OutlinedTextField(isError, supportingText), Modifier.semantics { error(...) }, FocusRequester, BackHandler.
const FORM = (() => {
  const ph = $('#phone'), FLD = 'input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea';
  const inp = (l) => l.querySelector(FLD), lab = (l) => (l.querySelector('.x-lb')?.firstChild?.textContent || '').trim(), key = (l) => lab(l) || inp(l)?.placeholder || '';
  const AR = /[\u0600-\u06FF]/, MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, WORD = /^Type ([A-Z][A-Z ]*[A-Z])/;
  const PW = [['8 letters or more', (v) => v.length >= 8], ['A number', (v) => /\d/.test(v)], ['A capital letter', (v) => /[A-Z]/.test(v)]];
  const SKIP = ['3.1', '3.2', '4.2', '10.4'];
  let free = 0;
  const show = (l) => l.getClientRects().length > 0, optional = (l) => /\(optional\)/.test(l.querySelector('.x-lb')?.textContent || '');
  function scope(b) { let p = b; while (p && !p.matches('.wx')) { p = p.parentElement; if (p && [...p.querySelectorAll('.x-in')].some((l) => inp(l) && show(l))) return p; } return null; }
  // what is wrong with one field, or nothing
  function wrong(l, W) {
    const i = inp(l), v = i.value.trim(), k = key(l), low = k.toLowerCase(), no = !v;
    if (AR.test(k)) return no ? 'هذا الحقل مطلوب' : '';
    if (WORD.test(k)) return '';
    if (/email|send bills to/.test(low)) return no ? 'Write an email' : MAIL.test(v) ? '' : 'This email is not complete';
    if (/new password|create a password/.test(low) || (i.type === 'password' && /create/i.test(i.placeholder))) return no ? 'Write a password' : PW.every((r) => r[1](v)) ? '' : 'Use 8 letters or more, a number and a capital letter';
    if (/openai key/.test(low)) return no ? 'Paste your key' : /^sk-/.test(v) ? '' : 'An OpenAI key starts with sk-';
    if (i.type === 'password') return no ? 'Write your password' : '';
    if (/card number/.test(low)) return no ? 'Write the card number' : v.replace(/\D/g, '').length === 16 ? '' : 'The card number has 16 digits';
    if (low === 'date') { const m = /^(\d\d) ?\/ ?(\d\d)$/.exec(v); return no ? 'Write the date' : !m || +m[1] < 1 || +m[1] > 12 ? 'Write it as MM / YY' : +m[2] * 12 + +m[1] < 26 * 12 + 11 ? 'This card has ended' : ''; }
    if (low === 'code') return no ? 'Write the code' : /^\d{3,4}$/.test(v) ? '' : 'The code has 3 digits';
    if (/^(people now|people next year|how many|seats)$/.test(low)) { if (!/^\d+$/.test(v) || +v < 1) return 'Write a number'; const left = /(\d+) left/.exec(W.querySelector('.x-opt.x-on')?.textContent || ''); return low === 'how many' && left && +v > +left[1] ? `Only ${left[1]} left` : ''; }
    if (/address/.test(low) || (i.closest('.x-win,.wx')?.dataset.addr)) return /^[a-z0-9-]+$/.test(v) ? '' : 'Use small letters, numbers and dashes';
    if (!no) return '';
    if (i.dataset.pk) return i.dataset.pk === 'time' ? 'Pick a time' : 'Pick a day';
    return /name|which tool/.test(low) ? 'Write a name' : /backup code|reference/.test(low) ? 'Write the code' : 'Write a few words';
  }
  function mark(l, t) {
    const i = inp(l); l.classList.add('x-bad'); let e = l.querySelector(':scope>.x-er'); if (!e) { e = document.createElement('span'); e.className = 'x-er'; l.append(e); } e.textContent = t; e.setAttribute('role', 'alert'); i.setAttribute('aria-invalid', 'true'); play(e, [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], 240);
  }
  function clean(l) { if (!l) return; l.classList.remove('x-bad'); l.querySelector(':scope>.x-er')?.remove(); inp(l)?.removeAttribute('aria-invalid'); }
  function check(W) {
    const F = [...W.querySelectorAll('.x-in')].filter((l) => inp(l) && show(l)); let first = null;
    F.forEach((l) => { const t = optional(l) && !inp(l).value.trim() ? '' : wrong(l, W); if (t) { mark(l, t); first ??= l; } else if (l.classList.contains('x-bad')) clean(l); });
    if (first) { const i = inp(first); let sc = first.parentElement; while (sc && sc !== ph && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement; if (sc && sc !== ph) { const r = first.getBoundingClientRect(), q = sc.getBoundingClientRect(), k = r.height / (first.offsetHeight || 1); if (r.top < q.top + 30 || r.bottom > q.bottom - 90) sc.scrollBy({ top: (r.top - q.top) / k - 60, behavior: 'smooth' }); } if (!i.readOnly) i.focus({ preventScroll: true }); if (navigator.vibrate) try { navigator.vibrate(30); } catch { /* not allowed here */ } }
    return !first;
  }

  // ---- the message says what was typed, not a sample
  const first0 = new WeakMap(), bare = (v) => v.replace(/ \d{4}$/, '').replace(/^Today, /, '');
  function chips() { ph.querySelectorAll('.wx .x-tg:not(.pwno):not(.x-ok)').forEach((c) => { if (PW.some((x) => c.textContent.includes(x[0]))) c.classList.add('pwno'); }); }
  function remember() { chips(); ph.querySelectorAll('.wx .x-in').forEach((l) => { const i = inp(l); if (i && !first0.has(i)) first0.set(i, i.value); }); ph.querySelectorAll('.wx .x-in>b').forEach((b) => { if (!first0.has(b)) first0.set(b, b.textContent); }); words(); }
  function said(b, W) { let g = b.dataset.go; const k = g.indexOf('!'); if (k < 0) return; let t = g.slice(k); [...W.querySelectorAll('.x-in')].forEach((l) => { const i = inp(l) || l.querySelector(':scope>b'); if (!i) return; const a = bare(first0.get(i) || ''), z = bare(i.tagName === 'B' ? i.textContent : i.value.trim()).replace(/[!~]/g, ''); if (a.length > 1 && z && a !== z) t = t.split(a).join(z); }); b.dataset.go = g.slice(0, k) + t; }

  // ---- type the word, then the red button wakes up
  const NEXT = { '5.7': 'list!Personal data deleted', '12.3': 'me', '15.1': 'done' };
  function words() {
    ph.querySelectorAll('#over .wx .x-in,.wpass .x-in').forEach((l) => { const m = WORD.exec(lab(l)); if (!m) return; const W = l.closest('.x-win') || l.closest('.wx'), b = W.querySelector('.x-b.x-r'); if (!b || /…/.test(b.textContent)) return; const tk = W.querySelector('[data-tk]:not(.x-lock)'), ok = inp(l).value.trim() === m[1].trim() && (!tk || tk.classList.contains('x-on')); if (b.disabled === !ok && b.dataset.word) return; b.dataset.word = 1; b.disabled = !ok; b.classList.toggle('x-off', !ok); const g = NEXT[WEB.now()?.id]; if (g) { b.dataset.a = 'w'; b.dataset.go = g; } });
  }
  // monitoring: the whole sentence, not one word
  function sentence() { if (WEB.now()?.id !== '13.2') return; const W = [...ph.querySelectorAll('#over .x-win')].pop(), i = W && [...W.querySelectorAll('input,textarea')].find((x) => /type it here/i.test(x.placeholder)), b = W?.querySelector('.x-b.x-p'); if (!i || !b || /…/.test(b.textContent)) return; const ok = i.value.trim().replace(/\.$/, '').toLowerCase() === 'i will tell my team that monitoring is on'; if (b.disabled === !ok) return; b.disabled = !ok; b.classList.toggle('x-off', !ok); if (ok) { b.dataset.a = 'w'; b.dataset.go = 'done'; } }
  function rules(i) { const W = i.closest('.x-win,.wx'); if (!W || i.type !== 'password' || /current/i.test(key(i.closest('.x-in')))) return; W.querySelectorAll('.x-tg').forEach((c) => { const r = PW.find((x) => c.textContent.includes(x[0])); if (r) { const y = r[1](i.value); c.classList.toggle('x-ok', y); c.classList.toggle('pwno', !y); } }); }

  function may(b) {
    if (!b?.matches?.('.wx button.x-p') || b.disabled || !b.dataset.go || b.closest('.x-sg')) return true; const g = b.dataset.go, id = WEB.now()?.id; if (/^(x|bk)$/.test(g) || /^2\.13/.test(g) || SKIP.includes(id) || /^(Cancel|Back|Keep|Not now)/.test(b.textContent.trim())) return true;
    const W = scope(b); if (!W) return true; if (!check(W)) return false; said(b, W); if (typeof RESULT !== 'undefined') RESULT.commit(W); const t = top_(); if (t) t.dirty = false; return true;
  }
  const w2 = on.w; on.w = (ev, el) => { free = performance.now() + 900; if (may(el)) w2(ev, el); };
  addEventListener('input', (e) => {
    const i = e.target; if (!i.matches?.(FLD) || !i.closest('#phone')) return; clean(i.closest('.x-in.x-bad')); i.closest('.fld.bad')?.classList.remove('bad'); ph.querySelectorAll('.fer').forEach((x) => x.remove()); rules(i); words(); sentence();
    const l = i.closest('.x-in'); if (l && /how many/i.test(key(l))) { const s = [...(l.closest('.x-win')?.querySelectorAll('.x-p span') || [])].find((x) => /^Give \d* ?credits/.test(x.textContent)); if (s) s.textContent = `Give ${i.value.trim() || 0} credits`; }
    if (!i.closest('.x-srch') && !/search|^find/i.test(i.placeholder || '') && !WORD.test(l ? lab(l) : '')) { const t = i.closest('#over') ? top_() : i.closest('.wx') ? pageTop() : null; if (t && t.kind !== 'dialog') t.dirty = i.value !== (first0.get(i) ?? ''); }
  });
  addEventListener('click', (e) => { if (e.target.closest?.('.wx [data-tk]')) setTimeout(words, 0); });
  let w = 0; new MutationObserver(() => { if (!w) w = requestAnimationFrame(() => { w = 0; remember(); }); }).observe(ph, { subtree: true, childList: true });

  // ---- the app's own small forms: the fault sits on the field, not over the button
  const NEED = ['Give it a name', 'Write what needs doing', 'Write the message first', 'Write what you need'], sn0 = snack;
  snack = function (t, ...a) { if (NEED.includes(t)) { const f = [...($('#over .ov:last-child')?.querySelectorAll('.fld') || [])].find((x) => x.querySelector('input,textarea') && !x.querySelector('input,textarea').value.trim()); if (f) { f.classList.add('bad'); ph.querySelectorAll('.fer').forEach((x) => x.remove()); f.insertAdjacentHTML('afterend', `<p class="fer" role="alert">${esc(t)}</p>`); const i = f.querySelector('input,textarea'); i.focus({ preventScroll: true }); play(f, [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 320); return; } } return sn0(t, ...a); };

  // ---- leave with something typed: ask once. Cancel is a choice, so it never asks
  addEventListener('pointerdown', (e) => { if (e.target.closest?.('#phone button') && !e.target.closest('.scrim,#gest,.bar [data-a="back"],.x-bar [data-a="back"],[aria-label="Back"]')) free = performance.now() + 900; }, true);
  const dirty = () => { const t = top_(); return !!t && t.kind !== 'dialog' && !!t.dirty; };
  function ask() { dialog(() => `<h2>Leave without saving?</h2><p>What you typed will be lost.</p><div class="row">${btn('Leave', 'fleave', 'text sm')}${btn('Keep editing', 'fkeep', 'cta sm')}</div>`); }
  const b0 = back; on.fkeep = () => b0(); on.fleave = () => { b0(); const t = top_(); if (t) t.dirty = false; setTimeout(b0, 120); };
  back = function () { if (!(typeof IME !== 'undefined' && IME.open) && performance.now() > free && dirty()) { ask(); return true; } return b0(); };
  const d0 = DR.sheet.end; DR.sheet.end = function (g, ...a) { if (dirty() && (Math.max(0, g.dy) > 120 || g.vy > .6)) { const f = g.del.style.transform; g.del.style.transform = ''; play(g.del, [{ transform: f }, { transform: 'none' }], 300); ask(); return; } return d0.call(this, g, ...a); };

  // ---- 3.9 in the list beside the phone: each fault on a real form
  const X = WEB.X, fill = (n, v) => { const l = [...ph.querySelectorAll('.wx .x-in')].filter(inp).find((x) => key(x) === n); if (l) { inp(l).value = v; inp(l).dispatchEvent(new Event('input', { bubbles: true })); } return l; }, press = () => { const W = [...ph.querySelectorAll('.wx')].pop(); check(W.querySelector('.x-win') || W); document.activeElement?.blur?.(); };
  const SH = { empty: ['Nothing filled in', '5.9', 'new', () => { fill('Full name', ''); fill('Work email', ''); press(); }], mail: ['Email not complete', '5.1', 'form', () => { fill('Email', 'alex@studio'); press(); }], card: ['Card', '2.10', 'pay', () => { fill('Card number', '4242 4242 4242'); fill('Date', '02 / 25'); fill('Code', '12'); press(); }], pass: ['New password, still weak', '12.12', 'pw', () => { fill('Current password', 'Desk1234'); fill('New password', 'desk12345'); press(); }], good: ['New password, good', '12.12', 'pw', () => { fill('Current password', 'Desk1234'); fill('New password', 'Desk12345'); }], much: ['More than is left', '10.3', 'give', () => { fill('How many', '60'); press(); }], word: ['Word not typed yet', '12.3', 'ask', () => {}], typed: ['Word typed', '12.3', 'ask', () => { fill('Type TURN OFF', 'TURN OFF'); }], leave: ['Leave without saving?', '5.9', 'new', () => { fill('Full name', 'Alex Moore'); ask(); }] };
  WEB.S('3.9', 'Forms: what can be wrong', 'Home', Object.entries(SH).map(([k, v]) => `${k}:${v[0]}`).join('|'), (s) => X[SH[s][1]].f(SH[s][2]).replace(/data-go="(?!(?:x|bk)["!])([a-z]\w*)/g, `data-go="${SH[s][1]}:$1`));
  WEB.HOSTS['3.9'] = (s) => { const h = WEB.HOSTS[SH[s][1]]; return typeof h === 'function' ? h(SH[s][2]) : h; };
  X['3.9'].pre = (s) => setTimeout(() => { if (WEB.now()?.id === '3.9' && WEB.now().st === s) SH[s][3](); }, 420);
  remember(); return { check, wrong, clean };
})();
