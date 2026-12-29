// Carriage: one of the cast. Their day comes from cast-day.js (a row says where, doing what, from when to when);
// this walks them from one row's spot to the next, sits them down, puts them to bed, and says when they talk. In order:
// their body, getting there, then update(), which runs each frame and calls the rest. Three pieces of them have files of their own:
// cast-spots.js (which row, which seat), cast-talk.js (what they say, and what it changes), cast-things.js (what they wear, hold and sleep under).
// Two of a person's words: `spot` is where a row has them, `settled` is that they've got there.
// Somebody out of sight thinks a few times a second, not every frame (`resting`), and a body that can't be in the picture hardly moves (`moveBody`).
import * as THREE from '../vendor/three.module.js';
import { ahead, behind, carFront, carAt, aisleX, KS } from './train.js';
import { layPath, doorsAlong, stepAlong, goRound, shutBehind, turnTo, standBefore, standAfter, turnBody, SEAT_CLIPS, LYING } from './moving.js';
import { WHO, weekdayOf, castPlace } from './cast-day.js';
import { afterBaby } from './people-look.js';
import { letGo } from './cast-arms.js';
import { boundBody, makeRest, restingClips, yourSeat, ON_FEET } from './people-habits.js';
import { makeSpots, bedside } from './cast-spots.js';
import { makeThings } from './cast-things.js';
import { makeCastTalk } from './cast-talk.js';
import { crowdOf } from './passing.js';
import { soft, pick } from './util.js';

const U = (k, u) => carFront(k) - u;
const IN_BED = [...LYING, ['Neck', [1, 0, 0], 14]];
// how much room they take: half their width for you to walk round, and for each other (r), how wide the box you aim at is (beside the usual one), how far
// back from the bar they sit, and how wide a blanket they need. VERY_BIG is half as wide again as anybody
const USUAL = { wide: 0.16, r: 0.2, hit: 1, stool: 0, blanket: 1.05 }, VERY_BIG = { wide: 0.24, r: 0.3, hit: 1.5, stool: 0.12, blanket: 1.12 };
// seconds: how often somebody out of sight thinks; how often a body moves that nobody can see.
// QUICK: hours a frame; when the time goes by faster than this, everybody keeps up
const REST = 0.2, UNSEEN = 0.25, QUICK = 0.002;

// C, what the whole cast shares (cast.js): { ctx, cast, talk, june(), pianist, view, path, store, save, dayNow, flagOn, woke, barkAt }
export function makePerson(id, p, LINES, C) {
  const { ctx, cast, talk, june } = C, { scene, train, room, use } = ctx;
  const W = WHO[id], mem = C.store.p[id], size = W.scale, man = W.sex === 'm', girth = W.big ? VERY_BIG : USUAL;

  // mode: idle | walk | turn | sit | stand (going into or out of a seat) | lie. pose: what they're in: stand | seat | lie
  const me = {
    id, x: 0, z: 0, y: 0, yaw: 0, mode: 'idle', pose: 'stand', row: null, seat: null, settled: false,
    path: null, s: 0, len: 0, doors: [], wait: 0, ghost: 0, leg: 0, pause: 0, t: 0, idleNext: 5, once: 0, after: null,
  };

  // what the pieces of them share: who they are (W, from cast-day.js), their state, their body and what's kept of them; spot(): where their row has them;
  // mySide(): is it them you're talking to?; self(): what this function gives back (made last)
  const spot = () => me.row[4], standing = () => me.pose === 'stand', mySide = () => talk.with === api;
  const them = { id, W, me, p, mem, size, man, girth, spot, mySide, self: () => api };

  // ---------- their body, and what goes with it ----------
  p.group.scale.set(...size); scene.add(p.group);
  boundBody(p);
  train.movers.push({ get x() { return me.x; }, get z() { return me.z; } });                 // the gangway doors open for them too
  const { hit, blanket, showProp, coverUp, place, useHands } = makeThings(them, C), { dueRow, resolve, nearestLeg } = makeSpots(them, C);
  const { lines, lately, nameOf, placeNow, snapshot, effects, run, start, address, end, listen, gesture, bark, attend, glance, followed, unprompted }
    = makeCastTalk(them, C, LINES, settle);
  const { rest, thenDo, turnRound: comeRound } = makeRest({ me, p, settle, extras });

  const visible = () => train.visible(carAt(me.z)) && !(castPlace(me.x, me.z) === 'yours' && !room.group.visible);
  // are they still in the last row of their day, about to get up?
  const leaving = () => !mySide() && dueRow(ctx.getHours(), C.dayNow(), ctx.getWeather()) !== me.row;
  // Jules has nobody in: her door is open while she stands in it or goes through it, and shut the rest of the time
  const kept = W.keeps && use.doors.find((q) => q.kept);
  function keepDoor() {
    if (kept) kept.open = spot().door && (me.mode === 'walk' ? me.len - me.s < 0.9 : me.settled || me.mode === 'turn')
      || me.doors.some((D) => D.d === kept && D.done && !D.shut);
  }
  function setPose() {
    p.group.position.set(me.x, me.y, me.z);
    turnBody(p, me);
  }
  // the clips they rest in where they are, and the little things they do now and then
  function idles() {
    const s = spot();
    if (me.pose === 'seat') return restingClips(me.seat);
    if (s.clip && me.mode !== 'walk' && !(s.walk && s.walk[me.leg][4])) return [s.clip];
    return ON_FEET;
  }
  function extras() {
    const s = spot(); if (s.piano || s.still || s.doze) return [];
    if (me.pose === 'seat') return me.seat.how === 'table' ? [] : ['sit_chair_idle_look_around', man ? 'sit_chair_idle_touch_face' : 'sit_chair_idle_touch_hair'];
    if (s.clip) return ['idle_look_around_01', 'idle_neutral_02', 'idle_neutral_03'];
    return ['idle_look_around_01', man ? pick(['idle_touch_face_01', 'idle_scratch_head_01']) : 'idle_touch_hair_01'];
  }
  function settle(fade = 0.5) { me.mode = 'idle'; me.once = 0; p.play(pick(idles()), { fade, speed: spot().speed || 1 }); me.idleNext = 9 + Math.random() * 14; }

  // ---------- getting there ----------
  // one of the crowd (passing.js), who all walk round each other
  const crowd = crowdOf(train, C.grid, ctx.P), body = crowd.enrol({ me, r: girth.r, on: () => p.group.visible && me.pose === 'stand',
    moveOn() { if (me.mode === 'idle' && me.settled && spot().walk && !mySide()) me.pause = Math.min(me.pause, 0); },
    again(others) { const way = !me.via && !spot().via && C.path(me, me.goal, others); if (way) goRound(me, way, use, room); } });
  // at once (when you can't see, or at the start)
  function beThere() {
    const T = resolve(spot());
    me.path = null; me.doors = []; me.settled = true; me.after = null; blanket.visible = false; me.seat = null; me.via = spot().via || null;
    me.x = T.x; me.z = T.z; me.y = T.y || 0; me.yaw = T.yaw || 0; me.pause = 6 + Math.random() * 20;
    if (T.kind === 'lie') { layDown(T); return; }
    me.pose = T.kind; if (T.kind === 'seat') me.seat = T; setPose(); settle(0);
  }
  // (come away from their day, and there at once: outings.js)
  const beAt = (row) => { me.row = row; me.leg = 0; me.waitBed = false; me.asleep = false; showProp(null); beThere(); };
  function layDown(T) {
    me.pose = me.mode = 'lie'; letGo(p); p.mixer.stopAllAction(); p.current = null;
    // (a pose is set upright, full size, at the middle of the world; then laid down)
    p.group.quaternion.identity(); p.group.position.set(0, 0, 0); p.group.scale.set(1, 1, 1); p.matrices(true);
    p.pose(IN_BED); p.group.scale.set(...size);
    coverUp(T); setPose();
  }
  // get up (if sitting or lying) and set off for the row's spot
  function setOff() {
    me.settled = false; me.after = null; blanket.visible = false;
    if (me.pose === 'lie') {
      Object.assign(me, bedside(me.x, me.z), { pose: 'stand', y: 0, yaw: Math.PI / 2 }); setPose(); p.play('idle_stretch_arms_01', { fade: 0 });
    }
    if (me.pose === 'seat') {
      const up = SEAT_CLIPS[me.seat.how][1];
      Object.assign(me, standAfter(p, me.seat, size), { y0: me.y, pose: 'stand', seat: null }); setPose();
      p.play(up, { once: true, fade: 0.2 }); me.mode = 'stand'; me.t = me.t0 = p.clipLen(up) - 0.15; me.after = walkOn; return;
    }
    walkOn();
  }
  // the walk there: over the map, and by way of any points the spot gives (behind the bar, say)
  function walkOn() {
    const T = me.T = resolve(spot()), P2 = ([k, x, u]) => new THREE.Vector2(x, U(k, u));
    const G = me.goal = T.kind === 'seat' ? standBefore(p, T, size) : T.kind === 'lie' ? { ...bedside(T.x, T.z), yaw: Math.PI / 2 } : T;
    const goal = new THREE.Vector2(G.x, G.z), via = spot().via || null; let pts = [new THREE.Vector2(me.x, me.z)];
    if (me.via && spot().line && via === me.via) pts.push(goal);             // along behind the bar, and no further
    else {
      if (me.via) for (const v of [...me.via].reverse()) pts.push(P2(v));      // out the way they came in
      const a = pts[pts.length - 1], b = via ? P2(via[0]) : goal, way = C.path({ x: a.x, z: a.y }, { x: b.x, z: b.y });
      if (!way) { console.warn(id, 'no way from', a.x.toFixed(2), a.y.toFixed(2), 'to', b.x.toFixed(2), b.y.toFixed(2)); beThere(); return; }
      pts.push(...way.slice(1)); if (via) pts.push(...via.slice(1).map(P2), goal);
      me.via = via;
    }
    pts = pts.filter((q, i) => i === 0 || q.distanceTo(pts[i - 1]) > 0.02); if (pts.length < 2) pts.push(pts[0].clone().add(new THREE.Vector2(0.01, 0)));
    layPath(me, pts); me.doors = doorsAlong(me, use, room);
    me.mode = 'walk'; me.pose = 'stand'; me.y = 0; me.wait = 0; me.walkClip = null;
  }
  // at the end of the path: turn the right way, and then stand, sit or go to bed (me.after)
  function arrive() {
    const T = me.T; me.path = null; me.doors = []; me.mode = 'turn'; me.turnTo = me.goal.yaw;
    if (T.kind === 'stand') me.after = () => {
      me.settled = true; me.y = T.y || 0; settle(); const ps = spot().pause; me.pause = ps ? ps[0] + Math.random() * (ps[1] - ps[0]) : 1e9;
    };
    else if (T.kind === 'lie') { me.after = () => { settle(); me.waitBed = true; }; if (!visible()) beThere(); }
    else if (yourSeat(ctx.P) === T.src) me.after = () => { settle(); me.settled = true; };          // (you took it: stand about)
    else me.after = () => sitDown(T);
  }
  function sitDown(T) {
    const down = SEAT_CLIPS[T.how][0]; me.x = T.x; me.z = T.z; me.yaw = T.yaw; me.seat = T; me.pose = 'seat'; me.y0 = 0;
    p.play(down, { once: true, fade: 0.15 }); me.mode = 'sit'; me.t = me.t0 = p.clipLen(down) - 0.3;
    me.after = () => { me.y = T.y; me.settled = true; settle(0.4); };
  }

  // ---------- each frame ----------
  // could they do with thinking less often just now? Not if you can see them (or could a frame ago), are talking to them, or can hear them
  // play; nor if they're on their feet next door to a car you can see into (they might walk into it, and its doors open for them)
  function resting(seen, dh) {
    if (seen || wasSeen || ctx.everyFrame || !me.row || Math.abs(dh) > QUICK || mySide()) return false;
    if (W.plays && (C.pianist.who === id || spot().piano)) return false;
    if (me.mode === 'idle' || me.mode === 'lie') return true;
    const k = carAt(me.z); return !train.visible(ahead(k)) && !train.visible(behind(k));
  }
  // dt, dh: seconds and hours since the last frame. lateT, lateH: those they haven't been given yet; turn: seconds till they next are (each in their own turn)
  let lateT = 0, lateH = 0, turn = REST * (cast.length * 0.618 % 1);
  function update(dt, dh) {
    let seen = visible(); const jump = Math.abs(dh) > 0.25;                // jump: you slept, or the clock was put on
    if (resting(seen, dh)) {
      lateT += dt; lateH += dh; if ((turn -= dt) > 0) return;
      turn = Math.max(0, turn + REST); dt = dh = 0;
    }
    else if (seen && lateT > 0) {                                      // (up to the moment before you saw them; it may take them elsewhere)
      const t = lateT, h = lateH; lateT = lateH = 0; think(t, h, false, jump); seen = visible();
    }
    const t = dt + lateT, h = dh + lateH; lateT = lateH = 0; think(t, h, seen, jump);
  }
  // F, the frame: { dt, dh (hours passed), jump, P (you), h, day, wx, seen, d (metres from you), same (your car), near (both), mine (you're talking to them) }
  function think(dt, dh, seen, jump) {
    const P = ctx.P, d = Math.hypot(P.x - me.x, P.z - me.z), same = carAt(P.z) === carAt(me.z);
    const F = { dt, dh, jump, P, h: ctx.getHours(), day: C.dayNow(), wx: ctx.getWeather(), seen, d, same, near: d < 6 && same, mine: mySide() };
    lately.awayH += Math.max(0, dh); if (F.near) { if (lately.awayH >= 6) lately.backT = 180; lately.awayH = 0; }
    lately.backT = Math.max(0, lately.backT - dt); me.ghost = Math.max(0, me.ghost - dt);
    keepTheDay(F);
    if (me.waitBed && me.mode === 'idle' && (!F.seen || d > 5 || ctx.busy())) { me.waitBed = false; beThere(); }       // into bed when you're not watching
    if (me.mode === 'walk' && me.path && !me.paused) walk(F);
    else if (me.mode === 'turn') turnRound(F);
    else if (me.mode === 'sit' || me.mode === 'stand') changeSeat(F);
    else if (me.mode === 'idle' && !F.mine) idle(F);
    keepDoor();
    if (F.mine) attend(F, 2.4, 3.4);
    else if (me.faceBack !== undefined && me.mode === 'idle' && standing() && d > 1.8 && turnTo(me, me.faceBack, dt * 1.6) < 0.03) me.faceBack = undefined;
    if (me.mode !== 'lie') setPose();
    sleep(F);
    if (F.seen && !F.mine && !me.asleep) { unprompted(F); glance(F); }
    lately.sinceTalk += dt;
    // a promise kept: the Wednesday after he said he'd sit in, he does, whether or not you were there. He tells you of it himself, if you've been
    // about for some of it; once a week has gone by, or if you knew nothing of it, it's simply done
    if (id === 'desmond' && mem.outcome === 'played' && !mem.flags.desmond_played_done) {
      let wed = mem.outDay || F.day; while (weekdayOf(wed) !== 'wed') wed++;
      if (F.day > wed + 6 || F.day > wed && !(mem.flags.desmond_wed_seen || mem.flags.desmond_snare && F.day <= wed + 2)) { mem.flags.desmond_played_done = mem.flags.desmond_brushes_out = true; C.save(); }
    }
    if (W.expecting && !me.born && (!F.seen || !me.row) && C.flagOn(W.expecting)) { me.born = true; afterBaby(p.geo); }
    place(F);
    if (F.seen) moveBody(F);
    wasSeen = F.seen;
    if (W.plays) playPiano(F);
  }
  // their body, and what's in their hands. If they can't be in the picture, or are lying asleep (quite still), it moves less often, but by as much
  // in the end: as soon as they might be, it's where it would have been. (keepUp: so that not everybody's falls due at the same moment)
  const keepUp = 0.75 + 0.5 * (cast.length * 0.618 % 1); let wasSeen = false, handsT = 0;
  p.loosen = () => letGo(p);
  function moveBody({ dt, d, mine }) {
    if (!ctx.everyFrame && !mine && wasSeen) {
      const wait = !C.view.sees(p.group) || me.mode === 'lie' && me.asleep && d > 5 ? UNSEEN : 0;
      if (p.owed + dt < wait * keepUp) { p.owed += dt; handsT += dt; return; }
    }
    letGo(p); p.update(dt); useHands(dt + handsT); handsT = 0;
  }
  // the next thing in their day (they set off a little early, so as to be there on time)
  let waitUp = 0;
  function keepTheDay({ dt, jump, P, h, day, wx, seen, d, same, mine }) {
    const want = dueRow(h, day, wx); if (want === me.row || mine || me.mode === 'sit' || me.mode === 'stand') return;
    // (somebody's standing where they'd get up to: when they've gone)
    if (seen && !jump && me.pose !== 'stand') { const a = me.pose === 'lie' ? bedside(me.x, me.z) : standAfter(p, me.seat, size); if (crowd.taken(a.x, a.z, body) && (waitUp += dt) < 60) return; } waitUp = 0;
    const was = me.row; me.row = want; me.leg = want[4].walk ? nearestLeg(want[4].walk) : 0; me.waitBed = false; showProp(null);
    const T = resolve(want[4]), there = train.visible(carAt(T.z));
    if (!was || jump || !seen && !there) { beThere(); return; }
    if (seen && d < 4 && same) { me.row = was; bark('invite', { to: want[2] }, 0.8); me.row = want; }
    lately.following = 0;
    if (!seen && there && d > 30) {        // coming from the next car but one, not out of thin air
      me.pose = 'stand'; me.seat = null; me.via = null; me.y = 0;
      const kp = carAt(P.z), from = KS[KS.indexOf(kp) + (carAt(T.z) <= kp ? -2 : 2)]; if (from) { me.x = aisleX(from); me.z = U(from, 11); }
    }
    setOff();
  }
  let slow = 0;
  function walk({ dt, dh, P, seen, d, same }) {
    const s = spot(), ahead = (P.x - me.x) * Math.sin(me.yaw) + (P.z - me.z) * Math.cos(me.yaw), pace = W.pace || 1;
    let v = s.line ? 0.8 : (man ? 1.12 : 1.16) * (s.walk ? 0.86 : 1); v *= pace; if (!seen) v *= Math.max(9, dh / dt * 180);
    if (seen && !throughDoors(d)) v = 0;
    // round anybody in the way
    const pacing = v; if (seen) v = crowd.step(body, v, dt, me.T.kind === 'stand' && !s.line); else stepAlong(me, v * dt, dt);
    if (me.ghost > 0 && me.ghost <= dt && !crowd.clearOf(body)) me.ghost = 0.5;
    // you, and there's no way round you: they say so
    if (seen && body.by && body.by.you && d < 0.9) { me.wait += dt; if (me.wait > 1.2 && me.wait - dt <= 1.2) bark('near', {}, 1); } else me.wait = 0;
    slow = v < 0.2 && pacing > 0 ? slow + dt : v < 0.2 ? 1 : 0; if (slow > 0 && slow < 0.25) v = pacing;             // (not for a moment's pause)
    const clip = v > 0.2 ? (v < 0.95 ? 'walk_slow_01' : 'walk_neutral_01') : 'idle_neutral_02';
    if (me.walkClip !== clip) { p.play(clip, { fade: 0.3, speed: v > 0.2 ? pace / (W.size || 1) : 1 }); me.walkClip = clip; }
    if (me.s >= me.len - 0.01) { me.walkClip = null; arrive(); }
    if (followed(dt, d, ahead, same)) effects({ close: 1 });
  }
  // open the doors they come to, and shut them behind; false while one is still opening. (A door somebody opened is owed a shutting: the last of
  // those going through does it, not the first, in the next one's face)
  function throughDoors(d) {
    let clear = true;
    for (const D of me.doors) {
      if (!D.done && me.s > D.at - 0.9 && me.s < D.at + 0.5) {
        if (!D.d.open) { D.d.open = D.d.owed = true; if (d < 8 && ctx.sfx) ctx.sfx('door'); } D.done = true;
      }
      if (D.done && !D.shut && me.s < D.at + 0.3 && D.d.k < 0.8) { clear = false; if (!D.d.open) D.d.open = D.d.owed = true; }
      if (D.done && !D.shut && me.s > D.at + 1.1) { D.shut = true; shutBehind(D, body, crowd); }
    }
    return clear;
  }
  function turnRound({ dt, near }) {
    if (comeRound(dt) && me.settled && near && !spot().walk) bark('arrive', {}, 0.7);
  }
  function changeSeat({ dt, near }) {
    me.t -= dt;
    const k = 1 - Math.max(0, me.t) / me.t0, e = soft(k), sitting = me.mode === 'sit'; me.y = sitting ? me.T.y * e : me.y0 * (1 - e);
    if (me.t <= 0) { thenDo(); if (sitting && near) bark('arrive', {}, 0.8); }
  }
  function idle({ dt, seen, d }) {
    rest(dt);
    // on a round: on to the next place
    const w = spot().walk;
    if (w && me.settled && (me.pause -= dt * (seen ? 1 : 2)) <= 0 && !(d < 1.6 && lately.sinceTalk < 12)) {
      me.leg = (me.leg + 1) % w.length; me.faceBack = undefined; walkOn(); me.settled = true;
    }
  }
  // asleep in bed, or dropping off by the fire
  function sleep({ dt, mine }) {
    if (spot().doze && me.settled) { me.dozeT = (me.dozeT ?? 8) - (mine ? 0 : dt); me.asleep = me.dozeT <= 0; } else me.asleep = me.mode === 'lie';
    p.face.sleep = me.asleep ? 1 : 0; if (me.asleep && !mine) p.lookAt.target = null;
  }
  // the piano is heard from further off than whoever's playing it is seen
  function playPiano({ dt, d, same, mine, wx }) {
    const s = ctx.snd && ctx.snd(), N = C.pianist;
    if (!(spot().piano && me.settled && me.pose === 'seat')) { if (N.who === id) { N.quiet(s); N.stop(); N.who = null; } return; }
    N.who = id;
    if (d < 60) N.update(dt, spot().tune, s, { dist: d, sameCar: same, talking: mine, slow: wx === 'rain' || wx === 'drizzle' });
  }

  // you can't walk through them: the box they fill, unless they're in bed or squeezing by (the same box each time, moved)
  const box = [0, 0, 0, 0];
  function solid() {
    if (!p.group.visible || me.pose === 'lie' || me.ghost > 0) return null;
    box[0] = me.x - girth.wide; box[1] = me.z - girth.wide; box[2] = me.x + girth.wide; box[3] = me.z + girth.wide; return box;
  }

  const api = {
    id, get name() { return nameOf(id); }, person: p, me, mem, lines, update, start, address, end, run, listen, gesture, bark, snapshot, closer: (n) => effects({ close: n, kind: 'topic' }), beThere, beAt, setOff, leaving,
    place: () => (me.row ? placeNow() : null), get following() { return lately.following; },
    solid, solids: () => (solid() ? [box] : []),
    act: { obj: hit, reach: 2.1,
      label: () => (talk.on || !p.group.visible ? null : (me.asleep ? 'wake ' : 'talk to ') + (mem.met ? nameOf(id) : W.role)),
      use: start },
  };
  return api;
}
