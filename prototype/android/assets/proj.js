// Projects: the list, one project, and the project parts other pages use. Styles in proj.css, prefix px-.
{
  const STG = ['Brief', 'Design', 'Build', 'Launch'], GR = { web: 'Design', hr: 'People', sal: 'People', por: 'People', dxb: 'Operations', mob: 'Engineering' };
  const PIC = { web: 'k-web', hr: 'item-key', sal: 'k-report', dxb: 'it-desk', por: 'k-email', mob: 'k-chatting' }, CH = ['k-plan', 'k-rocket', 'k-web', 'k-chatting', 'k-calendar', 'k-trophy', 'k-search', 'k-post', 'k-text', 'it-desk'];
  const picOf = (k) => pj(k)?.pic || PIC[k] || 'k-plan', num = (p) => { const m = /^(\d+) of (\d+) (.+)$/.exec(p.u || ''); return m ? { a: +m[1], b: +m[2], t: m[3] } : null; };
  // one number for a project: what is counted. The percent always comes from it.
  const pct = (p) => { const n = num(p); return n ? Math.round(n.a / n.b * 100) : p.p; };
  const fit = () => Object.values(S.pj).forEach((p) => { p.p = pct(p); }); fit();
  const stage = (id) => S.pcur[id] ?? 0, tSt = (t) => S.tst[t.id] ?? stage(t.p);
  Object.assign(S, { pvw: 'over', pbs: null });

  // progress: one piece for each thing up to 12, a wave above that
  const prog = (p) => { const n = num(p); return n && n.b <= 12 ? `<div class="px-pg" role="img" aria-label="${p.u}">${Array.from({ length: n.b }, (_, i) => `<i class="${i < n.a ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div>` : wavy(p.p / 100); };
  const img = (k, z, c = '') => `<img class="px-im ${c}" src="assets/${picOf(k)}.webp" alt="" style="--z:${z}px">`;
  const badge = (k, z = 44) => `<span class="px-bg c-${pj(k).c}" style="--z:${z}px">${img(k, Math.round(z * .72))}</span>`;
  window.pjPic = picOf; window.pjB = (k, z = 40) => badge(k, z);
  // a project as a row, for teams, reports and people
  window.pjRow = (k, o = {}) => { const p = pj(k); return li({ k: (o.k || 'pr') + k, c: 'px-rw', lead: badge(k), t: esc(p.n), s: `${p.u}, due ${p.d}`, a: `open:project:${k}`, end: `<span class="px-st ${p.late ? 'bad' : ''}">${lateT(p)}</span>` }); };

  // ---------- list ----------
  const w0 = WTB.projects; WTB.projects = () => {
    const L = seeP(); if (newCo() || !L.length) return w0();
    const g = S.pgr, star = (k) => (S.pst[k] ? 1 : 0), gs = [...new Set(L.map(([k]) => GR[k] || 'Design'))];
    const V = L.filter(([k]) => g === 'all' || (g === 'star' ? star(k) : (GR[k] || 'Design') === g)).sort((a, b) => star(b[0]) - star(a[0]) || b[1].late - a[1].late), late = V.filter(([, p]) => p.late).length;
    const card = ([k, p], i) => { const big = !i || (i === V.length - 1 && i % 2) ? 1 : 0; return `<div class="px-c c-${p.c} ${big ? 'big' : ''} in" data-k="${k}" style="--i:${i}"><button class="px-o" data-a="open:project:${k}" data-from aria-label="${esc(p.n)}"></button><div class="px-t">${img(k, big ? 84 : 60)}${p.prv ? `<span class="px-lk">${ic('lock')}</span>` : ''}${ib(star(k) ? 'star' : 'star_border', `pstar:${k}`, star(k) ? 'Remove star' : 'Star', star(k) ? 'on' : '')}</div><div class="px-n"><b>${esc(p.n)}</b><small>${p.u}</small></div>${prog(p)}<div class="px-f"><span class="${p.late > 5 ? 'hot' : ''}">${lateT(p)}</span>${big ? faces(p.team, 28) : ''}<b>${p.d}</b></div></div>`; };
    return `<div class="hs ax-ch">${chip(`All ${L.length}`, 'pgr:all', g === 'all')}${chip('Starred', 'pgr:star', g === 'star', 'star')}${gs.map((x) => chip(x, `pgr:${x}`, g === x)).join('')}</div>${V.length ? `<h3 class="st" data-k="ls">${late ? `${late} of ${V.length} behind` : 'All on time'}</h3><div class="px-g">${V.map(card).join('')}</div>` : empty('k-flag', 'No starred projects')}`;
  };

  // ---------- one project ----------
  const joined = (id, cur, act, cnt) => `<div class="px-sg">${STG.map((s, i) => `<button class="${i < cur && !cnt ? 'ok' : i === cur ? 'on' : ''}" data-a="${act}:${id}:${i}" aria-pressed="${i === cur}">${!cnt && i < cur ? ic('check') : ''}<b>${s}</b>${cnt ? `<em>${cnt[i]}</em>` : ''}</button>`).join('')}</div>`;
  const dayOf = (d) => { const [m, n] = d.split(' '); return +n + ({ Oct: -31, Nov: 0, Dec: 30, Jan: 61, Feb: 92, Mar: 120 }[m] ?? 0); };
  const when = (m) => { const n = dayOf(m[1]) - 20; return m[2] ? 'Reached' : !n ? 'Today' : n > 0 ? `${n} ${n > 1 ? 'days' : 'day'} left` : `${-n} ${n < -1 ? 'days' : 'day'} late`; };
  // the path fills between two milestones as the days pass
  window.pjPath = (id, ro) => { const ms = pj(id).ms.map((m, i) => [m, i]).sort((a, b) => dayOf(a[0][1]) - dayOf(b[0][1])), nx = ms.findIndex(([m]) => !m[2]);
    return `<div class="px-ph">${ms.map(([m, i], n) => { const z = ms[n + 1]?.[0], f = !z ? 0 : z[2] ? 100 : !m[2] ? 0 : Math.round(clamp((20 - dayOf(m[1])) / Math.max(1, dayOf(z[1]) - dayOf(m[1])), .08, .92) * 100), dd = dayOf(m[1]) - 20; return `<div class="${m[2] ? 'ok' : n === nx ? 'nx' : ''}" style="--f:${f}%" data-k="m${i}">${ro ? `<span class="nd"><i>${m[2] ? ic('check') : ''}</i></span>` : `<button class="nd" data-a="pms:${id}:${i}" aria-label="${m[2] ? 'Not reached' : 'Reached'}"><i>${m[2] ? ic('check') : ''}</i></button>`}<div class="lt"><b>${esc(m[0])}</b>${n === nx ? `<span class="px-lf ${dd < 0 ? 'bad' : ''}">${when(m)}</span>` : `<small>${when(m)}</small>`}</div>${ro ? `<span class="dt">${m[1]}</span>` : `<button class="chip" data-a="pmd:${id}:${i}">${m[1]}</button>`}</div>`; }).join('')}</div>`; };
  const bRow = (t, i) => li({ k: 'b' + t.id, c: 'px-tk', lead: `<button class="ck" data-a="tdone:${t.id}" aria-label="Done"></button>`, t: esc(t.t), s: `${nm(t.who)}, ${dl(t.d)}${t.late ? `, <b class="lt8">${t.late} days late</b>` : ''}`, a: `open:task:${t.id}`, end: `<button data-a="${boss() ? `twho:${t.id}` : `person:${t.who}`}" aria-label="${nm(t.who)}">${face(t.who, 32, { dot: false })}</button>${i == null ? '' : ib('swap_horiz', `pmvm:${t.id}`, 'Move to another stage')}` });
  const r0 = R.project; R.project = (q) => {
    const id = q.id, p = pj(id); if (!p || (p.prv && !boss())) return r0(q);
    const T = (newCo() ? S.fresh || [] : S.tasks).filter((t) => t.p === id), op = T.filter((t) => !t.st).sort((a, b) => a.d - b.d), dn = T.filter((t) => t.st && !t.off), F = S.pfl[id] || [], n = num(p), v = S.pvw, cur = stage(id), bs = S.pbs ?? cur, B = PBR[id], ch = id === 'web' && S.chats.some((c) => c.id === 'crit');
    const V = {
      over: () => `<h3 class="st">Stage</h3>${joined(id, cur, 'pstep')}
        <h3 class="st">Next${op.length ? `<span class="ct">${op.length} open</span>` : ''}</h3>${op.slice(0, 3).map((t) => bRow(t)).join('') || '<p class="px-no">No open tasks</p>'}${op.length > 3 ? `<div class="pad">${btn('See the board', 'pvw:board', 'tonal wx-full')}</div>` : ''}
        ${TJ.proj(id)}<h3 class="st">Milestones</h3>${pjPath(id)}<div class="pad">${btn('Add milestone', `pma:${id}`, 'text', 'add')}</div>
        <div class="grp">${B ? li({ k: 'br', lead: ic('description'), t: B[0], s: `${nm(B[1])} wrote this`, a: `pbrief:${id}`, end: btn('Hand out', `phand:${id}`, 'tonal sm') }) : ''}${ch ? li({ k: 'ch', lead: ic('tag'), t: 'design-crit', s: 'Project chat', a: 'open:thread:crit', end: ic('chevron_right') }) : ''}${li({ k: 'rp', lead: ic('bar_chart'), t: 'Report', a: `reportfor:p-${id}`, end: ic('chevron_right') })}</div>`,
      board: () => { const L = op.filter((t) => tSt(t) === bs); return `<div style="height:12px"></div>${joined(id, bs, 'pbs', STG.map((_, i) => op.filter((t) => tSt(t) === i).length))}<div class="tp" data-k="bs${bs}">${L.map((t) => bRow(t, bs)).join('') || empty('k-idle', 'Nothing here')}</div>${dn.length ? `<h3 class="st">Done<span class="ct">${dn.length}</span></h3>${dn.map(tRow).join('')}` : ''}`; },
      files: () => `<div style="height:6px"></div>${F.map((f) => li({ k: 'f' + f[0], lead: fileTile(f[0], 40), t: esc(f[0]), s: `${f[1]}, ${nm(f[2])}, ${f[3]}`, a: `file:${f[0]}`, end: ib('download', 'copyf', 'Download') })).join('') || empty('k-text', 'No files yet')}`,
      people: () => `<div style="height:6px"></div>${p.team.map((x) => { const c = op.filter((t) => t.who === x).length; return li({ k: 'u' + x, lead: face(x, 40), t: nm(x) + (x === p.lead ? '<span class="pill c-butter wx-ld">Lead</span>' : ''), s: P[x].r, a: x === S.me ? '' : `person:${x}`, end: `<span class="px-st">${c ? `${c} open` : 'Free'}</span>` }); }).join('')}`
    };
    const f = v === 'files' ? ['upload_file', `pfile:${id}`, 'File'] : v === 'people' ? (boss() ? ['person_add', `pjadd:${id}`, 'Add'] : null) : ['add', `ptask:${id}`, 'Task'];
    return `<div class="ph0 c-${p.c}"></div>${bar(p.n, { acts: ib('share', `sharepj:${id}`, 'Share') })}<div class="body"><div class="phero px-h c-${p.c}">${img(id, 100, 'px-hi')}<h1>${esc(p.n)}</h1>${n ? `<div class="px-nb"><b data-k="n${n.a}">${n.a}</b><span>of ${n.b}<br>${n.t}</span>${ib('remove', `pnum:${id}:-1`, 'One less')}${ib('add', `pnum:${id}:1`, 'One more', 'd')}</div>` : `<p>${p.u}</p>`}${prog(p)}<div class="px-du"><div class="lt"><b>Due ${p.d}</b><small class="${p.late ? 'bad' : ''}">${lateT(p)}</small></div>${p.late ? btn(p.plan ? 'See the plan' : 'Get it back', `getback:${id}`, 'cta sm', 'auto_awesome') : ''}</div></div>
      <div class="px-tb">${[['over', 'Overview'], ['board', 'Board', op.length], ['files', 'Files', F.length], ['people', 'People', p.team.length]].map((x) => `<button role="tab" aria-selected="${v === x[0]}" class="${v === x[0] ? 'on' : ''}" data-a="pvw:${x[0]}">${x[1]}${x[2] ? `<em>${x[2]}</em>` : ''}</button>`).join('')}</div><div class="tp" data-k="v${v}">${V[v]()}</div></div>${f ? `<button class="fab" data-a="${f[1]}">${ic(f[0])}<span>${f[2]}</span></button>` : ''}`;
  }; Object.assign(R.project, r0); R.project.ready = (el, p) => { if (S.pvid !== p?.id) { S.pvid = p?.id; if (S.pvw !== 'over' || S.pbs != null) { S.pvw = 'over'; S.pbs = null; sync(); } } };
  on.pvw = (v) => { S.pvw = v; const b = $('.p-project .body'), t = b && $('.px-tb', b); if (b && t && b.scrollTop > t.offsetTop) b.scrollTop = t.offsetTop; sync(); };
  on.pbs = (id, i) => { S.pbs = +i; sync(); };
  on.pmvm = (id, ev, el) => { const c = tSt(task(id)); menu(el, STG.map((s, i) => [i === c ? 'check' : i > c ? 'arrow_forward' : 'arrow_back', `pmv:${id}:${i}`, s]).filter((_, i) => i !== c)); };
  const pn0 = on.pnum; on.pnum = (id, d) => { const p = pj(id), n = num(p), x = clamp(n.a + +d, 0, n.b); p.u = `${x} of ${n.b} ${n.t}`; p.p = pct(p); sync(); };

  // ---------- new project: what you choose shows at once ----------
  on.newproj = () => { S.np = { n: '', c: 'sky', team: [], pic: 'k-plan' }; sheet(() => { const n = S.np; return `<div class="sh"><h2>New project</h2></div><div class="px-c big c-${n.c} px-nw"><div class="px-t"><img class="px-im" data-k="${n.pic}" src="assets/${n.pic}.webp" alt="" style="--z:72px"><span style="flex:1"></span>${faces([S.me, ...n.team], 32)}</div><div class="px-n"><b>${esc(n.n) || 'New project'}</b></div></div><div class="pad"><label class="fld"><input id="npn" placeholder="Name" data-in="npn" value="${esc(n.n)}"></label></div><div class="hs px-pk">${CH.map((x) => `<button class="${n.pic === x ? `on c-${n.c}` : ''}" data-a="nppic:${x}" aria-label="Picture"><img src="assets/${x}.webp" alt=""></button>`).join('')}</div><div class="cols pad">${['lilac', 'butter', 'mint', 'peach', 'sky', 'lime'].map((c) => `<button class="c-${c}" style="clip-path:var(--s-${n.c === c ? 'cookie9' : 'circle'})" data-a="npc:${c}" aria-label="${c}">${n.c === c ? ic('check') : ''}</button>`).join('')}</div><div class="hs">${team().map((x) => `<button class="mini ${n.team.includes(x) ? 'pk' : ''}" data-a="npt:${x}">${face(x, 56, { dot: false })}<small>${P[x].f}</small></button>`).join('')}</div><div class="foot">${btn('Create', 'npsave', 'cta big wx-full')}</div>`; }); };
  on.nppic = (x) => { S.np.pic = x; sync(); }; on.npn = (ev, el) => { S.np.n = el.value; const b = $('.px-nw .px-n b'); if (b) b.textContent = el.value || 'New project'; };
  const ns0 = on.npsave; on.npsave = () => { const k0 = Object.keys(S.pj), pic = S.np.pic; ns0(); const k = Object.keys(S.pj).find((x) => !k0.includes(x)); if (k) { S.pj[k].pic = pic; sync(); } };

  // ---------- the same parts on other pages ----------
  const b0 = on.pbrief; on.pbrief = (id) => sheet(() => { const b = PBR[id]; return `<div class="px-bh c-${pj(id).c}">${img(id, 92)}<div class="lt"><h2>${b[0]}</h2><p>${nm(b[1])} wrote this</p></div></div><div class="px-gl"><small>The goal</small><p>${b[2]}</p></div><div class="foot row eq">${btn('Share', `sharepj:${id}`, 'tonal big')}${btn('Hand out', `phand:${id}`, 'cta big')}</div>`; });
}
