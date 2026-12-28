// Carriage: a jigsaw of a thousand pieces, every one cut differently. Pieces lie where you put them, turned as you turn them; put one next to a piece
// it really belongs to, near enough and the right way round, and it goes in with a click, and from then on they move together. The pieces are flat, so
// there's no weight to work out here: only where each one is, how it's turned, and what it's joined to.
import * as THREE from '../vendor/three.module.js';
import { jigsawPicture, rng } from './train-paint.js';
import { clamp } from './util.js';

const NX = 40, NY = 25, N = NX * NY, PW = 0.66 / NX, PH = 0.485 / NY, T = 0.0021, HX = 0.56, HZ = 0.455, TURN = Math.PI / 12, BIG = 90;
const hx = (i) => ((i % NX) - (NX - 1) / 2) * PW, hz = (i) => (Math.floor(i / NX) - (NY - 1) / 2) * PH;

// one side of a piece, from 0, 0 to 1, 0, its knob out to `s` (nought: a straight side of the picture)
function side(r, s) {
  if (!s) return [[0, 0]]; const c = 0.5 + (r() - 0.5) * 0.14, n = 0.075 + r() * 0.02, w = 0.135 + r() * 0.035, h = (0.2 + r() * 0.05) * s, k = (r() - 0.5) * 0.05, d = (r() - 0.5) * 0.06 * s;
  return [[0, 0], [c * 0.55, d], [c - n, 0.015 * s], [c - n * 0.95, h * 0.35], [c - w, h * 0.72], [c - w * 0.6 + k, h * 1.05], [c + w * 0.6 + k, h * 1.05], [c + w, h * 0.72], [c + n * 0.95, h * 0.35], [c + n, 0.015 * s], [c + (1 - c) * 0.45, -d]];
}

export function makeJigsaw({ root, tell, kept, fx, rival }) {
  // ---------- the cutting ----------
  const r = rng(1000), across = [], down = []; for (let i = 0; i < N; i++) { across.push(side(r, Math.floor(i / NX) < NY - 1 ? (r() < 0.5 ? 1 : -1) : 0)); down.push(side(r, i % NX < NX - 1 ? (r() < 0.5 ? 1 : -1) : 0)); }       // (across: along its bottom; down: along its right)
  function outline(i) {
    const c = i % NX, q = Math.floor(i / NX), out = [], flat = [[0, 0]], x0 = -PW / 2, z0 = -PH / 2, bottom = across[i], top = q ? across[i - NX] : flat, right = down[i], leftSide = c ? down[i - 1] : flat, turnRound = (l) => (l.length < 2 ? [[1, 0]] : [[1, 0], ...l.slice(1).reverse()]);
    for (const [t, h] of top) out.push([x0 + t * PW, z0 + h * PW]); for (const [t, h] of right) out.push([x0 + PW + h * PW, z0 + t * PH]); for (const [t, h] of turnRound(bottom)) out.push([x0 + t * PW, z0 + PH + h * PW]); for (const [t, h] of turnRound(leftSide)) out.push([x0 + h * PW, z0 + t * PH]); return out;
  }
  const W = NX * PW, D = NY * PH, pos = [], uv = [], tops = [], sides = [], base = [], first = [0], cuts = [];
  for (let i = 0; i < N; i++) {
    const o = outline(i), at = pos.length / 3, n = o.length; cuts.push(o); for (const y of [T, T, 0]) for (const [x, z] of o) { pos.push(0, 0, 0); base.push(x, y, z); if (y === T && base.length / 3 - at <= n) uv.push((x + hx(i) + W / 2) / W, 1 - (z + hz(i) + D / 2) / D * 0.96); else uv.push(0.5, y ? 0.028 : 0.008); }
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(o.map(([x, z]) => new THREE.Vector2(x, -z)), [])) tops.push(at + a, at + b, at + c); for (let k = 0; k < n; k++) { const j = (k + 1) % n; sides.push(at + n + k, at + 2 * n + k, at + n + j, at + n + j, at + 2 * n + k, at + 2 * n + j); } first.push(pos.length / 3);
  }
  const geo = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(pos), 3); P.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position', P); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const up = new Float32Array(pos.length); for (let i = 1; i < up.length; i += 3) up[i] = 1; geo.setAttribute('normal', new THREE.BufferAttribute(up, 3)); geo.setIndex([...tops, ...sides]);
  const map = new THREE.CanvasTexture(jigsawPicture(2048, W / D, (g, w) => { g.lineWidth = 1.5; for (let i = 0; i < N; i++) { const o = cuts[i], s = w / W; for (const [c, k] of [['rgba(255,250,235,.28)', 1.3], ['rgba(20,12,6,.62)', 0]]) { g.strokeStyle = c; g.beginPath(); o.forEach(([x, z], j) => { const X = (x + hx(i) + W / 2) * s + k, Y = (z + hz(i) + D / 2) * s + k; if (j) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.closePath(); g.stroke(); } } })); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.72, side: THREE.DoubleSide })); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.8); mesh.receiveShadow = true; root.add(mesh); geo.setDrawRange(0, tops.length);

  // ---------- where they are ----------
  const X = new Float32Array(N), Z = new Float32Array(N), A = new Float32Array(N), L = new Float32Array(N), G = new Int32Array(N); let groups = new Map();
  function draw(i, lift = 0) { const s = Math.sin(A[i]), c = Math.cos(A[i]), a = P.array, y = 0.0006 + L[i] * (T + 0.0002) + lift; for (let k = first[i] * 3; k < first[i + 1] * 3; k += 3) { const x = base[k], z = base[k + 2]; a[k] = X[i] + x * c + z * s; a[k + 1] = y + base[k + 1]; a[k + 2] = Z[i] - x * s + z * c; } P.addUpdateRange(first[i] * 3, (first[i + 1] - first[i]) * 3); P.needsUpdate = true; }
  const all = () => { P.clearUpdateRanges(); for (let i = 0; i < N; i++) draw(i); P.clearUpdateRanges(); P.needsUpdate = true; }, crowd = (i) => groups.get(G[i]), main = () => { let b = null; for (const g of groups.values()) if (!b || g.length > b.length) b = g; return b; };
  const count = () => { const m = main(); return m.length > 1 ? m.length : 0; }, regroup = () => { groups = new Map(); for (let i = 0; i < N; i++) { const g = groups.get(G[i]); if (g) g.push(i); else groups.set(G[i], [i]); } };
  const lid = (x, z) => Math.abs(x) < 0.15 && z > 0.27;      // (where the box's lid stands)
  // n pieces already in, the sides first and then from the bottom up; the rest lie about round it
  function setOut(n) {
    const q = rng(77 + n), rank = [...Array(N).keys()].map((i) => { const c = i % NX, y = Math.floor(i / NX), edge = !c || !y || c === NX - 1 || y === NY - 1; return [edge ? -1 : (NY - y) + Math.abs(c - NX * 0.75) * 0.12, i]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((e) => e[1]);
    const inn = new Set(rank.slice(0, n)), out = rank.slice(n); let step = 0.034, spots = []; do { step -= 0.0004; spots = []; for (let x = -HX; x <= HX; x += step) for (let z = -HZ; z <= HZ; z += step) if ((Math.abs(x) > W / 2 + 0.018 || Math.abs(z) > D / 2 + 0.018) && !lid(x, z)) spots.push([x, z]); } while (spots.length < out.length);
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; } for (let i = 0; i < N; i++) { G[i] = i; L[i] = 0; } let first0 = -1; for (const i of inn) { X[i] = hx(i); Z[i] = hz(i); A[i] = 0; if (first0 < 0) first0 = i; G[i] = first0; }
    out.forEach((i, k) => { X[i] = spots[k][0] + (q() - 0.5) * 0.006; Z[i] = spots[k][1] + (q() - 0.5) * 0.006; A[i] = Math.floor(q() * 24) * TURN; L[i] = k % 2 * 0.3; }); regroup();
  }
  const save = () => { const o = []; for (let i = 0; i < N; i++) o.push(Math.round(X[i] * 1e4), Math.round(Z[i] * 1e4), Math.round(A[i] / TURN * 10), Math.round(L[i] * 10), G[i]); try { localStorage.setItem('carriage_jigsaw', JSON.stringify(count())); } catch (e) { /* it isn't kept */ } return { p: o.join() }; };
  { const s = kept(), o = s && s.p && s.p.split(',').map(Number); if (o && o.length === N * 5 && o.every(Number.isFinite)) { for (let i = 0; i < N; i++) { X[i] = o[i * 5] / 1e4; Z[i] = o[i * 5 + 1] / 1e4; A[i] = o[i * 5 + 2] / 10 * TURN; L[i] = o[i * 5 + 3] / 10; G[i] = o[i * 5 + 4]; } regroup(); for (const g of groups.values()) if (g.length > 1) line(g, g[0], A[g[0]], X[g[0]], Z[g[0]]); } else { let n = 212; try { n = JSON.parse(localStorage.getItem('carriage_jigsaw')) ?? 212; } catch (e) { /* the usual */ } setOut(clamp(Math.round(n), 0, N)); } all(); }

  // put a whole group straight, by where one of its pieces is
  function line(g, i, a, x, z) { const s = Math.sin(a), c = Math.cos(a); for (const j of g) { const u = hx(j) - hx(i), v = hz(j) - hz(i); A[j] = a; X[j] = x + u * c + v * s; Z[j] = z - u * s + v * c; } }
  const near = (i) => { const c = i % NX, o = []; if (c) o.push(i - 1); if (c < NX - 1) o.push(i + 1); if (i >= NX) o.push(i - NX); if (i < N - NX) o.push(i + NX); return o; }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // has anything in this group come down next to where it belongs?
  function join(g) {
    let any = false, more = true; while (more) { more = false; for (const i of g) for (const j of near(i)) { if (G[j] === G[i] || Math.abs(wrap(A[i] - A[j])) > 0.2) continue; const s = Math.sin(A[j]), c = Math.cos(A[j]), u = hx(i) - hx(j), v = hz(i) - hz(j), x = X[j] + u * c + v * s, z = Z[j] - u * s + v * c; if (Math.hypot(X[i] - x, Z[i] - z) > 0.0052) continue;
      const o = crowd(j); line(g, i, A[j], x, z); const l = L[j]; for (const m of g) { L[m] = l; } for (const m of o) { G[m] = G[i]; } regroup(); g = crowd(i); any = more = true; break; } }
    if (any) for (const m of g) draw(m); return any;
  }
  function land(g) { let l = -1; const mine = new Set(g); for (let j = 0; j < N; j++) { if (mine.has(j)) continue; for (const i of g) if (Math.abs(X[i] - X[j]) < 0.017 && Math.abs(Z[i] - Z[j]) < 0.017 && Math.hypot(X[i] - X[j], Z[i] - Z[j]) < 0.0155) { l = Math.max(l, L[j]); break; } } for (const i of g) L[i] = l < 0 ? 0 : Math.min(9, l + 1); }

  // ---------- your hand, and theirs ----------
  let d = [0, -1], q = [1, 0], back = 0.44, F = [0, 0], was = 0, who = null, they = null, wait = 20, ask = 0, msg = '', cur = null;
  const spotOf = (o, v, y = 0.002) => { const t = (y - o[1]) / v[1]; return [o[0] + v[0] * t, o[2] + v[2] * t]; }, taken = new Set();
  function under([x, z]) { let b = -1, bl = -1; for (let i = 0; i < N; i++) { const u = x - X[i], v = z - Z[i]; if (u * u + v * v > 0.0002 || taken.has(i)) continue; const s = Math.sin(A[i]), c = Math.cos(A[i]), a = Math.abs(u * c - v * s), e = Math.abs(u * s + v * c); if (a < PW * 0.56 && e < PH * 0.56 && L[i] >= bl) { bl = L[i]; b = i; } } return b; }
  function theirs(dt) {
    if (they) { they.t += dt; const { i, a, b } = they, t = clamp(they.t / 1.6, 0, 1), k = t * t * (3 - 2 * t); X[i] = a[0] + (b[0] - a[0]) * k; Z[i] = a[1] + (b[1] - a[1]) * k; A[i] = a[2] + wrap(b[2] - a[2]) * k; draw(i, Math.sin(t * Math.PI) * 0.07); if (t >= 1) { they = null; taken.delete(i); join(crowd(i)); draw(i); fx.play('fits'); } return; }
    if (!who || (wait -= dt) > 0) return; wait = 18 + Math.random() * 25; const m = main(), id = G[m[0]], can = m.flatMap((j) => near(j).filter((i) => G[i] !== id && crowd(i).length === 1 && !taken.has(i)).map((i) => [i, j])); if (!can.length || m.length < 2) return; const [i, j] = can[Math.floor(Math.random() * can.length)], s = Math.sin(A[j]), c = Math.cos(A[j]), u = hx(i) - hx(j), v = hz(i) - hz(j); taken.add(i); they = { i, t: 0, a: [X[i], Z[i], A[i]], b: [X[j] + u * c + v * s, Z[j] - u * s + v * c, A[j]] };
  }
  return {
    find(o, v) { cur = spotOf(o, v); const i = under(cur); return i < 0 || crowd(i).length > BIG ? null : { i }; },
    pick({ i }, spot) {
      const g = crowd(i), s = spot() || [X[i], Z[i]], ox = X[i] - s[0], oz = Z[i] - s[1], a0 = A[i]; g.forEach((j) => taken.add(j)); fx.play('pickup'); let x = X[i], z = Z[i], a = a0; const show = () => { line(g, i, a, x, z); for (const j of g) draw(j, h.up); };
      const h = { list: [], t: 0, yaw: 0, up: 0, low: false, move(p, dt) { const f = Math.exp(-h.t * 6); x = clamp(p[0] + ox * f, -HX, HX); z = clamp(p[1] + oz * f, -HZ, HZ); a += (a0 + h.yaw - a) * (1 - Math.exp(-dt * 18)); h.up += ((h.low ? 0.001 : 0.012) - h.up) * (1 - Math.exp(-dt * 14)); show(); },
        end() { a = a0 + h.yaw; line(g, i, a, x, z); g.forEach((j) => taken.delete(j)); land(g); if (join(g)) { fx.play('fits'); msg = ''; if (count() === N) fx.play('ding'); } else fx.play('card', 0.5); for (const j of crowd(i)) draw(j); } }; return h; },
    view(seat, n) { if (n > was && cur) { const k = (n - was) / Math.max(0.001, 1 - was); F[0] += (cur[0] - F[0]) * k; F[1] += (cur[1] - F[1]) * k; } if (!n) F = [0, 0]; was = n; const e = 0.9 - n * 0.62, b = back * (1 - n) + 0.1 * n, m = 0.03 * (1 - n); return { eye: [F[0] * n - d[0] * b, e, F[1] * n - d[1] * b], at: [F[0] * n - d[0] * m, 0, F[1] * n - d[1] * m] }; },
    sit(s) { const o = s.board.root.position, x = s.near.x - o.x, z = s.near.z - o.z; d = Math.abs(x) > Math.abs(z) ? [-Math.sign(x), 0] : [0, -Math.sign(z)]; q = [-d[1], d[0]]; back = 0.36; F = [0, 0]; was = 0; who = rival(s); wait = 12; ask = 0; msg = ''; geo.setDrawRange(0, Infinity); },
    // (closer in, the view follows your hand when it gets to the edge)
    step(dt, hand) { theirs(dt); ask = Math.max(0, ask - dt); if (was > 0.05 && hand) { const e = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.72) * 1.4 * dt; const a = e(hand.x), b = e(hand.y); F[0] = clamp(F[0] + q[0] * a + d[0] * b, -HX, HX); F[1] = clamp(F[1] + q[1] * a + d[1] * b, -HZ, HZ); }
      const n = count(); if (ask) { tell('Break it all up and start again?', 'R again if you mean it'); return; } if (n === N) { tell('A thousand of a thousand. It’s done.', 'Harbour with Bunting · R breaks it up'); return; } tell(msg || `${n ? n.toLocaleString('en') : 'None'} of 1,000 in.`, `the wheel turns a piece in your hand, or brings you closer${who ? ` · ${who} is at it too` : ''}`); },
    key(e) { if (e.code === 'KeyR') { if (e.repeat) return true; if (ask) { ask = 0; they = null; taken.clear(); setOut(0); all(); fx.play('men'); } else ask = 4; return true; } if (e.code === 'KeyO') return true; return false; },
    help: () => '<b>wheel</b> turn it, or look closer &nbsp; <b>R</b> break it up', stand() { if (they) { const { i, b } = they; [X[i], Z[i], A[i]] = b; they = null; taken.clear(); join(crowd(i)); draw(i); } geo.setDrawRange(0, tops.length); }, save,
    debug: { X, Z, A, L, G, count, crowd, near, under, hx, hz, setOut, all, get groups() { return groups; }, tris: geo.index.count / 3, get they() { return they; }, hurry() { wait = 0; } },
  };
}
