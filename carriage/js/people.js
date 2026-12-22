// Carriage: people. One person is a .person file (mesh in metres, in its bind pose, 4 bone weights a
// vertex, the skeleton's rest pose; made by carriage-dev/people/build.html from a Microsoft Rocketbox
// avatar, MIT) and a few webp textures. Here: load one, smooth it, pose it, dress it in materials made
// for skin, eyes and hair.
//
// Bones (3ds Max Biped, the "Bip01_" taken off): Pelvis, Spine, Spine1, Spine2, Neck, Head, L_/R_
// Clavicle, UpperArm, Forearm, Hand, Finger0 (thumb) .. Finger4 (little) with 1 and 2 for the joints,
// L_/R_ Thigh, Calf, Foot, Toe0; the face: LEye REye, MJaw, L/R MouthCorner, L/R Upperlip, L/R Cheek,
// L/R EyeBlinkTop/Bottom, Inner/Outer Eyebrow ... In the bind pose the person faces +z, up is +y, and
// their left is +x.
import * as THREE from '../vendor/three.module.js';

const BASE = new URL('../people/', import.meta.url).href;

// ---------- the file ----------
async function readPerson(url) {
  const buf = await (await fetch(url)).arrayBuffer(), dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x4e535250) throw new Error('not a .person file');
  const hlen = dv.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hlen)));
  const body = Math.ceil((hlen + 8) / 4) * 4, T = { Float32Array, Uint8Array, Uint16Array, Uint32Array };
  const a = {}; for (const [k, d] of Object.entries(head.attrs)) a[k] = new T[d.type](buf, body + d.offset, d.length);
  return { head, a };
}

// ---------- smoothing: PN triangles (Vlachos et al. 2001) ----------
// Every triangle becomes a curved patch through its corners, bent to meet the corner normals, cut into
// n*n smaller triangles. The low-poly outline (the top of the head, a shoulder) rounds off; nothing about
// the texture or the skinning changes. Points along an edge depend only on that edge's two corners, and
// are shared with the triangle on its other side, so no cracks open.
// Bending is not for everywhere: the face's layers (lids over eyes, lips over the mouth, the hairline over
// the forehead) sit millimetres apart and would cut through each other. `stiff(v)` names the corners
// that stay where they are; an edge bends only if both its ends may.
function tessellate(a, groups, n, skip, stiff) {
  const P = a.position, N = a.normal, UV = a.uv, SI = a.skinIndex, SW = a.skinWeight, I = a.index;
  const pos = [], nor = [], uv = [], si = [], sw = [], idx = [], outGroups = [];
  const nv0 = P.length / 3;
  for (let v = 0; v < nv0; v++) { pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); nor.push(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]); uv.push(UV[v * 2], UV[v * 2 + 1]); for (let k = 0; k < 4; k++) { si.push(SI[v * 4 + k]); sw.push(SW[v * 4 + k]); } }
  const edgeCache = new Map();
  const wts = new Map();
  const addV = (p, nn, t, cs) => {          // cs: [[vertex, weight], ...] for the skin weights
    wts.clear();
    for (const [v, w] of cs) for (let k = 0; k < 4; k++) { const b = SI[v * 4 + k], x = SW[v * 4 + k] * w; if (x > 0) wts.set(b, (wts.get(b) || 0) + x); }
    const top = [...wts].sort((p1, p2) => p2[1] - p1[1]).slice(0, 4), tot = top.reduce((s, e) => s + e[1], 0) || 1;
    // the weights must add up to exactly 255: skinning doesn't renormalise, and 256 would scale the point
    // by 1/255 from the floor, 6 mm at the head, enough to push it through a lip
    const ws = top.map((e) => Math.round(e[1] / tot * 255)); ws[0] += 255 - ws.reduce((t, w) => t + w, 0);
    for (let k = 0; k < 4; k++) { si.push(top[k] ? top[k][0] : 0); sw.push(top[k] ? ws[k] : 0); }
    const l = Math.hypot(nn[0], nn[1], nn[2]) || 1;
    pos.push(p[0], p[1], p[2]); nor.push(nn[0] / l, nn[1] / l, nn[2] / l); uv.push(t[0], t[1]);
    return pos.length / 3 - 1;
  };
  const g3 = (A, v) => [A[v * 3], A[v * 3 + 1], A[v * 3 + 2]];
  for (const g of groups) {
    const start = idx.length;
    for (let t = g.start; t < g.start + g.count; t += 3) {
      const v = [I[t], I[t + 1], I[t + 2]];
      if (skip(g) || n <= 1) { idx.push(v[0], v[1], v[2]); continue; }
      const p = v.map((x) => g3(P, x)), q = v.map((x) => g3(N, x));
      const sub = (x, y) => [x[0] - y[0], x[1] - y[1], x[2] - y[2]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
      // the control net: b[i][j] = the point 2/3 of the way from corner i toward corner j, pulled onto i's tangent plane
      const bend = v.map((x) => !stiff(x));
      const cp = (i, j) => { const w = bend[i] && bend[j] ? dot(sub(p[j], p[i]), q[i]) : 0; return [0, 1, 2].map((k) => (2 * p[i][k] + p[j][k] - w * q[i][k]) / 3); };
      const b012 = cp(0, 1), b021 = cp(1, 0), b120 = cp(1, 2), b102 = cp(2, 1), b201 = cp(2, 0), b210 = cp(0, 2);
      const E = [0, 1, 2].map((k) => (b012[k] + b021[k] + b120[k] + b102[k] + b201[k] + b210[k]) / 6), V = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3);
      const c = [0, 1, 2].map((k) => E[k] + (E[k] - V[k]) / 2);
      // the point at barycentric (r, s, u) for corners 0, 1, 2
      const at = (r, s, u) => [0, 1, 2].map((k) => p[0][k] * r * r * r + p[1][k] * s * s * s + p[2][k] * u * u * u
        + 3 * (b012[k] * r * r * s + b021[k] * r * s * s + b120[k] * s * s * u + b102[k] * s * u * u + b201[k] * u * u * r + b210[k] * u * r * r) + 6 * c[k] * r * s * u);
      const nrm = (r, s, u) => [0, 1, 2].map((k) => q[0][k] * r + q[1][k] * s + q[2][k] * u);
      const tex = (r, s, u) => [0, 1].map((k) => UV[v[0] * 2 + k] * r + UV[v[1] * 2 + k] * s + UV[v[2] * 2 + k] * u);
      // the grid: row i (0..n) from corner 0, column j along it; corners and edge points shared
      const grid = [];
      for (let i = 0; i <= n; i++) { grid.push([]); for (let j = 0; j <= i; j++) {
        const r = 1 - i / n, s = (i - j) / n, u = j / n;     // weights of corners 0, 1, 2
        let id;
        if (i === 0) id = v[0]; else if (i === n && j === 0) id = v[1]; else if (i === n && j === n) id = v[2];
        else {
          // on an edge? key it by the edge's two corners (lower first) and how far along
          const onE = i === n ? [1, 2, (j) / n] : j === 0 ? [0, 1, i / n] : j === i ? [0, 2, i / n] : null;
          if (onE) {
            const [ea, eb, f] = onE, A = v[ea], B = v[eb], key = A < B ? `${A},${B},${Math.round(f * n)}` : `${B},${A},${n - Math.round(f * n)}`;
            id = edgeCache.get(key);
            if (id === undefined) { id = addV(at(r, s, u), nrm(r, s, u), tex(r, s, u), [[v[0], r], [v[1], s], [v[2], u]]); edgeCache.set(key, id); }
          } else id = addV(at(r, s, u), nrm(r, s, u), tex(r, s, u), [[v[0], r], [v[1], s], [v[2], u]]);
        }
        grid[i].push(id);
      } }
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
        idx.push(grid[i][j], grid[i + 1][j], grid[i + 1][j + 1]);
        if (j < i) idx.push(grid[i][j], grid[i + 1][j + 1], grid[i][j + 1]);
      }
    }
    outGroups.push({ start, count: idx.length - start, mat: g.mat, part: g.part });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(sw), 4, true));
  geo.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  return { geo, groups: outGroups };
}

// ---------- materials ----------
// Skin: the surface map's red channel says where skin is. There, light wraps a little past the line
// where it would fall off, and more in red than in blue: the soft, warm edge light takes on going
// through skin. Its roughness is skin's, with a faint sheen for the down on it.
function skinWrap(mat, rough) {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = 'float skinK = 0.0;\n' + sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        #ifdef USE_ROUGHNESSMAP
          skinK = smoothstep( 0.15, 0.7, texelRoughness.r );
          roughnessFactor = mix( roughnessFactor, ${rough.toFixed(3)} - 0.12 * texelRoughness.b, skinK );
        #endif`)
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(
        'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
        `vec3 skinW = vec3( 0.55, 0.24, 0.13 ) * skinK;
         float skinNL = dot( geometryNormal, directLight.direction );
         vec3 skinIrr = clamp( ( vec3( skinNL ) + skinW ) / ( 1.0 + skinW ), 0.0, 1.0 ) * directLight.color;
         reflectedLight.directDiffuse += mix( irradiance, skinIrr, skinK ) * diffuseBRDF * ( 1.0 - F );`));
  };
  mat.customProgramCacheKey = () => 'skin' + rough;
  return mat;
}

const TL = new THREE.TextureLoader();
function tex(url, srgb) {
  return new Promise((res, rej) => TL.load(url, (t) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; res(t); }, undefined, rej));
}

// ---------- posing ----------
// A pose is a list of turns, each [bone, axis, degrees, space]: space 'w' turns about a world axis (the
// person stands in their bind frame: facing +z, up +y, their left +x), 'l' about the bone's own axis.
// Facial bones also take [bone, 'move', [x, y, z] in millimetres, in the head's frame].
function applyPose(bones, rest, pose) {
  for (const b of Object.values(bones)) { b.position.copy(rest.get(b).p); b.quaternion.copy(rest.get(b).q); }
  bones.root.updateMatrixWorld(true);
  const qa = new THREE.Quaternion(), qp = new THREE.Quaternion(), ax = new THREE.Vector3();
  for (const [name, axis, val, space] of pose) {
    const b = bones[name]; if (!b) { console.warn('no bone', name); continue; }
    if (axis === 'move') {              // a facial bone: nudge it, in millimetres along the head's axes
      ax.fromArray(val).multiplyScalar(0.001).applyQuaternion(bones.Head.getWorldQuaternion(qa)).applyQuaternion(b.parent.getWorldQuaternion(qp).invert());
      b.position.add(ax);
    } else if (space === 'l') {
      b.quaternion.multiply(qa.setFromAxisAngle(ax.set(...axis).normalize(), val * Math.PI / 180));
    } else {
      b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(qp);
      qa.setFromAxisAngle(ax.set(...axis).normalize(), val * Math.PI / 180);
      b.quaternion.premultiply(qp.clone().invert().multiply(qa).multiply(qp));           // q' = qp⁻¹·R·qp·q
    }
    b.updateMatrixWorld(true);
  }
}

// standing at ease: weight on her right leg, arms down and a little bent, hands relaxed, head a touch
// tilted, the beginning of a smile
export const STANDING = [
  ['Pelvis', [0, 0, 1], 2.5], ['Pelvis', [0, 1, 0], -4],
  ['Spine', [0, 0, 1], -1.5], ['Spine1', [0, 0, 1], -1], ['Spine2', [1, 0, 0], -2],
  ['R_Thigh', [0, 0, 1], -2.5], ['L_Thigh', [0, 0, 1], 1], ['L_Thigh', [1, 0, 0], -6], ['L_Calf', [1, 0, 0], 11], ['L_Foot', [1, 0, 0], -4], ['L_Thigh', [0, 1, 0], -9],
  ['L_UpperArm', [0, 0, 1], -54], ['R_UpperArm', [0, 0, 1], 54],
  ['L_UpperArm', [1, 0, 0], -4], ['R_UpperArm', [1, 0, 0], -6],
  ['L_Forearm', [1, 0, 0], -14], ['R_Forearm', [1, 0, 0], -18],
  ['L_Hand', [0, 1, 0], -20], ['R_Hand', [0, 1, 0], 20],
  ['Neck', [1, 0, 0], 3], ['Head', [0, 0, 1], -4], ['Head', [0, 1, 0], 6], ['Head', [1, 0, 0], -2],
];
export const FINGERS = (curl) => {
  const out = [];
  for (const s of ['L', 'R']) for (const f of [1, 2, 3, 4]) for (const j of ['', '1', '2']) out.push([`${s}_Finger${f}${j}`, [0, 0, 1], curl * (j === '' ? 0.7 : 1) * (1 + (f - 1) * 0.12), 'l']);
  for (const s of ['L', 'R']) out.push([`${s}_Finger01`, [0, 0, 1], curl * 0.4, 'l']);
  return out;
};


// ---------- animation ----------
// people/anims.bin (made by carriage-dev/people/anim-build.html from Rocketbox's clips, MIT): for each clip
// its frames at a fixed rate, the pelvis's position and every body bone's local rotation, measured down
// this skeleton. Clips are plain three.js AnimationClips, mixed with an AnimationMixer; the face isn't in
// them, so the face stays the game's own (blinks, the jaw when she talks, a smile, where her eyes go).
const animsP = {};
export function loadAnims(file = 'anims.bin') {
  return animsP[file] || (animsP[file] = (async () => {
    const buf = await (await fetch(BASE + file)).arrayBuffer(), dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x4d494e41) throw new Error('not an anims file');
    const hlen = dv.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hlen)));
    const D = new Int16Array(buf, Math.ceil((hlen + 8) / 4) * 4), out = new Map();
    for (const c of H.clips) {
      const times = Float32Array.from({ length: c.n }, (_, i) => Math.min(c.dur, i / H.fps)), tracks = [];
      c.moving.forEach((bi, k) => {
        const v = new Float32Array(c.n * 4), o = c.rot + k * c.n * 3;
        for (let f = 0; f < c.n; f++) { const x = D[o + f * 3] / 32767, y = D[o + f * 3 + 1] / 32767, z = D[o + f * 3 + 2] / 32767; v.set([x, y, z, Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z))], f * 4); }
        tracks.push(new THREE.QuaternionKeyframeTrack(H.bones[bi] + '.quaternion', times, v));
      });
      for (const [bi, x, y, z, w] of c.still) tracks.push(new THREE.QuaternionKeyframeTrack(H.bones[bi] + '.quaternion', [0], [x, y, z, w]));
      const pv = new Float32Array(c.n * 3); for (let k = 0; k < c.n * 3; k++) pv[k] = D[c.pel + k] / 1000;
      tracks.push(new THREE.VectorKeyframeTrack('Pelvis.position', times, pv));
      out.set(c.name, { clip: new THREE.AnimationClip(c.name, c.dur, tracks), speed: c.speed || 0, turn: c.turn || 0, dur: c.dur });
    }
    return out;
  })());
}

// what her face does on top of a clip: blinking, the jaw while she speaks, a smile, a frown
const FACE_SET = { smile: 0, frown: 0, talk: 0 };
function faceLayer(p, dt) {
  const B = p.bones, R = p.rest, F = p.face;
  F.t += dt;
  // put the face back to rest, then add
  for (const b of p.faceBones) { const r = R.get(b); b.position.copy(r.p); b.quaternion.copy(r.q); }
  // blink: every 2-6 s, 150 ms; a second one sometimes
  F.nextBlink -= dt; if (F.nextBlink <= 0) { F.blink = 0.16; F.nextBlink = 2 + Math.random() * 4 + (Math.random() < 0.15 ? -1.8 : 0); }
  let k = 0; if (F.blink > 0) { F.blink -= dt; const u = 1 - F.blink / 0.16; k = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI); }
  k = Math.max(k, F.sleep || 0);
  // (x across her face to her left, y up, z out of her face; the biped head's own axes are x up, y out, z to her left)
  const mv = (name, x, y, z) => { const b = B[name]; if (!b) return; p._v.set(y, z, x).multiplyScalar(0.001); b.position.add(p._v); };
  for (const s of ['L', 'R']) { mv(s + 'EyeBlinkTop', 0, -15 * k - 1.5 * F.smileK, 3 * k); mv(s + 'EyeBlinkBottom', 0, 2.5 * k + 1.2 * F.smileK, 0); }
  // the jaw: open and close with the syllables while she's speaking
  F.talkK += ((F.talking ? 1 : 0) - F.talkK) * Math.min(1, dt * 8);
  const syl = Math.max(0, Math.sin(F.t * 11.5) * 0.6 + Math.sin(F.t * 7.3 + 1) * 0.4);
  const open = F.talkK * syl * 6.5;
  if (B.MJaw) B.MJaw.quaternion.multiply(p._q.setFromAxisAngle(p._ax.set(0, 0, 1), open * Math.PI / 180));
  // smile / frown: the corners of the mouth up and out, the cheeks up; or the corners down, brows in
  F.smileK += (F.smile - F.smileK) * Math.min(1, dt * 3); F.frownK += (F.frown - F.frownK) * Math.min(1, dt * 3);
  const sm = F.smileK, fr = F.frownK;
  for (const [s, side] of [['L', 1], ['R', -1]]) {
    mv(s + 'MouthCorner', side * 1.8 * sm, 2.2 * sm - 1.8 * fr, -0.6 * sm);
    mv(s + 'Cheek', 0, 1.6 * sm, 0.4 * sm);
    mv(s + 'Upperlip', 0, 0.5 * sm, 0);
    mv(s + 'InnerEyebrow', -side * 0.9 * fr, 1.2 * F.raiseK - 1.0 * fr, 0); mv(s + 'OuterEyebrow', 0, 0.6 * F.raiseK - 0.3 * fr, 0);
  }
  F.raiseK += ((F.raise || 0) - F.raiseK) * Math.min(1, dt * 4);
}
// turn the head (some of the way) and the eyes (the rest) toward a point, after the clip
function lookLayer(p, dt) {
  const L = p.lookAt;
  L.k += ((L.target ? L.weight : 0) - L.k) * Math.min(1, dt * 3);
  if (L.k < 0.01 || !L.target) return;
  const B = p.bones; p.group.updateMatrixWorld(true);
  const head = B.Head, from = p._v.setFromMatrixPosition(head.matrixWorld), want = p._w.copy(L.target).sub(from).normalize();
  const fwd = p._u.set(0, 0, 1).transformDirection(p.group.matrixWorld).normalize();        // her body's forward
  const hf = p._t.set(0, 1, 0).transformDirection(head.matrixWorld).normalize();           // where her face points now (the biped head's +y)
  // how far round and up, limited, split between neck and head
  const yawW = Math.atan2(want.x, want.z), yawF = Math.atan2(fwd.x, fwd.z), yawH = Math.atan2(hf.x, hf.z);
  let dy = yawW - yawH; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  let rel = yawW - yawF; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
  const lim = 1.15; if (Math.abs(rel) > lim) dy -= Math.sign(rel) * (Math.abs(rel) - lim);              // past ~65° she only looks with her eyes
  const dp = Math.max(-0.45, Math.min(0.4, Math.asin(Math.max(-1, Math.min(1, want.y))) - Math.asin(Math.max(-1, Math.min(1, hf.y)))));
  const turn = (bone, yaw, pitch) => {
    bone.parent.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(p._q2);
    const rY = p._q.setFromAxisAngle(p._ax.set(0, 1, 0), yaw);
    const side = p._ax2.set(0, 1, 0).transformDirection(head.matrixWorld).cross(p._ax.set(0, 1, 0)); side.y = 0; side.normalize();      // across her face, level
    const rP = p._q3.setFromAxisAngle(side, pitch);
    const R = rY.multiply(rP);
    bone.quaternion.premultiply(p._q2.clone().invert().multiply(R).multiply(p._q2)); bone.updateMatrixWorld(true);
  };
  turn(B.Neck, dy * 0.4 * L.k, dp * 0.35 * L.k);
  turn(head, dy * 0.6 * L.k, dp * 0.65 * L.k);
}

// ---------- a person ----------
// (a person may have no hair cards, or a pair of glasses: the file's parts say which textures there are)
export async function loadPerson(id, { smooth = 3 } = {}) {
  const { head, a } = await readPerson(BASE + id + '.person'), has = (m) => head.groups.some((g) => g.mat === m);
  const T = await Promise.all([
    ...['body_color', 'head_color'].map((n) => tex(BASE + `${id}_${n}.webp`, true)),
    ...['body_normal', 'head_normal', 'body_surface', 'head_surface'].map((n) => tex(BASE + `${id}_${n}.webp`, false)),
    has('opacity') ? tex(BASE + `${id}_hair.webp`, true) : null, has('glasses') ? tex(BASE + `${id}_glasses.webp`, true) : null]);
  const [bodyC, headC, bodyN, headN, bodyS, headS, hairC, glassC] = T;
  // the head's two 86-triangle pieces are the eyes
  const groups = head.groups.map((g) => ({ ...g, part: g.part ? g.part : g.mat === 'head' && g.count === 86 * 3 ? 'eye' : g.mat === 'opacity' ? 'hair' : g.mat }));
  // the face stays exactly as modelled: its folds (lids, nostrils, the line of the lips) are meant to be
  // sharp. The file flags its vertices (bit 1); also anything moved by a bone below the head.
  const hi = head.bones.findIndex((b) => b.name === 'Head'), under = new Set();
  head.bones.forEach((b, i) => { for (let p = b.parent; p >= 0; p = head.bones[p].parent) if (p === hi) { under.add(i); break; } });
  const stiff = (v) => { if (a.flags && a.flags[v] & 1) return true; for (let k = 0; k < 4; k++) if (a.skinWeight[v * 4 + k] > 8 && under.has(a.skinIndex[v * 4 + k])) return true; return false; };
  const { geo, groups: gs } = tessellate(a, groups, smooth, (g) => g.part === 'hair' || g.part === 'glasses', stiff);
  // materials: one per part
  const mats = {
    body: skinWrap(new THREE.MeshPhysicalMaterial({ map: bodyC, normalMap: bodyN, roughnessMap: bodyS, roughness: 1, metalness: 0, sheen: 0.35, sheenRoughness: 0.75, sheenColor: new THREE.Color(0.55, 0.45, 0.4), specularIntensity: 0.6 }), 0.52),
    head: skinWrap(new THREE.MeshPhysicalMaterial({ map: headC, normalMap: headN, roughnessMap: headS, roughness: 1, metalness: 0, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color(0.6, 0.45, 0.4), specularIntensity: 0.7 }), 0.46),
    eye: new THREE.MeshPhysicalMaterial({ map: headC, roughness: 0.35, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 0.3 }),
    hair: new THREE.MeshPhysicalMaterial({ map: hairC, roughness: 0.42, metalness: 0, alphaTest: 0.35, alphaToCoverage: true, side: THREE.DoubleSide, sheen: 0.4, sheenRoughness: 0.35, sheenColor: new THREE.Color(0.35, 0.28, 0.24), specularIntensity: 0.6 }),
    glasses: new THREE.MeshPhysicalMaterial({ map: glassC, roughness: 0.25, metalness: 0.1, alphaTest: 0.5, side: THREE.DoubleSide, clearcoat: 1 }),
  };
  mats.head.normalScale.set(0.8, 0.8); mats.body.normalScale.set(0.9, 0.9);
  const order = ['body', 'head', 'eye', 'hair', 'glasses'], list = order.map((k) => mats[k]);
  for (const g of gs) geo.addGroup(g.start, g.count, order.indexOf(g.part));
  // the skeleton, in its rest (bind) pose
  const bones = {}, arr = head.bones.map((b) => { const bone = new THREE.Bone(); bone.name = b.name; bone.position.fromArray(b.p); bone.quaternion.fromArray(b.q); bones[b.name] = bone; return bone; });
  head.bones.forEach((b, i) => { if (b.parent >= 0) arr[b.parent].add(arr[i]); });
  const root = arr.find((b) => !b.parent), rest = new Map(arr.map((b) => [b, { p: b.position.clone(), q: b.quaternion.clone() }]));
  bones.root = root;
  const group = new THREE.Group(); group.add(root); root.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(arr);              // inverses from the rest pose: that is the bind pose
  const mesh = new THREE.SkinnedMesh(geo, list);
  mesh.bind(skel, new THREE.Matrix4());
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  group.add(mesh);
  const faceBones = arr.filter((b) => /Jaw|Mouth|Caninus|Nose|Eyebrow|Cheek|Lip|lip|Masseter|Blink|Tongue/.test(b.name));
  const person = { group, mesh, bones, mats, geo, rest, faceBones,
    _v: new THREE.Vector3(), _w: new THREE.Vector3(), _u: new THREE.Vector3(), _t: new THREE.Vector3(), _ax: new THREE.Vector3(), _ax2: new THREE.Vector3(), _q: new THREE.Quaternion(), _q2: new THREE.Quaternion(), _q3: new THREE.Quaternion(),
    face: { t: 0, blink: 0, nextBlink: 1.5, talking: false, talkK: 0, smile: 0, smileK: 0, frown: 0, frownK: 0, raise: 0, raiseK: 0, sleep: 0 },
    lookAt: { target: null, weight: 1, k: 0 },
    mixer: null, clips: null, current: null,
    // play a clip: cross-fades from whatever is playing. o: { fade, once, speed, at }
    play(name, o = {}) {
      if (!this.clips) return null;
      const c = this.clips.get(name); if (!c) { console.warn('no clip', name); return null; }
      const a = this.mixer.clipAction(c.clip);
      if (this.current === a && !o.restart) return a;
      a.reset(); a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once;
      a.timeScale = o.speed || 1; if (o.at) a.time = o.at * c.dur;
      a.enabled = true; a.setEffectiveWeight(1);
      const fade = o.fade ?? 0.35;
      if (this.current && fade > 0) { a.play(); this.current.crossFadeTo(a, fade, false); }
      else { this.mixer.stopAllAction(); a.play(); }
      this.current = a; this.currentName = name; return a;
    },
    clipLen(name) { const c = this.clips && this.clips.get(name); return c ? c.dur : 0; },
    clipInfo(name) { return this.clips && this.clips.get(name); },
    update(dt) {
      if (this.mixer) this.mixer.update(dt);
      faceLayer(this, dt); lookLayer(this, dt);
      if (this.lookAt.k > 0.01 && this.lookAt.target) this.look(this.lookAt.target, true);
    },
    // free what the graphics card holds for them
    dispose() { if (this.mixer) this.mixer.stopAllAction(); group.removeFromParent(); geo.dispose(); skel.dispose(); for (const m of Object.values(mats)) m.dispose(); for (const t of T) if (t) t.dispose(); },
    // sex 'm' or 'f': the cast's own clips too (anims-cast.bin), a man's version of each where there is one
    // size: a smaller body (a child's) carries its hips lower in every clip
    async animate(sex, size = 1) { this.clips = await loadAnims(); if (sex) { const c = new Map(this.clips); for (const [k, v] of await loadAnims('anims-cast.bin')) if (k.startsWith(sex + '_')) c.set(k.slice(2), v); this.clips = c; }
      if (size !== 1) { const c = new Map(); for (const [k, v] of this.clips) c.set(k, { ...v, clip: new THREE.AnimationClip(k, v.dur, v.clip.tracks.map((t) => (t.name === 'Pelvis.position' ? new THREE.VectorKeyframeTrack(t.name, t.times, t.values.map((x) => x * size)) : t))) }); this.clips = c; }
      this.mixer = new THREE.AnimationMixer(group); return this; },
    pose(p) { applyPose(bones, rest, p); },
    // turn the eyes to look at a point (world space)
    look(target) {
      for (const e of ['LEye', 'REye']) { const b = bones[e]; if (!b) continue; const r = rest.get(b);
        b.quaternion.copy(r.q); b.updateMatrixWorld(true);
        const from = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld), want = target.clone().sub(from).normalize();
        const fwd = new THREE.Vector3(0, 0, 1).transformDirection(bones.Head.matrixWorld);      // where the eyes look at rest
        const q = new THREE.Quaternion().setFromUnitVectors(fwd, want);
        const ang = 2 * Math.acos(Math.min(1, Math.abs(q.w))); if (ang > 0.5) q.slerp(new THREE.Quaternion(), 1 - 0.5 / ang);   // eyes turn at most ~30°
        const qp = b.parent.getWorldQuaternion(new THREE.Quaternion());
        b.quaternion.premultiply(qp.clone().invert().multiply(q).multiply(qp)); b.updateMatrixWorld(true);
      }
    },
    tris: geo.index.count / 3 };
  person.pose([...STANDING, ...FINGERS(9)]);
  return person;
}

// ---------- your wife, in your compartment ----------
// She stands beside the far armchair at the window table, in the table lamp's light, with room to pass
// her on the daybed side; turned a little toward the window, looking back down the compartment to
// where you come in. She doesn't move or speak (yet).
export const WIFE = { x: 0.06, z: -0.85, turn: 0.22, look: new THREE.Vector3(-0.45, 1.6, 1.55) };
export async function addWife(room) {
  const p = await loadPerson('wife');
  p.group.position.set(WIFE.x, 0, WIFE.z);
  p.group.rotation.y = WIFE.turn;                    // she faces +z in her own frame: down the compartment, toward the door
  // the head turned back toward the door, the eyes the rest of the way
  p.pose([...STANDING, ['Neck', [0, 1, 0], -7], ['Head', [0, 1, 0], -9], ...FINGERS(9)]);
  room.group.add(p.group); p.group.updateMatrixWorld(true);
  p.look(room.group.localToWorld(WIFE.look.clone()));
  // you can't walk through her
  room.solid.push([WIFE.x - 0.17, WIFE.z - 0.14, WIFE.x + 0.17, WIFE.z + 0.14]);     // (0.5 m to the daybed, and room behind her to turn for the back doorway)
  return p;
}
