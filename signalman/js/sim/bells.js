// Bell codes on the wire. A code is a list of group sizes: [3, 1] is "3-1",
// three quick beats, a pause, one beat.

export const BEAT = 0.26;      // between beats in a group, when a neighbour rings
export const GROUP = 0.8;      // between groups
export const PAUSE = 0.55;     // a gap this long or longer, in your tapping, starts a new group
export const END = 1.4;        // this much silence after your last tap sends the code

export function beatTimes(code) {
  const out = [];
  let t = 0;
  code.forEach((n, gi) => {
    if (gi > 0) t += GROUP - BEAT;
    for (let i = 0; i < n; i++) { out.push(t); t += BEAT; }
  });
  return out; // the last entry is the final beat
}

export function parseTaps(taps) {
  if (!taps.length) return [];
  const groups = [1];
  for (let i = 1; i < taps.length; i++) {
    if (taps[i] - taps[i - 1] >= PAUSE) groups.push(1);
    else groups[groups.length - 1]++;
  }
  return groups;
}

// Collects your taps on one tapper, and hands back a finished code after a silence.
export class TapReader {
  constructor() { this.taps = []; }
  tap(t) { this.taps.push(t); }
  get busy() { return this.taps.length > 0; }
  pending() { return parseTaps(this.taps); }
  // 0..1, how far through the closing silence we are (for the slate's little timer)
  progress(t) { return this.taps.length ? Math.min(1, (t - this.taps[this.taps.length - 1]) / END) : 0; }
  poll(t) {
    if (!this.taps.length || t - this.taps[this.taps.length - 1] < END) return null;
    const code = parseTaps(this.taps);
    this.taps = [];
    return code;
  }
}
