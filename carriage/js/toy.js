// Carriage: the toy train in the games car. It's a toy until you lean in; then it's this train.
// Nothing in it is copied. toy-build.js makes the tin outside; behind each window the real carriage is drawn,
// with the real people in it, by a camera standing where yours would be if you were 160 times smaller (`within`,
// below: a picture drawn at 160 times the size, 160 times as far off, comes out the same, depths and all, so it
// fits the hole in the tin). The games car in the toy has a table with a toy on it: lean in to that one, and
// once you're as close to its table as you were to yours, it is yours, and you can go on (`deeper`). Going
// back out past your own table works the same way.
// It's put away whenever the games car is, and its board is painted as you come near (toy-paint.js).
import * as THREE from '../vendor/three.module.js';
import { carAt, carFront, CX, XC, XW, LEN, PITCH, CARS } from './train-measure.js';
import { buildLayout, floatingCamera, raise, trackAt, LOOP, N, RAIL } from './toy-build.js';
import { boardPicture } from './toy-paint.js';
import { TOY } from './train-cars-social.js';
import { WHO } from './cast-day.js';
import { settings } from './settings.js';
import { clamp, damp, lerp, wrap, soft } from './util.js';

const smooth = (x, a, b) => THREE.MathUtils.smoothstep(x, Math.min(a, b), Math.max(a, b)) * (a < b ? 1 : -1) + (a < b ? 0 : 1);      // 0 at a, 1 at b
// the games car; the furthest off you can be from the table, where you begin, and how near its table (in metres there) counts as being at it
const K = 12, FAR = 2.1, START = 1.15, IN = 1.6;
const PANES = 3;                                             // the layer for windows whose dark glass is half cleared: drawn last, over what's inside

const css = `
#toyPlate{position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:12;pointer-events:none;text-align:center;font:600 19px Georgia,serif;letter-spacing:.5px;color:#2a1a08;padding:9px 26px 10px;border-radius:3px;background:linear-gradient(160deg,#ecd08a,#c39a4c 45%,#e0c073 70%,#a57c34);box-shadow:0 3px 14px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,245,210,.7);opacity:0;transition:opacity .35s;max-width:min(680px,88vw)}
#toyPlate.on{opacity:1}#toyPlate small{display:block;font:italic 14px Georgia,serif;letter-spacing:0;margin-top:2px;color:#3c270c}
#toyHelp{position:fixed;left:0;right:0;bottom:24px;z-index:12;pointer-events:none;text-align:center;font:13px Georgia,serif;color:#e9ddc4;text-shadow:0 1px 4px #000,0 0 10px #000;opacity:0;transition:opacity .35s}#toyHelp.on{opacity:.9}#toyHelp b{color:#ffd98e;font-weight:600}`;

export function makeToy(A) {
  const { scene, train, renderer, post, P } = A, { root, tins, railY, map } = buildLayout(train.cars);
  const home = new THREE.Vector3(TOY.x, TOY.y, carFront(K) - TOY.u); root.position.copy(home); root.updateMatrix(); scene.add(root); root.updateMatrixWorld(true);
  // the board's picture: once the graphics card has it, the page needn't keep its own
  const picture = boardPicture(map, () => { renderer.initTexture(map); if (map.image.close) map.image.close(); else map.image.width = 0; });
  renderer.domElement.addEventListener('webglcontextrestored', picture.lost);
  const me = floatingCamera(); me.scale.setScalar(1.3); me.visible = false; scene.add(me);
  const middle = home.clone(); middle.y += 0.015;
  let on = false, k = 0, speed = 0.1, at = 1.2, level = 0, plate = null, help = null, saidAt = '', sayT = 0, leaving = 0, push = 0, float = 0;
  // the view: f, how far back along the train you're looking (real metres from the front of the locomotive); d, how far off you are; yaw, pitch
  const V = { f: 0, d: START, want: START, yaw: 0, pitch: 0.5 }, down = new Set(), eye = new THREE.Vector3(),
    aim = new THREE.Vector3(), Q = new THREE.Quaternion();
  const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

  // ---------- running ----------
  // each toy car sits with both bogies on the track; T: from the real car's place in the world to the toy's
  const pa = { x: 0, z: 0 }, pb = { x: 0, z: 0 };
  for (const t of tins) {
    t.T = new THREE.Matrix4(); t.back = new THREE.Matrix4(); t.turn = new THREE.Quaternion(); t.yaw = 0; t.dYaw = 0;
    t.near = 9; t.open = 0; t.i = tins.indexOf(t); t.zm = carFront(t.k) - LEN / 2;
  }
  function run(dt) {
    at = (at + speed * dt) % LOOP.len;
    for (const t of tins) {
      const s = at - t.i * PITCH / N; trackAt(s + 8 / N, pa); trackAt(s - 8 / N, pb);
      const yaw = Math.atan2(pa.x - pb.x, pa.z - pb.z); t.dYaw = wrap(yaw - t.yaw); t.yaw = yaw;
      t.g.position.set((pa.x + pb.x) / 2, railY - RAIL / N, (pa.z + pb.z) / 2); t.g.rotation.y = yaw; t.g.updateMatrix();
      t.g.matrixWorld.multiplyMatrices(root.matrixWorld, t.g.matrix);
      t.T.copy(t.g.matrixWorld).multiply(m4.makeTranslation(-CX, 0, -t.zm)); t.back.copy(t.T).invert(); t.turn.setFromAxisAngle(UP, yaw);
    }
  }
  run(0);
  const spot = (f, y, out) => {
    const c = clamp(Math.floor(f / PITCH), 0, tins.length - 1), t = tins[c]; return out.set(CX, y, t.zm + LEN / 2 - (f - c * PITCH)).applyMatrix4(t.T);
  };
  const carOf = () => clamp(Math.floor(V.f / PITCH), 0, tins.length - 1) + 1;
  const atTable = () => carOf() === K && Math.abs(V.f - (K - 1) * PITCH - TOY.u) < 3.4;

  // ---------- leaning in and out ----------
  function open() {
    if (on) return; if (!plate) build(); A.freeHands();
    on = true; leaving = 0; level = 0; push = 0; V.d = V.want = START; V.pitch = 0.55; V.yaw = Math.atan2(P.x - home.x, P.z - home.z); pickCar();
    down.clear(); help.classList.add('on'); saidAt = ''; helpNow(); A.play('tick');
  }
  function close() { if (!on || leaving) return; leaving = 1e-4; help.classList.remove('on'); plate.classList.remove('on'); down.clear(); A.play('tick'); }
  function done() {
    on = false; leaving = 0; level = 0; me.visible = false; train.peep.clear();
    for (const t of tins) if (t.pane) {
      t.pane.layers.set(0); t.pane.visible = true; t.pane.material.opacity = 1; t.pane.material.depthWrite = true; t.open = 0;
    }
  }
  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    [plate, help] = ['toyPlate', 'toyHelp'].map((id) => { const e = document.createElement('div'); e.id = id; document.body.appendChild(e); return e; });
    addEventListener('wheel', (e) => { if (on && !leaving) zoom(e.deltaY * (e.deltaMode === 1 ? 33 : 1) * 0.0019); }, { passive: true });
    addEventListener('keyup', (e) => down.delete(e.code)); addEventListener('blur', () => down.clear());
  }
  function helpNow() {
    help.innerHTML = `<b>mouse</b> look round &nbsp; <b>wheel</b> closer &nbsp; <b>A</b> <b>D</b> along the train &nbsp; <b>Space</b> ${roofs
      ? 'lift the roofs off' : 'put the roofs back'} &nbsp; <b>E</b> step back`;
  }
  let roofs = true, lift = 0;
  function key(e) {
    e.preventDefault(); const c = e.code;
    if (c === 'KeyE' || c === 'KeyQ' || c === 'Tab' || c === 'Backspace') { if (!e.repeat) close(); }
    else if (c === 'Space') { if (!e.repeat) { roofs = !roofs; helpNow(); A.play('clack'); } } else down.add(c);
    return true;
  }
  function mouse(e) {
    const s = 0.0034 * settings.mouse;
    if (!leaving) {
      still = 0;
      if (close1() > 0 && Math.abs(e.movementX) + Math.abs(e.movementY) > 6) sink = false;
      V.yaw -= e.movementX * s; V.pitch = clamp(V.pitch + e.movementY * s * 0.8, -0.25, 1.5);
    }
    return true;
  }
  const least = () => (atTable() ? 0 : 0.75 / N);
  function zoom(by) {
    if (V.want >= FAR && by > 0) { push += by; if (push > 0.9) V.want = FAR * 1.35; return; }       // (it takes a real push to go out past your own table)
    push = 0; V.want = clamp(V.want * Math.exp(by), least(), FAR);
  }
  // before you're close, it's whichever car is nearest you (past the luggage, and rather one with people in it), at a window with somebody near it if there's one
  function pickCar() {
    const cast = A.cast(), busy = new Set(cast ? cast.cast.map((q) => carAt(q.me.z)) : []); let bd = 1e9, c = tins[2];
    for (const t of tins) {
      if (t.k < 3) continue; const d = v3.setFromMatrixPosition(t.g.matrixWorld).distanceTo(eye) + (busy.has(t.k) ? 0 : 0.35); if (d < bd) { bd = d; c = t; }
    }
    const who = cast ? cast.cast.filter((q) => carAt(q.me.z) === c.k).map((q) => carFront(c.k) - q.me.z) : []; let u = LEN / 2, best = 1e9;
    for (const w of train.cars.find((q) => q.k === c.k).wins) {
      if (w.side < 0) continue;
      const m = (w.u0 + w.u1) / 2, d = Math.min(20, ...who.map((p) => Math.abs(p - m))) + Math.abs(m - LEN / 2) * 0.05;
      if (d < best) { best = d; u = m; }
    }
    V.f = c.i * PITCH + u;
  }

  // ---------- where the camera is ----------
  // how far the walls of the room have pushed you in; how long since you moved the mouse
  let stuck = 0, still = 0, sink = true;
  const close1 = () => smooth(Math.log(V.d), Math.log(0.8), Math.log(0.3));       // 0: looking at the whole table; 1: at a car
  function look(dt) {
    const drag = (down.has('KeyD') || down.has('ArrowRight') ? 1 : 0) - (down.has('KeyA') || down.has('ArrowLeft') ? 1 : 0), w0 = close1();
    if (down.has('KeyW') || down.has('ArrowUp')) zoom(-1.3 * dt); if (down.has('KeyS') || down.has('ArrowDown')) zoom(1.3 * dt);
    const t = tins[carOf() - 1];
    // (come up against the window, you swing round to the aisle)
    if (w0 <= 0) {
      sink = true; V.yaw += drag * dt * 1.1; still += dt;
      if (stuck > 0.12 && still > 0.5 && !drag) V.yaw += wrap(-Math.PI / 2 - V.yaw) * (1 - Math.exp(-dt * 0.9));
      if (eye.lengthSq()) pickCar(); if (V.pitch < 0.42) V.pitch = damp(V.pitch, 0.42, 1.2, dt); }
    else if (sink && roofs) {        // down to the windows as you lean in, and round to the side of it (unless you've looked elsewhere)
      const l = wrap(t.yaw + Math.PI / 2 - V.yaw), r = wrap(t.yaw - Math.PI / 2 - V.yaw), side = Math.abs(l) < Math.abs(r) + 0.3 ? l : r;
      V.pitch = damp(V.pitch, 0.14, 2.6, dt); V.yaw += side * (1 - Math.exp(-dt * 2.6)); if (V.pitch < 0.17 && Math.abs(side) < 0.12) sink = false;
    }
    if (w0 > 0 && drag) {
      const fx = Math.sin(t.yaw), fz = Math.cos(t.yaw), right = fx * Math.cos(V.yaw) - fz * Math.sin(V.yaw);
      V.f = clamp(V.f - drag * (right >= 0 ? 1 : -1) * clamp(V.d * N * 0.75, 2.2, 26) * dt, 4, (tins.length - 1) * PITCH + LEN - 0.6);
      V.want = Math.max(V.want, least());
    }
    V.yaw += t.dYaw * smooth(Math.log(V.d), Math.log(0.7), Math.log(0.25));             // (close to, you go round with it)
    V.d = Math.exp(damp(Math.log(V.d), Math.log(V.want), 6, dt)); rebase(); aimAt();
  }
  // once you're as near the little table as you were to yours, it's your table (and back out again)
  function rebase() {
    const g = tins[K - 1];
    if (atTable() && V.d * N < IN) { post.keep(); V.d *= N; V.want = Math.max(V.want * N, 1e-9); V.yaw -= g.yaw; level++; saidAt = ''; }
    else if (V.d > FAR * 1.04) { post.keep(); V.d /= N; V.want /= N; V.yaw += g.yaw; V.f = (K - 1) * PITCH + TOY.u; level--; push = 0; saidAt = ''; }
  }
  function aimAt() {
    const w = close1(); spot(V.f, 1.3, v3); aim.lerpVectors(middle, v3, w);
    if (atTable()) aim.lerp(v3.copy(middle).applyMatrix4(tins[K - 1].T), smooth(Math.log(V.d * N), Math.log(9), Math.log(2.7)));
    const c = Math.cos(V.pitch); eye.set(Math.sin(V.yaw) * c, Math.sin(V.pitch), Math.cos(V.yaw) * c).multiplyScalar(V.d).add(aim);
    if (V.d > 0.02) {
      v3.copy(eye); eye.x = clamp(eye.x, XC + 0.12, XW - 0.14); eye.y = clamp(eye.y, home.y + 0.006, 2.1);
      eye.z = clamp(eye.z, carFront(K) - 21.36, carFront(K) - 14.75); stuck = v3.distanceTo(eye);
    }
    else stuck = 0;
    Q.setFromRotationMatrix(m4.lookAt(eye, aim, UP));
  }
  let lifted = false;
  // each frame, before the camera is put anywhere
  function step(dt) {
    if (!train.visible(K) && !on) return;
    speed = damp(speed, on ? lerp(0.1, 0.022, close1()) : 0.1, 2, dt); run(dt);
    lift = damp(lift, on && !roofs ? 1 : 0, 5, dt); const off = lift > 1e-4;
    if (off || lifted) for (const t of tins) if (t.roof) { raise(t, off ? lift * 6 : 0); if (lift >= 0.96) t.roof.visible = false; }
    lifted = off;
    if (post.oldK > 0) post.oldK = Math.max(0, post.oldK - dt / 0.55);
    if (!on) { k = damp(k, 0, 6, dt); return; }
    if (leaving) {
      leaving += dt; V.want = START; V.d = Math.exp(damp(Math.log(V.d), Math.log(START), 7, dt)); aimAt();
      if (V.d > START * 0.5) k = Math.max(0, k - dt / 0.7);
      if (k <= 0) done();
    }
    else { k = Math.min(1, k + dt / 0.9); look(dt); }
    if (!on) return;
    // which cars you can see into, and how far their dark glass has cleared
    train.peep.clear();
    for (const t of tins) {
      if (!t.pane) continue;
      const c = v4.copy(k < 1 ? A.cam.position : eye).applyMatrix4(t.back), dz = Math.max(0, Math.abs(c.z - t.zm) - LEN / 2),
        dx = Math.max(0, Math.abs(c.x - CX) - 2);
      t.near = Math.hypot(dx, dz, Math.max(0, c.y - 2)) / N;
      t.open = roofs ? smooth(t.near, 0.27, 0.07) : smooth(t.near, 0.3, 0.2); if (t.open > 0) train.peep.add(t.k);
    }
    me.position.set(P.x, P.eye + Math.sin((float += dt) * 1.3) * 0.012, P.z); me.rotation.set(-P.pitch, P.yaw + Math.PI, Math.sin(float * 0.9) * 0.03);
    caption(dt);
  }
  function place(cam) {
    // (put away with its car; and painted before it's ever seen, by the worker if there's been time)
    const off = Math.abs(carAt(P.z) - K); root.visible = on || off <= 1 || train.visible(K);
    if (!picture.done) { if (root.visible) picture.finish(); else if (off <= 3) picture.start(); }
    const want = on ? clamp(V.d * 0.06, 0.0002, 0.012) : 0.012; if (Math.abs(cam.near - want) > want * 0.02) { cam.near = want; cam.updateProjectionMatrix(); }
    if (k <= 0 || !on) return; const e = soft(k); me.visible = v3.copy(cam.position).distanceTo(eye) * e > 0.4;
    cam.position.lerp(eye, e); cam.quaternion.slerp(Q, e);
  }

  // ---------- drawing the real train in it ----------
  const inner = new THREE.PerspectiveCamera(), bb = new THREE.Box3(), zones = new WeakMap(), fr = new THREE.Frustum(), ball = new THREE.Sphere();
  // which car a loose thing in the scene belongs to (0: none: lights, the world outside)
  function zone(o) {
    let z = zones.get(o);
    if (z === undefined) {
      const m = /^(?:car|use)(\d+)$/.exec(o.name); let light = false; o.traverse((q) => { if (q.isLight || q.isCamera) light = true; });
      if (m) z = +m[1];
      else if (light || o.layers.mask === 4) z = 0;
      else if (o.name === 'library books') z = 13;
      else if (o.position.lengthSq() > 1e-6) z = -1;
      else { bb.setFromObject(o); if (bb.isEmpty()) return 0; z = bb.max.z - bb.min.z > 100 ? 0 : carAt((bb.min.z + bb.max.z) / 2); }
      zones.set(o, z);
    }
    return z < 0 ? carAt(o.position.z) : z;
  }
  function within(target, main) {
    if (!on) return main();
    const cam = A.cam, all = [], hid = []; for (const o of scene.children) if (o.visible) { const z = zone(o); if (z) all.push([o, z]); }
    const only = (ok) => { for (const [o, z] of all) o.visible = ok(z); };
    only(train.close);
    for (const t of tins) if (t.pane) {
      const c = t.open <= 0; t.pane.layers.set(c ? 0 : PANES); t.pane.visible = t.open < 1;
      t.pane.material.opacity = 1 - t.open; t.pane.material.depthWrite = c;
    }
    main();
    // the cars you can see into, each from its own side of the glass
    renderer.shadowMap.autoUpdate = false;
    const lamps = train.pool.map((l) => [l.position.clone(), l.intensity]), fill = train.fill.intensity;
    fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const drops = train.drops.concat(A.room.winDrops).filter((d) => d.visible); for (const d of drops) d.visible = false;
    for (const t of tins) {
      if (!t.pane || t.open <= 0) continue;
      ball.center.copy(t.g.position).applyMatrix4(root.matrixWorld); ball.radius = 13 / N;
      if (!fr.intersectsSphere(ball)) continue;
      only((z) => z === t.k);
      if (t.k === K) for (const q of tins) if (q.pane) {
        hid.push([q.pane, q.pane.visible, q.pane.material.opacity]); q.pane.visible = true; q.pane.material.opacity = 1;
      }
      inner.position.copy(cam.position).applyMatrix4(t.back); inner.quaternion.copy(t.turn).invert().multiply(cam.quaternion);
      inner.fov = cam.fov; inner.aspect = cam.aspect; inner.near = cam.near * N; inner.far = cam.far * N;
      inner.updateProjectionMatrix(); inner.updateMatrixWorld(true);
      inner.layers.set(0); if (t.k === K) inner.layers.enable(PANES);
      v4.copy(inner.position); v4.x = clamp(v4.x, XC, XW); v4.y = clamp(v4.y, 0.5, 2);
      v4.z = clamp(v4.z, t.zm - LEN / 2, t.zm + LEN / 2); train.light(v4, (c) => c === t.k);
      // (a little brighter than it is in there, to see by)
      const more = t.k === K && atTable() ? smooth(V.d * N, 2.5, 9) : 1; train.fill.intensity = fill + 0.34 * more;
      for (const l of train.pool) { l.intensity *= 1 + 0.35 * more; l.updateMatrixWorld(true); }
      renderer.setRenderTarget(target); renderer.render(post.passes.inside, inner);
      for (const [p, v, o] of hid) { p.visible = v; p.material.opacity = o; } hid.length = 0;
    }
    for (const d of drops) d.visible = true;
    // the dark glass, part cleared, over them
    only(train.close); cam.layers.set(PANES); renderer.setRenderTarget(target); renderer.render(post.passes.panes, cam);
    train.fill.intensity = fill; train.pool.forEach((l, i) => { l.position.copy(lamps[i][0]); l.intensity = lamps[i][1]; });
    renderer.shadowMap.autoUpdate = true;
    for (const [o] of all) o.visible = true;
  }
  post.within = within;

  // ---------- the brass plate: which car it is, and who's in it ----------
  const LEVELS = { 1: 'the train on the table in the toy', '-1': 'the train that your train is a toy on' };
  function who(c) {
    const cast = A.cast(), j = A.june(), st = cast ? cast.store().p : {}, here = [], extra = [];
    if (j && carAt(j.me.z) === c) here.push('June');
    if (cast) for (const q of cast.cast) if (carAt(q.me.z) === c) (st[q.id].met ? here : extra).push(st[q.id].met ? q.name : WHO[q.id].role);
    if (carAt(P.z) === c) here.push('you'); const l = [...here, ...extra], n = l.length;
    return !n ? 'nobody in there just now' : n > 5 ? l.slice(0, 4).join(', ') + ` and ${n - 4} more` : n > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[n - 1] : l[0];
  }
  function caption(dt) {
    if ((sayT -= dt) > 0 && saidAt) return; sayT = 0.4; const w = close1(), c = carOf(); let h = '';
    if (leaving) return;
    if (w > 0.55) h = c === 1 ? 'Locomotive<small>nobody has ever seen the driver</small>' : `${CARS[c]}<small>${who(c)}</small>`;
    else if (level) {
      const n = Math.abs(level);
      h = `${LEVELS[level] || (level > 0 ? `${n} trains down` : `${n} trains up`)}<small>${level > 0 ? 'it has a table in it too' : 'somebody left it running'}</small>`;
    }
    if (h !== saidAt) { if (h) plate.innerHTML = h; plate.classList.toggle('on', !!h); saidAt = h || ' '; }
  }

  return { step, place, open, close, key, mouse, get on() { return on; }, get k() { return soft(k); }, V, tins, me,
    root,
    debug: { spot, carOf, get level() { return level; }, get speed() { return speed; }, set at(v) { at = v; },
      get at() { return at; }, set roofs(v) { roofs = v; }, aimAt, zone } };
}
