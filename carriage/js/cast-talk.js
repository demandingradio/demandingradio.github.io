// Carriage: one of the cast's side of a conversation: the moment as their lines see it, what a reply changes between you, talking, and what
// they say in passing. cast-person.js makes it once and calls it as their day goes on. Which line fits and how it looks on the screen are
// talk.js; what they and June do alike is people-habits.js; the words are ../people/<id>-lines.json.
import * as THREE from '../vendor/three.module.js';
import { carAt } from './train.js';
import { TAG, parseLine, best, topics, holds, replies, byKind } from './talk.js';
import { makePatience } from './patience.js';
import { WHO, weekdayOf, castPlace } from './cast-day.js';
import { makeManners, makeNotice, yourSeat } from './people-habits.js';
import { noticing } from '../people/you-lines.js';
import { list, pick } from './util.js';
import { voices } from './voices.js';

// within earshot: the bar and the piano lounge are one room
// who shares a cabin: anybody else 'in their own' is behind another door
const SHARE = 'conrad estelle, edith maud, nico rosalba, mina odile, bridie halina, ruth sunniva, tamsin wen, anselm hartwell, ferenc gaspard, desmond tomas, emil teo'.split(', ').map((p) => p.split(' '));
export const behindDoor = (a, b) => a.place() === 'own' && b.place() === 'own' && !SHARE.some((p) => p.includes(a.id) && p.includes(b.id));
const oneRoom = (a, b) => a === b || a === 'bar' && b === 'piano' || a === 'piano' && b === 'bar';
const WAIT_BARK = { idle: 70, near: 60, aside: 40 };         // seconds before they'll say that sort of thing again (or 25)
// what they notice of you, and how readily they speak of it (makeNotice in people-habits.js)
const NOTICE = { place: castPlace, together: oneRoom, enter: 0.55, quiet: 60, gone: 3, leave: 0.6 };

// them: what the pieces of one person share (cast-person.js); C: what the whole cast shares (cast.js);
// LINES: what they say; settle(fade): back to resting. Gives back the talking, and `lately`, which cast-person.js writes to as well
export function makeCastTalk(them, C, LINES, settle) {
  const { id, me, p, mem, man, spot, mySide, self } = them, { ctx, cast, talk, june } = C, standing = () => me.pose === 'stand';
  const lines = byKind([...LINES, ...noticing(id)]), patience = makePatience({ mem: () => mem, day: () => C.store.day, hour: ctx.getHours });
  // a story that waits for somebody who isn't on the train yet goes on without them
  for (const e of lines.beat) if (e.stage && e.when && e.when.with && list(e.when.with).every((w) => w !== 'june' && !WHO[w])) delete e.when.with;

  // what you'd call somebody: some keep their name to themselves until they choose to say it
  const nameOf = (who) => { const w = WHO[who]; return w.until && !C.flagOn(w.until) ? w.role : w.name; };

  // ---------- the moment, as their lines see it ----------
  // following: how long you've followed them; awayH: hours since you were near, and backT: seconds since you came back; sinceTalk: seconds since
  // you talked; leaveWatch: seconds they'll still say something if you walk off
  const lately = { following: 0, awayH: 0, backT: 0, sinceTalk: 99, leaveWatch: 0 };
  const said = { last: null, today: (k) => mem.seen[k] && mem.seen[k][1] === C.store.day };
  function placeNow() { const w = spot().walk; return w && me.mode !== 'walk' && w[me.leg % w.length][4] || (w || me.settled ? me.row[2] : 'corridor'); }
  const actNow = () => (spot().walk || me.settled ? me.row[3] : 'walking');
  function youNow() {
    const y = ctx.you(), P = ctx.P, j = june(), s = yourSeat(ctx.P);
    if (lately.following > 8) y.add('following'); if (lately.awayH >= 6 || lately.backT > 0) y.add('away_long'); if (C.woke > 0) y.add('just_woke');
    if (s && Math.hypot((s.near || s.eye).x - me.x, (s.near || s.eye).z - me.z) < 1.9) y.add('with');
    if (j && Math.hypot(j.me.x - P.x, j.me.z - P.z) < 3) y.add('with_june'); return y;
  }
  function company() {
    const w = new Set(), j = june();
    for (const o of cast) if (o !== self() && !behindDoor(o, self()) && oneRoom(o.place(), placeNow()) && Math.hypot(o.me.x - me.x, o.me.z - me.z) < 11) w.add(o.id);
    if (j && carAt(j.me.z) === carAt(me.z) && Math.hypot(j.me.x - me.x, j.me.z - me.z) < 9) w.add('june'); return w;
  }
  // nobody else within earshot (you and June don't count: they're speaking to you)
  const alone = () => !cast.some((o) => o !== self() && !behindDoor(o, self()) && o.me.pose !== 'lie' && oneRoom(o.place(), placeNow()) && Math.hypot(o.me.x - me.x, o.me.z - me.z) < 9);
  // what's to be heard where they are
  function hears() {
    const s = new Set(), w = ctx.getWeather(), h = ctx.getHours(), at = placeNow(); if (/rain|storm/.test(w) && !ctx.getTunnel()) s.add('rain'); if (at === 'lounge') s.add('fire'); s.add('wheels');
    // (the piano carries through one door: the dining car and the lounge hear it too)
    const B = ctx.band && ctx.band(); if (B && B.playing && carAt(me.z) === 10) { s.add('band'); return s; }       // (the small ones: while they play, nobody else does)
    const N = C.pianist && C.pianist.who && cast.find((o) => o.id === C.pianist.who); if (N && Math.abs(carAt(N.me.z) - carAt(me.z)) <= 1) s.add('piano');
    if (oneRoom(at, 'bar')) { if (cast.some((o) => o.me.settled && ['playing', 'practising', 'accompanying', 'tuning'].includes(o.me.row[3]) && o.place() === 'piano')) s.add('piano'); else if (at === 'bar' && cast.some((o) => o.id === 'desmond' && o.place() === 'bar')) s.add('record'); } return s;
  }
  function snapshot(more = {}) {
    const day = C.dayNow(), j = june();
    return {
      place: placeNow(), act: actNow(), to: null, hour: ctx.getHours(), weekday: weekdayOf(day), weather: ctx.getWeather(), tunnel: ctx.getTunnel(), day,
      close: Math.round(mem.close), stage: mem.stage, outcome: mem.outcome, seen: mem.seen, flag: C.flagOn, with: company(), you: youNow(),
      june: j ? { stage: j.mem.stage, outcome: j.mem.outcome || 'undecided' } : null, other: (w) => C.store.p[w] || { stage: 0 },
      has: (t) => !C.kit || C.kit.has(self(), t), get out() { return ctx.getOutside ? ctx.getOutside(me.z) : new Set(); }, get alone() { return alone(); }, get hears() { return hears(); }, ...more,
    };
  }
  const seenIt = (k) => { const q = mem.seen[k]; if (q) q[1] = C.store.day; else mem.seen[k] = [C.store.day, C.store.day]; };
  // a line that has nothing new left today gives way to a plainer one
  const bestFresh = (entries, S, ok = () => true) => best(entries, S, said, (e) => ok(e) && !said.today(e.id)) || best(entries, S, said, ok);
  // what a reply changes between you
  function effects(o, again) {
    const day = C.store.day;
    if (o.close) {
      let c = o.close;
      if (c > 0) {                     // (you can't talk your way into someone's heart in an afternoon: ten a day at most, but for the great moments)
        if (mem.gainDay !== day) { mem.gainDay = day; mem.gain = 0; }
        if (again) c = 0; if (o.kind !== 'beat' && !o.outcome) c = Math.max(0, Math.min(c, 10 - mem.gain)); mem.gain += c;
      }
      mem.close = Math.max(0, Math.min(100, mem.close + c));
    }
    if (o.set) for (const [k, v] of Object.entries(o.set)) (k.startsWith('k_') ? C.store.k : mem.flags)[k] = v;       // (k_: what the whole train knows)
    if (o.stage > mem.stage) { mem.stage = o.stage; mem.stageDay = day; }
    if (o.outcome) { mem.outcome = o.outcome; mem.outDay = day; }
    C.save();
  }

  // ---------- talking ----------
  const { hello, attend, goodbye, lookAwayIn, glance } = makeManners({ me, p, ctx, talk, mine: mySide, settle });
  function gesture(tag, speaking) {
    const T = TAG[tag] || {}, F = T.face || {}, s = spot(), up = standing() && me.mode === 'idle' && !s.still;
    p.face.smile = F.smile ?? Math.min(0.45, Math.max(0, (mem.close - 35) / 90)); p.face.frown = F.frown || 0; p.face.raise = F.raise || 0;
    let clip = up ? T.stand : me.pose === 'seat' && me.seat.how !== 'table' && !s.doze ? T.sit : null;
    if (clip && man) clip = clip.replace('idle_touch_hair', 'idle_touch_face');
    if (T.once && clip && p.clipInfo(clip)) { p.play(clip, { fade: 0.3, restart: true }); me.once = T.once; return; }
    if (up && speaking) p.play(T.talk || (mem.close >= 50 ? 'gestic_talk_relaxed_01' : pick(['gestic_talk_neutral_01', 'gestic_talk_neutral_02'])), { fade: 0.4 });
  }
  const listen = () => { if (standing() && me.mode === 'idle' && !me.once && !spot().still) p.play('gestic_listen_neutral_01', { fade: 0.6 }); };
  // they've talked enough for now, and have something to be getting on with
  function windUp() {
    patience.wind(); const w = best(lines.wind, snapshot(), said); if (w) seenIt(w.id);
    talk.say(w ? list(w.say) : ['Well. I\'d better get on.'], () => { end(true); lately.leaveWatch = 0; }, true);
  }
  // a game of something (dealings.js)
  const deals = () => (ctx.dealings ? ctx.dealings().offers(id) : []), later = () => talk.offer([...deals(), { ask: 'Another time, then.', leave: true }]);
  const menu = (offers = []) => {
    if (patience.enough(offers.length)) { windUp(); return; }
    const S = snapshot(), t = topics(patience.only ? lines.topic.filter((e) => offers.includes(e.id)) : lines.topic, S, said, offers, 14);
    if (!t.length && patience.only) { windUp(); return; }
    talk.offer([...t, ...deals(), { ask: pick(['(Leave them to it.)', '(Leave it there.)', 'I\'ll let you get on.']), leave: true }]);
  };
  // what they take out to show you (showing.js), out of their hands or a pocket: a thing, or several, each { thing, from: the line it comes out at }
  let shown = null;
  const showIt = (what, lines) => { shown = null; const all = list(what || []), at = (i) => { const w = all.filter((x) => (x.from || 0) <= i).pop() || null; if (w !== shown && C.showing) C.showing.show(shown = w, list(lines || []), me); return w; }; if (!at(0) && C.showing) C.showing.show(null); return all.length > 1 || all[0] && all[0].from ? at : undefined; };
  // their reply to what you said, or a piece of their story; then what you can say to that
  function run(node, isTopic) {
    if (node.deal) { ctx.dealings().run(node, { id, say: (l, then) => talk.say(l, then), offer: talk.offer, end: () => end(true), menu: () => (patience.spent ? later() : menu()) }); return; }
    const again = !!(node.id && mem.seen[node.id]); if (isTopic) patience.asked(); effects(node, again);
    const r = isTopic ? pick(replies(node, snapshot())) || node : node, reply = r.reply; if (node.id) seenIt(node.id); C.save(); const each = showIt(r.show || (isTopic ? null : node.show), reply);
    talk.say(reply && reply.length ? list(reply) : ['Mm.'], () => {
      const S = snapshot(), choices = (node.choices || []).filter((q) => holds(q.when, S));
      if (choices.length) talk.offer(choices.map((q) => ({ ask: q.ask, node: q }))); else menu(list(node.offer));
    }, false, each);
  }
  function start() {
    if (talk.on || june() && june().busy()) return;
    talk.open(self()); hello();
    const S = snapshot(), woken = () => { const b = bestFresh(lines.bark, S, (e) => e.trigger === 'wake'); if (b) seenIt(b.id); return b && list(b.say); };
    lately.sinceTalk = 0; lately.awayH = 0; lately.backT = 0; patience.begin(me.row[2] + ' ' + me.row[3]);
    if (me.pose === 'lie') { talk.say(woken() || ['Mm. Tomorrow.'], () => end(false), true); return; }
    if (standing() && !spot().still) me.faceYou = Math.atan2(ctx.cam.position.x - me.x, ctx.cam.position.z - me.z);
    if (!mem.met) { mem.met = true; C.save(); }
    if (spot().doze && me.settled && me.asleep) { me.asleep = false; me.dozeT = 60; const w = woken(); if (w) { talk.say(w, () => menu()); return; } }
    // (one step of a story a day)
    const beat = best(lines.beat, S, said, (e) => !mem.seen[e.id] && !(e.stage > mem.stage && mem.stageDay === C.store.day));
    if (beat) { run(beat, false); return; }
    const hi = patience.hello(), g = (hi || !patience.spent) && bestFresh(lines.greet, S); if (g) { seenIt(g.id); effects(g); showIt(g.show, g.say); }
    if (patience.spent) {                 // (no more questions just now: their hello, and then that)
      const d = best(patience.done ? lines.done : lines.wind, S, said); if (d) seenIt(d.id);
      talk.say([...(g ? list(g.say) : []), ...list(d ? d.say : 'Another time.')], ctx.dealings ? later : () => { end(true); lately.leaveWatch = 0; }, !ctx.dealings); return;
    }
    talk.say(g ? list(g.say) : ['Yes?'], () => menu());
  }
  // they've something to say to you, whatever they were doing (cases.js: you, in their suitcase); node: what it changes between you. No lines: only that
  function address(say, node = {}) {
    effects({ kind: 'case', ...node }); if (!say || !say.length || talk.on) return; talk.open(self()); hello(); lately.sinceTalk = 0;
    if (standing() && !spot().still) me.faceYou = Math.atan2(ctx.cam.position.x - me.x, ctx.cam.position.z - me.z);
    talk.say(list(say), () => { end(true); lately.leaveWatch = 0; }, true);
  }
  function end(chose) {
    if (!talk.on || !mySide()) return;
    goodbye(); showIt(null);
    if (standing() && me.settled && !spot().still) me.faceBack = me.T ? me.T.yaw : undefined;
    me.pause = Math.max(me.pause, 6); lately.leaveWatch = chose ? 6.01 : 6; lately.sinceTalk = 0; C.save();
  }
  // a line said in passing, if one that's recorded suits, they haven't said it today, and nobody's just spoken. You hear it; it isn't written up. trigger: near, enter, leave, sit, follow, invite, arrive, idle, aside, wake
  const lastBark = {};
  function bark(trigger, more = {}, chance = 1) {
    if (talk.on || june() && june().busy() || me.pose === 'lie' && trigger !== 'wake') return false;
    const now = performance.now() / 1000;
    if (now - (lastBark[trigger] || -999) < (WAIT_BARK[trigger] || 25) || now - C.barkAt < 9 || voices.busy || Math.random() > chance) return false;
    const S = snapshot(more), b = best(voices.recorded(id, lines.bark), S, said, (e) => e.trigger === trigger && !said.today(e.id)); if (!b) return false;
    lastBark[trigger] = C.barkAt = now; seenIt(b.id);
    const parts = list(b.say).map(parseLine), to = trigger === 'aside' ? list(b.when && b.when.with).find((w) => S.with.has(w)) : null, long = voices.say(id, parts.map((l) => l.text), me);
    gesture(parts[0].tag, false); p.face.talking = true; setTimeout(() => { if (!mySide()) p.face.talking = false; }, long * 1000);
    const o = to && to !== 'june' && cast.find((q) => q.id === to);        // they look at whoever it's to
    p.lookAt.target = o ? new THREE.Vector3(o.me.x, o.me.pose === 'seat' ? 1.15 : WHO[o.id].size ? 1.2 : 1.55, o.me.z) : ctx.cam.position;
    p.lookAt.weight = 0.9; lookAwayIn(3800);
    return true;
  }
  const { followed, unprompted } = makeNotice({ me, talk, lately, bark, youNow, rules: NOTICE });

  return {
    lines, lately, nameOf, placeNow, snapshot, effects, run, start, address, end, listen, gesture, bark, attend, glance, followed, unprompted,
  };
}
