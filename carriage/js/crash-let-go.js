// Carriage: the crash takes you out of whatever you were doing (crash.js calls it as the brake comes on). Every gadget is shut the way
// it shuts itself, so nothing is left on the screen or sounding, and its last saves are made; after that nothing more is saved.
// What was in your hands isn't put away: letGo gives back copies of it, where it was, to be thrown.
// Also here: who you'd got to know, noted for later (friends).
import * as THREE from '../vendor/three.module.js';
import { WHO } from './cast-day.js';
import { CX } from './train-measure.js';

const go = (f) => { try { return f(); } catch (e) { console.warn('crash:', e); return null; } };

// who you'd met, and how close you'd got: the closest first. gain: how much closer than when you got on
export function friends(cast, wife) {
  const out = [];
  if (cast) for (const [id, m] of Object.entries(cast.store().p)) if (WHO[id] && m.met) out.push({ id, name: WHO[id].name, close: m.close, gain: m.close - (WHO[id].start || 0), stage: m.stage || 0 });
  if (wife) out.push({ id: 'june', name: 'June', close: wife.mem.close, gain: wife.mem.close - 35, stage: wife.mem.stage || 0 });
  return out.sort((a, b) => b.gain - a.gain || b.close - a.close);
}

// write one last thing, then let nothing else be written: a crash never changes a saved game
let put = null;
export function lastWord(name, what) { go(() => localStorage.setItem(name, JSON.stringify(what))); }
export function stopSaving() { if (!put) { put = Storage.prototype.setItem; Storage.prototype.setItem = () => {}; } }

// whoever's talking stops in the middle of a word
export function cutOff(C) {
  for (const T of [C.cast && C.cast.box, C.wife && C.wife.box]) {
    const k = T && T.on; if (!k) continue;
    go(() => {
      if (k.state === 'say') { k.cut = true;
        const s = k.coming[0] && k.coming[0][1];
        if (s) { const w = s.textContent.trim(); s.textContent = w.slice(0, Math.max(2, Math.ceil(w.length * 0.45))); s.classList.add('here'); }
      }
      k.coming.length = 0; k.full = Infinity; k.goOn = false; k.speakT = 0; if (k.mark) { k.mark.remove(); k.mark = null; }
      T.with.person.face.talking = false;
    });
  }
}

// a copy of something you were holding, where it is now, sharp or not like the rest of the room
function copyOf(o, scene) {
  if (!o || !o.visible) return null;
  // (a dish's notes lead back to itself, which can't be copied: so the notes are put by for a moment)
  const notes = []; o.traverse((q) => { notes.push([q, q.userData]); q.userData = {}; });
  o.updateWorldMatrix(true, true); let c; try { c = o.clone(true); } finally { for (const [q, n] of notes) q.userData = n; } o.matrixWorld.decompose(c.position, c.quaternion, c.scale);
  c.traverse((q) => { q.layers.set(0); q.userData = {}; q.matrixAutoUpdate = true; }); c.visible = true; scene.add(c); return c;
}

export function letGo(C, { scene, t, speed, hours, collide }) {
  const { P, hand, tv, lib, books, use, mice, toy, scope, computer, typewriter, cast, wife, post, you } = C, was = { ...P }, thrown = [];
  const take = (o) => { const c = go(() => copyOf(o, scene)); if (c) thrown.push(c); };
  const mine = hand.G.at !== 'table'; if (mine) { take(hand.obj); for (const c of hand.C) if (c.where !== 'case') take(c.obj); }
  go(() => { if (lib.reading) take(lib.held); else if (lib.carrying !== null) take(lib.carried); });
  go(() => { if (books.carrying) take(scene.children.find((m) => m.userData.own === books.carrying.id)); });
  go(() => { if (use.food.held) take(use.food.held.root); });
  go(() => { if (books.bind) take(books.bind.m); });
  go(() => { if (use.games.shuffling) { const pucks = []; scene.traverse((o) => { const q = o.isMesh && o.geometry.parameters; if (q && q.radiusTop === 0.03 && q.height === 0.022) pucks.push(o); }); pucks.forEach(take); } });

  dispatchEvent(new Event('blur'));                                    // lets go of every key there is
  for (const T of [cast && cast.box, wife && wife.box]) if (T) go(() => { const el = T.on && T.on.cut && document.getElementById(cast && T === cast.box ? 'cast' : 'june'); if (T.on) T.with.end(false); T.hush(); if (el) el.classList.add('on'); });
  go(() => { if (cast) { cast.showing.show(null); cast.showing.update(1); } });
  go(() => { if (wife) { wife.things.show(null); wife.things.place3d(1); } });
  go(() => use.ui.close(true)); go(() => use.earth.close());
  go(() => { if (use.games.shuffling) use.games.shuffleStop(); use.games.pianoStop(); });
  go(() => { toy.close(); for (let i = 0; i < 40 && toy.on; i++) toy.step(0.05); post.oldK = 0; });
  go(() => { scope.book.close(); scope.close(); for (let i = 0; i < 40; i++) scope.step(0.05, t, null); C.setHours(hours); });
  go(() => { if (computer.M) computer.halt(); computer.close(); computer.manual.close(); for (let i = 0; i < 14; i++) computer.step(0.05, t, false); });
  go(() => { typewriter.close(); for (let i = 0; i < 12; i++) typewriter.step(0.05); });
  go(() => { if (books.bind) books.bind.t = -1; books.leavePress(); for (let i = 0; i < 14; i++) books.step(0.05);
    if (books.carrying) { const o = scene.children.find((m) => m.userData.own === books.carrying.id); if (o) o.visible = false; } books.ghost.visible = false; });
  go(() => { lib.close(); lib.putBack(); });
  go(() => {
    const G = hand.G; G.swap = null; G.at = 'table'; G.pressed.clear(); G.power = 0; if (hand.emu) hand.emu.eject();
    hand.C.forEach((c, i) => { c.where = i === G.cart ? 'gb' : 'case'; c.obj.userData.lock = false; }); hand.obj.userData.lock = false;
    hand.obj.userData.sm.uniforms.power.value = 0; for (let i = 0; i < 2; i++) hand.step(5, { reading: false, light: 1 });
    hand.obj.userData.led.material.color.set(0x220000); if (mine) { hand.obj.visible = false; hand.C[G.cart].obj.visible = false; }
  });
  go(() => { const p = tv.ps; p.releaseAll(); p.cardStore(); p.onCardSaved = null; Object.assign(tv.PSM, { on: false, k: 0, want: 0, zoom: 0 });
    p.open = () => {}; if (p.page) p.page.remove(); p.state = 'failed'; p.emu = p.canvas = null; tv.step(5, t, false); });
  go(() => { use.food.drop(); use.food.give = () => {}; });
  go(() => { use.ui.fadeTo(0, 0.01, ''); use.ui.step(1); use.ui.fadeTo = () => {}; you.drinks = 0; });
  go(() => { C.room.shower.on = false; for (const s of use.showers) s.on = false; });
  // (the gym, the piano and the shuffleboard let go once you're not in their seats)
  Object.assign(P, { mode: 'walk', seat: null }); go(() => use.update(0.001, t, { speed }));
  let small = false; go(() => { small = outOfMouse(mice, P, collide); });
  go(() => { const s = mice && mice.sound; if (s) { s.frame({ on: false }); s.out.gain.setTargetAtTime(0, s.a.currentTime, 0.05); } });
  if (!small) { Object.assign(P, was); if (P.seat) P.seat = { ...P.seat, kind: 'crash' }; }
  go(() => { if (cast) { cast.pianist.quiet(); cast.pianist.stop(); } });
  for (const T of ['paused', 'toast']) go(() => document.getElementById(T).classList.remove('on'));
  return { thrown, small };
}

// if you were a mouse in the walls, you're yourself again, beside the nearest hole
function outOfMouse(m, P, collide) {
  if (!m || !m.on) return false;
  const Y = m.Y, s = Y.state; if (m.leap) m.leap.stop(); if (m.guide) m.guide.root.visible = false;
  if (s === 'suck') { P.x = Y.from.p.x; P.z = Y.from.p.z; }
  else if (s === 'leap') P.x = CX;
  else if (s !== 'pop') { const v = [m.IN[Y.k], m.OUT[Y.k]].filter(Boolean).sort((a, b) => Math.abs(a.p.z - P.z) - Math.abs(b.p.z - P.z))[0]; P.x = v.p.x - v.into.x * 0.27; P.z = v.p.z - v.into.z * 0.27; }
  Y.state = 'out'; Y.fade = 0; Y.armed = false; Object.assign(P, { mode: 'walk', seat: null, eye: 1.62, pitch: 0, yaw: s === 'suck' ? Y.from.yaw : Y.yaw }); collide(); return true;
}
