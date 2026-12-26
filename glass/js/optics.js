/* Glass — the light.
 *
 * A beam is many rays, each carrying one wavelength. Every ray is traced through the
 * pieces on the table: glass bends it by Snell's law (and bends blue more than red, which
 * is where rainbows come from), reflects some of it at every surface by Fresnel's
 * equations, and reflects all of it when it meets the inside of a surface too steeply
 * (total internal reflection). Mirrors reflect, half-silvered mirrors split, walls stop.
 */
(function () {
  'use strict';

  /* ---------- wavelengths ---------- */
  const L = 12;
  const WL = Array.from({ length: L }, (_, i) => 410 + i * (280 / (L - 1)));
  // dense flint glass (Cauchy's formula, λ in micrometres): about 1.83 for violet, 1.76 for red
  const nGlass = (wl) => 1.72 + 0.0185 / Math.pow(wl / 1000, 2);
  const N = WL.map(nGlass), STEP = 280 / (L - 1);
  function wl2rgb(w) {
    let r, g, b;
    if (w < 440) { r = -(w - 440) / 60; g = 0; b = 1; }
    else if (w < 490) { r = 0; g = (w - 440) / 50; b = 1; }
    else if (w < 510) { r = 0; g = 1; b = -(w - 510) / 20; }
    else if (w < 580) { r = (w - 510) / 70; g = 1; b = 0; }
    else if (w < 645) { r = 1; g = -(w - 645) / 65; b = 0; }
    else { r = 1; g = 0; b = 0; }
    const f = w < 420 ? 0.3 + 0.7 * (w - 380) / 40 : w > 680 ? 0.3 + 0.7 * (750 - w) / 70 : 1;
    return [r * f, g * f, b * f];
  }
  // scale the colours so that all twelve together add up to white
  const RAW = WL.map(wl2rgb);
  const SUM = [0, 1, 2].map((c) => RAW.reduce((s, x) => s + x[c], 0));
  const COL = RAW.map((x) => x.map((v, c) => v / SUM[c]));
  const HUE = RAW.map((x) => { const m = Math.max(...x); return x.map((v) => v / m); });
  const BANDS = {
    blue: WL.map((w) => w <= 490),
    green: WL.map((w) => w >= 500 && w <= 575),
    red: WL.map((w) => w >= 600),
  };

  /* ---------- pieces ---------- */
  function arcLens(h, s, edge, concave) {
    // a lens from two circular faces: half-height h, sagitta s, thickness at the edge/centre
    const R = (h * h + s * s) / (2 * s), pts = [], K = 22;
    const face = (y) => concave ? edge / 2 + s - (Math.sqrt(R * R - y * y) - (R - s)) : edge / 2 + Math.sqrt(R * R - y * y) - (R - s);
    for (let k = 0; k <= K; k++) { const y = -h + (2 * h * k) / K; pts.push([face(y), y]); }
    for (let k = K; k >= 0; k--) { const y = -h + (2 * h * k) / K; pts.push([-face(y), y]); }
    return pts;
  }
  const tri = (side) => { const r = side / Math.sqrt(3); return [0, 1, 2].map((k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 3; return [Math.cos(a) * r, Math.sin(a) * r]; }); };
  const KINDS = {
    mirror: { name: 'mirror', optic: 'mirror', seg: 92 },
    splitter: { name: 'half mirror', optic: 'split', seg: 92 },
    block: { name: 'glass block', optic: 'glass', poly: [[-70, -30], [70, -30], [70, 30], [-70, 30]] },
    prism: { name: 'prism', optic: 'glass', poly: tri(112) },
    corner: { name: 'right prism', optic: 'glass', poly: [[-40, -40], [60, -40], [-40, 60]].map(([x, y]) => [x - 0 + 7, y + 7 - 0]) },
    lens: { name: 'lens', optic: 'glass', poly: arcLens(60, 5.5, 4, false) },
    spread: { name: 'hollow lens', optic: 'glass', poly: arcLens(60, 6, 5, true) },
  };
  // centre the right prism on its centroid so it turns about its middle
  (function () { const p = KINDS.corner.poly, cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3; KINDS.corner.poly = p.map(([x, y]) => [x - cx, y - cy]); })();

  // the piece in table coordinates: its edges, each with an outward normal
  function worldEdges(pc) {
    const K = KINDS[pc.kind], c = Math.cos(pc.a), s = Math.sin(pc.a);
    const tf = ([x, y]) => [pc.x + x * c - y * s, pc.y + x * s + y * c];
    if (K.seg) {
      const h = K.seg / 2, a = tf([-h, 0]), b = tf([h, 0]);
      return { pts: [a, b], edges: [{ a, b, nx: -s, ny: c, pc, optic: K.optic }] };
    }
    const pts = K.poly.map(tf);
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area > 0 ? 1 : -1, edges = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      edges.push({ a, b, nx: (sg * dy) / l, ny: (-sg * dx) / l, pc, optic: K.optic });
    }
    return { pts, edges };
  }
  const rectEdges = (r) => {
    const pts = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]], edges = [];
    for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; edges.push({ a, b, nx: 0, ny: 0, optic: 'wall' }); }
    return edges;
  };

  /* ---------- tracing ---------- */
  const EPS = 1e-4;
  function hitSeg(ox, oy, dx, dy, e) {
    const ex = e.b[0] - e.a[0], ey = e.b[1] - e.a[1];
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) return -1;
    const qx = e.a[0] - ox, qy = e.a[1] - oy;
    const t = (qx * ey - qy * ex) / den, u = (qx * dy - qy * dx) / den;
    return t > EPS && u >= 0 && u <= 1 ? t : -1;
  }
  function hitCircle(ox, oy, dx, dy, c) {
    const fx = ox - c.x, fy = oy - c.y, b = fx * dx + fy * dy, cc = fx * fx + fy * fy - c.r * c.r, disc = b * b - cc;
    if (disc < 0) return -1;
    const t = -b - Math.sqrt(disc);
    return t > EPS ? t : -1;
  }

  // trace a whole scene; returns the light's path (segments) and what each target received
  function trace(scene, opts) {
    opts = opts || {};
    const M = opts.rays || 11;
    const edges = [];
    for (const pc of scene.pieces) for (const e of worldEdges(pc).edges) edges.push(e);
    for (const w of scene.walls || []) for (const e of rectEdges(w)) edges.push(e);
    const targets = scene.targets || [];
    const got = targets.map(() => new Float32Array(L));
    const segs = [], vis = [];
    const W = scene.w || 1280, H = scene.h || 720;
    const stack = [];
    for (const src of scene.sources) {
      const dx = Math.cos(src.a), dy = Math.sin(src.a), px = -dy, py = dx;
      // how bright it looks: the same lamp spread over a wider beam is dimmer across it
      const kw = Math.min(1, 10 / Math.max(1, src.w));
      const prof = [];
      for (let m = 0; m < M; m++) { const u = M === 1 ? 0 : m / (M - 1) - 0.5; prof.push(0.3 + 0.7 * Math.pow(Math.cos(Math.PI * u), 2)); }
      const tot = prof.reduce((a, b) => a + b, 0);
      for (let m = 0; m < M; m++) {
        const off = M === 1 ? 0 : (m / (M - 1) - 0.5) * src.w;
        // each ray gets its own wavelength within its colour's band, so the spectrum is continuous
        const j = M === 1 ? 0.5 : ((m * 7) % M + 0.5) / M;
        for (let l = 0; l < L; l++) {
          const wl = WL[l] + (j - 0.5) * STEP;
          stack.push([src.x + dx * 18 + px * off, src.y + dy * 18 + py * off, dx, dy, l, prof[m] / tot, 0, nGlass(wl), kw]);
        }
      }
    }
    let guard = 0;
    while (stack.length && guard++ < 40000) {
      const [ox, oy, dx, dy, l, I, depth, ng, kw] = stack.pop();
      let best = Infinity, he = null, ht = null;
      for (const e of edges) { const t = hitSeg(ox, oy, dx, dy, e); if (t > 0 && t < best) { best = t; he = e; } }
      for (let k = 0; k < targets.length; k++) { const t = hitCircle(ox, oy, dx, dy, targets[k]); if (t > 0 && t < best) { best = t; he = null; ht = k; } }
      // the edge of the table
      let tb = Infinity;
      if (dx > 0) tb = Math.min(tb, (W - ox) / dx); if (dx < 0) tb = Math.min(tb, -ox / dx);
      if (dy > 0) tb = Math.min(tb, (H - oy) / dy); if (dy < 0) tb = Math.min(tb, -oy / dy);
      if (tb < best) { best = tb; he = null; ht = null; }
      const hx = ox + dx * best, hy = oy + dy * best;
      segs.push(ox, oy, hx, hy, l, I); vis.push(I * kw);
      if (ht !== null) { got[ht][l] += I; continue; }
      if (!he || he.optic === 'wall' || depth > 16) continue;
      let nx = he.nx, ny = he.ny, dot = dx * nx + dy * ny;
      if (he.optic === 'mirror' || he.optic === 'split') {
        const rx = dx - 2 * dot * nx, ry = dy - 2 * dot * ny;
        if (he.optic === 'mirror') stack.push([hx, hy, rx, ry, l, I * 0.96, depth + 1, ng, kw]);
        else { stack.push([hx, hy, rx, ry, l, I * 0.5, depth + 1, ng, kw]); stack.push([hx, hy, dx, dy, l, I * 0.5, depth + 1, ng, kw]); }
        continue;
      }
      // glass: are we going in or coming out?
      const entering = dot < 0;
      const n1 = entering ? 1 : ng, n2 = entering ? ng : 1;
      if (!entering) { nx = -nx; ny = -ny; dot = -dot; }
      // now the normal points back against the ray
      const cosi = -dot, eta = n1 / n2, k = 1 - eta * eta * (1 - cosi * cosi);
      const rx = dx + 2 * cosi * nx, ry = dy + 2 * cosi * ny;
      if (k < 0) { stack.push([hx, hy, rx, ry, l, I, depth + 1, ng, kw]); continue; } // total internal reflection
      const cost = Math.sqrt(k);
      const tx = eta * dx + (eta * cosi - cost) * nx, ty = eta * dy + (eta * cosi - cost) * ny;
      // Fresnel (Schlick): a little light always reflects
      const R0 = Math.pow((n1 - n2) / (n1 + n2), 2), c = n1 <= n2 ? cosi : cost;
      const R = R0 + (1 - R0) * Math.pow(1 - c, 5);
      if (I * R > 0.006) stack.push([hx, hy, rx, ry, l, I * R, depth + 1, ng, kw]);
      stack.push([hx, hy, tx, ty, l, I * (1 - R), depth + 1, ng, kw]);
    }
    return { segs, got, vis };
  }

  // how lit is a target? 0..1, and whether it's satisfied
  function judge(t, got) {
    const avg = (mask, want) => { let s = 0, n = 0; for (let l = 0; l < L; l++) if (mask[l] === want) { s += got[l]; n++; } return n ? s / n : 0; };
    const all = got.reduce((a, b) => a + b, 0) / L;
    if (t.want === 'dark') { const ok = all < (t.need || 0.02); return { f: ok ? 1 : 0, ok }; }
    if (t.want === 'any') return { f: Math.min(1, all / t.need), ok: all >= t.need };
    if (t.want === 'white') {
      const f = Math.min(avg(BANDS.red, true), avg(BANDS.green, true), avg(BANDS.blue, true));
      return { f: Math.min(1, f / t.need), ok: f >= t.need };
    }
    const inB = avg(BANDS[t.want], true), outB = avg(BANDS[t.want], false);
    const pure = outB <= inB * 0.35;
    return { f: Math.min(1, inB / t.need) * (pure ? 1 : 0.5), ok: inB >= t.need && pure, impure: !pure && inB > 0.02 };
  }
  // the colour a target is actually receiving
  function mix(got) {
    const c = [0, 0, 0];
    for (let l = 0; l < L; l++) for (let k = 0; k < 3; k++) c[k] += got[l] * COL[l][k];
    return c;
  }

  /* ---------- room on the table ---------- */
  function insidePoly(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
  function shapeOf(pc) {
    const K = KINDS[pc.kind], we = worldEdges(pc);
    if (K.seg) { const [a, b] = we.pts, nx = we.edges[0].nx * 2.5, ny = we.edges[0].ny * 2.5; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; }
    return we.pts;
  }
  const circ = (x, y, r) => Array.from({ length: 12 }, (_, k) => [x + Math.cos(k * Math.PI / 6) * r, y + Math.sin(k * Math.PI / 6) * r]);
  function segX(a, b, c, d) {
    const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  }
  function overlap(A, B) {
    for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) if (segX(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length])) return true;
    return insidePoly(B, A[0][0], A[0][1]) || insidePoly(A, B[0][0], B[0][1]);
  }
  function lampShape(s) {
    const c = Math.cos(s.a), si = Math.sin(s.a), bw = Math.max(26, s.w + 12) / 2;
    return [[-36, -bw], [20, -bw], [20, bw], [-36, bw]].map(([x, y]) => [s.x + x * c - y * si, s.y + x * si + y * c]);
  }
  // can this piece sit here? (not off the table, not on anything else)
  function blocked(sc, pc) {
    const A = shapeOf(pc), W = sc.w || 1280, H = sc.h || 720;
    for (const [x, y] of A) if (x < 4 || y < 4 || x > W - 4 || y > H - 4) return true;
    for (const q of sc.pieces) if (q !== pc && overlap(A, shapeOf(q))) return true;
    for (const w of sc.walls || []) if (overlap(A, [[w.x, w.y], [w.x + w.w, w.y], [w.x + w.w, w.y + w.h], [w.x, w.y + w.h]])) return true;
    for (const t of sc.targets || []) if (overlap(A, circ(t.x, t.y, t.r + 5))) return true;
    for (const s of sc.sources) if (overlap(A, lampShape(s))) return true;
    return false;
  }

  window.Optics = { L, WL, N, COL, HUE, BANDS, KINDS, worldEdges, trace, judge, mix, shapeOf, overlap, lampShape, blocked, insidePoly };
})();
