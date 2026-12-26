// Carriage: the painted top of the toy train's board: flock, fields, a road, a pond, and the ballast under the track; and
// where the track goes on it (trackAt), which the toy itself runs by. The picture is a big one, a hundred thousand dabs, so
// it isn't painted till you're a few cars off (boardPicture, below), and then by a worker, this same file again, so the
// train doesn't stutter. Nothing here needs three.js.
export const LOOP = { r: 0.405, a: 0.43 };              // the track: two half circles of radius r, their middles 2a apart
LOOP.len = 2 * Math.PI * LOOP.r + 4 * LOOP.a;
export const BW = 0.92, BL = 1.77;                      // the board, in metres on the table
const W = 3072, HH = Math.round(W * BW / BL), FLOCK = 90000, BALLAST = 24000;

// where the track is, and which way it runs, s metres round from the start of the aisle side (clockwise from above)
export function trackAt(s, out) {
  const { r, a, len } = LOOP, arc = Math.PI * r; s = ((s % len) + len) % len;
  if (s < 2 * a) { out.x = -r; out.z = a - s; return out; }
  if ((s -= 2 * a) < arc) { const q = s / r; out.x = -r * Math.cos(q); out.z = -a - r * Math.sin(q); return out; }
  if ((s -= arc) < 2 * a) { out.x = r; out.z = -a + s; return out; }
  const q = (s - 2 * a) / r; out.x = r * Math.cos(q); out.z = a + r * Math.sin(q); return out;
}
// numbers that look like chance and are the same every time. skip: how many of them somebody else has had already
const STEP = 0x6d2b79f5;
export const rng = (s, skip = 0) => {
  s = (s + Math.imul(skip, STEP)) | 0;
  return () => {
    s = (s + STEP) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// the trees and sheep go on with the numbers the paint leaves off at: three for each dab of flock, four for each stone
export const SEED = 5, USED = FLOCK * 3 + BALLAST * 4;

// canvas across = along the table
function paint(g) {
  const r = rng(SEED), px = W / BL, X = (z) => (z + BL / 2) * px, Y = (x) => (BW / 2 - x) * px;
  g.fillStyle = '#687a42'; g.fillRect(0, 0, W, HH);
  const field = (z, x, w, h, a, col, rows) => {
    g.save(); g.translate(X(z), Y(x)); g.rotate(a); g.fillStyle = col; g.fillRect(-w * px / 2, -h * px / 2, w * px, h * px);
    g.globalAlpha = 0.25; g.fillStyle = '#3a3a18';
    if (rows) for (let i = 0; i < rows; i++) g.fillRect(-w * px / 2, (-0.5 + i / rows) * h * px, w * px, 3);
    g.globalAlpha = 1; g.restore();
  };
  field(0.33, -0.16, 0.24, 0.2, 0.08, '#b59a45', 12); field(0.5, 0.15, 0.2, 0.22, -0.1, '#7b8f3e', 9);
  field(0.24, 0.17, 0.2, 0.18, 0.05, '#8a6a42', 11); field(-0.12, 0.26, 0.26, 0.13, 0, '#94a04a', 7);
  g.strokeStyle = '#a99a7c'; g.lineCap = 'round'; g.lineWidth = 0.022 * px; g.beginPath(); g.moveTo(X(0.02), Y(-BW / 2));
  g.quadraticCurveTo(X(0.06), Y(-0.1), X(-0.06), Y(0.02)); g.quadraticCurveTo(X(-0.2), Y(0.14), X(-0.05), Y(BW / 2));
  g.stroke(); g.beginPath(); g.moveTo(X(-0.06), Y(0.02)); g.quadraticCurveTo(X(0.2), Y(-0.02), X(0.62), Y(0.0)); g.stroke();
  g.fillStyle = '#39697a'; g.strokeStyle = '#8f8a5a'; g.lineWidth = 9; g.beginPath();
  g.ellipse(X(0.66), Y(0.03), 0.085 * px, 0.12 * px, 0.3, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < FLOCK; i++) {
    g.fillStyle = ['rgba(40,60,20,.2)', 'rgba(170,180,90,.17)', 'rgba(20,30,10,.14)'][i % 3]; const s = 1 + r() * 1.4; g.fillRect(r() * W, r() * HH, s, s);
  }
  // ballast and sleepers
  const p = { x: 0, z: 0 },
    ring = (w, col) => {
      g.strokeStyle = col; g.lineWidth = w * px; g.lineCap = 'butt'; g.beginPath();
      for (let i = 0; i <= 200; i++) { trackAt(i / 200 * LOOP.len, p); g.lineTo(X(p.z), Y(p.x)); }
      g.stroke();
    };
  ring(0.03, '#6f675c'); ring(0.026, '#8b8273');
  for (let i = 0; i < BALLAST; i++) {
    trackAt(r() * LOOP.len, p); g.fillStyle = r() > 0.5 ? 'rgba(50,45,38,.38)' : 'rgba(190,180,160,.38)';
    g.fillRect(X(p.z) + (r() - 0.5) * 0.026 * px, Y(p.x) + (r() - 0.5) * 0.026 * px, 1.4, 1.4);
  }
}

// ---------- the worker ----------
// (painted upside down, because a picture sent like this can't be turned over on its way to the graphics card)
if (typeof WorkerGlobalScope !== 'undefined') {
  self.onmessage = () => {
    try {
      const c = new OffscreenCanvas(W, HH), g = c.getContext('2d', { willReadFrequently: true });
      g.translate(0, HH); g.scale(1, -1); paint(g); const im = c.transferToImageBitmap(); self.postMessage({ im }, [im]);
    } catch (e) { self.postMessage({ error: String(e) }); }
  };
}

// ---------- when it's painted ----------
// map: the board's texture, empty till then. ready(map): called once there's a picture in it.
// start(): have the worker do it. finish(): it's about to be seen, so if the worker hasn't sent it yet, do it here and now
export function boardPicture(map, ready) {
  let done = false, worker = null, tried = false;
  const stop = () => { if (worker) worker.terminate(); worker = null; };
  function put(picture, flipY) { stop(); done = true; map.image = picture; map.flipY = flipY; map.needsUpdate = true; ready(map); }
  return {
    get done() { return done; },
    start() {
      if (done || tried) return; tried = true;
      try { worker = new Worker(new URL('./toy-paint.js', import.meta.url), { type: 'module' }); } catch (e) { return; }
      worker.onerror = stop;
      worker.onmessage = ({ data }) => { if (data.im && !done) put(data.im, false); else stop(); };
      worker.postMessage(0);
    },
    finish() {
      if (done) return;
      const c = document.createElement('canvas'); c.width = W; c.height = HH; paint(c.getContext('2d')); put(c, true);
    },
    // (the graphics card has lost everything it was holding: it wants painting again)
    lost() { done = tried = false; stop(); },
  };
}
