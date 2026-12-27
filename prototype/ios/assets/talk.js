// What the screen reader (TalkBack) says. One place: it reads the finished screen and adds names, roles and states.
// In Compose the same words go into semantics { }: contentDescription, role, stateDescription, paneTitle, liveRegion, heading().
const TALK = (() => {
  const ph = document.querySelector('#phone'), all = (s) => ph.querySelectorAll(s), set = (e, k, v) => { if (v == null) { if (e.hasAttribute(k)) e.removeAttribute(k); } else if (e.getAttribute(k) !== String(v)) e.setAttribute(k, v); };
  const words = (e) => { let t = ''; if (e) for (const n of e.childNodes) { if (n.nodeType === 3) t += n.data; else if (n.nodeType === 1 && n.getAttribute('aria-hidden') !== 'true' && n.tagName !== 'svg') t += ' ' + words(n); } return t.replace(/\s+/g, ' ').trim(); };
  const on = (e) => e.classList.contains('on') || e.classList.contains('x-on');
  const ICON = { close: 'Close', delete: 'Delete', more_vert: 'More', add: 'Add', remove: 'Less', arrow_back: 'Back', chevron_right: 'Next', chevron_left: 'Back', play_arrow: 'Play', pause: 'Pause', search: 'Search', edit: 'Edit', mic: 'Microphone', call: 'Call', videocam: 'Video', send: 'Send', download: 'Download', content_copy: 'Copy', refresh: 'Try again', expand_more: 'Open', expand_less: 'Close', check: 'Done' };
  // the title of the row a small control sits in
  const COLOR = { butter: 'Yellow', lilac: 'Purple', sky: 'Blue', mint: 'Green', peach: 'Peach', lime: 'Lime', cloud: 'Grey', coral: 'Coral' };
  const row = (e) => { for (let p = e.parentElement, i = 0; p && p !== ph && i < 4; p = p.parentElement, i++) { const t = p.querySelector('.lt>b,.x-m>strong,.x-m strong,.x-t1,:scope>strong,:scope>b,h2,h3'); if (t && !e.contains(t)) return words(t); } return ''; };
  const pick = (e, role, key) => { set(e, 'role', role); set(e, key, on(e)); };
  function run() {
    // chosen or not
    all('.x-sg').forEach((g) => { set(g, 'role', 'tablist'); g.querySelectorAll(':scope>button').forEach((e) => pick(e, 'tab', 'aria-selected')); });
    all('.x-opts').forEach((g) => { const many = g.querySelector('.x-ck,.x-ckb'); set(g, 'role', many ? 'group' : 'radiogroup'); g.querySelectorAll('.x-opt').forEach((e) => pick(e, many ? 'checkbox' : 'radio', 'aria-checked')); });
    all('.x-opt').forEach((e) => { if (!e.closest('.x-opts')) pick(e, 'radio', 'aria-checked'); });
    all('.chip:not([role]),.rc,.wk>button').forEach((e) => set(e, 'aria-pressed', on(e)));
    all('.x-sw,.switch').forEach((e) => { if (e.tagName !== 'BUTTON') return; pick(e, 'switch', 'aria-checked'); const a = e.getAttribute('aria-label'); if (!a || a === 'On or off') set(e, 'aria-label', row(e) || 'On or off'); });
    all('button.ck,button.x-ck').forEach((e) => { pick(e, 'checkbox', 'aria-checked'); const a = e.getAttribute('aria-label'); if (!words(e) && (!a || a === 'Done')) set(e, 'aria-label', ['Done', row(e)].filter(Boolean).join(': ')); });
    // things you can press that are not buttons
    all('div[data-a]:not([role]),span[data-a]:not([role]),div[data-go]:not([role]),span[data-go]:not([role])').forEach((e) => { if (e.matches('.ov')) return; set(e, 'role', 'button'); if (!e.matches('.scrim,.shx')) set(e, 'tabindex', 0); });
    all('.scrim,.shx').forEach((e) => set(e, 'aria-label', 'Close'));
    all('.crd').forEach((e) => set(e, 'aria-label', `${words(e)} Dina credits`)); all('.need').forEach((e) => { const h = e.querySelector('h1'), n = words(e.querySelector('.cnt')); if (h && n) set(h, 'aria-label', `${n} ${words(h)}`); });
    all('button[data-n]').forEach((e) => set(e, 'aria-label', +e.dataset.n < 0 ? 'Less' : 'More'));
    all('button[style*="background:var(--"]').forEach((e) => { const c = COLOR[(/background:var\(--(\w+)\)/.exec(e.getAttribute('style')) || [])[1]]; if (c && !words(e)) { set(e, 'aria-label', c); set(e, 'aria-pressed', /box-shadow/.test(e.getAttribute('style'))); } });
    // buttons with only an icon
    all('button:not([aria-label]),[role=button]:not([aria-label])').forEach((e) => { if (words(e) || e.querySelector('img[alt]:not([alt=""])')) return; const w = e.querySelector('.ic,.xi')?.textContent.trim(), n = ICON[w] || (w || '').replace(/_/g, ' '), r = row(e); if (n) e.dataset.named = ''; if (n) set(e, 'aria-label', w === 'close' && e.closest('.x-r,.x-sub,.x-ro') && r ? `Remove ${r}` : n); });
    all('input:not([aria-label]),textarea:not([aria-label]),select:not([aria-label])').forEach((e) => { if (words(e.labels?.[0]) || e.placeholder) return; const b = e.closest('label,.x-in,.x-srch,.fld') || e.parentElement; set(e, 'aria-label', e.closest('.x-srch') ? 'Search' : words(b.querySelector('.x-lb')) || words(b.previousElementSibling) || row(e) || 'Text'); });
    // sheets, dialogs and pages say their title when they open; the page behind stays quiet
    const T = 'h1,h2,h3,.x-wh1 strong,.lt>b,strong';
    all('.sheet,.dialog').forEach((e) => { if (!e.hasAttribute('role')) set(e, 'role', 'dialog'); set(e, 'aria-modal', true); set(e, 'aria-label', e.querySelector('.osg') ? 'People and rooms' : words(e.querySelector(T)) || words(e).slice(0, 60) || 'Loading'); });
    all('.page').forEach((e) => { const h = e.querySelector('h1,.bt>b,h2'); set(e, 'role', 'region'); set(e, 'aria-label', words(h) || { office: 'Office', call: 'Call', search: 'Search' }[(e.className.match(/(?:t|p)-(\w+)/) || [])[1]] || words(e.querySelector('strong,b')) || (e.querySelector('.loader') ? 'Loading' : 'The Five')); });
    all('.bt>b').forEach((e) => { if (words(e)) { set(e, 'role', 'heading'); set(e, 'aria-level', 1); } });
    const ov = [...all('#over .ov,#sys .ov,.ov')].some((e) => e.isConnected && e.getClientRects().length); ['#views', '#nav', '#dock'].forEach((s) => { const e = ph.querySelector(s); if (e) set(e, 'aria-hidden', ov ? true : null); });
    // spoken by themselves
    const sn = ph.querySelector('#snack'); if (sn) { set(sn, 'role', 'status'); set(sn, 'aria-live', 'polite'); }
    all('.off:not(.oload):not(.ohud):not(.x-off),.wpass:not(.w-dock)').forEach((e) => { if (e.tagName === 'DIV') set(e, 'role', 'status'); }); all('.x-er,.x-in .er,.err').forEach((e) => set(e, 'role', 'alert'));
    all('.oload').forEach((e) => set(e, 'aria-hidden', e.classList.contains('off') ? true : null));
    // the 3D office is a picture. Walking works from the list: People, then Walk over
    const w = ph.querySelector('.world'); if (w) { set(w, 'role', 'img'); set(w, 'aria-label', `Office floor, ${words(ph.querySelector('[data-t=incount]')) || 'loading'}`); } all('.stick').forEach((e) => set(e, 'aria-hidden', true)); all('.opill').forEach((e) => set(e, 'aria-label', `${words(e)}. People and rooms`));
  }
  let q = 0; const soon = () => { if (!q) q = setTimeout(() => { q = 0; run(); }, 120); };
  new MutationObserver((L) => { if (L.some((m) => !m.target.closest?.('.figs,.gmap,.ohud .stick'))) soon(); }).observe(ph, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-label', 'aria-checked', 'aria-selected', 'aria-pressed', 'role'] }); run();
  return { run, words };
})();
