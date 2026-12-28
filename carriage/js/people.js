// Carriage: people's bodies: their skeleton, posing, the clips they play, and their face (blinks, talking, where they look).
// Their shape, picture and material are people-look.js's.
//
// Bones (3ds Max Biped, the "Bip01_" taken off; the light bodies keep 49 of the 80): Pelvis, Spine, Spine1, Spine2, Neck,
// Head, L_/R_ Clavicle, UpperArm, Forearm, Hand, Finger0 (thumb) .. Finger4 (little) with 1 for the second joint, L_/R_ Thigh,
// Calf, Foot; the face: LEye REye, MJaw, L/R MouthCorner, L/R EyeBlinkTop/Bottom. In the bind pose the person faces +z, up is
// +y, and their left is +x.
import { bytes } from './ahead.js';
import * as THREE from '../vendor/three.module.js';
import { loadLook } from './people-look.js';
import { wrap } from './util.js';

const V3 = () => new THREE.Vector3(), Q4 = () => new THREE.Quaternion(), NONE = Q4();
const _from = V3(), _want = V3(), _fwd = V3(), _at = V3(), _size = V3(), _q = Q4(), _qp = Q4(), _back = Q4();         // (to work with, used again and again)
const toWorld = THREE.Object3D.prototype.updateMatrixWorld;
// which way a bone's parent is turned, in the world (its matrix must be up to date)
const parentTurn = (b, q) => { b.parent.matrixWorld.decompose(_at, q, _size); return q; };

const BASE = new URL('../people/', import.meta.url).href;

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
  for (const s of ['L', 'R']) for (const f of [1, 2, 3, 4]) for (const j of ['', '1']) out.push([`${s}_Finger${f}${j}`, [0, 0, 1], curl * (j === '' ? 0.7
    : 1) * (1 + (f - 1) * 0.12), 'l']);
  for (const s of ['L', 'R']) out.push([`${s}_Finger01`, [0, 0, 1], curl * 0.4, 'l']);
  return out;
};


// ---------- animation ----------
// people/anims.bin (made by carriage-dev/people/anim-build.html from Rocketbox's clips, MIT): for each clip
// its frames at a fixed rate, the pelvis's position and every body bone's local rotation, measured down
// this skeleton. Clips are plain three.js AnimationClips, mixed with an AnimationMixer; the face isn't in
// them, so the face stays the game's own (blinks, the jaw when she talks, a smile, where her eyes go).
const animsP = {};
const LEFT_OUT = /_Finger\d2|_Toe/;      // (the clips also move the fingers' last joints and the toes, which these bodies haven't got)
function loadAnims(file = 'anims.bin') {
  return animsP[file] || (animsP[file] = (async () => {
    const buf = await bytes(BASE + file), dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x4d494e41) throw new Error('not an anims file');
    const hlen = dv.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hlen)));
    const D = new Int16Array(buf, Math.ceil((hlen + 8) / 4) * 4), out = new Map();
    for (const c of H.clips) {
      const times = Float32Array.from({ length: c.n }, (_, i) => Math.min(c.dur, i / H.fps)), tracks = [];
      c.moving.forEach((bi, k) => {
        if (LEFT_OUT.test(H.bones[bi])) return;
        const v = new Float32Array(c.n * 4), o = c.rot + k * c.n * 3;
        for (let f = 0; f < c.n; f++) {
          const x = D[o + f * 3] / 32767, y = D[o + f * 3 + 1] / 32767, z = D[o + f * 3 + 2] / 32767;
          v.set([x, y, z, Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z))], f * 4);
        }
        tracks.push(new THREE.QuaternionKeyframeTrack(H.bones[bi] + '.quaternion', times, v));
      });
      for (const [bi, x, y, z, w] of c.still) if (!LEFT_OUT.test(H.bones[bi])) tracks.push(new THREE.QuaternionKeyframeTrack(H.bones[bi] + '.quaternion', [0],
        [x, y, z, w]));
      const pv = new Float32Array(c.n * 3); for (let k = 0; k < c.n * 3; k++) pv[k] = D[c.pel + k] / 1000;
      tracks.push(new THREE.VectorKeyframeTrack('Pelvis.position', times, pv));
      out.set(c.name, { clip: new THREE.AnimationClip(c.name, c.dur, tracks), speed: c.speed || 0, turn: c.turn || 0, dur: c.dur });
    }
    return out;
  })());
}

// move a bone of the face, in millimetres
// (x across her face to her left, y up, z out of her face; the biped head's own axes are x up, y out, z to her left)
function nudge(p, b, x, y, z) { if (b) b.position.add(p._v.set(y, z, x).multiplyScalar(0.001)); }
// the bones of each side of the face, by what they do
const facial = (B) => [['L', 1], ['R', -1]].map(([s, side]) => ({ side, top: B[s + 'EyeBlinkTop'], bottom: B[s + 'EyeBlinkBottom'], corner: B[s + 'MouthCorner'],
  cheek: B[s + 'Cheek'], lip: B[s + 'Upperlip'], inner: B[s + 'InnerEyebrow'], outer: B[s + 'OuterEyebrow'] }));
// what her face does on top of a clip: blinking, the jaw while she speaks, a smile, a frown
function faceLayer(p, dt) {
  const B = p.bones, R = p.rest, F = p.face;
  F.t += dt;
  // put the face back to rest, then add
  for (const b of p.faceBones) { const r = R.get(b); b.position.copy(r.p); b.quaternion.copy(r.q); }
  // blink: every 2-6 s, 150 ms; a second one sometimes
  F.nextBlink -= dt; if (F.nextBlink <= 0) { F.blink = 0.16; F.nextBlink = 2 + Math.random() * 4 + (Math.random() < 0.15 ? -1.8 : 0); }
  let k = 0; if (F.blink > 0) { F.blink -= dt; const u = 1 - F.blink / 0.16; k = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI); }
  k = Math.max(k, F.sleep || 0);
  for (const f of p.facial) { nudge(p, f.top, 0, -15 * k - 1.5 * F.smileK, 3 * k); nudge(p, f.bottom, 0, 2.5 * k + 1.2 * F.smileK, 0); }
  // the jaw: open and close with the syllables while she's speaking
  F.talkK += ((F.talking ? 1 : 0) - F.talkK) * Math.min(1, dt * 8);
  const syl = Math.max(0, Math.sin(F.t * 11.5) * 0.6 + Math.sin(F.t * 7.3 + 1) * 0.4);
  const open = F.talkK * syl * 6.5;
  if (B.MJaw) B.MJaw.quaternion.multiply(p._q.setFromAxisAngle(p._ax.set(0, 0, 1), open * Math.PI / 180));
  // smile / frown: the corners of the mouth up and out, the cheeks up; or the corners down, brows in
  F.smileK += (F.smile - F.smileK) * Math.min(1, dt * 3); F.frownK += (F.frown - F.frownK) * Math.min(1, dt * 3);
  const sm = F.smileK, fr = F.frownK;
  for (const f of p.facial) {
    nudge(p, f.corner, f.side * 1.8 * sm, 2.2 * sm - 1.8 * fr, -0.6 * sm);
    nudge(p, f.cheek, 0, 1.6 * sm, 0.4 * sm);
    nudge(p, f.lip, 0, 0.5 * sm, 0);
    nudge(p, f.inner, -f.side * 0.9 * fr, 1.2 * F.raiseK - 1.0 * fr, 0); nudge(p, f.outer, 0, 0.6 * F.raiseK - 0.3 * fr, 0);
  }
  F.raiseK += ((F.raise || 0) - F.raiseK) * Math.min(1, dt * 4);
}
// turn the neck or the head round and up
function turnHead(p, bone, yaw, pitch) {
  parentTurn(bone, p._q2);
  const rY = p._q.setFromAxisAngle(p._ax.set(0, 1, 0), yaw);
  // across her face, level
  const side = p._ax2.set(0, 1, 0).transformDirection(p.bones.Head.matrixWorld).cross(p._ax.set(0, 1, 0)); side.y = 0; side.normalize();
  const rP = p._q3.setFromAxisAngle(side, pitch);
  const R = rY.multiply(rP);
  bone.quaternion.premultiply(_back.copy(p._q2).invert().multiply(R).multiply(p._q2)); bone.updateMatrixWorld(true);
}
// turn the head (some of the way) and the eyes (the rest) toward a point, after the clip
function lookLayer(p, dt) {
  const L = p.lookAt;
  L.k += ((L.target ? L.weight : 0) - L.k) * Math.min(1, dt * 3);
  if (L.k < 0.01 || !L.target) return;
  const B = p.bones; p.matrices();
  const head = B.Head, from = p._v.setFromMatrixPosition(head.matrixWorld), want = p._w.copy(L.target).sub(from).normalize();
  const fwd = p._u.set(0, 0, 1).transformDirection(p.group.matrixWorld).normalize();        // her body's forward
  const hf = p._t.copy(p.faceWay).transformDirection(head.matrixWorld).normalize();        // where her face points now
  // how far round and up, limited, split between neck and head
  const yawW = Math.atan2(want.x, want.z), yawF = Math.atan2(fwd.x, fwd.z), yawH = Math.atan2(hf.x, hf.z);
  let dy = wrap(yawW - yawH); const rel = wrap(yawW - yawF);
  const lim = 1.15; if (Math.abs(rel) > lim) dy -= Math.sign(rel) * (Math.abs(rel) - lim);              // past ~65° she only looks with her eyes
  const dp = Math.max(-0.45, Math.min(0.4, Math.asin(Math.max(-1, Math.min(1, want.y))) - Math.asin(Math.max(-1, Math.min(1, hf.y)))));
  turnHead(p, B.Neck, dy * 0.4 * L.k, dp * 0.35 * L.k);
  turnHead(p, head, dy * 0.6 * L.k, dp * 0.65 * L.k);
}

// ---------- a person ----------
// (any number of bodies can share one look)
export const loadPerson = async (id, renderer) => personFrom(await loadLook(id, renderer));
export function personFrom(look) {
  const { head, geo, mat } = look;
  // the skeleton, in its rest (bind) pose
  const bones = {},
    arr = head.bones.map((b) => {
      const bone = new THREE.Bone(); bone.name = b.name; bone.position.fromArray(b.p); bone.quaternion.fromArray(b.q); bones[b.name] = bone;
      bone.quaternion._onChange(() => {}); return bone;          // (three.js would work out the bone's angles again at every turn; nothing asks for them)
    });
  head.bones.forEach((b, i) => { if (b.parent >= 0) arr[b.parent].add(arr[i]); });
  const root = arr.find((b) => !b.parent), rest = new Map(arr.map((b) => [b, { p: b.position.clone(), q: b.quaternion.clone() }]));
  bones.root = root;
  const group = new THREE.Group(); group.add(root); root.updateMatrixWorld(true);
  const skel = new THREE.Skeleton(arr);              // inverses from the rest pose: that is the bind pose
  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.bind(skel, new THREE.Matrix4());
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  group.add(mesh);
  // which way the face points, as the head bone has it: near its +y, but 9 degrees off (in the rest pose they face straight along +z)
  const faceWay = V3().set(0, 0, 1).applyQuaternion(bones.Head.getWorldQuaternion(Q4()).invert());
  const faceBones = arr.filter((b) => /Jaw|Mouth|Caninus|Nose|Eyebrow|Cheek|Lip|lip|Masseter|Blink|Tongue/.test(b.name));
  const person = { group, mesh, bones, mat, geo, rest, faceBones, faceWay, facial: facial(bones),
    // owed: seconds that have passed since their body last moved, while nobody could see it (whoever runs them adds to it); loosen: what must be
    // undone before the clips move on. away: they're out of sight, so nobody needs to know where their bones are
    owed: 0, loosen: null, away: false, moved: true, placed: false,
    _v: new THREE.Vector3(), _w: new THREE.Vector3(), _u: new THREE.Vector3(), _t: new THREE.Vector3(), _ax: new THREE.Vector3(), _ax2: new THREE.Vector3(),
      _q: new THREE.Quaternion(), _q2: new THREE.Quaternion(), _q3: new THREE.Quaternion(),
    face: { t: 0, blink: 0, nextBlink: 1.5, talking: false, talkK: 0, smile: 0, smileK: 0, frown: 0, frownK: 0, raise: 0, raiseK: 0, sleep: 0 },
    lookAt: { target: null, weight: 1, k: 0 },
    mixer: null, clips: null, current: null,
    // play a clip: cross-fades from whatever is playing. o: { fade, once, speed, at }
    play(name, o = {}) {
      if (!this.clips) return null;
      const c = this.clips.get(name); if (!c) { console.warn('no clip', name); return null; }
      const a = this.mixer.clipAction(c.clip);
      if (this.current === a && !o.restart) return a;
      if (this.owed > 0) { if (this.loosen) this.loosen(); this.update(0); }        // (the clip before goes as far as it should have)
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
      dt += this.owed; this.owed = 0; this.moved = true; this.placed = false;
      if (this.mixer) this.mixer.update(dt);
      faceLayer(this, dt); lookLayer(this, dt);
      const L = this.lookAt; this.look(L.k > 0.01 ? L.target : null, Math.min(1, L.k * 2));
    },
    // where each bone is in the world: worked out once after the clips have moved them (whatever turns a bone after that puts it right itself),
    // or anyhow
    matrices(anyhow) { if (anyhow || !this.placed) { toWorld.call(group, true); this.placed = true; } },
    // free what the graphics card holds for them
    dispose() {
      if (this.mixer) this.mixer.stopAllAction();
      group.removeFromParent(); geo.dispose(); skel.dispose(); mat.map.dispose(); mat.normalMap.dispose(); mat.dispose();
    },
    // sex 'm' or 'f': the cast's own clips too (anims-cast.bin), a man's version of each where there is one
    // size: a smaller body (a child's) carries its hips lower in every clip
    async animate(sex, size = 1) {
      this.clips = await loadAnims();
      if (sex) {
        const c = new Map(this.clips);
        for (const [k, v] of await loadAnims('anims-cast.bin')) if (k.startsWith(sex + '_')) c.set(k.slice(2), v);
        this.clips = c;
      }
      if (size !== 1) {
        const c = new Map();
        for (const [k, v] of this.clips) c.set(k, { ...v, clip: new THREE.AnimationClip(k, v.dur,
          v.clip.tracks.map((t) => (t.name === 'Pelvis.position' ? new THREE.VectorKeyframeTrack(t.name, t.times, t.values.map((x) => x * size)) : t))) });
        this.clips = c;
      }
      this.mixer = new THREE.AnimationMixer(group); return this; },
    pose(p) { applyPose(bones, rest, p); this.moved = true; this.placed = false; },
    // turn the eyes to look at a point (world space), some of the way (0 to 1) or all of it; with nothing to look at they're straight ahead
    look(target, part = 1) {
      for (const e of ['LEye', 'REye']) { const b = bones[e]; if (!b) continue; b.quaternion.copy(rest.get(b).q); if (!target) continue;
        b.updateMatrixWorld(true);
        const from = _from.setFromMatrixPosition(b.matrixWorld), want = _want.copy(target).sub(from).normalize();
        const fwd = _fwd.set(1, 0, 0).transformDirection(b.matrixWorld);               // where it looks at rest: along its own +x
        const q = _q.setFromUnitVectors(fwd, want);
        const ang = 2 * Math.acos(Math.min(1, Math.abs(q.w))); if (ang > 0.5) q.slerp(NONE, 1 - 0.5 / ang);   // eyes turn at most ~30°
        if (part < 1) q.slerp(NONE, 1 - part);
        const qp = parentTurn(b, _qp);
        b.quaternion.premultiply(_back.copy(qp).invert().multiply(q).multiply(qp)); b.updateMatrixWorld(true);
      }
    },
    tris: geo.index.count / 3 };
  // the scene works out where everything in it is each time it's drawn. A body has fifty bones, so one that's out of sight, or that hasn't moved
  // since the last time, is left as it was. It says whether it did anything (passes.js: does the shadow need drawing again?)
  const wasAt = V3(), wasTurned = Q4(), wasSize = V3();
  group.updateMatrixWorld = function (force) {
    if (person.away && !this.visible) return false;
    if (!person.moved && wasAt.equals(this.position) && wasTurned.equals(this.quaternion) && wasSize.equals(this.scale)) return false;
    person.moved = false; wasAt.copy(this.position); wasTurned.copy(this.quaternion); wasSize.copy(this.scale); toWorld.call(this, force);
    return true;
  };
  person.pose([...STANDING, ...FINGERS(9)]);
  return person;
}
