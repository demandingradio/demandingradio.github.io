// Carriage: June's side of a conversation: what has passed between you (kept in localStorage), the moment as her lines see it, talking,
// and what she says in passing. june.js makes it once and calls it as her day goes on; the words are ../people/june-lines.js, which line
// fits and how it looks on the screen are talk.js, and what she and the cast do alike is people-habits.js.
import { TAG, parseLine, holds, best, topics, replies, makeTalkBox, keeper, byKind } from './talk.js';
import { makeManners, makeNotice, yourSeat } from './people-habits.js';
import { placeAt } from './june-day.js';
import LINES from '../people/june-lines.js';
import { WINDS } from '../people/june-winds.js';
import { makePatience } from './patience.js';
import { noticing } from '../people/you-lines.js';
import { wrap, list, pick } from './util.js';
import { voices } from './voices.js';
import { carAt } from './train.js';

const SAVE = 'carriage_june';
// you can't talk your way into her heart in an afternoon: so much closer a day at most, but for the great moments (how long she'll talk: patience.js)
const A_DAY = 10;
const WAIT_BARK = { idle: 80, near: 50 };                    // seconds before she'll say that sort of thing again (or 20)
// what she notices of you, and how readily she speaks of it (makeNotice in people-habits.js)
const NOTICE = { place: placeAt, together: (a, b) => a === b, enter: 0.6, quiet: 75, gone: 3.5, leave: 0.7 };

// ctx: what makeJune is given (june.js); me, p: her state and her body; settle(fade): back to resting.
// Gives back the talking, and `mem` and `lately`, which june.js writes to as well. Always read mem through what's given back, never from a copy:
// reset() puts a new one in its place
export function makeJuneTalk({ ctx, me, p, settle }) {
  const talk = makeTalkBox('june', ctx.sfx);

  // ---------- what has passed between you, kept ----------
  const S0 = { close: 35, stage: 0, outcome: undefined, flags: {}, seen: {}, day: 1, lastH: 16.7, passive: 0, passiveDay: 1, met: false };
  let mem = (() => { try { return { ...S0, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch (e) { return { ...S0 }; } })();
  // a reload starts the train's clock again at 16.7; if you'd left later than that, it's the next day
  { const h0 = ctx.getHours(); if (mem.met && (mem.lastH > h0 + 0.05 || mem.lastH < 4)) mem.day++; mem.lastH = h0; }
  const save = keeper(SAVE, () => mem, () => ctx.everyFrame);
  const lines = byKind([...LINES, ...WINDS, ...noticing('june')]), patience = makePatience({ mem: () => mem, day: () => mem.day, hour: ctx.getHours, more: 6 });

  // ---------- the moment, as her lines see it ----------
  // following: how long you've followed her; awayH: hours since you were near; justWoke: seconds you count as just woken;
  // sinceTalk: seconds since you talked; leaveWatch: seconds she'll still say something if you walk off
  const lately = { following: 0, awayH: 0, justWoke: 0, sinceTalk: 99, leaveWatch: 0 };
  const said = { last: null, today: (id) => mem.seen[id] === mem.day }, walking = () => me.mode === 'walk';
  function youNow() {
    const y = ctx.you(), ps = yourSeat(ctx.P);
    if (lately.following > 8) y.add('following'); if (lately.awayH >= 6) y.add('away_long'); if (lately.justWoke > 0) y.add('just_woke');
    if (ps && Math.hypot((ps.near || ps.eye).x - me.x, (ps.near || ps.eye).z - me.z) < 1.7) y.add('with');
    return y;
  }
  // who's near enough to join in, and whether there's anybody else in the car at all
  function company() {
    const by = new Set(); let alone = true;
    for (const c of ctx.cast && ctx.cast() ? ctx.cast().cast : []) {
      if (carAt(c.me.z) !== carAt(me.z) || c.me.mode === 'lie') continue; alone = false; if (Math.hypot(c.me.x - me.x, c.me.z - me.z) < 3.5) by.add(c.id);
    }
    return { with: by, alone };
  }
  const where = () => (walking() ? 'corridor' : me.act[3]);
  const snapshot = (more = {}) => ({
    place: me.act ? where() : placeAt(me.x, me.z), act: walking() ? 'walking' : me.act ? me.act[4] : 'window', to: walking() && me.act ? me.act[3] : null,
    ...company(), get out() { return ctx.getOutside ? ctx.getOutside(me.z) : new Set(); },
    hour: ctx.getHours(), weather: ctx.getWeather(), tunnel: ctx.getTunnel(), day: mem.day, close: Math.round(mem.close), stage: mem.stage, outcome: mem.outcome,
    flag: (f) => mem.flags[f], seen: mem.seen, you: youNow(), ...more,
  });
  // {book} in a line: the title of the one in your hands, cut to what anybody would call it
  const filled = (say) => list(say).map((l) => (l.includes('{book}') ? l.replace('{book}', ctx.bookTitle && ctx.bookTitle() || 'that one').replace(/(^|\] )t(?=hat one)/, '$1T') : l));
  function effects(o) {                  // what a reply changes between you
    if (o.close) {
      if (mem.gainDay !== mem.day) { mem.gainDay = mem.day; mem.gain = 0; }
      const c = o.close > 0 && !o.great ? Math.min(o.close, Math.max(0, A_DAY - mem.gain)) : o.close; if (c > 0 && !o.great) mem.gain += c;
      mem.close = Math.max(0, Math.min(100, mem.close + c));
    }
    if (o.set) for (const [k, v] of Object.entries(o.set)) mem.flags[k] = v;
    if (o.stage !== undefined) mem.stage = Math.max(mem.stage, o.stage);
    if (o.outcome) mem.outcome = o.outcome;
    save();
  }
  const seenIt = (id) => { mem.seen[id] = mem.day; };

  // ---------- the conversation ----------
  const { hello, attend, goodbye, lookAwayIn, glance } = makeManners({ me, p, ctx, talk, mine: () => !!talk.on, settle });
  function gesture(tag, speaking) {
    const T = TAG[tag] || {}, F = T.face || {}, standing = me.pose === 'stand' && me.mode === 'idle';
    p.face.smile = F.smile ?? Math.min(0.5, Math.max(0, (mem.close - 35) / 80)); p.face.frown = F.frown || 0; p.face.raise = F.raise || 0;
    const clip = standing ? T.stand : me.pose === 'seat' && me.seat.how !== 'table' ? T.sit : null;
    if (T.once && clip) { p.play(clip, { fade: 0.3, restart: true }); me.once = T.once; return; }
    if (standing && speaking) p.play(T.talk || (mem.close >= 50 ? 'gestic_talk_relaxed_01' : 'gestic_talk_neutral_01'), { fade: 0.4 });
  }
  const listen = () => { if (me.pose === 'stand' && me.mode === 'idle' && !me.once) p.play('gestic_listen_neutral_01', { fade: 0.6 }); };
  // she's talked enough for now: something to be getting on with, and where you'll find her next
  function windUp() {
    patience.wind(); const S = snapshot(), w = best(lines.wind, S, said) || { say: ['[smile] Right. Go and see the train. I\'ll be about. 🙂'] }; if (w.id) seenIt(w.id);
    talk.say(list(w.say), () => end(true), true);
  }
  // a game of something (dealings.js)
  const deals = () => (ctx.dealings ? ctx.dealings().offers('june') : []), later = () => talk.offer([...deals(), { ask: 'Later, then.', leave: true }]);
  const menu = (offers = []) => {
    if (patience.enough(offers.length)) { windUp(); return; }
    const t = topics(patience.only ? lines.topic.filter((e) => offers.includes(e.id)) : lines.topic, snapshot(), said, offers, 6); if (!t.length && patience.only) { windUp(); return; }
    talk.offer([...t, ...deals(), { ask: pick(['Leave her to it.', 'Leave her be.', '(Leave it there.)']), leave: true }]);
  };
  // her reply to a topic or a choice, or a piece of her story; then what you can say to that
  let great = false;                       // a step of her story: what it brings isn't held back
  function run(node, isTopic) {
    if (node.deal) { ctx.dealings().run(node, { id: 'june', say: (l, then) => talk.say(l, then), offer: talk.offer, end: () => end(true), menu: () => (patience.spent ? later() : menu()) }); return; }
    if (isTopic) { patience.asked(); great = false; } else if (node.kind === 'beat') great = true;
    effects(great ? { ...node, great } : node);
    const r = pick(isTopic ? replies(node, snapshot()) : [node]) || node, reply = r.reply && filled(r.reply), show = r.show || (isTopic ? null : node.show);
    if (ctx.things) { ctx.things.show(show || null, reply); const n = r.sound || !isTopic && node.sound; if (n) ctx.things.ring(n); }
    if (node.id) seenIt(node.id); save();
    talk.say(reply || ['Mm.'], () => {
      if (!node.choices) { menu(list(node.offer)); return; }
      const S = snapshot(), choices = node.choices.filter((c) => holds(c.when, S));
      if (choices.length) talk.offer(choices.map((c) => ({ ask: c.ask, node: c }))); else menu();
    });
  }
  function start() {
    if (talk.on) return;
    patience.begin(me.act && me.act[2]);
    talk.open(her); hello();
    // turn to you if she's standing
    if (me.pose === 'stand' && (me.mode === 'idle' || me.paused)) {
      const want = Math.atan2(ctx.cam.position.x - me.x, ctx.cam.position.z - me.z); if (Math.abs(wrap(want - me.yaw)) > 0.6) me.faceYou = want;
    }
    lately.sinceTalk = 0; if (!mem.met) { mem.met = true; save(); }
    const S = snapshot(); lately.awayH = 0;              // (after she's had the chance to say you've been a while)
    if (me.pose === 'lie') {
      const b = best(lines.bark, S, said, (e) => e.trigger === 'wake'); talk.say([b ? pick(list(b.say)) : 'Mm. Go to sleep.'], () => end(false), true); return;
    }
    const beat = best(lines.beat, S, said, (e) => !mem.seen[e.id]); if (beat) { run(beat, false); return; }
    great = false; const hi = patience.hello(), g = (hi || !patience.spent) && best(lines.greet, S, said); if (g) { seenIt(g.id); if (ctx.things && g.show) ctx.things.show(g.show, list(g.say)); if (ctx.things && g.sound) ctx.things.ring(g.sound); } if (patience.spent) {                 // (no more questions just now: her hello, and then that)
      const d = best(patience.done ? lines.done : lines.wind, S, said); if (d) seenIt(d.id); talk.say([...(g ? filled(g.say) : []), ...list(d ? d.say : 'Later, love.')], ctx.dealings ? later : () => end(true), !ctx.dealings); return;
    }
    talk.say(g ? filled(g.say) : ['Mm?'], () => menu());
    lately.justWoke = 0;
  }
  // she's something to say to you, whatever she was doing (cases.js: you, in her suitcase)
  function address(say, node = {}) {
    effects(node); if (!say || !say.length || talk.on) return; talk.open(her); hello(); lately.sinceTalk = 0;
    if (me.pose === 'stand' && me.mode === 'idle') me.faceYou = Math.atan2(ctx.cam.position.x - me.x, ctx.cam.position.z - me.z);
    talk.say(list(say), () => { end(true); lately.leaveWatch = 0; }, true);
  }
  function end(chose) {
    if (!talk.on) return;
    if (ctx.things) ctx.things.show(null); goodbye();
    lately.leaveWatch = chose ? 0 : 6; lately.sinceTalk = 0; save();
  }
  // a line said in passing, if one that's recorded suits and she hasn't just spoken. You hear it; it isn't written up. trigger: near, enter, leave, sit, follow, invite, idle
  const lastBark = {}; let barkAt = 0;
  function bark(trigger, more = {}, chance = 1) {
    if (talk.on || me.pose === 'lie' && trigger !== 'wake' || ctx.quiet && ctx.quiet()) return false;
    const now = performance.now() / 1000; if (now - (lastBark[trigger] || -999) < (WAIT_BARK[trigger] || 20) || now - barkAt < 6 || voices.busy) return false;
    if (Math.random() > chance) return false;
    const b = best(voices.recorded('june', lines.bark), snapshot(more), said, (e) => e.trigger === trigger); if (!b) return false;
    lastBark[trigger] = barkAt = now; seenIt(b.id);
    if (b.sound && ctx.things) ctx.things.ring(b.sound);
    const parts = list(b.say).map(parseLine), long = voices.say('june', parts.map((l) => l.text), me);
    gesture(parts[0].tag, false); p.face.talking = true; setTimeout(() => { if (!talk.on) p.face.talking = false; }, long * 1000);
    p.lookAt.target = ctx.cam.position; p.lookAt.weight = 0.9; lookAwayIn(3500); return true;
  }
  const { followed, unprompted } = makeNotice({ me, talk, lately, bark, youNow, rules: NOTICE });

  const her = { id: 'june', me, name: 'June', person: p, gesture, listen, run, end };         // (for the talk box)
  return {
    get mem() { return mem; }, reset: () => { mem = { ...S0, flags: {}, seen: {} }; save(); }, save,
    talk, lately, walking, where, snapshot, effects, lines, start, address, end, bark, attend, glance, followed, unprompted, gesture,
  };
}
