// Carriage: what stands on the land near the train just now. Trees, houses, sheep and the rest come and go as it moves: for each
// kind there's one list on the graphics card, filled here from the pieces of the line nearest (world-line.js says what's in a piece).
// makeLists() is called once by world.js and given its state, read as it is at the time (travel: how far along this leg; leg: which).
// It gives back:
//   list(kind)  that kind's list, made the first time it's asked for: inst and tint for the shaders, on (every geometry
//               drawn from it; add yours) and count (how many there are). A kind nobody has asked for is never filled
//   layOut()    called each frame: keeps the lists up with the train
import * as THREE from '../vendor/three.module.js';
import { CHUNK, CHUNKS, LEG, plant, planting } from './world-line.js';

// (things far off along the line grow out of nothing in the haze, so nothing pops up)
export const RISE = 'smoothstep(2480.0, 2150.0, abs(zv))';

export function makeLists(state) {
  // the things standing on the land come and go as the train moves. For each kind there's one list on the card
  // (x, how far along, size, turn; and a tint), filled from the pieces of the line nearest (world-line.js)
  const REACH = 5, lists = {}, ROOM = { tree0: 6200, tree1: 6200, tree2: 12000, fir: 13500, bush: 21000, tuft: 2400, sheep: 1600, cow: 600, bale: 800 };
  const list = (kind) => lists[kind] || (lists[kind] = (() => {
    const n = ROOM[kind] || 340, inst = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), tint = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    inst.setUsage(THREE.DynamicDrawUsage);
    tint.setUsage(THREE.DynamicDrawUsage);
    return { n, inst, tint, on: [], count: 0 };
  })());
  // the two lists of pictures on cards (world-line.js: sheet()): eight numbers each
  const cards = (kind) => lists[kind] || (lists[kind] = (() => {
    const n = kind === 'cards' ? 42000 : 26000, a = new THREE.InstancedInterleavedBuffer(new Float32Array(n * 8), 8); a.setUsage(THREE.DynamicDrawUsage);
    return { n, buf: a, inst: new THREE.InterleavedBufferAttribute(a, 4, 0), more: new THREE.InterleavedBufferAttribute(a, 4, 4), on: [], count: 0 };
  })());
  const pieces = new Map(); let laid = null, todo = [], mine = [], growing = null;        // growing: the piece ahead, part planted
  const numbered = (c) => ((c % CHUNKS) + CHUNKS) % CHUNKS;
  const piece = (c) => { const k = numbered(c); if (!pieces.has(k)) pieces.set(k, plant(k)); return pieces.get(k); };
  // plant the piece ahead, a thousandth of a second's worth at a time, so no single picture waits for it
  function growAhead(k) {
    if (!growing || growing.k !== k) growing = { k, steps: planting(k) };
    const end = performance.now() + 1; let s;
    do s = growing.steps.next(); while (!s.done && performance.now() < end);
    if (s.done) { pieces.set(k, s.value); growing = null; }
  }
  // lay out what's within reach. When there's nothing to lay out, the next piece along is planted, ready for when it's wanted
  function layOut(hurry) {
    const base = state.leg * LEG, mid = Math.floor((base + state.travel) / CHUNK), key = mid + ':' + state.leg;
    if (laid !== key) {
      const all = hurry || !laid || laid.split(':')[1] !== String(state.leg) || Math.abs(laid.split(':')[0] - mid) > 1;
      laid = key; mine = []; for (let c = mid - REACH; c <= mid + REACH; c++) mine.push([piece(c), c * CHUNK - base]);
      todo = Object.keys(lists); if (all) fill(todo.splice(0));
    } else if (todo.length) fill(todo.splice(0, 1));             // (one kind of thing at a time, unless you've jumped)
    else { const k = numbered(mid + REACH + 1); if (!pieces.has(k)) growAhead(k); return; }
    for (const k of pieces.keys()) { const d = Math.abs(((k - mid) % CHUNKS + CHUNKS + CHUNKS / 2) % CHUNKS - CHUNKS / 2); if (d > REACH + 2) pieces.delete(k); }
  }
  function fill(kinds) {
    for (const kind of kinds) {
      const l = lists[kind]; let n = 0;
      if (l.buf) {                                               // (from the middle out, so what's near is drawn first)
        const to = l.buf.array, order = mine.slice().sort((a, b) => Math.abs(a[1] + 256 - state.travel) - Math.abs(b[1] + 256 - state.travel));
        for (const [p, z] of order) { const a = p[kind]; if ((n + a.length / 8) > l.n) break; to.set(a, n * 8); for (let i = n * 8 + 1, e = n * 8 + a.length; i < e; i += 8) to[i] += z; n += a.length / 8; }
        l.count = n; for (const g of l.on) g.instanceCount = n; l.buf.clearUpdateRanges(); l.buf.addUpdateRange(0, n * 8); l.buf.needsUpdate = true; continue;
      }
      for (const [p, z] of mine) {
        const a = p[kind];
        for (let i = 0; i < a.length && n < l.n; i += 5, n++) {
          l.inst.array[n * 4] = a[i];
          l.inst.array[n * 4 + 1] = a[i + 1] + z;
          l.inst.array[n * 4 + 2] = a[i + 2];
          l.inst.array[n * 4 + 3] = a[i + 3];
          l.tint.array[n] = a[i + 4];
        }
      }
      l.count = n; for (const g of l.on) g.instanceCount = n;
      if (!n) continue;
      // (only the part of the list that's in use is sent to the graphics card)
      l.inst.clearUpdateRanges(); l.inst.addUpdateRange(0, n * 4); l.inst.needsUpdate = true;
      l.tint.clearUpdateRanges(); l.tint.addUpdateRange(0, n); l.tint.needsUpdate = true;
    }
  }
  return { list, cards, layOut: () => layOut(!laid) };
}
