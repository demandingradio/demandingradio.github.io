// Carriage: June, your wife. She keeps a day of her own on the train (june-day.js), walks it car to car,
// opening the doors she needs, sits where she sits, and talks when you talk to her (june-talk.js): a library of what she
// says (people/june-lines.js), chosen by where she is, what she's doing, the hour, the weather, the day of
// the journey, what you've said to each other so far, and what you're doing. What has passed between you is
// kept (localStorage). This file is June herself: her body, getting about, and what she does each frame. How she finds her way,
// walks and talks is shared with the cast: walkmap, moving, talk, people-view, people-habits.
import * as THREE from '../vendor/three.module.js';
import { loadPerson } from './people.js';
import { carAt } from './train.js';
import { waysOf, findPath } from './walkmap.js';
import { layPath, doorsAlong, stepAlong, standBefore, standAfter, turnBody, SEAT_CLIPS, LYING, goRound, shutBehind } from './moving.js';
import { HOURS, inHour } from './talk.js';
import { makeView } from './people-view.js';
import { crowdOf } from './passing.js';
import { boundBody, makeAimBox, makeRest, restingClips, ON_FEET } from './people-habits.js';
import { dayAt, placeAt, seatPlace, BED, makeJuneDay } from './june-day.js';
import { makeJuneTalk } from './june-talk.js';
import { makeJuneThings } from './june-things.js';
import { pick } from './util.js';

// ctx: { scene, train, room, use, P, cam, getHours, getWeather, getTunnel, you(): Set of your states, busy(), quiet(), sfx, onTalk,
//   everyFrame (for the recorder: see cast.js) }
export async function makeJune(ctx) {
  const { scene, train, room, use } = ctx;
  const p = await loadPerson('wife', ctx.renderer);
  await p.animate();
  scene.add(p.group);
  boundBody(p);
  const ways = waysOf(train, room), view = makeView(ctx);

  // ---------- her state, and what goes with her ----------
  const me = {
    x: 0.06, z: -0.85, yaw: 0.22, y: 0,
    mode: 'idle',            // idle (settled) | walk | turn | sit | stand | lie
    pose: 'stand',           // what she's settled in: stand | seat | lie
    act: null, spot: null, seat: null, path: null, s: 0, len: 0, doors: [], wait: 0, t: 0,
    idleNext: 0, once: 0, after: null,
  };
  // the gangway doors open for her too
  if (!train.movers) train.movers = []; train.movers.push({ get x() { return me.x; }, get z() { return me.z; } });
  // her half of the duvet, pulled up to her shoulders: a soft lump the length of her, the bed's own cloth
  const duvet = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.78, 6, 18), train.M.duvet);
  duvet.rotation.z = Math.PI / 2; duvet.scale.set(0.46, 1, 1.3); duvet.position.set(BED.x - 0.56, 0.7, BED.z);
  duvet.castShadow = duvet.receiveShadow = true; duvet.visible = false; scene.add(duvet);
  const hit = makeAimBox(scene);             // what you aim at to talk to her
  const { chooseSpot, wanted } = makeJuneDay({ ctx, me }), { rest, thenDo, turnRound } = makeRest({ me, p, settle, extras });
  // what's between you, and talking (chat.mem: always by way of chat)
  const things = ctx.things = makeJuneThings({ ctx, me, p, bed: BED });
  const chat = makeJuneTalk({ ctx, me, p, settle }), { talk, lately, walking, where, effects, bark } = chat;

  function setPose() { p.group.position.set(me.x, me.y, me.z); turnBody(p, me); }
  // the clips she rests in where she is, and the little things she does now and then
  function idles() {
    if (me.pose === 'seat') return restingClips(me.seat);
    if (me.spot && me.spot.clip) return [me.spot.clip];
    return ON_FEET;
  }
  function extras() {
    const doing = me.act && me.act[4];
    if (me.pose === 'seat') return me.seat.how === 'table' ? [] : ['sit_chair_idle_look_around', 'sit_chair_idle_touch_hair',
      ...(inHour(ctx.getHours(), HOURS.night) || doing === 'fire' ? ['sit_chair_idle_yawn'] : [])];
    if (doing === 'waking') return ['idle_stretch_arms_01', 'idle_yawn_01', 'idle_look_around_01'];
    if (doing === 'dressing') return ['idle_touch_hair_01', 'idle_finger_nail_01', 'idle_look_around_01'];
    return ['idle_look_around_01', 'idle_touch_hair_01'];
  }
  function settle(fade = 0.5) { me.mode = 'idle'; me.once = 0; p.play(pick(idles()), { fade }); me.idleNext = 8 + Math.random() * 12; }
  function beThere(e, spot) {          // put her there at once (when you can't see, or at the start)
    me.act = e; me.spot = spot; me.path = null; me.doors = []; duvet.visible = false; p.face.sleep = 0;
    if (spot.kind === 'bed') {
      me.pose = me.mode = 'lie'; me.x = BED.x; me.y = BED.y; me.z = BED.z; p.mixer.stopAllAction(); p.current = null;
      // (a pose is set upright, then laid down)
      p.group.quaternion.identity(); p.group.position.set(0, 0, 0); p.matrices(true); p.pose(LYING);
      duvet.visible = true; p.face.sleep = 1; setPose(); return;
    }
    if (spot.kind === 'stand') Object.assign(me, { pose: 'stand', seat: null, x: spot.x, y: 0, z: spot.z, yaw: spot.yaw });
    else takeSeat(seatPlace(spot));
    setPose(); settle(0);
  }
  function takeSeat(seat) { me.pose = 'seat'; me.seat = seat; me.x = seat.x; me.y = seat.y; me.z = seat.z; me.yaw = seat.yaw; }

  // ---------- going somewhere ----------
  // one of the crowd (passing.js), who all walk round each other
  const crowd = crowdOf(train, ways.grid, ctx.P), body = crowd.enrol({ me, r: 0.2, on: () => p.group.visible && me.pose === 'stand',
    again(others) { const way = ways.path(me, me.goal, others); if (way) goRound(me, way, use, room); } });
  function goTo(e) {
    const spot = chooseSpot(e); if (!spot) return;
    me.act = e; me.spot = spot; me.after = null; duvet.visible = false; p.face.sleep = 0;
    // first, out of where she is
    if (me.pose === 'lie') {
      Object.assign(me, { pose: 'stand', x: 0.95, y: 0, z: BED.z + 0.4, yaw: Math.PI / 2 }); setPose(); p.play('idle_stretch_arms_01', { fade: 0 });
    }
    if (me.pose === 'seat') {
      const up = SEAT_CLIPS[me.seat.how][1];
      Object.assign(me, standAfter(p, me.seat), { y: 0, pose: 'stand', seat: null }); setPose();
      p.play(up, { once: true, fade: 0.2 }); me.mode = 'stand'; me.t = p.clipLen(up) - 0.15; me.after = () => walkTo(spot); return;
    }
    walkTo(spot);
  }
  function walkTo(spot) {
    const goal = spot.kind === 'stand' ? spot : spot.kind === 'bed' ? { x: 0.95, z: BED.z + 0.3 } : standBefore(p, seatPlace(spot));
    // (the recorder's June searches the whole train at once, as she used to. That finds the same ways, but slowly, and none at all out from a
    // dining table: there she'd simply be gone, where now she squeezes out past the chairs as the others do)
    const pts = ctx.everyFrame ? findPath(ways.grid, me, goal) : ways.path(me, goal); if (!pts) { beThere(me.act, spot); return; }           // no way there: be there
    me.goal = goal; layPath(me, pts); me.doors = doorsAlong(me, use, room); me.mode = 'walk'; me.pose = 'stand'; me.wait = 0; me.walkClip = null;
  }
  // at the end of the path: turn the right way, and then stand, sit or wait to go to bed (me.after)
  function arrive() {
    const spot = me.spot; me.path = null; me.doors = []; me.mode = 'turn';
    if (spot.kind === 'stand') { me.turnTo = spot.yaw; me.after = () => { settle(); if (spot.clip) p.play(spot.clip, { fade: 0.6 }); }; return; }
    if (spot.kind === 'bed') { me.turnTo = Math.PI / 2; me.after = () => { settle(); me.waitBed = true; }; return; }
    const seat = seatPlace(spot), down = SEAT_CLIPS[seat.how][0]; me.turnTo = standBefore(p, seat).yaw;
    me.after = () => {
      takeSeat(seat); setPose(); p.play(down, { once: true, fade: 0.15 }); me.mode = 'sit'; me.t = p.clipLen(down) - 0.3; me.after = () => settle(0.4);
    };
  }

  // ---------- each frame ----------
  // F, the frame: { dt, dh (hours passed), P (you), h, seen, d (metres from you), same (your car) }
  function update(dt) {
    const P = ctx.P, dh = passTime(dt), d = Math.hypot(P.x - me.x, P.z - me.z), same = carAt(P.z) === carAt(me.z);
    const F = { dt, dh, P, h: ctx.getHours(), d, same, seen: train.visible(carAt(me.z)) || placeAt(me.x, me.z) === 'compartment' && room.group.visible };
    if (d < 6 && same) lately.awayH = 0;
    crowd.look(dt); keepTheDay(F);
    // into bed when you're not watching
    if (me.waitBed && me.mode === 'idle' && (!F.seen || placeAt(P.x, P.z) !== 'bedroom' || ctx.busy())) { me.waitBed = false; beThere(me.act, me.spot); }
    if (walking() && me.path && !me.paused) walk(F);
    else if (me.mode === 'turn') turnRound(dt);
    else if (me.mode === 'sit' || me.mode === 'stand') { me.t -= dt; if (me.t <= 0) thenDo(); }
    else if (me.mode === 'idle' && !talk.on) rest(dt);
    if (talk.on) chat.attend(F, 2.2, 3.2);
    if (me.mode !== 'lie') setPose();
    if (F.seen && !talk.on && me.mode !== 'lie') { chat.glance(F); chat.unprompted(F); }
    lately.sinceTalk += dt;
    aimHere();
    // she's only drawn (and moved) when her car is in sight
    p.group.visible = F.seen; p.away = !F.seen; duvet.visible = F.seen && me.pose === 'lie'; things.place(F); if (F.seen) moveBody(dt);
  }
  // while she can't be in the picture her body only moves now and then, though by as much in the end
  function moveBody(dt) {
    if (!ctx.everyFrame && !talk.on) { view.look(); if (p.owed + dt < 0.25 && !view.sees(p.group)) { p.owed += dt; return; } }
    things.letGo(); p.update(dt); things.hold(dt);
  }
  // the journey's day turns over at four in the morning; a jump means you slept, or let the hours pass
  let prevH = ctx.getHours();
  function passTime(dt) {
    const h = ctx.getHours(); let dh = h - prevH; if (dh < -12) dh += 24; prevH = h;
    if (dh > 0) {
      lately.awayH += dh;
      const p0 = ((h - dh) % 24 + 24) % 24, turns = Math.floor((p0 - 4 + dh) / 24) - Math.floor((p0 - 4) / 24);      // each four in the morning passed
      if (turns > 0) { chat.mem.day += turns; chat.save(); }
    }
    if (dh > 1) lately.justWoke = 600; lately.justWoke = Math.max(0, lately.justWoke - dt); chat.mem.lastH = h; return dh;
  }
  let waitUp = 0;
  function keepTheDay({ dt, dh, h, d, same, seen }) {
    const want = wanted(h, chat.mem.day), big = Math.abs(dh) > 0.25;
    if (!me.act || me.act[2] !== want[2] && !talk.on) {
      if (!me.act || big || !seen && d > 30) { const sp = chooseSpot(want); if (sp) beThere(want, sp); return; }
      if (d < 4 && same) { bark('invite', { to: want[3] }, 0.85); lately.following = 0; }
      // (somebody's standing where she'd get up to: when they've gone)
      if (seen && me.pose === 'seat') { const a = standAfter(p, me.seat); if (crowd.taken(a.x, a.z, body) && (waitUp += dt) < 60) return; }
      waitUp = 0; goTo(want);
    } else if (big && walking() && !seen) beThere(me.act, me.spot);
  }
  let slow = 0;
  function walk({ dt, dh, P, d, same, seen }) {
    let v = throughDoors(d, seen) ? 1.21 : 0; const ahead = (P.x - me.x) * Math.sin(me.yaw) + (P.z - me.z) * Math.cos(me.yaw);
    // round anybody in the way; and if that's you, and there's no way round you, she says so
    const pacing = v; me.ghost = Math.max(0, (me.ghost || 0) - dt); if (me.ghost === 0 && me.squeezing && !crowd.clearOf(body)) me.ghost = 0.5; me.squeezing = me.ghost > 0;
    if (seen) v = crowd.step(body, v, dt, me.spot.kind === 'stand'); else stepAlong(me, v * Math.max(1, dh / dt * 180) * dt, dt);
    if (seen && body.by && body.by.you && d < 0.9) { me.wait += dt; if (me.wait > 3) { bark('near', {}, 1); me.wait = -6; } } else if (me.wait > 0) me.wait = 0;
    slow = v < 0.2 && pacing > 0 ? slow + dt : v < 0.2 ? 1 : 0; if (slow > 0 && slow < 0.25) v = pacing;             // (not for a moment's pause)
    const clip = v > 0.2 ? 'walk_neutral_01' : 'idle_neutral_02'; if (me.walkClip !== clip) { p.play(clip, { fade: 0.3 }); me.walkClip = clip; }
    if (me.s >= me.len - 0.01) { me.walkClip = null; arrive(); }
    if (chat.followed(dt, d, ahead, same)) effects({ close: 1 });
  }
  // a door ahead: stop, open it, wait for it; close it behind if it was shut. False while one is still opening
  function throughDoors(d, seen) {
    let clear = true;
    for (const D of me.doors) {
      if (!D.done && me.s > D.at - 0.9) {
        if (!D.d.open) { D.d.open = D.d.owed = true; if (ctx.sfx && seen && d < 8) ctx.sfx('door'); } D.done = true;
      }
      if (D.done && !D.shut && me.s < D.at + 0.3 && D.d.k < 0.8) { clear = false; if (!D.d.open) D.d.open = D.d.owed = true; }
      if (D.done && !D.shut && me.s > D.at + 1.1) { D.shut = true; if (!D.isRoom || d > 2.5) shutBehind(D, body, crowd); }
    }
    return clear;
  }
  function aimHere() {
    if (me.pose === 'lie') { hit.position.set(BED.x - 0.6, 0.75, me.z); hit.scale.set(2.6, 0.3, 1.2); }
    else { const seated = me.pose === 'seat'; hit.position.set(me.x, seated ? 0.7 : 0.9, me.z); hit.scale.set(1, seated ? 0.8 : 1, 1); }
    hit.updateMatrixWorld();
  }

  // at the start: wherever her day has her now (the first time, the window of your compartment)
  { const e = dayAt(ctx.getHours(), chat.mem.day, false), sp = chooseSpot(e); if (sp) beThere(e, sp); }

  return {
    id: 'june', name: 'June', beThere, gesture: chat.gesture, address: chat.address, snapshot: chat.snapshot, lines: chat.lines, closer: (n) => chat.effects({ close: n }),
    person: p, me, get mem() {
      return chat.mem;
    }, update, box: talk, key: talk.key, click: talk.click, wheel: talk.wheel, busy: () => !!talk.on, where: () => (me.act ? where() : null),
    // you can't walk through her
    solids: () => (p.group.visible && me.pose !== 'lie' && !(me.ghost > 0) ? [[me.x - 0.17, me.z - 0.17, me.x + 0.17, me.z + 0.17]] : []),
    act: { obj: hit, reach: 2.0, label: () => (talk.on ? null : me.pose === 'lie' ? 'wake June' : 'talk to June'), use: chat.start },
    things, debug: { mem: () => chat.mem, snapshot: chat.snapshot, start: chat.start, end: chat.end, bark, goTo, beThere, box: talk, reset: chat.reset },
  };
}
