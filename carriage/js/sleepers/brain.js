// Forty Winks: how anybody but you plays. It tries everything it could do next, rings the bell in its head after each and lets the other side's dreams strike
// back, and takes whatever leaves it best off; then again, until ringing the bell is the best thing left. How good they are is how clearly they see that
// (skill, 0 to 1), and whether they think of everything. It never looks at your hand, or at what your alarms are: only that they're set (and the
// good ones, seeing one set, send something small in first to find out).
import { CARDS } from './cards.js';
import { copy, play, move, bell, canPlay, canMove, power, health, wants, begin, redraw, kws, BERTHS, SLEEP } from './rules.js';
const worth = (S, w, i) => { const u = S.sides[w].row[i], p = power(S, w, i), h = Math.min(9, health(S, w, i)), k = kws(S, w, i), c = CARDS[u.id]; let v = p * 1.15 + h * 0.62 + 0.4 + (u.charms ? u.charms.length * 0.6 : 0); v += (k.flit ? p * 0.45 : 0) + (k.twice ? p * 0.9 : 0) + (k.guard ? 0.6 : 0) + (k.heavy ? p * 0.12 : 0) + (k.dread ? 1.6 : 0) + (k.veil ? 1.2 : 0) + (k.lull ? p * 0.35 : 0) + (k.thorn || 0) * 0.7 + (k.mend ? 0.8 : 0); if (!u.hush) { for (const e of ['dawn', 'ring', 'friend', 'loss', 'noise', 'kill']) if (c.on[e]) v += (c.on[e][0][1] === 'self' && c.on[e][0][0] !== 'grow') ? -0.5 : 1.3; if (c.on.gone) v += 0.5; if (c.aura) v += 1.2; } return v; };
export function score(S, me) {
  if (S.over !== null) return S.over === me ? 1000 : -1000; const a = S.sides[me], b = S.sides[1 - me]; let v = 0; for (let i = 0; i < BERTHS; i++) { if (a.row[i]) v += worth(S, me, i); if (b.row[i]) v -= worth(S, 1 - me, i); }
  const K = 24 / SLEEP, fear = (m) => { const n = m * K; return (n >= 12 ? (n - 12) * 0.55 + 12 : n * 1.0) - (n < 7 ? (7 - n) * 0.9 : 0); };
  // an alarm that's set is worth about what it cost, and one of theirs is a worry
  for (const c of a.set) v += 0.7 + CARDS[c.id].cost * 0.75; v -= b.set.length * 1.6;
  // and what a berth's fitted with goes on being worth something
  for (const f of a.fix) if (f) v += 0.6 + CARDS[f.id].cost * 0.8; for (const f of b.fix) if (f) v -= 0.5 + CARDS[f.id].cost * 0.7;
  return v + fear(a.sleep) - fear(b.sleep) * 1.12 + Math.min(6, a.hand.length) * 1.25 - Math.min(6, b.hand.length) * 0.9;
}
// what it'd be like once the bell's been rung, and they've struck back
function after(S, me) { const T = copy(S); bell(T, false); if (T.over === null) { T.n++; bell(T, false); } return score(T, me); }
export function options(S) {
  const L = [], q = S.sides[S.turn], done = new Set();
  q.hand.forEach((c, h) => { if (!canPlay(S, h) || done.has(c.id)) return; done.add(c.id); const w = wants(c.id); if (!w) L.push(['play', h, 0]); else for (let i = 0; i < BERTHS; i++) if (w === 'spot' || (w === 'berth' ? !q.row[i] : S.sides[w === 'pick' ? 1 - S.turn : S.turn].row[i])) L.push(['play', h, i]); });
  for (let i = 0; i < BERTHS; i++) for (const j of [i - 1, i + 1]) if (canMove(S, i, j)) L.push(['move', i, j]); return L;
}
// what it can see: everything but which alarms yours are (in its head they're nothing, and it walks into them)
const blind = (S, me) => { const T = copy(S); T.sides[1 - me].set = []; T.log = null; return T; };
export const doIt = (S, a) => (a[0] === 'play' ? play(S, a[1], a[2]) : move(S, a[1], a[2]));
// the next thing to do, or null for the bell
export function next(S, skill = 1, rnd = Math.random) {
  const me = S.turn, blur = (1 - skill) * 7, miss = (1 - skill) * 0.45, wary = skill > 0.7 && S.sides[1 - me].set.length > 0, came = S.sides[me].row.some((u) => u && u.since === S.n); S = blind(S, me); let best = null, top = after(S, me) + (rnd() - 0.5) * blur * 0.4 - 0.15;
  for (const a of options(S)) {
    if (rnd() < miss) continue; const T = copy(S); T.seed = Math.floor(rnd() * 1e9); if (!doIt(T, a)) continue; let v = after(T, me);
    // the sharpest think one thing further
    if (skill > 0.8 && T.over === null) { let v2 = v; const L = options(T); for (let k = 0; k < Math.min(7, L.length); k++) { const U = copy(T), b = L[Math.floor(rnd() * L.length)]; if (b[0] === 'move' && a[0] === 'move') continue; if (doIt(U, b)) v2 = Math.max(v2, after(U, me) - 0.3); } v = v2; }
    if (a[0] === 'play' && skill < 0.9) v += 1.0 - skill;
    // (an alarm's set against them, and nothing's gone in yet this turn: the dear ones can wait)
    if (wary && !came && a[0] === 'play') { const c = CARDS[S.sides[me].hand[a[1]].id]; if (!c.noise) v -= Math.min(2.4, c.cost * 0.45); } v += (rnd() - 0.5) * blur; if (v > top) { top = v; best = a; }
  }
  return best;
}
// before the first turn: what a hand's not worth keeping (the dear ones, when there's nothing to do early). Their own card they keep
export function mull(S, w, skill = 1, own = null) { if (skill < 0.45) return; const h = S.sides[w].hand, cheap = h.filter((c) => CARDS[c.id].cost <= 3 && !CARDS[c.id].noise).length, back = []; h.forEach((c, i) => { const k = CARDS[c.id].cost; if (c.id !== own && (k >= 6 || k >= 5 && cheap < 2 || k >= 4 && cheap === 0)) back.push(i); }); if (back.length) redraw(S, w, back); }
export function turn(S, skill, rnd) { for (let k = 0; k < 14 && S.over === null; k++) { const a = next(S, skill, rnd); if (!a || !doIt(S, a)) break; } bell(S); }
// from a rating: 600 hardly looks, 1700 hardly misses
export const skillOf = (r) => Math.max(0.05, Math.min(1, (r - 560) / 1080));
export { begin };
