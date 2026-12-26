// The tour: five stops on the tab bar, one short line each. Starts from Help.
{ const ST = [['now', 'Now', 'What needs you today.'], ['office', 'Office', 'Walk to people and talk.'], ['chat', 'Chat', 'Messages, channels and rooms.'], ['work', 'Work', 'Tasks, projects and calendar.'], ['agents', 'Agents', 'Dina and your AI helpers.']];
  const at = (k) => { const b = $('#nav')?.querySelectorAll('button')[k], p = $('#win').getBoundingClientRect(), r = b?.getBoundingClientRect(), z = p.width / 412 || 1; return r && r.width ? [(r.left - p.left) / z, (r.top - p.top) / z, r.width / z, r.height / z] : [6 + 80 * k, 832, 80, 60]; };
  WEB.S('3.10', 'The tour', 'Home', ST.map((s, i) => `t${i + 1}:${i + 1} ${s[1]}`).join('|'), (s) => { const k = +s[1] - 1, [x, y, w, h] = at(k), last = k === 4;
    return `<div data-w="tour" class="tourw" role="dialog" aria-label="Tour, ${k + 1} of 5"><i class="trr" style="left:${x + w / 2 - 40}px;top:${y - 4}px;width:80px;height:${h + 8}px"></i><div class="trc" style="bottom:${(PH - y) + 22}px;--ax:${x + w / 2 - 16}px"><h3>${ST[k][1]}</h3><p>${ST[k][2]}</p><div class="trf"><span class="trd" aria-hidden="true">${ST.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</span>${last ? '' : WEB.b('Skip', 'x', 'sm')}${WEB.b(last ? 'Done' : 'Next', last ? 'x!You are ready' : `t${k + 2}`, 'p sm')}</div></div></div>`; });
  WEB.X['3.10'].pre = (s) => { popAll(true); goTab(ST[+s[1] - 1][0]); };
  PICK.LINK['The tour starts'] = () => WEB.show('3.10', 't1');
}
