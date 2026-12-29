// Carriage, the mice: how a tunnel looks. Its surfaces and its things are the car's own theme (mice-themes.js); here they're
// put in place and lit: a few lamps that hop along to wherever you are, light falling in through the slats, dust, the town
// (mice-town.js), other mice sitting about, and under the library, the lasers. Whatever's underfoot is a little warmer and
// lighter than what's overhead, so you can always tell which way up you are.
import * as THREE from '../vendor/three.module.js';
import { add, sub, mul, dot, cross, unit, len, lerp, clamp, atOnce } from './mice-path.js';
import { surface, glowDot, lightSheet, sleepers } from './mice-paint.js';
import { shapeOf } from './mice-props.js';
import { makeMouse } from './mice-mouse.js';
import { postsOf } from './mice-skate.js';
import { makeTown, townsfolk } from './mice-town.js';

const DUSK = 0x86a8e8, WARM = 0xffc48a, R = Math.random, COOL = [0.5, 0.58, 0.84], EVEN = [0.92, 0.92, 0.94], SUNNY = [1.22, 1.1, 0.9],
  V = (p) => new THREE.Vector3(...p);

// pieces from mice-track.js, made into something three.js can draw. A piece that doesn't say which way it faces is worked out here: edges sharper than about 40 degrees stay sharp
function* shape(q) {
  const P = q.p, n = P.length / 9, F = new Float32Array(n * 3), U = new Float32Array(n * 3), at = new Map(), next = new Int32Array(n * 3).fill(-1),
    first = new Int32Array(n * 3);
  for (let i = 0, o = 0; i < n; i++, o += 9) {
    if (i % 500 === 0) yield;
    const a = P[o + 3] - P[o], b = P[o + 4] - P[o + 1], c = P[o + 5] - P[o + 2], d = P[o + 6] - P[o], e = P[o + 7] - P[o + 1], f = P[o + 8] - P[o + 2],
      x = b * f - c * e, y = c * d - a * f, z = a * e - b * d, l = Math.hypot(x, y, z) || 1;
    F[i * 3] = x; F[i * 3 + 1] = y; F[i * 3 + 2] = z; U[i * 3] = x / l; U[i * 3 + 1] = y / l; U[i * 3 + 2] = z / l;
    for (let j = 0; j < 3; j++) {
      const v = i * 3 + j, p = o + j * 3, k = (Math.round(P[p] * 9) + 2e4) * 6e10 + (Math.round(P[p + 1] * 9) + 2e4) * 1e5 + Math.round(P[p + 2] * 9) + 1e4;
      const h = at.get(k);
      if (h === undefined) { at.set(k, v); first[v] = v; } else { first[v] = h; next[v] = next[h]; next[h] = v; }
    }
  }
  const N = new Float32Array(P.length), C = new Float32Array(P.length);
  for (let v = 0; v < n * 3; v++) {
    if (v % 2000 === 0) yield;
    const f = Math.floor(v / 3) * 3; let x = q.n[v * 3], y = q.n[v * 3 + 1], z = q.n[v * 3 + 2];
    if (x || y || z) { if (x * F[f] + y * F[f + 1] + z * F[f + 2] < 0) { x = -x; y = -y; z = -z; } }
    else for (let w = first[v]; w >= 0; w = next[w]) {
      const g = Math.floor(w / 3) * 3;
      if (U[g] * U[f] + U[g + 1] * U[f + 1] + U[g + 2] * U[f + 2] > 0.76) { x += F[g]; y += F[g + 1]; z += F[g + 2]; }
    }
    const up = q.n[v * 3 + 1], to = up > 0 ? SUNNY : COOL, k = Math.min(1, Math.abs(up) * 1.25), sided = q.n[v * 3] || up || q.n[v * 3 + 2],
      l = Math.hypot(x, y, z) || 1, o = v * 3;
    N[o] = x / l;
    N[o + 1] = y / l;
    N[o + 2] = z / l;
    for (let j = 0; j < 3; j++) C[o + j] = q.c[v] * (sided ? EVEN[j] + (to[j] - EVEN[j]) * k : 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2));
  return g;
}
const dummy = new THREE.Object3D(), face = (o, T, N) => { o.up.set(...N); o.lookAt(V(add(o.position.toArray(), T))); o.up.set(0, 1, 0); };
const many = (geo, mat, list, put) => {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  m.count = list.length;
  list.forEach((q, i) => {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    put(dummy, q, i);
    dummy.updateMatrix();
    m.setMatrixAt(i, dummy.matrix);
  });
  if (list.length) m.computeBoundingSphere();
  return m;
};

// k: which car. breathe: called now and then while it's being made, so the train doesn't stutter; slowly: does a long sum (mice-path.js) the same way
export async function drawTunnel(track, theme, k, breathe = async () => {}, slowly = async (job) => atOnce(job)) {
  const { main, ways, shapeAt, parts, peeps, gaps, collars, door, runAt, heightAt } = track, scene = new THREE.Scene(), fog = theme.fog || [0, 0];
  scene.fog = new THREE.FogExp2(fog[0], fog[1]); const bg = new THREE.Color(fog[0]);
  const paint = { pipe: theme.pipe, big: theme.big || theme.pipe, hall: theme.hall, floor: theme.floor, ramp: theme.ramp, under: theme.under
    || ['metal', { a: '#4a4440', b: '#6a625c' }, { rough: 0.6 }], edge: ['brushed', { a: '#b08a4a', b: '#ffe6b0' }, { rough: 0.35, metal: 0.4 }], rail: ['brushed', { a: '#c79a4e', b: '#fff0c4' }, { rough: 0.22, metal: 0.65 }] },
    mats = {};
  for (const k of Object.keys(track.shapes)) if (k !== 'glass') { mats[k] = surface(paint[k]); await breathe(); }
  const glass = new THREE.MeshStandardMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.24, roughness: 0.04, metalness: 0.1, side: THREE.DoubleSide,
    depthWrite: false });
  for (const [k, q] of Object.entries(track.shapes)) {
    const m = new THREE.Mesh(await slowly(shape(q)), mats[k] || glass);
    m.frustumCulled = false;
    if (k === 'glass') m.renderOrder = 2;
    scene.add(m);
    await breathe();
  }

  const clear = (s, side) => ![...peeps, ...gaps].some((h) => (!side || h[2] === side) && s > h[0] - 2 && s < h[1] + 2)
    && !(Math.abs(s - door.s) < 16 && (!side || side === door.side));
  // the legs of the rails down the middle
  { const legs = track.rails.filter((r) => !r.side).flatMap((r) => postsOf(r).map((s) => { const x = runAt(s).x, a = main.put(s, x, heightAt(s, x)), b = main.put(s, x, r.y(s)); return [a, b]; })); scene.add(many(new THREE.CylinderGeometry(0.2, 0.42, 1, 12), mats.rail, legs, (o, [a, b]) => { const d = V(b).sub(V(a)); o.position.copy(V(a)).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); o.scale.set(1, d.length(), 1); })); }
  const opens = parts.filter((p) => !p.tube).map((p) => ({ p, a: p.a + 6, z: p.z - 26 }));

  // ---------- ribs across the open stretches, hoops round the pipes ----------
  if (theme.frame) {
    const [color, thick, every, shiny] = theme.frame, bars = [];
    for (const { a, z } of opens) for (let s = a + 6; s < z; s += every) for (let t = s; t < s + every - 3; t += 3) if (clear(t)) {
      const h = shapeAt(t), mx = (h.l + h.r) / 2, my = (h.b + h.t) / 2;
      bars.push([t, mx, h.t - thick / 2, h.r - h.l - 1, thick], [t, h.l + thick / 2, my, thick, h.t - h.b - 1], [t, h.r - thick / 2, my, thick, h.t - h.b - 1]);
      break;
    }
    scene.add(many(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color, roughness: shiny ? 0.35 : 0.7, metalness: shiny ? 0.6
      : 0 }), bars, (o, [s, x, y, w, h]) => {
      const f = main.at(s);
      o.position.set(...main.put(s, x, y));
      face(o, f.T, f.N);
      o.scale.set(w, h, thick * 1.3);
    }));
  }
  if (theme.hoop) {
    const [color, thick, every, shiny] = theme.hoop, l = [];
    for (const p of parts) if (p.tube && p.kind !== 'leap') for (let s = p.a + 14; s < p.z - 4; s += every) l.push([s, shapeAt(s).r]);
    for (const w of ['side']) for (let s = 24; s < ways[w].len - 4; s += every) l.push([s, 6.4, w]);
    scene.add(many(new THREE.TorusGeometry(1, 0.04, 8, 36), new THREE.MeshStandardMaterial({ color, roughness: shiny ? 0.3 : 0.6, metalness: shiny ? 0.6
      : 0, emissive: theme.special === 'rave' ? color : 0 }), l, (o, [s, r, w]) => {
      const path = ways[w || 'main'], f = path.at(s);
      o.position.set(...f.p);
      face(o, f.T, f.N);
      o.scale.set(r - 0.04 * r * 0.2, r - 0.04 * r * 0.2, thick * 12);
    }));
  }
  await breathe();

  // ---------- light: soft sheets of it from every hole, and where the lamps go ----------
  const sheet = lightSheet(), glow = glowDot(), shafts = [];
  const shaft = (p, dir, wide, long, color, k) => { for (let i = 0; i < 2; i++) shafts.push({ p, dir: unit(dir), wide, long, color, k, turn: i * Math.PI / 2 }); };
  const spots = [], centre = (h) => { const s = (h[0] + h[1]) / 2; return { s, q: shapeAt(s), f: main.at(s), w: h[1] - h[0] }; };
  const rave = theme.special === 'rave', cols = theme.lamps;
  for (const h of peeps) {
    const { s, q, f, w } = centre(h), my = (q.b + q.t) / 2, e = h[2] === 'left' ? 1 : -1;
    if (h[2] === 'left' || h[2] === 'right') {
      const x = h[2] === 'left' ? q.l : q.r;
      spots.push([main.put(s, x + e * 4, my), WARM, 90]);
      shaft(main.put(s, x + e * 0.5, my), add(mul(f.R, e), mul(f.N, -0.45)), w * 0.9, 13, WARM, 0.2);
    }
    if (h[2] === 'low') { spots.push([main.put(s, 0, q.b + 6), WARM, 200]); shaft(main.put(s, 0, q.b), [0.15, 1, 0], w, 26, WARM, 0.16); }
    if (h[2] === 'high') { spots.push([main.put(s, 0, q.t - 6), WARM, 230]); shaft(main.put(s, 0, q.t), [0.2, -1, 0.1], w * 1.3, Math.min(34, q.t - q.b), WARM, 0.2); }
  }
  for (const h of gaps) {
    const { s, q, w } = centre(h);
    spots.push([main.put(s, 0, q.b + 4), DUSK, 170]);
    shaft(main.put(s, 0, q.b), [0, 1, 0.1], w * 0.7, 14, DUSK, 0.12);
  }
  // the car's own lamps, with a bulb where each is
  const bulbs = []; let turn = 0;
  for (const p of parts) if (p.kind !== 'leap') for (let s = p.a + (p.tube ? 16 : 12); s < p.z - 8; s += p.tube ? 40 : 34) {
    const q = shapeAt(s), c = cols[turn++ % cols.length], wall = p.kind === 'wall', x = p.tube ? 0 : (turn % 2 ? 0.72 : -0.72) * (turn % 2 ? q.r : -q.l),
      y = q.t - (p.tube ? 0.7 : 1.6);
    if (!p.tube && !clear(s, 'high') && Math.abs(x) < 12) continue;
    bulbs.push([main.put(s, x, y), c, p.tube ? 0.55 : 0.95, main.at(s).N]);
    spots.push([main.put(s, x * 0.8, y - (p.tube ? 2 : wall ? 3 : 6)), c, p.tube ? 80 : wall ? 110 : 240]);
  }
  for (let s = 16; s < ways.side.len - 6; s += 40) {
    const c = cols[turn++ % cols.length];
    bulbs.push([ways.side.put(s, 0, 5.8), c, 0.5, ways.side.at(s).N]);
    spots.push([ways.side.put(s, 0, 4), c, 80]);
  }
  {
    const g = new THREE.SphereGeometry(1, 12, 8), m = many(g, new THREE.MeshBasicMaterial({ color: 0xffffff }), bulbs, (o, [p, , r]) => {
      o.position.set(...p);
      o.scale.setScalar(r);
    }), c = new THREE.Color();
    bulbs.forEach((b, i) => m.setColorAt(i, c.setHex(b[1]).lerp(new THREE.Color(1, 1, 1), 0.35).multiplyScalar(2.2)));
    scene.add(m);
  }
  const lamps = Array.from({ length: 6 }, () => { const l = new THREE.PointLight(0xffffff, 0, 74, 1.7); scene.add(l); return l; });
  scene.add(new THREE.HemisphereLight(theme.sky, theme.ground, 1.25 * theme.fill)); const own = new THREE.PointLight(0xffe4c4, 14, 34, 1.5); scene.add(own);

  // ---------- the slats, where you look into the car ----------
  const slats = [], brass = new THREE.MeshStandardMaterial({ color: 0xc09045, metalness: 0.55, roughness: 0.4, side: THREE.DoubleSide });
  for (const c of collars) {
    const [a, b, , d] = c.pts, X = unit(sub(b, a)), wide = len(sub(b, a)), L = len(sub(d, a)), T = unit(sub(d, a)),
      out = { floor: [0, 1, 0], ceiling: [0, -1, 0], wall: [-Math.sign(c.c[0]), 0, 0], track: [0, -1, 0] }[c.face],
      n = Math.round(L / (c.face === 'track' ? 5.5 : 1.8));
    const Z = unit(add(mul(T, c.face === 'track' ? 0 : 0.75), out));
    for (let i = 0; i < n; i++) slats.push([add(add(add(a, mul(X, wide / 2)), mul(T, L * (i + 0.5) / n)), mul(out, -0.35)), X, Z, wide, c.face === 'track'
      ? 0.5 : L / n * 0.95]);
  }
  {
    const basis = new THREE.Matrix4();
    scene.add(many(new THREE.BoxGeometry(1, 1, 1), brass, slats, (o, [p, X, Z, w, l]) => {
      o.position.set(...p);
      o.quaternion.setFromRotationMatrix(basis.makeBasis(V(X), V(cross(Z, X)), V(Z)));
      o.scale.set(w, 0.12, l);
    }));
  }

  {                                                             // (all the sheets of light in one go)
    const g = new THREE.PlaneGeometry(1, 1);
    g.translate(0, -0.5, 0);
    const m = many(g,
      new THREE.MeshBasicMaterial({ map: sheet, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }),
      shafts, (o, q) => {
      o.position.set(...q.p);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), V(q.dir));
      o.rotateY(q.turn);
      o.scale.set(q.wide, q.long, 1);
    });
    const c = new THREE.Color(); shafts.forEach((q, i) => m.setColorAt(i, c.setHex(q.color).multiplyScalar(q.k))); m.frustumCulled = false; scene.add(m);
  }
  await breathe();

  // ---------- the town ----------
  const town = makeTown(track, k, theme.lamps), stand = (s, x) => main.put(s, x, heightAt(s, x) + 0.02);
  if (town) {
    const forms = new Map(); for (const q of town.things) { if (!forms.has(q.form)) forms.set(q.form, []); forms.get(q.form).push(q); }
    for (const [form, l] of forms) for (const [kind, g] of Object.entries(shapeOf(form))) {
      const m = many(g, kind === 'glow' ? new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.35, 1.35, 1.35) })
        : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide, flatShading: theme.special === 'pixels' }), l, (o, q) => {
        const f = main.at(q.s);
        o.position.set(...stand(q.s, q.x));
        o.position.y += q.up || 0;
        face(o, mul(f.R, town.sd), [0, 1, 0]);
        o.rotateY(q.turn);
        o.scale.setScalar(q.size);
      });
      m.frustumCulled = false;
      scene.add(m);
      await breathe();
    }
    for (const [s, x, y] of town.lights) spots.push([add(stand(s, x), [0, y, 0]), theme.lamps[0], 170]); await breathe();
  }

  // ---------- the car's own things ----------
  const moving = [];
  for (const [name, where, every, big = 1, how] of theme.things) {
    const at = [], forms = shapeOf(name), round = Math.max(...Object.values(forms).map((g) => { g.computeBoundingBox(); const b = g.boundingBox; return Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z); })); let k = R() < 0.5 ? 1 : -1;
    if (where === 'pipe') {
      for (const p of parts) if (p.tube && p.kind !== 'leap') for (let s = p.a + 24; s < p.z - 12; s += every) {
        const f = main.at(s);
        at.push({ p: f.p, T: f.T, N: f.N, z: shapeAt(s).r / 7.2 });
      }
    }
    else for (const { p, a, z } of opens) for (let s = a + R() * every * 0.6; s < z; s += every * (0.75 + R() * 0.5)) {
      const q = shapeAt(s), f = main.at(s), wall = p.kind === 'wall', half = (q.r - q.l) / 2, mx = (q.l + q.r) / 2, size = big * (wall ? 0.42 : 1) * (0.85 + R() * 0.3);
      k = -k;
      let x, y, N = [0, 1, 0], T = f.T;
      if (where === 'foot') {
        const u = runAt(s), deck = (sd) => (sd < 0 ? u.x - u.wide - u.l : u.r - u.x - u.wide), sd = deck(k) > 4.2 ? k : -k, room = deck(sd);
        if (room < 4.2 || (town && sd === town.sd && Math.abs(s - town.s) < town.long + 7) || (sd === door.sgn && Math.abs(s - door.s) < 20)) continue;
        // (kept off the edge by its own width: the camera goes by just there)
        x = u.x + sd * (u.wide + Math.max(lerp(2.6, room - 1.8, R()), Math.min(room - 0.6, round * size + 1.9)));
        y = heightAt(s, x, u);
      }
      else if (where === 'hang') {
        x = mx + k * half * (wall ? 0.3 + R() * 0.4 : 0.3 + R() * 0.55);
        y = q.t;
        if (!clear(s, 'high')) { if (wall) continue; x = mx + k * (half - 3.2); }
      }
      else if (where === 'side') {
        x = k > 0 ? q.r - 0.8 : q.l + 0.8;
        y = lerp(q.b + 6, Math.min(q.t, 20) - 6, R());
        if (wall || !clear(s, k > 0 ? 'right' : 'left')) continue;
        T = mul(f.R, k);
      }
      else { if (wall) continue; x = mx + k * (half - 1.4 - R() * 1.8); y = lerp(5, Math.max(6, Math.min(q.t, 26) - 4), R()); if (Math.abs(s - door.s) < 16) continue; const u = runAt(s), off = Math.abs(x - u.x) - u.wide; if (off < round * size + 1.6) { if (Math.abs((k > 0 ? q.r : q.l) - u.x) - u.wide < round * size + 1) continue; x = u.x + k * (u.wide + round * size + 1.6); } }
      if (where !== 'side') T = unit(add(f.T, mul(f.R, k * R() * 0.5))); at.push({ p: main.put(s, x, y), T, N, z: size });
    }
    if (!at.length) continue; const meshes = [];
    for (const [kind, g] of Object.entries(forms)) {
      const clean = ['bubble', 'ice', 'icicle', 'crystal', 'tumbler', 'emerald', 'sapphire', 'gem', 'drip'].includes(name),
        m = many(g, kind === 'glow' ? new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.5, 1.5, 1.5) })
          : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: clean ? 0.08 : 0.45, metalness: clean ? 0
            : 0.12, transparent: clean, opacity: name === 'bubble' ? 0.28 : clean ? 0.82 : 1, side: name === 'tumbler' || name === 'bottle' ? THREE.DoubleSide
            : THREE.FrontSide, flatShading: theme.special === 'pixels' }), at, (o, q) => {
        o.position.set(...q.p);
        face(o, q.T, q.N);
        o.scale.setScalar(q.z);
      });
      m.frustumCulled = false; scene.add(m); meshes.push(m);
    }
    if (how) moving.push({ how, at: at.map((q, i) => {
      q.i = i;
      q.t = R() * 9;
      q.dir = R() < 0.5 ? 1 : -1;
      dummy.position.set(...q.p);
      face(dummy, q.T, q.N);
      q.q = dummy.quaternion.clone();
      return q;
    }), meshes });
    await breathe();
  }
  const spinQ = new THREE.Quaternion(), X1 = new THREE.Vector3(1, 0, 0), Z1 = new THREE.Vector3(0, 0, 1), Y1 = new THREE.Vector3(0, 1, 0);
  const MOVE = {
    spin: (o, q, t) => o.quaternion.multiply(spinQ.setFromAxisAngle(Z1, t * 0.7 * q.dir + q.t)),
      swing: (o, q, t) => o.quaternion.multiply(spinQ.setFromAxisAngle(Z1, Math.sin(t * 1.9 + q.t) * 0.16)).multiply(spinQ.setFromAxisAngle(X1,
        Math.sin(t * 1.4 + q.t * 2) * 0.12)),
    sway: (o, q, t) => o.quaternion.multiply(spinQ.setFromAxisAngle(Z1, Math.sin(t * 1.3 + q.t) * 0.09)), bob: (o, q, t) => {
      o.position.y += Math.sin(t * 1.1 + q.t) * 0.6;
      o.quaternion.multiply(spinQ.setFromAxisAngle(Y1, Math.sin(t * 0.5 + q.t) * 0.4));
    },
    pump: (o, q, t) => {
      o.scale.y *= 1 + 0.22 * Math.sin(t * 5 + q.t);
    }, thump: (o, q, t, beat) => o.scale.multiplyScalar(1 + beat * 0.1), flame: (o, q, t) => {
      o.scale.y *= 1 + 0.25 * Math.sin(t * 11 + q.t) * Math.sin(t * 7.3 + q.t);
      o.scale.x *= 1 + 0.1 * Math.sin(t * 9 + q.t);
    },
  };

  // ---------- other mice ----------
  const others = [];
  for (let i = 0, tries = 0; i < theme.mice && tries < 60 && opens.length; tries++) {
    const o = opens[(i + (tries >> 3)) % opens.length], s = lerp(o.a + 10, o.z, R()), u = runAt(s), sd = R() < 0.5 ? 1 : -1,
      room = sd < 0 ? u.x - u.wide - u.l : u.r - u.x - u.wide, x = u.x + sd * (u.wide + 1.9 + R());
    if (room < 3.5 || Math.abs(s - door.s) < 22 || (town && Math.abs(s - town.s) < town.long + 14)) continue; i++;
    const m = makeMouse({ size: 0.8 + R() * 0.35, tint: [0xffffff, 0xd8c8c0, 0xe8d2b8, 0xb8a49a, 0xa89a98, 0xfff0e0][i % 6], sleepy: !!theme.asleep }), f = main.at(s);
    m.pose = m.home = theme.asleep ? 'sleep' : theme.dancing || R() < 0.5 ? 'sit' : 'wash';
    m.root.position.set(...stand(s, x));
    m.root.rotation.y = Math.atan2(f.T[0], f.T[2]) + sd * (0.3 + R() * 0.7);
    m.root.updateMatrixWorld();
    m.curious = R() * 3;
    m.t = R() * 6;
    m.root.visible = false;
    scene.add(m.root);
    others.push(m);
    await breathe();
  }

  if (town) for (let i = 0; i < town.who.length; i++) {
    const m = townsfolk(town, i, stand, theme.asleep, theme.dancing);
    m.curious = R() * 2;
    m.t = R() * 6;
    m.root.visible = false;
    scene.add(m.root);
    others.push(m);
    await breathe();
  }

  // ---------- the ground going by under the train, and the end of each way ----------
  let ground = null;
  if (gaps.length) {
    ground = sleepers();
    ground.wrapS = ground.wrapT = THREE.RepeatWrapping;
    ground.repeat.set(1, 8);
    let low = 0;
    for (const h of gaps) { const { s, q } = centre(h); low = Math.min(low, main.put(s, 0, q.b)[1]); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(130, 1300), new THREE.MeshBasicMaterial({ map: ground }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, low - 20, 600);
    scene.add(m);
  }
  for (const [w, c, r] of [['main', 0xffd9a0, 7.4], ['side', cols[0], 6.6]]) {
    const path = ways[w], f = path.at(path.len),
      m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.9), side: THREE.DoubleSide }));
    m.position.set(...f.p);
    m.lookAt(V(sub(f.p, f.T)));
    scene.add(m);
    spots.push([sub(f.p, mul(f.T, 7)), c, 130]);
    const bars = [];
    for (let i = -4; i <= 4; i++) bars.push(i * r / 4.6);
    const slat = many(new THREE.BoxGeometry(1, 0.9, 0.16), brass, bars, (o, y) => {
      o.position.set(...add(sub(f.p, mul(f.T, 0.7)), mul(f.N, y)));
      face(o, unit(add(f.T, mul(f.N, 0.8))), f.N);
      o.scale.x = 2 * Math.sqrt(Math.max(0.5, r * r - y * y));
    });
    scene.add(slat);
  }

  // ---------- what's in the air ----------
  const D = theme.dust, streaky = D.how === 'streak', N = streaky ? 260 : 220, home = Array.from({ length: N }, () => [R(), R(), R(), R() * 9]), B = 34;
  const dg = new THREE.BufferGeometry(), dp = new Float32Array(N * 3);
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const motes = new THREE.Points(dg, new THREE.PointsMaterial({ map: glow, color: D.color, size: D.size, transparent: true, opacity: D.size > 1 ? 0.28
    : 0.7, blending: D.size > 1 ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, fog: false }));
  motes.frustumCulled = false;
  scene.add(motes);
  const lp = new Float32Array(150 * 6), lg = new THREE.BufferGeometry(), lh = Array.from({ length: 150 }, () => [R(), R(), R()]);
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: D.color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    streaks = new THREE.LineSegments(lg, lineMat);
  streaks.frustumCulled = false;
  scene.add(streaks);

  // ---------- the lasers ----------
  let lasers = null;
  if (rave) {
    const heads = [];
    for (const { a, z } of opens) for (let s = a + 10; s < z; s += 17) {
      const q = shapeAt(s), sd = heads.length % 2 ? 1 : -1;
      heads.push({ p: main.put(s, sd * (q.r - 2.5), Math.min(q.t - 2, 20)), f: main.at(s), sd, i: heads.length, s });
    }
    const g = new THREE.CylinderGeometry(0.11, 0.11, 1, 5, 1, true);
    g.translate(0, 0.5, 0);
    const m = new THREE.InstancedMesh(g,
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), 14 * 4),
      c = new THREE.Color();
    m.frustumCulled = false;
    for (let i = 0; i < 56; i++) m.setColorAt(i, c.set(0));
    scene.add(m);
    const UP = new THREE.Vector3(0, 1, 0), LC = [0xff2bd0, 0x27e6ff, 0x39ff6a, 0x9a5bff, 0xff3b3b];
    lasers = (t, s, beat, bar) => {
      const near = heads.filter((h) => h.s > s - 24 && h.s < s + 190).slice(0, 14); let n = 0;
      for (const h of near) for (let j = 0; j < 4; j++) {
        const mode = bar % 4,
          a = mode === 0 ? Math.sin(t * 1.1 + h.i * 0.5 + j * 0.35) * 0.9
            : mode === 1 ? (j - 1.5) * 0.3 + Math.sin(t * 0.9 + h.i) * 0.4
              : mode === 2 ? Math.sin(t * 1.9 + j * 0.8) * 0.8 : Math.sin(t * 0.7 + h.i * 1.6) * 1.1 + j * 0.2,
          b = Math.cos(t * 0.8 + h.i * 0.7 + j) * 0.8;
        const d = unit(add(add(mul(h.f.R, -h.sd * (0.5 + 0.5 * Math.cos(a))), mul(h.f.T, b)), [0, -0.35 + Math.sin(a) * 0.65, 0]));
        dummy.position.set(...h.p);
        dummy.quaternion.setFromUnitVectors(UP, V(d));
        dummy.scale.set(1, 60, 1);
        dummy.updateMatrix();
        m.setMatrixAt(n, dummy.matrix);
        m.setColorAt(n++, c.setHex(LC[(h.i + bar + (mode === 2 ? j : 0)) % LC.length]).multiplyScalar(0.3 + 0.9 * beat));
      }
      m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
    };
  }
  // ---------- what the boards throw up ----------
  const SPRAY = 300, sg = new THREE.BufferGeometry(), sp0 = new Float32Array(SPRAY * 3).fill(-9999),
    drops = Array.from({ length: SPRAY }, () => ({ t: 9, long: 1, p: [0, 0, 0], v: [0, 0, 0] }));
  let nextDrop = 0, owed = 0;
  sg.setAttribute('position', new THREE.BufferAttribute(sp0, 3));
  const mist = new THREE.Points(sg,
    new THREE.PointsMaterial({ map: glow, color: new THREE.Color(D.color).lerp(new THREE.Color(1, 1, 1), 0.45), size: 0.1, transparent: true, opacity: 0.9,
      depthWrite: false, blending: rave
    || theme.glowing
    ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false }));
  mist.frustumCulled = false;
  scene.add(mist);
  // from p, going v, spread about by `wide`; n of them (a part of one is owed till next time)
  function spray(p, v, n, wide = 4) {
    owed += n * 2.2;
    while (owed >= 1) {
      owed--;
      const d = drops[nextDrop++ % SPRAY];
      d.t = 0;
      d.long = 0.3 + R() * 0.45;
      d.p = p.map((x) => x + (R() - 0.5) * 0.5);
      d.v = v.map((x) => x + (R() - 0.5) * wide);
    }
  }
  const flowing = theme.flow && mats.ramp ? [mats.ramp.map, mats.floor && mats.floor.map].filter(Boolean) : [];
  const black = new THREE.Color();

  let clock = 0;
  return {
    scene, others, mats, spray, background: bg,
    // eye, vel: where you are and how fast. s: how far along; on the hidden way, hidden. music: { beat, bar }. you: where you are, on your board: your own light goes with you, and the others look at you
    update(dt, eye, vel, s, hidden, music, chirp, you = eye) {
      clock += dt; const beat = music ? music.beat : 0; if (ground) ground.offset.y = (clock * 2.6) % 1; for (const m of flowing) m.offset.x = -(clock * theme.flow) % 1;
      const near = spots.map((o) => [len(sub(o[0], eye)), o]).sort((a, b) => a[0] - b[0]), cut = near[lamps.length] ? near[lamps.length][0] : 99;
      lamps.forEach((l, i) => {
        const [d, o] = near[i];
        l.position.set(...o[0]);
        l.color.setHex(o[1]);
        l.intensity = 1.7 * o[2] * clamp((cut - d) / 12, 0, 1) * (o[1] === DUSK ? 0.75 + 0.35 * Math.sin(clock * 40) * Math.sin(clock * 13)
          : rave ? 0.35 + 0.9 * beat : theme.flicker ? 1 - theme.flicker * 0.3 * (0.5 + 0.5 * Math.sin(clock * 9 + i * 2) * Math.sin(clock * 13.7 + i)) : 1);
      });
      own.position.set(lerp(you[0], eye[0], 0.45), lerp(you[1], eye[1], 0.45), lerp(you[2], eye[2], 0.45));
      if (rave) for (const m of Object.values(mats)) if (m.userData.glow) m.emissiveIntensity = m.userData.glow * (0.45 + 0.75 * beat);
      for (const g of moving) {
        let any = false;
        for (const q of g.at) if (Math.abs(q.p[2] - eye[2]) < 130 && Math.abs(q.p[1] - eye[1]) < 60) {
          any = true;
          dummy.position.set(...q.p);
          dummy.quaternion.copy(q.q);
          dummy.scale.setScalar(q.z);
          MOVE[g.how](dummy, q, clock, beat);
          dummy.updateMatrix();
          for (const m of g.meshes) m.setMatrixAt(q.i, dummy.matrix);
        }
        if (any) for (const m of g.meshes) m.instanceMatrix.needsUpdate = true;
      }
      for (const m of others) {
        const d = len(sub(m.root.position.toArray(), eye));
        m.root.visible = d < 150;
        if (d > 110) continue;
        m.thin(d < 20 ? 16 : d < 45 ? 8 : 4);
        m.far = d > 45;
        m.t += dt;
        m.curious -= dt;
        if (m.walk) { m.walk(dt); m.update(dt); continue; }
        if (theme.dancing) { m.root.children[0].rotation.y = Math.sin(m.t * 6.7 / 2) * 0.35; if (beat > 0.9 && m.curious < 0) { m.hop(); m.curious = 0.3; } }
        if (m.home !== 'sleep') {
          const to = V(you);
          m.root.worldToLocal(to);
          if (d < (m.town ? 34 : 18)) {
            m.pose = 'sit';
            m.look.yaw = clamp(Math.atan2(-to.x, -to.z), -1.6, 1.6);
            if (m.curious < 0 && !theme.dancing) { m.curious = 2.5 + R() * 5; if (chirp) chirp(0.05); m.hop(); }
          }
          else { m.pose = m.home; m.look.yaw = 0; }
        }
        m.update(dt);
      }
      // (each mote keeps its place in the tunnel; the box of them moves along with you)
      const fall = D.how === 'fall' ? -1.6 : D.how === 'rise' ? 2.6 : 0;
      for (let i = 0; i < N; i++) {
        const h = home[i], o = i * 3;
        for (let k = 0; k < 3; k++) {
          let q = h[k] * B + (k === 1 ? fall * clock : Math.sin(clock * 0.6 + h[3] + k) * 0.8) - eye[k];
          q -= Math.floor(q / B) * B;
          dp[o + k] = eye[k] + q - B / 2;
        }
      }
      dg.attributes.position.needsUpdate = true;
      const sp = len(vel), W = 16, tail = mul(vel, 0.012 + 0.02 * clamp((sp - 12) / 25, 0, 1));
      lineMat.opacity = (streaky ? 0.12 : 0.05) + 0.17 * clamp((sp - 10) / 28, 0, 1);
      for (let i = 0; i < 150; i++) {
        const h = lh[i], o = i * 6;
        for (let k = 0; k < 3; k++) {
          let q = h[k] * W - eye[k];
          q -= Math.floor(q / W) * W;
          lp[o + k] = eye[k] + q - W / 2;
          lp[o + 3 + k] = lp[o + k] + tail[k] + (k === 1 ? 0.02 : 0);
        }
      }
      lg.attributes.position.needsUpdate = true;
      drops.forEach((d, i) => {
        d.t += dt;
        if (d.t > d.long) { sp0[i * 3 + 1] = -9999; return; }
        d.v[1] -= 26 * dt;
        for (let k = 0; k < 3; k++) { d.p[k] += d.v[k] * dt; sp0[i * 3 + k] = d.p[k]; }
      });
      sg.attributes.position.needsUpdate = true;
      if (lasers) lasers(clock, hidden ? 0 : s, beat, music ? music.bar : 0);
    },
    dispose() {
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry) o.geometry.dispose();
        for (const m of [].concat(o.material || [])) { if (m.map) m.map.dispose(); m.dispose(); }
      });
    },
  };
}
