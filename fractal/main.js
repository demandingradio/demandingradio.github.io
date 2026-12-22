{
const $ = id => document.getElementById(id);
const map = $('map'), ink = $('ink'), pen = ink.getContext('2d');
const EARTH = 40075;                        // km around the world
const START = 2085;                         // the world you see first
const CELLS = z => z < 3 ? 60 : 40;         // grid nodes along the longer side

let world, W = 1, H = 1, dpr = 1;
let cx = 0n, cy = 0n, P = 1000;             // centre (fixed point), CSS pixels per world
let dirty = true, quality = 1, slow = 0, showNames = true;
let pull = null, glide = null, dive = null; // smooth zoom, inertia, auto-dive
const fades = new Map();

/* ---------- drawing the map ---------- */
const gl = map.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let progH, progP, texG, texH, fbo, fmt, texW = 0, texHt = 0;
const buf = new Float32Array(200 * 200 * 4);

function program(fs) {
  const p = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const name = gl.getActiveUniform(p, i).name; u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}
function texture() {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  return t;
}
function setupGL() {
  const full = gl.getExtension('EXT_color_buffer_float'), half = gl.getExtension('EXT_color_buffer_half_float');
  if (!full && !half) return false;
  fmt = full ? [gl.RGBA32F, gl.FLOAT] : [gl.RGBA16F, gl.HALF_FLOAT];
  progH = program(HEIGHT); progP = program(PAINT);
  texG = texture(); texH = texture(); fbo = gl.createFramebuffer(); texW = 0;
  gl.bindVertexArray(gl.createVertexArray());
  return true;
}

function paint(scale) {
  const w = Math.max(1, Math.round(W * scale)), h = Math.max(1, Math.round(H * scale)), big = Math.max(w, h);
  if (map.width !== w || map.height !== h) { map.width = w; map.height = h; }
  if (texW !== w || texHt !== h) {
    gl.bindTexture(gl.TEXTURE_2D, texH);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt[0], w, h, 0, gl.RGBA, fmt[1], null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texH, 0);
    texW = w; texHt = h;
  }
  const z = Math.log2(P / Math.max(W, H));
  const step = Math.min(1, 2 ** z) / CELLS(z);
  const nx = Math.min(200, Math.ceil(w / big / step) + 5), ny = Math.min(200, Math.ceil(h / big / step) + 5);
  const X = mod1(cx), K = world.grid(X, cy, z, nx, ny, step, buf);
  gl.bindTexture(gl.TEXTURE_2D, texG);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, nx, ny, 0, gl.RGBA, gl.FLOAT, buf.subarray(0, nx * ny * 4));

  // the fine octaves, down to about two pixels
  const cell = [], sm = [], at = [], par = [], rel = [];
  let n = 0;
  for (let k = K + 1; n < MAXO; k++) {
    const px = big * 2 ** (z - k - BASE);
    if (px < 1.6) break;
    const o = locate(X, cy, k, world.sH[k]), a = G ** (z - k);
    const calm = 1 + 5 * (1 - smooth(5 * scale, 14 * scale, px));    // no lakes too small to draw
    cell.push(o.cx, o.cy); sm.push(o.s, o.mask);
    at.push(o.fx, o.fy, 2 ** (k + BASE - z));
    par.push(a, loose(k) * calm, loose(k) * Math.max(a, 2.3), smooth(1.6, 4, px));
    rel.push(smooth(2.2 * scale, 12 * scale, px));
    n++;
  }
  gl.viewport(0, 0, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.useProgram(progH.p);
  let u = progH.u;
  gl.uniform1i(u.grid, 0); gl.uniform2i(u.gridN, nx, ny); gl.uniform1f(u.gridStep, step);
  gl.uniform2f(u.size, w, h); gl.uniform1f(u.big, big); gl.uniform1i(u.n, n);
  if (n) {
    gl.uniform2iv(u.cell, cell); gl.uniform2iv(u.smask, sm);
    gl.uniform3fv(u.at, at); gl.uniform4fv(u.par, par); gl.uniform1fv(u.relief, rel);
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.useProgram(progP.p); u = progP.u;
  gl.bindTexture(gl.TEXTURE_2D, texH);
  gl.uniform1i(u.h, 0); gl.uniform2f(u.size, w, h); gl.uniform1f(u.big, big);
  gl.uniform1f(u.y0, toNum(cy)); gl.uniform1f(u.w, 2 ** -z); gl.uniform1f(u.dpr, scale);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* ---------- grid lines and names ---------- */
const sx = X => W / 2 + toNum(X - cx) * P, sy = Y => H / 2 + toNum(Y - cy) * P;

function graticule() {
  const want = 360 * 170 / P;                                // degrees in about 170 px
  let num, dec = 0, steps = [30, 15, 10, 5, 2, 1];
  if (want >= 1) num = steps.reduce((a, s) => Math.abs(Math.log(s / want)) < Math.abs(Math.log(a / want)) ? s : a);
  else { dec = Math.ceil(-Math.log10(want)); const m = want * 10 ** dec; num = m > 7 ? 10 : m > 3.5 ? 5 : m > 1.5 ? 2 : 1; }
  const den = 360n * 10n ** BigInt(dec), N = BigInt(num);
  const line = i => i * N * ONE / den, near = X => X * den / (ONE * N);
  const top = Math.max(0, sy(0n)), bottom = Math.min(H, sy(ONE / 2n));
  pen.lineWidth = 1; pen.strokeStyle = 'rgba(18,48,74,.20)';
  pen.beginPath();
  const tags = [], deg = i => (Number(i) * num / 10 ** dec);
  const span = Math.ceil(Math.max(W, H) / 2 / (num / 10 ** dec / 360 * P)) + 1;
  const i0 = near(cx), j0 = near(cy);
  for (let d = -span; d <= span; d++) {
    const i = i0 + BigInt(d), x = Math.round(sx(line(i))) + .5;
    if (x > 0 && x < W) {
      pen.moveTo(x, top); pen.lineTo(x, bottom);
      let lon = ((deg(i) % 360) + 360) % 360 - 180;
      if (dec <= 4) tags.push([Math.abs(lon).toFixed(dec) + '°' + (lon < 0 && lon > -180 ? 'W' : lon > 0 ? 'E' : ''), x + 4, bottom - 6]);
    }
    const j = j0 + BigInt(d), Y = line(j), y = Math.round(sy(Y)) + .5;
    if (Y > 0n && Y < ONE / 2n && y > 0 && y < H) {
      pen.moveTo(0, y); pen.lineTo(W, y);
      const lat = 90 - deg(j);
      if (dec <= 4) tags.push([Math.abs(lat).toFixed(dec) + '°' + (lat < 0 ? 'S' : lat > 0 ? 'N' : ''), 6, y - 5]);
    }
  }
  pen.stroke();
  return tags;
}

/* Lettering is slow to draw on a phone, so each name is drawn once per size step and reused. */
const STEPS = [12, 15, 19, 24, 30, 36];
function label(pl, wide, fs, r) {
  const size = STEPS.find(v => v >= fs) || 36, key = (wide ? 'w' : 'n') + size + r;
  const old = pl.pics?.[key];
  if (old) return old;
  const c = document.createElement('canvas'), q = c.getContext('2d'), text = wide ? pl.text.toUpperCase() : pl.text;
  const set = () => {
    q.font = pl.water ? `italic 500 ${size}px Alegreya, Georgia, serif` : `700 ${wide ? size * .82 : size}px "Alegreya Sans", "Gill Sans", sans-serif`;
    if ('letterSpacing' in q) q.letterSpacing = (pl.water ? size * .06 : wide ? size * .2 : 0) + 'px';
  };
  set();
  const w = Math.ceil(q.measureText(text).width) + 10, h = Math.ceil(size * 1.5);
  c.width = w * r; c.height = h * r; q.scale(r, r); set();
  q.lineJoin = 'round'; q.textBaseline = 'middle'; q.lineWidth = pl.water ? 2.5 : 3;
  q.strokeStyle = pl.water ? 'rgba(214,234,241,.45)' : 'rgba(255,252,236,.72)'; q.fillStyle = pl.water ? '#0d3c63' : '#2b2118';
  q.strokeText(text, 5, h / 2); q.fillText(text, 5, h / 2);
  return (pl.pics ||= {})[key] = { c, w, h, fs: size };
}
let boxes = [], boxesAt = -1e9;
function drawInk(dt) {
  const now0 = performance.now();
  const r = Math.min(window.devicePixelRatio || 1, 2);
  if (ink.width !== Math.round(W * r) || ink.height !== Math.round(H * r)) { ink.width = Math.round(W * r); ink.height = Math.round(H * r); }
  pen.setTransform(r, 0, 0, r, 0, 0); pen.clearRect(0, 0, W, H);
  const tags = graticule();
  // keep names off the buttons and title
  if (now0 - boxesAt > 400) {
    boxesAt = now0;
    boxes = [...document.querySelectorAll('header, #zoom, #scale, nav')].map(e => e.getBoundingClientRect())
      .filter(b => b.width).map(b => [b.left - 6, b.top - 6, b.right + 6, b.bottom + 6]);
  }
  const taken = boxes.slice();
  const free = b => taken.every(t => b[2] < t[0] || b[0] > t[2] || b[3] < t[1] || b[1] > t[3]);
  const live = new Set();
  let moving = false;
  pen.lineJoin = 'round';

  if (showNames) {
    const base = Math.max(2, Math.ceil(Math.log2(P / 1100))), small = Math.min(W, H) < 560;
    for (let L = base; L <= base + 3; L++) {
      const px = P * 2 ** -L;                                // size of this level's squares
      if (px < 100) break;
      const sq = 1n << BigInt(FB - L), hw = toFix(W / 2 / P), hh = toFix(H / 2 / P);
      const strong = smooth(100, 125, px) * (1 - smooth(800, 1080, px));
      const fs = Math.min(small ? 26 : 34, 8.5 + px * (small ? .038 : .034));
      const fl = (a, b) => a >= 0n ? a / b : -((-a + b - 1n) / b);
      for (let iy = fl(cy - hh, sq); iy <= fl(cy + hh, sq); iy++) for (let ix = fl(cx - hw, sq); ix <= fl(cx + hw, sq); ix++) {
        const pl = Names.place(world, L, ix, iy);
        if (!pl) continue;
        const x = sx(pl.X), y = sy(pl.Y);
        const wide = px > 330 && !pl.water;
        const pic = label(pl, wide, fs, r), k = fs / pic.fs, tw = pic.w * k / 2;
        const box = [x - tw, y - fs * .65, x + tw, y + fs * .65];
        const ok = strong > 0 && box[0] > -tw * .4 && box[2] < W + tw * .4 && free(box);
        let f = fades.get(pl.key) || 0;
        f = ok ? Math.min(1, f + dt * 4) : Math.max(0, f - dt * 7);
        if (ok) taken.push(box);
        if (f <= 0) continue;
        fades.set(pl.key, f); live.add(pl.key);
        if (ok ? f < 1 : f > 0) moving = true;
        pen.globalAlpha = f * strong;
        pen.drawImage(pic.c, x - tw, y - pic.h * k / 2, pic.w * k, pic.h * k);
      }
    }
    pen.globalAlpha = 1;
  }
  for (const k of fades.keys()) if (!live.has(k)) fades.delete(k);
  pen.font = '500 13px "Alegreya Sans", sans-serif'; pen.textAlign = 'left'; pen.textBaseline = 'alphabetic';
  pen.lineWidth = 3; pen.strokeStyle = 'rgba(255,255,255,.7)'; pen.fillStyle = '#12304a';
  for (const [t, x, y] of tags) if (free([x, y - 11, x + 6.5 * t.length, y + 2]) && y > 14) { pen.strokeText(t, x, y); pen.fillText(t, x, y); }
  return moving;
}

/* ---------- the scale ---------- */
const SIZES = [[2e4, 'the whole world'], [4000, 'a continent'], [500, 'a country'], [80, 'a county'], [12, 'a city'], [2, 'a village'], [.3, 'a few streets'],
  [.06, 'a football field'], [.012, 'a house'], [.0025, 'a room'], [.0008, 'a table'], [.00018, 'a dinner plate'], [.00004, 'the palm of your hand'], [.000012, 'a coin'], [.000003, 'a fingernail'], [0, 'a grain of sand']];
const trim = v => v >= 100 ? Math.round(v).toLocaleString('en') : String(+v.toPrecision(2));
const dist = km => km >= 1 ? trim(km) + ' km' : km >= .001 ? trim(km * 1e3) + ' m' : km >= 1e-5 ? trim(km * 1e5) + ' cm' : trim(km * 1e6) + ' mm';
let lastText = '';
function readout() {
  const km = Math.min(1, W / P) * EARTH, t = `${dist(km)} across, the size of ${SIZES.find(s => km >= s[0])[1]}`;
  if (t !== lastText) $('across').textContent = lastText = t;
  const goal = 110 / P * EARTH, p = 10 ** Math.floor(Math.log10(goal)), m = goal / p, v = (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p;
  $('bar').style.width = v / EARTH * P + 'px'; $('barText').textContent = dist(v);
}

/* ---------- moving about ---------- */
const minP = () => Math.min(W, H * 1.9), maxP = () => Math.max(W, H) * 2 ** 36;
const homeP = () => Math.max(minP(), H * 1.4);

function clampView() {
  P = Math.min(maxP(), Math.max(minP(), P));
  const room = H / P, slack = 70 / P;
  // the sheet's top and bottom edges may come on screen, but only just
  const lo = toFix(Math.min(room / 2, .5 - room / 2) - slack), hi = ONE / 2n - lo;
  if (cy < lo) cy = lo; else if (cy > hi) cy = hi;
  if (cx < 0n || cx >= ONE) { cx = mod1(cx); }
  dirty = true;
}
const pan = (dx, dy) => { cx -= toFix(dx / P); cy -= toFix(dy / P); };
function zoomAt(f, x, y) {
  const to = Math.min(maxP(), Math.max(minP(), P * f));
  const k = 1 / P - 1 / to; cx += toFix((x - W / 2) * k); cy += toFix((y - H / 2) * k);
  P = to;
}
function ease(f, x = W / 2, y = H / 2) {            // zoom smoothly by a factor, about a point
  halt();
  const left = pull ? pull.left : 0;
  pull = { left: left + Math.log(f), x, y }; wake();
}
function halt() { glide = null; if (dive) { dive = null; $('dive').textContent = 'Dive'; } }
function goHome() { halt(); pull = null; P = homeP(); cy = ONE / 4n; clampView(); wake(); }

/* Dive: keep the nearest bit of shoreline in the middle and fall towards it. */
function findCoast(X, Y, reach) {
  const K = Math.max(3, Math.floor(Math.log2(P / Math.max(W, H))) + 4), A = world.around(mod1(X), Y, K), N = 13;
  const v = []; let best = null, bd = 1e9;
  const off = i => (i - (N - 1) / 2) / ((N - 1) / 2) * reach / P;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const y = A.y + off(j); v.push(y < .03 || y > .43 ? 0 : world.eval(A, off(i), off(j)));
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) for (const [a, b] of [[1, 0], [0, 1]]) {
    if (i + a >= N || j + b >= N) continue;
    const p = v[j * N + i], q = v[(j + b) * N + i + a];
    if (p * q >= 0) continue;
    const t = p / (p - q), x = off(i) + a * t * (off(1) - off(0)), y = off(j) + b * t * (off(1) - off(0)), d = x * x + y * y;
    if (d < bd) { bd = d; best = [X + toFix(x), Y + toFix(y)]; }
  }
  return best;
}
function startDive() {
  if (dive) return halt();
  pull = null; glide = null;
  if (P >= maxP() * .98) goHome();
  dive = { t: 0, at: null }; $('dive').textContent = 'Stop'; wake();
}
function stepDive(dt) {
  dive.t -= dt;
  if (dive.t <= 0 || !dive.at) {
    const S = Math.min(W, H), from = dive.at || [cx, cy];
    dive.at = findCoast(...from, S * .06) || findCoast(...from, S * .2) || findCoast(...from, S * .5) || findCoast(cx, cy, S * 1.2) || from;
    dive.t = .3;
  }
  const f = Math.exp(dt * .62), x = sx(dive.at[0]), y = sy(dive.at[1]), e = 1 - Math.exp(-dt * 1.5);
  pan((W / 2 - x) * e, (H / 2 - y) * e);
  zoomAt(f, sx(dive.at[0]), sy(dive.at[1]));
  if (P >= maxP() * .999) halt();
}

/* ---------- fingers, mouse, keys ---------- */
const down = new Map();
let tapT = 0, tapX = 0, tapY = 0, travel = 0, most = 0, t0 = 0, track = [];
const spot = e => { const b = map.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
const grip = () => {
  const a = [...down.values()];
  const x = a.reduce((s, p) => s + p.x, 0) / a.length, y = a.reduce((s, p) => s + p.y, 0) / a.length;
  return { x, y, d: a.length > 1 ? Math.max(12, Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y)) : 0 };
};
map.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button) return;
  try { map.setPointerCapture(e.pointerId); } catch {}
  if (!down.size) { travel = 0; most = 0; t0 = e.timeStamp; }
  halt(); pull = null; track = [];
  down.set(e.pointerId, spot(e)); most = Math.max(most, down.size); map.classList.add('held');
});
map.addEventListener('pointermove', e => {
  if (!down.has(e.pointerId)) return;
  const a = grip(); down.set(e.pointerId, spot(e)); const b = grip();
  travel += Math.hypot(b.x - a.x, b.y - a.y) + Math.abs(b.d - a.d);
  if (a.d && b.d) zoomAt(b.d / a.d, a.x, a.y);              // pinch: the map stays under both fingers
  pan(b.x - a.x, b.y - a.y);
  track.push([e.timeStamp, b.x - a.x, b.y - a.y, a.d && b.d ? Math.log(b.d / a.d) : 0]);
  clampView(); wake();
});
function lift(e) {
  if (!down.delete(e.pointerId)) return;
  if (down.size) { track = []; return; }
  map.classList.remove('held');
  if (e.type === 'pointercancel') return;
  const p = spot(e), quick = e.timeStamp - t0 < 300 && travel < 12;
  if (quick && most === 2) return ease(.5, p.x, p.y);       // two-finger tap: out
  if (quick) {
    if (e.timeStamp - tapT < 350 && Math.hypot(p.x - tapX, p.y - tapY) < 40) { tapT = 0; return ease(2.4, p.x, p.y); }
    tapT = e.timeStamp; tapX = p.x; tapY = p.y; return;
  }
  const recent = track.filter(q => e.timeStamp - q[0] < 90);
  if (most === 1 && recent.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const t = Math.max(16, e.timeStamp - recent[0][0]) / 1000;
    glide = { x: recent.reduce((s, q) => s + q[1], 0) / t, y: recent.reduce((s, q) => s + q[2], 0) / t }; wake();
  }
}
for (const t of ['pointerup', 'pointercancel']) map.addEventListener(t, lift);
map.addEventListener('wheel', e => {
  e.preventDefault();
  const d = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 400 : 1), p = spot(e);
  ease(Math.exp(-Math.max(-300, Math.min(300, d)) * (e.ctrlKey ? .01 : .0022)), p.x, p.y);
}, { passive: false });
// keep the browser's own page zoom out of it
for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const mv = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
  if (mv) { halt(); pan(...mv); clampView(); wake(); }
  else if (e.key === '+' || e.key === '=') ease(1.6);
  else if (e.key === '-') ease(1 / 1.6);
  else if (e.key === '0') goHome();
  else if (e.key === 'Escape') halt();
  else return;
  e.preventDefault();
});
$('in').onclick = () => ease(2); $('out').onclick = () => ease(.5);
$('dive').onclick = startDive; $('whole').onclick = goHome;
$('fresh').onclick = () => { newWorld(crypto.getRandomValues(new Uint32Array(1))[0]); goHome(); };
$('names').onclick = () => { showNames = !showNames; $('names').setAttribute('aria-pressed', showNames); dirty = true; wake(); };

/* ---------- the address bar remembers where you are ---------- */
function newWorld(seed) { world = new World(seed); Names.clear(); fades.clear(); }
function save() {
  const bits = Math.min(FB, Math.ceil(Math.log2(P)) + 4), cut = v => (v >> BigInt(FB - bits)).toString(36);
  const z = Math.log2(P / Math.max(W, H)).toFixed(2);
  try { history.replaceState(null, '', `#${world.seed.toString(36)}_${bits}_${cut(mod1(cx))}_${cut(cy)}_${z}`); } catch {}
}
function big36(s) { let v = 0n; for (const c of s) v = v * 36n + BigInt(parseInt(c, 36)); return v; }
function load() {
  const m = /^#([0-9a-z]{1,7})_(\d{1,2})_([0-9a-z]{1,20})_([0-9a-z]{1,20})_(-?\d+\.\d+)$/.exec(location.hash);
  if (!m) { newWorld(START); P = homeP(); cx = toFix(W > H ? .5 : .68); cy = ONE / 4n; return; }
  newWorld(parseInt(m[1], 36));
  const sh = BigInt(Math.max(0, FB - m[2]));
  cx = mod1(big36(m[3]) << sh); cy = big36(m[4]) << sh; P = Math.max(W, H) * 2 ** +m[5];
}
addEventListener('hashchange', () => { halt(); pull = null; load(); clampView(); wake(); });

/* ---------- the bottom: zoom as far as it goes and a dot appears; it leads to humanity/ ---------- */
const under = $('under');
under.onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  if (under.classList.contains('open')) return;
  under.style.setProperty('--fill', Math.hypot(W, H) / 14 + 1);     // the dot is 14 px wide
  under.classList.add('open');
  setTimeout(() => { location.href = under.href; }, 850);
};
addEventListener('pageshow', () => under.classList.remove('open'));  // coming back: shut again

/* ---------- the loop: only runs while something is changing ---------- */
let running = false, last = 0, settle = 0, inkBusy = false;
function wake() { dirty = true; if (!running) { running = true; last = 0; requestAnimationFrame(frame); } }
function frame(now) {
  const dt = last ? Math.min(.05, (now - last) / 1000) : .016, raw = last ? now - last : 16; last = now;
  if (pull) {
    const go = Math.abs(pull.left) < .002 ? pull.left : pull.left * (1 - Math.exp(-dt * 11));
    zoomAt(Math.exp(go), pull.x, pull.y); pull.left -= go; clampView();
    if (Math.abs(pull.left) < 1e-6) pull = null;
  }
  if (glide) {
    pan(glide.x * dt, glide.y * dt); const f = Math.exp(-dt * 4.2); glide.x *= f; glide.y *= f; clampView();
    if (Math.hypot(glide.x, glide.y) < 8) glide = null;
  }
  if (dive) { stepDive(dt); clampView(); }
  const busy = pull || glide || dive || down.size;
  if (dirty) {
    // drop resolution while moving if this device can't keep up; sharpen again when still
    slow = slow * .9 + (raw > 26 && raw < 250 ? .1 : 0);
    if (slow > .5 && quality > .62) { quality *= .85; slow = 0; }
    paint(dpr * quality); readout(); settle = now;
    under.hidden = P < maxP() * .98;
  }
  inkBusy = drawInk(dt);
  const was = dirty; dirty = false;
  if (busy || was || inkBusy || now - settle < 160) return requestAnimationFrame(frame);
  if (quality < 1) paint(dpr);
  save(); running = false;
}

function resize() {
  const z = P / Math.max(W, H);
  W = Math.max(1, innerWidth); H = Math.max(1, innerHeight); boxesAt = -1e9; dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (world) { P = z * Math.max(W, H); clampView(); wake(); }
}

if (!gl || !setupGL()) { $('fail').hidden = false; }
else {
  map.addEventListener('webglcontextlost', e => e.preventDefault());
  map.addEventListener('webglcontextrestored', () => { setupGL(); wake(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  resize(); load(); clampView(); wake();
  addEventListener('resize', resize);
  document.fonts?.addEventListener('loadingdone', () => { Names.clear(); wake(); });
}
window.fractal = { get view() { return { cx, cy, P, quality, W, H }; }, get world() { return world; }, startDive, findCoast, newWorld, goHome, wake,
  put(at, p) { [cx, cy] = at; P = p; clampView(); wake(); } };
}
