// Carriage, the mice: a mouse on a skateboard: you, the one ahead of you, and the one in the slow leap. It stands side-on, back paws on the board, front paws out for balance, looking the way it's going.
// The mouse is the same one as everywhere else (mice-mouse.js), stood up; the board is a lolly stick, with beads for wheels.
// makeRider({ tint }) gives { root, update(dt, S), hit(k), thin(n) }. S is a skater (mice-skate.js), or anything with the same things in it.
// S.act is a pose laid over all that, for the tricks in the leap (mice-leap.js): { w: how much of it, 0 to 1; hands, feet: two places each, or null to leave
// one alone; board: where it's held; who: [turned x, y, z, and moved x, y, z]; square: 1 faces the way it's going; nod }. A place is measured from the mouse
// (-x the front of the board, y up, -z where its chest points), or from the board if it's { b: place }.
import * as THREE from '../vendor/three.module.js';
import { KICK } from './mice-skate.js';
import { getShapes, coat, ear, getEyes, blob, skinny, black, glint, furry, paw, limb, makeBoard } from './mice-mouse.js';

const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), soft = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]), DECK = 0.66, BIG = 1.3, SOLE = 0.085 + 0.05 * 1.9 * BIG;

// a plank, wide and long (half of each) and thick, with its ends bent up. It has rows all the way along: bend one that only has corners and the whole top lifts, and buries the paws
function plank(wide, long, thick, y = 0) {
  const at = [], uv = [], ix = [], ROWS = 56, COLS = 6, e = 0.035, straight = long - wide, w = (z) => { const a = Math.max(0, Math.abs(z) - straight); return Math.sqrt(Math.max(0, wide * wide - a * a)); }, bend = (z) => Math.max(0, Math.abs(z) - 1.35) ** 2 * 0.42;
  const strip = (line, side) => { const from = at.length / 3, n = line(0).length; for (let i = 0; i <= ROWS; i++) { const z = Math.sin((i / ROWS - 0.5) * Math.PI) * long; for (const [px, py] of line(z)) { at.push(px, y + py + bend(z), z); uv.push(side ? py : px, z); } } for (let i = 0; i < ROWS; i++) for (let j = 0; j < n - 1; j++) { const p = from + i * n + j, q = p + n; ix.push(p, q, p + 1, p + 1, q, q + 1); } };
  const across = (z, s) => Array.from({ length: COLS + 1 }, (_, j) => [s * lerp(-1, 1, j / COLS) * Math.max(0, w(z) - e), s * thick]), edge = (z, s) => [[s * Math.max(0, w(z) - e), s * thick], [s * w(z), s * (thick - e)], [s * w(z), -s * (thick - e)], [s * Math.max(0, w(z) - e), -s * thick]];
  strip((z) => across(z, 1)); strip((z) => across(z, -1)); strip((z) => edge(z, 1), true); strip((z) => edge(z, -1), true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function skateboard() {
  const g = new THREE.Group(), top = makeBoard(1.5, 4.4); top.geometry = plank(0.785, 2.235, 0.085); g.add(top);
  // painted underneath, so you can see it go round
  const under = new THREE.Mesh(plank(0.73, 2.16, 0.04, -0.08), new THREE.MeshStandardMaterial({ color: 0x1f8f8a, roughness: 0.4 })); g.add(under);
  const cheese = new THREE.Shape(); cheese.moveTo(-0.45, -0.5); cheese.lineTo(0.45, -0.5); cheese.lineTo(0, 0.75); cheese.closePath(); for (const [x, y, r] of [[0, -0.2, 0.12], [-0.2, -0.36, 0.07], [0.06, 0.22, 0.08]]) { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2); cheese.holes.push(h); }
  const c = new THREE.Mesh(new THREE.ShapeGeometry(cheese, 12), new THREE.MeshStandardMaterial({ color: 0xffc93c, roughness: 0.5, side: THREE.DoubleSide })); c.rotation.x = Math.PI / 2; c.position.y = -0.135; g.add(c);
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.8, roughness: 0.35 }), bead = new THREE.SphereGeometry(0.27, 16, 12), rod = new THREE.CylinderGeometry(0.07, 0.07, 1.15, 8); g.wheels = [];
  for (const z of [-1.25, 1.25]) {
    const r = new THREE.Mesh(rod, brass); r.rotation.z = Math.PI / 2; r.position.set(0, -0.38, z); g.add(r); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.3, 8), brass); post.position.set(0, -0.22, z); g.add(post);
    for (const x of [-0.58, 0.58]) { const w = new THREE.Mesh(bead, new THREE.MeshStandardMaterial({ color: z < 0 ? 0xd8432f : 0xf2efe6, roughness: 0.35 })); w.scale.set(0.8, 1, 1); w.position.set(x, -0.38, z); g.add(w); g.wheels.push(w); }
  }
  return g;
}

export function makeRider({ tint = 0xffffff } = {}) {
  const root = new THREE.Group(), board = skateboard(), spin = new THREE.Group(), who = new THREE.Group(), side = new THREE.Group(), fur = furry(tint), S0 = getShapes();
  spin.add(board); root.add(spin, who); who.add(side); side.rotation.y = -Math.PI / 2; who.scale.setScalar(BIG);
  // (in side: -z is where its chest points, -x is towards the front of the board)
  const trunk = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group(), look = getEyes(), wink = new THREE.Group(), shut = new THREE.Mesh(look.shut, black), ears = []; trunk.add(coat(S0.body, fur)); neck.position.set(0, 0.86, -0.36); head.add(coat(S0.head, fur)); neck.add(head); trunk.add(neck); side.add(trunk);
  wink.position.y = shut.position.y = 0.17; wink.add(new THREE.Mesh(look.black, black), new THREE.Mesh(look.glint, glint)); shut.visible = false; head.add(wink, shut, blob(skinny, 0, -0.02, -1.02, 0.062, 0.05, 0.05));
  for (const s of [-1, 1]) { const e = ear(0xffffff); e.position.set(s * 0.36, 0.46, -0.24); head.add(e); ears.push(e); }
  const w = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.2; let l = [s * 0.12, -0.07 + a * 0.12, -0.9]; for (let k = 1; k <= 5; k++) { const q = k / 5, n = [s * (0.12 + 0.75 * q), -0.07 + a * (0.12 + 0.9 * q) - 0.12 * q * q, -0.9 + 0.22 * q * q]; w.push(...l, ...n); l = n; } }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); head.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0xfff4e2, transparent: true, opacity: 0.55 })));
  const hands = [-1, 1].map(() => { const p = paw(1.3); side.add(p); return p; }), feet = [-1, 1].map(() => { const p = paw(1.9); side.add(p); return p; }), arms = hands.map(() => { const l = limb(fur); side.add(l); return l; }), legs = feet.map(() => { const l = limb(fur); side.add(l); return l; });
  const RINGS = 18, SIDES = 7, tg = new THREE.BufferGeometry(), tp = new Float32Array((RINGS + 1) * SIDES * 3), ti = []; for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES; ti.push(a, a + SIDES, b, b, a + SIDES, b + SIDES); }
  tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setIndex(ti); const tail = new THREE.Mesh(tg, skinny); side.add(tail);
  root.traverse((o) => { if (o.isMesh || o.isInstancedMesh || o.isLine) o.frustumCulled = false; });

  const now = { hip: 1.0, up: 1.2, yaw: 1.2, lean: 0, pitch: 0, tuck: 0, arms: 0, flop: 0, sway: 0, sink: 0, sinkV: 0, plant: 1, kick: 0 }, q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), joint = new THREE.Vector3(), stand = new THREE.Vector3(), sq = new THREE.Quaternion(), wq = new THREE.Quaternion(), toe = new THREE.Quaternion(), foot = new THREE.Vector3(), AX = new THREE.Vector3(1, 0, 0), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(); let t = 0, blink = 2, lastYaw = 0;
  const basis = (fwd, up) => { Y.copy(V(up)); Z.copy(V(fwd)).negate(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); return q.setFromRotationMatrix(m4.makeBasis(X, Y, Z)); };
  // the pose laid over it
  const turnE = new THREE.Euler(0, 0, 0, 'YXZ'), ms = new THREE.Matrix4(), mi = new THREE.Matrix4(), at = new THREE.Vector3();
  function pose(A, w) {
    side.updateMatrix(); who.updateMatrix(); ms.multiplyMatrices(who.matrix, side.matrix); mi.copy(ms).invert(); const b = A.board;
    if (b) {
      if (b.y) { Y.set(...b.y); Z.set(...b.z); X.crossVectors(Y, Z); sq.copy(who.quaternion).multiply(side.quaternion).multiply(q.setFromRotationMatrix(m4.makeBasis(X, Y, Z))); at.set(...b.p).applyMatrix4(ms); }
      else { sq.setFromEuler(turnE.set(...b.r)); at.set(...b.p); }
      spin.position.lerp(at, w); spin.quaternion.slerp(sq, w);
    }
    spin.updateMatrix(); const put = (o, p) => { if (!p) return; if (p.b) at.set(...p.b).applyMatrix4(spin.matrix).applyMatrix4(mi); else at.set(...p); o.position.lerp(at, w); };
    if (A.hands) hands.forEach((h, i) => put(h, A.hands[i]));
    if (A.feet) feet.forEach((h, i) => { put(h, A.feet[i]); if (A.feet[i] && A.toes) h.quaternion.slerp(sq.setFromEuler(turnE.set(A.toes, 0, 0)), w); });
    if (A.nod) neck.rotation.x += A.nod * w; if (A.head !== undefined) head.rotation.y += (A.head - head.rotation.y) * w;
  }
  const hit = (k) => { now.sinkV -= k; };
  function update(dt, S) {
    t += dt; const bail = S.mode === 'bail', flying = S.mode === 'air' || S.hopD > 0, tr = S.trick, sp = Math.hypot(...S.v), ahead = S.flip;        // ahead: 1, the front of the board goes first
    now.sinkV += (-now.sink * 190 - now.sinkV * 17) * dt; now.sink = clamp(now.sink + now.sinkV * dt, -0.5, 0.25);
    // the board: where it is, and how far round the trick is
    if (!bail) {
      root.position.copy(V(S.p)).addScaledVector(V(S.up), S.hop || 0); if (root.quaternion.lengthSq() < 0.5) root.quaternion.identity(); const to = basis(S.fwd.map((x) => x * ahead), S.up); if (now.was === 'bail') root.quaternion.copy(to); else { if (now.flipWas !== ahead && now.flipWas) root.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0)); root.quaternion.slerp(to, 1 - Math.exp(-40 * dt)); }
      spin.position.set(0, DECK, 0); spin.rotation.set(0, 0, 0); const k = tr ? tr.t / tr.T : 0, e = soft(k * 0.9 + 0.05) * 1; if (tr) { spin.rotation.order = 'YXZ'; const z = clamp((e - soft(0.05)) / (soft(0.95) - soft(0.05)), 0, 1); spin.rotation.set(tr.end * z * Math.PI * 2, tr.yaw * z * Math.PI * 2, tr.roll * z * Math.PI * 2); spin.position.y = DECK - Math.sin(z * Math.PI) * 0.35; }
      const tip = S.manual ? 0.26 - S.bal * 0.12 : S.mode === 'grind' ? (S.kind === '5-0' ? 0.24 : S.kind === 'Nosegrind' ? -0.24 : 0) : 0; now.pitch = damp(now.pitch, (flying && S.air < 0.16 && !S.vert ? 0.5 * (1 - S.air / 0.16) : tip) * ahead, 16, dt);
      if (!tr) { spin.rotation.x = now.pitch; spin.position.y = DECK + Math.abs(Math.sin(now.pitch)) * 1.25; }
      for (const b of board.wheels) b.rotation.x -= sp * ahead * dt / 0.27;
    } else { root.position.set(0, 0, 0); root.quaternion.identity(); const b = S.board; spin.position.copy(V(b.p)); spin.quaternion.setFromAxisAngle(V(b.axis), b.a).multiply(basis(b.fwd, b.up)); }
    // pushing: it turns to face the way it's going, dips on its front leg and kicks along the ground beside the board, one quick kick after another
    const pushing = S.mode === 'ground' && !flying && S.push > 0 && !S.manual, u = pushing ? 1 - S.push / KICK : 0; now.kick = damp(now.kick, pushing ? 1 : 0, pushing ? 15 : 10, dt); if (bail || flying) now.kick = damp(now.kick, 0, 25, dt); const kick = now.kick;
    const down = u > 0.25 && u < 0.7, swing = down ? 0 : ((u + 0.3) % 1) / 0.55, reach = down ? lerp(0.6, -0.95, (u - 0.25) / 0.45) : lerp(-0.95, 0.6, soft(swing)), lift = Math.sin(swing * Math.PI), beat = Math.sin((u - 0.2) * Math.PI * 2);        // reach: how far ahead the foot is. beat: 1 as it pushes, -1 as it comes through
    // the mouse
    const busy = tr ? 1 : 0, low = Math.max(S.crouch, S.grab ? 1 : 0, now.land || 0); now.tuck = damp(now.tuck, flying ? (tr ? 1 : 0.55) : 0, 14, dt); now.hip = damp(now.hip, lerp(1.1, 0.7, low), 18, dt); now.up = damp(now.up, lerp(1.22, 0.72, low), 14, dt);
    const lean = S.mode === 'grind' ? -S.bal * 0.75 : S.mode === 'ground' ? -(S.steer || 0) * 0.3 * clamp(sp / 16, 0, 1) : -S.spin * 0.03; now.lean = damp(now.lean, lean, 9, dt); now.sway = damp(now.sway, S.spin * 0.12 + (S.steer || 0) * 0.2, 5, dt); now.flop = damp(now.flop, clamp(-S.v[1] / 26, -1, 1), 7, dt); now.arms = damp(now.arms, S.mode === 'grind' || S.manual ? 1 : flying ? 0.75 : 0.25 + 0.3 * clamp(sp / 40, 0, 1), 8, dt);
    now.yaw = damp(now.yaw, bail ? 0 : (S.mode === 'grind' && S.kind === 'Boardslide' ? 0 : 1.15) * ahead, 9, dt);
    if (bail) { const b = S.body, up = S.down > 1.15 ? soft((S.down - 1.15) / 0.3) : 0; who.position.copy(V(b.p)); who.quaternion.setFromAxisAngle(V(b.axis), b.a); if (up) who.quaternion.slerp(q.identity(), up); joint.set(0, -1.25 * BIG, 0).applyQuaternion(who.quaternion); who.position.add(joint); }
    else { who.position.set(kick * 0.34, DECK + 0.06 + now.tuck * 0.28 + Math.abs(Math.sin(now.pitch)) * 1.1, -ahead * kick * 0.3); who.rotation.set(now.pitch * 0.25 - (S.manual ? S.bal * 0.35 * ahead : 0), 0, now.lean - kick * (0.13 + beat * 0.05)); }
    side.rotation.y = -Math.PI / 2 + (bail ? 0 : kick * ahead * 1.3); const A = bail ? null : S.act, aw = A ? A.w : 0;
    if (aw > 0) {
      if (A.square) side.rotation.y += Math.PI / 2 * ahead * A.square * aw;
      if (A.who) { const [a, b, g, x, y, z] = A.who; sq.setFromEuler(turnE.set(a * aw, b * aw, g * aw)); joint.set(0, 2.1, 0).applyQuaternion(sq); who.position.add(stand.set(x * aw, 2.1 - joint.y + y * aw, z * aw)); who.position.x -= joint.x; who.position.z -= joint.z; who.quaternion.premultiply(sq); }
    }
    const hipY = lerp(Math.max(0.64, now.hip + now.sink * 0.7) - (bail ? 0.1 : 0), 0.6 - beat * 0.09, kick), up = bail ? 1.1 : lerp(now.up + Math.sin(t * 5) * 0.01, 0.98 - beat * 0.07, kick), c = Math.cos(up), s = Math.sin(up); trunk.rotation.x = up; trunk.position.set(0, hipY - (0.45 * c - 0.55 * s), 0.12 - (0.45 * s + 0.55 * c)); trunk.updateMatrix();
    neck.rotation.x = -up * 0.88 + (S.grab ? 0.25 : 0); head.rotation.set(bail ? Math.sin(t * 17) * 0.2 : -now.flop * 0.12 + kick * beat * 0.08, now.yaw * (1 - kick * 0.95), now.lean * -0.5 * ahead);
    ears.forEach((e, i) => { const k = i ? 1 : -1; e.rotation.set(-0.1 + clamp(sp / 44, 0, 1) * 0.55 - now.flop * 0.6 + kick * beat * 0.3 + Math.sin(t * 29 + i) * 0.05 * clamp(sp / 30, 0, 1), -k * 0.35, -k * (0.36 + now.flop * 0.3)); });
    blink -= dt; if (blink < -0.13) blink = 1.5 + Math.random() * 4; const closed = bail && S.down > 0.1 && S.down < 1.2; wink.visible = !closed; shut.visible = closed; wink.scale.y = blink < 0 ? 0.08 : bail || flying ? 1.12 : 1;
    // back paws: on the board, or lifted while it goes round, or one of them pushing
    now.plant = bail ? 0 : tr ? damp(now.plant, 0, 30, dt) : damp(now.plant, 1, 26, dt); spin.updateMatrix(); who.updateMatrix(); wq.copy(who.quaternion).multiply(side.quaternion).invert();
    feet.forEach((f, i) => {
      const k = i ? 1 : -1, back = k === ahead; let x = k * 0.92, y = 0.3, z = 0; if (tr) y = 0.42 + Math.sin(tr.t / tr.T * Math.PI) * 0.3;
      if (bail) { x = k * 0.6 + Math.sin(t * 19 + i * 2) * 0.15; y = 0.1 + Math.cos(t * 23 + i * 3) * 0.2; z = -0.5; }
      // SOLE: from the middle of the plank to the middle of a paw standing on it
      stand.set(0.04, SOLE, k * lerp(1.2, back ? 1.2 : 0.62, kick)).applyMatrix4(spin.matrix).sub(who.position).divideScalar(BIG).applyQuaternion(wq); f.position.set(lerp(x, stand.x, now.plant), lerp(y, stand.y, now.plant), lerp(z, stand.z, now.plant));
      sq.copy(wq).multiply(spin.quaternion).multiply(side.quaternion); f.quaternion.identity().slerp(sq, now.plant);
      if (back && kick > 0.004 && !bail) {                             // the kicking one: flat on the ground as it goes back, toes last to leave, then up and through
        foot.set(1.12, 0.05 * 1.9 * BIG + lift * 0.5, -ahead * reach).sub(who.position).divideScalar(BIG).applyQuaternion(wq); f.position.lerp(foot, kick); f.position.y += kick * (1 - kick) * 2; toe.setFromAxisAngle(AX, down ? -0.35 * soft((u - 0.5) / 0.2) : -0.9 * (1 - soft(swing * 1.3)) + 0.2 * lift); f.quaternion.slerp(sq.copy(wq).multiply(side.quaternion).multiply(toe), kick);
      }
    });
    // front paws: out along the board, for balance; or down to hold it
    const wave = now.lean * 1.1; hands.forEach((h, i) => {
      const k = i ? 1 : -1, high = hipY + 0.62; let to = [k * lerp(0.42, 1.12, now.arms), high + now.arms * 0.28 + wave * k * 0.9 + now.flop * 0.35 * now.arms + Math.sin(t * 6 + i * 2) * 0.03, -0.42 + now.arms * 0.3];
      if (S.grab === 'Indy' && k === ahead) to = [k * 0.2, 0.0, -0.55]; if (S.grab === 'Nosegrab' && k === -ahead) to = [k * 1.35, 0.1, -0.25]; if (S.grab === 'Tailgrab' && k === ahead) to = [k * 1.35, 0.1, -0.25]; if (bail) to = [k * 0.95 + Math.sin(t * 21 + i) * 0.2, high + 0.3 + Math.cos(t * 18 + i * 2) * 0.3, -0.3];
      if (kick > 0.01 && !bail) { const go = beat * (k === ahead ? 1 : -1); to = [lerp(to[0], k * (0.5 - go * 0.05), kick), lerp(to[1], high - 0.02 + go * 0.16, kick), lerp(to[2], -0.5 - go * 0.3, kick)]; }
      h.position.set(...to.map((v, j) => damp(h.position.getComponent(j), v, 20, dt))); h.rotation.set(0.2, -k * now.arms * 1.1, k * 0.3); });
    if (aw > 0) pose(A, aw);
    arms.forEach((l, i) => { joint.set((i ? 1 : -1) * 0.27, 0.62, -0.28).applyMatrix4(trunk.matrix); const h = hands[i].position; l.reach(joint.toArray(), [h.x, h.y + 0.02, h.z + 0.02], 0.12); });
    legs.forEach((l, i) => { joint.set((i ? 1 : -1) * 0.33, 0.4, 0.5).applyMatrix4(trunk.matrix); const f = feet[i].position; stand.set(f.x, f.y + 0.17, f.z + 0.09).sub(joint); const far = stand.length(), LEG = lerp(1.35, 1.12, kick); if (far > LEG) { stand.multiplyScalar(LEG / far); f.set(joint.x + stand.x, joint.y + stand.y - 0.17, joint.z + stand.z - 0.09); } l.reach(joint.toArray(), [f.x, f.y + 0.17, f.z + 0.09], 0.15); });
    // the tail swings out behind it, the other way to its turns
    let x = 0, y = hipY + 0.02, z = 0.5, a = -now.sway * 1.6 + kick * Math.sin(u * Math.PI * 2) * 0.55, b = -0.35 + kick * 0.35 + now.flop * 0.5; const L = 2.4 / RINGS; for (let i = 0; i <= RINGS; i++) {
      const k = i / RINGS, r = 0.075 * (1 - k * 0.8); for (let j = 0; j < SIDES; j++) { const g = j / SIDES * Math.PI * 2, o = (i * SIDES + j) * 3; tp[o] = x + Math.cos(g) * Math.cos(a) * r; tp[o + 1] = y + Math.sin(g) * r; tp[o + 2] = z - Math.cos(g) * Math.sin(a) * r; }
      a += (Math.sin(t * 5 - k * 5) * 0.06 - now.sway * 0.06); b += 0.075 + Math.sin(t * 3.3 - k * 4) * 0.02; x += Math.sin(a) * Math.cos(b) * L; z += Math.cos(a) * Math.cos(b) * L; y += Math.sin(b) * L; }
    tg.attributes.position.needsUpdate = true; tg.computeVertexNormals(); now.was = S.mode; now.flipWas = ahead;
  }
  return { root, update, hit, head, who, thin(n) { root.traverse((o) => { if (o.isInstancedMesh) o.count = n; }); } };
}

// the soft dark patch under a mouse on a board
let dot = null; export function softDot() {
  if (dot) return dot; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.45, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); dot = new THREE.CanvasTexture(c); dot.userData.keep = true; return dot;
}
