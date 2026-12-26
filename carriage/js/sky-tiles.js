// Carriage: photographs of the whole real sky, for the telescope. They're the Digitized Sky Survey's plates in
// colour, served as small square tiles by the Strasbourg astronomical data centre (CDS) and fetched as you
// point at each place, sharper ones as you go closer. The tiles follow HEALPix, a way of cutting a ball into
// equal diamonds: 12 of them, each cut in four again and again (`order` times).
// If they can't be fetched the telescope still works: the stars, planets and famous pictures come with the game.
import * as THREE from '../vendor/three.module.js';

const BASE = ['https://alasky.cds.unistra.fr/DSS/DSSColor/', 'https://alaskybis.cds.unistra.fr/DSS/DSSColor/'], TOP = 9, LOW = 3;
const JR = [2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4], JP = [1, 3, 5, 7, 0, 2, 4, 6, 1, 3, 5, 7];
// a place on one of the twelve diamonds (x, y from 0 to 1) as a direction
export function onDiamond(f, x, y) {
  const jr = JR[f] - x - y, nr = jr < 1 ? jr : jr > 3 ? 4 - jr : 1, z = jr < 1 ? 1 - nr * nr / 3 : jr > 3 ? nr * nr / 3 - 1 : (2 - jr) * 2 / 3;
  const phi = nr < 1e-12 ? 0 : Math.PI / 4 * (JP[f] * nr + x - y) / nr, s = Math.sqrt(Math.max(0, 1 - z * z)); return [s * Math.cos(phi), s * Math.sin(phi), z];
}
const spread = (v) => { let r = 0; for (let i = 0; i < 12; i++) r += ((v >> i) & 1) * 4 ** i; return r; };
// which tile a direction falls in: [diamond, across, up]
export function tileOf(v, order) {
  const n = 1 << order, z = v[2], za = Math.abs(z), tt = ((Math.atan2(v[1], v[0]) / (Math.PI / 2)) % 4 + 4) % 4;
  if (za <= 2 / 3) {
    const a = n * (0.5 + tt), b = n * z * 0.75, jp = Math.floor(a - b), jm = Math.floor(a + b), p = jp >> order, m = jm >> order;
    return [p === m ? p | 4 : p < m ? p : m + 8, jm & (n - 1), n - (jp & (n - 1)) - 1];
  }
  const q = Math.min(3, Math.floor(tt)), tp = tt - q, t = n * Math.sqrt(3 * (1 - za)), jp = Math.min(n - 1, Math.floor(tp * t)),
    jm = Math.min(n - 1, Math.floor((1 - tp) * t));
  return z >= 0 ? [q, n - jm - 1, n - jp - 1] : [q + 8, jp, jm];
}

export class SkyTiles {
  constructor() { this.all = new Map(); this.busy = 0; this.queue = []; this.now = 0; this.host = 0; this.got = 0; this.lost = 0; this.last = null; }
  get(order, f, x, y) {
    const key = `${order}/${f}/${x}/${y}`; let t = this.all.get(key);
    if (!t) {
      const n = 1 << order, G = order < 5 ? 8 : order < 7 ? 4 : 2, dirs = [];
      for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) dirs.push(onDiamond(f, (x + i / G) / n, (y + j / G) / n));
      t = { key, order, pix: f * n * n + spread(x) + 2 * spread(y), G, dirs, tex: null, k: 0, state: 'new', used: 0, tries: 0 }; this.all.set(key, t);
    }
    t.used = this.now; return t;
  }
  // the tiles needed to fill a view: sample(x, y), the direction at a place in it; how far it reaches from the middle (degrees);
  // the size of a dot on the screen (degrees); still: the view's as it was the last time, so the same tiles will do
  need(sample, reach, dot, dt, still) {
    this.now++; let order = LOW; while (order < TOP && 58.63 / (1 << order) / 512 > dot * 1.25) order++;
    const show = new Map(),
      pick = (o, n) => {
        const seen = new Map();
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
          const v = sample(i / n * 2 - 1, j / n * 2 - 1); if (v) { const a = tileOf(v, o); seen.set(a.join('/'), [a, Math.hypot(i / n - 0.5, j / n - 0.5)]); }
        }
        return [...seen.values()].sort((p, q) => p[1] - q[1]).map(([a]) => this.get(o, ...a));
      };
    const grid = (o) => Math.min(26, Math.max(4, Math.ceil(reach * 2 / (58.63 / (1 << o)) * 2.3)));
    // the sharpest first in the queue's order of asking, but coarser ones are asked for before them, so something always shows
    let want = [];
    if (still && this.last && this.last.order === order) { want = this.last.want; for (const t of want) t.used = this.now; }
    else for (const o of new Set([LOW, Math.max(LOW, order - 2), order])) for (const t of pick(o, grid(o))) want.push(t);
    this.last = { order, want };
    this.queue = want.filter((t) => t.state === 'new'); this.pump();
    for (const t of want) if (t.tex) { t.k = Math.min(1, t.k + dt / 0.45); show.set(t.key, t); }
    // a coarse one that's wholly under sharper ones needn't be drawn, but it's cheap, and hides the joins
    if (this.now % 60 === 0) this.tidy(); this.waiting = want.filter((t) => t.state === 'new' || t.state === 'asked').length;
    return [...show.values()].sort((a, b) => a.order - b.order);
  }
  pump() {
    while (this.busy < 8 && this.queue.length) {
      const t = this.queue.shift(); if (t.state !== 'new') continue; t.state = 'asked'; this.busy++;
      const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async'; im.referrerPolicy = 'no-referrer';
      const end = () => { this.busy--; clearTimeout(slow); this.pump(); },
        slow = setTimeout(() => { im.onload = im.onerror = null; im.src = ''; bad(); }, 15000);
      const bad = () => {
        this.lost++; t.tries++;
        if (this.got === 0) this.host = (this.host + 1) % BASE.length;
        t.state = 'failed';
        if (t.tries < 3) setTimeout(() => { if (t.state === 'failed') t.state = 'new'; }, 2500 * t.tries);
        end();
      };
      im.onload = () => {
        const done = () => {
          this.got++; const x = new THREE.Texture(im); x.colorSpace = THREE.SRGBColorSpace; x.generateMipmaps = true;
          x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 4; x.needsUpdate = true; t.tex = x; t.state = 'here';
          end();
        };
        if (im.decode) im.decode().then(done, done); else done();
      };
      im.onerror = bad; im.src = `${BASE[this.host]}Norder${t.order}/Dir${Math.floor(t.pix / 10000) * 10000}/Npix${t.pix}.jpg`;
    }
  }
  tidy() {
    const here = [...this.all.values()].filter((t) => t.tex).sort((a, b) => a.used - b.used);
    for (let i = 0; i < here.length - 170; i++) if (here[i].used < this.now - 30) this.drop(here[i]);
  }
  drop(t) { if (t.tex) t.tex.dispose(); this.all.delete(t.key); }
  clear() { for (const t of [...this.all.values()]) if (t.state !== 'asked') this.drop(t); this.last = null; }
  // nothing at all has come: the line is down
  get down() { return this.got === 0 && this.lost > 5; }
}
