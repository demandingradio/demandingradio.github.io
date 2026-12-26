// Carriage: the telescope's two dials: right ascension across, declination up. Set the numbers you've looked up (type
// them, or roll the wheel on each), and the telescope turns to them. scope.js opens them; scope-aim.js does the turning.
import { splitRa, splitDec } from './sky-book.js';
import { clamp } from './util.js';

const MAX = [23, 59, 59, 90, 59, 59], AFTER = ['h', 'm', 's', '\u00b0', '\u2032', '\u2033'];

// el(): the panel they're drawn on; tick(): the sound of one moving; turnTo(ra, dec), in degrees; closed(): they've been put away
export function makeDials({ el, tick, turnTo, closed }) {
  let dial = null, rolled = 0;           // dial: { f: the six numbers, south, at: which one you're on, typed: digits so far, sign: you've set north or south }
  function draw() {
    const box = (i) => `<span class="${i === dial.at ? 'at' : ''}">${String(dial.f[i]).padStart(2, '0')}</span><i>${AFTER[i]}</i>`;
    el().innerHTML = `<label>across</label>${box(0)}${box(1)}${box(2)}<br><label>up</label><u>${dial.south ? '\u2212' : '+'}</u>`
      + `${box(3)}${box(4)}${box(5)}<small>${dial.south ? 'south' : 'north'} of the sky\u2019s equator</small>`;
  }
  // open at the way it's pointing now; digit: the number key that opened them, if it was one
  function open([ra, dec], digit) {
    const a = splitRa(ra), b = splitDec(dec);
    dial = { f: [...a, ...b.slice(0, 3)], south: b[3], at: 0, typed: 0, sign: false }; el().classList.add('on');
    if (digit !== undefined) type(digit); else draw();
  }
  function shut() { dial = null; el().classList.remove('on'); closed(); }
  function type(n) {
    const i = dial.at;
    if (i === 3 && !dial.typed && !dial.sign) dial.south = false;
    dial.f[i] = Math.min(MAX[i], dial.typed ? dial.f[i] * 10 + n : n);
    if (dial.typed || n * 10 > MAX[i]) { dial.typed = 0; if (i < 5) dial.at++; } else dial.typed = 1;
    tick(); draw();
  }
  function roll(n) {
    const i = dial.at; dial.typed = 0;
    if (i === 3) { const v = clamp((dial.south ? -1 : 1) * dial.f[3] + n, -90, 90); if (v) dial.south = v < 0; dial.f[3] = Math.abs(v); }
    else dial.f[i] = (dial.f[i] + n + MAX[i] + 1) % (MAX[i] + 1);
    tick(); draw();
  }
  function setSign(south) {
    dial.south = south; dial.sign = true;
    if (dial.at < 3) { dial.at = 3; dial.typed = 0; }
    tick(); draw();
  }
  function go() {
    const f = dial.f, ra = (f[0] + f[1] / 60 + f[2] / 3600) * 15, dec = clamp((dial.south ? -1 : 1) * (f[3] + f[4] / 60 + f[5] / 3600), -90, 90);
    shut(); turnTo(ra, dec);
  }
  // digit: the number pressed, or null; sign: 1 for minus, -1 for plus, or 0
  function key(e, digit, sign) {
    const c = e.code;
    if (digit !== null) { if (!e.repeat) type(digit); }
    else if (sign) setSign(sign > 0);
    else if (['Enter', 'NumpadEnter', 'KeyE', 'Space'].includes(c)) { if (!e.repeat) go(); }
    else if (['Tab', 'KeyQ', 'Escape'].includes(c)) shut();
    else if (['KeyD', 'ArrowRight', 'KeyA', 'ArrowLeft', 'Backspace'].includes(c)) {
      dial.at = clamp(dial.at + (c === 'KeyD' || c === 'ArrowRight' ? 1 : -1), 0, 5); dial.typed = 0; draw();
    }
    else if (c === 'KeyW' || c === 'ArrowUp') roll(1);
    else if (c === 'KeyS' || c === 'ArrowDown') roll(-1);
  }
  function wheel(d) {
    rolled += d;
    while (Math.abs(rolled) > 50) { roll(-Math.sign(rolled)); rolled -= Math.sign(rolled) * 100; if (Math.abs(rolled) < 50) rolled = 0; }
  }
  return { open, shut, go, key, wheel, drop() { dial = null; }, get on() { return !!dial; } };
}
