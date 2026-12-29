// Forty Winks (it was called Sleepers once, and the files still are): the rules. Two sleepers face each other on a night train, five berths each. You send dreams into your berths (they cost depth, and you've one
// more of it each turn); you ring the bell and your turn's over: every dream that didn't arrive just now strikes whatever faces it, or, with nobody
// facing it, the other sleeper. Whoever's out of sleep wakes, and has lost. One dream may step to the next berth each turn. What's going by outside
// alters things for both of you, and you can see what's coming. Besides dreams there are noises (once, and gone), charms (they stay on a dream of yours),
// signals (they change what's outside until you've both had a turn) and alarms (set unseen, two at most, and off they go when the other sleeper does what
// they're waiting for), and fixtures (fitted to one of your berths for good: whatever dream's there has the good of it). You begin with 2 depth. On the turn
// it arrives a dream can strike another dream at most, never the sleeper. Nothing here knows about screens: log, if it's there, is told everything that happens.
import { CARDS, callOf, COUNTRY } from './cards.js';
export const SLEEP = 11, MOST = 16, BERTHS = 5, HAND = 8, DEEP = 10, ALARMS = 2, START = 2;
export { COUNTRY };
const WILD = Object.keys(COUNTRY);
export function rand(S) { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ S.seed >>> 15, 1 | S.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pickOne = (S, L) => L[Math.floor(rand(S) * L.length)], shuffle = (S, L) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const along = (S) => pickOne(S, S.road.length && S.road[S.road.length - 1] !== 'fields' && rand(S) < 0.3 ? ['fields'] : WILD.filter((w) => w !== 'fields' && !S.road.slice(-3).includes(w)));

// decks: [yours, theirs] (lists of ids); first: who begins; out: what's really outside, if that's one of these
// keep: [yours, theirs], a card each of you is sure to begin with (somebody's own)
export function deal(decks, { seed = Math.floor(Math.random() * 1e9), first = 0, out = null, sleep = [SLEEP, SLEEP], keep = [null, null] } = {}) {
  const S = { seed, uid: 1, n: 0, turn: first, first, over: null, due: 2, road: [], sides: decks.map((d, i) => ({ sleep: sleep[i], full: START - 1, depth: 0, deck: [], hand: [], row: Array(BERTHS).fill(null), fix: Array(BERTHS).fill(null), lost: [], set: [], fell: 0, tired: 0, moved: false })), log: null };
  S.road.push(out || 'fields'); S.road.push(along(S)); S.road.push(along(S));
  S.sides.forEach((q, i) => { q.deck = shuffle(S, decks[i].map((id) => ({ id, u: S.uid++ }))); const k = keep[i] ? q.deck.findIndex((c) => c.id === keep[i]) : -1; if (k > 0) q.deck.unshift(q.deck.splice(k, 1)[0]); q.hand = q.deck.splice(0, i === first ? 4 : 5); }); return S;
}
// before the first turn: put any of these back (by place in the hand) and draw as many others
export function redraw(S, w, places) { const q = S.sides[w], back = q.hand.filter((c, i) => places.includes(i)); q.hand = q.hand.filter((c, i) => !places.includes(i)); q.hand.push(...q.deck.splice(0, back.length)); q.deck.push(...back); shuffle(S, q.deck); }
export function copy(S) { return { ...S, log: null, road: S.road.slice(), sides: S.sides.map((q) => ({ ...q, deck: q.deck.slice(), hand: q.hand.slice(), lost: q.lost.slice(), set: q.set.slice(), fix: q.fix.slice(), row: q.row.map((u) => u && { ...u, kw: { ...u.kw } }) })) }; }

const say = (S, t, o) => { if (S.log) S.log({ t, ...o }); }, at = (S, u) => { for (let w = 0; w < 2; w++) { const i = S.sides[w].row.indexOf(u); if (i >= 0) return [w, i]; } return null; };
const near = (row, i) => [row[i - 1], row[i + 1]].filter(Boolean), aura = (row, i, k) => near(row, i).reduce((n, u) => n + (!u.hush && CARDS[u.id].aura ? CARDS[u.id].aura[k] : 0), 0);
export const here = (S) => S.road[0];
// what a berth's fitted with, and what a dream is with that counted in
const fixAt = (S, w, i) => { const f = S.sides[w].fix[i]; return f ? CARDS[f.id].fix : null; };
export const kwOf = (S, w, i, k) => { const u = S.sides[w].row[i]; if (!u) return 0; const f = fixAt(S, w, i); return u.kw[k] || (f && f.kw[k]) || 0; };
export const kws = (S, w, i) => { const u = S.sides[w].row[i], f = fixAt(S, w, i); return f ? { ...f.kw, ...u.kw } : { ...u.kw }; };
export function power(S, w, i) { const q = S.sides[w], u = q.row[i]; const f = fixAt(S, w, i); let p = u.p + aura(q.row, i, 0) + (f ? f.p : 0); if (!u.hush && CARDS[u.id].pow === 'lost') p += Math.floor(q.fell / 2); if (here(S) === 'tunnel') p--; if (here(S) === 'steam' && p > 0) p++; return Math.max(0, p); }
export function health(S, w, i) { const u = S.sides[w].row[i], f = fixAt(S, w, i); return u.h + aura(S.sides[w].row, i, 1) + (f ? f.h : 0) - u.d; }
export function cost(S, id) { const c = CARDS[id]; return Math.max(0, c.cost + (c.noise ? 0 : here(S) === 'snow' ? 1 : here(S) === 'sea' ? -1 : 0)); }
export const awake = (S, u) => { if (u.since < S.n || u.kw.quick || here(S) === 'crossing') return true; const p = at(S, u); return !!p && !!kwOf(S, p[0], p[1], 'quick'); };
// what the dream in berth i would strike: a dream, or null for the sleeper. A guard beside an empty berth takes what's aimed there; a dream that flits goes
// over whatever faces it. On the turn it arrives a dream strikes the dream in front of it or nothing (false): never the sleeper
function aim(S, w, i) {
  const u = S.sides[w].row[i], foe = S.sides[1 - w], fresh = u.since === S.n; let t = foe.row[i];
  if (!t) { for (const j of [i - 1, i + 1]) if (foe.row[j] && kwOf(S, 1 - w, j, 'guard')) { t = foe.row[j]; break; } } else if (!fresh && kwOf(S, w, i, 'flit') && !kwOf(S, 1 - w, i, 'flit')) t = null;
  return !t && fresh ? false : t || null;
}
export const strikes = (S, w, i) => { const u = S.sides[w].row[i]; return !!u && awake(S, u) && power(S, w, i) > 0 && !(here(S) === 'fog' && (i === 0 || i === BERTHS - 1)) && aim(S, w, i) !== false; };

// ---------- things that happen ----------
function lose(S, w, n, from) { if (n <= 0 || S.over !== null) return; const q = S.sides[w]; q.sleep -= n; say(S, 'wake', { w, n, from }); if (q.sleep <= 0) { S.over = 1 - w; say(S, 'over', { w: 1 - w }); } }
function rest(S, w, n) { const q = S.sides[w], m = Math.min(n, MOST - q.sleep); if (m > 0 && S.over === null) { q.sleep += m; say(S, 'rest', { w, n: m }); } }
function draw(S, w, n = 1) { const q = S.sides[w]; for (let k = 0; k < n && S.over === null; k++) { const c = q.deck.shift(); if (!c) { q.tired++; say(S, 'tired', { w, n: q.tired }); lose(S, w, q.tired); continue; } if (q.hand.length >= HAND) { q.lost.push(c.id); say(S, 'burn', { w, id: c.id }); continue; } q.hand.push(c); say(S, 'draw', { w, u: c.u }); } }
function hit(S, u, n, by, dread) {
  const p = at(S, u); if (!p || n <= 0 || S.over !== null) return 0; if (u.kw.veil) { delete u.kw.veil; say(S, 'veil', { u: u.u }); return 0; }
  const had = health(S, ...p); u.d += n; say(S, 'hurt', { u: u.u, n }); if (dread) u.d = 999; if (health(S, ...p) <= 0) { ended(S, u, by); return Math.max(0, n - had); } trig(S, u, 'hurt'); return 0;
}
function ended(S, u, by) { const p = at(S, u); if (!p) return; const [w, i] = p, q = S.sides[w]; q.row[i] = null; q.fell++; if (CARDS[u.id].rare < 5) q.lost.push(u.id); say(S, 'gone', { u: u.u, w, i });
  // its charms are yours again
  for (const id of u.charms || []) { if (q.hand.length < HAND) { const x = { id, u: S.uid++ }; q.hand.push(x); say(S, 'draw', { w, u: x.u, back: true }); } else q.lost.push(id); } u.charms = [];
  trig(S, u, 'gone', { w, i }); fixTrig(S, w, i, 'fgone'); for (const o of q.row) if (o) trig(S, o, 'loss'); if (by && at(S, by)) trig(S, by, 'kill'); settle(S); }
// (somebody who only stood because of who was beside them)
function settle(S) { for (let w = 0; w < 2; w++) for (let i = 0; i < BERTHS; i++) { const u = S.sides[w].row[i]; if (u && health(S, w, i) <= 0) { ended(S, u); return; } } }
function arrive(S, w, id, i, card) { const c = CARDS[id], u = { u: card ? card.u : S.uid++, id, p: c.p, h: c.h, d: 0, kw: { ...c.kw }, since: S.n, hush: false, steps: 0, charms: [] }; S.sides[w].row[i] = u; say(S, 'arrive', { u: u.u, w, i, id }); trig(S, u, 'arrive'); if (at(S, u)) fixTrig(S, w, i, 'fcome', { it: u }); if (at(S, u)) for (const o of S.sides[w].row.slice()) if (o && o !== u) trig(S, o, 'friend', { it: u }); if (w === S.turn && at(S, u)) trip(S, 1 - w, 'come', { it: u, i }); return u; }
// an alarm of w's that's been waiting for this goes off (the one that's waited longest), and is lost. True if it stopped whatever set it off
function trip(S, w, when, x = {}) { const q = S.sides[w]; if (S.over !== null) return false; const k = q.set.findIndex((c) => CARDS[c.id].on[when]); if (k < 0) return false; const [c] = q.set.splice(k, 1); q.lost.push(c.id); say(S, 'alarm', { w, id: c.id, u: c.u }); const ctx = { w, i: x.i ?? 2, u: null, it: x.it, noise: true, stop: false }; for (const a of CARDS[c.id].on[when]) run(S, a, ctx); return ctx.stop; }
function step(S, w, i, j) { const r = S.sides[w].row, a = r[i], b = r[j]; r[i] = b; r[j] = a; say(S, 'move', { w, i, j }); if (a) trig(S, a, 'moved'); settle(S); }
let deep = 0;
// what a berth's fitted with does (as your turn begins, when a dream arrives there, when one's gone from it)
function fixTrig(S, w, i, when, x = {}) { const f = S.sides[w].fix[i]; if (!f || S.over !== null) return; const L = CARDS[f.id].on[when]; if (!L || deep > 12) return; const r = S.sides[w].row; let said = false; deep++;
  try { for (const a of L) { if (a[0] === 'ifempty') { if (r[i]) break; continue; } if (a[0] === 'iffull') { if (!r[i]) break; continue; } if (!said) { said = true; say(S, 'fixdoes', { w, i }); } run(S, a, { w, i, u: null, it: x.it || r[i] || null, noise: true }); } } finally { deep--; } }
function trig(S, u, when, x = {}) { if (u.hush || S.over !== null) return; const L = CARDS[u.id].on[when]; if (!L || deep > 12) return; const p = at(S, u) || [x.w, x.i]; say(S, 'does', { u: u.u, when }); deep++; try { for (const a of L) run(S, a, { w: p[0], i: (at(S, u) || p)[1], u, it: x.it, noise: false }); } finally { deep--; } }
function whom(S, a, c) {
  const me = S.sides[c.w].row, them = S.sides[1 - c.w].row, L = them.filter(Boolean), rank = (o) => { const [w, i] = at(S, o); return [power(S, w, i), health(S, w, i)]; };
  switch (a) {
    case 'self': return c.u ? [c.u] : []; case 'facing': return [them[c.i]].filter(Boolean); case 'beside': return near(me, c.i); case 'mine': return me.filter((o) => o && o !== c.u); case 'theirs': return L; case 'all': return [...me, ...them].filter((o) => o && o !== c.u);
    case 'kin': return c.u ? me.filter((o) => o && o !== c.u && CARDS[o.id].line === CARDS[c.u.id].line) : [];
    case 'low': { const M = me.filter((o) => o && o !== c.u), rk = (o) => { const [w, i] = at(S, o); return power(S, w, i) * 100 + health(S, w, i); }; return M.sort((x, y) => rk(x) - rk(y)).slice(0, 1); } case 'any': return L.length ? [pickOne(S, L)] : []; case 'any2': { const M = me.filter((o) => o && o !== c.u); return M.length ? [pickOne(S, M)] : []; }
    case 'weak': return L.slice().sort((x, y) => rank(x)[1] - rank(y)[1] || rank(x)[0] - rank(y)[0]).slice(0, 1); case 'strong': return L.slice().sort((x, y) => rank(y)[0] - rank(x)[0] || rank(y)[1] - rank(x)[1]).slice(0, 1);
    case 'it': return c.it && at(S, c.it) ? [c.it] : []; case 'pick': case 'pal': return c.to && at(S, c.to) ? [c.to] : [];
  }
  return [];
}
function run(S, a, c) {
  if (S.over !== null) return; const [op, t] = a, n = +a[2] || 0, me = S.sides[c.w];
  switch (op) {
    case 'hurt': for (const o of whom(S, t, c)) hit(S, o, n, c.u !== o ? c.u : null); break;
    case 'heal': for (const o of whom(S, t, c)) if (o.d > 0) { o.d = Math.max(0, o.d - n); say(S, 'heal', { u: o.u, n }); } break;
    case 'wake': if (t === 'self') lose(S, c.w, n); else lose(S, 1 - c.w, +t); break; case 'rest': rest(S, c.w, +t); break; case 'draw': draw(S, c.w, +t); break; case 'depth': me.depth += +t; say(S, 'depth', { w: c.w }); break;
    case 'toss': { const q = S.sides[1 - c.w]; for (let k = 0; k < +t && q.hand.length; k++) { const x = q.hand.shift(); q.lost.push(x.id); say(S, 'toss', { w: 1 - c.w, u: x.u, id: x.id }); } break; }
    case 'fetch': for (let k = 0; k < +t; k++) { const L = me.lost.filter((id) => !CARDS[id].noise); if (!L.length || me.hand.length >= HAND) break; const id = L[L.length - 1]; me.lost.splice(me.lost.lastIndexOf(id), 1); const x = { id, u: S.uid++ }; me.hand.push(x); say(S, 'draw', { w: c.w, u: x.u, back: true }); } break;
    case 'recall': if (me.hand.length < HAND) { const j = me.lost.lastIndexOf(c.u.id); if (j >= 0) me.lost.splice(j, 1); const x = { id: c.u.id, u: S.uid++ }; me.hand.push(x); say(S, 'draw', { w: c.w, u: x.u, back: true }); } break;
    case 'grow': { const p = n, h = +a[3] || 0; for (const o of whom(S, t, c)) { o.p = Math.max(0, o.p + p); o.h += h; say(S, 'grow', { u: o.u, p, h }); } settle(S); break; }
    case 'give': for (const o of whom(S, t, c)) { o.kw[a[2]] = Math.max(o.kw[a[2]] || 0, +a[3] || 1); say(S, 'give', { u: o.u, k: a[2] }); } break;
    case 'send': for (const o of whom(S, t, c)) { const p = at(S, o); if (!p) continue; const [w, i] = p, q = S.sides[w]; q.row[i] = null; const real = CARDS[o.id].rare < 5; if (real && q.hand.length < HAND) { q.hand.push({ id: o.id, u: o.u }); } else if (real) q.lost.push(o.id); for (const id of o.charms || []) q.lost.push(id); say(S, 'send', { u: o.u, w, i }); settle(S); } break;
    // pushed along: to whichever side's free, away from the middle of things if both are
    case 'shove': for (const o of whom(S, t, c)) { const p = at(S, o); if (!p) continue; const [w, i] = p, r = S.sides[w].row, F = [i + 1, i - 1].filter((j) => j >= 0 && j < BERTHS && !r[j]); if (F.length) step(S, w, i, F[0]); else say(S, 'stuck', { u: o.u }); } break;
    case 'gone': for (const o of whom(S, t, c)) ended(S, o, c.u); break;
    case 'stop': c.stop = true; break;
    // a signal: what's outside is something else (or the next thing, or the same for longer), until you've both had a turn
    case 'road': if (t === 'on') { S.road.shift(); S.road.push(along(S)); S.due = 2; } else if (t === 'stay') S.due += 2; else if (t === 'swap') { [S.road[0], S.road[1]] = [S.road[1], S.road[0]]; S.due = 2; } else { S.road[0] = t; S.due = 2; } say(S, 'road', { by: c.w }); break;
    case 'hush': for (const o of whom(S, t, c)) { o.hush = true; o.kw = {}; say(S, 'hush', { u: o.u }); } settle(S); break;
    case 'call': { const id = callOf(a), k = +a[a.length - 1]; for (let j = 0; j < k; j++) { const F = me.row.map((o, i) => (o ? -1 : i)).filter((i) => i >= 0); if (!F.length) break; F.sort((x, y) => Math.abs(x - (c.i ?? 2)) - Math.abs(y - (c.i ?? 2)) || x - y); arrive(S, c.w, id, F[0]); } break; }
  }
}

// ---------- a turn ----------
export function begin(S) {
  if (S.n > 0 && --S.due <= 0) { S.due = 2; S.road.shift(); S.road.push(along(S)); say(S, 'road', {}); }
  S.n++; const q = S.sides[S.turn]; q.full = Math.min(DEEP, q.full + 1); q.depth = q.full + (S.n === 2 ? 1 : 0); q.moved = false; q.rung = false; say(S, 'turn', { w: S.turn });
  if (S.n > 1) draw(S, S.turn, here(S) === 'station' ? 2 : 1);
  for (const u of q.row.slice()) if (u && at(S, u)) { if (here(S) === 'moon' && u.d) { u.d = 0; say(S, 'heal', { u: u.u, n: 9 }); } const m = kwOf(S, S.turn, at(S, u)[1], 'mend'); if (m && u.d) { u.d = Math.max(0, u.d - m); say(S, 'heal', { u: u.u, n: m }); } trig(S, u, 'dawn'); if (S.over !== null) return; }
  for (let i = 0; i < BERTHS; i++) { fixTrig(S, S.turn, i, 'fdawn'); if (S.over !== null) return; }
}
// what a card wants pointing at: 'berth' (an empty one of yours), 'spot' (any berth of yours), 'pick' (a dream of theirs), 'pal' (one of yours), or nothing
export function wants(id) { const c = CARDS[id]; if (!c.noise) return 'berth'; if (c.type === 'fixture') return 'spot'; for (const a of c.on.cast || []) if (a[1] === 'pick' || a[1] === 'pal') return a[1]; return null; }
export function canPlay(S, h) { const q = S.sides[S.turn], c = q.hand[h]; if (!c || S.over !== null || cost(S, c.id) > q.depth) return false; if (CARDS[c.id].type === 'alarm' && q.set.length >= ALARMS) return false; const w = wants(c.id); return w === 'berth' ? q.row.some((u) => !u) : w === 'pick' ? S.sides[1 - S.turn].row.some(Boolean) : w === 'pal' ? q.row.some(Boolean) : true; }
// play the card at h: a dream to one of your berths, a noise at a berth of theirs (pick) or yours (pal)
export function play(S, h, i) {
  const w = S.turn, q = S.sides[w], x = q.hand[h]; if (!canPlay(S, h)) return false; const c = CARDS[x.id], want = wants(x.id); let to = null;
  if (want === 'berth') { if (!(i >= 0 && i < BERTHS) || q.row[i]) return false; } else if (want === 'spot') { if (!(i >= 0 && i < BERTHS)) return false; } else if (want) { to = S.sides[want === 'pick' ? 1 - w : w].row[i]; if (!to) return false; }
  q.depth -= cost(S, x.id); q.hand.splice(h, 1); if (!c.noise) { arrive(S, w, x.id, i, x); return true; }
  if (c.type === 'alarm') { q.set.push(x); say(S, 'set', { w, u: x.u }); return true; }
  say(S, 'noise', { w, id: x.id, u: x.u, to: to && to.u }); if (trip(S, 1 - w, 'heard')) { q.lost.push(x.id); say(S, 'fizzle', { w, id: x.id }); return true; }
  if (c.type === 'fixture') { const old = q.fix[i]; if (old) q.lost.push(old.id); q.fix[i] = x; say(S, 'fit', { w, i, id: x.id }); settle(S); return true; }
  if (to && !at(S, to)) to = null; if (c.type === 'charm' && to) to.charms = [...(to.charms || []), x.id]; else q.lost.push(x.id);
  for (const a of c.on.cast) run(S, a, { w, i: 2, u: null, to, noise: true }); for (const o of q.row.slice()) if (o && at(S, o)) trig(S, o, 'noise'); return true;
}
export function canMove(S, i, j) { const q = S.sides[S.turn], u = q.row[i]; return S.over === null && !!u && Math.abs(i - j) === 1 && j >= 0 && j < BERTHS && here(S) !== 'bridge' && (!q.moved || !!kwOf(S, S.turn, i, 'restless')) && u.steps !== S.n; }
export function move(S, i, j) { if (!canMove(S, i, j)) return false; const q = S.sides[S.turn], u = q.row[i]; if (!kwOf(S, S.turn, i, 'restless')) q.moved = true; else u.steps = S.n; step(S, S.turn, i, j); return true; }
function strike(S, w, i) {
  const u = S.sides[w].row[i]; if (!u) return; const n = power(S, w, i); if (n <= 0) return; let t = aim(S, w, i); if (t === false) return;
  say(S, 'strike', { u: u.u, w, i, to: t ? t.u : null, n }); trig(S, u, 'ring'); if (S.over !== null || !at(S, u)) return;
  if (t && !at(S, t)) { if (u.since === S.n) return; t = null; }
  if (t) { const tp = at(S, t), thorn = kwOf(S, tp[0], tp[1], 'thorn'), heavy = kwOf(S, w, i, 'heavy'), extra = hit(S, t, n, u, !!kwOf(S, w, i, 'dread')); if (extra && heavy) lose(S, 1 - w, extra, u.u); if (thorn && at(S, u)) hit(S, u, thorn, null); }
  else {
    if (trip(S, 1 - w, 'blow', { it: u, i })) { say(S, 'fizzle', { w }); return; } const p = at(S, u); if (!p) return; const f = fixAt(S, 1 - w, i), m = power(S, w, p[1]) - (f ? f.shield : 0);
    if (m <= 0) { if (f && f.shield) say(S, 'shield', { w: 1 - w, i }); return; } lose(S, 1 - w, m, u.u); if (kwOf(S, w, p[1], 'lull')) rest(S, w, m); trig(S, u, 'hit');
  }
}
// the bell: your dreams strike, one after another, and it's their turn
export function bell(S, go = true) {
  if (S.over !== null) return; const w = S.turn, q = S.sides[w]; say(S, 'bell', { w }); trip(S, 1 - w, 'tolled'); if (S.over !== null) return;
  for (const u of q.row.slice()) for (let k = 0; u && k < 2; k++) { const p = at(S, u); if (k && !(p && kwOf(S, w, p[1], 'twice'))) break; if (p && strikes(S, w, p[1])) strike(S, w, p[1]); if (S.over !== null) return; }
  if (here(S) === 'thunder') { say(S, 'thunder', {}); for (const r of [q.row.slice(), S.sides[1 - w].row.slice()]) for (const u of r) if (u) hit(S, u, 1, null); }
  if (here(S) === 'points') { S.sides[0].row.unshift(S.sides[0].row.pop()); S.sides[1].row.push(S.sides[1].row.shift()); say(S, 'points', {}); settle(S); }
  if (S.over !== null) return; S.turn = 1 - w; if (go) begin(S);
}
export const hasLeft = (S) => { const q = S.sides[S.turn]; return q.hand.some((c, h) => canPlay(S, h)); };
