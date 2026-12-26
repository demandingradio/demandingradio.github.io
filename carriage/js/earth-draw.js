// Carriage: draws the real Earth in the manner of an old hand-coloured globe or map, at any size, from the whole
// world down to a bay. The nearer you are the more there is: countries, then ranges and rivers and states, then towns.
// view: { kind: 'globe' (a ball seen from outside) | 'map' (Mercator's flat one) | 'skin' (the paper a globe is covered
// with), lon, lat: the middle, in radians (for the map, lat is Mercator's height), R: how many pixels the Earth's radius is }
export const FINE = [0, 3, 8, 20, 50, 130, 320];       // seven levels of detail: how far a line may stray from the truth, in the data's steps (about 280 m)

const TAU = Math.PI * 2, RAD = Math.PI / 180, SERIF = 'Georgia, "Times New Roman", serif';
const LANDS = ['#dcc08c', '#cfcf98', '#b9c9a0', '#dcae98', '#cdb6c8', '#e6d3a0', '#c7b48c', '#d2a878', '#e2bfa2'],
  SEA = '#b4c4ba', INK = '#33241a', BLUE = '#41616a', RED = '#96301f';
export const mercator = (la) => Math.asinh(Math.tan(Math.max(-1.4835, Math.min(1.4835, la)))), unmercator = (y) => Math.atan(Math.sinh(y));

// how far every outline reaches: eight numbers for each, one after another, in the order openEarth asks for them: the middle
// (x, y, z) and how far out from it (radians), then its box on the flat map. The worker works these out (earth-load.js)
const outlined = (H) => [H.countries, H.states, H.lakes, H.seas, H.lands];
export function reaches({ H, L, box }) {
  const out = [], reach = (ids) => {
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9, x = 0, y = 0, z = 0, far = 1; const q = L[4];
    for (const i of ids) {
      const a = i < 0 ? ~i : i; x0 = Math.min(x0, box[a * 4]); y0 = Math.min(y0, box[a * 4 + 1]);
      x1 = Math.max(x1, box[a * 4 + 2]); y1 = Math.max(y1, box[a * 4 + 3]);
      for (let k = q.off[a]; k < q.off[a + 1]; k++) { x += q.xyz[k * 3]; y += q.xyz[k * 3 + 1]; z += q.xyz[k * 3 + 2]; }
    }
    const d = Math.hypot(x, y, z) || 1; x /= d; y /= d; z /= d;
    for (const i of ids) {
      const a = i < 0 ? ~i : i;
      for (let k = q.off[a]; k < q.off[a + 1]; k++) far = Math.min(far, x * q.xyz[k * 3] + y * q.xyz[k * 3 + 1] + z * q.xyz[k * 3 + 2]);
    }
    out.push(x, y, z, Math.acos(Math.max(-1, Math.min(1, far))) + 0.003, x0, y0, x1, y1);
  };
  for (const set of outlined(H)) for (const f of set) f.r.forEach(reach);
  return new Float64Array(out);
}
// what the worker sends, made ready: outlines know how far they reach
export function openEarth(data) {
  const { H, L, cap, box } = data, E = { H, L, cap, box }, far = data.far || reaches(data); let i = 0;
  const ring = (ids) => {
    const k = i; i += 8; return { ids, cap: [far[k], far[k + 1], far[k + 2], far[k + 3]], box: [far[k + 4], far[k + 5], far[k + 6], far[k + 7]] };
  };
  for (const set of outlined(H)) for (const f of set) f.rings = f.r.map(ring);
  const called = new Set(H.countries.flatMap((c) => [c.n, c.s])); for (const s of H.lands) s.same = called.has(s.n);      // (Greenland is written once)
  E.coast = []; E.border = []; [...H.kind].forEach((k, n) => { if (k === '0') E.coast.push(n); else if (k === '1') E.border.push(n); });
  return E;
}

// where things fall on the page
export function lens(v, w, h, big = 1) {
  const { kind, lon, lat, R } = v, cx = w / 2, cy = h / 2, sl = Math.sin(lon), cl = Math.cos(lon), sp = Math.sin(lat),
    cp = Math.cos(lat), globe = kind === 'globe';
  const half = Math.hypot(w, h) / 2, span = globe ? Math.asin(Math.min(1, half / R)) : 9, mid = [cp * cl, cp * sl, sp];
  const o = { v, w, h, cx, cy, globe, span, R, sl, cl, sp, cp, z: Math.log2(TAU * R / 256 / big), f: kind === 'skin' ? 2 : 1,
    x0: lon - w / 2 / R, x1: lon + w / 2 / R, y0: lat - h / 2 / R, y1: lat + h / 2 / R };
  // the turns of the world that are on the page (a flat map goes round and round)
  o.turns = [0]; if (!globe) { o.turns = []; for (let k = Math.ceil((o.x0 - Math.PI) / TAU); k * TAU - Math.PI < o.x1; k++) o.turns.push(k * TAU); }
  // a place (radians) on the page; seen: 1 facing you, 0 at the edge, below 0 round the back
  o.at = (lo, la, turn = 0) => {
    if (!globe) return [cx + (lo + turn - lon) * R, cy - ((o.f === 2 ? la : mercator(la)) - lat) * R, 1];
    const c = Math.cos(la), a = c * Math.cos(lo - lon), z = Math.sin(la); return [cx + R * c * Math.sin(lo - lon), cy - R * (cp * z - sp * a), cp * a + sp * z];
  };
  // and back again: what's under a point of the page ([lon, lat] in radians), or null off the edge of the world
  o.under = (x, y) => {
    let X = (x - cx) / R, Y = (cy - y) / R;
    if (!globe) {
      const la = o.f === 2 ? lat + Y : unmercator(lat + Y); return Math.abs(la) > 1.4835 ? null : [((lon + X + Math.PI) % TAU + TAU) % TAU - Math.PI, la];
    }
    const d = 1 - X * X - Y * Y; if (d < 0) return null; const D = Math.sqrt(d), a = cp * D - sp * Y;
    const lo = lon + Math.atan2(X, a); return [((lo + Math.PI) % TAU + TAU) % TAU - Math.PI, Math.asin(Math.max(-1, Math.min(1, sp * D + cp * Y)))];
  };
  o.sees = (cap, box, i, turn, more = 0) => {
    if (globe) {
      const k = i * 4, d = cap[k] * mid[0] + cap[k + 1] * mid[1] + cap[k + 2] * mid[2];
      return Math.acos(d > 1 ? 1 : d < -1 ? -1 : d) < cap[k + 3] + span + more;
    }
    if (o.f === 2) return true;
    const k = i * 4; return box[k] + turn < o.x1 + more && box[k + 2] + turn > o.x0 - more && box[k + 1] < o.y1 + more * 6 && box[k + 3] > o.y0 - more * 6;
  };
  return o;
}

export function paint(g, E, v, w, h, o = {}) {
  const big = o.big || 1, P = lens(v, w, h, big), { H, L, cap, box } = E, { globe, R, cx, cy, sl, cl, sp, cp, z, f } = P;
  const px = R * RAD / H.q; let lv = 0; while (lv < FINE.length - 1 && FINE[lv + 1] * px < (o.quick ? 1.8 : 0.55)) lv++;
  const EDGE = 0.016, far = FINE.length - 1;

  // a line, into the page's current path. fill: as part of an outline (it goes on round the edge of the world); otherwise only what faces you
  function trace(a, turn, fill, back, on, to = g) {
    const q = L[P.sees(cap, box, a, turn, EDGE) ? lv : far], s = q.off[a], e = q.off[a + 1], n = e - s;
    let pen = on;
    if (globe) {
      const p = q.xyz;
      for (let j = 0; j < n; j++) {
        const k = (back ? e - 1 - j : s + j) * 3, x = p[k], y = p[k + 1], zz = p[k + 2], A = cl * x + sl * y, d = cp * A + sp * zz;
        let X = cl * y - sl * x, Y = cp * zz - sp * A;
        if (d < 0) { if (!fill) { pen = false; continue; } const m = 1 / (Math.hypot(X, Y) || 1); X *= m; Y *= m; }
        if (!pen || (!fill && j && seam(q.flat, k, (back ? k + 3 : k - 3)))) to.moveTo(cx + X * R, cy - Y * R); else to.lineTo(cx + X * R, cy - Y * R);
        pen = true;
      }
    } else {
      const p = q.flat, dx = cx + (turn - v.lon) * R, dy = cy + v.lat * R;
      for (let j = 0; j < n; j++) {
        const k = (back ? e - 1 - j : s + j) * 3, X = dx + p[k] * R, Y = dy - p[k + f] * R;
        if (!pen || (!fill && j && seam(p, k, back ? k + 3 : k - 3))) to.moveTo(X, Y); else to.lineTo(X, Y);
        pen = true;
      }
    }
  }
  // the cuts the data makes down the date line and along the pole aren't coasts
  const seam = (p, a, b) => (Math.abs(p[a]) > 3.1414 && Math.abs(p[b]) > 3.1414) || (p[a + 2] < -1.5705 && p[b + 2] < -1.5705);
  function outline(ring, turn, least = 0.5) {
    if (ring.cap[3] * R < least || !P.sees(ring.cap, ring.box, 0, turn)) return;
    ring.ids.forEach((i, n) => trace(i < 0 ? ~i : i, turn, true, i < 0, n > 0)); g.closePath();
  }
  const path = (list, least) => {
    const to = new Path2D();
    for (const t of P.turns) for (const a of list) if (cap[a * 4 + 3] * R > least && P.sees(cap, box, a, t)) trace(a, t, false, false, false, to);
    return to;
  };
  const ink = (p, style, width) => { g.strokeStyle = style; g.lineWidth = width; g.stroke(p); }, tiny = o.quick ? 2.2 * big : 0.8;

  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if (globe) { g.beginPath(); g.arc(cx, cy, Math.min(R, 3e5), 0, TAU); if (R < Math.hypot(w, h) / 2 + 2) g.clip(); }
  g.fillStyle = SEA; g.fillRect(0, 0, w, h);
  // lines of latitude and longitude
  const G = z < 3.6 ? 15 : z < 6 ? 5 : z < 8.2 ? 1 : 0.25;
  {
    const v0 = P.under(cx, cy) || [0, 0], reach = globe ? Math.min(90, P.span / RAD * 1.1 + G) : 999, la0 = v0[1] / RAD,
      lo0 = v0[0] / RAD,
      wide = globe ? Math.min(180, reach / Math.max(0.02, Math.cos(Math.min(1.55, Math.abs(v0[1]) + reach * RAD)))) : Math.min(400, w / 2 / R / RAD + G);
    const down = globe ? reach : f === 2 ? 90 : 85, ys = [Math.max(-85, la0 - down), Math.min(85, la0 + down)],
      bend = Math.max(0.05, Math.min(3, 45 / R / RAD));
    const vlat = (y) => globe || (P.at(0, y * RAD)[1] > -2 && P.at(0, y * RAD)[1] < h + 2);
    const line = (pts) => {
      let on = false;
      for (const [lo, la] of pts) {
        const [x, y, s] = P.at(lo * RAD, la * RAD); if (s < 0) { on = false; continue; } if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true;
      }
    };
    g.beginPath();
    for (let k = Math.ceil((lo0 - wide) / G); k * G <= lo0 + wide; k++) {
      const p = [];
      if (globe) for (let y = ys[0]; y < ys[1] + bend; y += bend) p.push([k * G, Math.min(ys[1], y)]);
      else p.push([k * G, f === 2 ? -90 : -85], [k * G, f === 2 ? 90 : 85]);
      line(p);
    }
    for (let k = Math.ceil(ys[0] / G); k * G <= ys[1]; k++) {
      if (!vlat(k * G)) continue;
      const p = [];
      if (globe) for (let x = lo0 - wide; x < lo0 + wide + bend; x += bend) p.push([x, k * G]); else p.push([lo0 - wide, k * G], [lo0 + wide, k * G]);
      line(p);
    }
    g.strokeStyle = 'rgba(70,84,74,0.24)'; g.lineWidth = 0.8 * big; g.stroke();
    P.grid = G; P.lines = line; P.ends = [lo0 - wide, lo0 + wide]; }
  // the shallows: a wash of colour round every coast
  const coast = path(E.coast, tiny); if (!o.quick) ink(coast, 'rgba(92,122,118,0.16)', 11 * big); ink(coast, 'rgba(92,122,118,0.2)', 5 * big);
  // the lands
  for (const c of H.countries) {
    g.beginPath();
    for (const t of P.turns) for (const r of c.rings) outline(r, t, o.quick ? 1.4 * big : 0.5);
    g.fillStyle = c.n === 'Antarctica' ? '#ece6d2' : LANDS[(c.c - 1 + 9) % 9]; g.fill('evenodd');
  }
  // water on them
  const rz = z + 0.6;
  for (const [a, b, wd] of o.quick ? [[0, 5, 1.2]] : [[0, 3, 1.5], [3, 6, 1.1], [6, 99, 0.8]]) {
    const l = [];
    for (const r of H.rivers) if (r.w >= a && r.w < b && r.z <= rz) l.push(...r.r);
    ink(path(l, 2 * big), 'rgba(82,116,124,0.75)', wd * big * Math.min(2.4, Math.max(0.55, 0.5 + (z - 3) * 0.22)));
  }
  g.beginPath();
  for (const t of P.turns) for (const l of H.lakes) if (l.z <= rz + 0.6) for (const r of l.rings) outline(r, t, o.quick ? 2.5 * big : 0.9);
  g.fillStyle = SEA; g.fill('evenodd'); g.strokeStyle = 'rgba(62,92,98,0.8)'; g.lineWidth = 0.7 * big; g.stroke();
  // whose they are
  if (z > 3.4 && !o.quick) { g.setLineDash([5 * big, 4 * big]); ink(path(H.inner, 1.5), 'rgba(110,70,50,0.55)', 0.8 * big); g.setLineDash([]); }
  const border = path(E.border, 0.8); ink(border, 'rgba(150,48,31,0.2)', 3.6 * big); ink(border, 'rgba(110,40,28,0.85)', 0.9 * big);
  ink(coast, 'rgba(48,40,32,0.92)', (z > 5 ? 1.2 : 0.9) * big);
  {
    const [a, b] = P.ends,
      ring = (la, dash) => {
        const p = [];
        for (let x = a; x <= b + 2; x += globe ? 2 : b - a) p.push([x, la]);
        g.beginPath(); P.lines(p); g.setLineDash(dash.map((d) => d * big)); g.strokeStyle = 'rgba(150,48,31,0.5)';
        g.lineWidth = 1.1 * big; g.stroke(); g.setLineDash([]);
      };
    ring(0, []); for (const la of [23.436, -23.436, 66.564, -66.564]) ring(la, [7, 5]); }
  if (o.names !== false) names(g, E, P, o, big);
  g.restore(); return P;
}

// ---------- the names: the most important first, and none on top of another ----------
function names(g, E, P, o, big) {
  const { H } = E, { globe, w, h, R, z } = P, taken = [], skin = P.f === 2, edge = globe && R < Math.hypot(w, h) / 2 ? 0.3 : 0.02;
  const free = (b) => { for (const t of taken) if (b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]) return false; return true; };
  // t: words; s: { size, font, ink, halo, slant, gap (letter spacing), dx, dy, side: 1 to the right of a dot, -1 to the left, 0 in the middle }
  function put(t, lo, la, turn, s, all = [0]) {
    const [x, y, see] = P.at(lo, la, turn); if (see < edge || x < -60 || y < -20 || x > w + 60 || y > h + 20) return false;
    const size = s.size * big, wide = skin ? Math.min(4, 1 / Math.max(0.2, Math.cos(la))) : 1;
    g.font = `${s.font || ''} ${size}px ${SERIF}`;
    if ('letterSpacing' in g) g.letterSpacing = (s.gap || 0) * size + 'px';
    const words = s.wrap && t.length > 12 ? fold(t) : [t], tw = Math.max(...words.map((q) => g.measureText(q).width)) * wide, th = size * 1.12 * words.length;
    for (const side of all) {
      const ox = side === 0 ? 0 : side * (tw / 2 + 5 * big), oy = side === 0 ? (s.dy || 0) * big : 0,
        c = Math.abs(Math.cos(s.slant || 0)), n = Math.abs(Math.sin(s.slant || 0)), bw = (tw * c + th * n) / 2 + 2 * big,
        bh = (tw * n + th * c) / 2 + big, b = [x + ox - bw, y + oy - bh, x + ox + bw, y + oy + bh];
      if (!s.force && !free(b)) continue; taken.push(b);
      g.save(); g.translate(x + ox, y + oy); if (s.slant) g.rotate(-s.slant); g.scale(wide, 1); g.textAlign = 'center'; g.textBaseline = 'middle';
      words.forEach((q, i) => {
        const yy = (i - (words.length - 1) / 2) * size * 1.12;
        if (s.halo !== false) { g.strokeStyle = s.halo || 'rgba(238,226,194,0.62)'; g.lineWidth = 2.6 * big; g.strokeText(q, 0, yy); }
        g.fillStyle = s.ink || INK; g.fillText(q, 0, yy);
      });
      g.restore(); return true;
    }
    return false;
  }
  const fold = (t) => {
    const a = t.split(' ');
    if (a.length < 2) return [t];
    let best = 1, bd = 1e9;
    for (let i = 1; i < a.length; i++) { const d = Math.abs(a.slice(0, i).join(' ').length - a.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
    return [a.slice(0, best).join(' '), a.slice(best).join(' ')];
  };
  const each = (fn) => { for (const t of P.turns) fn(t); }, D = RAD, zl = z + (o.more || 0);
  // the maker's plate, in the empty Pacific
  if (z < 5) each((t) => {
    const [x] = P.at(-128 * D, -40 * D, t);
    if (x < 90 * big || x > w - 90 * big) return;
    put(o.title || 'THE EARTH', -128 * D, -40 * D, t, { size: Math.min(19, 9 + z * 2.2), gap: 0.2, ink: '#5a4028', halo: false });
    put(o.under || 'as it is known', -128 * D, -47 * D, t, { size: Math.min(12, 6 + z * 1.4), font: 'italic', ink: '#5a4028', halo: false });
  });
  const big3 = H.seas.filter((s) => s.z <= Math.min(2.5, zl)),
    sea = (s) => each((t) => put(s.n, s.x * D, s.y * D, t,
      { size: Math.min(24, 10 + Math.max(0, zl - s.z) * 2 + (s.z < 2 ? 2 : 0)), font: 'italic', gap: s.z < 3 ? 0.22 : 0.06,
        ink: BLUE, halo: false, wrap: true, slant: Math.abs(s.h) < 1.2 && !globe && s.z > 4 ? s.h : 0 }));
  for (const c of H.countries) if (c.z <= zl + 0.4 && zl < c.z + 6.5) each((t) => put(zl < 5.5 ? c.s : c.n, c.x * D, c.y * D, t,
    { size: Math.min(27, 10.5 + Math.max(0, zl - c.z) * 2.4 + (c.a > 5e6 ? 2.5 : 0)), gap: c.a > 2e6 ? 0.18 : 0.05, wrap: true, font: 'small-caps' }));
  big3.forEach(sea);
  // where the people aboard are from (the ones you've met), in somebody's red pencil
  const marks = new Map();
  for (const q of o.people || []) each((t) => {
    const [x, y, see] = P.at(q.lon * D, q.lat * D, t); if (see < 0.02 || x < 0 || y < 0 || x > w || y > h) return;
    const r = 3.6 * big; g.strokeStyle = RED; g.lineWidth = 1.8 * big; g.beginPath(); g.moveTo(x - r, y - r);
    g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke();
    marks.set(q, [x, y]); taken.push([x - 2 * big, y - r, x + 2 * big, y + r]);
    if (z > 2.6) put(q.names, q.lon * D, q.lat * D, t, { size: Math.min(17, 11 + z * 0.5), font: 'italic', ink: RED, halo: 'rgba(240,228,198,0.8)' }, [1, -1]);
  });
  P.marks = marks;
  // towns
  let n = 0; const zp = zl - (skin ? 0.6 : 0.15), limit = o.quick ? 60 : 260;
  for (const p of H.places) {
    if (p[5] > zp || n > limit) break;
    each((t) => {
      const [x, y, see] = P.at(p[1] * D, p[2] * D, t);
      if (see < edge || x < 0 || y < 0 || x > w || y > h) return;
      const s = 9.5 + Math.min(6.5, Math.log10(Math.max(1e4, p[3])) - 4 + Math.max(0, zp - p[5]) * 1.1);
      if (!put(p[0], p[1] * D, p[2] * D, t, { size: s, ink: '#2a1c14', halo: 'rgba(240,230,200,0.75)' }, [1, -1])) return; n++;
      const r = (p[4] === 2 ? 2.9 : 1.9) * big; g.beginPath(); g.arc(x, y, r, 0, TAU);
      g.fillStyle = p[4] === 2 ? '#f6ecd0' : '#2a1c14'; g.fill();
      if (p[4] === 2) {
        g.strokeStyle = '#2a1c14'; g.lineWidth = 1.1 * big; g.stroke(); g.beginPath(); g.arc(x, y, 1.1 * big, 0, TAU); g.fillStyle = '#2a1c14'; g.fill();
      }
    });
  }
  if (!o.quick) {
    for (const s of H.seas) if (s.z > 2.5 && s.z <= zl) sea(s);
    for (const s of H.states) if (s.z <= zl && zl < s.z + 4.5) each((t) => put(s.n, s.x * D, s.y * D, t,
      { size: Math.min(18, 9.5 + (zl - s.z) * 2), gap: 0.12, ink: 'rgba(110,60,44,0.85)', halo: false, wrap: true }));
    for (const s of H.lands) if (!s.same && s.z <= zl && zl < s.z + 6) each((t) => put(s.n, s.x * D, s.y * D, t,
      { size: Math.min(17, 9.5 + (zl - s.z) * 1.6), font: 'italic', gap: s.k === 'Island' ? 0 : 0.1, ink: '#7a5830',
        halo: 'rgba(238,226,194,0.4)', slant: globe || Math.abs(s.h) > 1.25 ? 0 : s.h, wrap: s.k !== 'Range/mtn' }));
    for (const s of H.lakes) if (s.n && s.l <= zl) {
      const b = s.rings[0].box;
      each((t) => put(s.n, (b[0] + b[2]) / 2, Math.asin(s.rings[0].cap[2]), t,
        { size: 10 + Math.min(4, zl - s.l), font: 'italic', ink: BLUE, wrap: true }, [0]));
    }
    for (const p of H.peaks) {
      if (p[4] > zl) break;
      each((t) => {
        const [x, y, see] = P.at(p[1] * D, p[2] * D, t);
        if (see < edge || x < 0 || y < 0 || x > w || y > h) return;
        if (!put(`${p[0]}  ${p[3].toLocaleString('en')} m`, p[1] * D, p[2] * D, t, { size: 10.5, font: 'italic', ink: '#5c4630' }, [1, -1])) return;
        g.beginPath(); g.moveTo(x - 4 * big, y + 3 * big); g.lineTo(x, y - 4 * big); g.lineTo(x + 4 * big, y + 3 * big);
        g.closePath(); g.fillStyle = '#6b5236'; g.fill();
      });
    }
    if (zl > 4.6) for (const r of H.rivers) if (r.n && r.l <= zl - 0.4) {
      let best = -1, bl = 0;
      for (const a of r.r) if (E.cap[a * 4 + 3] > bl) { bl = E.cap[a * 4 + 3]; best = a; }
      const q = E.L[2], m = (q.off[best] + q.off[best + 1]) >> 1, k = m * 3, j = Math.max(q.off[best], m - 1) * 3,
        a = Math.atan2(q.flat[k + 1] - q.flat[j + 1], q.flat[k] - q.flat[j]);
      each((t) => put(r.n, q.flat[k], q.flat[k + 2], t,
        { size: 10.5, font: 'italic', ink: '#476c76', slant: globe ? 0 : Math.atan(Math.tan(a)), dy: globe ? -7 : 0 }));
    }
    // the middle of nowhere
    if (z > 6) {
      const [x, y, see] = P.at(0, 0);
      if (see > 0 && x > -80 && y > -80 && x < w + 80 && y < h + 80) {
        serpent(g, x, y + 4 * big, big * Math.min(2.2, 0.6 + (z - 6) * 0.35));
        put('here be dragons', 0, 0, 0, { size: 13, font: 'italic', ink: BLUE, halo: false, dy: 30 });
      }
    }
  }
  if ('letterSpacing' in g) g.letterSpacing = '0px';
}
function serpent(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = BLUE; g.fillStyle = BLUE; g.lineWidth = 1.6; g.beginPath();
  for (let i = 0; i < 3; i++) { g.moveTo(-26 + i * 14, 6); g.quadraticCurveTo(-19 + i * 14, -10 + i * 2, -12 + i * 14, 6); }
  g.moveTo(17, 6); g.quadraticCurveTo(15, -12, 24, -13); g.quadraticCurveTo(33, -13, 32, -8); g.lineTo(26, -7);
  g.moveTo(-26, 6); g.quadraticCurveTo(-31, 0, -36, -4); g.lineTo(-33, 3); g.stroke();
  g.beginPath(); g.arc(26, -10.5, 1, 0, TAU); g.fill(); g.beginPath();
  for (let i = 0; i < 5; i++) { g.moveTo(-40 + i * 17, 9); g.quadraticCurveTo(-35 + i * 17, 5, -30 + i * 17, 9); }
  g.lineWidth = 0.8; g.stroke(); g.restore();
}

// ---------- what's there ----------
const inside = (E, rings, lo, la) => {        // is a place inside these outlines?
  const y = mercator(la), q = E.L[1]; let c = false;
  for (const r of rings) { const b = r.box; if (lo < b[0] || lo > b[2] || y < b[1] || y > b[3]) continue;
    for (const i of r.ids) {
      const a = i < 0 ? ~i : i, p = q.flat;
      for (let k = q.off[a] + 1; k < q.off[a + 1]; k++) {
        const x0 = p[k * 3 - 3], y0 = p[k * 3 - 2], x1 = p[k * 3], y1 = p[k * 3 + 1];
        if (y0 > y !== y1 > y && lo < (x1 - x0) * (y - y0) / (y1 - y0) + x0) c = !c;
      }
    }
  }
  return c;
};
export function whatIsAt(E, lo, la) {
  const { H } = E, country = H.countries.find((c) => inside(E, c.rings, lo, la)) || null, lake = H.lakes.find((l) => l.n && inside(E, l.rings, lo, la)) || null;
  const least = (set) => { let b = null; for (const s of set) if (inside(E, s.rings, lo, la) && (!b || s.w < b.w)) b = s; return b; };
  return { country, lake, state: country && H.states.find((s) => inside(E, s.rings, lo, la)) || null,
    sea: country ? null : least(H.seas), land: country ? least(H.lands) : null };
}
