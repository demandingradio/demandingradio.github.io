// Carriage: a first-class compartment on a train that never stops, and a Game Boy to play.
import * as THREE from '../vendor/three.module.js';
import './cells.js';
import { buildRoom, ROOM, WINDOWS, SILL, WTOP } from './room.js';
import { buildWorld, loadGround, loadTrees } from './world.js';
import { buildTrain, carAt, CX, PITCH } from './train.js';
import { loadSky } from './sky.js';
import { buildHandheld, buildCart, buildCase, CARTS, CART_IN, CART_OUT, Emu } from './gameboy.js';
import { Sound } from './audio.js';
import { PS1, PSKEY, DISCS, buildTV, buildConsole, buildPad, buildCable, buildDiscCase } from './ps1.js';
import { Post } from './post.js';
import { Library } from './library.js';
import { makeJune } from './june.js';
import { makeCast, castFurniture } from './cast.js';
import { buildUse } from './use.js';
import { Weather, WX_U, STATES } from './weather.js';
import { clamp, damp, lerp } from './util.js';

const $ = (id) => document.getElementById(id);
const status = (s) => { $('loadmsg').textContent = s + '…'; };
// wait for the next frame, or a moment if the tab is in the background (frames stop there)
const nextFrame = () => new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(go); setTimeout(go, 120); });

// ---------- renderer, cameras ----------
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(52, 1, 0.012, 40); cam.rotation.order = 'YXZ';
const farCam = new THREE.PerspectiveCamera(52, 1, 0.5, 16000); farCam.rotation.order = 'YXZ';
scene.add(cam);
const post = new Post(renderer);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  cam.aspect = farCam.aspect = w / h; cam.updateProjectionMatrix(); farCam.updateProjectionMatrix();
  post.setSize(w, h, renderer.getPixelRatio());
}
addEventListener('resize', resize);

// the layers: 0 the compartment, 1 things in your hands, 2 the world outside
const L_ROOM = 0, L_HAND = 1, L_OUT = 2;
function setLayer(o, l) { o.traverse((m) => m.layers.set(l)); }

let room, train, world, gb, cartObjs = [], caseObj, emu, snd, roms = {};
let use = null;          // everything else on the train you can use: doors, blinds, seats, food, games (use.js)
let lib = null;          // the library car's books (library.js): lib.reading while one is open in your hands
let cast = null;         // the crew and the pianist (cast.js)
let wife = null;         // your wife, June, who keeps her own day on the train (june.js)
let inTunnel = 0;
// the games car's console: ps runs the emulator; PSM.on while you sit at its TV
let ps = null, tvObj = null, conObj = null, discObjs = []; const PSM = { on: false, k: 0 };
const ledMats = {}; const ledOnMat = () => ledMats.on || (ledMats.on = new THREE.MeshStandardMaterial({ color: 0x40ff60, emissive: 0x30ff50, emissiveIntensity: 2 })); const ledOffMat = () => ledMats.off || (ledMats.off = new THREE.MeshStandardMaterial({ color: 0x102010, roughness: 0.4 }));
const tmpM = new THREE.Matrix4(), tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();

// ---------- the interior's reflections: a rough model of the room, lit as it is now ----------
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
const envMats = {};
function buildEnvRoom() {
  const mk = (k, c) => (envMats[k] = new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide }));
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 5.2), [mk('wallR', 0x40200c), mk('wallL', 0x40200c), mk('ceil', 0xd9cdb0), mk('floor', 0x401010), mk('end1', 0x40200c), mk('end2', 0x40200c)]);
  b.position.y = 1.2; envScene.add(b);
  for (const w of WINDOWS) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w.z1 - w.z0, WTOP - SILL), mk('win' + w.z0, 0xffffff)); p.material.side = THREE.DoubleSide; p.rotation.y = -Math.PI / 2; p.position.set(1.28, (SILL + WTOP) / 2, (w.z0 + w.z1) / 2); envScene.add(p); }
  for (const z of [-0.4, 1.6]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), mk('dome' + z, 0xffffff)); d.material.side = THREE.DoubleSide; d.rotation.x = Math.PI / 2; d.position.set(0, 2.35, z); envScene.add(d); }
  const lp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), mk('lamp', 0xffffff)); lp.material.side = THREE.FrontSide; lp.position.set(1.17, 1.02, 0.02); envScene.add(lp);
}
let envRT = null, envAt = -99, glassMat = null;
const envOwn = new Set();
function refreshEnv(day, sky, tunnel) {
  const L = room.lights, lampK = L.lamp ? 1 : 0, ceilK = L.ceiling ? 1 : 0;
  const bounce = 0.04 + day * 0.35 * (1 - tunnel) + ceilK * 0.12 + lampK * 0.05;
  const wall = new THREE.Color(0.30, 0.15, 0.07).multiplyScalar(bounce);
  for (const k of ['wallR', 'wallL', 'end1', 'end2']) envMats[k].color.copy(wall);
  envMats.ceil.color.setRGB(0.8, 0.74, 0.6).multiplyScalar(bounce);
  envMats.floor.color.setRGB(0.25, 0.05, 0.05).multiplyScalar(bounce);
  for (const w of WINDOWS) envMats['win' + w.z0].color.copy(sky).multiplyScalar(1.6 * (1 - tunnel) + 0.02);
  for (const z of [-0.4, 1.6]) envMats['dome' + z].color.setRGB(3, 2.4, 1.6).multiplyScalar(ceilK);
  envMats.lamp.color.setRGB(3, 2, 1).multiplyScalar(lampK);
  const rt = pmrem.fromScene(envScene, 0.03);
  scene.environment = rt.texture;
  // materials that ask for a stronger or weaker reflection need the map set on themselves
  for (const mat of envOwn) mat.envMap = rt.texture;
  if (envRT) envRT.dispose(); envRT = rt;
}

// ---------- player ----------
const P = { x: -0.45, z: 1.55, yaw: -0.65, pitch: -0.12, eye: 1.62, mode: 'walk', seat: null, bob: 0, stepAcc: 0, sit: 0, sitFrom: null };
const keys = new Set();
// the weather: changes by itself; ?weather=rain (or snow, fog, overcast, cloudy, fair, clear, drizzle) starts in it
const wqs = new URLSearchParams(location.search).get('weather');
const weather = new Weather(STATES[wqs] ? wqs : 'fair');
let locked = false, started = false, hours = 16.7, travelAbs = 0, speed = 31, speedHold = null, zoom = 0.13, holdK = 0;
const view = { x: 0, y: 0 };              // small hand sway from the mouse while holding
// the handheld's state
const G = { at: 'table', power: 0, cart: 0, swap: null, pressed: new Set() };
// each cart: where it is ('case' slot, 'gb' in, 'out' above the slot, 'line' in your hand to choose)
const C = [];

function camLocal(x, y, z, rx = 0, ry = 0, rz = 0) {
  tmpQ.setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), tmpQ.clone(), new THREE.Vector3(1, 1, 1)).premultiply(cam.matrixWorld);
}
function gbTarget() {
  if (G.at === 'table') return room.ANCH.gbTable;
  if (G.at === 'back') return camLocal(0, 0.042 + view.y * 0.01, -0.3, 0.2, Math.PI + 0.3, 0);
  return camLocal(view.x * 0.012, -0.024 + (zoom - 0.13) * 0.15 + view.y * 0.008, -zoom, 0.05 + view.y * 0.05, -view.x * 0.08, 0);
}
function cartTarget(i) {
  const c = C[i];
  if (c.where === 'gb') return tmpM.copy(gb.matrixWorld).multiply(CART_IN).clone();
  if (c.where === 'out') return tmpM.copy(gb.matrixWorld).multiply(CART_OUT).clone();
  if (c.where === 'line') {
    const n = C.length, j = c.line, chosen = G.swap && G.swap.pick === i;
    return camLocal((j - (n - 1) / 2) * 0.075, -0.052 + (chosen ? 0.016 : 0), chosen ? -0.21 : -0.225, -0.15, 0, chosen ? 0 : 0.04 * (j - (n - 1) / 2));
  }
  caseObj.updateMatrixWorld();
  return tmpM.copy(caseObj.matrixWorld).multiply(caseObj.userData.slots[c.slot]).clone();
}
function inHand(o) { return o === 'hand' || o === 'back' || o === 'line'; }
const fp = new THREE.Vector3(), fq = new THREE.Quaternion(), fs = new THREE.Vector3();
function follow(obj, target, k, dt) {
  target.decompose(fp, fq, fs);
  if (obj.userData.lock) { obj.position.copy(fp); obj.quaternion.copy(fq); return true; }
  const a = 1 - Math.exp(-k * dt);
  obj.position.lerp(fp, a); obj.quaternion.slerp(fq, a);
  const done = obj.position.distanceTo(fp) < 0.0015 && obj.quaternion.angleTo(fq) < 0.01;
  if (done) obj.userData.lock = true;
  return done;
}
function unlock(o) { o.userData.lock = false; }

// ---------- interaction ----------
const ray = new THREE.Raycaster(); ray.layers.enableAll();
const actMap = new Map();
let acts = [], focus = null;
function registerActs() {
  acts = [...room.act];
  // seats: an invisible box round each, a little larger than the furniture
  for (const s of room.seats) {
    const big = s.name === 'daybed';
    const m = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.8 : 0.74, 1.1, big ? 0.7 : 0.74), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.copy(s.near); m.position.y = 0.55; if (big) m.position.x += 0.02;
    scene.add(m);
    acts.push({ obj: m, reach: 1.9, label: () => P.mode === 'sit' ? null : (s.name === 'daybed' ? 'sit on the daybed' : 'sit in the armchair'), use: () => sitDown(s) });
  }
  if (tvObj) {
    const tvAct = { label: () => P.mode === 'sit' ? null : `play ${ps.discInfo.title} on the console`, use: () => sitTV() };
    // the TV, and an invisible box round its armchair (the chair itself is part of the car's merged meshes)
    const seat = train.tv.seat, chairBox = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.1, 0.74), new THREE.MeshBasicMaterial({ visible: false }));
    chairBox.position.set(seat.near.x, 0.55, seat.near.z); scene.add(chairBox);
    acts.push({ ...tvAct, obj: tvObj, reach: 2.6 }, { ...tvAct, obj: chairBox, reach: 1.9 });
    // the two disc cases beside the TV: E on the one that isn't in puts it in (the console starts again on it)
    discObjs.forEach((o, i) => acts.push({ obj: o, reach: 1.9, label: () => P.mode === 'sit' || ps.disc === i ? null : `put ${DISCS[i].title} in the console`, use: () => insertDisc(i) }));
  }
  if (lib) acts.push(...lib.acts);
  if (use) acts.push(...use.acts);
  if (wife) acts.push(wife.act);
  if (cast) acts.push(...cast.acts());
  acts.push({ obj: gb, reach: 1.6, label: () => G.at === 'table' ? 'pick up the Game Boy' : null, use: () => pickUp() });
  C.forEach((c, i) => acts.push({ obj: c.obj, reach: 1.7, label: () => {
    if (G.at !== 'table' || G.swap) return null;
    return c.where === 'gb' ? null : `put ${c.def.title} in the Game Boy`;
  }, use: () => swapOnTable(i) }));
  actMap.clear();
  for (const a of acts) { actMap.set(a.obj, a); if (a.extra) for (const e of a.extra) actMap.set(e, a); }
}
function findAct() {
  ray.setFromCamera({ x: 0, y: 0 }, cam); ray.far = 2.2;
  const hits = ray.intersectObjects([room.group, gb, caseObj, ...C.map((c) => c.obj), ...acts.filter((a) => !a.obj.parent || a.obj.parent === scene).map((a) => a.obj), ...(use ? use.targets() : [])], true);
  for (const h of hits) {
    let o = h.object;
    while (o && !actMap.has(o)) o = o.parent;
    if (h.object.material && h.object.material.transparent && (h.object.material.opacity < 0.3 || h.object.material.blending === THREE.AdditiveBlending) && !o) continue;   // look through glass (but not a glass you can pick up)
    if (o) { const a = actMap.get(o); if (a.pick) a.pick(h); if (h.distance <= a.reach && !(a.occl && use.occluded(h.point)) && a.label()) return a; }
    // seats' boxes are invisible: let a hit on furniture fall through to the box behind it
    if (!h.object.material || h.object.material.visible !== false) { if (!o) { const box = hits.find((q) => actMap.has(q.object) && q.distance - h.distance < 0.5); if (box) { const a = actMap.get(box.object); if (box.distance <= a.reach && a.label()) return a; } return null; } }
  }
  return null;
}

// ---------- doing things ----------
function toast(text, sub) { const t = $('toast'); t.innerHTML = text + (sub ? `<small>${sub}</small>` : ''); t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); }
function sitDown(s) { P.mode = 'sit'; P.seat = s; P.sitFrom = { x: P.x, z: P.z, eye: P.eye, yaw: P.yaw, pitch: P.pitch }; P.sit = 0; snd && snd.sfx('sit'); }
function standUp() {
  if (P.mode !== 'sit') return;
  const s = P.seat; P.mode = 'walk';
  // stand up a step in front of the seat
  const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);
  if (s.stand) { P.x = s.stand.x; P.z = s.stand.z; } else { P.x = s.eye.x + fx * 0.45; P.z = s.eye.z + fz * 0.45; }       // (a machine or a bed says where you get off)
  P.eye = s.eye.y; collide();
  P.seat = null; snd && snd.sfx('sit');
}
function pickUp() {
  if (use) use.freeHands();
  G.at = 'hand'; unlock(gb); setLayer(gb, L_HAND);
  for (const c of C) if (c.where === 'gb') setLayer(c.obj, L_HAND);
  snd && snd.sfx('pickup'); updateHelp();
}
function putDown() {
  if (G.swap) return;
  G.at = 'table'; unlock(gb); snd && snd.sfx('pickup'); updateHelp();
}
function power(on) {
  G.power = on ? 1 : 0;
  gb.userData.sm.uniforms.power.value = G.power;
  gb.userData.led.material.color.set(on ? 0xff2a10 : 0x220000);
  gb.userData.sw.position.x = on ? -0.024 : -0.03;
  snd && snd.sfx('power');
  if (!on) emu.eject();
  else { const c = C[G.cart]; try { emu.insert(c.def, roms[c.def.id]); } catch (err) { console.error(err); toast('The Game Boy won\'t start.', err.message); G.power = 0; } }
}
// the console: sit in the armchair in front of its TV, and the keys go to the game until you get up
function sitTV() {
  if (G.at !== 'table' || !train.tv) return;
  sitDown(train.tv.seat); PSM.on = true; ps.boot(); updateHelp();
  if (!ps.ready) toast('the console is warming up', 'a moment while it starts');
}
function insertDisc(i) {
  ps.insert(i); snd && snd.sfx('cartin'); updateHelp();
  toast(`${DISCS[i].title} goes in`, 'the console starts again');
}
function leaveTV() {
  ps.releaseAll(); ps.cardStore(); PSM.on = false; standUp();
  P.x = train.tv.seat.eye.x - 0.5; collide();            // up and out behind the armchair, into the aisle
  updateHelp();
}
// in your hands: turn it round, slide the cartridge out, choose, slide one in, turn back
function startSwap() {
  if (G.swap || G.at !== 'hand' || C.length < 2) { if (C.length < 2) toast('only one cartridge so far'); return; }
  G.swap = { phase: 'out', t: 0, pick: G.cart, from: G.cart };
  power(false); G.at = 'back'; unlock(gb);
  snd.sfx('cartout');
  updateHelp();
}
function swapStep(dt) {
  const S = G.swap; if (!S) return;
  S.t += dt;
  if (S.onTable) return swapTableStep(dt);
  if (S.phase === 'out' && S.t > 0.45) { C[S.from].where = 'out'; unlock(C[S.from].obj); S.phase = 'lift'; S.t = 0; }
  else if (S.phase === 'lift' && S.t > 0.5) {
    C.forEach((c, i) => { c.where = 'line'; c.line = i; unlock(c.obj); setLayer(c.obj, L_HAND); });
    S.phase = 'choose'; S.t = 0; updateHelp();
  } else if (S.phase === 'in' && S.t > 0.55) {
    C[S.pick].where = 'gb'; unlock(C[S.pick].obj); S.phase = 'seat'; S.t = 0; snd.sfx('cartin');
  } else if (S.phase === 'seat' && S.t > 0.45) {
    G.at = 'hand'; unlock(gb); S.phase = 'turn'; S.t = 0;
  } else if (S.phase === 'turn' && S.t > 0.5) {
    G.cart = S.pick; power(true); G.swap = null; updateHelp();
  }
}
function chooseCart(dir) { const S = G.swap; if (!S || S.phase !== 'choose') return; S.pick = (S.pick + dir + C.length) % C.length; C.forEach((c) => unlock(c.obj)); snd.sfx('click'); }
function confirmCart() {
  const S = G.swap; if (!S || S.phase !== 'choose') return;
  C.forEach((c, i) => { unlock(c.obj); if (i !== S.pick) { c.where = 'case'; } });
  C[S.pick].where = 'out'; S.phase = 'in'; S.t = 0; updateHelp();
}
// on the table: you swap the cartridge without picking the handheld up
function swapOnTable(i) {
  if (G.swap || i === G.cart) return;
  G.swap = { onTable: true, phase: 'out', t: 0, pick: i, from: G.cart };
  power(false); C[G.cart].where = 'out'; unlock(C[G.cart].obj); snd.sfx('cartout');
}
function swapTableStep() {
  const S = G.swap;
  if (S.phase === 'out' && S.t > 0.6) { C[S.from].where = 'case'; unlock(C[S.from].obj); C[S.pick].where = 'out'; unlock(C[S.pick].obj); S.phase = 'in'; S.t = 0; }
  else if (S.phase === 'in' && S.t > 0.9) { C[S.pick].where = 'gb'; unlock(C[S.pick].obj); S.phase = 'seat'; S.t = 0; snd.sfx('cartin'); }
  else if (S.phase === 'seat' && S.t > 0.5) { G.cart = S.pick; power(true); G.swap = null; }
}

// ---------- input ----------
const GBKEY = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', KeyX: 'A', KeyK: 'A', Space: 'A', KeyZ: 'B', KeyJ: 'B', Enter: 'start', Backspace: 'select', ShiftLeft: 'select', ShiftRight: 'select' };
addEventListener('keydown', (e) => {
  if (!started) return;
  if (cast && cast.key(e)) { e.preventDefault(); return; }
  if (wife && wife.key(e)) { e.preventDefault(); return; }             // talking to June: the numbers choose, E goes on
  if (use && use.key(e)) { if (snd) snd.a.resume(); return; }        // a menu open, the piano, shuffleboard, a sip
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) e.preventDefault();
  if (e.repeat) { keys.add(e.code); return; }
  keys.add(e.code);
  if (snd) snd.a.resume();
  if (lib && lib.key(e.code)) { updateHelp(); return; }          // a book open in your hands (or R to open the one you carry)
  if (PSM.on) {
    if (e.code === 'KeyE' || e.code === 'KeyQ' || e.code === 'Space') leaveTV();
    else if (PSKEY[e.code]) ps.press(PSKEY[e.code], true);
    return;
  }
  if (G.swap && G.swap.phase === 'choose') {
    if (['ArrowLeft', 'KeyA'].includes(e.code)) chooseCart(-1);
    else if (['ArrowRight', 'KeyD'].includes(e.code)) chooseCart(1);
    else if (['Enter', 'KeyX', 'KeyE', 'Space', 'KeyK'].includes(e.code)) confirmCart();
    else if (['Tab', 'KeyC', 'Backspace', 'KeyZ'].includes(e.code)) { G.swap.pick = G.swap.from; confirmCart(); }
    return;
  }
  if (G.at === 'hand' && !G.swap) {
    if (e.code === 'KeyE' || e.code === 'KeyQ') putDown();
    else if (e.code === 'Tab' || e.code === 'KeyC') startSwap();
    else if (GBKEY[e.code]) G.pressed.add(GBKEY[e.code]);
    return;
  }
  if (G.at !== 'table') return;
  if (e.code === 'KeyE' && focus) { const r = focus.use(); if (r === 'door') snd.sfx('blind'); else if (focus.obj && focus.obj.parent === room.group && !room.seats.includes(focus)) snd.sfx(focus.label().includes('blind') ? 'blind' : 'switch'); }
  else if ((e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyQ') && P.mode === 'sit') standUp();
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (use) use.keyUp(e); if (ps && PSKEY[e.code]) ps.press(PSKEY[e.code], false); });
addEventListener('blur', () => { keys.clear(); if (ps) ps.releaseAll(); });
addEventListener('mousemove', (e) => {
  if (!locked) return;
  if (use && use.mouse(e)) return;           // the pointer on a menu, or aiming a puck
  const s = 0.0022;
  P.yaw -= e.movementX * s; P.pitch = clamp(P.pitch - e.movementY * s, -1.45, 1.45);
  if (G.at !== 'table') { view.x = clamp(view.x + e.movementX * 0.002, -1, 1); view.y = clamp(view.y - e.movementY * 0.002, -1, 1); }
});
addEventListener('wheel', (e) => { if (G.at === 'hand') zoom = clamp(zoom + e.deltaY * 0.0001, 0.1, 0.24); }, { passive: true });
canvas.addEventListener('click', () => { if (started && !locked) lockPointer(); else if (!(cast && cast.click()) && wife) wife.click(); });
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  $('paused').classList.toggle('hidden', locked || !started);
});
$('paused').addEventListener('click', () => canvas.requestPointerLock());

const talking = () => !!((wife && wife.busy()) || (cast && cast.busy()));
function updateHelp() {
  let h;
  if (lib && lib.reading) h = lib.help();
  else if (PSM.on) h = ps.discInfo.help;
  else if (G.swap && G.swap.phase === 'choose') h = '<b>← →</b> choose a cartridge &nbsp; <b>Enter</b> put it in &nbsp; <b>Tab</b> keep the one you had';
  else if (G.swap) h = '';
  else if (talking()) h = '<b>1</b>–<b>5</b> or <b>W</b> <b>S</b> and <b>E</b> choose &nbsp; <b>E</b> go on &nbsp; <b>Esc</b> leave it';
  else if (G.at === 'table' && use && use.helpNow() !== null) h = use.helpNow();
  else if (G.at === 'hand') h = '<b>arrows</b> or <b>WASD</b> d-pad &nbsp; <b>X</b> A &nbsp; <b>Z</b> B &nbsp; <b>Enter</b> START &nbsp; <b>Backspace</b> SELECT<br><b>E</b> put it down &nbsp; <b>Tab</b> change cartridge &nbsp; <b>wheel</b> closer / further';
  else h = '<b>WASD</b> walk &nbsp; <b>mouse</b> look &nbsp; <b>E</b> use &nbsp; <b>Space</b> stand up &nbsp; <b>hold C</b> crouch &nbsp; <b>hold T</b> let the hours pass';
  if (lib && lib.carrying && !lib.reading && G.at === 'table' && !PSM.on) h = (h ? h + '<br>' : '') + lib.carryHelp();
  $('help').innerHTML = h;
}

// ---------- movement ----------
function collide() {
  const r = 0.22;
  const boxes = [...train.solidsNear(P.z), ...(Math.abs(P.z) < 12 ? room.solid : [])];
  if (room.door.k < 0.85) boxes.push(room.door.box);
  if (use) boxes.push(...use.solids());
  if (wife) boxes.push(...wife.solids());
  if (cast) boxes.push(...cast.solids());
  for (const [a, b, c, d] of boxes) {
    const nx = clamp(P.x, a, c), nz = clamp(P.z, b, d), dx = P.x - nx, dz = P.z - nz, l = Math.hypot(dx, dz);
    if (l < r) {
      if (l > 1e-5) { P.x = nx + dx / l * r; P.z = nz + dz / l * r; }
      else { const o = [P.x - a, c - P.x, P.z - b, d - P.z], m = Math.min(...o); if (m === o[0]) P.x = a - r; else if (m === o[1]) P.x = c + r; else if (m === o[2]) P.z = b - r; else P.z = d + r; }
    }
  }
}
function move(dt) {
  if (P.mode === 'sit') {
    P.sit = Math.min(1, P.sit + dt * 2.2);
    const s = P.seat, k = P.sit * P.sit * (3 - 2 * P.sit);
    P.x = lerp(P.sitFrom.x, s.eye.x, k); P.z = lerp(P.sitFrom.z, s.eye.z, k); P.eye = lerp(P.sitFrom.eye, s.eye.y, k);
    if (P.sit < 1) {        // turn to face the way the seat faces as you sit
      const d0 = ((s.yaw - P.sitFrom.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      P.yaw = P.sitFrom.yaw + d0 * k; P.pitch = lerp(P.sitFrom.pitch, s.pitch, k);
    }
    // keep the head turned roughly the way the seat faces
    let dy = ((P.yaw - s.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    P.yaw = s.yaw + clamp(dy, -1.9, 1.9);
    if (G.at === 'table' && !PSM.on && (keys.has('KeyW') || keys.has('KeyS') || keys.has('KeyA') || keys.has('KeyD')) && P.sit >= 1 && !P.seat.keep && !(lib && lib.reading)) standUp();
    return;
  }
  const crouch = keys.has('KeyC') && G.at === 'table';         // hold C to crouch: the low shelves, under tables
  P.eye = damp(P.eye, crouch ? 1.0 : 1.62, 7, dt);
  if (G.at !== 'table' || (lib && lib.reading) || (use && use.busy()) || talking()) return;
  let fx = 0, fz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) fz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) fz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) fx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) fx += 1;
  const l = Math.hypot(fx, fz);
  if (l > 0) {
    fx /= l; fz /= l;
    const sp = (crouch ? 0.6 : 1.35) * dt, c = Math.cos(P.yaw), s = Math.sin(P.yaw);
    const ox = P.x, oz = P.z;
    P.x += (fx * c + fz * s) * sp; P.z += (-fx * s + fz * c) * sp;
    collide();
    const moved = Math.hypot(P.x - ox, P.z - oz);
    P.bob += moved * 7.5; P.stepAcc += moved;
    if (P.stepAcc > 0.62) { P.stepAcc = 0; snd.sfx('step'); }
  }
}

function lockPointer() { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not allowed here */ } }

// ---------- boot ----------
async function boot() {
  status('waking the renderer'); await nextFrame();
  resize();
  room = buildRoom(scene, status); await nextFrame();
  // the compartment's lamps live at the top of the scene, so its furniture can be hidden while you're far off
  scene.updateMatrixWorld(true); for (const l of room.roomLights) scene.attach(l);
  room.lampLight.shadow.camera.far = 6;
  train = buildTrain(scene, room.M, status); await nextFrame();
  if (train.tv) {
    const T = train.tv, zu = (u) => T.z - (u - 11.2);          // z a little further along the car, in its own measure u
    ps = new PS1();
    tvObj = buildTV(ps.tex); tvObj.position.set(T.x, T.top, T.z); tvObj.rotation.y = T.face; scene.add(tvObj);
    conObj = buildConsole(); conObj.position.set(T.x + 0.02, T.top, zu(11.66)); conObj.rotation.y = T.face; scene.add(conObj);
    const pad = buildPad(); pad.position.set(1.02, T.top, zu(11.99)); pad.rotation.y = T.face + 0.5; scene.add(pad);
    scene.add(buildCable([new THREE.Vector3(1.04, T.top + 0.022, zu(11.72)), new THREE.Vector3(1.0, T.top + 0.008, zu(11.76)), new THREE.Vector3(0.985, T.top + 0.003, zu(11.86)), new THREE.Vector3(1.0, T.top + 0.004, zu(11.94)), new THREE.Vector3(1.03, T.top + 0.012, zu(11.965))]));
    // the discs, lying on the shelf the other side of the TV
    discObjs = DISCS.map((d, i) => { const o = buildDiscCase(d); o.position.set(T.x + 0.01, T.top, zu(10.86 - i * 0.165)); o.rotation.y = T.face + (i ? -0.06 : 0.04); scene.add(o); return o; });
    ps.onCardSaved = () => toast('saved to the memory card');
    tvObj.userData.parts = [conObj, pad, ...discObjs];
  }
  status('shelving the books'); await nextFrame();
  try {
    lib = new Library(scene, train, cam);
    lib.toast = (a, b) => toast(a, b); lib.sfx = (k) => snd && snd.sfx(k); lib.onChange = () => updateHelp();
    await lib.load();
  } catch (err) { console.warn('the library stays shut:', err.message); if (lib && !lib.mesh) lib = null; }
  status('laying the line'); await nextFrame();
  status('fetching the sky'); await nextFrame();
  const assets = { sky: await loadSky(), ground: await loadGround(), trees: await loadTrees() };
  world = buildWorld(scene, assets); setLayer(world.world, L_OUT); setLayer(world.sky, L_OUT);
  for (const m of [world.world]) m.traverse((o) => { if (o.material) o.material.envMapIntensity = 0; });
  world.hemi.layers.set(L_OUT);
  scene.traverse((o) => { if (o.isLight && o !== world.hemi) { if (o.userData.indoor) { o.layers.set(L_ROOM); o.layers.enable(L_HAND); } else o.layers.enableAll(); } });
  world.sun.layers.enableAll();
  buildEnvRoom();
  status('finding the Game Boy'); await nextFrame();
  gb = buildHandheld(); scene.add(gb);
  caseObj = buildCase(); caseObj.position.copy(room.ANCH.caseAt); scene.add(caseObj);
  for (const def of CARTS) {
    try { const r = await fetch(def.file); if (!r.ok) continue; roms[def.id] = new Uint8Array(await r.arrayBuffer()); } catch (e) { continue; }
    const obj = buildCart(def); scene.add(obj);
    C.push({ def, obj, where: 'case', slot: C.length, line: C.length });
  }
  C[0].where = 'gb';
  room.ANCH.gbTable.decompose(gb.position, gb.quaternion, tmpS); gb.updateMatrixWorld(); gb.userData.lock = true;
  for (let i = 0; i < C.length; i++) { cartTarget(i).decompose(C[i].obj.position, C[i].obj.quaternion, tmpS); C[i].obj.userData.lock = true; }
  scene.traverse((o) => { if (o.isMesh && o.material && o.material.envMapIntensity !== undefined && o.material.envMapIntensity !== 1 && !o.layers.isEnabled(L_OUT)) envOwn.add(o.material); });
  room.group.traverse((o) => { if (o.material && o.material.userData && o.material.userData.isWindow) glassMat = o.material; });
  castFurniture(train);
  use = buildUse(scene, train, room, { taken: (s) => (cast ? cast.inSeat(s) : null), P, cam, keys, sitDown, standUp, toast, snd: () => snd, getHours: () => hours, setHours: (h) => { hours = h; }, help: () => updateHelp() });
  status('your wife is getting ready'); await nextFrame();
  try {
    const ctx = { scene, train, room, use, P, cam, getHours: () => hours, getWeather: () => weather.name, getTunnel: () => inTunnel > 0.5,
      busy: () => G.at !== 'table' || PSM.on || !!(lib && lib.reading) || use.busy(), sfx: (k) => snd && snd.sfx(k), onTalk: () => updateHelp(),
      you: () => { const y = new Set(); y.add(P.mode === 'sit' ? 'sitting' : 'standing'); if (keys.has('KeyC') && P.mode !== 'sit') y.add('crouching');
        if (lib && lib.carrying !== null) y.add('book'); if (G.at === 'hand') y.add('gameboy'); if (use.holding()) y.add('food'); if (use.wet()) y.add('wet');
        if (keys.has('KeyT')) y.add('fast'); return y; } };
    try { cast = await makeCast({ ...ctx, june: () => wife, snd: () => snd, renderer }); } catch (err) { console.warn('no crew:', err); cast = null; }
    wife = await makeJune({ ...ctx, quiet: () => !!(cast && cast.busy()) });
  } catch (err) { console.warn('she missed the train:', err); wife = null; }
  registerActs();
  status('warming the compartment'); await nextFrame();
  // compile everything once before the doors open
  P.yaw = -0.65; placeCamera(0, { x: 0, y: 0, z: 0 }, 0);
  world.update(0.016, 0, { speed, hours, wx: weather, anchor: tmpV.set(0, 1, 0), pz: 0, shadowR: 3.8 });
  train.update(0.016, P, cam.position, 1, 0);
  refreshEnv(1, new THREE.Color(0.6, 0.7, 0.9), 0);
  renderer.compile(scene, cam);
  frame(performance.now());
  $('loading').classList.add('hidden');
  $('start').classList.remove('hidden');
  if (location.hash === '#auto') begin();
}
async function begin() {
  if (started) return;
  started = true;
  $('start').classList.add('hidden');
  snd = new Sound();
  if (cast) cast.board(() => registerActs());
  const M = await window.Binjgb();
  emu = new Emu(M, snd.a, snd.gbOut);
  power(true);
  updateHelp();
  lockPointer();
  addEventListener('beforeunload', () => emu.save());
  document.addEventListener('visibilitychange', () => { if (document.hidden) emu.save(); });
}
$('start').addEventListener('click', begin);

// ---------- the loop ----------
let last = 0, t = 0;
const shake = { x: 0, z: 0 };
const fwd = new THREE.Vector3(), up = new THREE.Vector3(), gbPos = new THREE.Vector3(), skyCol = new THREE.Color();
function placeCamera(dt, jolt, sway) {
  const bob = P.mode === 'walk' ? Math.sin(P.bob) * 0.018 : 0;
  cam.position.set(P.x + (jolt.x || 0), P.eye + bob + jolt.y, P.z + (jolt.z || 0));
  cam.rotation.set(P.pitch + jolt.p, P.yaw + (jolt.yaw || 0), sway);
  cam.updateMatrixWorld();
  farCam.position.copy(cam.position); farCam.quaternion.copy(cam.quaternion); farCam.updateMatrixWorld();
}
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = last ? clamp((ms - last) / 1000, 0, 0.05) : 0.016; last = ms; t += dt;
  if (!room) return;
  // the train: steady, with a slow breathing in speed
  speed = speedHold !== null ? speedHold : 31 + Math.sin(t * 0.021) * 2.5;
  travelAbs += speed * dt;
  const dh = dt / 180 * (keys.has('KeyT') && G.at === 'table' ? 40 : 1);
  hours = (hours + dh) % 24;
  weather.update(dh, hours);
  if (started) move(dt);
  // the carriage's movement: a slow roll, a lateral sway, and a knock at each rail joint under the near bogie
  let j = 0;
  const pzRel = P.z - (16 - carAt(P.z)) * PITCH;
  for (const ax0 of [5.25, 7.75, -11.25, -13.75]) { const ax = ax0 - pzRel, ph = ((travelAbs + ax) % 25 + 25) % 25; j += Math.exp(-ph / (speed * 0.05)) * (ax > 0 ? 1 : 0.4); }
  shake.x = Math.sin(t * 0.83) * 0.004 + Math.sin(t * 2.1) * 0.0015; shake.z = Math.sin(t * 0.61 + 1) * 0.003;
  // holding the handheld to play, the view keeps still (the knocks are still heard)
  const still = 1 - holdK;
  const jolt = { y: -j * 0.0025 * still, p: j * 0.0012 * still };
  // a drink or two, a rowing machine: use.js moves the view a little too
  const uv = use && started ? use.view(t) : null;
  if (uv) { jolt.x = uv.x; jolt.y += uv.y; jolt.z = uv.z; jolt.p += uv.p; jolt.yaw = uv.yaw; }
  placeCamera(dt, jolt, shake.x * 0.6 * still + (uv ? uv.roll : 0));
  // in the compartment the sun's shadows are drawn tight round it; elsewhere a wider box follows you
  const inRoom = P.x > -1.34 && Math.abs(P.z) < 2.64;
  const ws = world.update(dt, t, { speed, hours, wx: weather, anchor: inRoom ? tmpV.set(0.3, 1.0, 0) : tmpV.set(CX, 1.0, P.z), pz: P.z, shadowR: inRoom ? 3.8 : 6.5 });
  train.update(dt, P, cam.position, THREE.MathUtils.smoothstep(ws.sunDir.y, -0.05, 0.3), ws.inTunnel);
  room.group.visible = train.visible(16);
  inTunnel = ws.inTunnel;
  if (wife && started) wife.update(dt);
  if (cast && started) cast.update(dt);
  // the window glass: wet in rain, frosted in snow
  WX_U.gRain.value = weather.glass * (1 - ws.inTunnel * 0.5); WX_U.gFrost.value = weather.frost; WX_U.gSnow.value = weather.v.snow;
  WX_U.gTime.value = t; WX_U.gRun.value += dt * speed / 31; WX_U.gSpeed.value = speed;
  WX_U.hiCol.value.copy(world.fog.color).multiplyScalar(2.2 * (1 - ws.inTunnel)).addScalar((room.lights.ceiling ? 0.25 : 0) + (room.lights.lamp ? 0.1 : 0));
  const dropsOn = weather.glass > 0.01 || weather.frost > 0.01 || weather.v.snow > 0.05;
  for (const d of room.winDrops) d.visible = dropsOn;
  for (const d of train.drops) d.visible = dropsOn;
  room.update(dt, t, j, shake);
  if (use) use.update(dt, t, { speed });
  // the handheld and cartridges move towards wherever they belong now
  if (gb) {
    const handNow = G.at !== 'table';
    holdK = damp(holdK, handNow || (lib && lib.reading) ? 1 : 0, 6, dt);
    const gt = gbTarget();
    const done = follow(gb, gt, G.at === 'table' ? 8 : 14, dt);
    if (G.at === 'table' && done) { setLayer(gb, L_ROOM); for (const c of C) if (c.where === 'gb') setLayer(c.obj, L_ROOM); }
    if (handNow) gb.userData.lock = false;          // in your hands it keeps moving with you
    gb.updateMatrixWorld();
    C.forEach((c, i) => {
      const tg = cartTarget(i);
      const k = c.where === 'gb' ? 18 : c.where === 'out' ? 10 : 8;
      const d = follow(c.obj, tg, k, dt);
      if (c.where === 'gb' && handNow) c.obj.userData.lock = !G.swap ? d || c.obj.userData.lock : false;
      if (d && c.where === 'case') setLayer(c.obj, L_ROOM);
      else if (c.where === 'line' || ((c.where === 'gb' || c.where === 'out') && handNow)) setLayer(c.obj, L_HAND);
    });
    swapStep(dt);
    // the emulator
    view.x = damp(view.x, 0, 3, dt); view.y = damp(view.y, 0, 3, dt);
    if (emu && G.power) {
      const keysNow = G.at === 'hand' && !G.swap ? new Set([...G.pressed].filter((k) => [...keys].some((code) => GBKEY[code] === k))) : new Set();
      if (G.at === 'hand' && !G.swap) for (const code of keys) if (GBKEY[code]) keysNow.add(GBKEY[code]);
      G.pressed = keysNow;
      if (emu.step(dt, keysNow, gb.userData.img)) { gb.userData.ctx.putImageData(gb.userData.img, 0, 0); gb.userData.tex.needsUpdate = true; }
      const u = gb.userData, pr = (k) => (keysNow.has(k) ? -0.0012 : 0);
      u.bA.position.z = 0.002 + pr('A'); u.bB.position.z = 0.002 + pr('B'); u.bSel.position.z = 0.015 + 0.0008 + pr('select'); u.bSta.position.z = 0.015 + 0.0008 + pr('start');
      u.dpad.rotation.set((keysNow.has('up') ? -0.08 : 0) + (keysNow.has('down') ? 0.08 : 0), (keysNow.has('left') ? -0.08 : 0) + (keysNow.has('right') ? 0.08 : 0), 0);
    }
    // the screen is lit by the room: brighter by day and under the lamps
    const dayK = THREE.MathUtils.smoothstep(ws.sunDir.y, -0.05, 0.3) * (1 - ws.inTunnel);
    gb.userData.sm.uniforms.ambient.value = 0.25 + dayK * 0.35 + (room.lights.lamp ? 0.15 : 0) + (room.lights.ceiling ? 0.15 : 0);
  }
  // the games car's console: loads as you come near, runs while the car is in sight, louder as you get close
  if (ps) {
    const near = train.visible(12);
    tvObj.visible = near; for (const o of tvObj.userData.parts) o.visible = near;
    if (near && started && ps.state === 'off') ps.boot();
    const d = Math.hypot(P.x - tvObj.position.x, P.z - tvObj.position.z);
    ps.update(near && started, d);
    const u = tvObj.userData.screen.material.uniforms, on = ps.state === 'loading' || ps.state === 'on';
    u.power.value = on ? 1 : 0; u.live.value = damp(u.live.value, ps.ready ? 1 : 0, 3, dt); u.time.value = t;
    tvObj.userData.led.material = on ? ledOnMat() : ledOffMat(); conObj.userData.led.material = tvObj.userData.led.material;
    PSM.k = damp(PSM.k, PSM.on && P.sit >= 1 ? 1 : 0, 3, dt);
    const fov = 52 - PSM.k * 17;
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = farCam.fov = fov; cam.updateProjectionMatrix(); farCam.updateProjectionMatrix(); }
  }
  // the library car's books, and the one in your hands
  if (lib) lib.update(dt, train.visible(13), G.at !== 'table' || PSM.on);
  // reflections refresh every couple of seconds (and at once when a light changes)
  const dayK = THREE.MathUtils.smoothstep(ws.sunDir.y, -0.08, 0.3);
  const lightKey = (room.lights.lamp ? 1 : 0) + (room.lights.ceiling ? 2 : 0) + (ws.inTunnel > 0.5 ? 4 : 0);
  // the dust on the windows glows with the daylight outside, more when the sun is on the glass
  if (glassMat) { const out = world.fog.color, sunOn = Math.max(0, ws.sunDir.x) * world.sun.intensity * (1 - ws.inTunnel);
    glassMat.emissive.copy(out).multiplyScalar(0.22 * (1 - ws.inTunnel)).addScalar(sunOn * 0.02); }
  if (t - envAt > 2 || lightKey !== refreshEnv.key) { envAt = t; refreshEnv.key = lightKey; refreshEnv(dayK, world.fog.color.clone().lerp(skyCol.setRGB(0.5, 0.65, 0.9), 0.3 * dayK), ws.inTunnel); }
  // what you are looking at
  if (started && locked && G.at === 'table' && !G.swap && !PSM.on && !(lib && lib.reading) && !(use && use.busy()) && !talking()) {
    focus = findAct();
    $('prompt').innerHTML = focus ? `<b>E</b> ${focus.label()}` : '';
    $('dot').classList.toggle('hot', !!focus);
  } else { focus = null; $('prompt').innerHTML = lib && lib.reading ? lib.status() : ''; }
  $('dot').classList.toggle('hidden', G.at !== 'table' || PSM.on || !!(lib && lib.reading) || !!(use && use.busy()));
  // sound
  if (snd) {
    cam.getWorldDirection(fwd); up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    gb.getWorldPosition(gbPos);
    snd.update(dt, { speed, travelAbs, pz: P.z - (16 - carAt(P.z)) * PITCH, tunnel: ws.inTunnel, rain: weather.v.rain, snow: weather.v.snow, glass: weather.glass, cam: cam.position, fwd, up, gbPos, ...(() => { const w = use ? use.showerSound(room.shower) : { pos: room.shower.head, on: room.shower.on }; return { showerPos: w.pos, shower: w.on }; })() });
  }
  // under the shower?
  const sh = room.shower, wet = Math.max(sh.on && Math.hypot(P.x - sh.head.x, P.z - sh.head.z) < 0.45 && P.mode === 'walk' ? 1 : 0, use ? use.wet() : 0);
  frame.wet = damp(frame.wet || 0, wet, 3, dt);
  // exposure: the eye adapts between bright day and lamplight
  const lampsOn = (room.lights.lamp ? 0.4 : 0) + (room.lights.ceiling ? 0.6 : 0);
  // by day, open up as the light outside fades (a bright afternoon has about 2.2 units falling on the fields)
  const dayExp = 0.82 * THREE.MathUtils.clamp(Math.pow(2.2 / Math.max(ws.lightL || 2.2, 0.05), 0.4), 1, 1.9);
  const target = lerp(1.9 - lampsOn * 0.5, dayExp, dayK * (1 - ws.inTunnel));
  frame.exp = damp(frame.exp || target, target, 1.2, dt);
  post.render(scene, cam, farCam, { hold: holdK, time: t, exposure: frame.exp, wet: frame.wet, fade: started ? 0 : 0.35 });
}
boot().catch((e) => { $('loadmsg').textContent = 'something went wrong: ' + e.message; console.error(e); });
// a handle for testing from the console
window.CARRIAGE = { get cast() { return cast; },  step(n = 1) { for (let i = 0; i < n; i++) frame(performance.now() + 50 * (i + 1)); last = 0; }, skip: (m) => { travelAbs += m; world.state.travel = ((world.state.travel + m) % 8192 + 8192) % 8192; }, P, G, C, keys, post, renderer, scene, get emu() { return emu; }, get room() { return room; }, get train() { return train; }, get world() { return world; }, cam, setLocked(v) { locked = v; $('paused').classList.toggle('hidden', true); }, setHours(h) { hours = h; }, weather, setWeather(name, instant = true) { weather.set(name, instant); }, setSpeed(v) { speedHold = v; }, pickUp, putDown, startSwap, chooseCart, confirmCart, sitDown, standUp, get focus() { return focus; }, get ps() { return ps; }, sitTV, leaveTV, PSM, get lib() { return lib; }, get use() { return use; }, get wife() { return wife; } };
