// Carriage: the rules of backgammon, and how the other player picks a move. Only sums: the board and its men are board-gammon.js.
// A board is 28 numbers: b[1..24] the points (white's men above nought, black's below), b[0] white's off, b[25] black's off, b[26] white's on the
// bar, b[27] black's on the bar. White goes down from 24 to 1, black up from 1 to 24.
export const newBoard = () => { const b = Array(28).fill(0); b[24] = 2; b[13] = 5; b[8] = 3; b[6] = 5; b[1] = -2; b[12] = -5; b[17] = -3; b[19] = -5; return b; };
const sign = (who) => (who === 'w' ? 1 : -1), bar = (who) => (who === 'w' ? 26 : 27), off = (who) => (who === 'w' ? 0 : 25), other = (who) => (who === 'w' ? 'b' : 'w');
// how far a man on p still has to go
const left = (who, p) => (who === 'w' ? p : 25 - p);
export function steps(b, who, d) {
  const s = sign(who), out = [], to = (from) => (who === 'w' ? from - d : from + d), free = (p) => b[p] * s >= -1;
  if (b[bar(who)]) { const p = who === 'w' ? 25 - d : d; if (free(p)) out.push([bar(who), p]); return out; }
  let far = 0; for (let p = 1; p < 25; p++) if (b[p] * s > 0) far = Math.max(far, left(who, p));
  for (let p = 1; p < 25; p++) { if (b[p] * s <= 0) continue; const t = to(p); if (t > 0 && t < 25) { if (free(t)) out.push([p, t]); } else if (far <= 6 && (left(who, p) === d || left(who, p) === far)) out.push([p, off(who)]); }
  return out;
}
export function step(b, who, [from, to]) {
  const s = sign(who), n = [...b]; if (from > 25) n[from]--; else n[from] -= s;
  if (to === 0 || to === 25) n[to]++; else if (n[to] === -s) { n[to] = s; n[bar(other(who))]++; } else n[to] += s; return n;
}
export const diceOf = (a, b) => (a === b ? [a, a, a, a] : [a, b]);
// every way a turn can go. ends: the boards it can finish on; on: the boards along the way. Each is keyed by its numbers, with how it was got to
export function plays(b, who, dice) {
  let most = 0; const seen = new Map();
  (function go(b, dice, how) { const k = b.join() + '|' + dice.length; if (seen.has(k)) return; seen.set(k, { b, how, n: how.length }); most = Math.max(most, how.length); for (const d of new Set(dice)) { const rest = [...dice]; rest.splice(rest.indexOf(d), 1); for (const m of steps(b, who, d)) go(step(b, who, m), rest, [...how, [...m, d]]); } })(b, dice, []);
  // you must use as many as you can, and if only one of two will go, the bigger
  let ends = [...seen.values()].filter((p) => p.n === most); if (most === 1 && dice.length === 2 && dice[0] !== dice[1]) { const big = Math.max(...ends.map((p) => p.how[0][2])); ends = ends.filter((p) => p.how[0][2] === big); }
  // (a board on the way only counts if it leads to one of the ends)
  const good = new Map(), on = new Map(); for (const e of ends) good.set(e.b.join(), e);
  (function go(b, dice, how) { if (how.length === most) return good.has(b.join()); let any = false; for (const d of new Set(dice)) { const rest = [...dice]; rest.splice(rest.indexOf(d), 1); for (const m of steps(b, who, d)) if (go(step(b, who, m), rest, [...how, [...m, d]])) any = true; } if (any && how.length && !on.has(b.join())) on.set(b.join(), { b, how }); return any; })(b, dice, []);
  return { most, ends: good, on };
}
export const pips = (b, who) => { let n = b[bar(who)] * 25; for (let p = 1; p < 25; p++) if (b[p] * sign(who) > 0) n += Math.abs(b[p]) * left(who, p); return n; };
export const won = (b) => (b[0] === 15 ? 'w' : b[25] === 15 ? 'b' : null);
// how good a board is for `who`, once they've moved: getting home, men left alone where they can be hit, points held, the other's men on the bar
function worth(b, who) {
  const s = sign(who), o = other(who); let v = (pips(b, o) - pips(b, who)) * 0.9 + b[off(who)] * 9 + b[bar(o)] * 16, run = 0, best = 0, behind = 0; for (let p = 1; p < 25; p++) if (b[p] * s < 0) behind = Math.max(behind, 25 - left(o, p) ? left(o, p) : 0);
  for (let q = 1; q < 25; q++) {      // q: how far from home
    const p = who === 'w' ? q : 25 - q, n = b[p] * s; if (n >= 2) { run++; best = Math.max(best, run); v += (q <= 6 ? 7 - (q < 3 ? 3 : 0) : q <= 8 ? 5 : q >= 19 ? 4 : 1.5); if (n > 3) v -= (n - 3) * 1.6; } else run = 0;
    if (n === 1) { let shots = 0; for (let e = 1; e < 25; e++) { const w = who === 'w' ? p - e : p + e, k = w < 1 || w > 24 ? 0 : b[w] * s; if (k < 0) shots += e <= 6 ? 11 + e : e <= 12 ? 4 : 0.6; } const lost = 25 - q; if (b[bar(o)]) shots += q <= 6 ? 8 : 0; v -= Math.min(30, shots) / 36 * (8 + lost * 0.95); }
  }
  return v + best * best * 0.7;
}
export function choose(b, who, dice) { const { ends } = plays(b, who, dice); let best = null, v = -1e9; for (const e of ends.values()) { const w = worth(e.b, who) + Math.random() * 0.8; if (w > v) { v = w; best = e; } } return best ? best.how : []; }
