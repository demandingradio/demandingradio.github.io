// Still: browser glue. Draws the plate and its sand, passes on the mouse, plays the sound.
// Every decision (the plate's voices, how the bow locks on, where sand goes, whether a figure
// has formed, where a hint points) is made in still.wat.
(async function () {
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), g = cv.getContext('2d');

  // ---- the core ----
  const bin = await (await fetch('still.wasm?v=2')).arrayBuffer();
  const W = (await WebAssembly.instantiate(bin)).instance.exports;
  const NF = W.init(60), HZ = W.hz_per();
  W.seed((Math.random() * 2147483647) | 0);
  W.sprinkle(9000);
  const F32 = new Float32Array(W.mem.buffer);
  const GX = W.grains_x() >> 2, GY = W.grains_y() >> 2, GL = W.grains_lift() >> 2;

  // the figures, in order of pitch: each voice, and for twin voices the diagonal blend too
  const FIGS = [];
  for (let f = 0; f < NF; f++) {
    FIGS.push({ id: 2 * f, fam: f, diag: false });
    if (W.fam_twin(f) >= 0) FIGS.push({ id: 2 * f + 1, fam: f, diag: true });
  }
  FIGS.forEach((fg, i) => { fg.n = i + 1; fg.hz = W.fam_omega(fg.fam) * HZ; });
  const byId = {}; FIGS.forEach((fg) => (byId[fg.id] = fg));

  // ---- saved ----
  const KEY = 'still_v1';
  let save = { found: {}, aim: 330, mute: false };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

  // ---- state ----
  const LO = 150, HI = 3500;
  let aim = Math.min(HI, Math.max(LO, save.aim || 330));
  let bowing = false, bow = { x: 1, y: 0 }, fingers = [], dirty = true;
  let mouse = { x: -1e4, y: -1e4, down: false, on: null, moved: 0 };
  let lastFig = -1, lastFigT = 0, lastNew = false;
  Sound.muted = !!save.mute;

  // ---- layout ----
  let Wd, Ht, dpr, P, cx, cy, dial;
  const BOOKW = 340, DIALW = 210;
  let brass, table;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    Wd = innerWidth; Ht = innerHeight;
    cv.width = Wd * dpr; cv.height = Ht * dpr; cv.style.width = Wd + 'px'; cv.style.height = Ht + 'px';
    P = Math.max(300, Math.min(Ht - 190, Wd - BOOKW - DIALW - 110));
    cx = BOOKW + (Wd - BOOKW - DIALW) / 2; cy = Ht / 2 - 6;
    dial = { x: Wd - DIALW / 2 - 20, top: cy - P / 2 + 6, bot: cy + P / 2 - 6 };
    paintTable(); paintBrass();
  }
  const toS = (x, y) => [cx + x * P / 2, cy + y * P / 2];
  const toP = (sx, sy) => [(sx - cx) / (P / 2), (sy - cy) / (P / 2)];

  // ---- painting the still things once ----
  function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  function paintTable() {
    table = document.createElement('canvas'); table.width = Wd * dpr; table.height = Ht * dpr;
    const t = table.getContext('2d'); t.scale(dpr, dpr);
    const bg = t.createRadialGradient(cx, cy, P * 0.2, cx, cy, Math.max(Wd, Ht) * 0.8);
    bg.addColorStop(0, '#2a2018'); bg.addColorStop(0.55, '#17110c'); bg.addColorStop(1, '#0a0705');
    t.fillStyle = bg; t.fillRect(0, 0, Wd, Ht);
    // dark walnut grain
    const r = rng(7);
    t.globalAlpha = 0.05;
    for (let i = 0; i < 260; i++) {
      const y = r() * Ht; t.strokeStyle = r() < 0.5 ? '#000' : '#5a4330'; t.lineWidth = 0.5 + r() * 2.5;
      t.beginPath(); t.moveTo(0, y);
      for (let x = 0; x <= Wd; x += 60) t.lineTo(x, y + Math.sin(x * 0.004 + i) * 7 + (r() - 0.5) * 2);
      t.stroke();
    }
    t.globalAlpha = 1;
    // the plate's shadow on the table
    t.save(); t.shadowColor = 'rgba(0,0,0,0.75)'; t.shadowBlur = 40; t.shadowOffsetY = 18; t.fillStyle = '#000';
    t.fillRect(cx - P / 2 + 8, cy - P / 2 + 8, P - 16, P - 16); t.restore();
    // silk threads it hangs from, running up and away from the corner holes
    t.strokeStyle = 'rgba(235,225,205,0.16)'; t.lineWidth = 1;
    for (const [sx, sy] of [[-1, -1], [1, -1]]) {
      const [hx, hy] = toS(sx * 0.9, sy * 0.9);
      t.beginPath(); t.moveTo(hx, hy); t.lineTo(hx + sx * 60, 0); t.stroke();
    }
  }
  function paintBrass() {
    const S = Math.ceil(P * dpr);
    brass = document.createElement('canvas'); brass.width = S; brass.height = S;
    const b = brass.getContext('2d'); b.scale(dpr, dpr);
    const base = b.createLinearGradient(0, 0, P, P);
    base.addColorStop(0, '#a77c3c'); base.addColorStop(0.4, '#8d6630'); base.addColorStop(0.7, '#765224'); base.addColorStop(1, '#5c3e19');
    b.fillStyle = base; b.fillRect(0, 0, P, P);
    // brushed: many fine strokes across
    const r = rng(11);
    for (let i = 0; i < 1400; i++) {
      const y = r() * P; b.strokeStyle = r() < 0.5 ? 'rgba(255,240,200,0.07)' : 'rgba(70,40,10,0.06)';
      b.lineWidth = 0.4 + r() * 0.8; b.beginPath(); const x0 = r() * P * 0.6; b.moveTo(x0, y); b.lineTo(x0 + P * (0.2 + r() * 0.6), y + (r() - 0.5) * 1.2); b.stroke();
    }
    // a broad soft sheen from the lamp
    const sh = b.createRadialGradient(P * 0.3, P * 0.25, 10, P * 0.3, P * 0.25, P * 0.9);
    sh.addColorStop(0, 'rgba(255,226,170,0.16)'); sh.addColorStop(1, 'rgba(255,236,190,0)');
    b.fillStyle = sh; b.fillRect(0, 0, P, P);
    // edges: light on top/left, dark below/right
    b.lineWidth = 2;
    b.strokeStyle = 'rgba(255,238,195,0.55)'; b.beginPath(); b.moveTo(1, P - 1); b.lineTo(1, 1); b.lineTo(P - 1, 1); b.stroke();
    b.strokeStyle = 'rgba(60,35,10,0.7)'; b.beginPath(); b.moveTo(P - 1, 1); b.lineTo(P - 1, P - 1); b.lineTo(1, P - 1); b.stroke();
    // corner holes, threads tied through the top two
    for (const [hx, hy] of [[0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95]]) {
      b.fillStyle = 'rgba(30,18,8,0.85)'; b.beginPath(); b.arc(hx * P, hy * P, 3.2, 0, 7); b.fill();
      b.strokeStyle = 'rgba(255,235,190,0.35)'; b.lineWidth = 0.8; b.beginPath(); b.arc(hx * P, hy * P, 3.8, 3.3, 5.5); b.stroke();
    }
    for (const hx of [0.05, 0.95]) {
      b.strokeStyle = 'rgba(240,232,215,0.75)'; b.lineWidth = 1.1;
      b.beginPath(); b.moveTo(hx * P - 3, 0.05 * P - 2); b.quadraticCurveTo(hx * P, 0.05 * P - 7, hx * P + 3, 0.05 * P - 2); b.stroke();
    }
  }

  // ---- engravings: the still lines of a figure, in ink on paper ----
  function fieldOf(fg) {
    const r = W.fam_rep(fg.fam), t = W.fam_twin(fg.fam), a = W.mode_field(r) >> 2;
    const out = new Float32Array(16384);
    if (fg.diag) { const b = W.mode_field(t) >> 2; for (let i = 0; i < 16384; i++) out[i] = F32[a + i] + F32[b + i]; }
    else for (let i = 0; i < 16384; i++) out[i] = F32[a + i];
    return out;
  }
  function engrave(c, fg, blank, faint) {
    const S = c.width, e = c.getContext('2d');
    e.fillStyle = '#efe6d2'; e.fillRect(0, 0, S, S);
    const pad = S * 0.08, s = (S - 2 * pad) / 127;
    e.strokeStyle = 'rgba(58,42,24,0.75)'; e.lineWidth = Math.max(1, S / 120);
    e.strokeRect(pad, pad, S - 2 * pad, S - 2 * pad);
    if (blank) return;
    const f = fieldOf(fg);
    e.strokeStyle = faint ? 'rgba(58,42,24,0.32)' : '#3a2a18'; e.lineWidth = Math.max(1.1, S / 90); e.lineCap = 'round';
    e.beginPath();
    const at = (i, j) => f[j * 128 + i];
    const cross = (x1, y1, v1, x2, y2, v2) => { const t = v1 / (v1 - v2); return [pad + (x1 + (x2 - x1) * t) * s, pad + (y1 + (y2 - y1) * t) * s]; };
    for (let j = 0; j < 127; j++) for (let i = 0; i < 127; i++) {
      const a = at(i, j), b = at(i + 1, j), c2 = at(i + 1, j + 1), d = at(i, j + 1), pts = [];
      if ((a > 0) !== (b > 0)) pts.push(cross(i, j, a, i + 1, j, b));
      if ((b > 0) !== (c2 > 0)) pts.push(cross(i + 1, j, b, i + 1, j + 1, c2));
      if ((c2 > 0) !== (d > 0)) pts.push(cross(i + 1, j + 1, c2, i, j + 1, d));
      if ((d > 0) !== (a > 0)) pts.push(cross(i, j + 1, d, i, j, a));
      for (let k = 0; k + 1 < pts.length; k += 2) { e.moveTo(pts[k][0], pts[k][1]); e.lineTo(pts[k + 1][0], pts[k + 1][1]); }
    }
    e.stroke();
  }
  // your own sand, as it lay when the figure formed
  function sandShot(S) {
    const c = document.createElement('canvas'); c.width = c.height = S; const e = c.getContext('2d');
    e.drawImage(brass, 0, 0, S, S);
    e.fillStyle = 'rgba(40,25,8,0.35)'; e.fillRect(0, 0, S, S);
    e.fillStyle = 'rgba(248,238,215,0.9)';
    const n = W.grain_count(), k = S / 2;
    for (let i = 0; i < n; i++) e.fillRect(k + F32[GX + i] * k, k + F32[GY + i] * k, 1, 1);
    return c;
  }

  // ---- the book: every figure the plate can make; one of them is the one you're making ----
  const cards = $('cards'), tip = document.createElement('div'); tip.id = 'tip'; document.body.appendChild(tip);
  let target = -1, marks = null, showMarks = false;
  const hintCache = {};
  function marksFor(id) {
    if (!hintCache[id]) { W.hint(id); hintCache[id] = { b: [W.hint_bx(), W.hint_by()], f: W.hint_finger() ? [W.hint_fx(), W.hint_fy()] : null }; }
    return hintCache[id];
  }
  function setTarget(id) {
    target = id; W.set_target(id); dirty = true; showMarks = false; marks = id >= 0 ? marksFor(id) : null;
    save.target = id; store();
    for (const fg of FIGS) fg.el && fg.el.classList.toggle('making', fg.id === id);
    const fg = byId[id];
    if (fg) { engrave($('tEng'), fg, false); $('tName').innerHTML = 'Fig. ' + fg.n + (save.found[id] ? ' <i>(already made)</i>' : ''); $('making').style.display = ''; }
    else $('making').style.display = 'none';
    $('where').textContent = 'show me where';
  }
  function nextTarget() {
    const i = FIGS.findIndex((f) => f.id === target);
    for (let k = 1; k <= FIGS.length; k++) { const f = FIGS[(i + k) % FIGS.length]; if (!save.found[f.id]) return f.id; }
    return -1;
  }
  function buildBook() {
    cards.innerHTML = '';
    for (const fg of FIGS) {
      const d = document.createElement('div'); d.className = 'card'; fg.el = d;
      const c = document.createElement('canvas'); c.width = c.height = 108; d.appendChild(c); fg.cv = c;
      d.addEventListener('mouseenter', () => showTip(fg));
      d.addEventListener('mouseleave', () => (tip.style.display = 'none'));
      d.addEventListener('click', () => clickCard(fg));
      cards.appendChild(d);
      paintCard(fg);
    }
    count();
  }
  function paintCard(fg) {
    const got = !!save.found[fg.id];
    engrave(fg.cv, fg, false, !got);
    fg.el.classList.toggle('got', got);
  }
  function count() { $('count').textContent = Object.keys(save.found).length + ' of ' + FIGS.length + ' made'; }
  function note(hz) {
    const names = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    const m = 69 + 12 * Math.log2(hz / 440), r = Math.round(m), c = Math.round((m - r) * 100);
    return names[(r % 12 + 12) % 12] + (Math.floor(r / 12) - 1) + (c ? (c > 0 ? ' +' : ' −') + Math.abs(c) + '¢' : '');
  }
  function showTip(fg) {
    const r = fg.el.getBoundingClientRect();
    const got = save.found[fg.id];
    const h = got
      ? `<b>Fig. ${fg.n}</b>, made · ${Math.round(fg.hz)} Hz · ${note(fg.hz)}<br>click to see your sand`
      : `<b>Fig. ${fg.n}</b>, not made yet<br>${fg.id === target ? 'this is the one you\'re making' : 'click to make this one next'}`;
    tip.innerHTML = h; tip.style.display = 'block';
    tip.style.left = (r.right + 12) + 'px'; tip.style.top = (r.top - 4) + 'px';
  }
  function clickCard(fg) {
    if (save.found[fg.id]) showFound(fg, false);
    else setTarget(fg.id);
    showTip(fg);
  }
  $('where').addEventListener('click', () => {
    showMarks = !showMarks;
    $('where').textContent = showMarks ? 'hide the marks' : 'show me where';
  });

  // ---- made ----
  let foundTimer = 0;
  function showFound(fg, fresh, wasTarget) {
    engrave($('fEng'), fg, false);
    const sc = $('fSand').getContext('2d'); sc.clearRect(0, 0, 240, 240);
    const src = save.found[fg.id] && save.found[fg.id].sand;
    if (src) { const im = new Image(); im.onload = () => sc.drawImage(im, 0, 0, 240, 240); im.src = src; }
    const head = fresh ? (wasTarget ? 'Made: ' : 'Made, though not the one you were after: ') : '';
    $('fText').innerHTML = `${head}Fig. ${fg.n} · ${Math.round(fg.hz)} Hz · ${note(fg.hz)}<span class="sub">left, the figure in the book; right, your sand</span>`;
    $('found').classList.add('on');
    clearTimeout(foundTimer); foundTimer = setTimeout(() => $('found').classList.remove('on'), fresh ? 4500 : 6000);
  }
  $('found').addEventListener('click', () => $('found').classList.remove('on'));

  function onFigure(id) {
    const fg = byId[id]; if (!fg) return;
    if (save.found[id]) { if (lastFig !== id || !lastNew) { lastFig = id; lastNew = false; lastFigT = performance.now(); } return; }
    save.found[id] = { sand: sandShot(240).toDataURL('image/jpeg', 0.72), t: Date.now() };
    store(); paintCard(fg); count();
    Sound.found(fg.hz);
    const wasTarget = id === target;
    showFound(fg, true, wasTarget);
    lastFig = id; lastNew = true; lastFigT = performance.now();
    if (wasTarget) setTimeout(() => { if (target === id) setTarget(nextTarget()); }, 2600);
  }

  // ---- input ----
  const RIM_IN = 14, RIM_OUT = 46;
  function where(sx, sy) {
    const [x, y] = toP(sx, sy), m = Math.max(Math.abs(x), Math.abs(y)), px = (m - 1) * P / 2;
    if (px > -RIM_IN && px < RIM_OUT) {
      let bx, by; if (Math.abs(x) > Math.abs(y)) { bx = Math.sign(x); by = Math.max(-1, Math.min(1, y)); } else { by = Math.sign(y); bx = Math.max(-1, Math.min(1, x)); }
      return { kind: 'rim', x: bx, y: by };
    }
    if (m < 1) return { kind: 'plate', x, y };
    if (Math.abs(sx - dial.x) < 70 && sy > dial.top - 20 && sy < dial.bot + 20) return { kind: 'dial' };
    return { kind: 'none' };
  }
  const hzAtY = (sy) => LO * Math.pow(HI / LO, Math.max(0, Math.min(1, (dial.bot - sy) / (dial.bot - dial.top))));
  const yAtHz = (hz) => dial.bot - (Math.log(hz / LO) / Math.log(HI / LO)) * (dial.bot - dial.top);
  function setAim(hz) { aim = Math.max(LO, Math.min(HI, hz)); dirty = true; save.aim = aim; }

  cv.addEventListener('mousedown', (e) => {
    if (performance.now() < quietUntil) return;
    Sound.start();
    mouse.down = true; mouse.moved = 0;
    const w = where(e.clientX, e.clientY); mouse.on = w.kind;
    if (e.button === 2) return;
    if (w.kind === 'rim') { bowing = true; bow = { x: w.x, y: w.y }; dirty = true; }
    if (w.kind === 'dial') setAim(hzAtY(e.clientY));
  });
  addEventListener('mousemove', (e) => {
    mouse.moved += Math.abs(e.clientX - mouse.x) + Math.abs(e.clientY - mouse.y);
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (!mouse.down) return;
    if (bowing) {
      // keep bowing while sliding along the edge; the bow follows to the nearest edge point
      const [x, y] = toP(e.clientX, e.clientY);
      let bx, by; if (Math.abs(x) > Math.abs(y)) { bx = Math.sign(x); by = Math.max(-1, Math.min(1, y)); } else { by = Math.sign(y); bx = Math.max(-1, Math.min(1, x)); }
      if (Math.hypot(bx - bow.x, by - bow.y) > 0.004) { bow = { x: bx, y: by }; dirty = true; }
    }
    if (mouse.on === 'dial') setAim(hzAtY(e.clientY));
  });
  addEventListener('mouseup', (e) => {
    const w = where(e.clientX, e.clientY);
    if (mouse.on === 'plate' && w.kind === 'plate' && mouse.moved < 12 && e.button === 0) toggleFinger(w.x, w.y);
    if (mouse.on === 'plate' && e.button === 2) liftNearest(w.x, w.y);
    mouse.down = false; bowing = false; mouse.on = null;
  });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  function toggleFinger(x, y) {
    const r = 30 / (P / 2);
    const i = fingers.findIndex((f) => Math.hypot(f.x - x, f.y - y) < r);
    if (i >= 0) fingers.splice(i, 1);
    else { fingers.push({ x, y }); if (fingers.length > 2) fingers.shift(); }
    dirty = true;
  }
  function liftNearest(x, y) { if (!fingers.length) return; let bi = 0; fingers.forEach((f, i) => { if (Math.hypot(f.x - x, f.y - y) < Math.hypot(fingers[bi].x - x, fingers[bi].y - y)) bi = i; }); fingers.splice(bi, 1); dirty = true; }

  // the wheel aims the pitch: a notch is ten cents, quicker spins go further, shift is one cent
  let lastWheel = 0, spin = 0;
  addEventListener('wheel', (e) => {
    if (e.clientX < BOOKW) return;
    e.preventDefault();
    const now = performance.now();
    spin = now - lastWheel < 90 ? Math.min(spin + 1, 10) : 0; lastWheel = now;
    const d = e.deltaY || e.deltaX, mag = Math.min(3, Math.max(0.25, Math.abs(d) / (e.deltaMode === 1 ? 3 : 100)));
    const cents = e.shiftKey ? 1 * Math.min(1, mag) : 10 * mag * (1 + spin * 0.35);
    setAim(aim * Math.pow(2, -Math.sign(d) * cents / 1200));
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setAim(aim * Math.pow(2, (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 1 : 10) / 1200)); }
    if (e.key === 'r' || e.key === 'R') fresh();
    if (e.key === ' ' && !e.repeat) { e.preventDefault(); Sound.start(); bowing = true; dirty = true; }
  });
  addEventListener('keyup', (e) => { if (e.key === ' ') bowing = false; });

  function fresh() { W.sprinkle(9000); W.reset_found(); }
  $('fresh').addEventListener('click', fresh);
  $('lift').addEventListener('click', () => { fingers = []; dirty = true; });
  const muteLabel = () => ($('mute').textContent = Sound.muted ? 'sound off' : 'sound on');
  $('mute').addEventListener('click', () => { Sound.start(); Sound.setMuted(!Sound.muted); save.mute = Sound.muted; store(); muteLabel(); });
  muteLabel();
  let quietUntil = 0;
  $('begin').addEventListener('click', () => { Sound.start(); $('intro').classList.add('gone'); quietUntil = performance.now() + 900; });
  $('anyway').addEventListener('click', () => $('small').classList.add('dismissed'));
  if (Object.keys(save.found).length) $('intro').classList.add('gone');

  // ---- drawing ----
  // sand: written straight into pixels, a shadow under each grain and the grain above it
  let sandC = null, sandX = null, sandImg = null, sandPx = null, sandN = 0;
  function sandBuf() {
    sandN = Math.round(P);
    sandC = document.createElement('canvas'); sandC.width = sandC.height = sandN;
    sandX = sandC.getContext('2d'); sandImg = sandX.createImageData(sandN, sandN);
    sandPx = new Uint32Array(sandImg.data.buffer);
  }
  const TINT = [0xffd4eaf4, 0xffb4d6e6, 0xffe4f4fb];   // little-endian ABGR: pale quartz sand
  function drawSand() {
    if (!sandC || sandN !== Math.round(P)) sandBuf();
    const n = W.grain_count(), k = sandN / 2, N = sandN, px = sandPx;
    px.fill(0);
    for (let i = 0; i < n; i++) {
      const l = F32[GL + i], x = (k + F32[GX + i] * k) | 0, y = (k + F32[GY + i] * k) | 0;
      const sx = x + 1 + ((l * 2) | 0), sy = y + 1 + ((l * 3) | 0);
      if (sx >= 0 && sy >= 0 && sx < N - 1 && sy < N - 1) { const o = sy * N + sx; if (!px[o]) px[o] = 0x7a05192d; if (!px[o + 1]) px[o + 1] = 0x5a05192d; }
    }
    for (let i = 0; i < n; i++) {
      const l = F32[GL + i], x = (k + F32[GX + i] * k) | 0, y = ((k + F32[GY + i] * k) - l * 4) | 0;
      if (x >= 0 && y >= 0 && x < N - 1 && y < N - 1) { const o = y * N + x, c = TINT[i % 3]; px[o] = c; px[o + 1] = c; px[o + N] = c; }
    }
    sandX.putImageData(sandImg, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(sandC, cx - P / 2, cy - P / 2, P, P);
  }
  function drawFinger(x, y, ghost) {
    const [sx, sy] = toS(x, y);
    g.save(); g.translate(sx, sy);
    if (ghost) {
      g.setLineDash([3, 4]); g.strokeStyle = ghost; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(0, 0, 13, 16, 0, 0, 7); g.stroke(); g.restore(); return;
    }
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 10; g.shadowOffsetY = 5;
    const sk = g.createRadialGradient(-4, -5, 2, 0, 0, 17);
    sk.addColorStop(0, '#f1cbb2'); sk.addColorStop(0.7, '#d8a283'); sk.addColorStop(1, '#b77c62');
    g.fillStyle = sk; g.beginPath(); g.ellipse(0, 0, 13, 16, 0, 0, 7); g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(140,85,60,0.35)'; g.lineWidth = 0.7;
    for (let r = 3; r < 12; r += 2.4) { g.beginPath(); g.ellipse(0, 1, r * 0.8, r, 0, 3.6, 5.8); g.stroke(); }
    g.restore();
  }
  function drawBow(t, env) {
    const [sx, sy] = toS(bow.x, bow.y);
    // outward normal at this edge point
    let nx = 0, ny = 0; if (Math.abs(bow.x) >= Math.abs(bow.y)) nx = Math.sign(bow.x); else ny = Math.sign(bow.y);
    const tx = -ny, ty = nx;                      // along the edge
    const jit = Math.sin(t * 0.06) * 2.5 * (0.3 + env);
    const ax = sx + tx * (-120 + jit) + nx * 10, ay = sy + ty * (-120 + jit) + ny * 10;
    const bx = sx + tx * (150 + jit) + nx * 38, by = sy + ty * (150 + jit) + ny * 38;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 12; g.shadowOffsetY = 8;
    g.strokeStyle = 'rgba(244,238,224,0.9)'; g.lineWidth = 3;     // hair, touching the edge
    g.beginPath(); g.moveTo(ax - nx * 6, ay - ny * 6); g.lineTo(bx - nx * 4, by - ny * 4); g.stroke();
    g.strokeStyle = '#3b1f12'; g.lineWidth = 5; g.lineCap = 'round'; // the stick, a little further out
    g.beginPath(); g.moveTo(ax + nx * 6, ay + ny * 6); g.lineTo(bx + nx * 10, by + ny * 10); g.stroke();
    g.fillStyle = '#1a0f09'; g.fillRect(bx + nx * 4 - 8, by + ny * 4 - 8, 16, 16);   // the frog
    g.restore();
  }
  function drawDial(now) {
    const x = dial.x;
    g.save();
    g.strokeStyle = 'rgba(232,215,180,0.35)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, dial.top); g.lineTo(x, dial.bot); g.stroke();
    // a tick per semitone, the Cs named
    g.font = '12px Georgia'; g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let m = Math.ceil(69 + 12 * Math.log2(LO / 440)); ; m++) {
      const hz = 440 * Math.pow(2, (m - 69) / 12); if (hz > HI) break;
      const y = yAtHz(hz), c = m % 12 === 0;
      g.strokeStyle = c ? 'rgba(232,215,180,0.6)' : 'rgba(232,215,180,0.22)';
      g.beginPath(); g.moveTo(x - (c ? 12 : 6), y); g.lineTo(x, y); g.stroke();
      if (c) { g.fillStyle = 'rgba(232,215,180,0.55)'; g.fillText('C' + (m / 12 - 1), x - 16, y); }
    }
    g.textAlign = 'left';
    for (const hz of [200, 500, 1000, 2000, 3000]) { g.fillStyle = 'rgba(232,215,180,0.35)'; g.fillText(hz >= 1000 ? hz / 1000 + 'k' : hz, x + 10, yAtHz(hz)); }
    // the figures you've found, as small ink dots by their pitch
    for (const fg of FIGS) if (save.found[fg.id]) {
      g.fillStyle = 'rgba(240,225,190,0.8)'; g.beginPath(); g.arc(x + (fg.diag ? 5 : -1), yAtHz(fg.hz), 2.2, 0, 7); g.fill();
    }
    // a hint's pitch
    if (marks && showMarks) {
      const fg = byId[target], y = yAtHz(fg.hz), p = 0.5 + 0.5 * Math.sin(now / 300);
      g.strokeStyle = `rgba(255,215,150,${0.4 + 0.4 * p})`; g.lineWidth = 2; g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 34, y); g.stroke(); g.setLineDash([]);
    }
    // where you're aiming, and where the plate is actually singing
    const ya = yAtHz(aim);
    g.fillStyle = '#d8b06a'; g.beginPath(); g.moveTo(x - 20, ya); g.lineTo(x - 34, ya - 7); g.lineTo(x - 34, ya + 7); g.closePath(); g.fill();
    g.strokeStyle = '#d8b06a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 20, ya); g.lineTo(x + 6, ya); g.stroke();
    g.font = '14px Georgia'; g.textAlign = 'right'; g.fillStyle = 'rgba(240,226,200,0.85)';
    g.fillText(Math.round(aim) + ' Hz', x - 40, ya - 1);
    g.font = '12px Georgia'; g.fillStyle = 'rgba(240,226,200,0.5)'; g.fillText(note(aim), x - 40, ya + 15);
    const env = W.env();
    if (env > 0.03 && W.captured() >= 0) {
      const ys = yAtHz(W.singing() * HZ);
      g.strokeStyle = `rgba(255,236,190,${Math.min(1, env * 1.2)})`; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(x - 8, ys); g.lineTo(x + 8, ys); g.stroke();
      g.lineWidth = 1; g.strokeStyle = `rgba(255,236,190,${0.4 * env})`;
      g.beginPath(); g.moveTo(x + 6, ya); g.quadraticCurveTo(x + 22, (ya + ys) / 2, x + 8, ys); g.stroke();
    }
    g.font = '12px Georgia'; g.textAlign = 'center'; g.fillStyle = 'rgba(232,215,180,0.4)';
    g.fillText('pitch', x, dial.bot + 26);
    g.restore();
  }

  // ---- what the plate is telling you ----
  function whisper(now) {
    const gd = W.guide(), m = !!(marks && marks.f);
    const T = {
      1: W.progress() > 0.05 ? 'a figure is forming…' : 'the plate is singing',
      2: 'twin voices, unevenly mixed: bow nearer a corner, or nearer the middle of a side',
      3: 'two voices at once: move the bow, or rest a fingertip where one of them moves',
      4: 'the bow only scratches here',
      10: 'the plate is singing a different figure: aim the pitch higher (scroll up)',
      11: 'the plate is singing a different figure: aim the pitch lower (scroll down)',
      20: 'the bow only scratches: no voice here. Aim the pitch higher (scroll up)',
      21: 'the bow only scratches: no voice here. Aim the pitch lower (scroll down)',
      12: 'that\'s the right note. For this figure, bow nearer a corner',
      13: 'that\'s the right note. For this figure, bow nearer the middle of a side',
      14: 'right note, but another voice sings along: ' + (m ? 'rest a fingertip on the dashed ring' : 'bow at the glowing mark'),
      15: W.progress() > 0.05 ? 'that\'s it: keep bowing while the sand settles…' : 'that\'s the note: keep bowing',
      16: 'the right note is near, but another voice answers louder from here: bow at the glowing mark' + (m ? ', fingertip on the ring' : ''),
    };
    let t = T[gd] || '';
    if (lastFig >= 0 && W.figure() === lastFig && (gd === 15 || gd === 1) && lastFig !== target) t = 'Fig. ' + byId[lastFig].n + (lastNew ? ', drawn in sand' : ', already in the book');
    if (!t && !bowing && W.env() < 0.05) {
      const w = where(mouse.x, mouse.y);
      if (w.kind === 'rim') t = 'press and hold here to bow';
      else if (w.kind === 'plate') t = 'click to rest a fingertip here';
      else if (w.kind === 'dial') t = 'drag, or scroll anywhere, to aim the pitch';
      else if (target >= 0 && !save.found[target]) t = 'bow the plate until its sand draws Fig. ' + byId[target].n;
    }
    const el = $('whisper'); if (el.textContent !== t) el.textContent = t;
  }

  // ---- the loop ----
  let last = performance.now();
  const dbg = (window.__still = { ms: 0, W });
  function frame(now) { frameOnce(now); requestAnimationFrame(frame); }
  function frameOnce(now) {
    const t0 = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (dirty) {
      W.set_pitch(aim / HZ); W.set_bow(bow.x, bow.y);
      for (let i = 0; i < 2; i++) { const f = fingers[i]; W.set_finger(i, f ? f.x : 0, f ? f.y : 0, f ? 1 : 0); }
      W.solve(); dirty = false;
    }
    const hops = W.step(dt, bowing ? 1 : 0);
    const r = W.check(dt);
    if (r >= 0) onFigure(r);
    Sound.update({ bowing, captured: W.captured() >= 0, hz: W.singing() * HZ, env: W.env(), hops, grains: W.grain_count() });

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.drawImage(table, 0, 0, Wd, Ht);
    g.drawImage(brass, cx - P / 2, cy - P / 2, P, P);
    drawSand();
    for (const f of fingers) drawFinger(f.x, f.y);
    const gd = W.guide();
    if (marks && (gd === 14 || gd === 16)) showMarks = true;   // stuck on a rival: the plate shows you
    if (marks && showMarks) {
      const p = 0.5 + 0.5 * Math.sin(now / 280);
      const [hx, hy] = toS(marks.b[0], marks.b[1]);
      g.strokeStyle = `rgba(255,220,150,${0.5 + 0.5 * p})`; g.lineWidth = 2.5;
      g.beginPath(); g.arc(hx, hy, 12 + 4 * p, 0, 7); g.stroke();
      if (marks.f) drawFinger(marks.f[0], marks.f[1], `rgba(255,220,150,${0.5 + 0.5 * p})`);
    }
    // where the mouse would act
    if (!mouse.down) {
      const w = where(mouse.x, mouse.y);
      if (w.kind === 'rim') { const [sx, sy] = toS(w.x, w.y); g.strokeStyle = 'rgba(255,240,210,0.55)'; g.lineWidth = 1.5; g.beginPath(); g.arc(sx, sy, 9, 0, 7); g.stroke(); }
    }
    if (bowing && !save.bowed) { save.bowed = 1; store(); }
    if (!save.bowed && !bowing) {
      const p = 0.5 + 0.5 * Math.sin(now / 260), [ex, ey] = toS(1, 0.1);
      g.strokeStyle = `rgba(255,230,180,${0.4 + 0.5 * p})`; g.lineWidth = 2;
      g.beginPath(); g.arc(ex, ey, 10 + 5 * p, 0, 7); g.stroke();
      g.font = 'italic 15px Georgia'; g.textAlign = 'left'; g.fillStyle = 'rgba(255,236,200,0.9)';
      g.fillText('press and hold here', ex + 24, ey + 5);
    }
    if (bowing || W.env() > 0.02) drawBow(now, W.env());
    // a fine rule under the plate fills as a figure settles
    const pr = W.progress();
    if (pr > 0.01) { g.fillStyle = 'rgba(255,236,190,0.7)'; g.fillRect(cx - P / 2, cy + P / 2 + 18, P * pr, 2); }
    drawDial(now);
    whisper(now);
    dbg.ms = dbg.ms * 0.9 + (performance.now() - t0) * 0.1;
  }

  // for testing in a hidden window: advance n frames by hand
  dbg.tick = (n) => { let t = last; for (let i = 0; i < n; i++) { t += 1000 / 60; frameOnce(t); } };
  addEventListener('resize', () => { resize(); });
  resize();
  buildBook();
  setTarget(save.target != null && byId[save.target] && !save.found[save.target] ? save.target : nextTarget());
  requestAnimationFrame(frame);
})();
