// Carriage: everything on the train you can use. train.js notes, as it builds each car, its windows, doorways,
// seats, lamps and things (c.wins, c.doorways, c.seats, c.lamps, c.items); this makes each of them usable with E.
// Here: the seats and the lamps, who gets each key, the order of a frame, the help line. The rest is in
//   use-doors.js      doors that slide back into the wall (shut until you open them); blinds and windows
//   use-items.js      what E does to each kind of thing: start here to change or add one
//   use-tables.js     putting things down; ordering dinner or a drink      use-food.js   the menus, eating and drinking
//   use-wash.js       showers, taps, sauna, steam room, washers, the fire  use-gym.js    the machines
//   use-bed.js        sleeping      use-postcards.js   writing home        use-fx.js     the little sounds
//   board-hand.js     the games tables you sit down to (and board-*.js)
//   use-games.js      patience, the piano                use-ui.js     papers to read and choose from
// main.js calls buildUse once, then its update each frame; A is what main.js lends it (you, the clock, the gadgets).
import * as THREE from '../vendor/three.module.js';
import { carAt } from './train.js';
import { makeUI } from './use-ui.js';
import { makeFood } from './use-food.js';
import { makeGames } from './use-games.js';
import { makeEarth } from './earth.js';
import { makeFx } from './use-fx.js';
import { makeDoors, makeWindows } from './use-doors.js';
import { makeTables } from './use-tables.js';
import { makeWash } from './use-wash.js';
import { makeBeds } from './use-bed.js';
import { makeGym } from './use-gym.js';
import { makePostcards } from './use-postcards.js';
import { makeItems } from './use-items.js';
import { makeBoards } from './board-hand.js';

export function buildUse(scene, train, room, A) {
  const RM = room.M;
  A.M = RM;
  const ui = makeUI(), fx = makeFx(A);
  const food = makeFood({ scene, cam: A.cam, ui, fx, A, seen: (z) => train.visible(carAt(z)) });
  const games = makeGames({ scene, ui, fx, A });
  const acts = [], G = {}, cars = {};
  const hitMat = new THREE.MeshBasicMaterial({ visible: false }), unit = new THREE.BoxGeometry(1, 1, 1);
  for (const car of train.cars) { cars[car.k] = car; const g = new THREE.Group(); g.name = 'use' + car.k; scene.add(g); G[car.k] = g; }
  // an invisible box you can aim at; size in its own axes, turned by ry
  function hitBox(k, x, y, z, sx, sy, sz, ry = 0) {
    const m = new THREE.Mesh(unit, hitMat); m.position.set(x, y, z);
    m.scale.set(Math.max(sx, 0.02), Math.max(sy, 0.02), Math.max(sz, 0.02)); m.rotation.y = ry; G[k].add(m);
    return m;
  }
  function act(obj, label, use, reach = 1.9, extra = {}) { const a = { obj, reach, label, use, occl: true, ...extra }; acts.push(a); return a; }
  const sitting = () => A.P.mode === 'sit';
  const say = (a, b) => A.toast(a, b);
  const nightNow = () => { const h = A.getHours(); return h >= 19.5 || h < 6; };

  // what the pieces are lent. Each takes what it needs:
  //   scene, train, room, A              as given to buildUse
  //   ui, fx, food, games                papers and fades; sounds; food and drink; games and the piano
  //   G, cars                            by a car's number: the group its usable things go in; the car itself
  //   act, hitBox, hitMat                make a thing usable; an invisible box to aim at; what that's made of
  //   say, sitting, nightNow             a line on the screen; are you sitting; is it bedtime
  const kit = { scene, train, room, A, ui, fx, food, games, G, cars, act, hitBox, hitMat, say, sitting, nightNow };
  // (each adds to acts and to the scene as it's made, so keep them in this order)
  const doorways = makeDoors(kit), windows = makeWindows(kit);

  // ---------- seats ----------
  const SEAT = { armchair: 'sit in the armchair', deckLounger: 'lie back and look up', sofa: 'sit on the sofa', chair: 'sit down',
    stool: 'sit at the bar', picture: 'take a seat', bench: 'sit on the bench', bunk: 'sit on the bunk',
    piano: 'sit at the piano', rower: 'take a turn on the rowing machine', bike: 'get on the bike', treadmill: 'step onto the treadmill',
      weightBench: 'sit at the weights',
    mat: 'stretch out on the mat', massage: 'lie face down on the treatment table', sauna: 'sit on the bench', steam: 'sit on the tiled bench',
      lounger: 'lie back on the lounger' };
  const allSeats = [];
  for (const car of train.cars) for (const s of car.seats) {
    allSeats.push(s);
    const [w, h, d] = s.box, m = hitBox(car.k, s.near.x, Math.max(s.near.y, h / 2), s.near.z, w, h, d, s.face);
    act(m, () => (sitting() || s.off || (A.taken && A.taken(s)) ? null : SEAT[s.kind] || 'sit down'), () => A.sitDown(s), 1.9);
  }

  // ---------- lamps that switch ----------
  for (const car of train.cars) for (const L of car.lamps) {
    L.on = true; L.e0 = L.shade.material.emissiveIntensity;
    const m = hitBox(car.k, L.x, L.y, L.z, L.r * 2, L.r * 1.6, L.r * 2);
    act(m, () => (L.on ? 'switch the lamp off' : 'switch the lamp on'), () => {
      L.on = !L.on; L.shade.material.emissiveIntensity = L.on ? L.e0 : 0.02; L.fix.k = L.on ? L.fix.k0 : 0; fx.play('switch');
    }, 1.8);
  }

  const surfaces = makeTables(kit), wash = makeWash(kit), beds = makeBeds(kit), gym = makeGym(kit), postcard = makePostcards(kit);
  const earth = makeEarth({ train, P: A.P, fx, say, met: (id) => A.met(id) });
  const boards = kit.boards = makeBoards(kit);
  makeItems(kit, earth, postcard, { ...wash.items, ...beds.items });

  // ---------- keys, mouse ----------
  let help = '', lastSeat = null; const cards = () => A.cards() || { on: false, owns: () => false }, talkingNow = () => !!(A.talking && A.talking());
  const seatKind = () => (sitting() && A.P.seat ? A.P.seat.kind : null);
  function key(e) {
    if (beds.sleeping) { e.preventDefault(); return true; }
    if (cards().on) return cards().key(e); if (earth.on) return earth.key(e); if (A.toy.on) return A.toy.key(e); if (A.scope.on) return A.scope.key(e); if (A.computer.busy) return A.computer.key(e);
    if (A.typewriter.on) return A.typewriter.key(e);
    if (ui.open) { ui.key(e); A.help(); return true; }
    if (A.cases().on) return A.cases().key(e); if (A.look().on) return A.look().key(e); if (A.dark().on) return A.dark().key(e);
    if (boards.on && boards.key(e)) return true;
    if (seatKind() === 'piano' && A.P.sit >= 1 && !(A.band() && A.band().out) && games.pianoKey(e, true)) { e.preventDefault(); return true; }
    if (e.code === 'KeyF' && food.held && !e.repeat) { food.sip(); return true; }
    if (e.code === 'KeyB' && !e.repeat && !boards.on && !talkingNow()) { if (cards().owns()) cards().album(); else A.toast('You’ve no cards yet.', 'ask anybody aboard about the card game'); return true; }
    if (A.photo() && !boards.on && A.photo().key(e)) return true;
    if (A.cinema() && A.cinema().key(e)) return true;
    if (A.books.key(e)) return true;
    return gym.key(e);
  }
  function keyUp(e) {
    gym.keyUp(e); if (A.dark()) A.dark().keyUp(e);
    if (seatKind() === 'piano') games.pianoKey(e, false);
  }
  function mouse(e) {
    if (beds.sleeping) return true;
    if (cards().on) return cards().mouse(e);
    if (earth.on) return earth.mouse(e);
    if (A.toy.on) return A.toy.mouse(e);
    if (A.scope.on) return A.scope.mouse(e);
    if (A.computer.busy) return A.computer.mouse(e);
    if (A.typewriter.on || A.books.on) return true;
    if (A.cases().on) return A.cases().mouse(e); if (A.look().on) return A.look().mouse(e); if (A.dark().on) return A.dark().mouse(e);
    return ui.mouse(e) || boards.mouse(e);
  }
  const busy = () => !!(ui.open || cards().on || earth.on || A.toy.on || A.scope.on || A.computer.busy || A.typewriter.on || A.books.on || A.cases().on || A.look() && A.look().on || A.dark() && A.dark().on || boards.busy || beds.sleeping);

  // (the window's lost: whatever you're holding down, nobody will hear you let go)
  addEventListener('blur', () => { gym.letGo(); games.pianoStop(); });

  // ---------- each frame ----------
  function update(dt, t, o) {
    const P = A.P;
    for (const k in G) {
      const v = train.visible(+k); if (G[k].visible === v) continue;
      G[k].visible = v; doorways.forget();
    }
    food.group.visible = true;
    doorways.update(dt); windows.update(dt, o.speed);
    let hud = wash.update(dt, t);
    // what you're sitting on
    const s = sitting() ? P.seat : null;
    if (s !== lastSeat) {
      if (lastSeat && lastSeat.kind === 'piano') games.pianoStop();
      gym.sitOn(s); lastSeat = s;
    }
    gym.update(dt, t, s);
    if (gym.on && !hud) hud = gym.hud();
    beds.update(dt); boards.step(dt);
    ui.step(dt); earth.update(dt);
    food.update(dt, t);
    ui.hud(hud);
    const h = helpNow(); if (h !== help) { help = h; A.help(); }
  }
  function helpNow() {
    if (beds.sleeping) return '';
    if (ui.open || cards().on || earth.on || A.toy.on || A.scope.on) return ''; { const h = A.computer.help() ?? A.typewriter.help() ?? A.books.help(); if (h !== null) return h; }
    if (A.cases().on) return A.cases().help(); if (A.look() && A.look().on) return ''; if (A.dark() && A.dark().on) return A.dark().help(); if (A.photo() && A.photo().up) return A.photo().help();
    if (boards.on) return boards.help();
    const k = seatKind();
    let h = null;
    if (k && A.P.sit >= 1) {
      if (k === 'piano' && A.band() && A.band().out) h = 'they’re using it &nbsp; <b>Space</b> get up';
      else if (k === 'piano') h = '<b>A S D F G H J K L</b> white keys &nbsp; <b>W E T Y U O P</b> black &nbsp; <b>Z</b> <b>X</b> octave &nbsp; <b>Space</b> get up';
      else if (k === 'rower') h = '<b>hold W</b> row &nbsp; <b>E</b> get off';
      else if (k === 'bike') h = '<b>hold W</b> pedal &nbsp; <b>E</b> get off';
      else if (k === 'treadmill') h = '<b>W</b> faster &nbsp; <b>S</b> slower &nbsp; <b>E</b> step off';
      else if (k === 'weightBench') h = '<b>hold W</b> lift &nbsp; <b>E</b> put them down';
      else if (k === 'picture') h = A.cinema().help();
      else if (A.P.seat.lie) h = '<b>mouse</b> look &nbsp; <b>E</b> or <b>W</b> get up';
    }
    if (food.held) h = (h ? h + '<br>' : '') + `<b>F</b> ${food.held.drink ? 'sip' : 'eat'} &nbsp; <b>E</b> on a table: put it down`;
    return h;
  }
  // how the view moves: a drink, the machine you're on
  function view() {
    const v = { x: 0, y: 0, z: 0, p: 0, roll: 0, yaw: 0 };
    const sw = A.you.sway(); v.roll += sw.roll; v.yaw += sw.yaw; v.p += sw.p;
    gym.view(v);
    return v;
  }
  function targets() { const out = [food.group]; for (const k in G) if (G[k].visible) out.push(G[k]); return out; }
  acts.push(food.act);
  // putting down what you're holding when you pick up the Game Boy (on the compartment's table)
  function freeHands() { if (!food.held) return; const T = room.TABLE; food.putDown(new THREE.Vector3(T.x1 - 0.12, T.y + 0.001, 0.32)); }

  console.info(`[use] ${acts.length} things to use: ${doorways.doors.length} doors (${doorways.pocketless} without a pocket), ${windows.blinds.length} blinds, ${allSeats.length} seats, ${surfaces.length} tables, ${wash.showers.length} showers`);
  return { acts, act, hitBox, targets, update, key, keyUp, mouse, busy, help: () => help, helpNow, view, freeHands, play: fx.play, fx,
    holding: () => !!food.held, food, games, boards, earth, ui, seats: allSeats, surfaces,
    occluded: doorways.occluded, solids: doorways.solids, doors: doorways.doors, blinds: windows.blinds, drafts: windows.drafts,
    wet: wash.wet, dripping: wash.dripping, showerSound: wash.showerSound, showers: wash.showers,
    get sleeping() { return beds.sleeping; }, get gym() { return gym.on; } };
}
