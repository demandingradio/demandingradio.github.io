// Carriage: fetches the list of real stars (../scope/stars.bin) and unpacks it, once, for everyone who draws them: the
// telescope (scope-sky.js) and the sky over the train (night-stars.js). It's done a little at a time, so the train
// doesn't stutter.
import * as THREE from '../vendor/three.module.js';

export const SPARE = 5;       // places left empty after the last star: night-stars.js keeps its five planets there
// call this now and then in a long job: when it's been going for so many thousandths of a second, it lets a frame by
export function inTurns(ms = 4) {
  let t = performance.now();
  return async () => {
    if (performance.now() - t < ms) return;
    await new Promise((r) => setTimeout(r, 0)); t = performance.now();
  };
}

let stars = null;
// n: how many; pos: their directions, three numbers each (heavens.js says which way is which); mag: how bright, the
// brightest first; ci: their colours, as they're packed; at, bright: pos and mag as the graphics card has them, to share.
// If it can't be fetched it fails, and the next call tries again
export function loadStars() {
  if (!stars) stars = unpack().catch((e) => { stars = null; throw e; });
  return stars;
}
async function unpack() {
  const r = await fetch('scope/stars.bin');
  if (!r.ok) throw new Error('stars.bin ' + r.status);
  const bin = await r.arrayBuffer(), n = new DataView(bin).getUint32(0, true), rd = new Float32Array(bin, 4, n * 2),
    packed = new Uint8Array(bin, 4 + n * 8, n), ci = new Uint8Array(bin, 4 + n * 9, n).slice(), pos = new Float32Array((n + SPARE) * 3),
    mag = new Float32Array(n + SPARE).fill(9), rest = inTurns();
  for (let i = 0; i < n; i++) {
    if (i % 2000 === 0) await rest();
    const a = rd[i * 2], d = rd[i * 2 + 1], c = Math.cos(d);
    pos[i * 3] = c * Math.cos(a); pos[i * 3 + 1] = c * Math.sin(a); pos[i * 3 + 2] = Math.sin(d); mag[i] = packed[i] / 18 - 2;
  }
  return { n, pos, mag, ci, at: new THREE.BufferAttribute(pos, 3), bright: new THREE.BufferAttribute(mag, 1) };
}
