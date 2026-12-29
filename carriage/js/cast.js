// Carriage: the rest of the people on the train. This file gathers them: it loads each one (makePerson, in
// cast-person.js), remembers what has passed between you and them (localStorage), and runs them all. Around it:
//   cast-day.js        who they are, and where each of them is at every hour
//   cast-person.js     one person: walking, sitting, sleeping, and what they do each frame
//   cast-spots.js      where they go: which row of their day, which seat
//   cast-talk.js       what they say, and what it changes between you
//   cast-things.js     the box you aim at, what they wear and hold, their blanket
//   cast-hold.js       hands on the keys, feet on the pedals, holding things (cast-arms.js bends the arm)
//   cast-props.js      what they carry and wear
//   cast-piano.js      what Felix plays; cast-furniture.js: the post counter, the notice board, Nico's berth
//   cast-story.js      what comes and goes: Enid's clue, the shoes at night, the Wednesday table
//   moving.js, walkmap.js, talk.js, people-view.js, people-habits.js      shared with June (june.js)
//   ../people/<id>-lines.json           what they say
import { loadPerson } from './people.js';
import { waysOf } from './walkmap.js';
import { KS } from './train-measure.js';
import { makeTalkBox, keeper } from './talk.js';
import { makeView } from './people-view.js';
import { crowdOf } from './passing.js';
import { WHO } from './cast-day.js';
import { makePianist } from './cast-piano.js';
import { makePerson } from './cast-person.js';
import * as THREE from '../vendor/three.module.js';
import { makeStory } from './cast-story.js';
import { makeKit } from './kit.js';
import { makeShowing } from './showing.js';
import { pick } from './util.js';

const SAVE = 'carriage_cast', PEOPLE = new URL('../people/', import.meta.url).href;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ctx: what June is given (see june.js), and { june(): her handle, renderer }. ctx.everyFrame: true for the recorder (carriage-dev/people), which
// compares one version of the game with another step by step: then everybody does everything on every frame, seen or not, and saves at once
export async function makeCast(ctx) {
  const { train, room } = ctx, june = () => ctx.june && ctx.june();
  const ways = waysOf(train, room), view = makeView(ctx), pianist = makePianist(), talk = makeTalkBox('cast', ctx.sfx), cast = [];

  // ---------- what has passed between you and each of them ----------
  const blank = (id) => ({ close: WHO[id].start, stage: 0, outcome: undefined, outDay: 0, flags: {}, seen: {}, met: false, gainDay: 0, gain: 0 });
  let store = { k: {}, day: 1, p: {} };            // k: what the whole train knows; p: each person
  try { store = { ...store, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch (e) { /* a first journey */ }
  for (const id of Object.keys(WHO)) store.p[id] = { ...blank(id), ...store.p[id] };
  const save = keeper(SAVE, () => store, () => ctx.everyFrame);
  // the day is June's (hers turns over at four in the morning, theirs at midnight)
  const dayNow = () => { const j = june(), h = ctx.getHours(); if (j) store.day = j.mem.day + (h < 4 ? 1 : 0); return store.day; };
  const flagOn = (f) => {
    if (store.k[f]) return true;
    const j = june(); if (j && j.mem.flags[f]) return true;
    for (const id in store.p) if (store.p[id].flags[f]) return true;
    return false;
  };

  // what they share. woke: how long you count as just woken (after sleeping, or letting the hours pass); barkAt: when any of them last spoke in passing
  const shared = { ctx, cast, talk, june, pianist, view, path: ways.path, grid: ways.grid, store, save, dayNow, flagOn, woke: 0, barkAt: 0 };

  // what they have with them (kit.js), and what they take out to show you
  shared.kit = makeKit({ scene: ctx.scene, train, cast, getHours: ctx.getHours, day: dayNow, flag: flagOn, june, outings: ctx.outings });
  const pocket = new THREE.Vector3(); let shower = null;
  const showing = makeShowing({ scene: ctx.scene, cam: ctx.cam, play: ctx.use.play, from: () => { const me = shower; return () => pocket.set(me.x + Math.sin(me.yaw) * 0.25, me.pose === 'seat' ? 0.8 : 1.0, me.z + Math.cos(me.yaw) * 0.25); } });
  shared.showing = { show(what, lines, me) { if (!what && !showing.up) return; shower = me; showing.show(what, lines); } };

  // a story you'd already heard, before what it leaves behind it was being kept: that's put right as they come aboard
  function catchUp(mem, lines) {
    for (const e of lines) if (e.set && mem && mem.seen[e.id]) for (const [k, v] of Object.entries(e.set)) { const kept = k.startsWith('k_') ? store.k : mem.flags; if (kept[k] === undefined) kept[k] = v; }
  }

  // ---------- everyone comes aboard, one at a time, so the train doesn't stutter ----------
  async function board(onEach) {
    for (const k of KS.slice(1, -1)) { ways.through(k); await wait(40); }
    for (const id of Object.keys(WHO)) {
      try {
        const [p, lines] = await Promise.all([
          loadPerson(id, ctx.renderer).then((q) => q.animate(WHO[id].sex, WHO[id].size)),
          fetch(PEOPLE + id + '-lines.json').then((r) => r.json()),
        ]);
        for (const t of [p.mat.map, p.mat.normalMap]) { ctx.renderer.initTexture(t); await wait(30); }
        catchUp(store.p[id], lines); const one = makePerson(id, p, lines, shared); cast.push(one); onEach && onEach(one);
      } catch (e) { console.warn(id, 'missed the train:', e); }
    }
  }

  // ---------- each frame ----------
  const find = (id) => cast.find((c) => c.id === id);
  const story = makeStory(train, { people: () => store.p, find, day: dayNow, getHours: ctx.getHours, you: () => ctx.P });
  let prevH = ctx.getHours(), asideT = 20;
  function update(dt) {
    if (!(dt > 0)) return;       // (two frames at the same instant: no time has passed, and there is nothing to divide by)
    const h = ctx.getHours(); let dh = h - prevH; if (dh < -12) dh += 24; prevH = h;
    if (dh > 1) shared.woke = 600; shared.woke = Math.max(0, shared.woke - dt);
    dayNow(); if (!ctx.everyFrame) view.look();
    if (!june()) crowdOf(train, ways.grid, ctx.P).look(dt);
    for (const c of cast) c.update(dt, dh);
    shared.kit.update(dt); showing.update(dt);
    story(dt);
    if ((asideT -= dt) <= 0) { asideT = 14 + Math.random() * 16; overhear(); }
  }
  // what of them you can't walk through (the list is used again each time)
  const inTheWay = [];
  function solids() {
    inTheWay.length = 0; for (const c of cast) { const b = c.solid(); if (b) inTheWay.push(b); }
    for (const b of train.wednesday.solids()) inTheWay.push(b);
    return inTheWay;
  }
  // two of them in one room, and you near enough to hear
  function overhear() {
    const P = ctx.P, q = cast.filter((c) => c.person.group.visible && Math.hypot(c.me.x - P.x, c.me.z - P.z) < 7 && c.snapshot().with.size);
    if (q.length && !talk.on) pick(q).bark('aside', {}, 0.8);
  }

  return {
    cast, kit: shared.kit, showing, board, update, pianist, path: ways.path, key: talk.key, click: talk.click, wheel: talk.wheel, busy: () => !!talk.on, box: talk, store: () => store,
    solids, acts: () => cast.map((c) => c.act), of: find,
    // have you spoken to them, and do you know who they are?
    knows: (id) => !!(store.p[id] && store.p[id].met && !(WHO[id].until && !flagOn(WHO[id].until))),
    // who's in that seat, if anybody
    inSeat: (s) => { const c = cast.find((q) => q.me.seat && q.me.seat.src === s); return c ? c.name : null; },
    reset() { save.forget(); for (const id of Object.keys(WHO)) Object.assign(store.p[id], blank(id)); store.k = {}; },
  };
}
