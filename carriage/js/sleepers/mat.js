// Sleepers: the table you play on, laid over the carriage wherever you're standing. Everything's set out in a space 1280 by 720 and scaled to the window,
// so nothing can run off it. The rules tell it what happened, one thing at a time, each with how things stood just after; it shows them in turn.
import { CARDS, KEYS, words } from './cards.js';
import { deal, begin, play, move, bell, canPlay, canMove, redraw, power, health, cost, wants, strikes, here, COUNTRY, BERTHS, hasLeft } from './rules.js';
import { next, doIt, skillOf } from './brain.js';
import { face, show, SIGN, INK, CW, CH, BW, BH } from './face.js';
import { road } from './road.js';
const X0 = 287, GAP = 14, YOU = 322, THEM = 92, bx = (i) => X0 + i * (BW + GAP), by = (w) => (w ? THEM : YOU), HW = 128, HH = HW * CH / CW;
const css = `
#slp { position: fixed; inset: 0; z-index: 14; display: none; background: radial-gradient(ellipse at 50% 45%, rgba(20,16,34,.86), rgba(6,5,12,.95)); font-family: Georgia, 'Times New Roman', serif; color: #f1e7cf; user-select: none; }
#slp.on { display: block; } body:has(#slp.on) .back, body:has(#slp.on) #help { visibility: hidden; } #slp .in { position: absolute; left: 0; top: 0; width: 1280px; height: 720px; transform-origin: 0 0; } #slp .in > div, #slp .in > canvas { position: absolute; }
#slp canvas { display: block; } #slp .berth { width: ${BW}px; height: ${BH}px; border-radius: 9px; border: 1.5px dashed rgba(217,176,76,.28); background: rgba(255,240,200,.03); box-sizing: border-box; }
#slp .berth.can { border: 2px solid #ffd976; background: rgba(255,217,118,.14); } #slp .berth.fogged { border-style: dotted; opacity: .5; }
#slp .unit { width: ${BW}px; height: ${BH}px; transition: transform .3s cubic-bezier(.3,.8,.3,1), opacity .3s, filter .3s; z-index: 3; border-radius: 9px; } #slp .unit.can { box-shadow: 0 0 0 3px #ffd976, 0 0 22px #ffd976; } #slp .unit.fresh { filter: brightness(.68) saturate(.8); } #slp .unit.go { box-shadow: 0 0 0 2px rgba(255,226,150,.75); }
#slp .unit.off { opacity: 0; } #slp .unit.lunge { transition: transform .12s ease-in; z-index: 6; } #slp .unit.shake { animation: slpShake .28s; } @keyframes slpShake { 25% { margin-left: -5px } 60% { margin-left: 5px } }
#slp .n { position: absolute; bottom: 25px; width: 30px; height: 30px; line-height: 30px; border-radius: 50%; text-align: center; font: bold 20px/30px 'Times New Roman', serif; color: #fff6e4; border: 2px solid #f1e7cf; box-sizing: content-box; } #slp .n.p { left: -5px; background: #b8452c; } #slp .n.h { right: -5px; background: #3d7a4a; } #slp .n.up { color: #ffe27a; } #slp .n.down { color: #ffb7a0; }
#slp .signs { position: absolute; top: 5px; left: 5px; display: flex; gap: 3px; max-width: 120px; flex-wrap: wrap; } #slp .signs b { min-width: 17px; height: 17px; border-radius: 9px; background: rgba(10,8,16,.86); color: #ffe6a6; font: bold 11px/17px Georgia, serif; text-align: center; padding: 0 2px; box-sizing: border-box; }
#slp .veil { position: absolute; inset: 3px; border-radius: 7px; background: rgba(225,232,255,.24); border: 1.5px solid rgba(240,244,255,.6); box-sizing: border-box; }
#slp .hc { width: ${HW}px; height: ${HH}px; transition: transform .22s cubic-bezier(.3,.8,.3,1), opacity .25s; z-index: 8; transform-origin: 50% 100%; } #slp .hc.no { filter: brightness(.55); } #slp .hc.hot { z-index: 12; } #slp .hc.held { z-index: 20; transition: none; pointer-events: none; } #slp .hc .paid { position: absolute; left: 3px; top: 3px; width: 17px; height: 17px; border-radius: 50%; background: #fff2cf; color: #842; font: bold 12px/17px 'Times New Roman', serif; text-align: center; }
#slp .hc.back { outline: 3px solid #e0674a; border-radius: 7px; }
#slp .float { font: bold 30px 'Times New Roman', serif; z-index: 15; pointer-events: none; text-shadow: 0 2px 6px #000, 0 0 3px #000; animation: slpUp .95s ease-out forwards; white-space: nowrap; width: 160px; text-align: center; } @keyframes slpUp { 0% { opacity: 0; margin-top: 8px } 15% { opacity: 1 } 70% { opacity: 1 } 100% { opacity: 0; margin-top: -34px } }
#slp .who { left: 18px; width: 236px; } #slp .who .nm { font-size: 19px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #slp .who .rt { font: italic 13px Georgia, serif; color: #b9a988; } #slp .big { font: bold 46px/46px 'Times New Roman', serif; color: #ffe9b8; } #slp .big small { font: italic 14px Georgia, serif; color: #b9a988; margin-left: 6px; } #slp .bar { height: 7px; border-radius: 4px; background: rgba(255,255,255,.1); overflow: hidden; margin: 4px 0 7px; } #slp .bar i { display: block; height: 100%; background: linear-gradient(90deg, #8d7bd0, #ffe9b8); transition: width .4s; }
#slp .lamps { display: flex; gap: 4px; flex-wrap: wrap; width: 236px; } #slp .lamps i { width: 13px; height: 13px; border-radius: 50%; border: 1.5px solid #d9b04c; box-sizing: border-box; } #slp .lamps i.lit { background: #ffd976; box-shadow: 0 0 7px #ffb84a; }
#slp .hot-ring { box-shadow: 0 0 0 3px #ff8b6b; border-radius: 12px; }
#slp .bell { left: 1040px; top: 566px; width: 196px; height: 58px; border-radius: 30px; border: 2px solid #d9b04c; background: linear-gradient(#5b4420, #33240e); display: grid; place-items: center; font-size: 21px; letter-spacing: .06em; color: #ffe9b8; } #slp .bell.hot { background: linear-gradient(#8a682f, #523a16); } #slp .bell.dim { opacity: .35; } #slp .bell.now { box-shadow: 0 0 24px rgba(255,200,90,.65); }
#slp .tip { left: 1014px; width: 250px; font-size: 13.5px; line-height: 1.34; color: #d9ccae; } #slp .tip b { color: #ffe9b8; } #slp .tip p { margin: 0 0 5px; }
#slp .say { pointer-events: none; left: 262px; width: 756px; top: 474px; text-align: center; font: italic 17px/21px Georgia, serif; color: #ffe9b8; text-shadow: 0 1px 5px #000; z-index: 7; height: 21px; white-space: nowrap; }
#slp .keysline { left: 0; width: 1280px; top: 699px; text-align: center; font: 12px ui-monospace, Consolas, monospace; color: #8f8468; z-index: 9; } #slp .keysline b { color: #d9ccae; }
#slp .cur { position: fixed; z-index: 30; width: 18px; height: 18px; margin: -2px 0 0 -2px; pointer-events: none; background: conic-gradient(from 135deg at 2px 2px, #fff 0 45deg, transparent 0); filter: drop-shadow(0 0 1px #000) drop-shadow(0 1px 2px rgba(0,0,0,.7)); }
#slp .sheet { left: 0; top: 0; width: 1280px; height: 720px; background: rgba(7,5,13,.8); z-index: 25; display: grid; place-items: center; text-align: center; } #slp .sheet h2 { font: normal 40px Georgia, serif; margin: 0 0 6px; color: #ffe9b8; } #slp .sheet p { margin: 4px auto; font-size: 17px; line-height: 1.45; max-width: 760px; color: #d9ccae; } #slp .row { display: flex; gap: 20px; justify-content: center; margin: 18px 0; } #slp .pickme { border-radius: 14px; transition: transform .15s; } #slp .pickme.hot { transform: translateY(-9px); box-shadow: 0 0 0 3px #ffd976; } #slp .btn { display: inline-block; margin: 8px 7px 0; padding: 10px 26px; border: 1.5px solid #d9b04c; border-radius: 24px; font-size: 18px; color: #ffe9b8; background: rgba(90,68,32,.5); } #slp .btn.hot { background: #8a682f; }
#slp .hands { left: 18px; top: 172px; display: flex; } #slp .hands canvas { margin-right: -17px; }
`;
const nap = (ms) => new Promise((r) => setTimeout(r, ms)), esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
let made = null;
export function stage() {
  if (made) return made; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); const root = document.createElement('div'); root.id = 'slp'; root.innerHTML = '<div class="in"></div><div class="cur"></div>'; document.body.appendChild(root);
  const inn = root.firstChild, cur = root.lastChild, at = { x: innerWidth / 2, y: innerHeight / 2 }; let k = 1, ox = 0, oy = 0, on = null, hot = null;
  const fit = () => { k = Math.min(innerWidth / 1280, innerHeight / 720); ox = (innerWidth - 1280 * k) / 2; oy = (innerHeight - 720 * k) / 2; inn.style.transform = `translate(${ox}px,${oy}px) scale(${k})`; }; addEventListener('resize', fit);
  const under = () => { const e = document.elementFromPoint(at.x, at.y), t = e && e.closest ? e.closest('#slp [data-do]') : null; return t && !t.classList.contains('dim') ? t : null; };
  const heat = (t) => { if (t === hot) return; if (hot) hot.classList.remove('hot'); hot = t; if (t) t.classList.add('hot'); if (on && on.over) on.over(t); }, place = () => { cur.style.left = at.x + 'px'; cur.style.top = at.y + 'px'; };
  addEventListener('mousedown', (e) => { if (!on || !document.pointerLockElement && !on.free) return; e.preventDefault(); if (e.button === 0) { heat(under()); on.down && on.down(hot, made.pos()); } else if (e.button === 2 && on.right) on.right(); });
  addEventListener('mouseup', (e) => { if (!on || e.button !== 0) return; heat(under()); on.up && on.up(hot, made.pos()); });
  addEventListener('wheel', (e) => { if (on && on.wheel) on.wheel(Math.sign(e.deltaY)); }, { passive: true });
  made = { root, inn, get k() { return k * Math.min(2, devicePixelRatio || 1); }, pos: () => [(at.x - ox) / k, (at.y - oy) / k], get hot() { return hot; }, heat, get on() { return !!on; },
    open(o) { on = o; hot = null; root.classList.add('on'); fit(); place(); }, close() { on = null; hot = null; root.classList.remove('on'); inn.innerHTML = ''; }, again: () => { heat(null); heat(under()); if (on && on.over) on.over(hot); },
    mouse(e) { if (!on) return false; at.x = Math.max(0, Math.min(innerWidth - 1, at.x + e.movementX)); at.y = Math.max(0, Math.min(innerHeight - 1, at.y + e.movementY)); place(); heat(under()); on.drag && on.drag(made.pos()); return true; },
    put(x, y) { at.x = ox + x * k; at.y = oy + y * k; place(); heat(under()); on && on.drag && on.drag(made.pos()); },
    // the arrows go to the next thing that way; Enter's the button
    nav(dx, dy) { const T = [...inn.querySelectorAll('[data-do]')].filter((e) => !e.classList.contains('dim') && e.offsetParent !== null), c = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.4]; }, a = hot ? c(hot) : [at.x, at.y]; let best = null, bd = 1e9; for (const t of T) { if (t === hot) continue; const b = c(t), X = b[0] - a[0], Y = b[1] - a[1], al = X * dx + Y * dy, off = Math.abs(X * dy) + Math.abs(Y * dx); if (al > 4 && al + off * 2.2 < bd) { bd = al + off * 2.2; best = t; } } if (best) { [at.x, at.y] = c(best); place(); heat(best); on && on.drag && on.drag(made.pos()); } },
    key(e) { if (!on) return false; e.preventDefault(); const c = e.code; if (on.key && on.key(e)) return true; if (e.repeat && c === 'Enter') return true; const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }[c]; if (d) made.nav(...d); else if (c === 'Enter') { on.down && on.down(hot, made.pos()); on.up && on.up(made.hot, made.pos(), true); } return true; } };
  return made;
}

// ---------- a game ----------
// o: { me: your deck, you: your name, rating, them: { id, name, rating, deck, portrait }, first, out: what's really outside, lesson, fx(name), done({ won, turns }) }
export function game(o) {
  const G = stage(), L = G.inn, S = deal([o.me, o.them.deck], { first: o.first, out: o.out }), skill = o.skill ?? skillOf(o.them.rating), els = new Map(), fx = o.fx; let V = null, queue = [], busy = true, held = null, back = new Set(), phase = 'redraw', out = false, sure = 0, last = '', quick = false;
  L.innerHTML = `<canvas class="road" style="left:${X0 - 8}px;top:${THEM + BH + 8}px"></canvas>${[1, 0].map((w) => Array.from({ length: BERTHS }, (_, i) => `<div class="berth" data-do="b${w}${i}" style="left:${bx(i)}px;top:${by(w)}px"></div>`).join('')).join('')}
    <div class="who" id="slpT" style="top:18px"></div><div class="hands" id="slpH"></div><div id="slpP" style="left:18px;top:240px;text-align:center;width:130px"></div><div class="who" id="slpY" style="top:486px"></div><div id="slpZ" style="left:1020px;top:14px"></div><div class="tip" id="slpK" style="top:330px"></div><div class="say" id="slpS"></div><div class="bell" data-do="bell">Ring the bell</div><div class="keysline"></div>`;
  const q = (s) => L.querySelector(s), say = (t) => { q('#slpS').textContent = t; }, view = road(q('.road'), 5 * BW + 4 * GAP + 16, YOU - THEM - BH - 16, G.k);
  // how it all stands: what the table needs to know, and no more
  const snap = () => ({ turn: S.turn, n: S.n, over: S.over, road: S.road.slice(0, 3), w: S.sides.map((s, w) => ({ sleep: Math.max(0, s.sleep), depth: s.depth, full: s.full, deck: s.deck.length, moved: s.moved, hand: s.hand.map((c) => ({ ...c, cost: cost(S, c.id) })), row: s.row.map((u, i) => u && { u: u.u, id: u.id, p: power(S, w, i), h: health(S, w, i), p0: CARDS[u.id].p, h0: CARDS[u.id].h, kw: { ...u.kw }, hurt: u.d > 0, hush: u.hush, go: strikes(S, w, i) }) })) });
  S.log = (e) => { queue.push([e, snap()]); };
  const flash = (x, y, t, col) => { const e = document.createElement('div'); e.className = 'float'; e.style.cssText = `left:${x - 80}px;top:${y}px;color:${col}`; e.textContent = t; L.appendChild(e); setTimeout(() => e.remove(), 950); };
  const at = (u, k = V) => { for (let w = 0; w < 2; w++) for (let i = 0; i < BERTHS; i++) if (k.w[w].row[i] && k.w[w].row[i].u === u) return [w, i]; return null; }, tr = (e, x, y, s = 1, r = 0) => { e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`; e.at = [x, y, s, r]; };
  // where a card in your hand goes
  function spot(i, n) { const w = Math.min(HW - 8, 690 / Math.max(1, n)), x = 640 - (w * (n - 1)) / 2 + i * w - HW / 2, t = i - (n - 1) / 2; return [x, 520 + Math.abs(t) * 3, t * 1.6]; }
  function sync(k) {
    V = k; const live = new Set();
    for (let w = 0; w < 2; w++) k.w[w].row.forEach((c, i) => {
      if (!c) return; const key = 'u' + c.u; live.add(key); let e = els.get(key);
      if (!e) { e = document.createElement('div'); e.className = 'unit'; e.dataset.do = key; e.append(show(c.id, 'small', G.k, BW)); e.insertAdjacentHTML('beforeend', '<div class="signs"></div><div class="n p"></div><div class="n h"></div>'); e.style.left = e.style.top = 0; const from = els.get('h' + c.u); if (from && from.at) tr(e, from.at[0], from.at[1] - 40, 1); else tr(e, bx(i), by(w) + (w ? -120 : 90), 0.7); L.appendChild(e); els.set(key, e); void e.offsetWidth; }
      e.className = 'unit' + (c.go && w === k.turn ? (w ? '' : ' go') : w === k.turn && !c.go ? ' fresh' : ''); tr(e, bx(i), by(w)); e.where = [w, i]; const [sg, , ] = e.querySelectorAll('.signs'), P = e.querySelector('.p'), H = e.querySelector('.h');
      const kws = Object.keys(c.kw); sg.innerHTML = (c.hush ? '<b>…</b>' : '') + kws.map((z) => `<b>${SIGN[z]}${['thorn', 'mend'].includes(z) ? c.kw[z] : ''}</b>`).join(''); const v = e.querySelector('.veil'); if (c.kw.veil && !v) e.insertAdjacentHTML('beforeend', '<div class="veil"></div>'); else if (!c.kw.veil && v) v.remove(); P.textContent = c.p; H.textContent = Math.max(0, c.h); P.className = 'n p' + (c.p > c.p0 ? ' up' : c.p < c.p0 ? ' down' : ''); H.className = 'n h' + (c.hurt ? ' down' : c.h > c.h0 ? ' up' : '');
    });
    const hand = k.w[0].hand; hand.forEach((c, i) => { const key = 'h' + c.u; live.add(key); let e = els.get(key); if (!e) { e = document.createElement('div'); e.className = 'hc'; e.dataset.do = key; e.append(show(c.id, 'whole', G.k * HW / CW * 1.35, HW)); e.style.left = e.style.top = 0; tr(e, 1090, 600, 0.6, 14); L.appendChild(e); els.set(key, e); void e.offsetWidth; } e.i = i; e.u = c.u; e.classList.toggle('no', phase === 'play' && k.turn === 0 && c.cost > k.w[0].depth || k.turn === 1); if (held !== e) rest(e, hand.length); const base = CARDS[c.id].cost; let pd = e.querySelector('.paid'); if (c.cost !== base) { if (!pd) { pd = document.createElement('div'); pd.className = 'paid'; e.append(pd); } pd.textContent = c.cost; } else if (pd) pd.remove(); });
    for (const [key, e] of [...els]) if (!live.has(key)) { els.delete(key); e.classList.add('off'); e.style.opacity = 0; e.removeAttribute('data-do'); setTimeout(() => e.remove(), key[0] === 'h' ? 30 : 330); }
    bars(k); view.set(k.road); if (phase !== 'redraw') me.over(G.hot);
  }
  function rest(e, n) { const [x, y, r] = spot(e.i, n); const hotNow = e.classList.contains('hot') && !busyHand(); tr(e, x, hotNow ? 488 : y, hotNow ? 1.12 : 1, hotNow ? 0 : r); }
  const busyHand = () => false, lamps = (s) => Array.from({ length: Math.max(s.full, s.depth) }, (_, i) => `<i class="${i < s.depth ? 'lit' : ''}"></i>`).join('');
  function bars(k) {
    const [y, t] = k.w; q('#slpT').innerHTML = `<div class="nm">${esc(o.them.name)}</div><div class="rt">${o.lesson ? 'teaching you' : 'rated ' + o.them.rating}</div><div class="big">${t.sleep}<small>sleep</small></div><div class="bar"><i style="width:${Math.min(100, t.sleep / 24 * 100)}%"></i></div><div class="lamps">${lamps(t)}</div>`;
    q('#slpY').innerHTML = `<div class="nm">You</div><div class="rt">${o.lesson ? 'learning' : 'rated ' + o.rating} · ${y.deck} cards left</div><div class="big">${y.sleep}<small>sleep</small></div><div class="bar"><i style="width:${Math.min(100, y.sleep / 24 * 100)}%"></i></div><div class="lamps">${lamps(y)}</div><div class="rt" style="margin-top:4px">${y.depth} depth to spend</div>`;
    const h = q('#slpH'); while (h.children.length > t.hand.length) h.lastChild.remove(); while (h.children.length < t.hand.length) h.append(show('nobody', 'back', 0.5 * G.k, 38));
    const B = q('.bell'); B.classList.toggle('dim', busy || phase !== 'play' || k.turn !== 0); B.classList.toggle('now', !busy && phase === 'play' && k.turn === 0 && !hasLeft(S)); B.textContent = phase !== 'play' ? 'Ring the bell' : k.turn === 0 ? 'Ring the bell' : `${o.them.name.split(',')[0]}’s turn`;
    for (const b of L.querySelectorAll('.berth')) b.classList.toggle('fogged', k.road[0] === 'fog' && '04'.includes(b.dataset.do[2]));
    q('.keysline').innerHTML = phase === 'redraw' ? '<b>click</b> a card to put it back &nbsp; <b>Space</b> begin' : '<b>drag</b> a card to a berth, or a dream to the next one &nbsp; <b>1-8</b> a card, then <b>1-5</b> a berth &nbsp; <b>Space</b> the bell &nbsp; <b>R</b> give in';
  }
  // one thing that happened, shown
  async function tell([e, k]) {
    const el = (u) => els.get('u' + u), pt = (u, K = V) => { const p = at(u, K); return p ? [bx(p[1]) + BW / 2, by(p[0]) + 46] : null; }, w8 = (ms) => nap(quick ? ms * 0.35 : ms);
    switch (e.t) {
      case 'turn': sync(k); say(e.w === 0 ? 'Your turn' : `${o.them.name.split(',')[0]}’s turn`); await w8(330); break;
      case 'road': sync(k); fx('slide'); { const [a, b] = COUNTRY[k.road[0]]; say(`${a}. ${b}`); } await w8(1000); break;
      case 'draw': sync(k); if (e.w === 0) fx('card'); await w8(e.w === 0 ? 150 : 50); break;
      case 'burn': sync(k); say(e.w === 0 ? 'Your hand’s full. That one’s lost' : 'Their hand’s full'); await w8(500); break;
      case 'tired': sync(k); say(e.w === 0 ? `No cards left. You lose ${e.n} sleep` : 'They’ve no cards left'); await w8(600); break;
      case 'arrive': sync(k); fx('card'); await w8(360); break;
      case 'move': sync(k); fx('slide'); await w8(280); break;
      case 'noise': { const c = document.createElement('div'); c.style.cssText = 'left:515px;top:180px;z-index:18;transition:opacity .3s,transform .3s;opacity:0;transform:scale(.8)'; c.append(show(e.id, 'whole', G.k, 250)); L.appendChild(c); void c.offsetWidth; c.style.opacity = 1; c.style.transform = 'scale(1)'; fx('paper'); sync(k); await w8(e.w === 1 ? 1250 : 520); c.style.opacity = 0; setTimeout(() => c.remove(), 320); break; }
      case 'does': { const x = el(e.u); if (x) { x.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.7)' }, { filter: 'brightness(1)' }], 300); await w8(150); } break; }
      case 'strike': { const x = el(e.u); if (!x) break; const [X, Y] = x.at, d = e.w ? 1 : -1; x.classList.add('lunge'); tr(x, X, Y + d * (e.to ? 66 : 96), 1.06); await w8(125); fx(e.to ? 'thud' : 'knock'); setTimeout(() => { x.classList.remove('lunge'); if (x.where) tr(x, bx(x.where[1]), by(x.where[0])); }, 90); break; }
      case 'hurt': { const p = pt(e.u) || pt(e.u, k), x = el(e.u); if (p) flash(p[0], p[1], '−' + e.n, '#ff9d7c'); if (x) { x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 280); } sync(k); await w8(230); break; }
      case 'veil': { const p = pt(e.u); if (p) flash(p[0], p[1], 'veiled', '#dfe6ff'); sync(k); await w8(260); break; }
      case 'heal': { const p = pt(e.u); if (p) flash(p[0], p[1], 'mended', '#a8e6a0'); sync(k); await w8(160); break; }
      case 'grow': { const p = pt(e.u); if (p) flash(p[0], p[1], [e.p && (e.p > 0 ? '+' : '−') + Math.abs(e.p), e.h && '+' + e.h].filter(Boolean).join(' / '), e.p < 0 ? '#c9b0ff' : '#ffe27a'); sync(k); await w8(180); break; }
      case 'give': { const p = pt(e.u); if (p) flash(p[0], p[1], e.k, '#ffe27a'); sync(k); await w8(180); break; } case 'hush': { const p = pt(e.u); if (p) flash(p[0], p[1], 'forgotten', '#c9b0ff'); sync(k); await w8(320); break; } case 'stuck': { const p = pt(e.u); if (p) flash(p[0], p[1], 'no room', '#d9ccae'); await w8(200); break; }
      case 'gone': fx('blind'); sync(k); await w8(280); break; case 'send': fx('cloth'); sync(k); await w8(300); break; case 'toss': fx('paper'); sync(k); flash(e.w ? 120 : 640, e.w ? 180 : 500, `${CARDS[e.id].name} is lost`, '#c9b0ff'); await w8(500); break;
      case 'wake': { const b = q(e.w ? '#slpT' : '#slpY'); flash(e.w ? 170 : 170, e.w ? 66 : 536, '−' + e.n, '#ff9d7c'); b.classList.add('hot-ring'); setTimeout(() => b.classList.remove('hot-ring'), 260); sync(k); await w8(300); break; } case 'rest': flash(170, e.w ? 66 : 536, '+' + e.n, '#a8e6a0'); sync(k); await w8(200); break;
      case 'bell': fx('ding'); await w8(260); break; case 'thunder': say('Thunder'); fx('thud'); L.animate([{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }], 350); await w8(240); break; case 'points': say('Over the points'); fx('slide'); sync(k); await w8(500); break; default: sync(k);
    }
  }
  async function run() { busy = true; let n = 0; while (queue.length) { const x = queue.shift(); if (out) return; try { await tell(x); } catch (err) { console.warn('a card went astray:', err); sync(x[1]); } n++; } if (out) return; sync(snap()); busy = false; bars(V); lesson(); }
  // ---------- learning: one thing at a time, on the line under your dreams ----------
  const told = new Set(), LESSON = [
    ['play', () => phase === 'play' && S.turn === 0 && S.sides[0].hand.some((c, h) => canPlay(S, h) && !CARDS[c.id].noise), 'Drag a card into one of your five berths. The number in its corner is the depth it costs.'],
    ['bell', () => S.turn === 0 && S.sides[0].row.some(Boolean) && !hasLeft(S), 'Nothing more you can afford. Ring the bell: your turn’s over, and your dreams strike.'],
    ['fresh', () => S.turn === 0 && S.sides[0].row.some((u) => u && u.since === S.n && !u.kw.quick), 'A dream can’t strike on the turn it arrives (it’s shown darker). You’ve one more depth each turn.'],
    ['strike', () => S.turn === 0 && S.sides[0].row.some((u, i) => u && strikes(S, 0, i)), 'At the bell each dream strikes straight across. If the berth facing it’s empty, it wakes the sleeper instead.'],
    ['move', () => S.turn === 0 && S.n > 5 && S.sides[0].row.some(Boolean) && here(S) !== 'bridge', 'Once a turn, one of your dreams can step into the next berth. Drag it there.'],
    ['noise', () => S.turn === 0 && S.sides[0].hand.some((c, h) => canPlay(S, h) && CARDS[c.id].noise), 'That one’s a noise in the night: it does what it says, once. Drop it on a dream if it wants one.'],
    ['road', () => S.turn === 0 && here(S) !== 'fields', 'What’s going by in the middle changes things for you both. What’s coming next is on its right.'] ];
  function lesson() { if (phase !== 'play' || S.over !== null) return; if (S.turn !== 0) return; if (o.lesson) for (const [k, when, t] of LESSON) if (!told.has(k) && when()) { if (k !== 'bell') told.add(k); say(t); return; } say(!hasLeft(S) ? 'Nothing left you can play. Ring the bell when you’re ready' : last === 'said' ? '' : 'Your turn'); }
  // ---------- them ----------
  async function theirs() {
    while (!out && S.over === null && S.turn === 1) { await nap(quick ? 150 : 480 + Math.random() * 380); if (out) return; const a = next(S, skill); if (a && doIt(S, a)) { await run(); busy = true; continue; } bell(S); await run(); }
    if (!out && S.over !== null) finish();
  }
  function finish(gaveIn) { if (phase === 'over') return; phase = 'over'; setTimeout(() => { if (!out) { out = true; o.done({ won: !gaveIn && S.over === 0, turns: S.n, gaveIn: !!gaveIn }); } }, gaveIn ? 100 : 900); }
  async function ring() { if (busy || phase !== 'play' || S.turn !== 0) return; drop(); busy = true; bell(S); say(''); await run(); if (S.over !== null) finish(); else { busy = true; bars(V); theirs(); } }
  async function act(f) { if (busy || S.turn !== 0) return false; if (!f()) { fx('tick'); return false; } sure = 0; say(''); await run(); if (S.over !== null) finish(); return true; }
  // ---------- you ----------
  const targets = () => { for (const e of L.querySelectorAll('.can')) e.classList.remove('can'); if (!held) return; if (held.u !== undefined && held.classList.contains('hc')) { const c = S.sides[0].hand[held.i]; if (!c) return; const w = wants(c.id); if (!canPlay(S, held.i)) return; for (let i = 0; i < BERTHS; i++) { if (w === 'berth' && !S.sides[0].row[i]) L.querySelector(`[data-do="b0${i}"]`).classList.add('can'); if (w === 'pick' && S.sides[1].row[i]) els.get('u' + S.sides[1].row[i].u).classList.add('can'); if (w === 'pal' && S.sides[0].row[i]) els.get('u' + S.sides[0].row[i].u).classList.add('can'); if (!w) { L.querySelector(`[data-do="b0${i}"]`).classList.add('can'); L.querySelector(`[data-do="b1${i}"]`).classList.add('can'); } } } else { const [, i] = held.where; for (const j of [i - 1, i + 1]) if (canMove(S, i, j)) { const u = S.sides[0].row[j]; (u ? els.get('u' + u.u) : L.querySelector(`[data-do="b0${j}"]`)).classList.add('can'); } } };
  let from = null; function drop() { if (!held) return; const e = held; held = null; from = null; e.classList.remove('held'); targets(); if (e.classList.contains('hc')) rest(e, V.w[0].hand.length); else if (e.where) tr(e, bx(e.where[1]), by(e.where[0])); }
  function take(e, p) { held = e; from = p.slice(); e.classList.add('held'); fx('pickup'); targets(); }
  // where on the table is that? [whose, berth]
  const place = (t, p) => { if (t && t.dataset.do[0] === 'b' && t.dataset.do !== 'bell') return [+t.dataset.do[1], +t.dataset.do[2]]; if (t && t.where) return t.where; const [x, y] = p, i = Math.floor((x - X0 + GAP / 2) / (BW + GAP)); if (i < 0 || i >= BERTHS) return null; return y > THEM - 10 && y < THEM + BH + 16 ? [1, i] : y > YOU - 22 && y < YOU + BH + 8 ? [0, i] : null; };
  function put(to) { const e = held; if (!e) return; const h = e.i, mine = e.classList.contains('hc'), w0 = e.where; if (mine) { const c = S.sides[0].hand[h], w = c && wants(c.id), ok = c && canPlay(S, h) && (!w || to && (w === 'pick') === (to[0] === 1)); held = null; from = null; e.classList.remove('held'); targets(); if (ok) act(() => play(S, h, to ? to[1] : 0)); else { rest(e, V.w[0].hand.length); if (c && cost(S, c.id) > S.sides[0].depth) say(`That costs ${cost(S, c.id)}. You have ${S.sides[0].depth} depth`); } } else { drop(); if (to && to[0] === 0 && to[1] !== w0[1]) act(() => move(S, w0[1], to[1])).then((r) => { if (r === false) say(here(S) === 'bridge' ? 'No changing berths on the bridge' : S.sides[0].moved ? 'One dream has moved already this turn' : 'Only to the next berth'); }); } }
  const me = {
    over(t) {
      if (t && !t.dataset.do) t = null;          // (it's just gone from under the pointer)
      const z = q('#slpZ'), kk = q('#slpK'); for (const e of els.values()) if (e.classList.contains('hc') && e !== held && V) rest(e, V.w[0].hand.length); let id = null, kw = null;
      if (t && t.dataset.do[0] === 'h') { const c = V.w[0].hand.find((c) => 'h' + c.u === t.dataset.do); id = c && c.id; } else if (t && t.where) { const c = V.w[t.where[0]].row[t.where[1]]; if (c) { id = c.id; kw = c.kw; } }
      const R = V ? V.road : S.road, sig = id || R.slice(0, 2).join(); if (sig === z.shown) return; z.shown = sig; z.innerHTML = ''; if (!id) { const [a, b] = COUNTRY[R[0]]; kk.style.top = '96px'; kk.innerHTML = `<p><b>Outside: ${a}</b><br>${b}</p><p><b>Next: ${COUNTRY[R[1]][0]}</b><br>${COUNTRY[R[1]][1]}</p><p style="color:#8f8468"><i>It changes when you’ve both had a turn.</i></p>`; return; }
      kk.style.top = '366px'; z.append(show(id, 'whole', G.k, 240)); const K = new Set([...Object.keys(kw || {}), ...Object.keys(CARDS[id].kw), ...words(CARDS[id]).flatMap(([, s]) => Object.keys(KEYS).filter((k) => new RegExp('\\b' + k + '\\b', 'i').test(s) && k !== 'mend'))]); kk.innerHTML = [...K].slice(0, 4).map((k) => `<p><b>${SIGN[k]} ${k[0].toUpperCase() + k.slice(1)}</b> ${KEYS[k]}</p>`).join('');
    },
    down(t, p) {
      if (phase === 'redraw') { if (!t) return; const d = t.dataset.do; if (d === 'go') start(); else if (d[0] === 'h') { t.classList.toggle('back'); back.has(t.i) ? back.delete(t.i) : back.add(t.i); fx('card'); } return; }
      if (phase === 'over') return; if (held) { put(place(t, p)); return; } if (!t) return; if (t.dataset.do === 'bell') { ring(); return; }
      if (busy || S.turn !== 0) { quick = busy && S.turn === 1; return; } if (t.dataset.do[0] === 'h' || t.where && t.where[0] === 0) take(t, p);
    },
    // (let go where you picked it up, it stays on the pointer: click where it's to go)
    up(t, p, key) { if (!held || !from || key) return; if (Math.hypot(p[0] - from[0], p[1] - from[1]) < 12) return; put(place(t, p)); },
    drag([x, y]) { if (!held) return; if (held.classList.contains('hc')) tr(held, x - HW / 2, y - HH * 0.5, 0.9, 0); else tr(held, x - BW / 2, y - BH / 2, 1.04); }, right: () => drop(),
    key(e) {
      const c = e.code; if (e.repeat) return /^(Space|Digit)/.test(c); if (phase === 'redraw') { if (c === 'Space') { start(); return true; } if (/^Digit[1-8]$/.test(c)) { const t = [...els.values()].find((x) => x.i === +c[5] - 1); if (t) me.down(t); return true; } return false; }
      if (c === 'Space') { ring(); return true; } if (c === 'KeyR') { if (phase === 'over') return true; if (!sure) { sure = 1; say('Give in? R again to wake up'); } else { fx('knock'); finish(true); } return true; } if (c === 'Tab' || c === 'Backspace') { drop(); return true; }
      if (/^Digit[1-8]$/.test(c) && !busy && S.turn === 0) { const n = +c[5] - 1; if (held) { if (n < BERTHS) { const x = S.sides[0].hand[held.i], w = held.where ? 'berth' : wants(x.id); put([w === 'pick' ? 1 : 0, n]); } } else { const t = [...els.values()].find((x) => x.classList.contains('hc') && x.i === n); if (t) { G.heat(t); take(t, [0, 0]); } } return true; } return false;
    },
  };
  async function start() { if (phase !== 'redraw') return; phase = 'wait'; q('#slpGo')?.remove(); redraw(S, 0, [...back]); for (const e of els.values()) e.classList.remove('back'); sync(snap()); fx('cards'); await nap(380); if (out) return; phase = 'play'; begin(S); await run(); if (S.turn === 1) { busy = true; theirs(); } }
  if (CARDS[o.them.id]) { q('#slpP').append(show(o.them.id, 'small', G.k, BW)); q('#slpP').insertAdjacentHTML('beforeend', `<div style="font:italic 12.5px/16px Georgia,serif;color:#b9a988;margin-top:5px">${o.lesson || o.beaten ? 'their own card' : 'yours, if you win'}</div>`); }
  G.open(me); sync(snap()); const go = document.createElement('div'); go.id = 'slpGo'; go.style.cssText = 'left:0;top:352px;width:1280px;text-align:center;z-index:9'; go.innerHTML = `<div style="font-size:24px;color:#ffe9b8;text-shadow:0 2px 8px #000">${o.lesson ? 'Your first cards. Click any you’d rather swap' : S.first === 0 ? 'You go first.' : `${esc(o.them.name.split(',')[0])} goes first.`} ${o.lesson ? '' : 'Put back any cards you don’t want.'}</div><div class="btn" data-do="go">Begin</div>`; L.appendChild(go); G.put(640, 420); me.over(null);
  return { S, stop() { out = true; view.stop(); }, get phase() { return phase; }, get busy() { return busy; }, get V() { return V; }, els, me, set quick(v) { quick = v; }, ring };
}
