// Outback: notes and chords by name.
P.SR = 32000;
P.midi = (n) => {
  const m = /^([a-g])(#|b)?(\d)$/.exec(n);
  return { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
};
P.chord = (n) => {
  const m = /^([A-G])(#|b)?(m)?(7)?$/.exec(n),
    r = ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12;
  return [r, (r + (m[3] ? 3 : 4)) % 12, (r + 7) % 12, ...(m[4] ? [(r + 10) % 12] : [])];
};
