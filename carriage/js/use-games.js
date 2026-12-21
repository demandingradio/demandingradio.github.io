// Carriage: the games car's games, and the bar car's piano. Chess against the train (it thinks two or three
// moves ahead), draw poker for matches, shuffleboard down six metres of waxed oak, and a piano whose keys
// are the keyboard's middle row.
import * as THREE from '../vendor/three.module.js';
import { esc } from './use-ui.js';

// ---------------- chess ----------------
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const side = (pc) => (pc === '.' ? null : pc === pc.toUpperCase() ? 'w' : 'b');
function newChess() { return { b: [...'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR'], turn: 'w', cr: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1, last: null, over: null }; }
function attacked(b, i, by) {
  const r = i >> 3, c = i & 7, at = (rr, cc) => (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 ? b[rr * 8 + cc] : null), is = (pc, t) => pc && pc !== '.' && side(pc) === by && pc.toLowerCase() === t;
  const pr = by === 'w' ? r + 1 : r - 1; if (is(at(pr, c - 1), 'p') || is(at(pr, c + 1), 'p')) return true;
  for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) if (is(at(r + dr, c + dc), 'n')) return true;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && is(at(r + dr, c + dc), 'k')) return true;
  for (const [dr, dc, t] of [[1, 0, 'r'], [-1, 0, 'r'], [0, 1, 'r'], [0, -1, 'r'], [1, 1, 'b'], [1, -1, 'b'], [-1, 1, 'b'], [-1, -1, 'b']]) {
    for (let k = 1; k < 8; k++) { const pc = at(r + dr * k, c + dc * k); if (pc === null) break; if (pc === '.') continue; if (side(pc) === by && (pc.toLowerCase() === t || pc.toLowerCase() === 'q')) return true; break; }
  }
  return false;
}
function pseudo(s) {
  const out = [], b = s.b, me = s.turn, them = me === 'w' ? 'b' : 'w';
  for (let i = 0; i < 64; i++) {
    const pc = b[i]; if (side(pc) !== me) continue;
    const t = pc.toLowerCase(), r = i >> 3, c = i & 7, push = (to, o = {}) => out.push({ from: i, to, ...o });
    const on = (rr, cc) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8;
    if (t === 'p') {
      const d = me === 'w' ? -1 : 1, start = me === 'w' ? 6 : 1, last = me === 'w' ? 0 : 7, fw = (r + d) * 8 + c;
      if (on(r + d, c) && b[fw] === '.') { push(fw, { promo: r + d === last }); if (r === start && b[fw + d * 8] === '.') push(fw + d * 8, { dbl: true }); }
      for (const dc of [-1, 1]) if (on(r + d, c + dc)) { const to = (r + d) * 8 + c + dc; if (side(b[to]) === them) push(to, { promo: r + d === last }); else if (to === s.ep) push(to, { epTake: true }); }
    } else if (t === 'n' || t === 'k') {
      const D = t === 'n' ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [dr, dc] of D) if (on(r + dr, c + dc)) { const to = (r + dr) * 8 + c + dc; if (side(b[to]) !== me) push(to); }
      if (t === 'k') {
        const row = me === 'w' ? 7 : 0, K = me === 'w' ? 'K' : 'k', Q = me === 'w' ? 'Q' : 'q';
        if (i === row * 8 + 4 && !attacked(b, i, them)) {
          if (s.cr[K] && b[row * 8 + 5] === '.' && b[row * 8 + 6] === '.' && !attacked(b, row * 8 + 5, them)) push(row * 8 + 6, { castle: 'k' });
          if (s.cr[Q] && b[row * 8 + 3] === '.' && b[row * 8 + 2] === '.' && b[row * 8 + 1] === '.' && !attacked(b, row * 8 + 3, them)) push(row * 8 + 2, { castle: 'q' });
        }
      }
    } else {
      const D = t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [dr, dc] of D) for (let k = 1; k < 8; k++) { const rr = r + dr * k, cc = c + dc * k; if (!on(rr, cc)) break; const to = rr * 8 + cc; if (b[to] === '.') { push(to); continue; } if (side(b[to]) === them) push(to); break; }
    }
  }
  return out;
}
function make(s, m) {
  const b = s.b.slice(), pc = b[m.from], me = s.turn, cr = { ...s.cr };
  const cap = m.epTake ? b[m.to + (me === 'w' ? 8 : -8)] : b[m.to];
  b[m.to] = m.promo ? (me === 'w' ? 'Q' : 'q') : pc; b[m.from] = '.';
  if (m.epTake) b[m.to + (me === 'w' ? 8 : -8)] = '.';
  if (m.castle) { const row = me === 'w' ? 7 : 0; if (m.castle === 'k') { b[row * 8 + 5] = b[row * 8 + 7]; b[row * 8 + 7] = '.'; } else { b[row * 8 + 3] = b[row * 8]; b[row * 8] = '.'; } }
  if (pc === 'K') cr.K = cr.Q = 0; if (pc === 'k') cr.k = cr.q = 0;
  for (const [sq, k] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.from === sq || m.to === sq) cr[k] = 0;
  return { b, turn: me === 'w' ? 'b' : 'w', cr, ep: m.dbl ? (m.from + m.to) / 2 : -1, last: m, cap };
}
function legal(s) { const k = s.turn === 'w' ? 'K' : 'k'; return pseudo(s).filter((m) => { const n = make(s, m); return !attacked(n.b, n.b.indexOf(k), n.turn); }); }
function inCheck(s) { const k = s.turn === 'w' ? 'K' : 'k'; return attacked(s.b, s.b.indexOf(k), s.turn === 'w' ? 'b' : 'w'); }
const CENTER = Array.from({ length: 64 }, (_, i) => { const r = i >> 3, c = i & 7; return 14 - (Math.abs(3.5 - r) + Math.abs(3.5 - c)) * 4; });
function evalW(b) {
  let v = 0;
  for (let i = 0; i < 64; i++) { const pc = b[i]; if (pc === '.') continue; const w = pc === pc.toUpperCase(), t = pc.toLowerCase(), r = i >> 3;
    let x = VAL[t]; if (t === 'n' || t === 'b') x += CENTER[i]; if (t === 'p') x += (w ? 6 - r : r - 1) * 7 + CENTER[i] * 0.3; if (t === 'q') x += CENTER[i] * 0.2;
    v += w ? x : -x; }
  return v;
}
function search(s, depth, a, bt) {
  const ms = legal(s);
  if (!ms.length) return inCheck(s) ? -100000 - depth : 0;
  if (depth === 0) return (s.turn === 'w' ? 1 : -1) * evalW(s.b);
  ms.sort((x, y) => (s.b[y.to] !== '.' ? VAL[s.b[y.to].toLowerCase()] : 0) - (s.b[x.to] !== '.' ? VAL[s.b[x.to].toLowerCase()] : 0));
  for (const m of ms) { const v = -search(make(s, m), depth - 1, -bt, -a); if (v > a) a = v; if (a >= bt) break; }
  return a;
}
function best(s, depth) {
  const ms = legal(s); let bm = null, bv = -Infinity;
  for (const m of ms) { const v = -search(make(s, m), depth - 1, -Infinity, -bv) + Math.random() * 6; if (v > bv) { bv = v; bm = m; } }
  return bm;
}

// ---------------- cards ----------------
const RANKS = '23456789TJQKA', SUITS = '♠♥♦♣';
function deck() { const d = []; for (const r of RANKS) for (const s of SUITS) d.push(r + s); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
const PAY = [['Royal flush', 250], ['Straight flush', 50], ['Four of a kind', 25], ['Full house', 9], ['Flush', 6], ['Straight', 4], ['Three of a kind', 3], ['Two pair', 2], ['Jacks or better', 1]];
function judge(hand) {
  const rs = hand.map((c) => RANKS.indexOf(c[0])).sort((a, b) => a - b), ss = hand.map((c) => c[1]);
  const flush = ss.every((x) => x === ss[0]), uniq = [...new Set(rs)];
  const straight = uniq.length === 5 && (rs[4] - rs[0] === 4 || rs.join() === '0,1,2,3,12');
  const counts = Object.values(rs.reduce((m, r) => ((m[r] = (m[r] || 0) + 1), m), {})).sort((a, b) => b - a);
  if (straight && flush && rs[0] === 8) return 0; if (straight && flush) return 1; if (counts[0] === 4) return 2; if (counts[0] === 3 && counts[1] === 2) return 3;
  if (flush) return 4; if (straight) return 5; if (counts[0] === 3) return 6; if (counts[0] === 2 && counts[1] === 2) return 7;
  if (counts[0] === 2) { const pair = rs.find((r, i) => rs.indexOf(r) !== i); if (pair >= 9) return 8; }
  return -1;
}
const cardHtml = (c, i, held) => { const red = c[1] === '♥' || c[1] === '♦', r = c[0] === 'T' ? '10' : c[0];
  return `<div class="card${red ? ' red' : ''}${held ? ' held' : ''}" data-act="c${i}"><span>${r}${c[1]}</span><span class="s">${c[1]}</span><span class="hl">${held ? 'HELD' : ''}</span></div>`; };

export function makeGames(ctx) {
  const { scene, ui, fx, A } = ctx;
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('carriage_' + k)); localStorage.setItem('carriage_' + k, JSON.stringify(v)); } catch (e) { return null; } };

  // ---- chess ----
  let ch = store('chess') || newChess(), sel = -1, thinking = false;
  function chessHtml() {
    const ms = ch.over || ch.turn !== 'w' ? [] : legal(ch), targets = sel >= 0 ? ms.filter((m) => m.from === sel).map((m) => m.to) : [];
    let h = `<h2>Chess</h2><div class="sub">you have white; the train has black</div><div class="board">`;
    for (let i = 0; i < 64; i++) { const pc = ch.b[i], r = i >> 3, c = i & 7, last = ch.last && (ch.last.from === i || ch.last.to === i);
      h += `<div class="sq ${(r + c) % 2 ? 'd' : 'l'}${i === sel ? ' sel' : ''}${targets.includes(i) ? ' tgt' : ''}${last ? ' last' : ''}" data-act="s${i}">${pc === '.' ? '' : `<span class="${side(pc)}">${GLYPH[pc.toLowerCase()]}</span>`}</div>`; }
    const status = ch.over || (thinking ? 'The train is thinking…' : inCheck(ch) ? 'Check. Your move.' : 'Your move.');
    h += `</div><div class="note">${esc(status)}</div><div class="btns"><span class="btn" data-act="new">New game</span><span class="btn" data-act="close">Leave the board</span></div><div class="keys">click a piece, then where it goes · Tab to leave (the game keeps)</div>`;
    return h;
  }
  function chessAct(a) {
    if (a === 'close') { ui.close(); return; }
    if (a === 'new') { ch = newChess(); sel = -1; store('chess', ch); fx.play('clack'); ui.refresh(chessHtml()); return; }
    if (ch.over || thinking || ch.turn !== 'w') return;
    const i = +a.slice(1), ms = legal(ch);
    if (sel >= 0) { const m = ms.find((x) => x.from === sel && x.to === i); if (m) { ch = make(ch, m); sel = -1; fx.play('clack'); afterMove(); ui.refresh(chessHtml()); if (!ch.over) reply(); return; } }
    sel = side(ch.b[i]) === 'w' ? i : -1; ui.refresh(chessHtml());
  }
  function afterMove() { const ms = legal(ch); if (!ms.length) ch.over = inCheck(ch) ? (ch.turn === 'w' ? 'Checkmate. The train wins this one.' : 'Checkmate. Well played.') : 'Stalemate.'; store('chess', ch); }
  function reply() { thinking = true; ui.refresh(chessHtml()); setTimeout(() => { const m = best(ch, 3); if (m) { ch = make(ch, m); fx.play('clack'); } thinking = false; afterMove(); if (ui.open && ui.open.game === 'chess') ui.refresh(chessHtml()); }, 350); }
  function chess() { sel = -1; ui.show({ html: chessHtml(), onAct: chessAct, game: 'chess' }); if (ch.turn === 'b' && !ch.over) reply(); }

  // ---- draw poker, for matches ----
  let pk = { matches: store('matches') ?? 100, hand: null, held: [], stage: 'bet', d: null, res: -2 };
  function pokerHtml() {
    let h = `<h2>Draw poker</h2><div class="sub">jacks or better · five matches a hand</div><div class="cards">`;
    if (pk.hand) pk.hand.forEach((c, i) => { h += cardHtml(c, i, pk.held[i]); }); else for (let i = 0; i < 5; i++) h += `<div class="card back"></div>`;
    h += `</div><table class="pay">${PAY.map(([n, x], i) => `<tr class="${pk.res === i ? 'win' : ''}"><td>${n}</td><td>${x * 5}</td></tr>`).join('')}</table>`;
    const msg = pk.stage === 'draw' ? 'Click the cards to hold, then draw.' : pk.res >= 0 ? `${PAY[pk.res][0]}: ${PAY[pk.res][1] * 5} matches.` : pk.res === -1 ? 'Nothing this time.' : 'Five matches to play.';
    h += `<div class="note">${esc(msg)} You have ${pk.matches} matches.</div><div class="btns">`;
    h += pk.stage === 'draw' ? `<span class="btn" data-act="draw">Draw</span>` : `<span class="btn${pk.matches < 5 ? ' dim' : ''}" data-act="deal">Deal</span>`;
    h += `<span class="btn" data-act="close">Leave the table</span></div>`;
    if (pk.matches < 5 && pk.stage !== 'draw') h += `<div class="note">You're out of matches. There's a fresh box on the side table.</div>`;
    return h;
  }
  function pokerAct(a) {
    if (a === 'close') { ui.close(); return; }
    if (a === 'deal') { if (pk.matches < 5) { pk.matches = 100; store('matches', pk.matches); A.toast('A fresh box of matches.'); ui.refresh(pokerHtml()); return; }
      pk.matches -= 5; pk.d = deck(); pk.hand = pk.d.splice(0, 5); pk.held = [0, 0, 0, 0, 0]; pk.stage = 'draw'; pk.res = -2; fx.play('cards'); }
    else if (a === 'draw') { pk.hand = pk.hand.map((c, i) => (pk.held[i] ? c : pk.d.shift())); pk.stage = 'bet'; pk.res = judge(pk.hand); if (pk.res >= 0) { pk.matches += PAY[pk.res][1] * 5; fx.play('ding'); } fx.play('cards'); }
    else if (a[0] === 'c' && pk.stage === 'draw') { const i = +a.slice(1); pk.held[i] = pk.held[i] ? 0 : 1; fx.play('tick'); }
    store('matches', pk.matches); ui.refresh(pokerHtml());
  }
  function poker() { ui.show({ html: pokerHtml(), onAct: pokerAct, game: 'poker' }); }

  // ---- patience, at the lounge's card table (a quick deal, and whether it comes out) ----
  function patience() {
    fx.play('cards'); const won = Math.random() < 0.3;
    A.toast(won ? 'It comes out.' : 'It doesn\'t come out.', won ? 'Every king home. That doesn\'t happen often.' : 'Stuck with the seven of clubs buried. Again?');
  }
  function dice() { const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6), F = '⚀⚁⚂⚃⚄⚅'; fx.play('dice'); A.toast(`${F[a - 1]} ${F[b - 1]}`, a === b ? `doubles: ${a * 4} to move` : `${a + b} to move`); }
  let jig = store('jigsaw') ?? 212;
  function jigsaw() {
    jig += 1 + Math.floor(Math.random() * 3); fx.play('tick');
    if (jig >= 1000) { A.toast('The last piece.', 'Sunset over the downs, all thousand pieces. You break it up for the next traveller.'); jig = 0; }
    else A.toast(['A bit of sky.', 'An edge piece, at last.', 'Part of a cow.', 'The church spire.', 'More hedge.'][Math.floor(Math.random() * 5)], `${jig} of 1,000 pieces`);
    store('jigsaw', jig);
  }

  // ---- shuffleboard: stand at the near end, aim with the mouse, hold Space for weight, let go ----
  const SB = { on: false, it: null, aim: 0, power: 0, charging: false, pucks: [], thrown: 0, score: 0, best: store('shuffle') ?? 0, t: 0, msg: '' };
  const puckGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.022, 20), puckMats = [new THREE.MeshStandardMaterial({ color: 0xa8182a, roughness: 0.35, metalness: 0.3 }), new THREE.MeshStandardMaterial({ color: 0x1d3a6a, roughness: 0.35, metalness: 0.3 })];
  const sbG = new THREE.Group(); scene.add(sbG);
  function shuffleStart(it) {
    if (A.P.mode === 'sit') A.standUp();
    Object.assign(SB, { on: true, it, aim: 0, power: 0, charging: false, thrown: 0, score: 0, msg: '' });
    for (const p of SB.pucks) sbG.remove(p.m); SB.pucks = [];
    A.P.x = it.x; A.P.z = it.zf + 0.27; A.P.yaw = 0; A.P.pitch = -0.32;
    nextPuck(); A.help();
  }
  function nextPuck() { const m = new THREE.Mesh(puckGeo, puckMats[SB.thrown % 2]); m.castShadow = true; sbG.add(m); SB.pucks.push({ m, x: 0, u: 0.12, vx: 0, vu: 0, live: false, gone: false }); }
  function shuffleStop() { SB.on = false; for (const p of SB.pucks) sbG.remove(p.m); SB.pucks = []; A.help(); }
  function shuffleScore() {
    let s = 0; const L = SB.it.u1 - SB.it.u0;
    for (const p of SB.pucks) { if (p.gone) continue; const d = L - p.u; s += d < 0.03 ? 4 : d < 0.3 ? 3 : d < 0.6 ? 2 : d < 0.9 ? 1 : 0; }
    return s;
  }
  function shuffleStep(dt) {
    if (!SB.on) return;
    const it = SB.it, L = it.u1 - it.u0, half = 0.24;
    A.P.x = it.x; A.P.z = it.zf + 0.27;
    if (SB.charging) { SB.t += dt; SB.power = 0.5 - 0.5 * Math.cos(SB.t * 2.4); }
    // the pucks slide, slow, knock each other and fall off the far end into the gutter
    let moving = false;
    for (const p of SB.pucks) {
      if (!p.live || p.gone) continue;
      const v = Math.hypot(p.vx, p.vu);
      if (v > 0.003) { moving = true; const k = Math.max(0, v - 1.55 * dt) / v; p.vx *= k; p.vu *= k; p.x += p.vx * dt; p.u += p.vu * dt; }
      else { p.vx = p.vu = 0; }
      if (Math.abs(p.x) > half) { p.x = Math.sign(p.x) * half; p.vx *= -0.4; }
      if (p.u > L + 0.02) { p.gone = true; p.m.visible = false; fx.play('tick'); }
    }
    for (let i = 0; i < SB.pucks.length; i++) for (let j = i + 1; j < SB.pucks.length; j++) {
      const a = SB.pucks[i], b = SB.pucks[j]; if (!a.live || !b.live || a.gone || b.gone) continue;
      const dx = b.x - a.x, du = b.u - a.u, d = Math.hypot(dx, du);
      if (d < 0.06 && d > 1e-6) { const nx = dx / d, nu = du / d, rel = (a.vx - b.vx) * nx + (a.vu - b.vu) * nu;
        if (rel > 0) { a.vx -= rel * nx * 0.92; a.vu -= rel * nu * 0.92; b.vx += rel * nx * 0.92; b.vu += rel * nu * 0.92; fx.play('clack'); }
        const push = (0.06 - d) / 2; a.x -= nx * push; a.u -= nu * push; b.x += nx * push; b.u += nu * push; }
    }
    const cur = SB.pucks[SB.pucks.length - 1];
    if (cur && !cur.live) { cur.x = SB.aim; cur.u = 0.12; }
    if (SB.waiting && !moving) {
      SB.waiting = false; SB.thrown++;
      const s = shuffleScore();
      if (SB.thrown >= 4) { SB.score = s; if (s > SB.best) { SB.best = s; store('shuffle', s); } SB.msg = `${s} point${s === 1 ? '' : 's'} with four pucks${s >= SB.best && s > 0 ? ' — your best yet' : ''}. Space to go again.`; fx.play(s >= 6 ? 'ding' : 'tick'); }
      else { SB.msg = `${s} on the board so far.`; nextPuck(); }
    }
    for (const p of SB.pucks) p.m.position.set(it.x + p.x, it.y + 0.011, it.zf - p.u);
  }
  function shuffleKey(e, down) {
    if (!SB.on) return false;
    const c = e.code;
    if (c === 'KeyQ' || c === 'Backspace' || c === 'Tab') { if (down) shuffleStop(); return true; }
    if (c === 'Space' || c === 'KeyE') {
      if (down && !e.repeat) {
        if (SB.thrown >= 4) { for (const p of SB.pucks) sbG.remove(p.m); SB.pucks = []; SB.thrown = 0; SB.msg = ''; nextPuck(); return true; }
        const cur = SB.pucks[SB.pucks.length - 1]; if (cur && !cur.live && !SB.waiting) { SB.charging = true; SB.t = 0; }
      } else if (!down && SB.charging) {
        SB.charging = false; const cur = SB.pucks[SB.pucks.length - 1];
        cur.live = true; cur.vu = 1.9 + SB.power * 3.2; cur.vx = 0; SB.waiting = true; fx.play('slide');
      }
      return true;
    }
    if (c === 'KeyA' || c === 'ArrowLeft') { if (down) SB.aim = Math.max(-0.2, SB.aim - 0.03); return true; }   // (looking along the table, your right is +x)
    if (c === 'KeyD' || c === 'ArrowRight') { if (down) SB.aim = Math.min(0.2, SB.aim + 0.03); return true; }
    return ['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'].includes(c);
  }
  function shuffleMouse(e) { if (!SB.on) return false; SB.aim = Math.max(-0.2, Math.min(0.2, SB.aim + e.movementX * 0.0008)); A.P.pitch = Math.max(-0.7, Math.min(0.1, A.P.pitch - e.movementY * 0.0015)); return true; }
  function shuffleHud() {
    if (!SB.on) return '';
    const bar = '█'.repeat(Math.round(SB.power * 16)).padEnd(16, '·');
    return `SHUFFLEBOARD   puck ${Math.min(4, SB.thrown + 1)} of 4   best ${SB.best}\nweight ${bar}\n${SB.msg}`;
  }

  // ---- the piano: A S D F G H J K L ; ' are the white keys, W E T Y U O P the black; Z and X change octave ----
  const PK = { KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16, Quote: 17 };
  let oct = 0; const voices = new Map();
  function note(code, down) {
    const s = A.snd(); if (!s) return;
    const a = s.a, t = a.currentTime;
    if (!down) { const v = voices.get(code); if (v) { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.setTargetAtTime(0, t, 0.09); setTimeout(() => v.o.forEach((o) => o.stop()), 900); voices.delete(code); } return; }
    if (voices.has(code)) return;
    const n = PK[code] + 12 * oct, f = 261.63 * Math.pow(2, n / 12);
    const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.006); g.gain.setTargetAtTime(0.0, t + 0.01, 0.9 * Math.pow(0.85, n / 12 + 1));
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.setTargetAtTime(f * 2.5, t, 0.4);
    g.connect(lp).connect(s.master);
    const os = [[1, 'triangle', 0.7], [2, 'sine', 0.35], [3, 'sine', 0.12], [1.003, 'sine', 0.4]].map(([m, type, v]) => { const o = a.createOscillator(); o.type = type; o.frequency.value = f * m; const og = a.createGain(); og.gain.value = v; o.connect(og).connect(g); o.start(t); return o; });
    voices.set(code, { g, o: os });
    fx.play('hammer');
  }
  function pianoKey(e, down) {
    if (e.code === 'KeyZ' && down) { oct = Math.max(-2, oct - 1); A.toast(`octave ${oct >= 0 ? '+' : ''}${oct}`); return true; }
    if (e.code === 'KeyX' && down) { oct = Math.min(2, oct + 1); A.toast(`octave ${oct >= 0 ? '+' : ''}${oct}`); return true; }
    if (PK[e.code] !== undefined) { if (!e.repeat) note(e.code, down); return true; }
    return false;
  }
  function pianoStop() { for (const code of [...voices.keys()]) note(code, false); }

  return { chess, poker, patience, dice, jigsaw, shuffleStart, shuffleStop, shuffleStep, shuffleKey, shuffleMouse, shuffleHud, get shuffling() { return SB.on; }, pianoKey, pianoStop, get oct() { return oct; }, _chess: { legal, make, best, newChess, judge } };
}
