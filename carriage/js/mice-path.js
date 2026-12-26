// Carriage, the mice: small sums, and a line through space that knows how long it is. The tunnels are built along these.
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export const soft = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

// a long sum that stops for breath: it's a function*, with a yield wherever it could be left for a moment.
// atOnce does it in one go; bitByBit a few milliseconds at a time (ms() of them), waiting for breathe() in between, so the train doesn't stutter
export function atOnce(job) {
  let r = job.next(); while (!r.done) r = job.next();
  return r.value;
}
export async function bitByBit(job, breathe, ms = () => 7) {
  for (;;) {
    const end = performance.now() + ms();
    do { const r = job.next(); if (r.done) return r.value; } while (performance.now() < end);
    await breathe();
  }
}

// a value that changes along the way: steps([[s, value], …]) eases from each to the next
export const steps = (list) => (s) => {
  if (s <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    if (s < list[i][0]) { const [a, x] = list[i - 1], [b, y] = list[i]; return lerp(x, y, soft((s - a) / (b - a))); }
  }
  return list[list.length - 1][1];
};

function catmull(a, b, c, d, t) {
  const f = (i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t);
  return [f(0), f(1), f(2)];
}
function even(raw) {                                             // the same line in steps of one unit
  const out = [raw[0]]; let need = 1;
  for (let i = 1; i < raw.length; i++) {
    let a = raw[i - 1]; const b = raw[i]; let l = len(sub(b, a));
    while (l >= need) { a = add(a, mul(unit(sub(b, a)), need)); out.push(a); l -= need; need = 1; }
    need -= l;
  }
  return out;
}

export class Path {
  constructor(corners, smooth = 110) {
    // (a long straight gets points along it, so the curve through them all doesn't swing wide)
    const pts = [corners[0]];
    for (let i = 1; i < corners.length; i++) {
      const a = corners[i - 1], b = corners[i], k = Math.max(1, Math.round(len(sub(b, a)) / 30));
      for (let j = 1; j <= k; j++) pts.push(add(a, mul(sub(b, a), j / k)));
    }
    const raw = [], n = pts.length, P = [sub(mul(pts[0], 2), pts[1]), ...pts, sub(mul(pts[n - 1], 2), pts[n - 2])];
    for (let i = 1; i < P.length - 2; i++) for (let j = 0; j < 30; j++) raw.push(catmull(P[i - 1], P[i], P[i + 1], P[i + 2], j / 30));
    raw.push(pts[n - 1]);
    let p = even(raw);
    for (let pass = 0; pass < smooth; pass++) {                      // iron out the kinks
      p = p.map((q, i) => (i && i < p.length - 1 ? add(mul(q, 0.5), mul(add(p[i - 1], p[i + 1]), 0.25)) : q));
    }
    this.p = p = even(p); this.len = p.length - 1;
    this.t = p.map((q, i) => unit(sub(p[Math.min(i + 1, p.length - 1)], p[Math.max(i - 1, 0)])));
    // what's to the right of the line, all the way along: carried on from the bit before, and eased upright wherever the line
    // isn't too steep (so it can drop straight down, or loop, without the tunnel twisting round on itself)
    this.r = []; let R = unit(cross(this.t[0], [0, 1, 0]));
    for (const T of this.t) {
      R = unit(sub(R, mul(T, dot(R, T)))); const flat = cross(T, [0, 1, 0]), k = len(flat);
      if (k > 0.3) {
        const U = mul(flat, 1 / k), a = Math.atan2(dot(cross(R, U), T), dot(R, U)), by = clamp(a * 0.2 * k * k, -0.14, 0.14);
        R = unit(add(mul(R, Math.cos(by)), mul(cross(T, R), Math.sin(by))));
      }
      this.r.push(R);
    }
  }
  // the place s along, which way the line runs there (T), what's right of it (R) and above it (N)
  at(s) {
    s = clamp(s, 0, this.len - 1e-6); const i = Math.floor(s), k = s - i, T = unit(add(mul(this.t[i], 1 - k), mul(this.t[i + 1], k)));
    let R = add(mul(this.r[i], 1 - k), mul(this.r[i + 1], k)); R = unit(sub(R, mul(T, dot(R, T))));
    return { p: add(mul(this.p[i], 1 - k), mul(this.p[i + 1], k)), T, R, N: cross(R, T) };
  }
  put(s, x, y) { const f = this.at(s); return add(f.p, add(mul(f.R, x), mul(f.N, y))); }
  // how far along the nearest part of the line is; near: where to look (within `win` of it), or all of it
  nearest(q, near, win = 14) {
    const a = near === undefined ? 0 : Math.max(0, Math.floor(near - win)), b = near === undefined ? this.len : Math.min(this.len, Math.ceil(near + win));
    let best = a, d = Infinity; for (let i = a; i <= b; i++) { const e = len(sub(q, this.p[i])); if (e < d) { d = e; best = i; } }
    return { s: clamp(best + dot(sub(q, this.p[best]), this.t[best]), 0, this.len), d };
  }
}
