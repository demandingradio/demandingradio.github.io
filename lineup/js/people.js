// Line-up: June and the cast, standing in the line. They are the game's own people, run by the game's own code (june.js, cast-person.js and all
// they use): this file only gives them somewhere to be. Each is wrapped the same way (a `one`), so the page can ask any of them to do anything:
//   one.go(goal, moment)     send them somewhere: { kind: 'stand' | 'seat' | 'lie' | 'walk', ... } (see goalRow)
//   one.plan([...])          a list of things to do in turn (moves.js makes them)
//   one.begin() / one.play(item)      talk to them as in the game / have them say one particular line (lines.js lists them)
import * as THREE from '/carriage/vendor/three.module.js';
import { loadPerson } from '/carriage/js/people.js';
import { makePerson } from '/carriage/js/cast-person.js';
import { WHO, DAYS, rowAt } from '/carriage/js/cast-day.js';
import { makeTalkBox, parseLine, keeper } from '/carriage/js/talk.js';
import { makePianist } from '/carriage/js/cast-piano.js';
import { makeView } from '/carriage/js/people-view.js';
import { waysOf } from '/carriage/js/walkmap.js';
import { turnTo } from '/carriage/js/moving.js';
import { makeJune } from '/carriage/js/june.js';
import { dayAt, makeJuneDay } from '/carriage/js/june-day.js';
import { carFront } from '/carriage/js/train-measure.js';
import { M } from '/carriage/js/train-materials.js';
import { byKind } from '/carriage/js/talk.js';
import JUNE_LINES from '/carriage/people/june-lines.js';
import { noticing } from '/carriage/people/you-lines.js';
import { list } from '/carriage/js/util.js';
import { LINE, FORWARD, FACE, stationZ } from './stage.js';

export const IDS = ['june', ...Object.keys(WHO)], SAVE = 'lineup_cast';
export const REAL = Object.fromEntries(Object.keys(DAYS).map((id) => [id, DAYS[id]]));         // their real days (DAYS itself is given over to the line)
// June's day as rows like the others' (the game keeps hers to itself, but will say where she is at any hour)
const JUNE_DAY = []; for (let h = 4; h < 28; h += 0.05) { const e = dayAt(h % 24, 1, false); if (JUNE_DAY[JUNE_DAY.length - 1] !== e) JUNE_DAY.push(e); }
JUNE_DAY.push(dayAt(15, 2, false));
if (JUNE_DAY[0] === JUNE_DAY[JUNE_DAY.length - 2]) JUNE_DAY.shift();
const U = (z) => carFront(10) - z;
const clone = (o) => JSON.parse(JSON.stringify(o)), putBack = (o, was) => { for (const k of Object.keys(o)) if (!(k in was)) delete o[k]; Object.assign(o, clone(was)); };

// ctx: { scene, renderer, cam, P (where you are), stage, moment, sound(): the game's Sound or null, onTalk(on), only: which of the cast come (all of them, unless said) }
export function makePeople(ctx) {
  const { scene, renderer, cam, P, stage, moment } = ctx, all = [];
  const train = { cars: stage.cars, movers: [], M, visible: () => true, close: () => true, peep: new Set() }, FAR = [900, 900, 901, 901];
  const room = { group: { visible: true }, seats: [], solid: [], door: { box: FAR, open: false, k: 0 } }, use = { doors: [] };
  waysOf(train, room).path = stage.path;                    // (June asks the train's own map the way)
  const sfx = (k) => { const s = ctx.sound(); if (s && k !== 'door') s.sfx(k); };
  const base = { scene, train, room, use, P, cam, renderer, getHours: () => moment.hour, getWeather: () => moment.weather, getTunnel: () => moment.tunnel, busy: () => true, sfx, snd: ctx.sound,
    you: () => new Set(['standing', ...moment.you]), onTalk: ctx.onTalk };

  // ---------- what the cast share (as cast.js has it) ----------
  const blank = (id) => ({ close: WHO[id].start, stage: 0, outcome: undefined, outDay: 0, flags: {}, seen: {}, met: false, gainDay: 0, gain: 0 });
  let store = { k: {}, day: 1, p: {} }; try { store = { ...store, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch { /* none yet */ }
  for (const id of Object.keys(WHO)) store.p[id] = { ...blank(id), ...store.p[id] };
  const save = keeper(SAVE, () => store, () => false), talk = makeTalkBox('cast', '25vh', sfx), pianist = makePianist(), view = makeView({ scene, train, cam }); let june = null;
  const flagOn = (f) => !!store.k[f] || !!(june && june.mem.flags[f]) || Object.values(store.p).some((q) => q.flags[f]);
  // each has their own idea of who's near: whoever `one.company` says is, standing a little way off
  function shares(one) {
    const near = (id, dx) => ({ get x() { return one.me.x + 2.4; }, get z() { return one.me.z + dx; }, pose: 'stand', id });
    const stubs = new Map(), there = (id) => { if (!stubs.has(id)) stubs.set(id, { id, me: near(id, stubs.size % 2 ? 1.6 : -1.6), place: () => one.api.place(), leaving: () => false }); return stubs.get(id); };
    const who = { [Symbol.iterator]: () => [...one.company].filter((id) => id !== 'june' && WHO[id]).map(there)[Symbol.iterator](), length: Object.keys(all).length,
      some: (f) => [...who].some(f), find: (f) => [...who].find(f) };
    const juneMe = { get x() { return one.company.has('june') ? (moment.juneWithYou ? P.x + 0.4 : one.me.x + 2.6) : 5000; }, get z() { return one.company.has('june') ? (moment.juneWithYou ? P.z : one.me.z - 4) : 5000; } };
    const hers = { busy: () => !!(june && june.busy()), get mem() { return june.mem; }, me: juneMe };
    return { ctx: base, cast: who, talk, june: () => (june ? hers : null), pianist, view, path: stage.path, store, save, dayNow: () => (store.day = moment.day), flagOn, woke: 0,
      get barkAt() { return moment.chatty ? shared.barkAt : 1e12; }, set barkAt(v) { shared.barkAt = v; } };
  }
  const shared = { barkAt: 0 };

  // ---------- a row of a day, made for the line ----------
  function goalRow(one, g, place, act) {
    const x = one.forward ? FORWARD : LINE, z = one.z; let spot;
    if (g.kind === 'seat') { const f = one.take(g.seat, g.car); spot = { seat: stage.seatOf(f) }; }
    else if (g.kind === 'lie') { one.take('bed'); spot = { lie: [10, 0.64, 0.6, U(z)] }; }
    else if (g.kind === 'walk') { one.leave(); spot = { walk: g.stops.map(([dx, dz, yaw, pl]) => [10, x + dx, U(z + dz), yaw, pl]), pause: g.pause || [2, 4] }; }
    else { one.leave(); spot = { at: [10, x + (g.dx || 0), U(z + (g.dz || 0)), g.yaw ?? FACE] }; }
    for (const k of ['clip', 'prop', 'piano', 'tune', 'doze', 'still', 'ball', 'speed']) if (g[k] !== undefined) spot[k] = g[k];
    return [0, 24, place, act, spot];
  }

  // ---------- what every one of them has ----------
  function wrap(id, i) {
    const W = WHO[id] || {}, one = {
      id, i, W, z: stationZ(i), name: id === 'june' ? 'June' : W.name, role: id === 'june' ? 'your wife' : W.role, forward: false, company: new Set(), place: 'dining', act: 'talking', goal: { kind: 'stand' }, piece: null, old: [], queue: [], step: null, stepT: 0, ready: false,
      // furniture: out it comes, and the last piece goes once they're out of it
      take(kind, car = 10) { const f = stage.bring(i, kind, { big: !!W.big, car }); if (one.piece && one.piece !== f) one.old.push(one.piece); one.old = one.old.filter((q) => q !== f); one.piece = f; return f; },
      leave() { if (one.piece) one.old.push(one.piece); one.piece = null; },
      arrived: () => (one.me.mode === 'idle' || one.me.mode === 'lie') && !one.me.waitBed && one.there(),
      home: () => one.goal.kind === 'stand' && !one.goal.clip && !one.goal.dz && !one.goal.dx,
      plan(todo) { one.halt(); one.queue = [...todo]; },
      halt() { const s = one.step; one.queue = []; one.step = null; if (s && (s.clip || s.feel)) one.rest(); },
      rest() { const m = one.me, p = one.person; p.face.smile = p.face.frown = p.face.raise = 0; p.face.talking = false; if (m.mode === 'idle') m.once = 0.01; },
      busy: () => !!(one.step || one.queue.length),
      clip(name) { one.person.play(name, { fade: 0.35, restart: true }); one.me.once = 1e9; },
      // a feeling, as a line of theirs would show it
      feel(tag, secs) { one.gesture(tag === 'talking' ? null : tag, true); if (tag !== 'listening') one.person.face.talking = tag === 'talking' || !['yawn', 'drink'].includes(tag); else one.person.play('gestic_listen_neutral_01', { fade: 0.5 }); one.me.once = Math.max(one.me.once || 0, secs); },
      tick(dt) {
        if (!(dt > 0)) return; const m = one.me;
        if (one.old.length && one.arrived()) { for (const f of one.old) if (f !== one.piece) stage.away(f); one.old = []; }
        // in the line they face front again when you've done with them
        if (m.mode === 'idle' && m.pose === 'stand' && !one.talking() && m.faceYou === undefined && one.arrived() && one.goal.kind === 'stand') { m.faceBack = undefined; turnTo(m, one.goal.yaw ?? FACE, dt * 1.8); }
        if (one.step) {
          one.stepT += dt; const s = one.step;
          if (s.go ? one.arrived() && one.stepT > 0.3 || one.stepT > 60 : one.stepT >= (s.wait ?? s.secs)) { if (s.clip || s.feel) one.rest(); one.step = null; }
        }
        if (!one.step && one.queue.length && !one.talking()) {
          const s = one.step = one.queue.shift(); one.stepT = 0;
          if (s.go) one.go(s.go, s); else if (s.clip) one.clip(s.clip); else if (s.feel) one.feel(s.feel, s.secs);
        }
      },
      // what's between you, before and after: listening through their lines must change nothing
      hold() { one.kept ||= { mem: clone(one.mem), k: clone(store.k) }; }, unhold() { if (!one.kept) return; putBack(one.mem, one.kept.mem); putBack(store.k, one.kept.k); one.kept = null; one.save(); },
      talking: () => !!one.box.on && one.box.with === one.self,
      // have them say this very line, in the game's own box, however it would have come about. then: when it's been said
      play(item, then) {
        one.box.hush(); one.hold();
        if (item.kind === 'bark') { if (one.talking()) one.self.end(false); passing(one, item); return; }
        const say = () => { one.box.say(item.say, then, true); one.saying = item; };
        if (!one.talking()) { if (one.me.mode === 'walk') one.go(one.goal, { now: true }); one.start(); }
        if (!one.talking()) return; one.box.open(one.self); one.saying = item;
        if (item.ask) { one.box.offer([{ ask: item.ask, node: { mine: say }, topic: true }]); one.box.choose(0); } else say();
      },
    };
    return one;
  }
  // (as bark() does it in cast-talk.js, but for the line we want)
  function passing(one, item) {
    const parts = item.say.map(parseLine), length = parts.reduce((t, l) => t + l.text.length, 0), to = item.trigger === 'aside' ? list(item.entry.when && item.entry.when.with)[0] : null;
    one.box.bark(one.api.name.toUpperCase() + (to ? ', TO ' + (to === 'june' ? 'JUNE' : (WHO[to] || { name: to }).name.toUpperCase()) : ''), parts.map((l) => l.text).join(' '), 2800 + length * 48);
    one.saying = item; one.gesture(parts[0].tag, false); const p = one.person; p.face.talking = true; clearTimeout(one.hushT); one.hushT = setTimeout(() => { if (!one.talking()) p.face.talking = false; }, Math.min(5000, 700 + length * 45));
    if (!to) { p.lookAt.target = cam.position; p.lookAt.weight = 0.9; } setTimeout(() => { if (!one.talking()) p.lookAt.target = null; }, 3800);
  }
  // every line said, by whichever road, is known for what it is (so a note can say which line it's about)
  listenTo(talk);
  function listenTo(box) { const say = box.say; box.say = (lines, then, wait) => { const w = box.with, one = all.find((q) => q.self === w); if (one) { one.saying = one.find ? one.find(lines) : null; ctx.onSaid && ctx.onSaid(one, one.saying); } say(lines, then, wait); };
    const bark = box.bark; box.bark = (head, text, ms) => { bark(head, text, ms); const one = all.find((q) => head.split(', TO ')[0] === q.api.name.toUpperCase()); if (one && one.findBark) { const it = one.findBark(text); if (it) { one.saying = it; ctx.onSaid && ctx.onSaid(one, it); } } }; }

  // ---------- one of the cast ----------
  async function castOne(id, i) {
    const [p, lines] = await Promise.all([loadPerson(id, renderer).then((q) => q.animate(WHO[id].sex, WHO[id].size)), fetch(`/carriage/people/${id}-lines.json`).then((r) => { if (!r.ok) throw new Error('no lines'); return r.json(); })]);
    const one = wrap(id, i); Object.assign(one, { person: p, mem: store.p[id], box: talk, save, rows: REAL[id], realNow: () => realRow(id) });
    const api = makePerson(id, p, lines, shares(one)); one.api = one.self = api; one.me = api.me; one.lines = api.lines;
    const run = api.run; api.run = (node, isTopic) => (node.mine ? node.mine() : run(node, isTopic));
    Object.assign(one, { start: api.start, begin: api.start, gesture: api.gesture, snapshot: api.snapshot, there: () => api.me.settled, solid: api.solid,
      go(goal, { place = one.place, act = one.act, now = false } = {}) {
        if (one.talking()) api.end(false); one.goal = goal; one.place = place; one.act = act; const row = goalRow(one, goal, place, act); DAYS[id] = [row];
        if (now || !api.me.row) { api.me.row = row; api.me.leg = 0; api.me.waitBed = false; api.beThere(); }
        else api.me.settled = false;
      },
      setMoment(place, act) { one.place = place; one.act = act; const r = DAYS[id][0]; r[2] = place; r[3] = act; },
      update: (dt) => api.update(dt, 0),
      forget() { const f = blank(id); putBack(one.mem, f); one.mem.outcome = undefined; one.kept = null; save(); } });
    sync(one); one.go({ kind: 'stand' }, { now: true }); one.ready = true; return one;
  }

  // ---------- June ----------
  // The game's June decides for herself where to be. Here she's told, by way of the few places she keeps in mind (her window, a chair of each kind, bed),
  // which are moved to where we want her; and every frame she's told that what she's doing is just what she ought to be.
  async function theJune(i) {
    const one = wrap('june', i), before = new Set(scene.children);
    for (const [k, kind] of [[11, 'armchair'], [12, 'chair']]) stage.cars.find((q) => q.k === k).seats.push({ kind, near: new THREE.Vector3(LINE, 0.5, one.z), face: FACE });
    june = await makeJune({ ...base, quiet: () => !moment.chatty });
    for (const k of [11, 12]) stage.cars.find((q) => q.k === k).seats.length = 0;
    const me = june.me, D = june.debug, spots = {}, day = makeJuneDay({ ctx: base, me }), quilt = scene.children.find((o) => !before.has(o) && o.isMesh && o.material === M.duvet);
    for (const [k, id] of [['stand', 'window'], ['armchair', 'fire'], ['chair', 'jigsaw'], ['bed', 'sleep']]) { D.goTo([0, 24, id, 'dining', 'talking', []]); spots[k] = me.spot; }
    Object.assign(me, { mode: 'idle', pose: 'stand', seat: null, path: null, after: null });
    const rows = JUNE_DAY.map((e) => [e[0], e[1], e[3], e[4], e[5][0] === 'bed' ? { lie: [16, 0, 0, 0] } : e[5][0].seat ? { seat: Array.isArray(e[5][0].seat) ? e[5][0].seat : [16, 'armchair', 0, 0] } : { at: [16, 0, 0, 0], clip: e[2] === 'tuning' ? 'work_table' : undefined }]);
    const act = () => [0, 24, day.wanted(moment.hour, june.mem.day)[2], one.place, one.act, []];
    const asIs = () => { if (me.act) { me.act[2] = day.wanted(moment.hour, june.mem.day)[2]; me.act[3] = one.place; me.act[4] = one.act; } };
    Object.assign(one, { person: june.person, me, box: june.box, api: { place: () => one.place, name: 'June' }, rows, save: () => {}, lines: byKind([...JUNE_LINES, ...noticing('june')]), snapshot: () => { asIs(); return D.snapshot(); }, there: () => me.mode === 'idle' || me.mode === 'lie',
      realNow: () => { const e = dayAt(moment.hour, moment.day, ['rain', 'drizzle'].includes(moment.weather)); return [e[0], e[1], e[3], e[4]]; }, start: () => { asIs(); D.start(); }, begin: () => { asIs(); D.start(); }, solid: () => june.solids()[0],
      go(goal, { place = one.place, act: a = one.act, now = false } = {}) {
        one.toBed = null; if (one.talking()) D.end(false); one.goal = goal; one.place = place; one.act = a; let spot;
        if (goal.kind === 'walk') { const r = goal.stops.flatMap(([dx, dz, yaw]) => [{ go: { kind: 'stand', dx, dz, yaw } }, { wait: 2 }]); one.queue.unshift(...r); one.step = null; return; }
        if (goal.kind === 'seat') { const f = one.take(goal.seat, 10), s = f.seat; spot = spots[goal.seat === 'chair' ? 'chair' : 'armchair']; Object.assign(spot, { x: s.near.x, z: s.near.z, face: s.face, kind: s.kind === 'chair' ? 'chair' : s.kind === 'sofa' ? 'sofa' : 'armchair', src: s }); }
        else if (goal.kind === 'lie') { one.take('bed'); spot = spots.bed; }
        else { one.leave(); spot = spots.stand; Object.assign(spot, { x: (one.forward ? FORWARD : LINE) + (goal.dx || 0), z: one.z + (goal.dz || 0), yaw: goal.yaw ?? FACE, clip: goal.clip }); }
        me.paused = false; me.waitBed = false; const wasBed = me.pose === 'lie';
        const inBed = () => { me.x = 0.54; me.z = one.z; june.person.group.position.set(me.x, me.y, me.z); if (quilt) quilt.position.z = one.z; };
        if (now) { D.beThere(act(), spot); if (goal.kind === 'lie') inBed(); if (goal.clip) june.person.play(goal.clip, { fade: 0 }); return; }
        if (wasBed) { Object.assign(me, { pose: 'stand', x: 0.95, y: 0, z: one.z + 0.75, yaw: FACE, mode: 'idle' }); june.person.group.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), FACE); june.person.play('idle_stretch_arms_01', { fade: 0 }); if (quilt) quilt.visible = false; june.person.face.sleep = 0; }
        if (goal.kind === 'lie') { one.toBed = inBed; spot = spots.stand; Object.assign(spot, { x: 0.95, z: one.z + 0.75, yaw: FACE, clip: undefined }); }
        const e = act(), id = goal.kind === 'seat' ? (goal.seat === 'chair' ? 'jigsaw' : 'fire') : 'window'; e[2] = id; D.goTo(e); asIs();
      },
      setMoment(place, a) { one.place = place; one.act = a; asIs(); },
      update(dt) {
        if (!(dt > 0)) return; asIs(); june.update(dt); june.mem.day = moment.day;
        if (one.toBed && me.mode === 'idle' && !me.after) { const f = one.toBed; one.toBed = null; D.beThere(act(), spots.bed); f(); }
      },
      forget() { D.reset(); june.mem.day = moment.day; one.kept = null; } });
    Object.defineProperty(one, 'mem', { get: () => june.mem });
    one.arrived = () => !one.toBed && one.there() && !me.after;
    // her side of the talk box is only handed over when a conversation starts: start one, take it, and leave no trace
    one.z = stationZ(i); one.go({ kind: 'stand' }, { now: true }); const was = clone(june.mem); D.start(); const her = june.box.with; one.self = her; june.box.close(); june.person.face.talking = false; june.person.lookAt.target = null; me.faceYou = me.faceBack = undefined; putBack(june.mem, was); june.mem.day = moment.day; ctx.onTalk(false);
    one.gesture = her.gesture; const run = her.run; her.run = (node, isTopic) => (node.mine ? node.mine() : run(node, isTopic));
    sync(one); one.go({ kind: 'stand' }, { now: true }); listenTo(june.box); one.ready = true; return one;
  }

  // ---------- the moment, for each: where their own day has them at this hour, and who else is there ----------
  const sameRoom = (a, b) => a === b || a === 'bar' && b === 'piano' || a === 'piano' && b === 'bar';
  function sync(one) {
    if (one.fixed) return; const r = one.realNow(); one.place = r[2]; one.act = r[3]; if (one.ready) one.setMoment(r[2], r[3]);
    const z = whereabouts(one.id); one.company = new Set(IDS.filter((id) => id !== one.id && sameRoom(realPlace(id), r[2]) && Math.abs(whereabouts(id) - z) < (id === 'june' || one.id === 'june' ? 9 : 11)));
  }
  // (rowAt reads DAYS, which the line has taken over: the real one is put back for the asking)
  // (how far along the train: as in the game, only those within eleven metres count as there, or nine for June)
  function whereabouts(id) { const s = id === 'june' ? dayAt(moment.hour, moment.day, false)[5][0] : realRow(id)[4], p = s === 'bed' || s && (s.seat === 'roomA' || s.seat === 'roomB' || s.stand && s.stand !== 'piano') ? [16, 0, s === 'bed' ? 10 : 12] : s.stand === 'piano' ? [10, 0, 15.65] : s.seat || s.at || s.lie || s.walk[0]; return carFront(p[0]) - (s.seat && Array.isArray(s.seat) ? p[3] : s.lie ? p[3] : p[2]); }
  const realPlace = (id) => (id === 'june' ? dayAt(moment.hour, moment.day, false)[3] : realRow(id)[2]);
  function realRow(id) { const now = DAYS[id]; DAYS[id] = REAL[id]; try { return rowAt(id, moment.hour, moment.day, moment.weather, flagOn, store.p[id].outcome, (w) => (store.p[w] || {}).outcome); } finally { DAYS[id] = now; } }

  // ---------- coming in ----------
  async function load(onEach) {
    const first = await theJune(0); all.push(first); onEach(first);
    const todo = (ctx.only || Object.keys(WHO)).map((id, k) => [id, k + 1]), failed = [];
    const worker = async () => { while (todo.length) { const [id, i] = todo.shift(); try { const one = await castOne(id, i); all.push(one); all.sort((a, b) => a.i - b.i); onEach(one); } catch (e) { console.warn(id, 'did not come:', e); failed.push(id); } } };
    await Promise.all([worker(), worker(), worker(), worker()]); return failed;
  }
  function update(dt) {
    if (!(dt > 0)) return; view.look();
    for (const one of all) { one.tick(dt); one.update(dt); }
  }
  return { all, load, update, store, flagOn, sync, of: (id) => all.find((q) => q.id === id), syncAll: () => all.forEach(sync), talking: () => all.find((q) => q.talking()), get june() { return june; }, pianist, passing };
}
