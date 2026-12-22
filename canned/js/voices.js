// Every voice here is worked out from scratch: a buzzing throat, some breath, and three resonances for the mouth.
const VOWEL = { a: [760, 1250, 2600], e: [540, 1850, 2550], i: [320, 2250, 2950], o: [520, 900, 2450], u: [350, 800, 2300], h: [700, 1180, 2600] };
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function mouth(sr, f, scale) { return f.map((q, i) => { const w = 2 * Math.PI * q * scale / sr, r = Math.exp(-Math.PI * (80 + i * 45) / sr); return { a: 2 * r * Math.cos(w), b: -r * r, g: (1 - r) * [1, 0.62, 0.3][i] * 1.9, x: 0, y: 0 }; }); }
const speakInto = (m, s) => { let o = 0; for (const f of m) { const v = s * f.g + f.a * f.x + f.b * f.y; f.y = f.x; f.x = v; o += v; } return o; };

// one person laughing, written round and round a loop so it never clicks
export function laugher(out, sr, rnd, { f0, rate, scale, breath = 0.5, start = 0, gain = 1, bout = 7, snort = 0 }) {
  const N = out.length; let t = start * sr | 0; const m = mouth(sr, VOWEL.h, scale), end = N * 0.97; let ph = 0, lp = 0;
  while (t < end) {
    const n = bout + (rnd() * 5 | 0), top = 1.15 + rnd() * 0.4, loud = 0.7 + rnd() * 0.4;
    for (let k = 0; k < n && t < end; k++) { const L = sr / rate * (0.9 + rnd() * 0.2) * (1 + k * 0.022) | 0, p = f0 * (top - (top - 0.82) * k / n) * (0.96 + rnd() * 0.08), a = loud * (k ? 1 - 0.62 * k / n : 0.85), von = L * 0.2, vof = L * 0.72;
      for (let i = 0; i < L; i++) { const x = i / L, v = i > von && i < vof ? Math.sin(Math.PI * (i - von) / (vof - von)) ** 0.7 : 0, h = Math.exp(-((x - 0.14) ** 2) / 0.012) * breath + v * 0.05; ph += p * (1 + 0.1 * Math.sin(Math.PI * x)) / sr; ph -= ph | 0; lp += ((ph < 0.42 ? ph / 0.42 : (1 - ph) / 0.58) * 2 - 1 - lp) * 0.62; out[(t + i) % N] += speakInto(m, lp * v * 1.5 + (rnd() * 2 - 1) * h) * a * gain; } t += L; }
    const br = sr * (0.22 + rnd() * 0.25) | 0; for (let i = 0; i < br; i++) { const x = i / br, e = Math.sin(Math.PI * x) * 0.16 * breath * (1 + snort * 3 * (Math.sin(i * 60 * 6.28 / sr) > 0 ? 1 : 0)); out[(t + i) % N] += speakInto(m, (rnd() * 2 - 1) * e) * gain; } t += br + sr * rnd() * 0.5 | 0;
  }
}
export function crowd(sr, secs, people, seed, { high = 1, clap = 0 } = {}) {
  const L = new Float32Array(sr * secs), R = new Float32Array(sr * secs), one = new Float32Array(sr * secs), rnd = rng(seed);
  for (let i = 0; i < people; i++) { one.fill(0); const w = rnd() < 0.5, pan = rnd(); laugher(one, sr, rnd, { f0: (w ? 215 + rnd() * 130 : 105 + rnd() * 75) * high, rate: 4.3 + rnd() * 1.7, scale: w ? 1.1 + rnd() * 0.12 : 0.92 + rnd() * 0.12, breath: 0.25 + rnd() * 0.6, start: rnd() * 0.22 + (i > 4 ? rnd() * 0.25 : 0), bout: 5 + (rnd() * 6 | 0), snort: rnd() < 0.12 ? 1 : 0, gain: 0.5 + rnd() * 0.6 }); const l = Math.cos(pan * 1.57), r = Math.sin(pan * 1.57); for (let k = 0; k < one.length; k++) { L[k] += one[k] * l; R[k] += one[k] * r; } }
  if (clap) for (let i = 0; i < clap * secs; i++) { const t = rnd() * L.length | 0, n = sr * 0.022 | 0, g = 0.25 + rnd() * 0.5, pan = rnd(), q = 0.3 + rnd() * 0.4; let y = 0, z = 0; for (let k = 0; k < n; k++) { const x = (rnd() * 2 - 1) * Math.exp(-k / n * 5); y += (x - y) * q; z += (y - z) * 0.12; const v = (y - z) * g; L[(t + k) % L.length] += v * (1 - pan); R[(t + k) % L.length] += v * pan; } }
  let pk = 0; for (let k = 0; k < L.length; k++) pk = Math.max(pk, Math.abs(L[k]), Math.abs(R[k])); for (let k = 0; k < L.length; k++) { L[k] *= 0.85 / pk; R[k] *= 0.85 / pk; } return [L, R];
}
// the man at the end: slow, wheezy, delighted
export function gerald(sr) { const o = new Float32Array(sr * 3.4), rnd = rng(1948); let t = 0; for (const [gap, len, p, a] of [[0, 0.2, 128, 1], [0.34, 0.2, 122, 0.9], [0.34, 0.22, 116, 0.8], [0.4, 0.24, 108, 0.7], [0.52, 0.3, 98, 0.55], [0.75, 0.42, 88, 0.42]]) { t += gap; const m = mouth(sr, [600, 1050, 2350], 0.94), n = len * sr | 0; let ph = 0, lp = 0; for (let i = 0; i < n * 1.5; i++) { const x = i / n, v = x > 0.15 && x < 1 ? Math.sin(Math.PI * (x - 0.15) / 0.85) : 0, h = Math.exp(-((x - 0.1) ** 2) / 0.02) * 0.9 + (x > 0.9 ? 0.25 * (1.5 - x) : 0); ph += p * (1.08 - 0.15 * x) / sr; ph -= ph | 0; lp += (ph * 2 - 1 - lp) * 0.5; const k = (t * sr | 0) + i; if (k < o.length) o[k] += speakInto(m, lp * v * 1.5 + (rnd() * 2 - 1) * h) * a; } } let pk = 0; for (const v of o) pk = Math.max(pk, Math.abs(v)); return o.map((v) => v * 0.8 / pk); }
// one syllable of talking
export function syllable(sr, vowel, { f0, scale, rough = 0.1, nasal = 0 }) { const n = sr * 0.17 | 0, o = new Float32Array(n), rnd = rng(77), m = mouth(sr, VOWEL[vowel], scale); let ph = 0, lp = 0, pk = 0; for (let i = 0; i < n; i++) { const x = i / n, e = Math.min(1, x * 9) * (1 - x) ** 0.8; ph += f0 * (1.06 - 0.14 * x) / sr; ph -= ph | 0; lp += ((ph < 0.45 ? ph / 0.45 : (1 - ph) / 0.55) * 2 - 1 - lp) * (0.55 + nasal * 0.3); o[i] = speakInto(m, lp * e + (rnd() * 2 - 1) * (rough * e + (x < 0.12 ? 0.35 : 0))); pk = Math.max(pk, Math.abs(o[i])); } return o.map((v) => v / pk); }
