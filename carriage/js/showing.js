// Carriage: somebody showing you a thing: they take it out, it comes up beside their face where you can read it or look at it, and goes back when
// they've done. The pages are shown-pages.js (June's) and shown-cards.js (everyone's: a card, a letter, a photograph, a page of a sketchbook, with
// their own words on it); a coin, a key or a cork is one of the kit's things (kit-things.js), held closer. June has one of these and the cast share one.
import * as THREE from '../vendor/three.module.js';
import { PAGES } from './shown-pages.js';
import { CARDS } from './shown-cards.js';
import { THINGS, shapeOf, kitStuff, kitGlass } from './kit-things.js';
import { L_HAND, setLayer } from './layers.js';

const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const mesh = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = true; g.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
// what's written on it: the words given, or whatever they're saying 'in quotes'
const quoted = (lines) => [...lines.join(' ').matchAll(/(?:^|[\s:(])'(.+?[.?!,]?)'(?=[\s.,;)]|$)/g)].map((m) => m[1]).filter((t) => t.split(' ').length > 2);

// from(T): where it comes out of (a Vector3). own: June's own things by name, { fork(g, T) }. ring: what a tuning fork does
export function makeShowing({ scene, cam, play = () => {}, from, own = {} }) {
  const things = {}, q = new THREE.Quaternion(), q0 = new THREE.Quaternion(), to = new THREE.Vector3(), start = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), e = new THREE.Euler(); let up = null;
  function page(T, P) {
    const c = document.createElement('canvas'), k = 1536 / Math.max(P.w, P.h) * (P.open ? 1.25 : 0.62), g = T.g; c.width = Math.round(P.w * k); c.height = Math.round(P.h * k); T.P = P; T.c = c; T.w = P.w;
    T.t = new THREE.CanvasTexture(c); T.t.colorSpace = THREE.SRGBColorSpace; T.t.anisotropy = 8; const mat = new THREE.MeshStandardMaterial({ map: T.t, color: 0xb8b4ac, emissive: 0xffffff, emissiveMap: T.t, emissiveIntensity: 0.16, roughness: P.gloss || 0.92 });
    const geo = new THREE.PlaneGeometry(P.w, P.h, 48, 1); if (P.open) { const v = geo.attributes.position; for (let i = 0; i < v.count; i++) { const a = Math.abs(v.getX(i)) / (P.w / 2); v.setZ(i, 0.012 * Math.sin(Math.min(1, a * 1.7) * Math.PI / 2) - 0.006 * a); } geo.computeVertexNormals(); mesh(g, box(P.w + 0.01, P.h + 0.008, 0.006), std(P.cover, 0.7), 0, 0, -0.006); }
    mesh(g, geo, mat); T.dist = 0.36 + P.w * 0.72;
  }
  // one of the kit's things, turned to face you, as big as it is (a coin is held closer than a tin)
  function solid(T, name) {
    const s = shapeOf(name), t = THINGS[name], h = new THREE.Group(); if (s.attributes.position.count) mesh(h, s, kitStuff()); if (s.clear) mesh(h, s.clear, kitGlass());
    const b = new THREE.Box3().setFromObject(h), c = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3()), flat = d.y < Math.max(d.x, d.z) * 0.45; h.position.copy(c).negate(); const turn = new THREE.Group(); turn.add(h); turn.rotation.x = t.shownAt ?? (flat ? 1.05 : 0.3); T.g.add(turn);
    const big = Math.max(d.x, flat ? d.z : d.y); T.w = d.x; T.dist = Math.max(0.24, big * 1.7 + 0.12); T.turns = !flat;
  }
  function thing(name) {
    if (things[name]) return things[name]; const T = things[name] = { g: new THREE.Group(), name };
    if (own[name]) own[name](T); else if (PAGES[name] || CARDS[name]) page(T, PAGES[name] || CARDS[name]); else if (THINGS[name]) solid(T, name); else page(T, CARDS.card);
    setLayer(T.g, L_HAND); T.g.visible = false; scene.add(T.g); return T;
  }
  // what: its name, or { thing, text, of, by }: the words on it (a string or several), what it's a picture of, whose hand; or null: put it away.
  // lines: what they're saying as they show it, whose 'quotes' are what's written there
  function show(what, lines = []) {
    if (!what) { if (up) up.going = true; return; }
    const o = typeof what === 'string' ? { thing: what } : what, T = thing(o.thing);
    if (T.P) {
      const given = o.read || (o.text ? [o.text].flat() : null), read = given || quoted(lines), g = T.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); const k = T.c.width / (T.P.open ? 1920 : 900);
      g.setTransform(k, 0, 0, k, 0, 0); T.P.draw(g, T.c.width / k, T.c.height / k, read, o); T.t.needsUpdate = true;
    }
    if (up && up.T !== T) up.T.g.visible = false; up = { T, where: up && up.T === T ? up.where : 0, going: false, from: from(T) }; play(T.P ? 'paper' : 'cloth');
  }
  function update(dt) {
    if (!up) return; const g = up.T.g; up.where = Math.max(0, Math.min(1, up.where + (up.going ? -dt / 0.55 : dt / 0.9)));
    if (up.going && up.where <= 0) { g.visible = false; up = null; return; }
    g.visible = true; const k = up.where * up.where * (3 - 2 * up.where); start.copy(up.from());
    // nothing stands between you and it once it's up: no table lamp, no screen. (A solid thing keeps its own depth, or you'd see its back through it)
    if (up.T.P) { const over = up.where > 0.6; if (up.T.over !== over) { up.T.over = over; let n = 20; g.traverse((o) => { if (o.material) { o.material.depthTest = !over; o.material.transparent = over; o.renderOrder = over ? n++ : 0; } }); } }
    // beside their face, the top of it level with their eyes: to the left, for what's been said is down the right
    const d = up.T.dist, h = Math.tan(cam.fov * Math.PI / 360) * d, wide = h * cam.aspect; to.set(-Math.min(wide - up.T.w / 2 - 0.012, wide * 0.52), h * (up.T.P ? 0.24 : 0.05), -d).applyMatrix4(cam.matrixWorld);
    g.position.lerpVectors(start, to, k); q.copy(cam.quaternion).multiply(q0.setFromEuler(e.set(-0.06, 0.16, 0.015))); g.quaternion.setFromAxisAngle(X, -1.2).slerp(q, Math.min(1, k * 1.25)); g.scale.setScalar(0.55 + 0.45 * k);
  }
  return { show, update, get up() { return up; } };
}
