// Carriage: the Game Boy as you use it: picking it up, playing it, and changing its cartridge, in your hands or on
// the table. How it and the cartridges are made, and the emulator that runs them, are in gameboy.js.
// Nothing here is moved straight to a place: each frame the handheld and every cartridge drift towards wherever they
// belong now (gbTarget, cartTarget), which is what makes a swap look like hands doing it.
import { bytes } from './ahead.js';
import * as THREE from '../vendor/three.module.js';
import { buildHandheld, buildCart, buildCase, CARTS, CART_IN, CART_OUT, Emu } from './gameboy.js';
import { L_ROOM, L_HAND, setLayer } from './layers.js';
import { clamp, damp } from './util.js';

const GBKEY = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up',
  KeyS: 'down', KeyX: 'A', KeyK: 'A', Space: 'A', KeyZ: 'B', KeyJ: 'B', Enter: 'start', Backspace: 'select', ShiftLeft: 'select',
  ShiftRight: 'select' };
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();
// (only when it changes: it walks every piece of the thing)
const layer = (o, l) => { if (o.userData.layer !== l) { o.userData.layer = l; setLayer(o, l); } };
const fp = new THREE.Vector3(), fq = new THREE.Quaternion(), fs = new THREE.Vector3();

// A: { scene, cam, room, keys (what's held down), toast, sfx, help, freeHands }
export async function makeGameBoy({ scene, cam, room, keys, toast, sfx, help, freeHands }) {
  // at: table | hand | back (turned round, to get at the cartridge); swap: a change of cartridge going on
  const G = { at: 'table', power: 0, cart: 0, swap: null, pressed: new Set() };
  // each cart: where it is ('case' slot, 'gb' in, 'out' above the slot, 'line' in your hand to choose)
  const C = [], roms = {};
  const view = { x: 0, y: 0 };              // small hand sway from the mouse while holding
  let emu = null, zoom = 0.13, hold = 0;    // zoom: how far off you hold it; hold: 0 on the table, 1 in your hands
  let lying = false, resting = false;       // lying: it and every cartridge are exactly where they belong; resting: the emulator's stopped
  const gb = buildHandheld(), caseObj = buildCase();

  // ---------- where things belong ----------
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

  // ---------- picking it up, and its switch ----------
  function pickUp() {
    freeHands(); G.at = 'hand'; unlock(gb); layer(gb, L_HAND);
    for (const c of C) if (c.where === 'gb') layer(c.obj, L_HAND);
    sfx('pickup'); help();
  }
  function putDown() {
    if (G.swap) return;
    G.at = 'table'; unlock(gb); sfx('pickup'); help();
  }
  function power(on) {
    if (!emu) { toast('The Game Boy won\'t start.'); return; }      // (its emulator didn't come: start())
    const u = gb.userData; G.power = on ? 1 : 0;
    u.sm.uniforms.power.value = G.power; u.led.material.color.set(on ? 0xff2a10 : 0x220000); u.sw.position.x = on ? -0.024 : -0.03;
    sfx('power');
    if (!on) { emu.eject(); return; }
    const c = C[G.cart];
    try { emu.insert(c.def, roms[c.def.id]); } catch (err) { console.error(err); toast('The Game Boy won\'t start.', err.message); G.power = 0; }
  }

  // ---------- changing the cartridge ----------
  // in your hands: turn it round, slide the cartridge out, choose, slide one in, turn back
  function startSwap() {
    if (G.swap || G.at !== 'hand' || C.length < 2) { if (C.length < 2) toast('only one cartridge so far'); return; }
    G.swap = { phase: 'out', t: 0, pick: G.cart, from: G.cart };
    power(false); G.at = 'back'; unlock(gb);
    sfx('cartout');
    help();
  }
  function swapStep(dt) {
    const S = G.swap; if (!S) return;
    S.t += dt;
    if (S.onTable) return swapTableStep();
    if (S.phase === 'out' && S.t > 0.45) { C[S.from].where = 'out'; unlock(C[S.from].obj); S.phase = 'lift'; S.t = 0; }
    else if (S.phase === 'lift' && S.t > 0.5) {
      C.forEach((c, i) => { c.where = 'line'; c.line = i; unlock(c.obj); layer(c.obj, L_HAND); });
      S.phase = 'choose'; S.t = 0; help();
    } else if (S.phase === 'in' && S.t > 0.55) {
      C[S.pick].where = 'gb'; unlock(C[S.pick].obj); S.phase = 'seat'; S.t = 0; sfx('cartin');
    } else if (S.phase === 'seat' && S.t > 0.45) {
      G.at = 'hand'; unlock(gb); S.phase = 'turn'; S.t = 0;
    } else if (S.phase === 'turn' && S.t > 0.5) {
      G.cart = S.pick; power(true); G.swap = null; help();
    }
  }
  function chooseCart(dir) {
    const S = G.swap; if (!S || S.phase !== 'choose') return; S.pick = (S.pick + dir + C.length) % C.length; C.forEach((c) => unlock(c.obj)); sfx('click');
  }
  function confirmCart() {
    const S = G.swap; if (!S || S.phase !== 'choose') return;
    C.forEach((c, i) => { unlock(c.obj); if (i !== S.pick) { c.where = 'case'; } });
    C[S.pick].where = 'out'; S.phase = 'in'; S.t = 0; help();
  }
  // on the table: you swap the cartridge without picking the handheld up
  function swapOnTable(i) {
    if (G.swap || i === G.cart) return;
    G.swap = { onTable: true, phase: 'out', t: 0, pick: i, from: G.cart };
    power(false); C[G.cart].where = 'out'; unlock(C[G.cart].obj); sfx('cartout');
  }
  function swapTableStep() {
    const S = G.swap;
    if (S.phase === 'out' && S.t > 0.6) {
      C[S.from].where = 'case'; unlock(C[S.from].obj); C[S.pick].where = 'out'; unlock(C[S.pick].obj); S.phase = 'in'; S.t = 0;
    }
    else if (S.phase === 'in' && S.t > 0.9) { C[S.pick].where = 'gb'; unlock(C[S.pick].obj); S.phase = 'seat'; S.t = 0; sfx('cartin'); }
    else if (S.phase === 'seat' && S.t > 0.5) { G.cart = S.pick; power(true); G.swap = null; }
  }

  // ---------- keys, mouse, wheel ----------
  // true if the key was for the Game Boy (or your hands are full of it)
  function key(code) {
    if (G.swap && G.swap.phase === 'choose') {
      if (['ArrowLeft', 'KeyA'].includes(code)) chooseCart(-1);
      else if (['ArrowRight', 'KeyD'].includes(code)) chooseCart(1);
      else if (['Enter', 'KeyX', 'KeyE', 'Space', 'KeyK'].includes(code)) confirmCart();
      else if (['Tab', 'KeyC', 'Backspace', 'KeyZ'].includes(code)) { G.swap.pick = G.swap.from; confirmCart(); }
      return true;
    }
    if (G.at === 'hand' && !G.swap) {
      if (code === 'KeyE' || code === 'KeyQ') putDown();
      else if (code === 'Tab' || code === 'KeyC') startSwap();
      else if (GBKEY[code]) G.pressed.add(GBKEY[code]);
      return true;
    }
    return G.at !== 'table';
  }
  function sway(e) { if (G.at !== 'table') { view.x = clamp(view.x + e.movementX * 0.002, -1, 1); view.y = clamp(view.y - e.movementY * 0.002, -1, 1); } }
  function wheel(e) { if (G.at === 'hand') zoom = clamp(zoom + e.deltaY * 0.0001, 0.1, 0.24); }
  // what the keys do now, or null if it's on the table
  function helpNow() {
    if (G.swap && G.swap.phase === 'choose') return '<b>← →</b> choose a cartridge &nbsp; <b>Enter</b> put it in &nbsp; <b>Tab</b> keep the one you had';
    if (G.swap) return '';
    return G.at === 'hand'
      ? '<b>arrows</b> or <b>WASD</b> d-pad &nbsp; <b>X</b> A &nbsp; <b>Z</b> B &nbsp; <b>Enter</b> START &nbsp; <b>Backspace</b> SELECT<br><b>E</b> put it down &nbsp; <b>Tab</b> change cartridge &nbsp; <b>wheel</b> closer / further'
      : null;
  }
  // what you can aim at
  const acts = () => [
    { obj: gb, reach: 1.6, label: () => (G.at === 'table' ? 'pick up the Game Boy' : null), use: pickUp },
    ...C.map((c, i) => ({ obj: c.obj, reach: 1.7, use: () => swapOnTable(i),
      label: () => (G.at !== 'table' || G.swap || c.where === 'gb' ? null : `put ${c.def.title} in the Game Boy`) })),
  ];

  // ---------- each frame ----------
  // the handheld and cartridges move towards wherever they belong now
  function moveAll(dt) {
    const locked = G.at === 'table' && gb.userData.lock && C.every((c) => c.obj.userData.lock);
    if (locked && lying) return;                   // lying on the table with nothing going on
    lying = locked;
    const inHand = G.at !== 'table', done = follow(gb, gbTarget(), inHand ? 14 : 8, dt);
    if (!inHand && done) { layer(gb, L_ROOM); for (const c of C) if (c.where === 'gb') layer(c.obj, L_ROOM); }
    if (inHand) gb.userData.lock = false;          // in your hands it keeps moving with you
    gb.updateMatrixWorld();
    C.forEach((c, i) => {
      const there = follow(c.obj, cartTarget(i), c.where === 'gb' ? 18 : c.where === 'out' ? 10 : 8, dt);
      if (c.where === 'gb' && inHand) c.obj.userData.lock = !G.swap ? there || c.obj.userData.lock : false;
      if (there && c.where === 'case') layer(c.obj, L_ROOM);
      else if (c.where === 'line' || ((c.where === 'gb' || c.where === 'out') && inHand)) layer(c.obj, L_HAND);
    });
  }
  function play(dt) {
    const mine = G.at === 'hand' && !G.swap, u = gb.userData;
    const now = mine ? new Set([...G.pressed].filter((k) => [...keys].some((code) => GBKEY[code] === k))) : new Set();
    if (mine) for (const code of keys) if (GBKEY[code]) now.add(GBKEY[code]);
    G.pressed = now;
    if (emu.step(dt, now, u.img)) { u.ctx.putImageData(u.img, 0, 0); u.tex.needsUpdate = true; }
    // the buttons go down under your thumbs
    const down = (k) => (now.has(k) ? -0.0012 : 0), tip = (a, b) => (now.has(a) ? -0.08 : 0) + (now.has(b) ? 0.08 : 0);
    u.bA.position.z = 0.002 + down('A'); u.bB.position.z = 0.002 + down('B');
    u.bSel.position.z = 0.015 + 0.0008 + down('select'); u.bSta.position.z = 0.015 + 0.0008 + down('start');
    u.dpad.rotation.set(tip('up', 'down'), tip('left', 'right'), 0);
  }
  // reading: a book is open in your hands; light: 0 to 1, how light it is outside
  function step(dt, { reading, light }) {
    hold = damp(hold, G.at !== 'table' || reading ? 1 : 0, 6, dt);
    moveAll(dt); swapStep(dt);
    view.x = damp(view.x, 0, 3, dt); view.y = damp(view.y, 0, 3, dt);
    // lying on the table with the compartment out of sight, its game waits for you, and goes on from the same moment
    const away = G.at === 'table' && !G.swap && !room.group.visible;
    if (away && !resting && emu) emu.rest();
    resting = away;
    if (emu && G.power && !away) play(dt);
    // the screen is lit by the room: brighter by day and under the lamps
    gb.userData.sm.uniforms.ambient.value = 0.25 + light * 0.35 + (room.lights.lamp ? 0.15 : 0) + (room.lights.ceiling ? 0.15 : 0);
  }
  // the emulator, once you've come aboard (the browser won't let it make a sound before)
  async function start(snd) {
    emu = new Emu(await window.Binjgb(), snd.a, snd.gbOut); power(true);
    addEventListener('beforeunload', () => emu.save());
    document.addEventListener('visibilitychange', () => { if (document.hidden) emu.save(); });
  }

  // ---------- laid out in the compartment ----------
  scene.add(gb); caseObj.position.copy(room.ANCH.caseAt); scene.add(caseObj);
  // (the cartridges are fetched side by side, and take their places in the order of CARTS; one that won't come is left out)
  const found = await Promise.all(CARTS.map((def) => bytes(def.file).catch(() => null)));
  CARTS.forEach((def, i) => {
    if (!found[i]) return;
    roms[def.id] = new Uint8Array(found[i]);
    const obj = buildCart(def); scene.add(obj);
    C.push({ def, obj, where: 'case', slot: C.length, line: C.length });
  });
  C[0].where = 'gb';
  room.ANCH.gbTable.decompose(gb.position, gb.quaternion, tmpS); gb.updateMatrixWorld(); gb.userData.lock = true;
  C.forEach((c, i) => { cartTarget(i).decompose(c.obj.position, c.obj.quaternion, tmpS); c.obj.userData.lock = true; });

  return { G, C, obj: gb, targets: [gb, caseObj, ...C.map((c) => c.obj)], acts, key, sway, wheel, helpNow, step, start,
    pickUp, putDown, startSwap, chooseCart, confirmCart, get hold() { return hold; }, get emu() { return emu; } };
}
