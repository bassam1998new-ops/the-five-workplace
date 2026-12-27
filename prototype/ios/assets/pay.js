// Paying. The app shows plans, prices, VAT and bills in full. Money and cards are handled in the web app only.
// "Pay on the web" opens it, signed in, at the same plan. When the person is back the app asks the server: paid goes on, not paid says so.
{
  const DONE = { '1.1': '1.1:paid', '2.3': '4.15', '2.5': '2.5:done', '2.12': '2.12:done', '2.13': '2.13:list', '2.14': '2.14:card', '2.15': '2.15:bill', '2.11': '2.11:hana', '25.3': '25.4:done', '25.5': '25.5:done' }, MID = ['go', 'wait', 'nofin', 'no'];
  // the page under each window: the plans before paying, the paid plan after
  { const h0 = WEB.HOSTS['2.10']; WEB.HOSTS['2.10'] = (s) => (s === 'pay' || s === 'egypt' || s === 'nofin' ? ['2.1', 'free'] : s === 'done' ? ['2.1', 'team'] : typeof h0 === 'function' ? h0(s) : h0 === undefined ? ['2.10', 'list'] : h0); }
  WEB.HOSTS['2.5'] = (s) => ['2.1', s === 'done' || s === 'in' ? 'pro' : 'team']; WEB.HOSTS['2.14'] = () => ['2.1', 'team'];
  let to = '';
  for (const id of ['2.10', '25.3']) { const it = WEB.X[id], p0 = it.pre;
    it.pre = (s) => { const w = WEB.now();
      if (s === 'go' && w && !(['2.10', '25.3'].includes(w.id) && MID.includes(w.st))) to = w.id === '2.10' ? (['list', 'soon'].includes(w.st) ? '2.10:list' : '2.10:done') : DONE[w.id] || '';
      if (s === 'go' && !w) to = '1.1:paid';
      if (s === 'go' || s === 'wait') setTimeout(() => { const n = WEB.now(); if (!n || n.id !== id || n.st !== s) return; if (s === 'go') return WEB.show(id, 'wait'); const [a, b] = (to || (id === '25.3' ? '25.4:done' : '2.10:done')).split(':'); to = ''; const u = { '2.5:done': 'pro', '2.10:done': 'team' }[a + ':' + b]; if (u) WEB.show('2.1', u); WEB.show(a, b); }, 2200);
      return p0?.(s); }; }
}
