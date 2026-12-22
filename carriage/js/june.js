// Carriage: June, your wife. She keeps a day of her own on the train (people/june-day below), walks it
// car to car, opening the doors she needs, sits where she sits, and talks when you talk to her: a
// library of what she says (people/june-lines.js, written to carriage-dev/people/wife/BIBLE.md), chosen
// by where she is, what she's doing, the hour, the weather, the day of the journey, what you've said to
// each other so far, and what you're doing. What has passed between you is kept (localStorage).
import * as THREE from '../vendor/three.module.js';
import { loadPerson, STANDING, FINGERS } from './people.js';
import { carFront, carAt, XC, XW, TRAIN_Z0, TRAIN_Z1, LEN } from './train.js';
import LINES from '../people/june-lines.js';

const SAVE = 'carriage_june';
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const list = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const XK = -1.34;                                    // the corridor wall, where the cars have one
const U = (k, u) => carFront(k) - u;                 // a car's own measure (metres back from its front wall) to z

// ---------- her day ----------
// [from, to, id, place, act, spots]: a spot is { seat: [car, kind, x, u] } (the nearest seat of that kind),
// { stand: [x, z, yaw] }, or 'bed'. She sets off early enough to be there on time.
const DAY = [
  [23.25, 30.5, 'sleep', 'bedroom', 'sleeping', ['bed']],
  [6.5, 7.33, 'wake', 'bedroom', 'waking', [{ stand: 'bedWin' }]],
  [7.5, 8.5, 'breakfast', 'dining', 'breakfast', [{ seat: [9, 'chair', 0.92, 7.37] }, { seat: [9, 'chair', 0.92, 9.2] }]],
  [8.75, 11, 'library', 'library', 'reading', [{ seat: [13, 'armchair', 0.15, 6.5] }, { seat: [13, 'armchair', 0.15, 2.95] }]],
  [11, 12, 'writing', 'writing', 'writing', [{ seat: [13, 'chair', 0.3, 19.15] }, { seat: [13, 'chair', 0.3, 17.75] }]],
  [12.5, 13.5, 'lunch', 'dining', 'lunch', [{ seat: [9, 'chair', 0.92, 7.37] }, { seat: [9, 'chair', 0.92, 9.2] }]],
  [13.75, 14.75, 'tuning', 'piano', 'tuning', [{ stand: 'piano' }]],
  [14.75, 16, 'fire', 'lounge', 'fire', [{ seat: [11, 'armchair', -1.6, 4.9] }, { seat: [11, 'armchair', -1.6, 3.7] }]],
  [16, 16.75, 'window', 'compartment', 'window', [{ stand: 'roomWin' }]],
  [16.75, 17.5, 'armchair', 'compartment', 'reading', [{ seat: 'roomA' }, { seat: 'roomB' }]],
  [17.5, 18.33, 'dress', 'bedroom', 'dressing', [{ stand: 'bedWin' }]],
  [18.5, 20, 'dinner', 'dining', 'dinner', [{ seat: [9, 'chair', 0.92, 7.37] }, { seat: [9, 'chair', 0.92, 9.2] }]],
  [20, 22.5, 'bar', 'bar', 'drink', [{ seat: [10, 'armchair', 0.15, 20.3] }, { seat: [10, 'armchair', 1.0, 20.3] }]],
  [22.5, 23.25, 'nightcap', 'compartment', 'nightcap', [{ seat: 'roomA' }, { seat: 'roomB' }]],
];
// day 2's afternoon: the jigsaw instead of the fire; in heavy rain she keeps to the fire longer
const JIGSAW = [14.75, 16, 'jigsaw', 'games', 'jigsaw', [{ seat: [12, 'chair', -0.42, 13.15] }]];
function dayAt(h, day, rainy) {
  // whatever began most recently (so between two things she's still at the first, or on her way)
  const hh = h < 4 ? h + 24 : h; let best = null, bestA = -1;
  for (const e of DAY) {
    if (rainy && e[2] === 'window') continue;
    const a = e[0] < 4 ? e[0] + 24 : e[0];
    if (a <= hh && a > bestA) { best = e; bestA = a; }
  }
  if (!best) best = DAY[0];                               // 4 till 6.30: asleep
  return day === 2 && best[2] === 'fire' ? JIGSAW : best;
}

// which place a point is in (for the player and for her)
function placeAt(x, z) {
  if (x > -1.34 && Math.abs(z) < 2.64) return 'compartment';
  const k = carAt(z), u = carFront(k) - z;
  if (u < 1.5 || u > LEN - 1.5) return 'vestibule';
  switch (k) {
    case 16: if (x > XK && u > 8.46 && u < 11.5) return 'bedroom'; if (x > XK && x < -0.24 && u > 6.86 && u < 8.46) return 'ensuite'; return 'corridor';
    case 9: return 'dining'; case 10: return u > 14.4 ? 'bar' : 'bar'; case 11: return 'lounge'; case 12: return 'games';
    case 13: return u > 16.95 ? 'writing' : 'library'; case 14: return 'fitness'; case 15: return 'spa';
    default: return 'corridor';
  }
}
const TIMEOF = (h) => (h >= 5 && h < 7 ? 'early' : h < 12 && h >= 7 ? 'morning' : h >= 12 && h < 14 ? 'noon' : h >= 14 && h < 18 ? 'afternoon' : h >= 18 && h < 22 ? 'evening' : 'night');

// ---------- the walking map: the train's floor as a grid, furniture and walls grown by her size ----------
const CELL = 0.08, RAD = 0.19;
export function buildGrid(train, room) {
  const x0 = XC - 0.12, z0 = TRAIN_Z0, W = Math.ceil((XW + 0.12 - x0) / CELL), Hn = Math.ceil((TRAIN_Z1 - z0) / CELL);
  const g = new Uint8Array(W * Hn);
  const mark = (b, r = RAD) => {
    const i0 = Math.max(0, Math.floor((b[0] - r - x0) / CELL)), i1 = Math.min(W - 1, Math.ceil((b[2] + r - x0) / CELL));
    const j0 = Math.max(0, Math.floor((b[1] - r - z0) / CELL)), j1 = Math.min(Hn - 1, Math.ceil((b[3] + r - z0) / CELL));
    for (let j = j0; j <= j1; j++) { const cz = z0 + (j + 0.5) * CELL; if (cz < b[1] - r || cz > b[3] + r) continue;
      for (let i = i0; i <= i1; i++) { const cx = x0 + (i + 0.5) * CELL; if (cx >= b[0] - r && cx <= b[2] + r) g[j * W + i] = 1; } }
  };
  for (let i = 0; i < W; i++) { const cx = x0 + (i + 0.5) * CELL; if (cx < XC + RAD || cx > XW - RAD) for (let j = 0; j < Hn; j++) g[j * W + i] = 1; }
  for (const car of train.cars) for (const b of car.solids) mark(b);
  for (const b of room.solid) mark(b);
  return { g, W, Hn, x0, z0, cell: (x, z) => [Math.floor((x - x0) / CELL), Math.floor((z - z0) / CELL)], at: (i, j) => [x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL] };
}
// a min-heap of cell indices by f
function heap() { const a = [], f = []; return {
  get size() { return a.length; },
  push(v, k) { a.push(v); f.push(k); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (f[p] <= f[i]) break; [a[p], a[i]] = [a[i], a[p]]; [f[p], f[i]] = [f[i], f[p]]; i = p; } },
  pop() { const top = a[0], lv = a.pop(), lf = f.pop(); if (a.length) { a[0] = lv; f[0] = lf; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < a.length && f[l] < f[m]) m = l; if (r < a.length && f[r] < f[m]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; [f[m], f[i]] = [f[i], f[m]]; i = m; } } return top; } }; }
function nearestFree(G, i, j) {
  if (i >= 0 && j >= 0 && i < G.W && j < G.Hn && !G.g[j * G.W + i]) return [i, j];
  for (let r = 1; r < 14; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const a = i + di, b = j + dj;
    if (a >= 0 && b >= 0 && a < G.W && b < G.Hn && !G.g[b * G.W + a]) return [a, b];
  }
  return null;
}
export function findPath(G, from, to) {
  const s = nearestFree(G, ...G.cell(from.x, from.z)), t = nearestFree(G, ...G.cell(to.x, to.z));
  if (!s || !t) return null;
  const W = G.W, N = W * G.Hn, start = s[1] * W + s[0], goal = t[1] * W + t[0];
  const gs = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), done = new Uint8Array(N), open = heap();
  const hq = (c) => { const dx = Math.abs((c % W) - t[0]), dz = Math.abs(Math.floor(c / W) - t[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  gs[start] = 0; open.push(start, hq(start));
  const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false;
  while (open.size) {
    const c = open.pop(); if (done[c]) continue; done[c] = 1;
    if (c === goal) { found = true; break; }
    const ci = c % W, cj = (c - ci) / W;
    for (const [di, dj, w] of NB) {
      const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= W || nj >= G.Hn) continue;
      const n = nj * W + ni; if (G.g[n] || done[n]) continue;
      if (di && dj && (G.g[cj * W + ni] || G.g[nj * W + ci])) continue;          // no cutting corners
      const ng = gs[c] + w; if (ng < gs[n]) { gs[n] = ng; came[n] = c; open.push(n, ng + hq(n)); }
    }
  }
  if (!found) return null;
  const cells = []; for (let c = goal; c !== -1; c = came[c]) cells.push(c); cells.reverse();
  // pull the string: keep only the corners she can't see past
  const free = (a, b) => { const [ax, az] = G.at(a % W, Math.floor(a / W)), [bx, bz] = G.at(b % W, Math.floor(b / W)), n = Math.ceil(Math.hypot(bx - ax, bz - az) / (CELL * 0.5));
    for (let k = 1; k < n; k++) { const [i, j] = G.cell(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (G.g[j * W + i]) return false; } return true; };
  const keep = [cells[0]]; let anchor = 0;
  for (let k = 2; k < cells.length; k++) if (!free(cells[anchor], cells[k])) { keep.push(cells[k - 1]); anchor = k - 1; }
  keep.push(cells[cells.length - 1]);
  const pts = keep.map((c) => { const [x, z] = G.at(c % W, Math.floor(c / W)); return new THREE.Vector2(x, z); });
  pts[0].set(from.x, from.z); pts[pts.length - 1].set(to.x, to.z);
  return pts;
}
// where a segment crosses a box, as a fraction along it (or -1)
export function crossT(ax, az, bx, bz, b) {
  let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  for (const [p, d, lo, hi] of [[ax, dx, b[0], b[2]], [az, dz, b[1], b[3]]]) {
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return -1; continue; }
    let u0 = (lo - p) / d, u1 = (hi - p) / d; if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return -1;
  }
  return t0;
}

// ---------- the dialogue: conditions ----------
export const HOURS = { early: [5, 7], morning: [7, 12], noon: [12, 14], afternoon: [14, 18], evening: [18, 22], night: [22, 5] };
export const inHour = (h, [a, b]) => (a <= b ? h >= a && h < b : h >= a || h < b);
export const inRange = (v, r) => (typeof r === 'number' ? v === r : (r.min === undefined || v >= r.min) && (r.max === undefined || v <= r.max));
function holds(w, S) {
  if (!w) return true;
  if (w.place !== undefined && !list(w.place).includes(S.place)) return false;
  if (w.act !== undefined && !list(w.act).includes(S.act)) return false;
  if (w.to !== undefined && !list(w.to).includes(S.to)) return false;
  if (w.time !== undefined && !list(w.time).some((t) => inHour(S.hour, HOURS[t]))) return false;
  if (w.hour !== undefined && !inHour(S.hour, w.hour)) return false;
  if (w.weather !== undefined && !list(w.weather).includes(S.weather)) return false;
  if (w.tunnel !== undefined && !!w.tunnel !== S.tunnel) return false;
  if (w.day !== undefined && !inRange(S.day, w.day)) return false;
  if (w.close !== undefined && !inRange(S.close, w.close)) return false;
  if (w.stage !== undefined && !inRange(S.stage, w.stage)) return false;
  if (w.outcome !== undefined && !list(w.outcome).includes(S.outcome)) return false;
  if (w.flag !== undefined && !list(w.flag).every((f) => S.flags[f])) return false;
  if (w.not !== undefined && list(w.not).some((f) => S.flags[f])) return false;
  if (w.seen !== undefined && !list(w.seen).every((id) => S.seen[id])) return false;
  if (w.unseen !== undefined && list(w.unseen).some((id) => S.seen[id])) return false;
  if (w.you !== undefined && !list(w.you).every((y) => S.you.has(y))) return false;
  if (w.chance !== undefined && Math.random() >= w.chance) return false;
  return true;
}
const specific = (w) => (w ? Object.keys(w).filter((k) => k !== 'chance').reduce((n, k) => n + (k === 'you' ? list(w.you).length : 1), 0) : 0);

// her gestures: a line's tag picks a face, and (standing) a clip
export const TAG = {
  laugh: { face: { smile: 1, raise: 0.4 }, stand: 'gestic_laugh_low', sit: 'sit_chair_idle_look_around', once: 3.2 },
  smile: { face: { smile: 0.8 } }, shrug: { face: { raise: 0.6 }, stand: 'gestic_shrug_01', sit: 'sit_chair_gestic_shrug_01', once: 1.6 },
  nod: { face: { smile: 0.3 }, stand: 'gestic_listen_accept_01', once: 1.9 }, shake: { face: { frown: 0.4 }, stand: 'gestic_listen_deny_01', once: 2.6 },
  thoughtful: { face: { frown: 0.2 }, stand: 'gestic_thoughtful_01', sit: 'sit_chair_gestic_thoughtful', once: 4 },
  sigh: { face: { frown: 0.3 }, stand: 'idle_breathe_01', once: 2.4 }, sad: { face: { frown: 0.7 }, talk: 'gestic_talk_sad_01' },
  look: { face: {}, look: false }, hair: { face: { smile: 0.2 }, stand: 'idle_touch_hair_01', sit: 'sit_chair_idle_touch_hair', once: 4.4 },
  cross: { face: { frown: 1 }, talk: 'gestic_talk_angry_01' }, nervous: { face: { frown: 0.3, raise: 0.4 }, talk: 'gestic_talk_nervous_01' },
  yawn: { face: {}, stand: 'idle_yawn_01', sit: 'sit_chair_idle_yawn', once: 5 }, wave: { face: { smile: 0.7 }, stand: 'wave_01', once: 3 },
  drink: { face: {}, stand: 'drink_drinking', once: 5 },
};
export const parseLine = (s) => { const m = /^\[(\w+)\]\s*/.exec(s); return m ? { tag: m[1], text: s.slice(m[0].length) } : { tag: null, text: s }; };
export const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<em>$1</em>');

// ---------- what you see of the conversation ----------
export const CSS = `
#june { position: fixed; left: 50%; bottom: 8vh; transform: translateX(-50%); width: min(760px, 86vw); z-index: 14; pointer-events: none;
  font-family: Georgia, 'Times New Roman', serif; color: #f3e9d2; text-shadow: 0 1px 3px rgba(0,0,0,.9); opacity: 0; transition: opacity .25s; }
#june.on { opacity: 1; }
#june .box { background: linear-gradient(rgba(14,10,7,.72), rgba(14,10,7,.6)); border: 1px solid rgba(201,168,106,.35); padding: 14px 22px 12px; border-radius: 2px; }
#june .who { font-variant: small-caps; letter-spacing: .2em; font-size: 13px; color: #c9a86a; margin-bottom: 4px; }
#june .who.you { color: #9fb4c8; }
#june .text { font-size: 19px; line-height: 1.45; min-height: 1.45em; }
#june .text em { font-style: italic; color: #fff6e0; }
#june .you .text, #june .text.you { font-style: italic; color: #cfdbe6; }
#june .more { text-align: right; font: 11px ui-monospace, Consolas, monospace; color: #a8946c; margin-top: 4px; letter-spacing: .1em; }
#june ol { list-style: none; margin: 4px 0 0; padding: 0; }
#june li { font-size: 17px; line-height: 1.35; padding: 4px 8px; border-left: 2px solid transparent; color: #e6dcc6; }
#june li b { font: 12px ui-monospace, Consolas, monospace; color: #c9a86a; margin-right: 10px; }
#june li.hot { border-left-color: #c9a86a; background: rgba(201,168,106,.12); color: #fff8e6; }
#june li.leave { color: #a8977a; font-style: italic; }
#juneBark { position: fixed; left: 50%; bottom: 20vh; transform: translateX(-50%); max-width: 70vw; z-index: 13; pointer-events: none; text-align: center;
  font: italic 18px/1.4 Georgia, serif; color: #f3e9d2; text-shadow: 0 1px 4px rgba(0,0,0,.95), 0 0 12px rgba(0,0,0,.6); opacity: 0; transition: opacity .6s; }
#juneBark.on { opacity: 1; }
#juneBark small { display: block; font: 11px ui-monospace, Consolas, monospace; font-style: normal; letter-spacing: .2em; color: #c9a86a; margin-bottom: 2px; }
`;

// ---------- June ----------
export async function makeJune(ctx) {
  // ctx: { scene, train, room, use, P, cam, getHours, getWeather, getTunnel, you(): Set of your states, snd() }
  const { scene, train, room, use } = ctx;
  const p = await loadPerson('wife');
  await p.animate();
  scene.add(p.group);
  const grid = buildGrid(train, room);
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'june'; document.body.appendChild(box);
  const barkEl = document.createElement('div'); barkEl.id = 'juneBark'; document.body.appendChild(barkEl);

  // what has passed between you, kept
  const S0 = { close: 35, stage: 0, outcome: undefined, flags: {}, seen: {}, day: 1, lastH: 16.7, passive: 0, passiveDay: 1, met: false };
  let mem = (() => { try { return { ...S0, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch (e) { return { ...S0 }; } })();
  // a reload starts the train's clock again at 16.7; if you'd left later than that, it's the next day
  { const h0 = ctx.getHours(); if (mem.met && (mem.lastH > h0 + 0.05 || mem.lastH < 4)) mem.day++; mem.lastH = h0; }
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(mem)); } catch (e) { /* full, or private */ } };

  // the entries, by kind
  const E = { greet: [], bark: [], topic: [], beat: [] }, byId = new Map();
  for (const e of LINES) { if (E[e.kind]) E[e.kind].push(e); byId.set(e.id, e); }

  // ---------- her spots ----------
  const seatsOf = (k) => (train.cars.find((c) => c.k === k) || { seats: [] }).seats;
  const roomSeat = (i) => { const s = room.seats.filter((x) => x.name === 'armchair')[i]; return s && { x: s.near.x, z: s.near.z, face: s.yaw - Math.PI, kind: 'armchair', src: s }; };
  function resolveSpot(sp) {
    if (sp === 'bed') return { kind: 'bed' };
    if (sp.stand === 'bedWin') return { kind: 'stand', x: 0.98, z: U(16, 9.6), yaw: Math.PI / 2 };
    if (sp.stand === 'roomWin') return { kind: 'stand', x: 0.06, z: -0.4, yaw: Math.PI / 2 - 0.25 };
    if (sp.stand === 'piano') return { kind: 'stand', x: -0.22, z: U(10, 14.4 + 1.25), yaw: -Math.PI / 2, clip: 'work_table' };
    if (sp.seat === 'roomA') return roomSeat(0); if (sp.seat === 'roomB') return roomSeat(1);
    const [k, kind, x, u] = sp.seat, z = U(k, u);
    let best = null, bd = 1e9; for (const s of seatsOf(k)) { if (s.kind !== kind) continue; const d = Math.hypot(s.near.x - x, s.near.z - z); if (d < bd) { bd = d; best = s; } }
    return best && { x: best.near.x, z: best.near.z, face: best.face, kind, src: best };
  }
  const SPOTS = new Map(); for (const e of [...DAY, JIGSAW]) SPOTS.set(e[2], e[5].map(resolveSpot).filter(Boolean));
  // a seat: where her pelvis goes (the seat's middle, a little back), how high, and which clips
  const SEAT = { armchair: { back: 0.07, y: -0.035, how: 'chair' }, chair: { back: 0.02, y: 0.0, how: 'table' }, sofa: { back: 0.1, y: -0.02, how: 'chair' } };
  function seatPlace(s) {
    const c = SEAT[s.kind] || SEAT.armchair, fx = Math.sin(s.face), fz = Math.cos(s.face);
    return { x: s.x - fx * c.back, z: s.z - fz * c.back, y: c.y, yaw: s.face, how: c.how };
  }
  // the clip that takes her into a seat, and out; and where she must stand to begin it
  const CLIP = { chair: ['sit_down_chair_01', 'sit_stand_up_chair_01', 'sit_chair_idle_neutral_01'], table: ['sit_down_table_right', 'sit_stand_up_table_right', 'sit_table_idle_neutral_01'] };
  const clipStart = (name, gx, gz, gyaw) => {     // the clip rebased to end at (gx, gz, gyaw): where it starts
    const c = p.clipInfo(name); const raw = p.clips.get(name); const tr = raw.clip.tracks.find((t) => t.name === 'Pelvis.position');
    const px = tr.values[0], pz = tr.values[2], cs = Math.cos(gyaw), sn = Math.sin(gyaw);
    return { x: gx + px * cs + pz * sn, z: gz - px * sn + pz * cs, yaw: gyaw - (c.turn || 0) * Math.PI / 180 };
  };
  // bed: lying on her back on her side of your bed, under a fold of the duvet
  const BED = { x: 0.54, y: 0.71, z: U(16, 9.98) + 0.36 };
  // her half of the duvet, pulled up to her shoulders: a soft lump the length of her, the bed's own cloth
  const duvet = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.78, 6, 18), (train.M && train.M.duvet) || new THREE.MeshStandardMaterial({ color: 0xd9d1bf, roughness: 0.95 }));
  duvet.rotation.z = Math.PI / 2; duvet.scale.set(0.46, 1, 1.3);
  duvet.position.set(BED.x - 0.56, 0.7, BED.z); duvet.castShadow = duvet.receiveShadow = true; duvet.visible = false; scene.add(duvet);
  const LYING = [...STANDING.filter(([b]) => !/Thigh|Calf|Foot|Pelvis/.test(b)), ['L_UpperArm', [0, 0, 1], 12], ['R_UpperArm', [0, 0, 1], -12], ['Head', [0, 0, 1], 5], ['L_Thigh', [1, 0, 0], -6], ['R_Thigh', [1, 0, 0], -4], ['L_Calf', [1, 0, 0], 9], ['R_Calf', [1, 0, 0], 6], ...FINGERS(14)];
  const lieQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));

  // ---------- her state ----------
  const me = {
    x: 0.06, z: -0.85, yaw: 0.22, y: 0,
    mode: 'idle',            // idle (settled) | walk | turn | sit | stand | lie
    pose: 'stand',           // what she's settled in: stand | seat | lie
    act: null, spot: null, seat: null, path: null, s: 0, len: 0, doors: [], wait: 0, t: 0,
    idleNext: 0, once: 0, after: null,
  };
  const actor = { get x() { return me.x; }, get z() { return me.z; } };
  if (!train.movers) train.movers = []; train.movers.push(actor);           // the gangway doors open for her too
  function setPose() {
    p.group.position.set(me.x, me.y, me.z);
    if (me.pose === 'lie') p.group.quaternion.copy(lieQ); else p.group.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), me.yaw);
  }
  const idleSet = () => {
    if (me.pose === 'seat') return me.seat && me.seat.how === 'table' ? ['sit_table_idle_neutral_01', 'sit_table_idle_relaxed_01'] : ['sit_chair_idle_neutral_01', 'sit_chair_idle_relaxed_01', 'sit_chair_breathe_01'];
    if (me.spot && me.spot.clip) return [me.spot.clip];
    return ['idle_neutral_01', 'idle_neutral_02', 'idle_neutral_03', 'idle_neutral_04', 'idle_neutral_05'];
  };
  const extras = () => (me.pose === 'seat' ? (me.seat && me.seat.how === 'table' ? [] : ['sit_chair_idle_look_around', 'sit_chair_idle_touch_hair', ...(TIMEOF(ctx.getHours()) === 'night' || me.act && me.act[4] === 'fire' ? ['sit_chair_idle_yawn'] : [])])
    : me.act && me.act[4] === 'waking' ? ['idle_stretch_arms_01', 'idle_yawn_01', 'idle_look_around_01'] : me.act && me.act[4] === 'dressing' ? ['idle_touch_hair_01', 'idle_finger_nail_01', 'idle_look_around_01'] : ['idle_look_around_01', 'idle_touch_hair_01']);
  function settleIdle(fade = 0.5) { me.mode = 'idle'; me.once = 0; p.play(pick(idleSet()), { fade }); me.idleNext = 8 + Math.random() * 12; }
  function settleAt(e, spot) {          // put her there at once (when you can't see, or at the start)
    me.act = e; me.spot = spot; me.path = null; me.doors = [];
    duvet.visible = false; p.face.sleep = 0;
    if (spot.kind === 'bed') { me.pose = 'lie'; me.mode = 'lie'; me.x = BED.x; me.y = BED.y; me.z = BED.z; p.mixer.stopAllAction(); p.current = null;
      p.group.quaternion.identity(); p.group.position.set(0, 0, 0); p.group.updateMatrixWorld(true); p.pose(LYING);      // (a pose is set upright, then laid down)
      duvet.visible = true; p.face.sleep = 1; setPose(); return;
    }
    me.y = 0;
    if (spot.kind === 'stand') { me.pose = 'stand'; me.x = spot.x; me.z = spot.z; me.yaw = spot.yaw; me.seat = null; }
    else { const sp = seatPlace(spot); me.pose = 'seat'; me.seat = { ...sp, src: spot.src }; me.x = sp.x; me.z = sp.z; me.y = sp.y; me.yaw = sp.yaw; }
    setPose(); settleIdle(0);
  }
  const playerSeat = () => (ctx.P.mode === 'sit' ? ctx.P.seat : null);
  function chooseSpot(e) {
    const spots = SPOTS.get(e[2]) || []; const ps = playerSeat();
    return spots.find((s) => !(s.src && ps === s.src)) || spots[0];
  }

  // ---------- going somewhere ----------
  function goTo(e) {
    const spot = chooseSpot(e); if (!spot) return;
    me.act = e; me.spot = spot; me.after = null; duvet.visible = false; p.face.sleep = 0;
    // first, out of where she is
    if (me.pose === 'lie') { me.pose = 'stand'; me.y = 0; me.x = 0.95; me.z = BED.z + 0.4; me.yaw = Math.PI / 2; setPose(); p.play('idle_stretch_arms_01', { fade: 0 }); }
    if (me.pose === 'seat' && me.seat) {
      const [, up] = CLIP[me.seat.how] || CLIP.chair, info = p.clipInfo(up);
      // the stand-up clip ends at her origin; put the origin where it carries her from this seat
      const raw = p.clips.get(up).clip.tracks.find((t) => t.name === 'Pelvis.position'), px = raw.values[0], pz = raw.values[2];
      const yaw = me.seat.yaw + (info.turn || 0) * Math.PI / 180, cs = Math.cos(yaw), sn = Math.sin(yaw);
      me.x = me.seat.x - (px * cs + pz * sn); me.z = me.seat.z - (-px * sn + pz * cs); me.yaw = yaw; me.y = 0;
      setPose(); p.play(up, { once: true, fade: 0.2 }); me.mode = 'stand'; me.t = info.dur - 0.15; me.pose = 'stand'; me.seat = null;
      me.after = () => walkTo(spot); return;
    }
    walkTo(spot);
  }
  function target(spot) {
    if (spot.kind === 'stand') return { x: spot.x, z: spot.z, yaw: spot.yaw };
    if (spot.kind === 'bed') return { x: 0.95, z: BED.z + 0.3, yaw: Math.PI / 2 };
    const sp = seatPlace(spot), [down] = CLIP[sp.how]; return clipStart(down, sp.x, sp.z, sp.yaw);
  }
  function walkTo(spot) {
    const t = target(spot), pts = findPath(grid, me, t);
    if (!pts) { settleAt(me.act, spot); return; }           // no way there: be there
    me.path = pts; me.s = 0; me.len = 0; me.seg = [];
    for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); me.seg.push([me.len, l]); me.len += l; }
    me.goal = t;
    // the doors on the way: where along the path each one is
    me.doors = [];
    const doors = [...use.doors.map((d) => ({ d, box: d.box, isRoom: false })), { d: room.door, box: room.door.box, isRoom: true }];
    for (const D of doors) for (let i = 1; i < pts.length; i++) {
      const tt = crossT(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, D.box);
      if (tt >= 0) { me.doors.push({ ...D, at: me.seg[i - 1][0] + tt * me.seg[i - 1][1], wasOpen: !!D.d.open, opened: false, closed: false }); break; }
    }
    me.doors.sort((a, b) => a.at - b.at);
    me.mode = 'walk'; me.pose = 'stand'; me.wait = 0; me.walkClip = null;
  }
  function pointAt(s) {
    const P2 = me.path; let i = 0; while (i < me.seg.length - 1 && s > me.seg[i][0] + me.seg[i][1]) i++;
    const [a, l] = me.seg[i], k = l > 0 ? Math.min(1, Math.max(0, (s - a) / l)) : 1;
    return [P2[i].x + (P2[i + 1].x - P2[i].x) * k, P2[i].y + (P2[i + 1].y - P2[i].y) * k];
  }
  function arrive() {
    const spot = me.spot; me.path = null; me.doors = [];
    if (spot.kind === 'stand') { me.mode = 'turn'; me.turnTo = spot.yaw; me.after = () => { settleIdle(); if (spot.clip) p.play(spot.clip, { fade: 0.6 }); }; return; }
    if (spot.kind === 'bed') { me.mode = 'turn'; me.turnTo = Math.PI / 2; me.after = () => { settleIdle(); me.waitBed = true; }; return; }
    const sp = seatPlace(spot), [down] = CLIP[sp.how], start = clipStart(down, sp.x, sp.z, sp.yaw);
    me.mode = 'turn'; me.turnTo = start.yaw;
    me.after = () => {
      me.x = sp.x; me.z = sp.z; me.yaw = sp.yaw; me.y = sp.y; me.seat = { ...sp, src: spot.src }; me.pose = 'seat'; setPose();
      p.play(down, { once: true, fade: 0.15 }); me.mode = 'sit'; me.t = p.clipLen(down) - 0.3;
      me.after = () => settleIdle(0.4);
    };
  }

  // ---------- the conversation ----------
  let talk = null;           // { lines, i, menu, hot, onDone, node }
  let lastSaw = 0, sinceTalk = 99, lastBark = {}, barkT = 0, idleQuiet = 0, lastPlace = null, following = 0, invitedTo = null, leaveWatch = 0;
  let elapsedH = 0, prevH = ctx.getHours(), justWoke = 0, awayH = 0;
  const youNow = () => {
    const y = ctx.you(); if (following > 8) y.add('following'); if (awayH >= 6) y.add('away_long'); if (justWoke > 0) y.add('just_woke');
    const ps = playerSeat(); if (ps && Math.hypot((ps.near || ps.eye).x - me.x, (ps.near || ps.eye).z - me.z) < 1.7) y.add('with');
    return y;
  };
  const snapshot = (extra = {}) => {
    const h = ctx.getHours();
    return { place: me.act ? (me.mode === 'walk' ? 'corridor' : me.act[3]) : placeAt(me.x, me.z), act: me.mode === 'walk' ? 'walking' : me.act ? me.act[4] : 'window',
      to: me.mode === 'walk' && me.act ? me.act[3] : null, hour: h, weather: ctx.getWeather(), tunnel: ctx.getTunnel(), day: mem.day, close: Math.round(mem.close), stage: mem.stage, outcome: mem.outcome,
      flags: mem.flags, seen: mem.seen, you: youNow(), ...extra };
  };
  function best(entries, S, filter = () => true) {
    let top = -1, out = [];
    for (const e of entries) { if (!filter(e) || !holds(e.when, S)) continue; const k = specific(e.when); if (k > top) { top = k; out = [e]; } else if (k === top) out.push(e); }
    if (!out.length) return null;
    // among equals: one she hasn't said today, then any but the last
    const fresh = out.filter((e) => e.id !== best.last && mem.seen[e.id] !== mem.day), other = out.filter((e) => e.id !== best.last);
    const e = pick(fresh.length ? fresh : other.length ? other : out); best.last = e.id; return e;
  }
  function effects(o) {
    if (o.close) mem.close = Math.max(0, Math.min(100, mem.close + o.close));
    if (o.set) for (const [k, v] of Object.entries(o.set)) mem.flags[k] = v;
    if (o.stage !== undefined) mem.stage = Math.max(mem.stage, o.stage);
    if (o.outcome) mem.outcome = o.outcome;
    save();
  }
  function seenIt(id) { mem.seen[id] = mem.day; }
  function gesture(tag, speaking) {
    const T = TAG[tag] || {}, F = T.face || {};
    p.face.smile = F.smile ?? Math.min(0.5, Math.max(0, (mem.close - 35) / 80)); p.face.frown = F.frown || 0; p.face.raise = F.raise || 0;
    const standing = me.pose === 'stand' && me.mode === 'idle';
    if (T.once && (standing ? T.stand : T.sit && me.pose === 'seat' && !(me.seat && me.seat.how === 'table') ? T.sit : null)) { p.play(standing ? T.stand : T.sit, { fade: 0.3, restart: true }); me.once = T.once; return; }
    if (standing && speaking) p.play(T.talk || (mem.close >= 50 ? 'gestic_talk_relaxed_01' : 'gestic_talk_neutral_01'), { fade: 0.4 });
  }
  function render() {
    if (!talk) { box.classList.remove('on'); return; }
    box.classList.add('on');
    if (talk.menu) {
      box.innerHTML = `<div class="box"><div class="who">June</div><div class="text">${html(talk.lastText || '')}</div><ol>${talk.menu.map((m, i) => `<li class="${i === talk.hot ? 'hot' : ''}${m.leave ? ' leave' : ''}"><b>${i + 1}</b>${html(m.ask)}</li>`).join('')}</ol></div>`;
    } else {
      const L = talk.lines[talk.i];
      box.innerHTML = `<div class="box"><div class="who${L.you ? ' you' : ''}">${L.you ? 'You' : 'June'}</div><div class="text${L.you ? ' you' : ''}">${html(L.text)}</div><div class="more">E ▸</div></div>`;
    }
  }
  function sayLines(lines, then) {
    talk.menu = null; talk.lines = lines.map((s) => (typeof s === 'string' ? { ...parseLine(s), you: false } : s)); talk.i = 0; talk.onDone = then; showLine();
  }
  function showLine() {
    const L = talk.lines[talk.i];
    if (!L.you) { talk.lastText = L.text; gesture(L.tag, true); p.face.talking = true; talk.speakT = Math.min(5, 0.6 + L.text.length * 0.045); p.lookAt.weight = L.tag === 'look' ? 0.15 : 1; }
    else { p.face.talking = false; p.lookAt.weight = 1; }
    render();
  }
  function next() {
    if (!talk || talk.menu) return;
    talk.i++;
    if (talk.i < talk.lines.length) { showLine(); return; }
    p.face.talking = false; const f = talk.onDone; talk.onDone = null; if (f) f();
  }
  function listen() { if (me.pose === 'stand' && me.mode === 'idle' && !me.once) p.play(mem.close < 45 ? 'gestic_listen_neutral_01' : 'gestic_listen_neutral_01', { fade: 0.6 }); }
  function menu(offers = []) {
    const S = snapshot(); const today = (id) => mem.seen[id] === mem.day;
    const cands = [];
    for (const e of E.topic) {
      if (!holds(e.when, S)) continue;
      if (mem.seen[e.id] !== undefined && (e.once || today(e.id) || (!e.alt && Math.random() < 0.6))) continue;
      let sc = (e.prio ?? 3) * 10 + specific(e.when) * 3 + (mem.seen[e.id] === undefined ? 15 : 0) + Math.random() * 6;
      if (offers.includes(e.id)) sc += 1000;
      cands.push([sc, e]);
    }
    cands.sort((a, b) => b[0] - a[0]);
    talk.menu = [...cands.slice(0, 4).map(([, e]) => ({ ask: e.ask, topic: e })), { ask: pick(['Leave her to it.', 'Leave her be.', '(Leave it there.)']), leave: true }];
    talk.hot = 0; listen(); render();
  }
  function choicesMenu(choices) {
    const S = snapshot();
    const cs = choices.filter((c) => holds(c.when, S)); if (!cs.length) { menu(); return; }
    talk.menu = cs.map((c) => ({ ask: c.ask, choice: c })); talk.hot = 0; listen(); render();
  }
  function run(node, isTopic) {                  // her reply to a topic or a choice, then what follows
    effects(node);
    let reply = node.reply; if (isTopic && node.alt && mem.seen[node.id] !== undefined) reply = pick([node.reply, ...node.alt]);
    if (node.id) seenIt(node.id); save();
    sayLines(reply || ['Mm.'], () => { if (node.choices) choicesMenu(node.choices); else menu(list(node.offer)); });
  }
  function choose(i) {
    if (!talk || !talk.menu) return;
    const m = talk.menu[i]; if (!m) return;
    if (m.leave) { end(true); return; }
    const node = m.topic || m.choice;
    talk.menu = null;
    // you say it, then she answers
    sayLines([{ text: m.ask, you: true, tag: null }], () => run(node, !!m.topic));
  }
  function start() {
    if (talk) return;
    talk = { lines: [], i: 0, menu: null, hot: 0 };
    ctx.onTalk && ctx.onTalk(true);
    p.lookAt.target = ctx.cam.position; p.lookAt.weight = 1;
    // stop where she is, and turn to you if she's standing
    if (me.mode === 'walk') { me.paused = true; p.play('idle_neutral_02', { fade: 0.4 }); }
    if (me.pose === 'stand' && (me.mode === 'idle' || me.paused)) { const want = Math.atan2(ctx.cam.position.x - me.x, ctx.cam.position.z - me.z); if (Math.abs(wrap(want - me.yaw)) > 0.6) { me.faceYou = want; } }
    sinceTalk = 0; awayH = 0;
    if (!mem.met) { mem.met = true; save(); }
    if (me.pose === 'lie') {
      const S = snapshot(); const b = best(E.bark, S, (e) => e.trigger === 'wake');
      sayLines([b ? pick(list(b.say)) : 'Mm. Go to sleep.'], () => end(false)); return;
    }
    const S = snapshot();
    const beat = best(E.beat, S, (e) => !mem.seen[e.id]);
    if (beat) { run(beat, false); return; }
    const g = best(E.greet, S);
    if (g) { seenIt(g.id); sayLines(list(g.say), () => menu()); } else sayLines(['Mm?'], () => menu());
    justWoke = 0;
  }
  function end(chose) {
    if (!talk) return;
    talk = null; render(); p.face.talking = false; p.face.raise = 0; p.face.frown = 0;
    p.lookAt.weight = 0.6; setTimeout(() => { if (!talk) p.lookAt.target = null; }, 2500);
    ctx.onTalk && ctx.onTalk(false);
    if (me.paused) { me.paused = false; me.walkClip = null; }
    else if (me.mode === 'idle' && !me.once) settleIdle(0.6);
    leaveWatch = chose ? 0 : 6;
    sinceTalk = 0; save();
  }
  // a line said in passing
  function bark(trigger, extra = {}, chance = 1) {
    if (talk || me.pose === 'lie' && trigger !== 'wake' || ctx.quiet && ctx.quiet()) return false;
    const now = performance.now() / 1000; if (now - (lastBark[trigger] || -999) < (trigger === 'idle' ? 80 : trigger === 'near' ? 50 : 20) || now - barkT < 6) return false;
    if (Math.random() > chance) return false;
    const S = snapshot(extra); const b = best(E.bark, S, (e) => e.trigger === trigger); if (!b) return false;
    lastBark[trigger] = now; barkT = now; seenIt(b.id);
    const lines = list(b.say).map(parseLine);
    barkEl.innerHTML = `<small>JUNE</small>${html(lines.map((l) => l.text).join(' '))}`; barkEl.classList.add('on');
    clearTimeout(bark.h); bark.h = setTimeout(() => barkEl.classList.remove('on'), 2600 + lines.reduce((t, l) => t + l.text.length, 0) * 45);
    gesture(lines[0].tag, false); p.face.talking = true; setTimeout(() => { if (!talk) p.face.talking = false; }, Math.min(4500, 600 + lines[0].text.length * 45));
    p.lookAt.target = ctx.cam.position; p.lookAt.weight = 0.9; setTimeout(() => { if (!talk) p.lookAt.target = null; }, 3500);
    return true;
  }

  // ---------- each frame ----------
  const head = new THREE.Vector3();
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.7, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
  scene.add(hit);
  function update(dt) {
    const h = ctx.getHours();
    // time: the journey's day turns over at four in the morning; a jump means you slept, or let the hours pass
    let dh = h - prevH; if (dh < -12) dh += 24; prevH = h;
    if (dh > 0) {
      elapsedH += dh; awayH += dh;
      const p0 = ((h - dh) % 24 + 24) % 24, turns = Math.floor((p0 - 4 + dh) / 24) - Math.floor((p0 - 4) / 24);      // each four in the morning passed
      if (turns > 0) { mem.day += turns; save(); }
    }
    if (dh > 1) justWoke = 600;
    justWoke = Math.max(0, justWoke - dt);
    mem.lastH = h;
    const P = ctx.P, cam = ctx.cam;
    const dPl = Math.hypot(P.x - me.x, P.z - me.z), sameCar = carAt(P.z) === carAt(me.z), seen = train.visible(carAt(me.z)) || placeAt(me.x, me.z) === 'compartment' && room.group.visible;
    if (dPl < 6 && sameCar) awayH = 0;
    // where she should be: the day's next place if she must set off now to be there in time
    const rainy = ['rain', 'drizzle'].includes(ctx.getWeather());
    let want = dayAt(h, mem.day, rainy);
    { const later = dayAt((h + 0.0) % 24, mem.day, rainy); want = later;
      // look ahead by her walking time to the next place
      const nxt = DAY[(DAY.indexOf(want === JIGSAW ? DAY.find((e) => e[2] === 'fire') : want) + 1) % DAY.length] || want, sp = (SPOTS.get(nxt[2]) || [])[0];
      if (sp && sp.x !== undefined || nxt[5][0] === 'bed') {
        const tz = sp && sp.z !== undefined ? sp.z : BED.z, eta = (Math.abs(carAt(tz) - carAt(me.z)) * 24 + Math.abs(tz - me.z) * 0.15 + 6) / 1.21 / 180;
        let a = nxt[0]; if (a < h - 12) a += 24; if (a - h < eta && a - h > 0) want = dayAt(a + 0.01, mem.day, rainy);
      } }
    const big = Math.abs(dh) > 0.25;
    if (!me.act || (me.act[2] !== want[2] && !talk)) {
      if (!me.act || big || (!seen && dPl > 30)) { const sp = chooseSpot(want); if (sp) settleAt(want, sp); }
      else {
        if (dPl < 4 && sameCar && !talk) { invitedTo = want[3]; bark('invite', { to: want[3] }, 0.85); following = 0; }
        goTo(want);
      }
    } else if (big && me.mode === 'walk' && !seen) { settleAt(me.act, me.spot); }
    // the bed: she gets in when you're not watching
    if (me.waitBed && me.mode === 'idle' && (!seen || placeAt(P.x, P.z) !== 'bedroom' || ctx.busy())) { me.waitBed = false; settleAt(me.act, me.spot); }
    // walking
    if (me.mode === 'walk' && me.path && !me.paused) {
      const speedK = seen ? 1 : Math.max(1, dh / dt * 180);
      let v = 1.21;
      // a door ahead: stop, open it, wait for it; close it behind if it was shut
      for (const D of me.doors) {
        if (!D.opened && me.s > D.at - 0.9) { if (!D.d.open) { D.d.open = true; D.openedByMe = !D.wasOpen; ctx.sfx && seen && dPl < 8 && ctx.sfx('door'); } D.opened = true; }
        if (D.opened && !D.closed && me.s < D.at + 0.3 && D.d.k < 0.8) v = 0;
        if (D.opened && !D.closed && me.s > D.at + 1.1) { D.closed = true; if (D.openedByMe && !D.isRoom) D.d.open = false; else if (D.openedByMe && D.isRoom && dPl > 2.5) D.d.open = false; }
      }
      // you, in the way
      const ax = Math.sin(me.yaw), az = Math.cos(me.yaw), ahead = (P.x - me.x) * ax + (P.z - me.z) * az;
      if (dPl < 0.75 && ahead > 0.1 && seen) { v = 0; me.wait += dt; if (me.wait > 3) { bark('near', {}, 1); me.wait = -6; } } else if (me.wait > 0) me.wait = 0;
      if (!seen) v *= speedK;
      me.s = Math.min(me.len, me.s + v * dt);
      const [x, z] = pointAt(me.s), [lx, lz] = pointAt(Math.min(me.len, me.s + 0.45));
      me.x = x; me.z = z;
      if (Math.hypot(lx - x, lz - z) > 0.05) { const wy = Math.atan2(lx - x, lz - z); me.yaw += wrap(wy - me.yaw) * Math.min(1, dt * 6); }
      const clip = v > 0 ? 'walk_neutral_01' : 'idle_neutral_02';
      if (me.walkClip !== clip) { p.play(clip, { fade: 0.3 }); me.walkClip = clip; }
      if (me.s >= me.len - 0.01) { me.walkClip = null; arrive(); }
      // are you following? (behind her, close, while she walks)
      if (dPl < 5 && ahead < -0.3 && sameCar) { following += dt; if (following > 8 && following - dt <= 8) { bark('follow', {}, 0.9); effects({ close: 1 }); } } else following = Math.max(0, following - dt * 0.5);
    } else if (me.mode === 'turn') {
      const d = wrap(me.turnTo - me.yaw), stepK = Math.min(Math.abs(d), dt * 2.6);
      me.yaw += Math.sign(d) * stepK;
      if (Math.abs(d) > 0.05) { if (p.currentName !== 'walk_slow_01') p.play('walk_slow_01', { fade: 0.25, speed: 0.75 }); }
      else { me.yaw = me.turnTo; const f = me.after; me.after = null; me.mode = 'idle'; if (f) f(); else settleIdle(); }
    } else if (me.mode === 'sit' || me.mode === 'stand') {
      me.t -= dt; if (me.t <= 0) { const f = me.after; me.after = null; me.mode = 'idle'; if (f) f(); else settleIdle(); }
    } else if (me.mode === 'idle' && !talk) {
      // vary the idle now and then; sometimes one of the little things she does
      if (me.once > 0) { me.once -= dt; if (me.once <= 0) settleIdle(0.5); }
      else if ((me.idleNext -= dt) <= 0) { const ex = extras(); if (ex.length && Math.random() < 0.4) { const c = pick(ex); p.play(c, { fade: 0.5, restart: true }); me.once = Math.max(2, p.clipLen(c) - 0.5); } else settleIdle(0.8); me.idleNext = 10 + Math.random() * 14; }
    }
    if (talk && me.once > 0) { me.once -= dt; if (me.once <= 0 && me.pose === 'stand') listen(); }
    // in a conversation: turn to face you if you're off to one side
    if (talk && me.faceYou !== undefined && me.pose === 'stand') { const d = wrap(me.faceYou - me.yaw); me.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * 2.2); if (Math.abs(d) < 0.03) me.faceYou = undefined; }
    if (talk) { talk.speakT -= dt; if (talk.speakT <= 0) p.face.talking = false; p.lookAt.target = cam.position; if (dPl > 3.2) end(false); }
    if (me.mode !== 'lie') setPose();
    // where her eyes go: you, now and then, if you're near and in front of her
    if (!talk && me.mode !== 'lie' && seen) {
      const toYou = Math.atan2(P.x - me.x, P.z - me.z), off = Math.abs(wrap(toYou - me.yaw));
      if (dPl < 3.5 && off < 1.3 && me.mode === 'idle') { if (!p.lookAt.target && Math.random() < dt * 0.25) { p.lookAt.target = cam.position; p.lookAt.weight = 0.8; setTimeout(() => { if (!talk) p.lookAt.target = null; }, 1800 + Math.random() * 2500); } }
    }
    // things she says unprompted
    if (seen && !talk && me.mode !== 'lie') {
      const pl = placeAt(P.x, P.z), herPl = placeAt(me.x, me.z);
      if (pl !== lastPlace) { if (pl === herPl && dPl < 9 && lastPlace) bark('enter', {}, 0.6); lastPlace = pl; }
      if (dPl < 3 && me.mode === 'idle') idleQuiet += dt; else idleQuiet = 0;
      if (idleQuiet > 75) { idleQuiet = 0; bark('idle', {}, 0.7); }
      if (dPl < 2.6 && sinceTalk > 40 && me.mode === 'idle') bark('near', {}, dt * 0.15);
      if (leaveWatch > 0) { leaveWatch -= dt; if (dPl > 3.5) { leaveWatch = 0; bark('leave', {}, 0.7); } }
      const ps = playerSeat(); if (ps && ps !== update.lastSeat && youNow().has('with')) bark('sit', {}, 0.9); update.lastSeat = ps;
    }
    sinceTalk += dt;
    // what you aim at to talk to her
    hit.position.set(me.x, me.pose === 'lie' ? 0.75 : me.pose === 'seat' ? 0.7 : 0.9, me.z); hit.scale.set(1, me.pose === 'seat' ? 0.8 : 1, 1);
    if (me.pose === 'lie') { hit.position.x = BED.x - 0.6; hit.scale.set(2.6, 0.3, 1.2); }
    hit.updateMatrixWorld();
    // she's only drawn (and moved) when her car is in sight
    p.group.visible = seen; duvet.visible = seen && me.pose === 'lie';
    if (seen) p.update(dt);
  }
  // the player's keys while you're talking: 1-5 choose, W/S or arrows move, E/Enter/Space go on, Esc/Q leave
  function key(e) {
    if (!talk) return false;
    const c = e.code;
    if (talk.menu) {
      const n = talk.menu.length;
      if (/^Digit[1-9]$/.test(c) || /^Numpad[1-9]$/.test(c)) { const i = +c.slice(-1) - 1; if (i < n) choose(i); return true; }
      if (c === 'KeyW' || c === 'ArrowUp') { talk.hot = (talk.hot + n - 1) % n; render(); return true; }
      if (c === 'KeyS' || c === 'ArrowDown') { talk.hot = (talk.hot + 1) % n; render(); return true; }
      if (c === 'KeyE' || c === 'Enter' || c === 'Space') { choose(talk.hot); return true; }
      if (c === 'Escape' || c === 'KeyQ' || c === 'Backspace') { end(true); return true; }
      return true;
    }
    if (c === 'KeyE' || c === 'Enter' || c === 'Space' || c === 'KeyF') { next(); return true; }
    if (c === 'Escape' || c === 'KeyQ' || c === 'Backspace') { end(false); return true; }
    return true;
  }
  function click() { if (!talk) return false; if (talk.menu) choose(talk.hot); else next(); return true; }

  // at the start: wherever her day has her now (the first time, the window of your compartment)
  { const h = ctx.getHours(), e = dayAt(h, mem.day, false); const sp = chooseSpot(e); if (sp) settleAt(e, sp); }

  return {
    person: p, me, where: () => (me.act ? (me.mode === 'walk' ? 'corridor' : me.act[3]) : null), get mem() { return mem; }, update, key, click,
    busy: () => !!talk, talking: () => !!talk,
    // you can't walk through her
    solids: () => (p.group.visible && me.pose !== 'lie' ? [[me.x - 0.17, me.z - 0.17, me.x + 0.17, me.z + 0.17]] : []),
    act: { obj: hit, reach: 2.0, label: () => (talk ? null : me.pose === 'lie' ? 'wake June' : 'talk to June'), use: () => start() },
    debug: { me, grid, goTo, findPath: (a, b) => findPath(grid, a, b), dayAt, holds, snapshot, start, end, choose, next, menu: () => talk && talk.menu, talk: () => talk, bark, settleAt, SPOTS, DAY, placeAt, reset: () => { mem = { ...S0, flags: {}, seen: {} }; save(); } },
  };
}
