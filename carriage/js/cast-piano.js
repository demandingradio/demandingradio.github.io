// Carriage: Felix at the bar piano. He makes it up as he goes: a chord sequence he knows, a left hand that
// keeps it moving and a right hand that wanders over the top, in a few moods (the cocktail hour, the late
// set, the Saturday dance, his morning practice, a Sunday with nobody there, and after closing, when he
// puts the top A back where he likes it). Maud, when he lets her have it, plays hymns, as written (HYMNS). `hands` is where each hand is now, for his arms to follow.
const MIDI = (n) => 440 * Math.pow(2, (n - 69) / 12);
const Q = { maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], 6: [0, 4, 7, 9], dim: [0, 3, 6, 9], m6: [0, 3, 7, 9], maj: [0, 4, 7], m: [0, 3, 7] };
const SC = { maj7: [0, 2, 4, 7, 9, 11], m7: [0, 2, 3, 5, 7, 10], 7: [0, 2, 4, 7, 9, 10], 6: [0, 2, 4, 7, 9], dim: [0, 3, 6, 9],
  m6: [0, 2, 3, 5, 7, 9], maj: [0, 2, 4, 5, 7, 9], m: [0, 2, 3, 5, 7, 8] };
const Bb = 46, C = 48, D = 50, Eb = 51, F = 41, G = 43, A = 45, Ab = 44;
const FORMS = {
  cocktail: { bpm: 104, beats: 4, swing: 0.62, dens: 0.62,
    ch: [[Bb, 'maj7'], [G, 'm7'], [C, 'm7'], [F, 7], [D, 'm7'], [G, 7], [C, 'm7'], [F, 7], [Eb, 'maj7'], [Eb, 'm6'], [D, 'm7'],
      [G, 7], [C, 'm7'], [F, 7], [Bb, 6], [F, 7]] },
  evening: { bpm: 66, beats: 4, swing: 0.6, dens: 0.48,
    ch: [[C, 'm7'], [F, 7], [Bb, 'maj7'], [Eb, 'maj7'], [A, 'dim'], [D, 7], [G, 'm6'], [G, 7], [C, 'm7'], [F, 7], [D, 'm7'],
      [G, 'm7'], [Eb, 'm6'], [F, 7], [Bb, 6], [Bb, 6]] },
  dance: { bpm: 152, beats: 3, swing: 0.5, dens: 0.55,
    ch: [[F, 'maj'], [F, 'maj'], [C, 7], [C, 7], [C, 7], [C, 7], [F, 'maj'], [F, 'maj'], [Bb, 'maj'], [Bb, 'm'], [F, 'maj'],
      [D, 7], [G, 'm7'], [C, 7], [F, 'maj'], [C, 7]] },
  alone: { bpm: 58, beats: 3, swing: 0.5, dens: 0.42,
    ch: [[Bb, 'maj'], [G, 'm'], [Eb, 'maj'], [F, 7], [D, 'm'], [G, 'm'], [C, 'm'], [F, 7], [Bb, 'maj'], [Ab, 'maj'], [Eb, 'm'],
      [Bb, 'maj'], [C, 'm7'], [F, 7], [Bb, 'maj'], [Bb, 'maj']] },
  practice: { bpm: 92, beats: 4, arp: true, ch: [[C, 'maj'], [A, 'm'], [D, 'm'], [G, 7], [C, 'maj'], [F, 'maj'], [D, 'm'], [G, 7]] },
  tuning: { tune: true }, hymn: { hymn: true },
};
// Old Hundredth and Eventide, line by line: [the tune, how many beats each note has, the chord under each]
const CH = { G: [7, 11, 2], D: [2, 6, 9], Em: [4, 7, 11], Bm: [11, 2, 6], C: [0, 4, 7], Eb: [3, 7, 10], Bb: [10, 2, 5],
  Cm: [0, 3, 7], Ab: [8, 0, 3], Fm: [5, 8, 0], F7: [5, 9, 3] };
const HYMNS = [
  { bpm: 84, lines: [
    [[67, 67, 66, 64, 62, 67, 69, 71], [2, 1, 1, 1, 1, 2, 2, 3], 'G G D Em Bm G D G'], [[71, 71, 71, 69, 67, 72, 71, 69], [2, 1, 1, 1, 1, 2, 2, 3], 'G G G D Em C G D'],
    [[67, 69, 71, 69, 67, 64, 66, 67], [2, 1, 1, 1, 1, 2, 2, 3], 'Em D G D Em C D G'],
      [[74, 71, 67, 69, 72, 71, 69, 67], [2, 1, 1, 1, 1, 2, 2, 4], 'G G Em D C G D G']] },
  { bpm: 72, lines: [
    [[67, 67, 65, 63, 70, 72, 70, 70, 68, 67], [2, 1, 1, 2, 2, 1, 1, 1, 1, 4], 'Eb Eb Bb Cm Eb Ab Eb Eb Bb Eb'], [[67, 68, 70, 72, 70, 68, 65, 67, 69, 70],
      [2, 1, 1, 2, 2, 1, 1, 1, 1, 4], 'Eb Bb Eb Ab Eb Fm Bb Eb F7 Bb'],
    [[67, 67, 65, 63, 70, 70, 68, 68, 67, 65], [2, 1, 1, 2, 2, 1, 1, 1, 1, 4], 'Eb Eb Bb Cm Eb Cm Fm Fm Eb Bb'], [[65, 67, 68, 67, 65, 63, 68, 67, 65, 63],
      [2, 1, 1, 1, 1, 2, 2, 2, 2, 4], 'Bb Eb Bb Eb Bb Cm Fm Eb Bb Eb']] },
];
export function makePianist() {
  let bus = null, lp = null, at = 0, bar = 0, beat = 0, form = null, name = '', mel = 74, rest = 0, clock = 0, held = 0;
  const hands = { L: { n: 48, down: 0 }, R: { n: 72, down: 0 } }, queue = [];
  function sound(snd, midi, vol, len) {
    const a = snd.a, t = a.currentTime, f = MIDI(midi);
    if (!bus) {
      bus = a.createGain(); lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000; bus.gain.value = 0;
      bus.connect(lp).connect(snd.master);
    }
    const g = a.createGain(), n = midi - 60; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.setTargetAtTime(vol * 0.25, t + 0.01, 0.45 * Math.pow(0.88, n / 12 + 1)); g.gain.setTargetAtTime(0, t + len, 0.12);
    const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(Math.min(8000, f * 7), t); l.frequency.setTargetAtTime(f * 2.2, t, 0.3);
    g.connect(l).connect(bus);
    for (const [m, type, v] of [[1, 'triangle', 0.7], [2, 'sine', 0.28], [1.0025, 'sine', 0.35]]) {
      const o = a.createOscillator(); o.type = type; o.frequency.value = f * m; const og = a.createGain(); og.gain.value = v;
      o.connect(og).connect(g); o.start(t); o.stop(t + len + 0.7);
    }
  }
  // fill the queue one bar at a time: [when, note, how loud, how long, hand]
  function write(slow) {
    const [root, q] = form.ch[bar % form.ch.length], b = 60 / (form.bpm * slow), B = form.beats, t0 = at,
      sw = (x) => (Math.floor(x) + (x % 1 ? form.swing : 0)) * b;
    const lowRoot = root > 47 ? root - 12 : root, tones = Q[q], hum = () => (Math.random() - 0.5) * 0.016;
    if (form.arp) {
      const up = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => root + 12 + tones[i % tones.length] + 12 * Math.floor(i / tones.length)),
        run = bar % 2 ? up.slice().reverse() : up;
      run.forEach((n, i) => queue.push([t0 + i * b / 2, n, 0.07 + (i === 0 ? 0.02 : 0), b * 0.5, i % 8 < 4 ? 'L' : 'R']));
      queue.push([t0, lowRoot, 0.08, b * 3, 'L']);
    }
    else {
      queue.push([t0, lowRoot, 0.1, b * (B === 3 ? 1 : 1.8), 'L']);
      if (B === 3) for (const k of [1, 2]) for (const x of tones.slice(1, 3)) queue.push([t0 + k * b + hum(), root + x + (root < 46 ? 12 : 0), 0.045, b * 0.6, 'L']);
      else {
        for (const x of tones.slice(1)) queue.push([t0 + sw(1.5) + hum(), root + x + (root < 46 ? 12 : 0), 0.045, b * 1.6, 'L']);
        if (Math.random() < 0.7) queue.push([t0 + 2 * b, lowRoot + 7, 0.075, b * 1.6, 'L']);
      }
      // the tune: steps through the chord's scale, landing on a chord tone on the strong beats; it breathes
      if (rest > 0) rest--; else {
        const sc = SC[q],
          near = (n, set) => {
            let best = n, d = 99;
            for (let o = -2; o < 4; o++) for (const s of set) {
              const m = root + 12 * o + s, e = Math.abs(m - n) + Math.random() * 0.8; if (m >= 63 && m <= 88 && e < d) { d = e; best = m; }
            }
            return best;
          };
        for (let x = 0; x < B; x += 0.5) { if (Math.random() > (x % 1 ? form.dens * 0.75 : form.dens + 0.15)) continue;
          mel = near(mel + Math.round((Math.random() - 0.5) * 7) + (mel > 80 ? -2 : mel < 67 ? 2 : 0), x % 2 ? sc : tones);
          queue.push([t0 + sw(x) + hum(), mel, 0.085 + Math.random() * 0.035, b * (0.6 + Math.random()), 'R']);
          if (x === 0 && Math.random() < 0.3) queue.push([t0 + hum(), near(mel - 4, tones), 0.05, b * 1.2, 'R']); }
        if (Math.random() < 0.22) rest = 1;
      }
      if (bar % form.ch.length === form.ch.length - 1) at += b * B * 0.5;
    }
    at += b * B; bar++;
  }
  // a line of a hymn: the tune, two voices under it, and the bass; a breath at the end. Twice through one, then the other
  function hymnLine() {
    const n = bar++, H = HYMNS[(n >> 3) % HYMNS.length], [tune, len, names] = H.lines[n % 4], chords = names.split(' '),
      b = 60 / H.bpm, hum = () => Math.random() * 0.014;
    tune.forEach((m, i) => {
      const set = CH[chords[i]], d = len[i] * b, under = [];
      for (let q = m - 1; under.length < 2 && q > 48; q--) if (set.includes(q % 12)) under.push(q);
      let low = 36 + set[0];
      if (low > 46) low -= 12;
      if (low < 34) low += 12;
      queue.push([at, m, 0.1, d * 0.96, 'R'], [at + hum(), under[0], 0.05, d * 0.95, 'R'],
        [at + hum(), under[1], 0.05, d * 0.95, 'L'], [at + hum(), low, 0.085, d * 0.97, 'L']);
      at += d * (i === tune.length - 1 ? 1.12 : 1);
    });
    at += n % 4 === 3 ? 2.2 : 0.25; if (n % 8 === 7) at += 6;
  }
  // after closing: the top A against the one below it, over and over, a hair flat
  function tuneBar() { const n = [81, 69, 81][beat++ % 3]; queue.push([at, n === 81 ? 80.86 : n, 0.1, 1.6, n > 75 ? 'R' : 'L']); at += beat % 6 ? 1.7 : 5; }
  return {
    hands, stop() { queue.length = 0; name = ''; },
    // tune: which mood; o: { dist, sameCar, talking, slow }
    update(dt, tune, snd, o) {
      clock += dt; held = Math.max(0, held - dt);
      if (tune !== name) { name = tune; form = FORMS[tune] || null; queue.length = 0; at = clock + 1.2; bar = beat = rest = 0; }
      if (!form) return;
      if (clock > at - 0.4) {
        if (at < clock) at = clock + 0.05;
        if (form.tune) tuneBar(); else if (form.hymn) hymnLine(); else write((o.slow ? 0.86 : 1));
        queue.sort((a, b) => a[0] - b[0]);
      }
      while (queue.length && queue[0][0] <= clock) {
        const [, n, v, len, h] = queue.shift(); hands[h].n = n; hands[h].down = 1; if (snd && o.dist < 34) sound(snd, n, v, len);
      }
      for (const h of [hands.L, hands.R]) h.down = Math.max(0, h.down - dt * 5);
      if (bus) {
        const t = snd.a.currentTime, near = Math.max(0, 1 - o.dist / 30), v = near * near * (o.sameCar ? 1.5 : 0.45) * (o.talking ? 0.35 : 1);
        bus.gain.setTargetAtTime(v, t, 0.2); lp.frequency.setTargetAtTime(o.sameCar ? 6500 : 900, t, 0.25);
      }
    },
    quiet(snd) { if (bus && snd) bus.gain.setTargetAtTime(0, snd.a.currentTime, 0.3); },
  };
}
