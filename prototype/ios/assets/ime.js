// The keyboard. Android draws the real one: what matters here is what our screens do when it opens.
// Rules: the tab bar goes under it, pages and sheets end above it, the field you type in stays in view, the first Back only closes the keyboard.
// In Compose: Modifier.imePadding(), BringIntoViewRequester, KeyboardOptions(keyboardType, imeAction), KeyboardActions.
const IME = (() => {
  const ph = $('#phone'), box = document.createElement('div'); box.id = 'ime'; box.setAttribute('aria-hidden', 'true'); box.dir = 'ltr'; box.dataset.noar = ''; ph.insertBefore(box, $('#gest'));
  const H = 292, FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]),textarea';
  const sv = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = { shift: sv('<path d="M12 4l7 8h-4v7H9v-7H5z"/>'), del: sv('<path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>'), enter: sv('<path d="M20 6v6H5M9 8l-4 4 4 4"/>'), next: sv('<path d="M4 12h15M13 6l6 6-6 6"/>'), done: sv('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), send: sv('<path d="M4 5l17 7-17 7 3-7zM7 12h7"/>'), search: sv('<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>'), globe: sv('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>'), mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11.500a6 6 0 0 0 12 0M12 17.500V21"/>'), emoji: sv('<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14c1.600 2.600 5.400 2.600 7 0M9.200 9.600v.4M14.800 9.600v.4"/>') };
  // in Arabic the keys are Arabic; the globe changes to the other language and back
  let other = false; const AR = () => !!(window.Ar && window.Ar.is), arK = () => kind === 'text' && AR() !== other, say = (t) => (AR() ? window.Ar.tr(t) : t);
  const DO = { enter: 'New line', next: 'Next', done: 'Done', send: 'Send', search: 'Search' }; // the word on the key, for a screen reader
  const EMO = [...'😀😂🥲😊😍🤔😅😎🙏👍👏🙌💪👋🎉❤️🔥✅⭐☕🚀📌💡📎📅⏰🏠🍕'.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu)].map((m) => m[0]);
  let emo = false, el = null, kind = 'text', up = false, sym = false, open = false, last = null, rep = 0;

  const label = (e) => ((e.labels?.[0]?.textContent || '') + ' ' + (e.placeholder || '') + ' ' + (e.getAttribute('aria-label') || '')).toLowerCase();
  const kindOf = (e) => { const l = label(e), m = e.dataset.im || e.getAttribute('inputmode') || e.type; if (e.type === 'password') return 'pass'; if (/numeric|decimal|tel|number/.test(m) || (/how many|seats|card number|phone|security code|cvc|amount|budget|6 digits|mm ?\/ ?yy|000|كم |عدد |المقاعد|رقم البطاقة|رقم الهاتف|رمز الأمان|المبلغ|الميزانية|6 أرقام/.test(l) && !/company code|رمز الشركة/.test(l))) return 'num'; if (m === 'email' || /e-?mail|البريد الإلكتروني|بريد العمل/.test(l) || /\S@\S/.test(e.value)) return 'mail'; if (m === 'url' || /web address|website|^link|\blink$|عنوان الويب|^موقع إلكتروني|^الرابط|^رابط/.test((e.labels?.[0]?.querySelector('.x-lb')?.textContent || '').trim().toLowerCase())) return 'url'; return 'text'; };
  const seen = (e) => e.isConnected && e.getClientRects().length && !e.disabled && !e.readOnly;
  const home = (e) => e.closest('.sheet,.dialog,.page,#shade,#lock') || ph;
  const nextOf = (e) => { if (e.closest('.x-srch,.cmp,.x-cmpo')) return null; const L = [...home(e).querySelectorAll(FIELD)].filter((x) => seen(x) && !x.closest('.x-srch')); return L[L.indexOf(e) + 1] || null; };
  const actOf = (e) => { if (e.tagName === 'TEXTAREA') return 'enter'; const a = e.dataset.enter || ''; if (/^(send|nrsend|hsend)/.test(a) || e.closest('.x-cmpo')) return 'send'; if (e.closest('.x-srch') || /^(srch|oq)$/.test(e.id) || /^(search|بحث)/.test(label(e).trim())) return 'search'; if (a) return 'done'; return nextOf(e) ? 'next' : 'done'; };

  const key = (k, t, c) => `<button tabindex="-1" type="button" data-k1="${esc(k)}" class="${c || ''}">${t ?? esc(k)}</button>`, rowOf = (s) => [...s].map((c) => key(up ? c.toUpperCase() : c)).join('');
  function draw() {
    if (!el) return; const A = actOf(el), go = key('go', IC[A], 'go' + (AR() && /next|send|enter/.test(A) ? ' fl' : '')), del = key('del', IC.del, 'fn');
    if (kind === 'num') { box.innerHTML = `<div class="kd">${key('go', say(DO[A] === 'New line' ? 'Done' : DO[A]), '')}</div><div class="kn">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'].map((c) => (c === 'del' ? key('del', IC.del, 'fn') : key(c, c, c === '.' ? 'fn' : ''))).join('')}</div>`; return; }
    if (emo) { box.innerHTML = `<div class="ke">${EMO.map((c) => key(c)).join('')}</div><div class="kr">${key('emo', 'ABC', 'fn w')}${key(' ', 'English', 'sp')}${del}${go}</div>${foot()}`; return; }
    const S1 = ['1234567890', '-/:;()$&@"', '.,?!\''], A1 = arK(), T1 = A1 ? ['ضصثقفغعهخحج', 'شسيبلاتنمكط', 'ذءؤرىةوزظد'] : ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], R1 = sym ? S1 : T1;
    const side = kind === 'mail' ? key('@') : kind === 'url' ? key('/') : key('emo', emo ? 'ABC' : IC.emoji, 'fn');
    box.innerHTML = `${kind === 'pass' && !sym ? `<div class="kr">${rowOf('1234567890')}</div>` : `<div class="ks">${hints().map((w) => key('w:' + w, esc(w))).join('')}</div>`}<div class="kr">${rowOf(R1[0])}</div><div class="kr ${sym || A1 ? '' : 'mid'}">${rowOf(R1[1])}</div><div class="kr">${sym ? key('%', '%', 'fn') : A1 ? '' : key('up', IC.shift, 'fn' + (up ? ' lit' : ''))}${rowOf(R1[2])}${del}</div><div class="kr">${key('sym', sym && A1 ? 'أ ب ت' : sym ? 'ABC' : '123', 'fn w')}${side}${key(' ', kind === 'mail' || kind === 'url' ? '' : A1 ? 'العربية' : 'English', 'sp' + (A1 ? ' ar' : ''))}${kind === 'mail' || kind === 'url' ? key('.com', '.com', 'fn w') : ''}${kind === 'mail' || kind === 'url' ? key('.') : ''}${go}</div>${foot()}`;
  }
  const foot = () => `<div class="kf"><button tabindex="-1" type="button" data-k1="globe">${IC.globe}</button><button tabindex="-1" type="button" data-k1="mic" class="${talk ? 'tk' : ''}">${IC.mic}</button></div>`;
  // speaking instead of typing: the words come one by one
  let talk = 0; const speak = () => { if (talk) { clearInterval(talk); talk = 0; draw(); return; } const w = (arK() ? 'أشوفك النهارده الساعة اتنين' : 'See you at two today').split(' '); talk = setInterval(() => { if (!el || !w.length) { clearInterval(talk); talk = 0; if (el) draw(); return; } put((el.value && !/\s$/.test(el.value) ? ' ' : '') + w.shift()); }, 320); draw(); };
  // words that finish what you started: people, projects, everyday words
  const WORDS = () => [...new Set([...Object.values(P).flatMap((p) => String(p.n || '').split(' ')), ...'the this that thanks today tomorrow meeting message morning please project page ready review room send share should soon start task team time update week when where will work check design done file good great'.split(' ')])];
  const WA = () => [...new Set([...Object.values(P).flatMap((p) => say(String(p.n || '')).split(' ')), ...'أهلًا شكرًا النهارده بكرة الاجتماع الاجتماعات رسالة صباح تمام مشروع موقع صفحة جاهز جاهزة مراجعة غرفة ابعت ممكن مهمة مهام فريق وقت تحديث الأسبوع امتى فين هنشتغل شغل تصميم ملف كويس الساعة التسليم'.split(' ')])];
  const hints = () => { if (kind !== 'text' || !el) return []; const w = (el.value.slice(0, el.selectionStart ?? el.value.length).match(/[A-Za-z]{2,}$|[\u0621-\u064A]{2,}$/) || [''])[0]; if (!w) return []; const l = w.toLowerCase(); return (/[a-z]/.test(l) ? WORDS() : WA()).filter((x) => x.toLowerCase().startsWith(l) && x.length > w.length).slice(0, 3); };
  const caps = () => { if (el?.getAttribute('autocapitalize') === 'characters' || (el && /type (delete|turn off)/.test(label(el)))) return true; if (kind !== 'text' || !el || actOf(el) === 'search') return false; const b = el.value.slice(0, el.selectionStart ?? el.value.length); return !b || /[.!?]\s$|\n$/.test(b); };

  function put(t, cut) { if (!el) return; let a = el.value.length, b = a; try { if (el.selectionStart != null) { a = el.selectionStart; b = el.selectionEnd; } } catch { /* email fields have no caret position */ } if (cut) a = Math.max(0, a === b ? a - cut : a); let v = el.value.slice(0, a) + t + el.value.slice(b); if (el.maxLength > 0 && v.length > el.maxLength) return; const s = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set; s.call(el, v); try { el.setSelectionRange(a + t.length, a + t.length); } catch { /* same */ } el.dispatchEvent(new InputEvent('input', { bubbles: true, data: t, inputType: t ? 'insertText' : 'deleteContentBackward' })); }
  function go() { const A = actOf(el); if (A === 'enter') { put('\n'); return; } if (el.dataset.enter) { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return; } if (A === 'next') { nextOf(el).focus(); return; } if (A === 'send') { home(el).querySelector('.x-cmpo .x-b.x-p,.x-cmpo [data-go]')?.click(); return; } hide(); }
  function tap(k) {
    if (k === 'hide') { hide(); return; } if (k === 'mic') { speak(); return; } if (k === 'emo') { emo = !emo; draw(); return; } if (k === 'globe') { other = !other; sym = false; draw(); return; } if (k === 'go') { go(); if (el) { up = caps(); draw(); } return; } if (k === 'up') { up = !up; draw(); return; } if (k === 'sym') { sym = !sym; draw(); return; }
    if (k === 'del') put('', 1); else if (k.startsWith('w:')) { const w = (el.value.slice(0, el.selectionStart ?? el.value.length).match(/[A-Za-z]+$|[\u0621-\u064A]+$/) || [''])[0]; put(k.slice(2) + ' ', w.length); } else put(k);
    if (!el) return; up = caps(); draw();
  }
  box.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); const b = e.target.closest('[data-k1]'); if (!b) return; const k = b.dataset.k1; b.classList.add('dn'); clearInterval(rep); tap(k); const n = [...box.querySelectorAll('[data-k1]')].find((x) => x.dataset.k1 === k); n?.classList.add('dn'); setTimeout(() => n?.classList.remove('dn'), 110); if (k === 'del') { let w = 0; rep = setInterval(() => { if (++w > 6) put('', 1); }, 70); } });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => box.addEventListener(t, () => clearInterval(rep))); ['mousedown', 'click', 'touchstart'].forEach((t) => box.addEventListener(t, (e) => { e.preventDefault(); e.stopPropagation(); }));

  // the field stays in view above the keyboard and above a fixed row of buttons
  const scroller = (e) => { for (let p = e.parentElement; p && p !== ph; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p; return null; };
  function keepSeen() { if (!el) return; const s = scroller(el);
    // the browser pushes whole pages up to show a field. Only the list may move, never the sheet or the phone
    for (let p = el.parentElement; p; p = p === ph ? null : p.parentElement) if (p !== s && p.scrollTop && !/auto|scroll/.test(getComputedStyle(p).overflowY)) p.scrollTop = 0;
    if (!s) return; const k = ph.getBoundingClientRect().width / 412, b = (el.closest('.x-in,.fld,.x-srch') || el).getBoundingClientRect(), v = s.getBoundingClientRect(); let end = Math.min(v.bottom, box.getBoundingClientRect().top); for (const f of home(el).querySelectorAll('.foot2,.x-foot,.x-bs.x-eq')) { if (f.contains(el)) continue; const r = f.getBoundingClientRect(); if (r.height && /sticky|absolute/.test(getComputedStyle(f).position) && r.top > v.top + 80 * k) end = Math.min(end, r.top); } const lo = b.bottom + 12 * k - end, hi = b.top - 12 * k - v.top; if (lo > 0) s.scrollTop += Math.min(lo, Math.max(0, hi)) / k; else if (hi < 0) s.scrollTop += hi / k; }
  function glide(f) { const t = performance.now(), s = el && home(el).matches('.p-thread,.p-dina') ? scrollBody(home(el)) : null; let h = s?.clientHeight; const stepF = () => { if (s) { s.scrollTop += h - s.clientHeight; h = s.clientHeight; } f?.(); if (performance.now() - t < 330) requestAnimationFrame(stepF); }; stepF(); }
  const scrollBody = (p) => p.querySelector('.body');

  function show(e) { const was = open; if (el !== e) try { if (e.value && !e.selectionStart && !e.selectionEnd) e.setSelectionRange(e.value.length, e.value.length); } catch { /* email fields have no caret position */ } el = e; kind = kindOf(e); sym = false; emo = false; up = caps(); open = true; ph.style.setProperty('--kb', H + 'px'); draw(); ph.classList.toggle('kbo', !!e.closest('#over')); if (was) { keepSeen(); return; } void box.offsetHeight; ph.classList.add('kb'); glide(keepSeen); }
  function hide() { if (!open) return; const e = el; clearInterval(rep); const pg = e?.isConnected ? home(e) : null; open = false; ph.classList.remove('kb', 'kbo'); if (pg?.matches('.p-thread,.p-dina')) { const s = scrollBody(pg); let h = s?.clientHeight; const t = performance.now(), f = () => { s.scrollTop -= s.clientHeight - h; h = s.clientHeight; if (performance.now() - t < 330) requestAnimationFrame(f); }; if (s) f(); } el = null; if (e && document.activeElement === e) e.blur(); }

  const mine = (e) => e?.matches?.(FIELD) && ph.contains(e) && !e.disabled && !e.readOnly && !e.closest('.skz');
  addEventListener('focusin', (e) => { if (mine(e.target)) show(e.target); });
  addEventListener('focusout', () => setTimeout(() => { if (open && !mine(document.activeElement)) hide(); }, 0));
  // a tap on a button keeps the keyboard, so nothing moves away under the finger
  addEventListener('mousedown', (e) => { if (open && ph.contains(e.target) && !e.target.closest(FIELD + ',label')) e.preventDefault(); }, true);
  // the box slides up while the finger is still down, so the tap can end on something else: what counts is where it began
  let from = null; addEventListener('pointerdown', (e) => { from = e.target; }, true);
  addEventListener('click', (e) => { if (!open || !ph.contains(e.target) || box.contains(e.target)) return; if (from && (box.contains(from) || from.closest?.(FIELD + ',label'))) return; const t = e.target.closest('button,a,label,[data-a],[data-go],' + FIELD); if (!t || (t.matches('button') && t.dataset.a === 'back')) { const a = t ? 0 : 1; if (a) hide(); else { open = false; ph.classList.remove('kb', 'kbo'); el?.blur(); el = null; } } }, true);
  // gone with its page, or something opened over it
  setInterval(() => { if (!open) return; if (!mine(document.activeElement)) { hide(); return; } const o = [...ph.querySelectorAll('#over>.ov')].pop(); if (o && !o.contains(el) && !el.closest('#shade,#lock')) hide(); else if (el !== document.activeElement) show(document.activeElement); }, 160);
  // on a real phone its own keyboard stays closed, this one is used
  if (matchMedia('(pointer:coarse)').matches) { const f = () => ph.querySelectorAll(FIELD).forEach((e) => { if (e.inputMode !== 'none') { e.dataset.im = e.getAttribute('inputmode') || ''; e.inputMode = 'none'; } }); new MutationObserver(f).observe(ph, { subtree: true, childList: true }); f(); }
  addEventListener('input', () => { if (open && !rep) draw(); });
  return { show, hide, tap, get open() { return open; }, get kind() { return kind; }, get act() { return el && actOf(el); }, H };
})();
