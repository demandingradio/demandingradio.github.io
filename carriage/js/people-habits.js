// Carriage: the habits June and the cast have in common. June came first and the cast were modelled on her; whatever is the same in both,
// or differs only in a number, is here once: the box you aim at, how they rest, how they turn to you and look away again, and what they
// notice of you. What differs is in their own files (june*.js; cast-person.js, cast-spots.js, cast-talk.js, cast-things.js), which are what uses this.
// In all of it, `me` is a person's own state (where they are, their mode and pose), `p` their body (people.js), F the frame (see their update).
import * as THREE from '../vendor/three.module.js';
import { turnTo } from './moving.js';
import { wrap, pick } from './util.js';

// the seat you're in, if you're in one (P: you)
export const yourSeat = (P) => (P.mode === 'sit' ? P.seat : null);

// ---------- their body ----------
// nobody behind you, or out of the sun's box, is drawn: this is how much room they take
export function boundBody(p) { p.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.35); p.mesh.frustumCulled = true; }
// what you aim at to talk to them (never seen)
export function makeAimBox(scene) {
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.7, 0.5), new THREE.MeshBasicMaterial({ visible: false })); scene.add(hit); return hit;
}

// ---------- resting ----------
// the clips they rest in: on their feet, and in a seat (at a table, or an easy chair)
export const ON_FEET = ['idle_neutral_01', 'idle_neutral_02', 'idle_neutral_03', 'idle_neutral_04', 'idle_neutral_05'];
const AT_TABLE = ['sit_table_idle_neutral_01', 'sit_table_idle_relaxed_01'],
  EASY_CHAIR = ['sit_chair_idle_neutral_01', 'sit_chair_idle_relaxed_01', 'sit_chair_breathe_01'];
export const restingClips = (seat) => (seat.how === 'table' ? AT_TABLE : EASY_CHAIR);

// settle(fade): back to resting, their own way; extras(): the little things they might do where they are.
// Gives back { rest(dt), thenDo(), turnRound(dt) }
export function makeRest({ me, p, settle, extras }) {
  // vary how they rest now and then; sometimes one of the little things they do
  function rest(dt) {
    if (me.once > 0) { me.once -= dt; if (me.once <= 0) settle(0.5); return; }
    if ((me.idleNext -= dt) > 0) return;
    const ex = extras();
    if (ex.length && Math.random() < 0.4) { const c = pick(ex); p.play(c, { fade: 0.5, restart: true }); me.once = Math.max(2, p.clipLen(c) - 0.5); }
    else settle(0.8);
    me.idleNext = 10 + Math.random() * 14;
  }
  // what they were on their feet, or getting up, or turning round to do
  const thenDo = () => { const f = me.after; me.after = null; me.mode = 'idle'; if (f) f(); else settle(); };
  // round to me.turnTo, on the spot, a little each frame; true when they've got there (and begun what they turned round to do)
  function turnRound(dt) {
    if (turnTo(me, me.turnTo, dt * 2.6) > 0.05) { if (p.currentName !== 'walk_slow_01') p.play('walk_slow_01', { fade: 0.25, speed: 0.75 }); return false; }
    me.yaw = me.turnTo; thenDo(); return true;
  }
  return { rest, thenDo, turnRound };
}

// ---------- while you talk, and where they look ----------
// talk: the box the conversation is in (talk.js); mine(): is it them you're talking to?; settle(fade): as above
export function makeManners({ me, p, ctx, talk, mine, settle }) {
  const lookAwayIn = (ms) => setTimeout(() => { if (!mine()) p.lookAt.target = null; }, ms);
  // the start of a conversation: they look at you, and stop where they are if they were walking
  function hello() {
    ctx.onTalk && ctx.onTalk(true); p.lookAt.target = ctx.cam.position; p.lookAt.weight = 1;
    if (me.mode === 'walk') { me.paused = true; p.play('idle_neutral_02', { fade: 0.4 }); }
  }
  // each frame of it. turn: how quickly they turn to face you; far: how many metres off you have to go to end it
  function attend({ dt, d }, turn, far) {
    const who = talk.with;
    if (me.once > 0) { me.once -= dt; if (me.once <= 0 && me.pose === 'stand') who.listen(); }
    if (me.faceYou !== undefined && me.pose === 'stand' && turnTo(me, me.faceYou, dt * turn) < 0.03) me.faceYou = undefined;
    talk.tick(dt); p.lookAt.target = ctx.cam.position; if (d > far) who.end(false);
  }
  // the end of it: they look away in a moment, and go on with what they were doing
  function goodbye() {
    talk.close(); p.face.talking = false; p.face.raise = p.face.frown = 0; p.lookAt.weight = 0.6; lookAwayIn(2500); ctx.onTalk && ctx.onTalk(false);
    if (me.paused) { me.paused = false; me.walkClip = null; } else if (me.mode === 'idle' && !me.once) settle(0.6);
  }
  // while the tiny orchestra plays (band.js) it's the piano they look at, for a good while at a time, if it's anywhere before them
  function small(dt) {
    const B = ctx.band && ctx.band(); if (!B || !B.playing) return false; const m = B.middle, x = m.x - me.x, z = m.z - me.z;
    if (p.lookAt.target || me.mode !== 'idle' || x * x + z * z > 200 || Math.abs(wrap(Math.atan2(x, z) - me.yaw)) > 1.8 || Math.random() > dt * 0.12) return false;
    p.lookAt.target = m; p.lookAt.weight = 0.7; lookAwayIn(5000 + Math.random() * 9000); return true;
  }
  // their eyes go to you now and then, if you're near and in front of them
  function glance({ dt, P, d }) {
    if (small(dt)) return;
    if (!p.lookAt.target && d < 3.5 && me.mode === 'idle' && Math.abs(wrap(Math.atan2(P.x - me.x, P.z - me.z) - me.yaw)) < 1.3 && Math.random() < dt * 0.25) {
      p.lookAt.target = ctx.cam.position; p.lookAt.weight = 0.8; lookAwayIn(1800 + Math.random() * 2500);
    }
  }
  return { hello, attend, goodbye, lookAwayIn, glance };
}

// ---------- what they notice of you, and say without being spoken to ----------
// lately: how things have been between you ({ following, sinceTalk, leaveWatch }: see june-talk.js, cast-talk.js); bark(trigger, more, chance): say something
// in passing; youNow(): the set of your states. rules: { place(x, z): which room, together(a, b): are those within earshot?, enter: the chance they speak when
// you come in, quiet: seconds near them before they break the silence, gone, leave: how far you go before they say goodbye, and the chance they do }
export function makeNotice({ me, talk, lately, bark, youNow, rules }) {
  // are you following? (behind them, close, while they walk; ahead: how far in front of them you are). True at the moment they're sure of it
  function followed(dt, d, ahead, same) {
    if (d < 5 && ahead < -0.3 && same) {
      lately.following += dt; if (lately.following > 8 && lately.following - dt <= 8) { bark('follow', {}, 0.9); return true; }
    }
    else lately.following = Math.max(0, lately.following - dt * 0.5);
    return false;
  }
  let lastPlace = null, lastSeat = null, quiet = 0;
  function unprompted({ dt, P, d }) {
    const pl = rules.place(P.x, P.z), still = me.mode === 'idle';
    if (pl !== lastPlace) { if (rules.together(pl, rules.place(me.x, me.z)) && d < 9 && lastPlace) bark('enter', {}, rules.enter); lastPlace = pl; }
    if (d < 3 && still && !talk.on) quiet += dt; else quiet = 0; if (quiet > rules.quiet) { quiet = 0; bark('idle', {}, 0.7); }
    if (d < 2.6 && lately.sinceTalk > 40 && still) bark('near', {}, dt * 0.15);
    if (lately.leaveWatch > 0) { lately.leaveWatch -= dt; if (d > rules.gone) { lately.leaveWatch = 0; bark('leave', {}, rules.leave); } }
    const ps = yourSeat(P); if (ps && ps !== lastSeat && youNow().has('with')) bark('sit', {}, 0.9); lastSeat = ps;
  }
  return { followed, unprompted };
}
