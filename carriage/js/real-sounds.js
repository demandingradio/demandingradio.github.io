// Carriage: the sounds that are real recordings (../sounds/, whose they are in credits.txt there): the train, each car's own
// room, talk, the galley, rain, the lounge fire, footsteps. Everything else is still made on the spot (audio.js, use-fx.js).
//   makeRealSounds(snd, around)   snd: the game's sound (audio.js), which calls update(dt, o) each frame with the train's speed, tunnel and
//                                 weather. around(): { P, hours, folk, elsewhere, drowsy, hush }, what's about you just now (main.js). folk: { me, asleep(), behind() } for
//                                 everybody aboard; elsewhere: you're a mouse, or it's the crash; drowsy: 1 while you sleep
//   have                          how much of the made-up train and rain these stand in for (0 to 1). It's 1, unless a recording fails to come or is
//                                 a long time coming: then audio.js's own is heard instead
//   step(run)                     one of your own footsteps. Gives back false if there are none yet
//   fire(level)                   the lounge fire, from use-wash.js: 0 to 1. Gives back false if it isn't here
// No recording is played round and round: each wanders about in itself, a stretch at a time, one blended into the next, so no join is
// heard and it never comes round the same. They're fetched as you come near where they're heard, and let go a while after.
import { carFront, carAt, LEN } from './train-measure.js';
import { tryAgain } from './try-again.js';
import { clamp, lerp } from './util.js';

const FOLDER = new URL('../sounds/', import.meta.url), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const mix = (A, B, k) => { const o = {}; for (const n in A) o[n] = lerp(A[n], B[n], k); return o; };

// How each is made to sound, and `vol`, which makes them all equally loud. low, mid, high: how much below, above and well above certain
// pitches is turned up or down (dB); top: nothing above this pitch
const TRAIN = {
  bunk: { cut: 42, lowF: 100, low: -7, midF: 220, mid: 5, highF: 900, high: 0, top: 20000, vol: 0.513 },          // deep and far below you
  window: { cut: 45, lowF: 110, low: -14, midF: 200, mid: 9, highF: 900, high: 4, top: 20000, vol: 0.569 },       // the wheels turning over
  wheels: { cut: 60, lowF: 130, low: -20, midF: 300, mid: 13, highF: 1100, high: 9, top: 6500, vol: 0.507 },      // right over them
};
const ROOM = { near: { low: 0, high: 0, top: 20000 }, across: { low: 2, high: -10, top: 3500 }, wall: { low: 0, high: 0, top: 560 } };
const LOUD = { dining: 0.427, diningWall: 0.398, bar: 0.638, barWall: 0.813, lounge: 0.389, loungeAcross: 0.462, loungeWall: 0.407, galley: 0.209, galleyQuiet: 0.204, galleyDoor: 0.288, fire: 0.804, mine: 0.519, theirs: 0.716 };

// Each car. train: how it's heard there, and how loud; hush: how much the car softens what's outside it (0 to 1)
const S = { train: ['bunk', 1], hush: 0.3 }, SUITE = { train: ['bunk', 1], hush: 0.6 };
const CAR = {
  2: { train: ['wheels', 1.1], hush: -0.35 }, 3: { train: ['window', 1], hush: -0.1 }, 4: S, 5: S, 6: S, 7: S, 8: S,
  9: { train: ['bunk', 0.9], hush: 0.35 }, 10: { train: ['bunk', 0.9], hush: 0.4 }, 11: { train: ['bunk', 0.9], hush: 0.45 }, 12: { train: ['bunk', 1], hush: 0.3 },
  13: { train: ['bunk', 0.9], hush: 0.6 }, 14: { train: ['window', 1], hush: 0.05 }, 15: { train: ['bunk', 0.7], hush: 0.75 }, 16: SUITE, 17: SUITE, 18: SUITE, 18.5: { train: ['bunk', 0.8], hush: 0.55 }, 19: { train: ['window', 0.8], hush: 0 },
};
const GALLEY = { train: ['window', 0.8], hush: 0 }, GALLEY_U = 15.6, GANGWAY = { train: ['wheels', 1.4], hush: -0.5 };
// ordinary talk in a car with people in it: how it's heard, and how loud
const TALK = { 3: ['wall', 0.9], 4: ['wall', 0.6], 5: ['wall', 0.6], 6: ['wall', 0.6], 7: ['wall', 0.6], 8: ['wall', 0.6], 10: ['near', 0.9], 11: ['across', 0.9], 12: ['near', 1], 13: ['across', 0.3], 15: ['across', 0.2], 18.5: ['wall', 0.3], 19: ['across', 0.4] };
// the galley: the parts of the recording with nobody calling out, and the whole of a busy service
const CALM = [[0.2, 16.8], [17.2, 48.8]], SERVICE = [[49.2, 103.8]], STEPS = 44, STEP_EVERY = 0.55, STEP_LONG = 0.5;
const MEALS = [[6.5, 9.5], [11.5, 14.5], [17.5, 21.5]];

export function makeRealSounds(snd, around) {
  const a = snd.a, gain = (v, to) => { const g = a.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filt = (type, f, q, to) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = 0; b.connect(to); return b; };
  // (each dial's only turned when it's been asked for something new)
  const told = new Map(), turn = (p, x, slow = 0.4) => { const was = told.get(p); if (was !== undefined && Math.abs(was - x) <= Math.abs(was) * 0.004) return; told.set(p, x); p.setTargetAtTime(x, a.currentTime, slow); };
  // (LOUDNESS: all of them together, against the small sounds made on the spot)
  const doze = filt('highshelf', 1300, 0.7, snd.master), out = gain(1.5, doze), LOUDNESS = 1.5, beds = [], have = { train: 1, rain: 1 };

  // ---------- a recording ----------
  function recording(file) {
    const again = tryAgain(12), r = { buf: null, coming: false, used: -1e9, since: 0, late: () => !r.buf && r.since > 0 && performance.now() - r.since > 5000, want() { r.used = performance.now(); if (!r.buf && !r.since) r.since = r.used; if (r.buf || r.coming || !again.ready()) return; r.coming = true;
      fetch(new URL(file + '.m4a', FOLDER)).then((q) => { if (!q.ok) throw new Error(file + ' ' + q.status); return q.arrayBuffer(); }).then((b) => a.decodeAudioData(b)).then((b) => { r.buf = b; r.since = 0; }, (e) => { console.warn('a sound didn\'t come:', e.message || e); again.failed(); r.since = Math.max(1, Math.min(r.since, performance.now() - 5001)); }).finally(() => { r.coming = false; }); } };
    return r;
  }
  // ---------- one that goes on and on ----------
  // sides: a recording made with one microphone is made wide: its first half to one side and its second half to the other. to: its first filter
  function bed(file, to, { parts = null, long = [18, 32], blend = 4, sides = 0 } = {}) {
    const R = recording(file), last = gain(0, out), way = to(last), pans = sides ? [-sides, sides].map((x) => { const p = a.createStereoPanner(); p.pan.value = x; p.connect(way); return p; }) : [way], playing = new Set();
    const B = { R, parts, level: 0, on: false, silent: 0, voices: pans.map(() => ({ at: 0, been: [] })),
      set(v, slow = 0.5) { if (v > 0.0005) { R.want(); B.silent = performance.now(); if (R.buf && !B.on) { B.on = true; for (const q of B.voices) { q.at = 0; q.been.length = 0; } B.go(); } } B.level = v; turn(last.gain, B.on ? v : 0, slow); },
      go() { if (!B.on) return; const now = a.currentTime; B.voices.forEach((q, i) => { if (q.at < now) { q.at = now; } while (q.at < now + 2.2) stretch(q, i); }); },
      // (after a while with nobody to hear it, it stops; after a minute more, it's let go. One that's been fetched ahead and not wanted yet is kept)
      rest() { const idle = performance.now() - B.silent; if (B.on && B.level <= 0.0005 && idle > 6000) { B.on = false; for (const s of playing) { try { s.stop(); } catch { /* it had ended */ } } } if (R.buf && !B.on && B.silent && performance.now() - R.used > 60000) R.buf = null; } };
    function stretch(q, i) {
      const b = R.buf, D = b.duration, P = B.parts || (sides ? [[i * D / 2, (i + 1) * D / 2]] : [[0, D]]), all = P.reduce((s, [x, y]) => s + y - x, 0); let best = null;
      for (let n = 0; n < 12; n++) { let r = Math.random() * all, p = P[0]; for (p of P) { if (r < p[1] - p[0]) break; r -= p[1] - p[0]; }
        const L = Math.min(lerp(long[0], long[1], Math.random()), p[1] - p[0]), from = p[0] + Math.random() * (p[1] - p[0] - L), far = Math.min(999, ...q.been.map((x, m) => Math.abs(from - x) * (1 + m * 0.6))); if (!best || far > best.far) best = { L, from, far }; }
      const t = q.at, d = best.L, x = Math.min(blend, d / 3), up = q.been.length ? x : 0.6, s = a.createBufferSource(), g = gain(0, pans[i]); q.been.unshift(best.from); q.been.length = Math.min(q.been.length, 3);
      s.buffer = b; s.connect(g); g.gain.setValueAtTime(0, t); for (let n = 1; n <= 8; n++) g.gain.linearRampToValueAtTime(Math.sin(n / 8 * Math.PI / 2), t + up * n / 8);
      g.gain.setValueAtTime(1, t + d - x); for (let n = 1; n <= 8; n++) g.gain.linearRampToValueAtTime(Math.cos(n / 8 * Math.PI / 2), t + d - x + x * n / 8);
      playing.add(s); s.onended = () => { playing.delete(s); s.disconnect(); g.disconnect(); }; s.start(t, best.from, best.L); q.at = t + d - x;
    }
    beds.push(B); return B;
  }
  const three = () => { const f = {}; f.way = (to) => { f.top = filt('lowpass', 20000, 0.6, to); f.dull = filt('highshelf', 900, 0.7, f.top); f.high = filt('highshelf', 1000, 0.7, f.dull); f.low = filt('lowshelf', 200, 0.7, f.high); return f.low; };
    f.set = (r, dull = 0) => { turn(f.low.gain, r.low); turn(f.high.gain, r.high); turn(f.top.frequency, r.top); turn(f.dull.gain, dull); }; return f; };

  // the train; and a tunnel, which is the train louder, brighter, and ringing off the walls
  const T = {}, ring = gain(0, out), wall = a.createConvolver(); wall.buffer = snd.roomIR(); wall.connect(ring); let ringing = false;
  const train = bed('train', (to) => { T.after = gain(1, to); T.lift = filt('highshelf', 260, 0.7, T.after); T.top = filt('lowpass', 20000, 0.6, T.lift); T.soft = filt('highshelf', 1300, 0.7, T.top); T.high = filt('highshelf', 900, 0.7, T.soft); T.mid = filt('highshelf', 220, 0.7, T.high); T.low = filt('lowshelf', 100, 0.7, T.mid); T.cut = filt('highpass', 42, 0.7, T.low); return T.cut; }, { long: [20, 36], blend: 5 });
  const rf = {}, roof = bed('roof', (to) => { rf.soft = filt('highshelf', 1300, 0.7, to); rf.top = filt('lowpass', 3000, 0.6, rf.soft); rf.high = filt('highshelf', 700, 0.7, rf.top); return rf.high; }, { long: [11, 21], blend: 3, sides: 0.85 });
  const gf = {}, glass = bed('glass', (to) => { gf.soft = filt('highshelf', 1300, 0.7, to); gf.high = filt('highshelf', 1800, 0.7, gf.soft); gf.low = filt('lowshelf', 300, 0.7, gf.high); return gf.low; }, { parts: [[0.2, 39.8]], blend: 3.5 });
  const fD = three(), fB = three(), fL = three(), fK = three(), fF = three();
  const dining = bed('dining', fD.way), bar = bed('bar', fB.way, { long: [11, 21], blend: 3, sides: 0.6 }), lounge = bed('lounge', fL.way, { long: [11, 21], blend: 3, sides: 0.6 }), galley = bed('kitchen', fK.way, { parts: CALM, long: [9, 20], blend: 2.5 }), hearth = bed('fire', fF.way);
  // (they carry on while the page is out of sight, when no pictures are drawn)
  setInterval(() => { for (const b of beds) { b.go(); b.rest(); } }, 400);

  // ---------- footsteps: forty-four real ones, cut apart ----------
  const feet = recording('steps'), under = {}; let lastFoot = -1;
  { const to = out; under.low = filt('lowshelf', 110, 0.7, to); under.low.gain.value = -5; under.way = filt('highshelf', 350, 0.7, under.low); under.way.gain.value = 5; under.door = filt('lowpass', 600, 0.6, under.way); }
  function foot(vol, rate, pan, behind) {
    feet.want(); if (!feet.buf) return false; let i; do { i = Math.floor(Math.random() * STEPS); } while (i === lastFoot); lastFoot = i;
    const s = a.createBufferSource(), g = gain(vol * lerp(0.75, 1.1, Math.random()), null), p = a.createStereoPanner(); p.pan.value = pan; s.buffer = feet.buf; s.playbackRate.value = rate * lerp(0.95, 1.06, Math.random());
    s.connect(g).connect(p).connect(behind ? under.door : under.way); s.onended = () => { s.disconnect(); g.disconnect(); p.disconnect(); }; s.start(a.currentTime, i * STEP_EVERY + (rate === 1 ? 0 : 0.01), STEP_LONG); return true;
  }
  // everybody walking near you: a step for each stride they take
  const walked = new WeakMap(), RIGHT = { x: 1, z: 0 };
  function theirs(folk, P, o) {
    RIGHT.x = -o.fwd.z; RIGHT.z = o.fwd.x; const l = Math.hypot(RIGHT.x, RIGHT.z) || 1;
    for (const f of folk) { let w = walked.get(f.me); if (!w) walked.set(f.me, w = { x: f.me.x, z: f.me.z, d: 0 }); const m = Math.hypot(f.me.x - w.x, f.me.z - w.z); w.x = f.me.x; w.z = f.me.z; if (!(m < 0.5)) { w.d = 0; continue; }
      w.d += m; if (w.d < 0.66) continue; w.d = 0; const dx = f.me.x - P.x, dz = f.me.z - P.z, d = Math.hypot(dx, dz); if (d > 10) continue; const behind = f.behind();
      foot(LOUD.theirs * 0.8 * Math.min(1, 1.25 / Math.max(d, 0.5)) * (1 - smooth(7, 10, d)) * (behind ? 0.5 : 1), 1, clamp((dx * RIGHT.x + dz * RIGHT.z) / l / Math.max(d, 0.6) * 0.8, -0.8, 0.8), behind); }
  }

  // ---------- what's heard where you are ----------
  let count = 0, n = 0, diners = 0, inBar = 0, inDining = 0, hot = null;
  const real = {
    have, beds: { train, roof, glass, dining, bar, lounge, galley, hearth },            // (for testing)
    step: (run = 0) => foot(LOUD.mine * (0.9 + 0.35 * run), 1 + 0.08 * run, 0, false),
    fire(level) { hot = level; if (level > 0) hearth.R.want(); return !!hearth.R.buf; },
    update(dt, o) {
      const { P, hours, folk, elsewhere, drowsy, hush: film = 0, lower = 0 } = around(), k = carAt(P.z), u = carFront(k) - P.z, going = Math.min(1, o.speed / 30), calm = elsewhere ? 0 : smooth(6, 24, o.speed), tun = clamp(o.tunnel, 0, 1);
      if ((count -= dt) < 0) { count = 0.5; n = diners = inBar = inDining = 0; for (const f of folk) { if (f.asleep()) continue; const c = carAt(f.me.z), v = carFront(c) - f.me.z; if (c === k) { n++; if (v < GALLEY_U) diners++; } if (c === 9 && v < GALLEY_U) inDining++; if (c === 10) inBar++; } }
      const night = hours < 12 ? 1 - smooth(5.5, 7.5, hours) : smooth(21.5, 23.5, hours), snow = o.snow || 0, rain = o.rain || 0, cooking = k === 9 && u > GALLEY_U - 0.4;
      // the train, as this car lets it through; between two cars you're right over the wheels
      const here = cooking ? GALLEY : CAR[k], gap = 1 - smooth(0.7, 2.4, Math.min(u + 0.5, LEN + 0.5 - u)), hush = lerp(here.hush, GANGWAY.hush, gap) * 0.5, q = mix(TRAIN[here.train[0]], TRAIN.wheels, gap);
      const soft = clamp(-hush * 0.55 - night * 0.12 - snow * 0.15, -1.4, 0) * 22, let_in = (1 - hush * 0.38) * lerp(1, 0.8, night) * lerp(1, 0.77, snow);
      turn(T.cut.frequency, q.cut); turn(T.low.frequency, q.lowF); turn(T.low.gain, q.low); turn(T.mid.frequency, q.midF); turn(T.mid.gain, q.mid); turn(T.high.frequency, q.highF); turn(T.high.gain, q.high); turn(T.top.frequency, q.top); turn(T.soft.gain, soft);
      // (where the train's already bright and close, a tunnel has less to add)
      turn(T.lift.gain, tun * lerp(9, 2, clamp(q.mid + q.high - 5, 0, 17) / 17), 0.15); turn(T.after.gain, 1 + tun * 0.4, 0.15); turn(ring.gain, tun * 0.6 * train.level, 0.15);
      if (tun > 0.02 && !ringing) { T.lift.connect(wall); ringing = true; } else if (tun <= 0.002 && ringing && ring.gain.value < 0.003) { T.lift.disconnect(wall); ringing = false; }
      train.set(q.vol * lerp(here.train[1], GANGWAY.train[1], gap) * let_in * going);
      have.train = clamp(have.train + (train.R.late() ? -dt : dt) / 2.5, 0, 1);
      // rain: drumming overhead (bare metal in the luggage car and between cars; glass, in the observatory), and on the windows
      const bare = Math.max(gap, k === 2 ? 1 : 0), dome = k === 19 ? 1 - gap : 0, windows = k === 2 || k === 15 || cooking ? 0 : 1 - gap, how = Math.pow(rain, 0.87), dry = 1 - Math.min(1, tun * 1.4);
      roof.set(how * dry * lerp(0.394 * 0.85, 0.292 * 1.1, bare) * (1 - dome) * let_in, 0.3); turn(rf.high.gain, lerp(-10, 0, bare)); turn(rf.top.frequency, lerp(3000, 18000, bare)); turn(rf.soft.gain, soft);
      const hard = smooth(0.4, 0.9, rain); glass.parts = hard > 0.5 ? [[40.2, 79.8]] : [[0.2, 39.8]]; turn(gf.low.gain, lerp(-5, -10, hard)); turn(gf.high.gain, lerp(0, 6, hard)); turn(gf.soft.gain, soft); glass.set(how * dry * windows * lerp(0.232, 0.188, hard) * (dome ? 1.3 : 0.8) * let_in, 0.3);
      have.rain = clamp(have.rain + (rain > 0.02 && (roof.R.late() || glass.R.late()) ? -dt : dt) / 1.5, 0, 1);
      // people: as much talk as there are people awake to make it; a few are quieter and further off than many. to(…): near enough to hear it through the door
      const quiet = lerp(1, 0.9, night) * calm, some = (m, full) => Math.max(0.3, Math.min(1.35, Math.sqrt(m / full))) * quiet, dull = (m, full) => (m < full ? -7 * (1 - m / full) : 0), to = (c) => (k === c - 1 ? 1 - smooth(0, 9, LEN - u) : k === c + 1 ? 1 - smooth(0, 9, u) : 0);
      const room = k === 9 ? diners : 0; if (k === 9 && !cooking) { dining.set(LOUD.dining * 0.6 * some(room, 30) * smooth(1, 6, room)); fD.set(ROOM.near, dull(room, 30)); } else { dining.set(LOUD.diningWall * (cooking ? 0.5 : 0.35 * to(9)) * some(inDining, 30) * smooth(2, 8, inDining)); fD.set(ROOM.wall, 0); }
      // (lower: the tiny band's playing, and the bar keeps its voice down)
      const late = hours >= 19 || hours < 3, lively = late ? smooth(5, 9, inBar) : 0, low = 1 - 0.78 * lower; if (k === 10) { bar.set(LOUD.bar * 0.62 * some(inBar, 25) * lively * low); fB.set({ low: 0, high: -3, top: 20000 }, dull(inBar, 25)); } else { bar.set(LOUD.barWall * 0.35 * to(10) * some(inBar, 25) * lively); fB.set(ROOM.wall, 0); }
      const tk = TALK[k], few = k === 3 || k < 9 ? smooth(1, 4, n) : smooth(1, 6, n); if (tk) { lounge.set(LOUD[tk[0] === 'near' ? 'lounge' : tk[0] === 'across' ? 'loungeAcross' : 'loungeWall'] * tk[1] * some(n, 25) * few * (k === 10 ? (1 - lively) * low : 1) * (1 - gap * 0.6) * (k < 9 ? 1 - night : 1)); fL.set(ROOM[tk[0]], dull(n, 25)); } else lounge.set(0);
      // the galley: all go at mealtimes, steady work between them, and a little going on all night
      const meal = MEALS.some(([x, y]) => hours >= x && hours < y), busy = hours > 5.5 && hours < 22.5; galley.parts = meal ? SERVICE : CALM;
      if (cooking) { galley.set(LOUD[meal ? 'galley' : 'galleyQuiet'] * (busy ? 1 : 0.6) * quiet); fK.set({ low: 0, high: 0, top: 20000 }); } else { galley.set(k === 9 ? LOUD.galleyDoor * (busy ? 0.6 : 0.25) * quiet * lerp(0.6, 1, smooth(2, GALLEY_U, u)) : 0); fK.set({ low: -5, high: -9, top: 2600 }); }
      hearth.set(hot === null ? 0 : LOUD.fire * 0.7 * hot * calm); fF.set({ low: -5, high: -2, top: 20000 }, 0); hot = null;
      turn(out.gain, LOUDNESS * (1 - 0.65 * drowsy) * (1 - 0.72 * film), 1.5); turn(doze.gain, -18 * drowsy, 1.5);
      feet.want(); if (!elsewhere) theirs(folk, P, o);
    },
  };
  train.R.want(); feet.want();
  return real;
}
