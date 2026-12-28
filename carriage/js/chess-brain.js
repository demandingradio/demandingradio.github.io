// Carriage: thinking at chess, as well or as badly as you like. think(position, rating) gives the move somebody of that rating might play: how far
// ahead they look, how far out they are in weighing it up, and how often they simply don't see something, all come from the rating (measured by
// thousands of games of it against itself). Only sums, and it's run in a worker, chess-work.js. The rules, and what a position is, are chess.js's.
const N = 120, A8 = 21, at120 = (i) => A8 + (i >> 3) * 10 + (i & 7), at64 = (q) => (((q - A8) / 10) | 0) * 8 + (q - A8) % 10;
const WORTH = [0, 100, 320, 332, 500, 950, 0], CODE = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 }, OFF = 9;
const STEP = [[], [], [-21, -19, -12, -8, 8, 12, 19, 21], [-11, -9, 9, 11], [-10, -1, 1, 10], [-11, -10, -9, -1, 1, 9, 10, 11], [-11, -10, -9, -1, 1, 9, 10, 11]];
// where each man likes to stand, as white sees the board (from the top left)
const T = (s) => s.trim().split(/\s+/).map(Number);
const PST = [null,
  T('0 0 0 0 0 0 0 0 60 60 60 60 60 60 60 60 18 18 26 36 36 26 18 18 8 8 14 28 28 14 8 8 2 2 6 24 24 4 0 2 4 0 -4 4 4 -8 0 4 4 8 8 -18 -18 10 8 4 0 0 0 0 0 0 0 0'),
  T('-50 -36 -26 -24 -24 -26 -36 -50 -34 -16 2 4 4 2 -16 -34 -24 4 14 18 18 14 4 -24 -22 6 18 24 24 18 6 -22 -22 2 16 22 22 16 2 -22 -24 4 12 14 14 12 4 -24 -34 -16 2 6 6 2 -16 -34 -46 -34 -26 -24 -24 -26 -34 -46'),
  T('-18 -10 -10 -10 -10 -10 -10 -18 -8 2 2 2 2 2 2 -8 -8 4 8 10 10 8 4 -8 -8 8 8 14 14 8 8 -8 -8 4 14 14 14 14 4 -8 -6 12 12 10 10 12 12 -6 -8 14 4 6 6 4 14 -8 -18 -8 -12 -8 -8 -12 -8 -18'),
  T('4 6 8 10 10 8 6 4 14 18 18 18 18 18 18 14 -4 0 0 2 2 0 0 -4 -4 0 0 2 2 0 0 -4 -4 0 0 2 2 0 0 -4 -4 0 0 2 2 0 0 -4 -4 0 0 2 2 0 0 -4 -2 0 4 10 10 6 0 -2'),
  T('-16 -8 -6 -2 -2 -6 -8 -16 -8 0 2 2 2 2 0 -8 -6 2 6 6 6 6 2 -6 -2 2 6 8 8 6 2 -2 -2 2 6 8 8 6 2 -2 -6 4 6 6 6 6 4 -6 -8 0 4 4 4 2 0 -8 -16 -8 -6 2 -2 -6 -8 -16'),
  T('-40 -50 -50 -60 -60 -50 -50 -40 -40 -50 -50 -60 -60 -50 -50 -40 -40 -50 -50 -60 -60 -50 -50 -40 -40 -50 -50 -60 -60 -50 -50 -40 -30 -40 -40 -50 -50 -40 -40 -30 -16 -26 -28 -34 -34 -28 -26 -16 10 8 -10 -18 -18 -10 10 12 14 32 14 -6 0 4 34 16')];
const KEND = T('-46 -34 -24 -16 -16 -24 -34 -46 -26 -12 4 8 8 4 -12 -26 -20 8 22 28 28 22 8 -20 -20 8 26 34 34 26 8 -20 -20 4 24 32 32 24 4 -20 -22 0 14 20 20 14 0 -22 -30 -12 2 6 6 2 -12 -30 -50 -34 -24 -22 -24 -22 -34 -50');

const b = new Int8Array(N), hist = new Int16Array(2 * N * N), kill = new Int32Array(128);
let side = 1, ep = 0, cr = 0, kings = [0, 0], score = 0, big = 0, nodes = 0, stopAt = 0, out = false;
const pv = (p, q) => { const t = p < 0 ? -p : p, i = at64(q), j = p > 0 ? i : i ^ 56; return t === 6 ? 0 : WORTH[t] + PST[t][j]; };
const put = (q, p) => { b[q] = p; if (p) { score += p > 0 ? pv(p, q) : -pv(p, q); const t = p < 0 ? -p : p; if (t > 1 && t < 6) big += WORTH[t]; } }, lift = (q) => { const p = b[q]; if (p) { score -= p > 0 ? pv(p, q) : -pv(p, q); const t = p < 0 ? -p : p; if (t > 1 && t < 6) big -= WORTH[t]; } b[q] = 0; return p; };
function load(s) { b.fill(OFF); score = big = 0; for (let i = 0; i < 64; i++) { const c = s.b[i], q = at120(i); b[q] = 0; if (c !== '.') { const w = c === c.toUpperCase(), p = CODE[c.toLowerCase()] * (w ? 1 : -1); put(q, p); if (p === 6) kings[0] = q; if (p === -6) kings[1] = q; } } side = s.turn === 'w' ? 1 : -1; ep = s.ep >= 0 ? at120(s.ep) : 0; cr = (s.cr.K ? 1 : 0) | (s.cr.Q ? 2 : 0) | (s.cr.k ? 4 : 0) | (s.cr.q ? 8 : 0); }
function hit(q, by) {          // is this square attacked by that side?
  if (b[q + 9 * by] === by || b[q + 11 * by] === by) return true; for (const d of STEP[2]) if (b[q + d] === 2 * by) return true; for (const d of STEP[6]) if (b[q + d] === 6 * by) return true;
  for (const d of STEP[3]) { let t = q + d; while (b[t] === 0) t += d; if (b[t] === 3 * by || b[t] === 5 * by) return true; } for (const d of STEP[4]) { let t = q + d; while (b[t] === 0) t += d; if (b[t] === 4 * by || b[t] === 5 * by) return true; } return false;
}
// a move is a number: from + to × 128 + kind × 16384 (1 two squares, 2 in passing, 3 castling, 4 to a queen)
function moves(takes) {
  const L = [], me = side;
  for (let r = 0; r < 8; r++) for (let q = A8 + r * 10, e = q + 8; q < e; q++) {
    const p = b[q] * me; if (p <= 0 || p === OFF) continue;
    if (p === 1) { const f = q - 10 * me, last = me > 0 ? f < 29 : f > 90, k = last ? 65536 : 0; if (b[f] === 0 && (!takes || last)) { L.push(q + f * 128 + k); if (!takes && (me > 0 ? q > 80 : q < 39) && b[f - 10 * me] === 0) L.push(q + (f - 10 * me) * 128 + 16384); } for (const t of [f - 1, f + 1]) { const c = b[t]; if (c !== OFF && c * me < 0) L.push(q + t * 128 + k); else if (t === ep && ep) L.push(q + t * 128 + 32768); } continue; }
    const S = STEP[p]; if (p === 2 || p === 6) { for (let i = 0; i < 8; i++) { const t = q + S[i], c = b[t]; if (c === OFF) continue; if (c === 0 ? !takes : c * me < 0) L.push(q + t * 128); } }
    else for (let i = 0; i < S.length; i++) { let t = q + S[i]; while (b[t] === 0) { if (!takes) L.push(q + t * 128); t += S[i]; } if (b[t] !== OFF && b[t] * me < 0) L.push(q + t * 128); }
    if (p === 6 && !takes) { const c = me > 0 ? cr & 3 : cr >> 2; if (c && !hit(q, -me)) { if (c & 1 && !b[q + 1] && !b[q + 2] && !hit(q + 1, -me)) L.push(q + (q + 2) * 128 + 49152); if (c & 2 && !b[q - 1] && !b[q - 2] && !b[q - 3] && !hit(q - 1, -me)) L.push(q + (q - 2) * 128 + 49152); } }
  } return L;
}
const RIGHTS = new Int8Array(N).fill(15); RIGHTS[95] = 12; RIGHTS[98] = 14; RIGHTS[91] = 13; RIGHTS[25] = 3; RIGHTS[28] = 11; RIGHTS[21] = 7;
// makes it; gives back what's wanted to take it back, or null if it leaves the king to be taken
function go(m) {
  const f = m & 127, t = m >> 7 & 127, k = m >> 14, U = { m, cap: 0, ep, cr, score, big }, p = lift(f); U.cap = lift(t); put(t, k === 4 ? 5 * side : p); if (k === 2) U.pawn = lift(t + 10 * side); if (k === 3) { const [a, z] = t > f ? [f + 3, f + 1] : [f - 4, f - 1]; put(z, lift(a)); }
  if (p === 6 * side) kings[side > 0 ? 0 : 1] = t; ep = k === 1 ? (f + t) >> 1 : 0; cr &= RIGHTS[f] & RIGHTS[t]; side = -side; if (hit(kings[side > 0 ? 1 : 0], side)) { back(U, p); return null; } U.p = p; return U;
}
function back(U, p = U.p) { const f = U.m & 127, t = U.m >> 7 & 127, k = U.m >> 14; side = -side; b[t] = U.cap; b[f] = p; if (k === 2) b[t + 10 * side] = U.pawn; if (k === 3) { const [a, z] = t > f ? [f + 3, f + 1] : [f - 4, f - 1]; b[a] = b[z]; b[z] = 0; } if (p === 6 * side) kings[side > 0 ? 0 : 1] = f; ep = U.ep; cr = U.cr; score = U.score; big = U.big; }
function weigh() { const e = Math.max(0, Math.min(1, (2600 - big) / 1800)), a = at64(kings[0]), z = at64(kings[1]) ^ 56; let v = score + (PST[6][a] - PST[6][z]) * (1 - e) + (KEND[a] - KEND[z]) * e; if (e > 0.6 && Math.abs(v) > 300) { const w = v > 0 ? 1 : 0, l = at64(kings[w]), o = at64(kings[1 - w]); const far = Math.abs(3.5 - (l & 7)) + Math.abs(3.5 - (l >> 3)), near = Math.abs((l & 7) - (o & 7)) + Math.abs((l >> 3) - (o >> 3)); v += (v > 0 ? 1 : -1) * (far * 9 - near * 4); } return v * side + 8; }
const order = (L, first, ply) => { const S = L.map((m) => { const t = m >> 7 & 127, c = Math.abs(b[t]); return m === first ? 1e9 : c && c !== OFF ? 1e6 + WORTH[c] * 10 - Math.abs(b[m & 127]) : m >> 14 === 4 ? 9e5 : m === kill[ply] ? 8e5 : hist[(side > 0 ? 0 : N * N) + (m & 127) * N + t]; }); return L.map((m, i) => [S[i], m]).sort((x, y) => y[0] - x[0]); };
function calm(a, z, ply) { nodes++; const s = weigh(); if (s >= z) return s; if (s > a) a = s; if (ply > 24) return a; for (const [, m] of order(moves(true), 0, 0)) { if (s + WORTH[Math.abs(b[m >> 7 & 127])] + 180 < a && m >> 14 !== 4) continue; const U = go(m); if (!U) continue; const v = -calm(-z, -a, ply + 1); back(U); if (v > a) { a = v; if (a >= z) return a; } } return a; }
function look(d, a, z, ply) {
  if (nodes > 2000 && (nodes & 511) === 0 && Date.now() > stopAt) out = true; if (out) return 0; const ch = hit(kings[side > 0 ? 0 : 1], -side); if (ch) d++; if (d <= 0) return calm(a, z, ply); nodes++;
  if (d > 2 && !ch && big > 1500 && z < 9000) { const e = ep; ep = 0; side = -side; const v = -look(d - 3, -z, -z + 1, ply + 1); side = -side; ep = e; if (v >= z) return v; }
  let n = 0; const L = order(moves(false), 0, ply); for (const [k, m] of L) { const U = go(m); if (!U) continue; n++; let v; if (n > 4 && d > 2 && k < 8e5 && !ch) { v = -look(d - 2, -a - 1, -a, ply + 1); if (v > a) v = -look(d - 1, -z, -a, ply + 1); } else v = -look(d - 1, -z, -a, ply + 1); back(U); if (out) return 0; if (v > a) { a = v; if (a >= z) { if (k < 8e5) { kill[ply] = m; const h = (side > 0 ? 0 : N * N) + (m & 127) * N + (m >> 7 & 127); hist[h] = Math.min(30000, hist[h] + d * d); } return a; } } }
  return n ? a : ch ? ply - 10000 : 0;
}
// how somebody of this rating thinks: how deep, how far out in weighing it up (hundredths of a pawn), how often a move of theirs is made without looking
const LEVELS = [[300, 1, 330, 0.5], [600, 1, 200, 0.32], [800, 1, 135, 0.19], [1000, 2, 165, 0.17], [1200, 2, 95, 0.09], [1400, 3, 95, 0.06], [1600, 3, 50, 0.025], [1800, 4, 38, 0.008], [2000, 5, 22, 0], [2200, 6, 3, 0]];
export function levelOf(r) { let i = LEVELS.findIndex((q) => q[0] > r); if (i < 0) return LEVELS[LEVELS.length - 1].slice(1); if (i === 0) return LEVELS[0].slice(1); const A = LEVELS[i - 1], Z = LEVELS[i], k = (r - A[0]) / (Z[0] - A[0]); return [Math.random() < k ? Z[1] : A[1], A[2] + (Z[2] - A[2]) * k, A[3] + (Z[3] - A[3]) * k]; }
const bell = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73;
export function think(s, rating, { ms = 1400, level } = {}) {
  load(s); nodes = 0; out = false; hist.fill(0); kill.fill(0); stopAt = Date.now() + ms; let [deep, noise, slip] = level || levelOf(rating); const L = []; for (const m of moves(false)) { const U = go(m); if (U) { L.push(m); back(U); } } if (!L.length) return null;
  if (Math.random() < slip) { deep = 1; noise = Math.max(noise, 90) * 1.3; }
  const off = new Map(L.map((m) => [m, bell() * noise])); let best = L[0], R = L.map((m) => [0, m]);
  for (let d = 1; d <= deep; d++) { const seen = []; let a = -30000; for (const [, m] of R) { const U = go(m), wide = 3 * noise + 20; let v = -look(d - 1, -30000, -(a - wide), 1); back(U); if (out) break; v += off.get(m); seen.push([v, m]); if (v > a) a = v; } if (out && seen.length < R.length) { if (seen.length > 1) { seen.sort((x, y) => y[0] - x[0]); best = seen[0][1]; } break; } seen.sort((x, y) => y[0] - x[0]); R = seen; best = R[0][1]; if (R[0][0] > 9000) break; }
  const f = at64(best & 127), t = at64(best >> 7 & 127), k = best >> 14, mv = { from: f, to: t }; if (s.b[f].toLowerCase() === 'p') mv.promo = t < 8 || t > 55; if (k === 1) mv.dbl = true; if (k === 2) mv.epTake = true; if (k === 3) mv.castle = best >> 7 & 127 > (best & 127) ? 'k' : 'q'; if (k === 3) mv.castle = t > f ? 'k' : 'q'; mv.nodes = nodes; return mv;
}
// for the tests: how many positions there are d moves on
export function count(s, d) { load(s); const c = (n) => { if (!n) return 1; let t = 0; for (const m of moves(false)) { const U = go(m); if (!U) continue; t += c(n - 1); back(U); } return t; }; return c(d); }
