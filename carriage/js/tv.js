// Carriage: the games car's console as you use it: its TV, the pad, the discs beside it, and sitting down to play.
// How they're made, and the console itself (an emulator in a page of its own), are in ps1.js.
import * as THREE from '../vendor/three.module.js';
import { PS1, PSKEY, DISCS, buildTV, buildConsole, buildPad, buildCable, buildDiscCase } from './ps1.js';
import { carAt } from './train-measure.js';
import { clamp, damp, lerp, wrap } from './util.js';

const LED = { on: null, off: null };
const led = (on) => (on ? LED.on || (LED.on = new THREE.MeshStandardMaterial({ color: 0x40ff60, emissive: 0x30ff50, emissiveIntensity: 2 }))
  : LED.off || (LED.off = new THREE.MeshStandardMaterial({ color: 0x102010, roughness: 0.4 })));
const mid = new THREE.Vector3();

// A: { scene, train, cam, P, toast, sfx, help, sitDown, standUp, collide, handsFree() }
export function makeTV({ scene, train, cam, P, toast, sfx, help, sitDown, standUp, collide, handsFree }) {
  const T = train.tv, zu = (u) => T.z - (u - 11.2);          // z a little further along the car, in its own measure u
  const ps = new PS1();
  // on: you're sitting at it. k: how far you've settled to it; want: how far the wheel has asked to lean in (0 to 1); zoom: how far you have
  const PSM = { on: false, k: 0, want: 0, zoom: 0 };
  const place = (o, x, y, z, yaw) => { o.position.set(x, y, z); o.rotation.y = yaw; scene.add(o); return o; };
  const set = place(buildTV(ps.tex), T.x, T.top, T.z, T.face), box = place(buildConsole(), T.x + 0.02, T.top, zu(11.66), T.face),
    pad = place(buildPad(), 1.02, T.top, zu(11.99), T.face + 0.5);
  scene.add(buildCable([[1.04, 0.022, 11.72], [1.0, 0.008, 11.76], [0.985, 0.003, 11.86], [1.0, 0.004, 11.94], [1.03, 0.012, 11.965]]
    .map(([x, y, u]) => new THREE.Vector3(x, T.top + y, zu(u)))));
  // the discs, lying in a row on the shelf the other side of the TV, each a little askew
  const discs = DISCS.map((d, i) => place(buildDiscCase(d), T.x + 0.01, T.top, zu(10.86 - i * 0.165), T.face + [0.04, -0.06, 0.03][i % 3]));
  const all = [set, box, pad, ...discs], screen = set.userData.screen;
  ps.onDisc = () => help();
  ps.onCardSaved = () => toast('saved to the memory card');

  // an unseen box round its armchair, to aim at (the chair itself is part of the car's merged meshes)
  const chair = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.1, 0.74), new THREE.MeshBasicMaterial({ visible: false }));
  chair.position.set(T.seat.near.x, 0.55, T.seat.near.z); scene.add(chair);

  // ---------- using it ----------
  // sit in the armchair in front of it, and the keys go to the game until you get up
  function sit() {
    if (!handsFree()) return;
    sitDown(T.seat); PSM.on = true; ps.boot(); help();
    if (!ps.ready) toast('the console is warming up', 'a moment while it starts');
  }
  function leave() {
    ps.releaseAll(); ps.cardStore(); PSM.on = false; standUp();
    P.x = T.seat.eye.x - 0.5; collide();            // up and out behind the armchair, into the aisle
    help();
  }
  function insertDisc(i) {
    ps.insert(i); sfx('cartin'); help();
    toast(`${DISCS[i].title} goes in`, 'the console starts again');
  }
  function acts() {
    const play = { label: () => (P.mode === 'sit' ? null : `play ${ps.discInfo.title} on the console`), use: sit };
    return [{ ...play, obj: set, reach: 2.6 }, { ...play, obj: chair, reach: 1.9 },
      // the disc cases beside the TV: E on one that isn't in puts it in (the console starts again on it)
      ...discs.map((o, i) => ({ obj: o, reach: 1.9,
        label: () => (P.mode === 'sit' || ps.disc === i ? null : `put ${DISCS[i].title} in the console`), use: () => insertDisc(i) }))];
  }
  function key(code) {
    if (code === 'KeyQ' || code === 'Space') leave();             // (not E: it's one of the pad's buttons)
    else if (PSKEY[code]) ps.press(PSKEY[code], true);
  }
  const takes = (code) => code in PSKEY || code === 'KeyQ' || code === 'Space';
  function keyUp(code) { if (PSKEY[code]) ps.press(PSKEY[code], false); }
  function wheel(e) { PSM.want = clamp(PSM.want - e.deltaY * (e.deltaMode === 1 ? 33 : 1) * 0.0012, 0, 1); }

  // ---------- leaning in to it ----------
  const lean = () => PSM.zoom * PSM.k;                  // 0 as you sat down, 1 with the screen filling the view
  // the angle of view that its picture just fills (it stops short of the edge of the glass), whatever the shape of the window
  function fill() {
    const g = screen.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, d = screen.getWorldPosition(mid).distanceTo(cam.position);
    return 2 * THREE.MathUtils.radToDeg(Math.atan(Math.max(b.max.y - b.min.y, (b.max.x - b.min.x) / cam.aspect) * 0.435 / d));
  }
  const fov = () => lerp(52 - PSM.k * 17, Math.min(35, fill()), lean());
  // the way you're looking, turned towards the middle of the screen as you lean in
  function aim(yaw, pitch) {
    const z = lean(); if (z <= 0.001) return [yaw, pitch];
    screen.getWorldPosition(mid).sub(cam.position);
    return [yaw + wrap(Math.atan2(-mid.x, -mid.z) - yaw) * z, pitch + (Math.atan2(mid.y, Math.hypot(mid.x, mid.z)) - pitch) * z];
  }

  // ---------- each frame: it loads as you come near, runs while you're in its car or can see its screen, and is louder as you get close ----------
  // from the cars either side, whether the screen could be in view: you're in front of the glass, and facing it
  const glass = new THREE.Sphere(new THREE.Vector3(), 0.7), out = new THREE.Vector3(), eye = new THREE.Frustum(), pv = new THREE.Matrix4();
  function inView() {
    screen.getWorldPosition(glass.center); screen.getWorldDirection(out);
    if (out.dot(mid.subVectors(cam.position, glass.center)) < -0.05) return false;
    return eye.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsSphere(glass);
  }
  // (just started, it's given a few seconds wherever you are, to settle the size of its picture. unseen: seconds since it was
  // last wanted, so a glance away doesn't stop it)
  let unseen = 0, said = '';
  const wanted = () => PSM.on || carAt(P.z) === 12 || train.peep.has(12) || !(ps.age > 200) || inView();
  function step(dt, t, started) {
    const near = train.visible(12); for (const o of all) o.visible = near;
    if (near && started && ps.state === 'off') ps.boot();
    unseen = wanted() ? 0 : unseen + dt;
    ps.update(near && started && unseen < 1.5, Math.hypot(P.x - set.position.x, P.z - set.position.z));
    if (PSM.on && ps.reading !== said) { said = ps.reading; help(); }          // (how far the disc has come, while you sit there)
    const u = screen.material.uniforms, on = ps.state === 'loading' || ps.state === 'on';
    u.power.value = on ? 1 : 0; u.live.value = damp(u.live.value, ps.ready ? 1 : 0, 3, dt); u.time.value = t;
    set.userData.led.material = box.userData.led.material = led(on);
    PSM.k = damp(PSM.k, PSM.on && P.sit >= 1 ? 1 : 0, 3, dt); PSM.zoom = damp(PSM.zoom, PSM.want, 7, dt);
  }
  return { ps, PSM, get on() { return PSM.on; }, acts, sit, leave, key, takes, keyUp, wheel, lean, aim, fov, step,
    helpNow: () => ps.reading || ps.discInfo.help + ' &nbsp; <b>wheel</b> zoom' };
}
