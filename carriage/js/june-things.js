// Carriage: June's things. What's laid in front of her where she sits (her kippers, a gin, the letter she's writing); the bag that goes everywhere
// with her; the book in her lap; and showing you something: she takes it out, it comes up beside her face so you can read it (the pages are
// shown-pages.js), and goes back when she's done. june.js makes it once: place(F) says what's out, letGo() and hold(dt) are either side of her
// body moving, place3d(dt) moves what she's showing. june-talk.js calls show(name, what she's saying) and ring(note).
import * as THREE from '../vendor/three.module.js';
import { letGo } from './cast-arms.js';
import { makeHands } from './cast-hold.js';
import { makeProp } from './cast-props.js';
import { makeShowing } from './showing.js';
import { carFront } from './train.js';

const U = (k, u) => carFront(k) - u, std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const NOTES = { A: 440, 'A flat': 830.6, E: 659.3, G: 784, sour: 431, scale: [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3], C: 523.3 };
const READS = { reading: 1, fire: 1 };                 // what she's doing when there's a book in her lap

export function makeJuneThings({ ctx, me, p, bed }) {
  const { scene, room, use, cam } = ctx, food = use.food, root = new THREE.Group(); root.name = 'june\u2019s things'; scene.add(root);
  const mesh = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = true; g.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
  const china = std(0xf0ece2, 0.25), steel = std(0xc8ccd0, 0.25, 0.9), linen = std(0xe9e4d8, 0.95), toast = std(0xb0793c, 0.9), butter = std(0xf0d880, 0.5), leather = std(0x4a2a18, 0.62), brass = std(0xb08a4a, 0.35, 0.85),
    page = std(0xefe6cf, 0.92), red = std(0xa02028, 0.95), fish = std(0x9a6a32, 0.5), pen = std(0x15151c, 0.3);

  // ---------- her bag ----------
  const bag = new THREE.Group(); {
    const s = new THREE.Shape(); s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.quadraticCurveTo(0.17, 0, 0.165, 0.03); s.lineTo(0.14, 0.2); s.quadraticCurveTo(0.135, 0.225, 0.11, 0.225); s.lineTo(-0.11, 0.225); s.quadraticCurveTo(-0.135, 0.225, -0.14, 0.2); s.lineTo(-0.165, 0.03); s.quadraticCurveTo(-0.17, 0, -0.15, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.016, bevelSegments: 3 }); g.translate(0, 0.012, -0.035); mesh(bag, g, leather);
    for (const z of [-0.03, 0.03]) mesh(bag, new THREE.TorusGeometry(0.07, 0.006, 8, 24, Math.PI), leather, 0, 0.225, z); mesh(bag, box(0.035, 0.022, 0.006), brass, 0, 0.17, 0.055);
    mesh(bag, box(0.12, 0.16, 0.012), page, 0.02, 0.17, -0.005).rotation.z = 0.06;                          // the envelope, sticking out a little
    for (const m of bag.children) m.castShadow = true; root.add(bag);
  }

  // ---------- what's laid where she sits ----------
  const dish = (type, col, g) => food.makeDish(['', '', type, col === undefined ? {} : { col, g }]).root;
  const put = (g, o, x, y, z, turn = 0) => { o.position.set(x, y, z); o.rotation.y = turn; g.add(o); return o; };
  function cutlery(g, x, z, y) { mesh(g, box(0.012, 0.003, 0.19), steel, x - 0.16, y, z); mesh(g, box(0.02, 0.003, 0.045), steel, x - 0.16, y, z + 0.09); mesh(g, box(0.014, 0.003, 0.2), steel, x + 0.16, y, z); }
  // at a table: her place is on this side (z -0.24), yours across from her. Everything a breakfast, a lunch or a dinner has
  const kipper = () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const b = mesh(g, new THREE.SphereGeometry(0.045, 18, 10), fish, 0, 0.018, s * 0.02); b.scale.set(1.9, 0.22, 0.42); } const t = mesh(g, cyl(0.02, 0.001, 0.035, 3), fish, 0.098, 0.018, 0); t.rotation.z = Math.PI / 2; t.scale.z = 0.3;
    const l = mesh(g, cyl(0.02, 0.02, 0.007, 16), std(0xf0d44a, 0.5), -0.02, 0.02, 0.066); l.rotation.x = 0.3; return g; };
  const LAID = {
    breakfast(g) {
      put(g, kipper(), 0, 0, -0.24, 0.3); put(g, dish('cup', 0x1e1006), 0.2, 0, -0.17); put(g, dish('cup', 0x1e1006), -0.2, 0, 0.19);
      const rack = new THREE.Group(); for (let i = 0; i < 4; i++) { mesh(rack, box(0.012, 0.085, 0.09), toast, i * 0.026, 0.055, 0).rotation.z = 0.08; } for (let i = 0; i < 5; i++) mesh(rack, new THREE.TorusGeometry(0.042, 0.0018, 6, 18, Math.PI), steel, i * 0.026 - 0.013, 0.02, 0).rotation.y = Math.PI / 2; mesh(rack, box(0.13, 0.004, 0.07), steel, 0.04, 0.004, 0); put(g, rack, -0.235, 0, -0.06, 0.2);
      mesh(g, cyl(0.045, 0.04, 0.008), china, 0.04, 0.004, 0.0); mesh(g, box(0.045, 0.018, 0.03), butter, 0.04, 0.017, 0.0); mesh(g, cyl(0.024, 0.022, 0.045), std(0xc8641a, 0.25), -0.06, 0.023, 0.03);
      const pot = new THREE.Group(); mesh(pot, cyl(0.036, 0.048, 0.15, 24), steel, 0, 0.075, 0); mesh(pot, new THREE.SphereGeometry(0.036, 18, 8, 0, 6.3, 0, 1.57), steel, 0, 0.15, 0); mesh(pot, new THREE.TorusGeometry(0.045, 0.005, 8, 18, Math.PI), pen, 0.042, 0.085, 0).rotation.z = -Math.PI / 2; const s = mesh(pot, cyl(0.007, 0.012, 0.08), steel, -0.058, 0.1, 0); s.rotation.z = 0.65; put(g, pot, 0.215, 0, 0.03, 0.5);
      mesh(g, box(0.055, 0.055, 0.07), toast, 0.0, 0.03, 0.24).scale.set(1.2, 0.25, 1.2);
    },
    lunch(g) {
      put(g, dish('soup', 0x46561f), 0, 0, -0.24); put(g, dish('soup', 0x46561f), 0, 0, 0.24);
      mesh(g, cyl(0.095, 0.08, 0.01, 28), china, -0.2, 0.005, 0); for (let i = 0; i < 4; i++) { const m = mesh(g, cyl(0.04, 0.04, 0.03, 3), linen, -0.235 + (i % 2) * 0.06, 0.026, -0.03 + (i > 1 ? 0.055 : 0)); m.rotation.y = i * 0.9; }
      mesh(g, new THREE.SphereGeometry(0.03, 14, 10), toast, 0.18, 0.02, -0.02).scale.y = 0.7; mesh(g, new THREE.SphereGeometry(0.03, 14, 10), toast, 0.225, 0.02, 0.02).scale.y = 0.7; mesh(g, cyl(0.012, 0.014, 0.05), steel, -0.06, 0.025, 0.04);
    },
    dinner(g) {
      put(g, dish('meat'), 0, 0, -0.24, 0.4); put(g, dish('meat'), 0, 0, 0.24, 3.5); put(g, dish('wine', 0x4a0812), 0.2, 0, -0.16); put(g, dish('wine', 0x4a0812), -0.2, 0, 0.16);
      mesh(g, cyl(0.065, 0.05, 0.04, 24), china, -0.2, 0.02, -0.02); for (let i = 0; i < 6; i++) mesh(g, new THREE.SphereGeometry(0.02, 12, 8), butter, -0.2 + Math.cos(i * 1.05) * 0.032, 0.046, -0.02 + Math.sin(i * 1.05) * 0.032);
      mesh(g, cyl(0.022, 0.026, 0.05), china, 0.2, 0.025, 0.05); mesh(g, cyl(0.012, 0.014, 0.05), steel, 0.12, 0.025, 0.03);
    },
    bar(g) { put(g, dish('highball', 0xeaf2ee, 'lime'), -0.1, 0, 0.06); put(g, dish('highball', 0xeaf2ee, 'lime'), 0.12, 0, -0.05); },
    nightcap(g) { put(g, dish('rocks', 0xa8661c), 0, 0, -0.09); put(g, dish('rocks', 0xa8661c), 0.03, 0, 0.1); },
    writing(g) {
      const sheetOf = (x, z, r, w = 0.15, d = 0.2) => { const m = mesh(g, box(w, 0.0015, d), page, x, 0.001, z); m.rotation.y = r; return m; }; sheetOf(-0.02, 0.02, 0.12); sheetOf(-0.05, -0.02, -0.2).position.y = 0; sheetOf(0.0, 0.28, 0.4, 0.12, 0.17);
      for (let i = 0; i < 7; i++) mesh(g, box(0.004, 0.0006, i === 6 ? 0.06 : 0.13), pen, -0.075 + i * 0.016, 0.0022, 0.02 + (i === 6 ? 0.03 : 0)).rotation.y = 0.12;
      const q = mesh(g, cyl(0.0045, 0.003, 0.14, 10), pen, 0.075, 0.007, 0.05); q.rotation.set(Math.PI / 2, 0, 0.5); const e = sheetOf(0.13, 0.22, -0.3, 0.1, 0.16); e.material = std(0xe6d8ba, 0.95); mesh(g, cyl(0.022, 0.026, 0.035), pen, 0.14, 0.018, -0.02);
    },
    tuning(g) {
      const strip = mesh(g, box(0.03, 0.004, 0.36), red, 0, 0.003, 0); strip.rotation.y = 0.3; const lever = new THREE.Group(); const h = mesh(lever, cyl(0.011, 0.014, 0.12, 14), std(0x5a2c16, 0.45)); h.rotation.x = Math.PI / 2; const r = mesh(lever, cyl(0.005, 0.005, 0.14, 10), steel, 0, 0, 0.13); r.rotation.x = Math.PI / 2; mesh(lever, cyl(0.009, 0.009, 0.035, 8), steel, 0, -0.008, 0.2); put(g, lever, 0.05, 0.014, -0.12, -0.5);
      for (let i = 0; i < 3; i++) mesh(g, box(0.014, 0.012, 0.07), std(0x25252a, 0.9), 0.02 + i * 0.026, 0.007, 0.13).rotation.y = 0.2 * i;
    },
    jigsaw(g) { const lid = mesh(g, box(0.36, 0.27, 0.035), [linen, linen, linen, linen, ctx.train.M.jigsawLid || page, linen], 0, 0.13, 0); lid.rotation.x = -0.18; },
    dressing(g) {
      for (const s of [-1, 1]) { const a = new THREE.Group(); mesh(a, new THREE.SphereGeometry(0.04, 14, 10), pen, 0, 0.03, 0.02).scale.set(0.85, 0.6, 1.9); mesh(a, cyl(0.008, 0.006, 0.05, 8), pen, 0, 0.02, -0.055); put(g, a, s * 0.055 + 0.3, 0, 0.05, 0.12 * s); }
      const c = mesh(g, box(0.34, 0.05, 0.26), std(0x3f5a50, 0.95), -0.12, 0.028, 0); c.rotation.y = 0.2; mesh(g, box(0.1, 0.03, 0.07), red, 0.12, 0.016, 0.2); mesh(g, cyl(0.007, 0.007, 0.06, 12), brass, 0.02, 0.06, 0.05).rotation.z = 1.4;
    },
  };
  // everything of one stuff joined into one piece, so a dinner is a handful of drawings and not fifty (anything see-through or painted on several sides stays as it is)
  function join(g) {
    const by = new Map(); g.updateMatrixWorld(true); const back = g.matrixWorld.clone().invert(), keyOf = (m) => [m.type, m.color.getHex(), m.roughness, m.metalness, m.side, m.emissive ? m.emissive.getHex() : 0].join();
    g.traverse((o) => { const m = o.material; if (!o.isMesh || Array.isArray(m) || m.transparent || m.map || m.normalMap || m.vertexColors || m.transmission || m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || !o.geometry.attributes.normal) return; const k = keyOf(m); (by.get(k) || by.set(k, []).get(k)).push(o); });
    for (const l of by.values()) { if (l.length < 2) continue; const P = [], N = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(), at = new THREE.Matrix4();
      for (const o of l) { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = q.attributes.position, n = q.attributes.normal; at.multiplyMatrices(back, o.matrixWorld); n3.getNormalMatrix(at); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(at); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); } }
      const one = new THREE.BufferGeometry(); one.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); one.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); mesh(g, one, l[0].material).castShadow = l.some((o) => o.castShadow); for (const o of l) o.removeFromParent(); }
  }
  const made = {}; let out = null;
  const laid = (kind) => { if (!made[kind]) { const g = made[kind] = new THREE.Group(); LAID[kind](g); join(g); g.visible = false; root.add(g); } return made[kind]; };
  // which, and where: [kind, x, y, z, turn]
  function layFor() {
    const doing = me.act && me.act[4], s = me.seat, T = room.TABLE;
    if (me.mode !== 'idle') return null;
    if (doing === 'breakfast' || doing === 'lunch' || doing === 'dinner') return s && [doing, 0.87, 0.767, s.src.near.z + Math.cos(s.yaw) * 0.58, s.yaw];
    if (doing === 'drink') return s && ['bar', 0.57, 0.505, U(10, 20.3), 0];
    if (doing === 'nightcap') return ['nightcap', T.x1 - 0.17, T.y + 0.002, T.z, 0];
    if (doing === 'writing') return s && ['writing', 0.86, 0.757, s.src.near.z, 0];
    if (doing === 'tuning') return ['tuning', -0.62, 0.985, me.z + 0.05, 0];
    if (doing === 'jigsaw') return ['jigsaw', -1.62, 0.742, U(12, 13.15), Math.PI / 2];
    if (doing === 'dressing') return ['dressing', bed.x - 0.7, 0.66, bed.z + 0.1, 0.4];
    return null;
  }

  // ---------- in her lap ----------
  const hands = makeHands({ me, p, big: false, height: 1 }), book = makeProp('book'); book.visible = false; scene.add(book); let lap = false;
  function place(F) {
    const l = F.seen && layFor(), kind = l ? l[0] : null; if (out && out !== kind) made[out].visible = false; out = kind;
    if (l) { const g = laid(kind); g.visible = true; g.position.set(l[1], l[2], l[3]); g.rotation.y = l[4]; }
    // the bag: by her feet where she's sitting, on her shoulder's side when she stands, by the bed at night
    const c = Math.cos(me.yaw), s = Math.sin(me.yaw); bag.visible = F.seen && me.mode === 'idle' || F.seen && me.pose === 'lie';
    if (me.pose === 'seat') { const w = me.seat.how === 'table' ? 0.3 : 0.47; bag.position.set(me.x - c * w + s * 0.22, 0, me.z + s * w + c * 0.22); bag.rotation.y = me.yaw + 0.25; }
    else if (me.pose === 'lie') { bag.position.set(1.05, 0, bed.z + 0.75); bag.rotation.y = 1.2; } else { bag.position.set(me.x - c * 0.42 - s * 0.1, 0, me.z + s * 0.42 - c * 0.1); bag.rotation.y = me.yaw + 0.3; }
    lap = !!(me.act && READS[me.act[4]] && me.pose === 'seat' && me.mode === 'idle'); book.visible = F.seen && lap && !(showing.up && showing.up.where > 0.05 && showing.up.T.fromLap);
  }
  const letGoOf = () => letGo(p);
  function hold(dt) { if (lap && book.visible) hands(dt, { kind: 'book', g: book }); }

  // ---------- showing you something (showing.js): out of her bag, or up from her lap ----------
  const bagTop = new THREE.Vector3();
  const showing = makeShowing({ scene, cam, play: use.play, from: (T) => { const lapped = T.fromLap = lap && !!(T.P && T.P.open); return () => (lapped ? book.position : bagTop.copy(bag.position).setY(bag.position.y + 0.2)); },
    own: { fork({ g }) {
      const s = std(0xd4d8dc, 0.18, 0.95), k = 1.25; for (const x of [-0.009, 0.009]) mesh(g, box(0.0055, 0.085, 0.006), s, x * k, 0.055, 0); const b = mesh(g, new THREE.TorusGeometry(0.009 * k, 0.0032, 8, 20, Math.PI), s, 0, 0.0125, 0); b.rotation.z = Math.PI; mesh(g, cyl(0.0035, 0.0035, 0.055, 12), s, 0, -0.026, 0); mesh(g, new THREE.SphereGeometry(0.0055, 12, 8), s, 0, -0.055, 0); arguments[0].dist = 0.34; arguments[0].w = 0.1;
    } } });
  const show = (what, lines) => { showing.show(what, lines); if (what === 'fork') setTimeout(() => ring('A'), 1100); };
  const place3d = showing.update;

  // a note, as a fork, a glass or a string gives it
  function ring(note) {
    const s = ctx.snd && ctx.snd(); if (!s) return; const a = s.a; [NOTES[note] || 440].flat().forEach((f, i) => { const t = a.currentTime + 0.05 + i * 0.24, m = note === 'scale' || note === 'sour';
      for (const [k, v] of m ? [[1, 0.09], [2, 0.03], [3, 0.012]] : [[1, 0.07], [6.27, 0.006]]) { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + (m ? 1.4 : 2.6)); o.connect(g).connect(s.master); o.start(t); o.stop(t + 2.8); } });
  }
  return { place, letGo: letGoOf, hold, place3d, show, ring, get showing() { const up = showing.up; return up ? { name: up.T.name, k: up.where } : null; }, get laid() { return out; }, bag, book, root };
}
