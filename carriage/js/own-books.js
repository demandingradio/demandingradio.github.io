// Carriage: the books you make. Sheets from the typewriter (typewriter.js) are bound at the press beside it: a cover lies
// there, you letter it, choose its cloth, and it's pressed. What comes out is a thing you hold: read it (library.js opens
// it like any other), put it down on anything flat, stand it up, stack it, take it apart again.
// Kept in localStorage 'carriage_books' (don't rename it): the loose sheets, every book, and where each one lies.
import * as THREE from '../vendor/three.module.js';
import { Manuscript } from './manuscript.js';
import { endpaper, PW, PH } from './reader.js';
import { sheetPaper, typeSheet } from './typed-page.js';
import { L_ROOM, L_HAND, setLayer } from './layers.js';
import { esc } from './use-ui.js';
import { carAt, carFront } from './train-measure.js';
import { canvas, clamp, soft } from './util.js';

const SAVE = 'carriage_books', H = 0.236, W = H * PW / PH, GILT = '#dcb860', DARK = '#2a1d12';
// the cloths: a colour, what it's called, and the lettering that shows on it
const CLOTHS = [['#651c18', 'oxblood'], ['#1c2a4c', 'navy'], ['#1f3f2b', 'forest green'], ['#1b1917', 'black'], ['#4a1f3c', 'plum'], ['#164247', 'teal'],
  ['#6b4424', 'saddle brown'],
  ['#3e4c60', 'slate'], ['#a87a24', 'mustard', DARK], ['#cbbd98', 'natural linen', DARK]];
const thick = (n) => 0.008 + n * 0.0002;
const CW = 508, CH = 768, SPINE = 512, TW = 780;

// ---------- the cover, painted: the front on the left of the picture, the spine on the right ----------
function wrapText(g, s, max) {
  const out = [];
  let l = '';
  for (const w of s.split(' ')) { const t = l ? l + ' ' + w : w; if (l && g.measureText(t).width > max) { out.push(l); l = w; } else l = t; }
  if (l) out.push(l);
  return out;
}
// (the bare cloth is kept: it's thousands of threads, and the caret blinks twice a second while you letter a cover)
const cloth = { col: null, cv: null, g: null };
function bareCloth(col) {
  if (cloth.col === col) return cloth.cv;
  if (!cloth.cv) [cloth.cv, cloth.g] = canvas(TW, CH);
  const g = cloth.g;
  g.fillStyle = col; g.fillRect(0, 0, TW, CH); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 15000; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.045)';
    const a = r() < 0.5;
    g.fillRect(r() * TW, r() * CH, a ? 5 : 1, a ? 1 : 5);
  }
  cloth.col = col; return cloth.cv;
}
function paintCover(g, b, caret) {
  const [col, , ink = GILT] = CLOTHS[b.cloth] || CLOTHS[0], sw = Math.min(TW - SPINE, Math.round(thick(b.sheets.length) / H * CH)), F = 'Georgia, serif';
  g.drawImage(bareCloth(col), 0, 0);
  // where it hinges
  {
    const q = g.createLinearGradient(0, 0, 46, 0);
    q.addColorStop(0, 'rgba(0,0,0,.3)');
    q.addColorStop(0.55, 'rgba(0,0,0,.05)');
    q.addColorStop(0.75, 'rgba(0,0,0,.26)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 46, CH);
  }
  g.strokeStyle = g.fillStyle = ink; g.lineWidth = 3; g.strokeRect(62, 34, CW - 96, CH - 68); g.lineWidth = 1; g.strokeRect(70, 42, CW - 112, CH - 84);
  const cx = (62 + CW - 34) / 2, maxW = CW - 150; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 52, L;
  do {
    g.font = `${size}px ${F}`;
    L = wrapText(g, b.title, maxW);
    size -= 2;
  } while (size > 20 && (L.length * size * 1.25 > 330 || L.some((l) => g.measureText(l).width > maxW)));
  const lh = (size + 2) * 1.25, y0 = 250 - (L.length - 1) * lh / 2; L.forEach((l, i) => g.fillText(l, cx, y0 + i * lh, maxW));
  const bar = (x, y, h) => g.fillRect(x + 4, y - h / 2, 3, h);
  if (caret === 'title') bar(L.length ? cx + Math.min(maxW, g.measureText(L[L.length - 1]).width) / 2 : cx, y0 + Math.max(0, L.length - 1) * lh, size);
  g.fillRect(cx - 40, 470, 80, 2); let as = 28; g.font = `${as}px ${F}`; while (as > 13 && g.measureText(b.author).width > maxW) g.font = `${--as}px ${F}`;
  g.fillText(b.author, cx, CH - 130, maxW); if (caret === 'author') bar(cx + Math.min(maxW, g.measureText(b.author).width) / 2, CH - 130, 32);
  // the spine: the title down it, and whose it is
  g.save();
  g.beginPath();
  g.rect(SPINE, 0, sw, CH);
  g.clip();
  {
    const q = g.createLinearGradient(SPINE, 0, SPINE + sw, 0);
    q.addColorStop(0, 'rgba(0,0,0,.4)');
    q.addColorStop(0.35, 'rgba(255,255,255,.06)');
    q.addColorStop(1, 'rgba(0,0,0,.42)');
    g.fillStyle = q;
    g.fillRect(SPINE, 0, sw, CH);
  }
  g.fillStyle = ink; for (const y of [36, 44, CH - 46, CH - 38]) g.fillRect(SPINE, y, sw, 2);
  g.translate(SPINE + sw / 2, 0); g.rotate(Math.PI / 2); let z = Math.min(36, sw * 0.58); const surname = b.author.trim().split(/\s+/).pop() || '';
  g.font = `${z * 0.8}px ${F}`; g.textAlign = 'right'; g.fillText(surname, CH - 62, 1, 190); const room = CH - 150 - Math.min(190, g.measureText(surname).width);
  g.font = `${z}px ${F}`;
  while (z > 9 && g.measureText(b.title).width > room) g.font = `${--z}px ${F}`;
  g.textAlign = 'left';
  g.fillText(b.title, 66, 1, room);
  g.restore();
}
// the book itself, lying shut on its back board: across x, thick in y, its head towards -z
const mPages = new THREE.MeshStandardMaterial({ color: 0xe0d7c0, roughness: 0.95 });
function makeModel(b) {
  const t = thick(b.sheets.length), hw = W / 2, hh = H / 2, ht = t / 2, bd = 0.0022, sw = Math.min(TW - SPINE, t / H * CH), P = [], N = [], U = [], I = [[], []];
  const quad = (pts, n, uv, g) => {
    const o = P.length / 3;
    pts.forEach((p, i) => { P.push(...p); N.push(...n); U.push(...(uv ? uv[i] : [100 / TW, 0.985])); });
    I[g].push(o, o + 1, o + 2, o, o + 2, o + 3);
  };
  const slab = (x0, x1, y0, y1, z0, z1, g, uv = {}) => {
    quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], uv.top, g);
    quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], null, g);
    quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], null, g);
    quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], null, g);
    quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], null, g);
    quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], uv.left, g);
  };
  slab(-hw, hw, ht - bd, ht, -hh, hh, 0, { top: [[0, 0], [CW / TW, 0], [CW / TW, 1], [0, 1]] }); slab(-hw, hw, -ht, -ht + bd, -hh, hh, 0);
  { const a = SPINE / TW, z = (SPINE + sw) / TW; slab(-hw - 0.0008, -hw + bd, -ht, ht, -hh, hh, 0, { left: [[a, 1], [a, 0], [z, 0], [z, 1]] }); }
  slab(-hw + bd, hw - 0.003, -ht + bd, ht - bd, -hh + 0.003, hh - 0.003, 1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  geo.setIndex([...I[0], ...I[1]]); geo.addGroup(0, I[0].length, 0); geo.addGroup(I[0].length, I[1].length, 1);
  const [cv, g] = canvas(TW, CH), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; paintCover(g, b);
  const m = new THREE.Mesh(geo, [new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, color: 0xdadada }), mPages]); m.castShadow = m.receiveShadow = true;
  m.userData.paint = (book, caret) => { paintCover(g, book, caret); tex.needsUpdate = true; };
  m.userData.free = () => { geo.dispose(); tex.dispose(); m.material[0].dispose(); m.removeFromParent(); };
  return m;
}
// your sheets as pages the reader can turn: a title page, then what you typed, sheet for sheet
function pagesOf(b) {
  const pages = [{ kind: 'own' }, { kind: 'own' }, ...b.sheets.map((s, i) => ({ kind: 'own', sheet: s, folio: i + 1, start: [i, 0], seed: i * 31 + 7 }))];
  pages[0].folio = pages[1].folio = 0;
  return { pages, toc: [], front: 2, meta: { title: b.title }, own(g, i, side, col) {
    const p = pages[i]; if (!p) return endpaper(g, col, false); g.drawImage(sheetPaper(), 0, 0);
    const ox = side < 0 ? -12 : 0;
    if (p.sheet) {
      typeSheet(g, p.sheet, p.seed, ox);
      g.fillStyle = '#4a4038';
      g.font = '19px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(String(p.folio), 486 + ox, PH - 62);
      g.textAlign = 'left';
    }
    else if (i === 0) {
      g.fillStyle = '#231a12';
      g.textAlign = 'center';
      g.font = '56px Georgia, serif';
      const L = wrapText(g, b.title, PW - 220);
      L.forEach((l, j) => g.fillText(l, PW / 2, 400 + j * 72, PW - 160));
      const y = 400 + L.length * 72;
      if (b.author) { g.fillRect(PW / 2 - 60, y, 120, 2); g.font = '34px Georgia, serif'; g.fillText(b.author, PW / 2, y + 92, PW - 200); }
      g.font = 'italic 21px Georgia, serif';
      g.fillText('typed and bound on the train', PW / 2, PH - 180);
      g.textAlign = 'left';
    }
    const x = side < 0 ? PW : 0, q = g.createLinearGradient(x, 0, x + side * 140, 0);
    q.addColorStop(0, 'rgba(70,45,20,.28)');
    q.addColorStop(1, 'rgba(70,45,20,0)');
    g.fillStyle = q;
    g.fillRect(side < 0 ? PW - 140 : 0, 0, 140, PH);
  } };
}

// A: { scene, train, room, cam, P, lib(), free() can your hands do things, handsFull(), say, help, fx() }
export function makeOwnBooks(A) {
  const T = A.train.cars.find((q) => q.k === 13).typing, group = new THREE.Group(); group.name = 'own books'; A.scene.add(group);
  let kept = { v: 1, draft: null, books: [], binned: 0, author: '', n: 0 };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE));
    if (s && Array.isArray(s.books)) kept = { ...kept, ...s, books: s.books.filter((b) => b && Array.isArray(b.sheets) && b.sheets.length) };
  } catch (e) { /* a spoiled save: start again */ }
  const ms = new Manuscript(kept.draft), models = new Map(), sliding = [];
  let about = null, seen = 1, saveAt = 0, told = false, carried = null, turn = 0, upright = false, spot = null, look = null, rise = 0, at = 0;

  function saveNow() {
    saveAt = 0; kept.draft = ms.keep();
    try { localStorage.setItem(SAVE, JSON.stringify(kept)); told = false; return true; }
    catch (e) {
      if (!told) { told = true; A.say('There\u2019s no room left to keep this.', 'Your browser is full: what you type now will be lost when you leave.'); }
      return false;
    }
  }
  const changed = () => { saveAt = 0.8; }; addEventListener('pagehide', () => { if (saveAt > 0) saveNow(); });

  // ---------- where each one is ----------
  const Yaxis = new THREE.Vector3(0, 1, 0), stand = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  const pose = (yaw, up, q = new THREE.Quaternion()) => { q.setFromAxisAngle(Yaxis, yaw + (up ? Math.PI / 2 : 0)); if (up) q.multiply(stand); return q; };
  const tall = (b, up) => (up ? H : thick(b.sheets.length)), topOf = (b) => b.at.y + tall(b, b.at.up);
  const placeAt = (b, v = new THREE.Vector3()) => v.set(b.at.x, b.at.y + tall(b, b.at.up) / 2, carFront(b.at.k) - b.at.u);
  function model(b) { let m = models.get(b.id); if (!m) { m = makeModel(b); m.userData.own = b.id; models.set(b.id, m); } return m; }
  const byId = (id) => kept.books.find((b) => b.id === id);
  function show(b) { const m = model(b); placeAt(b, m.position); pose(b.at.ry, b.at.up, m.quaternion); setLayer(m, L_ROOM); m.castShadow = true; group.add(m); }
  for (const b of kept.books) if (b.at) show(b);
  else if (carried) { b.at = { k: 13, x: T.cover.x, y: T.desk, u: carFront(13) - T.cover.z, ry: Math.PI / 2, up: false }; show(b); } else { carried = b; hold(b); }
  function hold(b) { const m = model(b); setLayer(m, L_HAND); m.castShadow = false; A.scene.add(m); m.visible = false; rise = 0; about = null; at = 0; seen = 1; }
  // what was resting on it comes down
  function settle(gone) {
    const low = tall(gone, gone.at.up), pile = [gone];
    for (const g of pile) for (const b of kept.books) if (b.at && !pile.includes(b) && b.at.k === g.at.k && Math.abs(b.at.y - topOf(g)) < 0.004
      && Math.hypot(b.at.x - g.at.x, b.at.u - g.at.u) < 0.13) pile.push(b);
    for (const b of pile.slice(1)) { b.at.y -= low; show(b); }
  }
  function take(b) {
    if (carried || !b || !b.at) return;
    settle(b);
    b.at = null;
    carried = b;
    turn = 0;
    upright = false;
    hold(b);
    A.fx().play('paper');
    saveNow();
    A.help();
  }
  function put() {
    if (!carried || !spot) return false;
    const b = carried, m = model(b), k = carAt(spot.z);
    b.at = { k, x: spot.x, y: spot.y, u: carFront(k) - spot.z, ry: spot.ry, up: upright };
    carried = null;
    const from = m.position.clone(), q0 = m.quaternion.clone();
    show(b);
    sliding.push({ m, from, q0, to: m.position.clone(), q1: m.quaternion.clone(), t: 0 });
    m.position.copy(from);
    m.quaternion.copy(q0);
    ghost.visible = false;
    spot = null;
    A.fx().play('book'); saveNow(); A.help(); return true;
  }

  // ---------- where it would go: the flat thing you're looking at ----------
  const ghost = new THREE.Group(), gm = new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: 0.16, depthWrite: false }),
    gl = new THREE.LineBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: 0.85 });
  {
    const g = new THREE.BoxGeometry(1, 1, 1);
    ghost.add(new THREE.Mesh(g, gm), new THREE.LineSegments(new THREE.EdgesGeometry(g), gl));
    ghost.visible = false;
    A.scene.add(ghost);
  }
  const ray = new THREE.Raycaster(), nm = new THREE.Matrix3(), nv = new THREE.Vector3(), one = new THREE.Ray(), hv = new THREE.Vector3(),
    a = new THREE.Vector3(), b_ = new THREE.Vector3(), c_ = new THREE.Vector3(), sph = new THREE.Sphere();
  let tris = [], dishes = null; const things = [], glass = [];        // (you look through glass, but a book won't go through it)
  // (looking through a whole car costs a few thousandths of a second: only when you've moved your eyes, or twice a second)
  const eyes = new THREE.Matrix4();
  const still = () => {
    const m = A.cam.matrixWorld.elements, e = eyes.elements;
    for (let i = 0; i < 16; i++) if (Math.abs(m[i] - e[i]) > 0.0015) return false;
    return true;
  };
  function gather() {
    things.length = glass.length = 0;
    const k = carAt(A.P.z), add = (o) => {
      if (!o.visible) return;
      if (o.isMesh && o.material && !o.isInstancedMesh) {
        const q = Array.isArray(o.material) ? o.material[0] : o.material;
        if (q.visible !== false) (q.transparent && q.opacity < 0.95 ? glass : things).push(o);
      }
      for (const c of o.children) add(c);
    };
    for (const car of A.train.cars) if ((car.k === k || Math.abs(A.P.z - (car.k < k ? carFront(k) : carFront(car.k))) < 2.2) && Math.abs(car.k - k) <= 1
      && car.g.visible) add(car.g);
    if (k === 16) add(A.room.group);
    add(group);
    const l = A.lib(); if (l && l.mesh && k === 13) things.push(l.mesh); dishes = dishes || A.scene.getObjectByName('dishes'); if (dishes) add(dishes);
  }
  // the surfaces within arm's length of the spot, so the book can feel for edges and walls cheaply
  function local(p) {
    if (about && about.distanceTo(p) < 0.08) return; about = p.clone(); tris = []; const R = 0.42;
    for (const m of [...things, ...glass]) {
      const g = m.geometry;
      if (!g.attributes.position) continue;
      if (!g.boundingSphere) g.computeBoundingSphere();
      sph.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);
      if (sph.distanceToPoint(p) > R) continue;
      const q = g.attributes.position, ix = g.index, n = ix ? ix.count : q.count, M4 = m.matrixWorld;
      for (let i = 0; i < n; i += 3) {
        a.fromBufferAttribute(q, ix ? ix.getX(i) : i).applyMatrix4(M4);
        b_.fromBufferAttribute(q, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(M4);
        c_.fromBufferAttribute(q, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(M4);
        if (Math.max(a.x, b_.x, c_.x) < p.x - R || Math.min(a.x, b_.x, c_.x) > p.x + R || Math.max(a.z, b_.z, c_.z) < p.z - R || Math.min(a.z, b_.z, c_.z) > p.z + R
          || Math.max(a.y, b_.y, c_.y) < p.y - 0.05
          || Math.min(a.y, b_.y, c_.y) > p.y + 0.45) continue;
        tris.push([a.clone(), b_.clone(), c_.clone()]);
      }
    }
  }
  function feel(x, y, z, dx, dy, dz, far) {
    one.origin.set(x, y, z);
    one.direction.set(dx, dy, dz);
    let d = far;
    for (const t of tris) { const h = one.intersectTriangle(t[0], t[1], t[2], false, hv); if (h) d = Math.min(d, h.distanceTo(one.origin)); }
    return d;
  }
  function find() {
    gather();
    ray.setFromCamera({ x: 0, y: 0 }, A.cam);
    ray.far = 2.1;
    ray.layers.set(L_ROOM);
    const h = ray.intersectObjects(things, false).find((q) => q.face);
    if (!h) return null;
    nv.copy(h.face.normal).applyMatrix3(nm.getNormalMatrix(h.object.matrixWorld)).normalize(); const p = h.point;
    // (a book of yours, lying down: squarely on top of it, wherever on it you look)
    {
      const q = byId(h.object.userData.own), flat = q && q.at && !q.at.up;
      if (nv.y < 0.93 && !flat) return null;
      if (flat && (nv.y < 0.93 || !upright)) { placeAt(q, p); p.y = topOf(q); }
    }
    const b = carried, t = thick(b.sheets.length), ry = A.P.yaw + turn, up = upright; local(p);
    // its footprint: half across and half deep, turned as it's turned
    const hx = up ? t / 2 : W / 2, hz = up ? W / 2 : H / 2, high = tall(b, up), cs = Math.cos(ry), sn = Math.sin(ry), out = (u, v) => [u * cs + v * sn, -u * sn + v * cs];
    let x = p.x, z = p.z;
    const y = p.y;
    for (let n = 0; n < 12; n++) {
      let mx = 0, mz = 0;
      for (const [u, v, r] of [[1, 0, hx], [-1, 0, hx], [0, 1, hz], [0, -1, hz]]) {
        const [dx, dz] = out(u, v), d = feel(x, y + Math.min(0.012, high * 0.6), z, dx, 0, dz, r + 0.003);
        if (d < r + 0.003) { mx -= dx * (r + 0.004 - d); mz -= dz * (r + 0.004 - d); }
      }
      // (its four corners, but never along the diagonal: on a book the same size, a line falls in the crack between two triangles)
      let held = 0;
      for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const [dx, dz] = out(u * hx * 0.93, v * hz * 0.9);
        if (feel(x + dx, y + 0.01, z + dz, 0, -1, 0, 0.03) < 0.022) held++; else { const q = 0.2 - n * 0.014; mx -= dx * q; mz -= dz * q; }
      }
      if (Math.hypot(mx, mz) < 0.0008) break; x += mx; z += mz; if (held === 0) return null; if (n === 11 && held < 3) return null;
    }
    if (Math.hypot(x - p.x, z - p.z) > 0.24 || feel(x, y + 0.004, z, 0, 1, 0, high + 0.002) < high) return null;
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [dx, dz] = out(u, v), r = u ? hx : hz;
      if (feel(x, y + high * 0.75, z, dx, 0, dz, r) < r - 0.006) return null;
    }
    return { x, y: y + 0.0004, z, ry };
  }

  // ---------- the press: letter the cover, choose the cloth, wind it down ----------
  let bind = null, k = 0, last = null;
  const count = () => ms.written().filter((s) => s.some((l) => l.trim())).length;
  function openPress() {
    if (bind) return;
    if (carried) return apart();
    const sheets = ms.written(); if (!sheets.length) return A.say('A press, for binding books.', 'Type something first: whatever is on your sheets is what it binds.');
    const b = { id: 0, title: '', author: kept.author || '', cloth: kept.n % CLOTHS.length, sheets, at: null }, m = makeModel(b),
      pages = new THREE.Mesh(new THREE.BoxGeometry(W - 0.006, thick(sheets.length) - 0.004, H - 0.006), mPages);
    m.position.copy(T.cover);
    m.position.y += thick(sheets.length) / 2;
    m.quaternion.copy(pose(Math.PI / 2, false));
    pages.position.copy(T.inPress);
    pages.position.y += thick(sheets.length) / 2;
    pages.rotation.y = Math.PI / 2;
    pages.castShadow = true;
    A.scene.add(m, pages);
    bind = { b, m, pages, field: 'title', t: -1, blink: 0, lit: null }; A.fx().play('paper'); A.help();
  }
  function apart() {
    if (count()) return A.say('There are loose sheets on the desk already.', 'Bind those first, or throw them away, and then this one can come apart.');
    const b = carried;
    carried = null;
    ms.sheets = b.sheets.map((s) => [...s]);
    ms.go(ms.sheets.length - 1);
    kept.books = kept.books.filter((q) => q !== b);
    model(b).userData.free();
    models.delete(b.id);
    spot = null;
    ghost.visible = false;
    A.fx().play('paper'); saveNow(); A.say(`<i>${esc(b.title)}</i> comes apart.`, 'Its sheets are by the typewriter, to be put right and bound again.'); A.help();
  }
  function leavePress() {
    if (!bind || bind.t >= 0) return;
    last = bind;
    bind.m.userData.free();
    bind.pages.removeFromParent();
    bind.pages.geometry.dispose();
    bind = null;
    A.help();
  }
  function pressKey(e) {
    const c = e.code, B = bind.b, f = bind.field; e.preventDefault(); if (bind.t >= 0) return true;
    if (c === 'F8') { if (!e.repeat) leavePress(); }
    else if (c === 'ArrowLeft' || c === 'ArrowRight') {
      B.cloth = (B.cloth + (c === 'ArrowRight' ? 1 : CLOTHS.length - 1)) % CLOTHS.length;
      A.fx().play('cloth');
      A.help();
    }
    else if (c === 'ArrowUp') bind.field = 'title';
    else if (c === 'ArrowDown') bind.field = 'author'; else if (c === 'Tab') bind.field = f === 'title' ? 'author' : 'title';
    else if (c === 'Enter' || c === 'NumpadEnter') {
      if (e.repeat) return true; if (f === 'title') { if (!B.title.trim()) { A.say('It wants a title.'); return true; } bind.field = 'author'; }
      else {
        if (!B.title.trim()) { bind.field = 'title'; return true; }
        B.title = B.title.trim();
        B.author = B.author.trim();
        bind.t = 0;
        bind.m.userData.paint(B, null);
        A.help();
      }
    }
    else if (c === 'Backspace') B[f] = e.ctrlKey ? '' : [...B[f]].slice(0, -1).join('');
    else if (!e.ctrlKey && [...e.key].length === 1 && B[f].length < (f === 'title' ? 70 : 40)) { B[f] += e.key; A.fx().play('tick'); }
    bind.blink = 0; bind.lit = null; return true;
  }
  const PT = [0.6, 1.9, 2.5, 3.5, 4.2];                    // into the press, down, held, up, and into your hands
  function pressStep(dt) {
    const q = bind; q.blink += dt;
    if (q.t < 0) { const lit = q.blink % 1.06 < 0.6 ? q.field : null; if (lit !== q.lit) { q.lit = lit; q.m.userData.paint(q.b, lit); } return; }
    const t0 = q.t; q.t += dt; const t = q.t, th = thick(q.b.sheets.length), hit = (x) => t0 < x && t >= x, travel = 0.12 - 0.028 - th; if (t0 === 0) A.fx().play('book');
    if (hit(PT[0]) || hit(PT[2])) A.fx().play('screw'); if (hit(PT[1])) A.fx().play('squeeze');
    const into = soft(clamp(t / PT[0], 0, 1)), down = soft(clamp((t - PT[0]) / (PT[1] - PT[0]), 0, 1)) - soft(clamp((t - PT[2]) / (PT[3] - PT[2]), 0, 1));
    if (t > PT[0] * 0.8) q.pages.visible = false;
    T.press.down.position.y = -down * travel; T.press.wheel.rotation.y = down * 13;
    hv.set(T.inPress.x, T.inPress.y + th / 2, T.inPress.z);
    q.m.position.lerpVectors(T.cover, hv, into);
    q.m.position.y = T.cover.y + th / 2 + (hv.y - T.cover.y - th / 2) * into + Math.sin(into * Math.PI) * 0.03 * (1 - into);
    if (t > PT[3]) { const o = soft(clamp((t - PT[3]) / (PT[4] - PT[3]), 0, 1)); q.m.position.lerpVectors(hv, a.set(T.cover.x + 0.05, T.cover.y + 0.16, T.cover.z), o); }
    if (t < PT[4]) return;
    const b = q.b;
    b.id = ++kept.n;
    b.made = Date.now();
    kept.author = b.author;
    kept.books.push(b);
    q.m.userData.own = b.id;
    models.set(b.id, q.m);
    q.pages.removeFromParent();
    q.pages.geometry.dispose();
    ms.sheets = [[]];
    ms.go(0);
    carried = b;
    turn = 0;
    upright = false;
    last = q;
    bind = null;
    hold(b);
    T.press.down.position.y = 0;
    saveNow();
    A.say(`<i>${esc(b.title)}</i>`, 'Yours. Put it down wherever you like.');
    A.help();
  }
  const V = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), LK = new THREE.Matrix4(), aim = new THREE.Vector3();
  function place(cam) {
    if (k < 0.001) return; const e = soft(k), q = bind || last, w = q && q.t > 0 ? soft(clamp(q.t / 0.7, 0, 1)) : 0;
    V.set(T.cover.x + 0.2 + w * 0.17, T.cover.y + 0.43 - w * 0.03, T.cover.z + w * 0.1);
    aim.set(T.cover.x - 0.035 - w * 0.2, T.cover.y + 0.02 + w * 0.1, T.cover.z);
    LK.lookAt(V, aim, Yaxis);
    Q1.setFromRotationMatrix(LK);
    cam.position.lerp(V, e); Q0.copy(cam.quaternion); cam.quaternion.slerpQuaternions(Q0, Q1, e);
  }

  // ---------- keys ----------
  const reading = () => A.lib() && A.lib().reading;
  function key(e) {
    if (bind) return pressKey(e); if (!carried || e.repeat || reading() || !A.free()) return false; const c = e.code;
    if (c === 'KeyR') {
      const b = carried, l = A.lib();
      if (l) l.show({ col: CLOTHS[b.cloth][0], h: H, t: thick(b.sheets.length), w: { title: b.title }, v: { file: 'own:' + b.id }, n: 1, i: 0 }, pagesOf(b));
      return true;
    }
    if (c === 'KeyG') { if (!put()) A.say('It won\u2019t lie there.', 'Look at something flat, with room for it.'); return true; }
    if (c === 'KeyX') { upright = !upright; about = null; at = 0; seen = 1; A.help(); return true; }
    return false;
  }
  addEventListener('wheel', (e) => {
    if (carried && !bind && document.pointerLockElement && A.free() && Math.abs(e.deltaY) > 3) { turn += Math.sign(e.deltaY) * Math.PI / 12; at = 0; seen = 1; }
  }, { passive: true });
  function help() {
    if (bind) return bind.t >= 0 ? ''
      : `${esc(CLOTHS[bind.b.cloth][1])} cloth<br>type the ${bind.field === 'title' ? 'title'
        : 'name of whoever wrote it'} &nbsp; <b>\u2190</b> <b>\u2192</b> change the cloth &nbsp; <b>Enter</b> ${bind.field === 'title' ? 'then your name'
        : 'press it'} &nbsp; <b>\u2191</b> <b>\u2193</b> title or name &nbsp; <b>F8</b> leave it`;
    return null;
  }
  const carryHelp = () => (carried
    ? `<b>R</b> read <i>${esc(carried.title)}</i> &nbsp; <b>G</b> put it where you\u2019re looking &nbsp; <b>wheel</b> turn it &nbsp; <b>X</b> ${upright
      ? 'lay it flat' : 'stand it up'}`
    : '');

  // ---------- each frame ----------
  function step(dt) {
    if (saveAt > 0 && (saveAt -= dt) <= 0) saveNow();
    k = clamp(k + (bind ? dt / 0.6 : -dt / 0.5), 0, 1); if (bind) pressStep(dt);
    for (const b of kept.books) if (b.at) model(b).visible = A.train.visible(b.at.k);
    for (let i = sliding.length; i--;) {
      const s = sliding[i];
      s.t = Math.min(1, s.t + dt * 4.5);
      const e = soft(s.t);
      s.m.position.lerpVectors(s.from, s.to, e);
      s.m.quaternion.slerpQuaternions(s.q0, s.q1, e);
      if (s.t >= 1) sliding.splice(i, 1);
    }
    if (!carried) { if (ghost.visible) ghost.visible = false; return; }
    const m = model(carried), hide = reading() || A.handsFull() || k > 0.5; m.visible = !hide; rise = hide ? 0 : Math.min(1, rise + dt * 3);
    if (A.free() && !hide) {
      seen += dt;
      if ((at -= dt) <= 0 && (seen > 0.5 || !still())) { if (seen > 0.5) about = null; at = 0.12; seen = 0; eyes.copy(A.cam.matrixWorld); spot = find(); }
    }
    else spot = null;
    ghost.visible = !!spot;
    if (spot) {
      const h = tall(carried, upright), t = thick(carried.sheets.length);
      ghost.position.set(spot.x, spot.y + h / 2, spot.z);
      ghost.rotation.y = spot.ry;
      ghost.scale.set(upright ? t : W, h, upright ? W : H);
    }
  }
  // (after the camera's been put where it's going: the one you're holding goes with it)
  const held = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.02, 0.42, 0.06)), tq = new THREE.Quaternion();
  function carry() {
    if (!carried) return;
    const m = model(carried), e = soft(rise);
    m.position.set(-0.19, -0.17 - (1 - e) * 0.16, -0.42).applyMatrix4(A.cam.matrixWorld);
    m.quaternion.copy(A.cam.quaternion).multiply(tq.copy(held));
  }
  const act = { obj: group, reach: 2.1, occl: true, first: true, pick: (h) => {
    let o = h.object;
    while (o && !o.userData.own) o = o.parent;
    look = o ? byId(o.userData.own) : null;
  },
    label: () => (look && look.at && !carried && !bind && !(A.lib() && A.lib().carrying !== null) ? `pick up <i>${esc(look.title)}</i>` : null), use: () => take(look) };
  return { ms, kept, changed, saveNow, step, carry, place, key, help, carryHelp, act, openPress, leavePress, take, put, find, count, get carrying() {
    return carried;
  }, get spot() {
    return spot;
  }, get on() {
    return !!bind;
  }, get bind() {
    return bind;
  }, get k() {
    return k;
  },
    get upright() { return upright; }, group, ghost, prompt: () => (spot && !bind ? '<b>G</b> put it here' : '') };
}
