// Carriage: what a program on the old computer can ask for, over and above the language itself (shunt.js): drawing,
// time and the keys, notes, keeping things, and the train: who's where, the lamps, the blinds, the telescope.
// A word is a function (gives something back) or a command (does something): name, fewest and most things it takes, what it does.
import { FUNCS, show } from './shunt.js';
import { plain, COLS, ROWS } from './computer-screen.js';
import { WHO } from './cast-day.js';
import { CARS, KS, carAt } from './train-measure.js';
import { esc } from './use-ui.js';
import { clamp } from './util.js';
import { chessWords } from './computer-chess.js';

const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };          // the notes, in semitones up from c

// NAMES: every word and how much it takes, for the compiler; host: what each does. Both are filled in here.
// S: the screen; speaker: computer-speaker.js; taps: keys pressed and not yet read; down: keys held down;
// ears: computer-ears.js; now(), since(): the time, and when the program began; notes(), store(): what's kept, and saving it. A: the train (old-computer.js)
export function addWords(NAMES, host, { A, S, speaker, ears, taps, down, now, since, notes, store }) {
  const num = (m, v, w) => m.num(v, w), whole = (m, v, w) => Math.round(num(m, v, w)),
    fn = (n, lo, hi, f) => { NAMES.funcs[n] = [lo, hi]; host.funcs[n] = f; },
    cmd = (n, lo, hi, f) => { NAMES.cmds[n] = [lo, hi]; host.cmds[n] = f; };
  for (const n in FUNCS) fn(n, ...FUNCS[n]);
  const nums = (a, m, w) => a.map((v) => num(m, v, w));
  // the screen
  cmd('clear', 0, 1, ([c = 0], m) => S.clear(clamp(whole(m, c, 'clear'), 0, 3)));
  cmd('ink', 1, 1, ([c], m) => { S.ink = clamp(whole(m, c, 'ink'), 0, 3); });
  cmd('cursor', 2, 2, ([x, y], m) => { S.cx = clamp(whole(m, x, 'cursor') - 1, 0, COLS - 1); S.cy = clamp(whole(m, y, 'cursor') - 1, 0, ROWS - 1); });
  cmd('dot', 2, 2, (a, m) => S.dot(...nums(a, m, 'dot'))); cmd('draw', 4, 4, (a, m) => S.line(...nums(a, m, 'draw')));
  cmd('box', 4, 4, (a, m) => S.box(...nums(a, m, 'box'))); cmd('block', 4, 4, (a, m) => S.block(...nums(a, m, 'block')));
  cmd('ring', 3, 3, (a, m) => S.ring(...nums(a, m, 'ring'))); cmd('disc', 3, 3, (a, m) => S.disc(...nums(a, m, 'disc')));
  cmd('letters', 3, 4, ([s, x, y, k = 1], m) => S.letters(show(s), num(m, x, 'letters'), num(m, y, 'letters'), S.ink, num(m, k, 'letters')));
  cmd('shape', 3, 4, ([s, x, y, k = 1], m) => { m.train(s); S.shape(s, num(m, x, 'shape'), num(m, y, 'shape'), num(m, k, 'shape')); });
  fn('look', 2, 2, (a, m) => S.look(...nums(a, m, 'look')));
  // time and the keys
  cmd('wait', 1, 1, ([s], m) => m.wait(num(m, s, 'wait'))); cmd('pause', 0, 0, (a, m) => { taps.length = 0; m.until = Infinity; m.state = 'wait'; });
  fn('key', 0, 0, () => taps.shift() ?? null); fn('held', 1, 1, ([q]) => down.has(String(q).toLowerCase()));
  fn('timer', 0, 0, () => Math.round((now() - since()) * 100) / 100);
  // sound
  cmd('beep', 0, 2, ([h = 880, s = 0.12], m) => {
    speaker.beep(pitch(h), clamp(num(m, s, 'beep'), 0.01, 10));
  });
  cmd('aloud', 1, 1, ([s]) => speaker.say(plain(show(s)))); cmd('hush', 0, 0, speaker.hush); fn('playing', 0, 0, speaker.playing);
  function pitch(v, oct = [4]) {
    if (typeof v === 'number') return v;
    const m = /^([a-g])([#b]?)(\d?)$/i.exec(show(v));
    if (!m) throw new Error(`I can't play "${show(v).slice(0, 12)}". Notes go from a to g, like c, f# or c5`);
    if (m[3]) oct[0] = +m[3];
    return 440 * 2 ** ((SEMI[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) - 9) / 12 + oct[0] - 4);
  }
  cmd('play', 1, 2, ([s, bpm = 240], m) => {
    const oct = [4], beat = 60 / clamp(num(m, bpm, 'play'), 20, 2000),
      notes = (Array.isArray(s) ? s.map((q) => show(q)).join(' ') : show(s)).trim().split(/\s+/).filter(Boolean).map((w) => {
        const [a, b] = w.split(':'), len = b === undefined ? 1 : +b;
        if (!(len > 0 && len < 100)) throw new Error(`I can't play "${w}"`);
        return [a === '-' ? 0 : pitch(a, oct), len * beat];
      });
    speaker.tune(notes);
  });
  // spelling: a word or a line of them put right, and optionally a train of other words to take as right
  fn('spell', 1, 2, ([s, more]) => ears.spell(show(s), more));
  // Yappy Pete's: what he makes of a line, and everything he might say from one of his cards
  fn('hear', 1, 2, ([s, last = '']) => ears.hear(show(s), last)); fn('saying', 1, 2, ([n, x]) => ears.saying(show(n), x));
  // what it keeps, from one day to the next
  cmd('keep', 2, 2, ([n, v]) => {
    n = show(n).slice(0, 40); v = v === null ? undefined : JSON.parse(JSON.stringify(v));
    if (JSON.stringify(v || 0).length > 20000) throw new Error('that\'s too much to keep');
    notes()[n] = v;
    if (Object.keys(notes()).length > 200) throw new Error('I can\'t keep any more things');
    store();
  });
  fn('kept', 1, 2, ([n, d = null]) => { const v = notes()[show(n).slice(0, 40)]; return v === undefined ? d : JSON.parse(JSON.stringify(v)); });
  // the train
  const carNo = (v, w) => {
    if (typeof v === 'number') { if (CARS[v]) return v; v = Math.round(v); if (CARS[v]) return v; throw new Error(`the cars are numbered 2 to 19 (the picture car is 18.5), and there's no car ${v}`); }
    const s = show(v).toLowerCase().trim(); if (s === '18a') return 18.5;
    const k = Object.keys(CARS).find((c) => CARS[c].toLowerCase() === s) || (s && Object.keys(CARS).find((c) => CARS[c].toLowerCase().includes(s)));
    if (!k) throw new Error(`I don't know a car called "${show(v)}"`);
    return +k;
  },
    carName = (c) => CARS[c].toLowerCase();
  function aboard() {
    const c = A.cast(), j = A.june(), st = c ? c.store().p : {}, L = [];
    if (j) L.push({ name: 'June', id: 'june', k: carAt(j.me.z) });
    if (c) for (const q of c.cast) L.push({ name: plain(st[q.id].met ? WHO[q.id].name : WHO[q.id].role),
      full: plain(WHO[q.id].name), id: q.id, k: carAt(q.me.z) });
    return L;
  }
  // chess, and how good everybody is (computer-chess.js); how long the journey is (journey.js)
  chessWords({ A, fn, cmd, show, names: (id) => (id === 'june' ? ['June', 'your wife'] : [plain(WHO[id].name), plain(WHO[id].role)]) });
  fn('enddays', 0, 0, () => A.journey.days); cmd('endin', 1, 1, ([n], m) => A.journey.set(whole(m, n, 'endin')));
  const you = (s) => ['you', 'me', 'i'].includes(s);
  fn('time', 0, 0, () => Math.round(A.getHours() * 1000) / 1000);
  fn('clock', 0, 0, () => { const h = A.getHours(); return `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`; });
  fn('weather', 0, 0, () => A.weather.name); fn('trainspeed', 0, 0, () => Math.round(A.speed() * 3.6));
  fn('date', 0, 0, () => A.scope.tonight().date);
  fn('cars', 0, 0, () => KS.map((c) => carName(c))); fn('here', 0, 0, () => carName(A.train.car));
  fn('people', 0, 0, () => aboard().map((q) => q.name));
  fn('who', 1, 1, ([c]) => { const k = carNo(c), L = aboard().filter((q) => q.k === k).map((q) => q.name); if (A.train.car === k) L.push('you'); return L; });
  fn('where', 1, 1, ([w]) => {
    const s = plain(show(w)).toLowerCase().trim();
    if (you(s)) return carName(A.train.car);
    const L = aboard(),
      q = L.find((p) => p.name.toLowerCase() === s || p.id === s || (p.full || '').toLowerCase() === s) || (s && L.find((p) => p.name.toLowerCase().includes(s)));
    if (!q) return null;
    return carName(q.k);
  });
  let bellAt = -9; cmd('bell', 0, 0, () => { if (now() - bellAt < 0.12) return; bellAt = now(); A.fx().play('ding'); });
  let saidAt = -9;
  cmd('announce', 1, 1, ([s]) => {
    if (now() - saidAt < 1.5) return; saidAt = now(); A.fx().play('ding'); A.say(esc(plain(show(s))).slice(0, 120), 'over the loudspeaker');
  });
  // the glass of a car's lamps is shared with every other car, so a dimmed car gets glass of its own until it's bright again
  const glows = new Map();
  function glow(q, n) {
    if (!glows.has(q.k)) {
      const L = [], own = new Map();
      q.g.traverse((o) => {
        const w = o.isMesh && !Array.isArray(o.material) && o.material;
        if (w && w.emissive && w.emissive.getHex() && w.emissiveIntensity >= 1 && !w.emissiveMap) {
          if (!own.has(w)) own.set(w, w.clone()); L.push([o, w, own.get(w)]);
        }
      });
      glows.set(q.k, L);
    }
    for (const [o, w, mine_] of glows.get(q.k)) {
      mine_.emissive.copy(w.emissive); mine_.emissiveIntensity = w.emissiveIntensity * n; o.material = n === 1 ? w : mine_;
    }
  }
  const level = (m, v) => (v === true ? 1 : v === false || v === null ? 0 : clamp(num(m, v, 'lights'), 0, 1));
  cmd('lights', 2, 2, ([c, v], m) => {
    const k = carNo(c), q = A.train.cars.find((o) => o.k === k), n = level(m, v);
    if (!q) return;
    glow(q, n);
    const fires = new Set(q.items.filter((i) => i.fix && !q.lamps.some((L) => L.fix === i.fix)).map((i) => i.fix));
    for (const f of q.fixtures) if (!fires.has(f)) f.k = f.k0 * n;
    for (const L of q.lamps) { L.on = n > 0; L.shade.material.emissiveIntensity = n > 0 ? L.e0 * n : 0.02; }
  });
  let blindAt = -9;
  cmd('blinds', 2, 2, ([c, v]) => {
    const k = carNo(c), d = !!v; let n = 0;
    for (const b of A.use().blinds) if (b.car === k && b.down !== d) { b.down = d; n++; }
    if (n && now() - blindAt > 0.3 && Math.abs(A.train.car - k) < 1) { blindAt = now(); A.fx().play('blind'); }
  });
  // the telescope
  fn('planets', 0, 0, () => A.scope.tonight().up.map((q) => q.name));
  fn('up', 1, 1, ([w]) => {
    const s = show(w).toLowerCase(), q = A.scope.tonight().up.find((o) => o.name === s || 'the ' + o.name === s);
    if (!q) throw new Error(`I only know where the planets and the moon are, not "${show(w)}"`);
    return Math.round(q.alt);
  });
  fn('pointing', 0, 0, () => A.scope.tonight().pointing);
  cmd('point', 2, 2, (a, m) => {
    const [r, d] = nums(a, m, 'point'); if (d < -90 || d > 90) throw new Error('up goes from -90 to 90'); A.scope.aim(((r % 24) + 24) % 24 * 15, d);
  });
}
