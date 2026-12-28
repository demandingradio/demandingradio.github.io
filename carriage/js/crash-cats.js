// Carriage: the end of the crash. The night's over, nobody has come, and something in your car calls. The two cats climb out through a
// broken window, one waiting for the other, come past you through the grass and walk away together into the sunrise. The view (nobody's) sinks to the grass and watches.
// The bodies are the ones aboard (cat-body.js, cat-moves.js); here is only what they do. crash.js runs it, once the hours have stopped racing.
// Also here: choosing where the train lies so that nothing stands between you and the sun (sunView), and the shadows the low sun throws.
import * as THREE from '../vendor/three.module.js';
import { CATS } from './cats.js';
import { loadCat } from './cat-body.js';
import { makeMoves } from './cat-moves.js';
import { bed, drawnGround } from './crash-look.js';
import { SIDE } from './crash-train.js';
import { L_OUT } from './layers.js';
import { CX, LEN, carFront } from './train-measure.js';
import { CHUNK, CHUNKS, LEG, LINE, country, field, plant, terrainH } from './world-line.js';
import { clamp, damp, lerp, soft, wrap } from './util.js';

export const DAWN = 6.38, SHOW = 72;                 // the hour when the cats come; how many seconds it all takes
export const RISE = 0.2; const L_SHADE = 6, WINDOW = 14;        // hours that go by meanwhile; a layer for the shadow's own camera; about how far back in the car the window is
const smooth = (a, b, x) => soft(clamp((x - a) / (b - a), 0, 1)), round = (z) => ((z % LINE) + LINE) % LINE;

// ---------- where the sun comes up ----------
// the sun's bearing is the hour's, turned by the line's curves (as in world-light.js, which must agree) and by a slow swing that goes with
// the clock, whose part (swing, -0.4 to 0.4) can be chosen by setting the clock: see clockFor
const bearing = (w, swing) => { const az = ((DAWN + RISE * 0.93) / 24) * Math.PI * 2 + 2.1 + Math.sin((round(w) % LEG) * (4 * Math.PI) / LEG) * 0.9 + swing; return [Math.cos(az), Math.sin(az)]; };
const AWAY = 10.6, land = {};                        // how far from the line it watches from: just past the other track
export const clockFor = (swing) => ((Math.asin(clamp(swing / 0.4, -1, 1)) + Math.PI * 2) % (Math.PI * 2)) / 0.004;
const TALL = { tree0: 9.5, tree1: 9.5, tree2: 8, fir: 14, bush: 2.2, house: 9, cottage: 7, brick: 9, barn: 8, church: 20, mill: 14, ricks: 4, bale: 1.6, castle: 25, works: 30, mast: 30, light: 25, stones: 5 }, WIDE = { works: 30, castle: 22, church: 13, barn: 9, house: 7, brick: 7 }, grown = new Map();
const piece = (c) => { c = ((c % CHUNKS) + CHUNKS) % CHUNKS; if (!grown.has(c)) grown.set(c, plant(c)); return grown.get(c); };
// how open it is towards the sunrise from there: 0 nothing in the way, more is worse; and the swing that's best for it
export function sunView(w, K) {
  const x0 = CX + AWAY, z0 = round(w) + carFront(K) - WINDOW - 1.5 - 211, near = [], mid = Math.floor(z0 / CHUNK);      // (that side is the land mirrored: see world.js)
  for (const c of [mid - 1, mid, mid + 1]) { const p = piece(c); for (const k in TALL) for (let a = p[k], i = 0; i < a.length; i += 5) { const x = a[i] - x0, z = a[i + 1] + c * CHUNK - z0; if (x * x + z * z < 260 * 260) near.push([x, z, TALL[k] * a[i + 2], WIDE[k] || (k === 'bush' ? 1 : 4)]); } }
  // it should be grass, in gentle country (which crop a field has is worked out as in world-line.js's crop())
  country(z0, land); const wild = land.mount * 0.5 + land.moor * 2 + land.high * 2 + land.marsh * 2, grass = (z) => { const iy = Math.floor(z / 128), r = field(0, iy, 0), a = Math.min(1, country((iy + 0.5) * 128, land).arable), q = a > 0.5 ? r + (0.54 * r - r + 0.46) * (a - 0.5) * 2 : 0.46 * r + 0.54 * r * a * 2; return q < 0.46 || (q > 0.64 && q < 0.79); };
  // (a telegraph pole stands every 51.2 metres, just about there: not there, nor between it and the window)
  const pole = Math.abs(((z0 + 25.6) % 51.2 + 51.2) % 51.2 - 25.6), post = pole < 6 ? 2.5 : 0;
  let best = { bad: 1e9, swing: 0 };
  for (let swing = -0.4; swing < 0.41; swing += 0.1) {
    const [dx, dz] = bearing(w, swing); if (dx > -0.42) continue; const sx = -dx; let bad = Math.abs(swing) * 0.2 + wild + post; for (const d of [0, 12, 24, 45]) if (!grass(z0 + dz * d)) bad += 1.2;
    for (const [x, z, tall, wide] of near) { const d = x * sx + z * dz, off = Math.abs(x * dz - z * sx); if (d < 1) continue; if (d < 80 && off < wide + 1 + d * 0.27) bad += 1.5; if (off > wide + 1 + d * 0.09) continue; if (d < 34) bad += 4; else { const up = tall / d; if (up > 0.034) bad += up * 14; } }
    let hill = 0; for (const turn of [-0.05, 0, 0.05]) for (let d = 60; d < 5600; d *= 1.14) hill = Math.max(hill, (terrainH(x0 + (sx - dz * turn) * d, z0 + (dz + sx * turn) * d) + 1.1) / d); if (hill > 0.03) bad += (hill - 0.02) * 40;
    for (let d = 4; d < 34; d += 5) { const y = terrainH(x0 + sx * d, z0 + dz * d); if (terrainH.wet > 0.05 || Math.abs(y + 1.6) > 1.3) bad += 3; }
    if (bad < best.bad) best = { bad, swing };
  }
  return best;
}

// ---------- the two of them ----------
// what each does and when, in seconds from the first call. lane: which side of the other it keeps to, from the moment it lands (they never
// cross); tail: how high it carries it
const PART = {
  grey: { peep: 9.2, leap: 12.0, lane: -1, off: 25.6, tail: 0.95 },
  ragdoll: { peep: 16.6, leap: 20.4, lane: 1, off: 25.2, tail: 1.3, looksBack: true },
};
const PACE = 0.66, BACK = 49.5;                      // (metres a second; when one of them stops and looks back)
// how far each is from the line they both walk along, that many seconds in: room to land in, then side by side; a little more room for looking back
const apart = (T) => lerp(lerp(0.39, 0.24, smooth(28, 35, T)), 0.42, smooth(45, 49, T) * (1 - smooth(54, 60, T)));

// A: { C, wreck, scene, renderer, passes, world, K, noise }. Gives back null if the cats can't be had: then the crash ends as it would without them
export async function makeCatsOut({ C, wreck, renderer, world, K, noise, swing }) {
  const bodies = C.cats ? C.cats.cats.map((c) => c.body) : await Promise.all(CATS.map(loadCat)), ground = drawnGround(world.where()), foot = (x, z) => ground(x, z) + bed(x);
  // the window: about the middle of the car, on the side you're on
  const wins = C.train.cars.find((c) => c.k === K).wins.filter((w) => w.side < 0), w = wins.sort((a, b) => Math.abs((a.u0 + a.u1) / 2 - WINDOW) - Math.abs((b.u0 + b.u1) / 2 - WINDOW))[0];
  wreck.root.updateMatrixWorld(true); const sill = wreck.own.g.localToWorld(new THREE.Vector3(-SIDE - 0.02, w.s + 0.015, LEN / 2 - (w.u0 + w.u1) / 2));
  // where it watches from, which way the sun is from there, and the way they'll go
  const [sx, sz] = bearing(world.where(), swing), you = { x: CX - AWAY, z: sill.z - 1.5 }; you.y = ground(you.x, you.z);
  const side = Math.sign((sill.x - you.x) * sz - (sill.z - you.z) * sx) || 1, nx = sz * side, nz = -sx * side;            // (across the way they go, on the side they come from)
  // the one line they both walk along, from under the window, past you, to the sun
  const P = (d, off) => new THREE.Vector3(you.x + sx * d + nx * off, 0, you.z + sz * d + nz * off), from = new THREE.Vector3(sill.x - 1.45, 0, sill.z);
  const way = new THREE.CatmullRomCurve3([from, new THREE.Vector3(lerp(from.x, you.x, 0.45) + nx * 0.9, 0, lerp(from.z, you.z, 0.45) + nz * 0.9), P(-0.4, 1.4), P(4, 0.85), P(10, 0), P(20, 0), P(44, 0)], false, 'centripetal'); way.arcLengthDivisions = 400; const len = way.getLength(), tan = new THREE.Vector3();
  // where a cat is, s metres along it and `off` to the side
  const spot = (at, s, off) => { const k = clamp(s / len, 0, 1); way.getPointAt(k, at); way.getTangentAt(k, tan); const l = Math.hypot(tan.x, tan.z) || 1; at.x += tan.z / l * off; at.z -= tan.x / l * off; return Math.atan2(tan.x, tan.z); };
  const cats = bodies.map((body) => {
    const p = PART[body.id], m = makeMoves(body), at = new THREE.Vector3(sill.x, sill.y, sill.z), down = new THREE.Vector3(); spot(down, 0, p.lane * apart(0)); down.y = foot(down.x, down.z);
    body.root.traverse((o) => { o.castShadow = o.receiveShadow = false; }); for (const o of [body.skin, ...body.skin.children]) o.receiveShadow = false;
    // (all its fur, however far off: by then you're looking at nothing else)
    const coats = body.h.coats || 18; body.skin.onBeforeRender = () => { body.skin.geometry.instanceCount = coats; body.mat.userData.coats.value = coats; };
    body.root.visible = false; wreck.root.add(body.root); body.root.traverse((o) => o.layers.set(L_OUT)); body.skin.layers.enable(L_SHADE); body.under.position.y = 0.012;
    return { id: body.id, body, m, p, at, yaw: -Math.PI / 2, down, s: 0, v: 0, off: p.lane * apart(0), state: 'in', t: 0, look: 0, lookUp: 0, tail: 0 };
  });
  const by = Object.fromEntries(cats.map((c) => [c.id, c]));
  // nothing that fell from the racks lies where they'll walk, or where you will
  function clearTheWay(from) {
    const spots = []; for (const side of [-0.45, 0, 0.45]) for (let i = 0; i <= 70; i++) { const q = new THREE.Vector3(); spot(q, i / 70 * Math.min(len, 32), side); spots.push(q); } for (let i = 0; i <= 12; i++) spots.push(new THREE.Vector3(you.x + sx * i, 0, you.z + sz * i)); for (let i = 0; i <= 14; i++) spots.push(new THREE.Vector3(lerp(from.x, you.x, i / 14), 0, lerp(from.z, you.z, i / 14)));
    wreck.litter.clear(spots, 0.8);
  }

  // ---------- their shadows ----------
  // the sun looks at the cats and draws what it sees of them; a thin sheet lying on the grass is dark wherever that falls on it
  const seen = new THREE.WebGLRenderTarget(1024, 512, { depthBuffer: true }), eye = new THREE.OrthographicCamera(-2.4, 2.4, 1, -0.2, 0.5, 40), stage = new THREE.Scene(), white = new THREE.MeshBasicMaterial({ color: 0xffffff }), view = new THREE.Matrix4(), mid = new THREE.Vector3(), sunDir = world.state.sunDir;
  eye.layers.set(L_SHADE); stage.overrideMaterial = white; stage.matrixWorldAutoUpdate = false;
  const U = { shade: { value: seen.texture }, view: { value: view }, mid: { value: mid }, way: { value: new THREE.Vector2() }, k: { value: 0 } };
  const sheet = (() => {
    const long = 60, wide = 30, geo = new THREE.PlaneGeometry(wide, long, wide * 2, long * 2).rotateX(-Math.PI / 2).rotateY(Math.atan2(sx, sz)), p = geo.attributes.position, ox = you.x + sx * 14, oz = you.z + sz * 14;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + ox, z = p.getZ(i) + oz; p.setXYZ(i, x, ground(x, z) + 0.008, z); }
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3,
      vertexShader: 'varying vec3 at; void main(){ at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D shade; uniform mat4 view; uniform vec3 mid; uniform vec2 way; uniform float k; varying vec3 at;
        void main(){ vec4 q = view * vec4(at, 1.0); vec2 uv = q.xy; float back = max(0.0, dot(mid.xz - at.xz, way)), r = 0.012 + 0.010 * back, s = 0.0; if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
          for (int i = 0; i < 16; i++) { float f = float(i), a = f * 2.4, d = sqrt((f + 0.5) / 16.0) * r; s += texture2D(shade, uv + vec2(cos(a) / 4.8, sin(a) / 1.2) * d).r; }
          gl_FragColor = vec4(0.0015, 0.0018, 0.0012, s / 16.0 * k * exp(-back * 0.10)); }` }));
    m.frustumCulled = false; m.renderOrder = 2; m.layers.set(L_OUT); m.visible = false; wreck.root.add(m); return m;
  })();
  function shadows(anyway) {
    mid.set(0, 0, 0); let n = 0; stage.children.length = 0; for (const c of cats) if (c.state !== 'in' && c.state !== 'sill') { mid.add(c.at); n++; stage.children.push(c.body.root); } sheet.visible = n > 0 && (anyway || sunDir.y > 0.01); if (!sheet.visible) return; mid.multiplyScalar(1 / n);
    U.way.value.set(sunDir.x, sunDir.z).normalize(); U.k.value = 0.72 * smooth(0.012, 0.05, sunDir.y);
    eye.position.copy(mid).addScaledVector(sunDir, 15); eye.lookAt(mid); eye.updateMatrixWorld(); view.makeScale(0.5, 0.5, 0.5).setPosition(0.5, 0.5, 0.5).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    const was = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; for (const c of cats) { c.body.root.updateMatrixWorld(); c.keep = c.body.skin.onBeforeRender; c.body.skin.onBeforeRender = () => {}; c.body.skin.geometry.instanceCount = 1; }
    renderer.setRenderTarget(seen); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(stage, eye); renderer.setRenderTarget(was); for (const c of cats) c.body.skin.onBeforeRender = c.keep; renderer.shadowMap.autoUpdate = auto;
  }

  // ---------- one cat, one frame ----------
  const next = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), d3 = new THREE.Vector3(), pitchOf = new THREE.Vector3(), key = new THREE.Vector3();
  const go = (c, state) => { c.state = state; c.t = 0; }, faceTo = (c, x, z, dt, k = 3) => { c.yaw += clamp(wrap(Math.atan2(x - c.at.x, z - c.at.z) - c.yaw), -k * dt, k * dt); };
  const lookTo = (c, x, y, z) => { const a = wrap(Math.atan2(x - c.at.x, z - c.at.z) - c.yaw), d = Math.hypot(x - c.at.x, z - c.at.z); if (Math.abs(a) > 2.1) { c.look = 0; c.lookUp = 0; return; } c.look = clamp(a, -1.2, 1.2); c.lookUp = -clamp(Math.atan2(y - c.at.y - 0.3, d), -0.6, 0.7); };
  // friendly cats carry their tails straight up, with a crook at the top
  function tailUp(c, k) {
    const J = c.body.h.joints, B = c.body.bones; if (k < 0.01) return; pitchOf.set(0, 0, 1).applyQuaternion(B.hips.quaternion); const back = Math.atan2(pitchOf.x, pitchOf.z);
    for (let i = 0; i < 8; i++) {
      const b = B['tail' + i], a = i ? B['tail' + (i - 1)] : B.hips; b.position.copy(d3.fromArray(J['tail' + i]).sub(key.fromArray(J[i ? 'tail' + (i - 1) : 'hips'])).applyQuaternion(a.quaternion)).add(a.position);
      const crook = i > 4 ? -(i - 4) * 0.22 : 0, sway = Math.sin(c.m.t * 1.3 - i * 0.35 + c.p.lane * 5) * 0.03 * i; q.setFromEuler(e.set(Math.min(1.5, c.p.tail * (0.55 + 0.2 * i)) + crook, back + sway * 0.5, sway, 'YXZ')); b.quaternion.slerp(q, k);
    }
  }
  function step(c, T, dt, me) {
    const { p, m } = c; c.t += dt; let v = 0, tall = 0; m.rate = 5; m.press = 0; c.look = 0; c.lookUp = 0; const yaw0 = c.yaw;
    if (c.state === 'in' && T > p.peep) { go(c, 'sill'); m.pose = 'crouch'; m.jerk(); if (c.id === 'ragdoll') noise.scrabble(0.05); }
    if (c.state === 'sill') {          // out of the dark, as far as the edge; a look about, and a look down
      const out = smooth(0, 1.3, c.t); c.at.set(sill.x + lerp(0.62, 0.1, out), sill.y + 0.01, sill.z); c.yaw = -Math.PI / 2 + 0.1 * Math.sin(c.t * 0.9); m.pose = 'crouch'; m.rate = 7; if (T < p.leap - 0.8) { c.look = 0.7 * Math.sin(c.t * 1.7); c.lookUp = 0.05; } else c.lookUp = 0.45; if (T > p.leap) { go(c, 'leap'); c.from = c.at.clone(); }
    } else if (c.state === 'leap') {
      const k = clamp(c.t / 0.8, 0, 1); m.pose = k < 0.86 ? 'leap' : 'crouch'; m.rate = 14; c.at.lerpVectors(c.from, c.down, k); c.at.y = lerp(c.from.y, c.down.y, k * k) + Math.sin(k * Math.PI) * 0.16; if (k >= 1) { c.at.copy(c.down); go(c, 'down'); noise.grass(c.id === 'ragdoll' ? 0.16 : 0.1); }
    } else if (c.state === 'down') {   // on the grass: it gathers itself, turns to the window, and waits for the other; and when that's down, they greet
      const o = cats.find((q) => q !== c), wait = o.state === 'in' || o.state === 'sill' || o.state === 'leap'; c.at.y = c.down.y; m.pose = c.t < 0.35 ? 'crouch' : c.t < 2.2 || !wait ? 'stand' : 'sit'; m.rate = c.t < 0.4 ? 9 : 4;
      if (c.t > 0.6) {
        if (wait) { faceTo(c, sill.x + 0.3, sill.z, dt, 1.5); lookTo(c, sill.x, sill.y + 0.2, sill.z); }
        else if (T < p.off - 1.3) { faceTo(c, o.at.x, o.at.z, dt, 1.8); lookTo(c, o.at.x, o.at.y + 0.27, o.at.z); if (Math.abs(wrap(Math.atan2(o.at.x - c.at.x, o.at.z - c.at.z) - c.yaw)) < 0.3) c.lean = damp(c.lean || 0, 0.075, 2.5, dt); }
        else { spot(next, 0.8, c.off); faceTo(c, next.x, next.z, dt, 1.6); c.lean = damp(c.lean || 0, 0, 5, dt); }
        const l = c.lean || 0; c.at.x = c.down.x + Math.sin(c.yaw) * l; c.at.z = c.down.z + Math.cos(c.yaw) * l;
      }
      if (Math.abs(wrap(c.yaw - yaw0)) > 0.4 * dt) { m.pose = 'walk'; v = 0.16; }       // (its feet go round with it)
      if (T > p.off) { go(c, 'walk'); c.v = 0; }
    } else if (c.state === 'walk') {
      const o = cats.find((q) => q !== c), lead = o.state === 'walk' ? c.s - o.s : 0, past = T - BACK;      // (how far it is in front of the other)
      let want = PACE * clamp(1 - lead * 0.55, 0.72, 1.55);
      // one of them stops, and looks back at you; the other stops too, a little way on, and waits; and it runs to catch up
      if (p.looksBack ? past > 0 && past < 3.4 : past > 0 && past < 4.6 && lead > 0.55) want = 0;
      if (p.looksBack && want === 0 && c.v < 0.06 && past < 2.9) { const a = Math.atan2(me.x - c.at.x, me.z - c.at.z); c.yaw += clamp(wrap(a - Math.sign(wrap(a - c.yaw) || 1) * 1.05 - c.yaw), -1.3 * dt, 1.3 * dt); lookTo(c, me.x, me.y, me.z); }
      if (!p.looksBack && want === 0 && c.v < 0.06) lookTo(c, o.at.x, o.at.y + 0.25, o.at.z);
      c.v = damp(c.v, want, want ? 1.8 : 4, dt); v = c.v; c.s = Math.min(len - 0.5, c.s + v * dt); c.off = damp(c.off, p.lane * apart(T), 2, dt); const to = spot(next, c.s, c.off); c.at.x = next.x; c.at.z = next.z; c.at.y = damp(c.at.y, foot(c.at.x, c.at.z), 14, dt);
      if (want > 0) c.yaw += clamp(wrap(to - c.yaw) * (1 - Math.exp(-4 * dt)), -2.2 * dt, 2.2 * dt); m.pose = v > 0.05 || Math.abs(wrap(c.yaw - yaw0)) > 0.4 * dt ? 'walk' : 'stand'; if (m.pose === 'walk') v = Math.max(v, 0.16);
      const toMe = Math.hypot(me.x - c.at.x, me.z - c.at.z); if (T < BACK - 6 && toMe < 3.4 && c.s < len * 0.5) lookTo(c, me.x, me.y, me.z); tall = m.pose === 'walk' ? smooth(0, 1.5, c.t) : 0.8;
    }
    c.body.root.visible = c.state !== 'in'; if (c.state === 'in') return; if (m.pose === 'walk') m.speed = v / c.body.h.size; m.turn = clamp(dt > 0 ? wrap(c.yaw - yaw0) / dt * 0.35 : 0, -1, 1); m.look.yaw = c.look; m.look.pitch = c.lookUp; m.lash = m.pose === 'sit' ? 1.5 : 1;
    c.body.pupils(0.25); c.body.whiskers.visible = true; m.update(dt); c.tail = damp(c.tail, tall, 2.2, dt); tailUp(c, c.tail); c.body.ground(); c.body.root.position.copy(c.at); c.body.root.rotation.y = c.yaw;
    const up = c.body.under.material.uniforms; up.k.value = c.state === 'leap' ? 0 : c.state === 'sill' ? 0 : 0.8; c.body.glow.floorY.value = c.at.y;
  }

  // the light on their fur: the low sun, warm, and round the edges of them when they're against it; and a little of the sky
  function light(cam, sun, hemi) {
    key.copy(sunDir).transformDirection(cam.matrixWorldInverse); const k = clamp(sun.intensity, 0, 3); for (const c of cats) { const g = c.body.glow; g.keyDir.value.copy(key); g.keyC.value.copy(sun.color).multiplyScalar(0.34 * k); g.fillC.value.copy(hemi.color).multiplyScalar(0.10 * hemi.intensity); }
  }
  const centre = new THREE.Vector3();
  return {
    you, sill, sun: [sx, sz], cats, by, back: BACK, shade: U, clearTheWay, shadows, light,
    // what you'd be looking at: the window, till they're down; then them
    centre() { centre.set(0, 0, 0); let n = 0; for (const c of cats) if (c.state !== 'in') { const k = c.p.looksBack && c.state === 'walk' ? 0.6 : 1; centre.addScaledVector(c.at, k); n += k; } if (n) centre.multiplyScalar(1 / n); else centre.copy(sill); return centre; },
    // drawn once while all's dark, right in front of the camera, so that the picture doesn't stop when the first of them appears
    warm(cam, all, target) {
      const was = renderer.getRenderTarget(), layers = cam.layers.mask; cam.layers.set(L_OUT); cam.updateMatrixWorld();
      try {
        for (const c of cats) { c.body.root.position.set(0, -0.2, -2).applyMatrix4(cam.matrixWorld); c.body.root.visible = c.body.whiskers.visible = true; c.m.update(0.016); c.body.root.updateMatrixWorld(true); c.at.copy(c.body.root.position); c.state = 'warm'; }
        sheet.visible = true; renderer.setRenderTarget(target); renderer.render(all, cam); shadows(true);
      } finally { for (const c of cats) { c.body.root.visible = false; c.state = 'in'; } sheet.visible = false; stage.children.length = 0; renderer.setRenderTarget(was); cam.layers.mask = layers; }
    },
    update(T, dt, me) { for (const c of cats) step(c, T, dt, me); },
    // how near they are to touching: the least distance between any part of one's back and any part of the other's (about 0.24 is fur to fur)
    get gap() { const [a, b] = cats; let d = 9; for (const i of [-0.18, 0, 0.2]) for (const j of [-0.18, 0, 0.2]) d = Math.min(d, Math.hypot(a.at.x + Math.sin(a.yaw) * i - b.at.x - Math.sin(b.yaw) * j, a.at.y - b.at.y, a.at.z + Math.cos(a.yaw) * i - b.at.z - Math.cos(b.yaw) * j)); return d; },
  };
}
