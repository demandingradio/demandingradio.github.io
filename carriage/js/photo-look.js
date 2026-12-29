// Carriage: looking at the photographs you've printed, one at a time, large, with a glass to go over them with. From here they're hung in the gallery, taken
// down, kept on your own computer, or torn up. What's on a print that shouldn't be there is found with the glass (photo.js, ODDS).
// A: { fx, say, help, changed, found }
import { PHOTO as S, keep, print, shot, came, NICE, clock } from './photo-store.js';
import { WHO } from './cast-day.js';
import { ODD } from './photo-lines.js';
import { clamp } from './util.js';
import { settings } from './settings.js';

const css = `#prints { position: fixed; inset: 0; display: none; background: radial-gradient(circle at 50% 42%, rgba(38,28,20,.93), rgba(8,6,5,.97)); z-index: 8; cursor: none; } #prints.on { display: block; }
#prints canvas.sheet { position: absolute; left: 50%; top: 46%; transform: translate(-50%, -50%); box-shadow: 0 18px 60px rgba(0,0,0,.7); } #prints canvas.glass { position: absolute; border-radius: 50%; transform: translate(-50%, -50%); box-shadow: 0 0 0 5px #a9874a, 0 0 0 7px #4a3718, 0 14px 34px rgba(0,0,0,.65), inset 0 0 30px rgba(0,0,0,.4); }
#prints .words { position: absolute; left: 50%; bottom: 3.2vh; transform: translateX(-50%); width: min(820px, 92vw); text-align: center; color: #e9dcc4; font: 17px/1.4 Georgia, serif; overflow-wrap: anywhere; } #prints .words small { display: block; color: #ab9a7e; font-size: 14px; } #prints .words i { color: #ffd98f; } #prints .words em { display: block; font: 13px/1.7 Georgia, serif; color: #8f8068; font-style: normal; } #prints .words em b { color: #d9c8a4; border: 1px solid #6a5a40; border-radius: 4px; padding: 0 5px; font-weight: 400; }`;

export function makeLook(A) {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })); const box = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'prints' })), words = document.createElement('div'); words.className = 'words';
  const glass = document.createElement('canvas'); glass.className = 'glass'; let list = null, i = 0, o = {}, sheet = null, big = null, cur = [0, 0], sure = 0, on = 0, raf = 0, shown = 0;
  const names = (s) => { const L = s.who.filter((w) => w === 'june' || WHO[w]).map((w) => (w === 'june' ? 'June' : WHO[w].name)); return L.length ? (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]) : ''; };
  const place = (s) => NICE[s.k] || `car ${s.k}`;
  function open(prints, opts = {}) { if (!prints.length) { A.say('You’ve no prints yet.', S.own ? 'the darkroom’s at the back of the picture car' : 'there’s a camera to borrow in the picture car'); return; } list = prints; o = opts; i = 0; box.classList.add('on'); cur = [innerWidth / 2 + 120, innerHeight * 0.4]; show(); A.fx().play('paper'); A.help(); cancelAnimationFrame(raf); loop(); }
  function shut() { list = null; box.classList.remove('on'); cancelAnimationFrame(raf); A.help(); }
  async function show() {
    const p = list[i], mine = ++shown; sure = 0; on = 0; const cv = await print(p, 1400); if (mine !== shown || !list) return; box.textContent = ''; if (!cv) { sheet = null; words.textContent = 'There’s nothing left on it.'; box.append(words); return; } big = cv; sheet = document.createElement('canvas'); sheet.className = 'sheet'; sheet.width = cv.width; sheet.height = cv.height; sheet.getContext('2d').drawImage(cv, 0, 0);
    const w = Math.min(innerWidth * 0.86, innerHeight * 0.74 * cv.width / cv.height); sheet.style.width = w + 'px'; const R = Math.round(Math.min(innerWidth, innerHeight) * 0.27); glass.width = glass.height = R * 2; glass.style.width = glass.style.height = R + 'px'; box.append(sheet, glass, words); tell();
  }
  function tell(more = '') {
    const p = list[i], s = shot(p.shot), who = names(s), keys = [list.length > 1 ? '<b>&larr;</b> <b>&rarr;</b> the others' : '', o.hang !== undefined ? '<b>E</b> hang it here' : o.frame !== undefined ? '<b>E</b> take it down' : '', '<b>S</b> keep a copy on your computer', o.frame === undefined ? `<b>X</b> ${sure ? 'yes, tear it up' : 'tear it up'}` : '', '<b>Q</b> done'].filter(Boolean).join(' &nbsp; ');
    const c = came(p); words.innerHTML = more || `${who ? who + ', in ' : ''}${who ? place(s) : place(s)[0].toUpperCase() + place(s).slice(1)}, day ${s.day}, ${clock(s.h)}<small>${list.length > 1 ? `${i + 1} of ${list.length}. ` : ''}${p.fix < 0.9 ? 'Going brown already.' : (p.fog || 0) > 0.35 ? 'The white light got to it.' : c === 'dark' ? 'A dark print.' : c === 'pale' ? 'A pale print.' : ''}</small>`; words.innerHTML += `<em>${keys}</em>`;
  }
  function loop() {
    if (!list) return; raf = requestAnimationFrame(loop); if (!sheet || !big) return; const r = sheet.getBoundingClientRect(); if (!r.width) return; const g = glass.getContext('2d'), W = glass.width, x = (cur[0] - r.left) / r.width, y = (cur[1] - r.top) / r.height, z = big.width / r.width, src = W / 2 * z / 2.4; glass.style.left = cur[0] + 'px'; glass.style.top = cur[1] + 'px';
    g.save(); g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.clip(); g.fillStyle = '#17110c'; g.fillRect(0, 0, W, W); g.imageSmoothingQuality = 'high'; g.drawImage(big, x * big.width - src / 2, y * big.height - src / 2, src, src, 0, 0, W, W); const q = g.createRadialGradient(W * 0.38, W * 0.3, 0, W / 2, W / 2, W / 2); q.addColorStop(0, 'rgba(255,255,255,.09)'); q.addColorStop(0.6, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = q; g.fillRect(0, 0, W, W); g.restore();
    // something in the background
    const p = list[i], s = shot(p.shot), d = s && s.odd; if (!d || !ODD[d.n] || came(p) === 'dark' && (p.fog || 0) > 0.6) return; if (Math.hypot((x - d.x) * 1.5, y - d.y) < d.r + 0.04) on += 1 / 60; else on = Math.max(0, on - 0.02);
    if (on > 0.55 && on < 90) { on = 100; const first = !S.found.includes(d.n); if (first) { S.found.push(d.n); keep(); if (A.found) A.found(d.n); } tell(`<i>${ODD[d.n].say}</i><small>${ODD[d.n].aside}</small>`); }
  }
  function key(e) {
    if (!list) return false; if (e.code === 'Escape') { shut(); return false; } e.preventDefault(); if (e.repeat) return true; const c = e.code, p = list[i];
    if (c === 'KeyQ' || c === 'Backspace' || c === 'Space') shut(); else if (/Left|KeyA/.test(c) && list.length > 1) { i = (i + list.length - 1) % list.length; show(); A.fx().play('card'); } else if (/Right|KeyD/.test(c) && list.length > 1) { i = (i + 1) % list.length; show(); A.fx().play('card'); }
    else if (c === 'KeyE' || c === 'Enter') { if (o.hang !== undefined) { p.where = 'frame:' + o.hang; done('It hangs a little crooked. Now it doesn’t.'); } else if (o.frame !== undefined) { p.where = 'you'; done('You take it down.'); } }
    else if (c === 'KeyS') { if (sheet) { const a = document.createElement('a'); a.href = big.toDataURL('image/jpeg', 0.94); a.download = `carriage-day-${shot(p.shot).day}-${clock(shot(p.shot).h)}.jpg`; a.click(); } }
    else if (c === 'KeyX' && o.frame === undefined) { if (!sure) { sure = 1; tell(); return true; } S.prints.splice(S.prints.indexOf(p), 1); keep(); A.changed(); A.fx().play('paper'); list = list.filter((q) => q !== p); if (!list.length) shut(); else { i %= list.length; show(); } }
    return true;
  }
  function done(t) { keep(); A.changed(); shut(); A.fx().play('wood'); A.say(t); }
  addEventListener('mousedown', (e) => { if (list && !e.button && (o.hang !== undefined)) key({ code: 'KeyE', preventDefault() {} }); });
  function mouse(e) { if (!list) return false; cur[0] = clamp(cur[0] + e.movementX * settings.mouse, 0, innerWidth); cur[1] = clamp(cur[1] + e.movementY * settings.mouse, 0, innerHeight); return true; }
  return { open, shut: () => list && shut(), key, mouse, names, place, get on() { return !!list; }, get list() { return list; }, point(x, y) { if (sheet) { const r = sheet.getBoundingClientRect(); cur = [r.left + x * r.width, r.top + y * r.height]; } } };
}
