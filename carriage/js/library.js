// Carriage: the library car's books, every one of them real. 600 works (618 volumes) from Standard Ebooks,
// in the public domain, kept in their own repository (carriage-library: catalogue.json + books/*.bin,
// each volume brotli-packed text in the bare format reader.js sets). Each book on the shelf is as thick
// as its pages would make it. Look at one and press E to take it down and read it; it keeps your place.
import * as THREE from '../vendor/three.module.js';
import { layout, drawPage, pageOf, PW, PH } from './reader.js';
import { clamp, damp, ease } from './util.js';

const BASE = new URLSearchParams(location.search).get('lib') || '../carriage-library/';
const L_ROOM = 0, L_HAND = 1;
const SAVE = 'carriage.library.v1';

// ---------- the shelf order: a library's sections, each by author ----------
const NONFIC = ['Philosophy', 'Spirituality', 'Nonfiction', 'Memoir', 'Autobiography', 'Travel'];
function section(w) {
  const g = w.genres || [];
  if (g.includes('Children’s')) return 1;
  if (g.includes('Drama')) return 2;
  if (g.includes('Poetry')) return 3;
  if (g.some((x) => NONFIC.includes(x))) return 4;
  return 0;
}
function surname(name) {
  const p = name.replace(/,? (Jr\.|Sr\.|Junior)$/, '').split(' ');
  return (p[p.length - 1] + ' ' + p.slice(0, -1).join(' ')).toLowerCase();
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// cloth and leather: [colour, ink] — light covers take dark ink, the rest gilt
const CLOTH = [['#6a1e18'], ['#1d2a48'], ['#1f3d2a'], ['#5a3a20'], ['#211c18'], ['#4a1a22'], ['#4a4a24'], ['#2c3a44'], ['#8a6a40'], ['#5c1a2e'], ['#1a3d40'], ['#7a5a1c'], ['#3c4a5c'], ['#cdbf9a', '#2a1d12'], ['#9aa58a', '#1e2414'], ['#b8a57a', '#2a1d12'], ['#7a2a1a'], ['#2a2a3a']];
const GILT = '#d9b45a';

export class Library {
  constructor(scene, train, cam) {
    this.scene = scene; this.train = train; this.cam = cam;
    this.books = []; this.mesh = null; this.acts = []; this.reading = null; this.hover = -1;
    this.carrying = null; this.carried = null;      // the book you have taken down (its index), and its mesh in your hand
    this.saved = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) { return {}; } })();
    this.saved.pos = this.saved.pos || {};
    this.layouts = new Map();
    this.group = new THREE.Group(); this.group.name = 'library'; scene.add(this.group);
    // the mouse turns pages while you read: click (or the wheel) on, right-click back
    const held = () => this.reading && this.reading.L && document.pointerLockElement;
    addEventListener('mousedown', (e) => { if (held()) this.turn(e.button === 2 ? -1 : 1); });
    addEventListener('contextmenu', (e) => { if (this.reading) e.preventDefault(); });
    let wheelAt = 0;
    addEventListener('wheel', (e) => { if (!held() || Math.abs(e.deltaY) < 4) return; const now = performance.now(); if (now - wheelAt < 280) return; wheelAt = now; this.turn(e.deltaY > 0 ? 1 : -1); }, { passive: true });
  }
  async load() {
    const r = await fetch(BASE + 'catalogue.json');
    if (!r.ok) throw new Error('catalogue ' + r.status);
    this.works = await r.json();
    this.shelve();
    this.build();
  }

  // every volume, in shelf order, with its size: thickness from its pages, height and colour by its edition
  shelve() {
    const works = this.works.slice().sort((a, b) => section(a) - section(b) || surname(a.authors[0] || '').localeCompare(surname(b.authors[0] || '')) || a.title.localeCompare(b.title));
    const vols = [];
    for (const w of works) {
      const h0 = hash(w.id), n = w.volumes.length, pages = w.volumes[0].pages;
      const fmts = pages < 140 ? [0.172, 0.18, 0.19] : pages < 400 ? [0.19, 0.2, 0.216] : [0.216, 0.226, 0.236];
      const height = fmts[h0 % 3] + ((h0 >>> 4) % 7) * 0.001;
      const leather = w.tier === 'classic' ? (h0 >>> 8) % 3 !== 0 : (h0 >>> 8) % 7 === 0;
      const cloth = CLOTH[(h0 >>> 12) % CLOTH.length];
      w.volumes.forEach((v, i) => vols.push({ w, v, i, n, sec: section(w), t: v.mm / 1000, h: height, d: height * 0.66, col: cloth[0], ink: cloth[1] || GILT, leather }));
    }
    // fill the shelves evenly, left to right, a gap of a millimetre or two between books and a bookend where a section ends
    const shelves = this.train.shelves;
    const cap = shelves.map((s) => Math.abs(s.za - s.zb));
    const gap = (b) => 0.0006 + (hash(b.v.file) % 10) * 0.00012;
    const total = vols.reduce((a, b) => a + b.t + gap(b), 0) + 0.02 * 5;
    const capAll = cap.reduce((a, b) => a + b, 0);
    let si = 0, used = 0, done = 0;
    this.ends = [];
    for (let k = 0; k < vols.length; k++) {
      const b = vols[k], need = b.t + gap(b) + (vols[k + 1] && vols[k + 1].sec !== b.sec ? 0.02 : 0);
      const target = (total / capAll) * (cap.slice(0, si + 1).reduce((a, c) => a + c, 0));
      if (si < shelves.length - 1 && (used + need > cap[si] - 0.014 || done + need > target + 0.04)) { this.ends.push([si, used]); si++; used = 0; }
      b.shelf = si; b.at = used + gap(b) / 2; used += b.t + gap(b); done += b.t + gap(b);
      if (vols[k + 1] && vols[k + 1].sec !== b.sec && vols[k + 1].shelf === undefined) { this.ends.push([si, used]); used += 0.02; done += 0.02; }
    }
    this.ends.push([si, used]);
    if (used > cap[si]) console.warn('library: the last shelf overflows by', (used - cap[si]).toFixed(3), 'm');
    this.books = vols;
  }

  // ---------- the spines: one atlas, painted once ----------
  atlas() {
    const books = this.books, W = 4096;
    let S = 2000;                                  // pixels per metre
    const pack = () => { let x = 40, y = 0, rowH = Math.ceil(0.25 * S); for (const b of books) { const w = Math.max(4, Math.round(b.t * S)) + 2; if (x + w > W) { x = 0; y += rowH; } b.cell = [x, y, w - 2, Math.round(b.h * S)]; x += w; } return y + rowH; };
    let Ht = pack(); while (Ht > 4096) { S *= 0.92; Ht = pack(); }
    const c = document.createElement('canvas'); c.width = W; c.height = Math.ceil(Ht / 4) * 4;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 36, 36);           // a white patch, for the faces that carry only a colour
    for (const b of books) this.spine(g, b);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.flipY = false;
    this.texW = W; this.texH = c.height;
    return tex;
  }
  spine(g, b) {
    const [x0, y0, w, h] = b.cell, cx = x0 + w / 2;
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    g.fillStyle = b.col; g.fillRect(x0, y0, w, h);
    // the grain of cloth, or the bloom of old leather
    const r = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(hash(b.v.file) % 2147483646 + 1);
    for (let i = 0; i < w * h / 40; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)'; g.fillRect(x0 + r() * w, y0 + r() * h, 1 + r() * 2, 1); }
    const sh = g.createLinearGradient(x0, 0, x0 + w, 0);
    sh.addColorStop(0, 'rgba(0,0,0,0.5)'); sh.addColorStop(0.3, 'rgba(255,255,255,0.07)'); sh.addColorStop(0.55, 'rgba(255,255,255,0.02)'); sh.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = sh; g.fillRect(x0, y0, w, h);
    const ink = b.ink, S = h / b.h;               // pixels per metre on this spine
    const title = b.w.title, author = (b.w.authors[0] || '').split(' ').pop(), vol = b.n > 1 ? ROMAN[b.i + 1] : '';
    g.fillStyle = ink; g.strokeStyle = ink;
    const rule = (y, k = 1) => { g.fillRect(x0 + 1, y0 + y, w - 2, Math.max(1, 0.0008 * S * k)); };
    if (b.leather) {                              // raised bands, a darker label for the title
      const bands = [0.14, 0.32, 0.5, 0.68, 0.86];
      for (const f of bands) { const y = y0 + h * (1 - f); const bg = g.createLinearGradient(0, y - 4, 0, y + 4); bg.addColorStop(0, 'rgba(0,0,0,0.5)'); bg.addColorStop(0.5, 'rgba(255,255,255,0.18)'); bg.addColorStop(1, 'rgba(0,0,0,0.5)'); g.fillStyle = bg; g.fillRect(x0, y - 0.003 * S, w, 0.006 * S); g.fillStyle = ink; rule(h * (1 - f) - 0.0045 * S, 0.6); rule(h * (1 - f) + 0.0040 * S, 0.6); }
      g.fillStyle = 'rgba(20,8,4,0.55)'; g.fillRect(x0 + 2, y0 + h * 0.16, w - 4, h * 0.16);
      g.fillStyle = ink;
    } else { rule(h * 0.045); rule(h * 0.06, 0.5); rule(h * 0.94, 0.5); rule(h * 0.955); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fit = (text, maxW, size, min, font = 'Georgia, serif', ital = '') => {
      let s = size; g.font = `${ital}${s}px ${font}`;
      while (g.measureText(text).width > maxW && s > min) { s -= 1; g.font = `${ital}${s}px ${font}`; }
      let t = text; while (g.measureText(t).width > maxW && t.length > 3) t = t.slice(0, -2);
      return t === text ? t : t.trimEnd() + '…';
    };
    if (w >= 0.026 * S) {                         // thick: the title across the spine, in lines
      const words = (b.leather ? title.toUpperCase() : title).split(' '), maxW = w * 0.84;
      let size = Math.min(w * 0.17, 0.006 * S); g.font = `${size}px Georgia, serif`;
      const lines = []; let line = '';
      for (const wd of words) { const tr = line ? line + ' ' + wd : wd; if (g.measureText(tr).width > maxW && line) { lines.push(line); line = wd; } else line = tr; }
      if (line) lines.push(line);
      const top = b.leather ? h * 0.24 : h * 0.18, lh = size * 1.18, ls = lines.slice(0, 4);
      ls.forEach((l, i) => { g.font = `${size}px Georgia, serif`; g.fillText(fit(l, maxW, size, size * 0.6), cx, y0 + top - (ls.length - 1) * lh / 2 + i * lh); });
      g.font = `${size * 0.7}px Georgia, serif`;
      if (vol) g.fillText(vol, cx, y0 + h * (b.leather ? 0.59 : 0.5));
      g.fillText(fit(author.toUpperCase(), maxW, size * 0.62, 6), cx, y0 + h * (b.leather ? 0.77 : 0.86));
    } else if (w >= 5) {                          // the title down the spine, as English books read
      g.translate(cx, y0); g.rotate(Math.PI / 2);
      const across = w * 0.62, size = Math.max(5, Math.min(across, 0.0075 * S));
      const tail = vol ? `${author.toUpperCase()}  ${vol}` : author.toUpperCase();
      const t0 = h * (b.leather ? 0.18 : 0.1), t1 = h * (b.leather ? 0.66 : 0.72);
      g.textAlign = 'left';
      g.fillText(fit(b.leather ? title.toUpperCase() : title, t1 - t0, size, 5), t0, 0);
      g.textAlign = 'right'; g.font = `${Math.max(5, size * 0.7)}px Georgia, serif`;
      g.fillText(fit(tail, h * 0.18, size * 0.7, 4), h * 0.92, 0);
    }
    g.restore();
  }

  // ---------- the books as one mesh: a box each, the spine from the atlas, the rest coloured ----------
  build() {
    const tex = this.atlas(), books = this.books, shelves = this.train.shelves;
    const n = books.length, P = new Float32Array(n * 72), N = new Float32Array(n * 72), U = new Float32Array(n * 48), C = new Float32Array(n * 72), I = new Uint32Array(n * 36);
    const col = new THREE.Color(), white = [36 / 2 / this.texW, 36 / 2 / this.texH];
    const v = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    let vo = 0, io = 0;
    for (const b of books) {
      const s = shelves[b.shelf], dir = Math.sign(s.zb - s.za);
      const cz = s.za + dir * (b.at + b.t / 2), cx = s.x + s.facing * (s.depth - 0.008 - b.d / 2), cy = s.y + b.h / 2;
      b.pos = new THREE.Vector3(cx, cy, cz); b.vo = vo;
      const f = [s.facing, 0, 0], rr = [0, 0, dir], up = [0, 1, 0], hd = b.d / 2, ht = b.t / 2, hh = b.h / 2;
      const P3 = (a, bb, c) => [cx + f[0] * a * hd + rr[0] * bb * ht, cy + c * hh, cz + rr[2] * bb * ht];
      const [u0, v0, cw, ch] = b.cell;
      const face = (pts, nrm, uv, colr) => {
        // keep each face's winding counter-clockwise seen from outside
        e1.set(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]); e2.set(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]);
        if (v.crossVectors(e1, e2).dot({ x: nrm[0], y: nrm[1], z: nrm[2] }) < 0) { pts = [pts[1], pts[0], pts[3], pts[2]]; if (uv) uv = [uv[1], uv[0], uv[3], uv[2]]; }
        for (let k = 0; k < 4; k++) {
          const j = (vo + k) * 3; P[j] = pts[k][0]; P[j + 1] = pts[k][1]; P[j + 2] = pts[k][2]; N[j] = nrm[0]; N[j + 1] = nrm[1]; N[j + 2] = nrm[2];
          const q = uv ? uv[k] : white; U[(vo + k) * 2] = q[0]; U[(vo + k) * 2 + 1] = q[1];
          col.set(colr); C[j] = col.r; C[j + 1] = col.g; C[j + 2] = col.b;
        }
        I[io++] = vo; I[io++] = vo + 1; I[io++] = vo + 2; I[io++] = vo; I[io++] = vo + 2; I[io++] = vo + 3; vo += 4;
      };
      const tu = (x) => x / this.texW, tv = (y) => y / this.texH;
      // the spine: left, right as you stand facing it; the canvas's top is the book's top
      face([P3(1, -1, -1), P3(1, 1, -1), P3(1, 1, 1), P3(1, -1, 1)], f, [[tu(u0), tv(v0 + ch)], [tu(u0 + cw), tv(v0 + ch)], [tu(u0 + cw), tv(v0)], [tu(u0), tv(v0)]], '#ffffff');
      const cover = new THREE.Color(b.col).multiplyScalar(0.8).getStyle(), edge = b.leather ? '#b8904a' : '#cbbd98';
      face([P3(-1, -1, -1), P3(-1, 1, -1), P3(-1, 1, 1), P3(-1, -1, 1)], [-f[0], 0, 0], null, '#d4c6a2');
      face([P3(-1, 1, -1), P3(1, 1, -1), P3(1, 1, 1), P3(-1, 1, 1)], rr, null, cover);
      face([P3(-1, -1, -1), P3(1, -1, -1), P3(1, -1, 1), P3(-1, -1, 1)], [-rr[0], 0, -rr[2]], null, cover);
      face([P3(-1, -1, 1), P3(1, -1, 1), P3(1, 1, 1), P3(-1, 1, 1)], up, null, edge);
      face([P3(-1, -1, -1), P3(1, -1, -1), P3(1, 1, -1), P3(-1, 1, -1)], [0, -1, 0], null, edge);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.computeBoundingSphere();
    this.home = P.slice();
    this.mat = new THREE.MeshStandardMaterial({ map: tex, color: 0xc8c8c8, vertexColors: true, roughness: 0.72, metalness: 0 });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.receiveShadow = true; this.mesh.name = 'library books';
    this.scene.add(this.mesh);
    // brass bookends where the books run out
    const brass = new THREE.MeshStandardMaterial({ color: 0xd9a45b, metalness: 1, roughness: 0.3 }), be = new THREE.Group();
    for (const [si, at] of this.ends) {
      const s = shelves[si], dir = Math.sign(s.zb - s.za), z = s.za + dir * (at + 0.004);
      const up = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.003), brass); up.position.set(s.x + s.facing * (s.depth - 0.07), s.y + 0.075, z);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.003, 0.09), brass); foot.position.set(up.position.x, s.y + 0.0015, z - dir * 0.045);
      be.add(up, foot);
    }
    this.group.add(merged(be, brass));
    // the gap a book leaves: something to look at to put it back (an unseen box, a child of the books so it counts as them)
    this.gap = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false }));
    this.gap.scale.setScalar(1e-4); this.mesh.add(this.gap);
    this.acts = [{ obj: this.mesh, reach: 1.9, pick: (h) => { this.hover = h && h.faceIndex !== undefined ? Math.floor(h.faceIndex / 12) : -1; }, label: () => this.label(), use: () => (this.carrying !== null ? this.putBack() : this.take(this.hover)) }];
  }
  label() {
    const b = this.books[this.hover]; if (!b || this.reading) return null;
    if (this.carrying !== null) return `put <i>${esc(this.books[this.carrying].w.title)}</i> back`;
    const by = b.w.authors.length ? ` · ${esc(b.w.authors.join(' & '))}` : '';
    return `take down <i>${esc(b.w.title)}</i>${b.n > 1 ? ' ' + ROMAN[b.i + 1] : ''}${by}`;
  }
  // take a book down to carry (to a chair, say) and read with R; look at the shelves and E puts it back where it was
  take(k) {
    const b = this.books[k]; if (!b || this.carrying !== null) return;
    this.lift(k, true); this.carrying = k;
    this.gap.position.copy(b.pos); this.gap.scale.set(b.d, b.h, Math.max(b.t, 0.012));
    // the book in your hand: its own box, cut from the shelf's mesh
    const g = this.mesh.geometry, at = (name, n) => { const a = g.attributes[name].array; return a.slice(b.vo * n, (b.vo + 24) * n); };
    const P = this.home.slice(b.vo * 3, (b.vo + 24) * 3);
    for (let i = 0; i < 24; i++) { P[i * 3] -= b.pos.x; P[i * 3 + 1] -= b.pos.y; P[i * 3 + 2] -= b.pos.z; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(at('normal', 3), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(at('uv', 2), 2)); geo.setAttribute('color', new THREE.BufferAttribute(at('color', 3), 3));
    geo.setIndex(Array.from(g.index.array.slice(b.vo / 4 * 6, b.vo / 4 * 6 + 36), (v) => v - b.vo)); geo.computeBoundingSphere();
    if (this.carried) { this.carried.geometry.dispose(); this.carried.removeFromParent(); }
    this.carried = new THREE.Mesh(geo, this.mat); this.carried.layers.set(L_HAND); this.carried.userData.t = 0; this.scene.add(this.carried);
    this.sfx && this.sfx('pickup'); this.onChange && this.onChange();
  }
  putBack() {
    if (this.carrying === null || this.reading) return;
    this.lift(this.carrying, false); this.carrying = null; this.gap.scale.setScalar(1e-4);
    if (this.carried) { this.carried.geometry.dispose(); this.carried.removeFromParent(); this.carried = null; }
    this.sfx && this.sfx('pickup'); this.onChange && this.onChange();
  }
  carryHelp() { const b = this.books[this.carrying]; return b ? `<b>R</b> read <i>${esc(b.w.title)}</i>${b.n > 1 ? ' ' + ROMAN[b.i + 1] : ''} (sit down first, if you like) &nbsp; look at the shelves and <b>E</b> to put it back` : ''; }
  // take one off the shelf (it leaves a gap), or put it back
  lift(k, out) {
    const b = this.books[k], p = this.mesh.geometry.attributes.position;
    for (let i = 0; i < 24; i++) { const j = (b.vo + i) * 3; if (out) { p.array[j] = b.pos.x; p.array[j + 1] = b.pos.y; p.array[j + 2] = b.pos.z; } else { p.array[j] = this.home[j]; p.array[j + 1] = this.home[j + 1]; p.array[j + 2] = this.home[j + 2]; } }
    p.needsUpdate = true;
  }

  // ---------- reading ----------
  async text(file) {
    const [{ BrotliDecode }, r] = await Promise.all([import('../vendor/brotli-decode.js'), fetch(BASE + 'books/' + file)]);
    if (!r.ok) throw new Error(file + ' ' + r.status);
    const buf = new Uint8Array(await r.arrayBuffer());
    const out = BrotliDecode(new Int8Array(buf.buffer, buf.byteOffset, buf.length));
    return new TextDecoder().decode(new Uint8Array(out.buffer, out.byteOffset, out.length));
  }
  async open(k) {
    const b = this.books[k]; if (!b || this.reading) return;
    this.reading = { b, k, L: null, spread: 0, t: 0, turn: null, zoom: 1, loading: true };
    this.lift(k, true);
    this.onChange && this.onChange();
    try {
      let L = this.layouts.get(b.v.file);          // the last few books opened stay set in pages
      if (!L) {
        const txt = await this.text(b.v.file);
        if (!this.reading || this.reading.b !== b) return;
        await new Promise((r) => setTimeout(r, 0));
        const meta = { title: b.w.title, subtitle: b.w.subtitle, authors: b.w.authors, translators: b.w.translators && b.w.translators.length ? b.w.translators : null, year: b.w.year, volume: b.n > 1 ? `Volume ${ROMAN[b.i + 1]}` : '' };
        L = layout(txt, meta);
        this.layouts.set(b.v.file, L); if (this.layouts.size > 4) this.layouts.delete(this.layouts.keys().next().value);
      }
      const R = this.reading; R.L = L; R.loading = false;
      const pos = this.saved.pos[b.v.file];
      R.spread = pos ? Math.floor((pageOf(L, pos) + 1) / 2) : 0;
      this.makeOpenBook(b);
      this.drawSpread();
      this.onChange && this.onChange();
    } catch (err) {
      console.error(err);
      this.close(); this.toast && this.toast('The book won\'t open.', err.message);
    }
  }
  // shut the book: you are still holding it
  close() {
    const R = this.reading; if (!R) return;
    if (R.L) this.remember();
    if (this.held) { this.held.removeFromParent(); this.held = null; }
    this.reading = null; this.onChange && this.onChange();
  }
  remember() {
    const R = this.reading, L = R.L, i = Math.max(0, 2 * R.spread - 1), p = L.pages[i] && L.pages[i].start ? L.pages[i] : L.pages[2 * R.spread];
    if (p && p.start) this.saved.pos[R.b.v.file] = p.start;
    this.saved.last = R.b.v.file;
    try { localStorage.setItem(SAVE, JSON.stringify(this.saved)); } catch (e) { /* full, or private */ }
  }
  spreads() { return Math.floor(this.reading.L.pages.length / 2) + 1; }
  // the open book in your hands: boards, a block of pages either side, two pages, and a leaf that turns
  makeOpenBook(b) {
    const ph = b.h - 0.006, pw = ph * PW / PH, R = this.reading;
    const mk = () => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; };
    if (!this.cv) this.cv = { L: mk(), R: mk(), F: mk(), B: mk() };
    this.cv.B.t.repeat.x = -1; this.cv.B.t.offset.x = 1;
    const pageMat = (cv) => new THREE.MeshStandardMaterial({ map: cv.t, color: 0xb4b0a8, emissive: 0xffffff, emissiveMap: cv.t, emissiveIntensity: 0.08, roughness: 0.92 });
    const g = new THREE.Group();
    const cover = new THREE.MeshStandardMaterial({ color: new THREE.Color(b.col), roughness: 0.7 });
    const block = new THREE.MeshStandardMaterial({ color: 0xe4d8bc, roughness: 0.95 });
    const T = Math.max(0.004, (b.t - 0.006) * 0.4);   // the paper between the boards (held open, the two sides sit nearer level)
    R.dim = { pw, ph, T };
    const board = new THREE.Mesh(new THREE.BoxGeometry(2 * pw + 0.014 + 0.01, ph + 0.008, 0.003), cover); board.position.z = -0.0125; g.add(board);    // under the deepest point of the gutter
    const sL = new THREE.Mesh(new THREE.BoxGeometry(pw * 0.5, ph, 1), block), sR = sL.clone();
    g.add(sL, sR); R.stacks = [sL, sR];
    const page = (side, cv) => {
      const geo = new THREE.PlaneGeometry(pw, ph, 32, 1), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const s = side > 0 ? p.getX(i) / pw + 0.5 : 0.5 - p.getX(i) / pw; p.setXYZ(i, side * s * pw, p.getY(i), curve(s)); }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, pageMat(cv)); g.add(m); return m;
    };
    R.pages = [page(-1, this.cv.L), page(1, this.cv.R)];
    const leafGeo = new THREE.PlaneGeometry(pw, ph, 32, 1);
    R.leaf = [new THREE.Mesh(leafGeo, pageMat(this.cv.F)), new THREE.Mesh(leafGeo, pageMat(this.cv.B))];
    R.leaf[1].material.side = THREE.BackSide;
    for (const m of R.leaf) { m.visible = false; g.add(m); }
    g.traverse((o) => o.layers.set(L_HAND));
    if (this.held) this.held.removeFromParent();
    this.held = g; this.scene.add(g); R.t = 0;
    this.layoutStacks();
  }
  layoutStacks() {
    const R = this.reading, { pw, T } = R.dim, n = R.L.pages.length, k = clamp((2 * R.spread) / Math.max(1, n), 0, 1);
    const tl = Math.max(0.0008, T * k), tr = Math.max(0.0008, T * (1 - k));
    const [sL, sR] = R.stacks;
    // each block of pages runs from the board up to just under its open page
    const blk = (m, x, t) => { const top = t - 0.004, bot = -0.011; m.scale.z = top - bot; m.position.set(x, 0, (top + bot) / 2); };
    blk(sL, -pw * 0.75, tl); blk(sR, pw * 0.75, tr);
    R.pages[0].position.z = tl; R.pages[1].position.z = tr; R.lift = [tl, tr];
  }
  draw(cv, i, side) { drawPage(cv.g, this.reading.L, i, side, this.reading.b.col); cv.t.needsUpdate = true; }
  drawSpread() { const s = this.reading.spread; this.draw(this.cv.L, 2 * s - 1, -1); this.draw(this.cv.R, 2 * s, 1); this.layoutStacks(); }
  turn(dir) {
    const R = this.reading; if (!R || !R.L) return;
    if (R.turn) this.finishTurn();
    const to = R.spread + dir, S = this.spreads();
    if (to < 0) return;
    if (to >= S) { this.nextVolume(); return; }
    const s = R.spread;
    if (dir > 0) { this.draw(this.cv.F, 2 * s, 1); this.draw(this.cv.B, 2 * s + 1, -1); this.draw(this.cv.R, 2 * s + 2, 1); }
    else { this.draw(this.cv.F, 2 * s - 2, 1); this.draw(this.cv.B, 2 * s - 1, -1); this.draw(this.cv.L, 2 * s - 3, -1); }
    R.turn = { dir, t: 0, to };
    for (const m of R.leaf) m.visible = true;
    this.bendLeaf(dir > 0 ? 0 : 1);
    this.sfx && this.sfx('page');
  }
  finishTurn() {
    const R = this.reading, T = R.turn; R.turn = null; R.spread = T.to;
    for (const m of R.leaf) m.visible = false;
    if (T.dir > 0) this.draw(this.cv.L, 2 * R.spread - 1, -1); else this.draw(this.cv.R, 2 * R.spread, 1);
    this.layoutStacks(); this.remember(); this.onChange && this.onChange();
  }
  // the turning leaf, a: 0 lying on the right .. 1 lying on the left; its free edge lags behind the spine
  bendLeaf(a) {
    const R = this.reading, { pw, ph } = R.dim, geo = R.leaf[0].geometry, p = geo.attributes.position, seg = 32;
    const A = a * Math.PI, lag = 0.55 * Math.sin(A), z0 = R.lift[1] + (R.lift[0] - R.lift[1]) * a;
    let x = 0, z = z0; const xs = [0], zs = [z0];
    for (let i = 1; i <= seg; i++) { const s = (i - 0.5) / seg, phi = clamp(A - lag * (s - 0.15) * 1.6, 0, Math.PI); x += Math.cos(phi) * pw / seg; z += Math.sin(phi) * pw / seg; xs.push(x); zs.push(z + (a === 0 || a === 1 ? curve(i / seg) : 0)); }
    for (let i = 0; i < p.count; i++) { const col = i % (seg + 1); p.setXYZ(i, xs[col], p.getY(i) > 0 ? ph / 2 : -ph / 2, zs[col] + 0.0008); }
    p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  }
  nextVolume() {
    const R = this.reading, b = R.b;
    const next = this.books.findIndex((x) => x.w === b.w && x.i === b.i + 1);
    if (next < 0) { this.toast && this.toast(`the end of <i>${esc(b.w.title)}</i>`, 'E closes it'); return; }
    // the next volume: put this one back, take that one down, open it
    this.saved.pos[b.v.file] = null; this.close(); this.putBack(); this.take(next); this.open(next);
  }
  key(code) {
    const R = this.reading;
    if (!R) { if (code === 'KeyR' && this.carrying !== null) { this.open(this.carrying); return true; } return false; }
    if (code === 'KeyE' || code === 'KeyQ' || code === 'KeyR' || code === 'Escape') { this.close(); return true; }
    if (!R.L) return true;
    if (['ArrowRight', 'KeyD', 'Space', 'PageDown', 'Enter'].includes(code)) this.turn(1);
    else if (['ArrowLeft', 'KeyA', 'PageUp', 'Backspace'].includes(code)) this.turn(-1);
    else if (['ArrowUp', 'KeyW'].includes(code)) R.zoom = clamp(R.zoom - 0.1, 0.7, 1.5);
    else if (['ArrowDown', 'KeyS'].includes(code)) R.zoom = clamp(R.zoom + 0.1, 0.7, 1.5);
    else if (code === 'Home') { R.spread = 0; this.drawSpread(); this.remember(); this.onChange && this.onChange(); }
    else if (code === 'KeyC') { R.spread = R.L.toc.length >= 2 ? 1 : 0; this.drawSpread(); this.onChange && this.onChange(); }
    return true;
  }
  // where you are in it: shown over the keys (the middle of the view is the page)
  status() { return ''; }
  where() {
    const R = this.reading; if (!R) return '';
    if (!R.L) return `opening <i>${esc(R.b.w.title)}</i>…`;
    const L = R.L, l = L.pages[2 * R.spread - 1], r = L.pages[2 * R.spread], last = L.pages[L.pages.length - 1].folio;
    const f = (r && r.folio) || (l && l.folio);
    return `<i>${esc(R.b.w.title)}</i>${R.b.n > 1 ? ' ' + ROMAN[R.b.i + 1] : ''} &nbsp;·&nbsp; ${f ? `page ${f} of ${last}` : 'the front of the book'}`;
  }
  help() { return (this.reading ? this.where() + '<br>' : '') + '<b>→</b> <b>D</b> <b>click</b> or <b>wheel</b> turn the page &nbsp; <b>←</b> <b>A</b> or <b>right-click</b> back &nbsp; <b>W</b> <b>S</b> closer / further &nbsp; <b>C</b> contents &nbsp; <b>E</b> or <b>R</b> close it'; }

  // each frame: the shelves show while the car is in sight; the open book is held in front of you
  update(dt, near, handsBusy = false) {
    if (this.mesh) { this.mesh.visible = near || !!this.reading; this.group.visible = near; }
    const R = this.reading, cb = this.carried;
    if (cb) {                                     // carried: low on the left, its spine towards you, the cover turned a little
      cb.visible = !R && !handsBusy;
      cb.userData.t = cb.visible ? Math.min(1, cb.userData.t + dt * 3) : 0;
      const k = ease(cb.userData.t), cam = this.cam;
      cb.position.set(-0.17, -0.165 - (1 - k) * 0.14, -0.38).applyMatrix4(cam.matrixWorld);
      cb.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, Math.PI + 1.05, 0.1)));
    }
    if (!R || !this.held) return;
    R.t = Math.min(1, R.t + dt * 2.6);
    if (R.turn) { R.turn.t += dt / 0.42; const a = ease(Math.min(1, R.turn.t)); this.bendLeaf(R.turn.dir > 0 ? a : 1 - a); if (R.turn.t >= 1) this.finishTurn(); }
    const { ph, pw } = R.dim, cam = this.cam, asp = cam.aspect, tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dist = Math.max(ph * 0.63 / tanH, (2 * pw + 0.03) * 0.54 / (tanH * asp)) * R.zoom;
    const k = ease(R.t), g = this.held;
    g.position.set(0, -0.012 - (1 - k) * 0.16, -dist).applyMatrix4(cam.matrixWorld);
    g.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.14 - (1 - k) * 0.6, 0, 0)));
  }
}
// how a page lies: down into the gutter at the spine (s = 0), easing flat towards its edge
function curve(s) { const k = clamp(s / 0.42, 0, 1); return -0.009 * (1 - k * k * (3 - 2 * k)) - 0.0025 * s * s; }
// many small meshes of one material as a single one (one draw call)
function merged(group, mat) {
  group.updateMatrixWorld(true);
  const P = [], N = [], I = []; let base = 0; const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const m of group.children) {
    const g = m.geometry, pa = g.attributes.position, na = g.attributes.normal; nm.getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); }
    for (let i = 0; i < g.index.count; i++) I.push(base + g.index.getX(i));
    base += pa.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setIndex(I);
  const out = new THREE.Mesh(geo, mat); out.receiveShadow = true; return out;
}
