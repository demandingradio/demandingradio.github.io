// Carriage: small solid things on a table. Pieces have weight: they stand, tip over, roll, stack, knock each other and fall off the edge onto
// the carpet. Only sums here, nothing drawn (board-hand.js shows them and lets you pick them up; the games are board-chess.js and the rest).
// Lengths are metres, y is up, and y = 0 is the table's top.
//   const w = world({ inside: (x, z) => is there table here, top: (x, z) => how high it is there, floor: y of the carpet, walls: [hull…] })
//   const b = w.add({ hulls: [box(…) or round(…)…], density, x, y, z, rub, bounce })    then w.step(dt); b.p is its place, b.q how it's turned
// A shape is one or more hulls (no hollows), each a list of corners and faces. How it works: every step finds who touches whom and where, then
// pushes on each touching point, over and over, until nobody's moving into anybody (the usual way: "sequential impulses", kept from step to step).

const STEP = 1 / 240, PUSHES = 10, G = 9.81, SLOP = 0.00005, NEAR = 0.0003, SLEEP = 0.35, HIT = 0.14;

// ---------- shapes ----------
function hull(v, faces) {
  const n = faces.map((f) => { const [a, b, c] = f; const ux = v[b][0] - v[a][0], uy = v[b][1] - v[a][1], uz = v[b][2] - v[a][2], wx = v[c][0] - v[a][0], wy = v[c][1] - v[a][1], wz = v[c][2] - v[a][2];
    const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; });
  // the edges' directions, each once
  const e = []; for (const f of faces) for (let i = 0; i < f.length; i++) { const a = v[f[i]], b = v[f[(i + 1) % f.length]], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); d[0] /= l; d[1] /= l; d[2] /= l;
    if (!e.some((q) => Math.abs(q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) > 0.9999)) e.push(d); }
  return { v: Float64Array.from(v.flat()), faces, n: Float64Array.from(n.flat()), e: Float64Array.from(e.flat()) };
}
// a box w across, h high, d deep, its middle at x, y, z
export function box(w, h, d, x = 0, y = 0, z = 0) {
  const v = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) v.push([x + i * w / 2, y + j * h / 2, z + k * d / 2]);
  return hull(v, [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]);
}
// something round, standing up: r0 its radius at the bottom (y0), r1 at the top (y1); it has n flat sides
export function round(r0, r1, y0, y1, n = 10) {
  const v = [], bottom = [], top = [], sides = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); v.push([c * r0, y0, s * r0], [c * r1, y1, s * r1]); bottom.push(i * 2); top.unshift(i * 2 + 1); const j = (i + 1) % n; sides.push([i * 2, i * 2 + 1, j * 2 + 1, j * 2]); }
  return hull(v, [bottom, top, ...sides]);
}

// how heavy it is and how hard to turn, worked out by filling it with a fine grid of points
function weigh(hulls, density) {
  let lo = [9, 9, 9], hi = [-9, -9, -9]; for (const h of hulls) for (let i = 0; i < h.v.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], h.v[i + k]); hi[k] = Math.max(hi[k], h.v[i + k]); }
  const N = 14, d = [0, 1, 2].map((k) => (hi[k] - lo[k]) / N), vol = d[0] * d[1] * d[2]; let m = 0; const c = [0, 0, 0], I = [0, 0, 0], pts = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) { const p = [lo[0] + (i + 0.5) * d[0], lo[1] + (j + 0.5) * d[1], lo[2] + (k + 0.5) * d[2]];
    if (hulls.some((h) => h.faces.every((f, q) => { const a = f[0] * 3; return (p[0] - h.v[a]) * h.n[q * 3] + (p[1] - h.v[a + 1]) * h.n[q * 3 + 1] + (p[2] - h.v[a + 2]) * h.n[q * 3 + 2] <= 1e-9; }))) { m++; for (let a = 0; a < 3; a++) c[a] += p[a]; pts.push(p); } }
  for (let a = 0; a < 3; a++) c[a] /= m;
  for (const p of pts) { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2]; I[0] += y * y + z * z; I[1] += x * x + z * z; I[2] += x * x + y * y; }
  const each = vol * density; return { mass: m * each, c, I: I.map((v) => v * each * 1.05) };
}
const shapes = new Map();
// (the same shape is only weighed once; its corners are moved so that its middle of weight is at 0, 0, 0)
function shapeOf(hulls, density) {
  if (shapes.has(hulls)) return shapes.get(hulls); const { mass, c, I } = weigh(hulls, density); let R = 0;
  const moved = hulls.map((h) => { const v = Float64Array.from(h.v); for (let i = 0; i < v.length; i += 3) { v[i] -= c[0]; v[i + 1] -= c[1]; v[i + 2] -= c[2]; R = Math.max(R, Math.hypot(v[i], v[i + 1], v[i + 2])); } return { ...h, v }; });
  const s = { hulls: moved, mass, c, I, R }; shapes.set(hulls, s); return s;
}

// ---------- where a hull is just now: its corners, faces and edges as the world has them ----------
function shown(h, p, m) {
  const turn = (a, mv) => { const o = new Float64Array(a.length); for (let i = 0; i < a.length; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2];
    o[i] = m[0] * x + m[1] * y + m[2] * z + (mv ? p[0] : 0); o[i + 1] = m[3] * x + m[4] * y + m[5] * z + (mv ? p[1] : 0); o[i + 2] = m[6] * x + m[7] * y + m[8] * z + (mv ? p[2] : 0); } return o; };
  return { v: turn(h.v, true), n: turn(h.n), e: turn(h.e), faces: h.faces, h };
}
function turnOf(q, m) {
  const [x, y, z, w] = q; m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - z * w); m[2] = 2 * (x * z + y * w); m[3] = 2 * (x * y + z * w); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - x * w);
  m[6] = 2 * (x * z - y * w); m[7] = 2 * (y * z + x * w); m[8] = 1 - 2 * (x * x + y * y); return m;
}
const least = (v, x, y, z) => { let m = 1e9; for (let i = 0; i < v.length; i += 3) { const d = v[i] * x + v[i + 1] * y + v[i + 2] * z; if (d < m) m = d; } return m; };
const most = (v, x, y, z) => { let m = -1e9; for (let i = 0; i < v.length; i += 3) { const d = v[i] * x + v[i + 1] * y + v[i + 2] * z; if (d > m) m = d; } return m; };

// do two hulls touch? The way (n, from A to B) they'd come apart soonest, and the points where they touch: [x, y, z, how deep]…; or null
function touch(A, B, ab, memo) {
  if (memo.n) { const [x, y, z] = memo.n; if (least(B.v, x, y, z) - most(A.v, x, y, z) > NEAR) return null; memo.n = null; }            // (still apart the way they were)
  let best = -1e9, how = 0, at = 0, nx = 0, ny = 0, nz = 0;
  for (const [P, Q, s, w] of [[A, B, 1, 1], [B, A, -1, 2]]) for (let i = 0; i < P.faces.length; i++) {
    const x = P.n[i * 3], y = P.n[i * 3 + 1], z = P.n[i * 3 + 2], a = P.faces[i][0] * 3, d = least(Q.v, x, y, z) - (P.v[a] * x + P.v[a + 1] * y + P.v[a + 2] * z);
    if (d > NEAR) { memo.n = [x * s, y * s, z * s]; return null; } if (d > best + (w === 2 ? 1e-5 : 0)) { best = d; how = w; at = i; nx = x * s; ny = y * s; nz = z * s; }
  }
  for (let i = 0; i < A.e.length; i += 3) for (let j = 0; j < B.e.length; j += 3) {
    let x = A.e[i + 1] * B.e[j + 2] - A.e[i + 2] * B.e[j + 1], y = A.e[i + 2] * B.e[j] - A.e[i] * B.e[j + 2], z = A.e[i] * B.e[j + 1] - A.e[i + 1] * B.e[j]; const l = Math.hypot(x, y, z); if (l < 0.05) continue;
    x /= l; y /= l; z /= l; if (x * ab[0] + y * ab[1] + z * ab[2] < 0) { x = -x; y = -y; z = -z; }
    const d = least(B.v, x, y, z) - most(A.v, x, y, z); if (d > NEAR) { memo.n = [x, y, z]; return null; } if (d > best + 2e-5) { best = d; how = 3; nx = x; ny = y; nz = z; }
  }
  if (how === 3) {      // edge against edge: one point, halfway between the parts of each that reach furthest
    const mid = (v, s) => { const m = most(v, nx * s, ny * s, nz * s); let x = 0, y = 0, z = 0, n = 0; for (let i = 0; i < v.length; i += 3) if ((v[i] * nx + v[i + 1] * ny + v[i + 2] * nz) * s > m - 5e-5) { x += v[i]; y += v[i + 1]; z += v[i + 2]; n++; } return [x / n, y / n, z / n, n]; };
    const a = mid(A.v, 1), b = mid(B.v, -1), k = a[3] === b[3] ? 0.5 : a[3] < b[3] ? 0 : 1; return { n: [nx, ny, nz], pts: [[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, -best]] };
  }
  // a face against whatever's nearest it: the other's face that looks most the other way, cut to the first one's outline
  const R = how === 1 ? A : B, I = how === 1 ? B : A, rx = R.n[at * 3], ry = R.n[at * 3 + 1], rz = R.n[at * 3 + 2]; let inc = 0, m = 1e9;
  for (let i = 0; i < I.faces.length; i++) { const d = I.n[i * 3] * rx + I.n[i * 3 + 1] * ry + I.n[i * 3 + 2] * rz; if (d < m) { m = d; inc = i; } }
  let poly = I.faces[inc].map((k) => [I.v[k * 3], I.v[k * 3 + 1], I.v[k * 3 + 2]]); const f = R.faces[at];
  for (let i = 0; i < f.length && poly.length; i++) {
    const a = f[i] * 3, b = f[(i + 1) % f.length] * 3, ex = R.v[b] - R.v[a], ey = R.v[b + 1] - R.v[a + 1], ez = R.v[b + 2] - R.v[a + 2], sx = ey * rz - ez * ry, sy = ez * rx - ex * rz, sz = ex * ry - ey * rx, c = R.v[a] * sx + R.v[a + 1] * sy + R.v[a + 2] * sz, out = [];
    for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], dp = p[0] * sx + p[1] * sy + p[2] * sz - c, dq = q[0] * sx + q[1] * sy + q[2] * sz - c;
      if (dp <= 0) out.push(p); if (dp < 0 !== dq < 0 && dp !== dq) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); } }
    poly = out;
  }
  const a = f[0] * 3, c = R.v[a] * rx + R.v[a + 1] * ry + R.v[a + 2] * rz; let pts = []; for (const p of poly) { const d = p[0] * rx + p[1] * ry + p[2] * rz - c; if (d < NEAR) pts.push([p[0], p[1], p[2], -d]); }
  return pts.length ? { n: [nx, ny, nz], pts: few(pts, [nx, ny, nz]) } : null;
}
// four points hold a thing up as well as twenty: the furthest out in four directions, always the same four, so it's the same points from step to step
function few(p, n) {
  if (p.length <= 4) return p; const flat = Math.abs(n[1]) > 0.7, ax = flat ? 0.93 : -n[2] * 0.93, ay = flat ? 0 : 0.37, az = flat ? 0.37 : n[0] * 0.93, bx = n[1] * az - n[2] * ay, by = n[2] * ax - n[0] * az, bz = n[0] * ay - n[1] * ax, out = [];
  for (const [x, y, z] of [[ax, ay, az], [bx, by, bz], [-ax, -ay, -az], [-bx, -by, -bz]]) { let m = -1e9, best = null; for (const q of p) { const d = q[0] * x + q[1] * y + q[2] * z + q[3] * 2; if (d > m + 1e-6) { m = d; best = q; } } if (!out.includes(best)) out.push(best); }
  return out;
}

// ---------- the table and what's on it ----------
export function world({ inside, top = () => 0, floor = -0.74, walls = [], rub = 0.45, hit = () => {} }) {
  const bodies = [], held = new Map(), still = walls.map((h) => ({ ...shown(h, [0, 0, 0], [1, 0, 0, 0, 1, 0, 0, 0, 1]), R: 0 }));
  for (const w of still) { w.lo = [1e9, 1e9, 1e9]; w.hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < w.v.length; i++) { w.lo[i % 3] = Math.min(w.lo[i % 3], w.v[i]); w.hi[i % 3] = Math.max(w.hi[i % 3], w.v[i]); } }
  let memos = new Map(), old = new Map(), left = 0, id = 0;

  function add(o) {
    const s = shapeOf(o.hulls, o.density || 700), b = { id: id++, s, p: [o.x || 0, 0, o.z || 0], q: o.q ? [...o.q] : [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], m: new Float64Array(9), rub: o.rub ?? 0.45, bounce: o.bounce ?? 0.15, awake: 1, quiet: 0, fidget: 0,
      hold: null, on: true, tag: o.tag, drag: o.drag || 0, spin: o.spin || 0, heavy: 1, I: new Float64Array(9), h: null, near: 9 };
    b.p[1] = o.y ?? 0; b.set = (x, y, z, q) => { turnOf(q || b.q, b.m); if (q) b.q = [...q]; const c = s.c, m = b.m; b.p = [x + m[0] * c[0] + m[1] * c[1] + m[2] * c[2], y + m[3] * c[0] + m[4] * c[1] + m[5] * c[2], z + m[6] * c[0] + m[7] * c[1] + m[8] * c[2]]; b.v = [0, 0, 0]; b.w = [0, 0, 0]; b.wake(); place(b); };
    // where the shape's own 0, 0, 0 is (a piece's foot, a chip's underside): p is its middle of weight
    b.foot = () => { const c = s.c, m = b.m; return [b.p[0] - m[0] * c[0] - m[1] * c[1] - m[2] * c[2], b.p[1] - m[3] * c[0] - m[4] * c[1] - m[5] * c[2], b.p[2] - m[6] * c[0] - m[7] * c[1] - m[8] * c[2]]; };
    b.wake = () => { if (!b.awake) b.fidget = 0; b.awake = 1; b.quiet = 0; }; b.up = () => b.m[4]; b.set(o.x || 0, o.y ?? 0, o.z || 0, b.q); bodies.push(b); return b;
  }
  function remove(b) { const i = bodies.indexOf(b); if (i >= 0) bodies.splice(i, 1); for (const o of bodies) if (near(o, b, 0.01)) o.wake(); }
  function place(b) {
    turnOf(b.q, b.m); const m = b.m, [a, e, c] = b.s.I, k = 1 / (b.heavy), i0 = k / a, i1 = k / e, i2 = k / c, I = b.I;
    I[0] = m[0] * m[0] * i0 + m[1] * m[1] * i1 + m[2] * m[2] * i2; I[1] = I[3] = m[0] * m[3] * i0 + m[1] * m[4] * i1 + m[2] * m[5] * i2; I[2] = I[6] = m[0] * m[6] * i0 + m[1] * m[7] * i1 + m[2] * m[8] * i2;
    I[4] = m[3] * m[3] * i0 + m[4] * m[4] * i1 + m[5] * m[5] * i2; I[5] = I[7] = m[3] * m[6] * i0 + m[4] * m[7] * i1 + m[5] * m[8] * i2; I[8] = m[6] * m[6] * i0 + m[7] * m[7] * i1 + m[8] * m[8] * i2;
    b.im = k / b.s.mass; b.h = b.s.hulls.map((h) => shown(h, b.p, m));
  }
  const near = (a, b, more = 0.002) => { const d = a.s.R + b.s.R + more, x = a.p[0] - b.p[0], y = a.p[1] - b.p[1], z = a.p[2] - b.p[2]; return x * x + y * y + z * z < d * d; };

  // one touching point, ready to be pushed on. b: null if it's the table (n points from a to b)
  function point(list, a, b, n, p, key, wallRub) {
    const x = p[0] - a.p[0], y = p[1] - a.p[1], z = p[2] - a.p[2], bx = b ? p[0] - b.p[0] : 0, by = b ? p[1] - b.p[1] : 0, bz = b ? p[2] - b.p[2] : 0;
    const t = Math.abs(n[1]) < 0.7 ? unit(n[2], 0, -n[0]) : unit(0, -n[2], n[1]), u = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
    const c = { a, b, n, t, u, ra: [x, y, z], rb: [bx, by, bz], deep: p[3], N: 0, T: 0, U: 0, rub: Math.sqrt(a.rub * (b ? b.rub : wallRub)), at: p, key }; c.kn = give(c, n); c.kt = give(c, t); c.ku = give(c, u);
    c.back = 0; const v = along(c, n); if (v < -HIT) c.back = -v * Math.max(a.bounce, b ? b.bounce : 0); if (v < -HIT * 1.2) hit(a, b, -v);
    const o = old.get(key); if (o) for (const q of o) if (Math.abs(q.at[0] - p[0]) + Math.abs(q.at[1] - p[1]) + Math.abs(q.at[2] - p[2]) < 0.003) { c.N = q.N; c.T = q.T; c.U = q.U; break; }
    list.push(c);
  }
  const unit = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  const turnBy = (I, x, y, z) => [I[0] * x + I[1] * y + I[2] * z, I[3] * x + I[4] * y + I[5] * z, I[6] * x + I[7] * y + I[8] * z];
  function give(c, d) {      // how easily this point moves that way
    let k = 0; for (const [b, r] of [[c.a, c.ra], [c.b, c.rb]]) { if (!b || !b.awake) continue; const x = r[1] * d[2] - r[2] * d[1], y = r[2] * d[0] - r[0] * d[2], z = r[0] * d[1] - r[1] * d[0], i = turnBy(b.I, x, y, z); k += b.im + i[0] * x + i[1] * y + i[2] * z; } return 1 / k;
  }
  function along(c, d) {      // how fast they're coming apart there, that way
    const { a, b, ra, rb } = c; let v = -(d[0] * (a.v[0] + a.w[1] * ra[2] - a.w[2] * ra[1]) + d[1] * (a.v[1] + a.w[2] * ra[0] - a.w[0] * ra[2]) + d[2] * (a.v[2] + a.w[0] * ra[1] - a.w[1] * ra[0]));
    if (b) v += d[0] * (b.v[0] + b.w[1] * rb[2] - b.w[2] * rb[1]) + d[1] * (b.v[1] + b.w[2] * rb[0] - b.w[0] * rb[2]) + d[2] * (b.v[2] + b.w[0] * rb[1] - b.w[1] * rb[0]); return v;
  }
  function push(c, d, j) {
    const { a, b, ra, rb } = c; let i; if (a.awake) { i = turnBy(a.I, ra[1] * d[2] - ra[2] * d[1], ra[2] * d[0] - ra[0] * d[2], ra[0] * d[1] - ra[1] * d[0]);
    a.v[0] -= d[0] * j * a.im; a.v[1] -= d[1] * j * a.im; a.v[2] -= d[2] * j * a.im; a.w[0] -= i[0] * j; a.w[1] -= i[1] * j; a.w[2] -= i[2] * j; } if (!b || !b.awake) return;
    i = turnBy(b.I, rb[1] * d[2] - rb[2] * d[1], rb[2] * d[0] - rb[0] * d[2], rb[0] * d[1] - rb[1] * d[0]); b.v[0] += d[0] * j * b.im; b.v[1] += d[1] * j * b.im; b.v[2] += d[2] * j * b.im; b.w[0] += i[0] * j; b.w[1] += i[1] * j; b.w[2] += i[2] * j;
  }

  // everybody pushes on everybody, n times over. ease: anything a hair too deep is eased out as well; afterwards it's done again without, so that
  // the easing itself never sets a thing moving
  function pushAll(list, h, n, ease) {
    // (up the pile, then down it)
    while (n--) for (let i = 0, N = list.length; i < N; i++) {
      const c = list[n % 2 ? N - 1 - i : i];
      const m = c.rub * c.N; for (const [d, k, K] of [[c.t, 'T', c.kt], [c.u, 'U', c.ku]]) { const was = c[k]; c[k] = Math.max(-m, Math.min(m, was - along(c, d) * K)); push(c, d, c[k] - was); }
      const was = c.N, want = c.back || (ease ? Math.min(0.25, Math.max(0, c.deep - SLOP) * 0.2 / h) : 0) + Math.min(0, c.deep) / h; c.N = Math.max(0, was + (want - along(c, c.n)) * c.kn); push(c, c.n, c.N - was);
    }
  }
  const down = [0, -1, 0];
  function tick(h) {
    const list = []; for (const b of bodies) if (b.on && (b.awake || b.hold)) { if (b.hold) { b.wake(); b.hold(b, h); } else b.v[1] -= G * h; }
    // the table, the carpet, the rails
    for (const b of bodies) {
      if (!b.on || !b.awake) continue; let k = 0; const pts = [], low = b.p[1] - b.s.R;
      if (low < 0.06) for (const q of b.h) { k++; const under = []; for (let i = 0; i < q.v.length; i += 3) { const x = q.v[i], y = q.v[i + 1], z = q.v[i + 2]; let g = floor; if (y > -0.05 && b.p[1] > -0.02 && inside(x, z)) g = top(x, z); if (y < g + 0.0003) under.push([x, y, z, g - y]); } if (under.length) pts.push(...few(under, down)); }
      for (const p of few(pts, down)) point(list, b, null, down, p, 'g' + b.id, p[1] < -0.1 ? 0.9 : rub);
      for (let i = 0; i < still.length; i++) { const w = still[i], R = b.s.R + 0.001; if (b.p[0] < w.lo[0] - R || b.p[0] > w.hi[0] + R || b.p[1] < w.lo[1] - R || b.p[1] > w.hi[1] + R || b.p[2] < w.lo[2] - R || b.p[2] > w.hi[2] + R) continue;
        for (let j = 0; j < b.h.length; j++) { const key = `w${i},${b.id},${j}`; let m = memos.get(key); if (!m) memos.set(key, m = {}); const c = touch(b.h[j], w, [(w.lo[0] + w.hi[0]) / 2 - b.p[0], (w.lo[1] + w.hi[1]) / 2 - b.p[1], (w.lo[2] + w.hi[2]) / 2 - b.p[2]], m); if (c) for (const p of c.pts) point(list, b, null, c.n, p, key, 0.3); } }
    }
    // each other
    for (let i = 0; i < bodies.length; i++) { const a = bodies[i]; if (!a.on) continue; for (let j = i + 1; j < bodies.length; j++) { const b = bodies[j]; if (!b.on || (!a.awake && !b.awake) || !near(a, b)) continue;
      const ab = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]]; for (let k = 0; k < a.h.length; k++) for (let l = 0; l < b.h.length; l++) { const key = a.id * 40000 + b.id * 16 + k * 4 + l; let m = memos.get(key); if (!m) memos.set(key, m = {});
        const c = touch(a.h[k], b.h[l], ab, m); if (!c) continue; if (!a.awake && lively(b)) a.wake(); if (!b.awake && lively(a)) b.wake(); for (const p of c.pts) point(list, a, b, c.n, p, key); } } }
    list.sort((p, q) => p.at[1] - q.at[1]); for (const c of list) if (c.N) { push(c, c.n, c.N); push(c, c.t, c.T); push(c, c.u, c.U); }       // (most of what it took last time it'll take again)
    pushAll(list, h, PUSHES, true);
    old = new Map(); for (const c of list) { const o = old.get(c.key); if (o) o.push(c); else old.set(c.key, [c]); } const touched = new Set(), pressed = new Set(); for (const c of list) { touched.add(c.a); if (c.b) { touched.add(c.b); if (Math.abs(c.n[1]) > 0.9) pressed.add(c.n[1] > 0 ? c.a : c.b); } }
    for (const b of bodies) {
      if (!b.on || !b.awake) continue; const V = Math.hypot(...b.v), W = Math.hypot(...b.w); if (V > 6) for (let i = 0; i < 3; i++) b.v[i] *= 6 / V; if (W > 90) for (let i = 0; i < 3; i++) b.w[i] *= 90 / W;
      // (air, and felt; and in the middle of a pile the weight above keeps a thing from rattling)
      const calm = pressed.has(b) && V < 0.2 && !b.hold ? 25 : 0, slow = 1 - (calm + (touched.has(b) ? 1.2 + b.spin : 0.1)) * h, keep = 1 - calm * h; for (let i = 0; i < 3; i++) { b.w[i] *= slow; b.v[i] *= keep; b.p[i] += b.v[i] * h; }
      const [x, y, z, w] = b.q, [p, q, r] = b.w, k = h / 2; b.q = [x + k * (p * w + q * z - r * y), y + k * (q * w + r * x - p * z), z + k * (r * w + p * y - q * x), w - k * (p * x + q * y + r * z)]; const l = Math.hypot(...b.q); for (let i = 0; i < 4; i++) b.q[i] /= l;
      place(b);
    }
    pushAll(list, h, 3, false);
    for (const b of bodies) {
      if (!b.on || !b.awake || b.hold) continue; const V = Math.hypot(...b.v), W = Math.hypot(...b.w); // (something that's only been fidgeting for a second and a half has stopped, whatever the sums say)
      if (V < 0.06 && W < 3 && touched.has(b)) b.fidget += h; else if (V > 0.12 || W > 5) b.fidget = 0;
      if (((V < 0.012 && W < 0.5) || b.fidget > 1.5) && touched.has(b)) { b.quiet += h; } else b.quiet = 0;
    }
    const root = (b) => { while (b.in !== b) b = b.in; return b; }; for (const b of bodies) { b.in = b; b.least = b.awake ? (b.hold ? 0 : b.quiet) : 9; } for (const c of list) if (c.b && c.a.awake && c.b.awake) { const p = root(c.a), q = root(c.b); if (p !== q) { q.in = p; p.least = Math.min(p.least, q.least); } }
    for (const b of bodies) if (b.on && b.awake && root(b).least > SLEEP) { b.awake = 0; b.v = [0, 0, 0]; b.w = [0, 0, 0]; }
  }
  const lively = (b) => b.hold || Math.hypot(...b.v) > 0.02 || Math.hypot(...b.w) > 0.8;
  // dt seconds go by (a long wait isn't made up for)
  function step(dt) { left = Math.min(left + dt, STEP * 14); let n = 0; while (left >= STEP) { left -= STEP; tick(STEP); n++; } if (memos.size > 6000) memos = new Map(); return n; }
  const quiet = () => bodies.every((b) => !b.on || (!b.awake && !b.hold));
  // where a line (from o, going d) first meets something: { b, t }. room: how much bigger than it is each thing counts as
  function ray(o, d, may = () => true) {
    let best = null; for (const b of bodies) { if (!b.on || !may(b)) continue; const x = b.p[0] - o[0], y = b.p[1] - o[1], z = b.p[2] - o[2], k = x * d[0] + y * d[1] + z * d[2]; if (x * x + y * y + z * z - k * k > (b.s.R * 1.1) ** 2) continue;
      for (const q of b.h) { let t0 = 0, t1 = 99; for (let i = 0; i < q.faces.length && t0 < t1; i++) { const a = q.faces[i][0] * 3, nx = q.n[i * 3], ny = q.n[i * 3 + 1], nz = q.n[i * 3 + 2], den = nx * d[0] + ny * d[1] + nz * d[2], num = (q.v[a] - o[0]) * nx + (q.v[a + 1] - o[1]) * ny + (q.v[a + 2] - o[2]) * nz;
        if (Math.abs(den) < 1e-9) { if (num < 0) t1 = -1; } else if (den < 0) t0 = Math.max(t0, num / den); else t1 = Math.min(t1, num / den); } if (t0 < t1 && (!best || t0 < best.t)) best = { b, t: t0 }; } }
    return best;
  }
  return { bodies, add, remove, step, tick, quiet, ray, wakeAll: () => bodies.forEach((b) => b.wake()) };
}

// ---------- a hand holding something ----------
// carries b towards `to` ([x, y, z] of its foot, and the turn it should have), firmly but with a little give, so it can bump into things
export function carry(b, get) {
  b.hold = (b, h) => {
    const { to, q, stiff = 28 } = get(), f = b.foot(); let l = 0; const v = [0, 1, 2].map((i) => { const x = (to[i] - f[i]) * stiff; l += x * x; return x; }); l = Math.sqrt(l); const k = l > 3.2 ? 3.2 / l : 1; for (let i = 0; i < 3; i++) b.v[i] += (v[i] * k - b.v[i]) * 0.35;
    if (q) { const [ax, ay, az, aw] = q, [x, y, z, w] = b.q; let dx = aw * -x + ax * w + ay * -z - az * -y, dy = aw * -y - ax * -z + ay * w + az * -x, dz = aw * -z + ax * -y - ay * -x + az * w; const dw = aw * w + ax * x + ay * y + az * z, s = dw < 0 ? -2 : 2; dx *= s; dy *= s; dz *= s; const g = 16; b.w[0] += (dx * g - b.w[0]) * 0.3; b.w[1] += (dy * g - b.w[1]) * 0.3; b.w[2] += (dz * g - b.w[2]) * 0.3; }
  };
  b.wake();
}
export const drop = (b) => { b.hold = null; b.wake(); };
export const yawTurn = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
