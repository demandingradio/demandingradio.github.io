/* Crease — drawing the paper.
 * Everything is drawn in "cell" units through a view {cx, cy, cell, ox, oy}:
 * screen = (world - c) * cell + o, where o is the canvas centre of the board.
 */
(function () {
  'use strict';
  const C = window.Crease;

  const COLOURS = {
    c: '#efe5cf', // cream
    w: '#faf6ec', // white
    i: '#33507f', // indigo
    v: '#d65b3f', // vermilion
    o: '#e2a63c', // ochre
    s: '#86a171', // sage
    p: '#7d4e70', // plum
    k: '#34302b', // ink
    r: '#eaa49c', // rose
    t: '#3f8b86', // teal
    // vellum (see-through) and the colours it mixes into
    R: '#d65b3f', Y: '#eec84a', B: '#5487c4',
    y: '#eec84a', b: '#5487c4', n: '#ea8a3a', g: '#73a557',
  };

  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const RGB = {};
  for (const k in COLOURS) RGB[k] = hex(COLOURS[k]);
  function shade(ch, f) {
    // f > 0 lightens toward white, f < 0 darkens toward deep brown
    const [r, g, b] = RGB[ch] || [200, 0, 200];
    const t = f >= 0 ? [255, 252, 244] : [40, 28, 18];
    const a = Math.min(1, Math.abs(f));
    return `rgb(${(r + (t[0] - r) * a) | 0},${(g + (t[1] - g) * a) | 0},${(b + (t[2] - b) * a) | 0})`;
  }

  /* ---------- paper grain (one tile, reused) ---------- */
  let grain = null;
  function grainPattern(ctx) {
    if (grain) return grain;
    const n = 128, cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const g = cv.getContext('2d');
    const img = g.createImageData(n, n);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n * n; i++) {
      const fibre = Math.sin((i % n) * 0.9 + Math.floor(i / n) * 0.13) * 0.5 + 0.5;
      const v = rnd() * 0.75 + fibre * 0.25;
      const d = v > 0.5 ? 255 : 0;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = d;
      img.data[i * 4 + 3] = Math.abs(v - 0.5) * 34;
    }
    g.putImageData(img, 0, 0);
    grain = ctx.createPattern(cv, 'repeat');
    return grain;
  }

  /* ---------- view ---------- */
  function toScreen(v, x, y) { return [(x - v.cx) * v.cell + v.ox, (y - v.cy) * v.cell + v.oy]; }
  function toWorld(v, sx, sy) { return [(sx - v.ox) / v.cell + v.cx, (sy - v.oy) / v.cell + v.cy]; }

  /* ---------- 3D for a lifting flap ----------
   * A flap point at world (x,y) rotates about the crease by theta.
   * Returns screen coords after a gentle perspective from above. */
  function flapPoint(v, move, theta, x, y) {
    const H = 14; // camera height in cells
    let u, w;
    if (move.axis === 'x') { u = x; w = y; } else { u = y; w = x; }
    const c = move.line;
    const d = u - c;
    const u2 = c + d * Math.cos(theta);
    const z = Math.abs(d) * Math.sin(theta);
    const k = H / (H - Math.min(z, H - 1));
    let wx, wy;
    if (move.axis === 'x') { wx = u2; wy = w; } else { wx = w; wy = u2; }
    // perspective about the view centre
    wx = v.cx + (wx - v.cx) * k;
    wy = v.cy + (wy - v.cy) * k;
    return toScreen(v, wx, wy);
  }

  function quad(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  /* ---------- the table ---------- */
  function drawTable(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    return;
    const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    g.addColorStop(0, '#d9cdb5');
    g.addColorStop(1, '#bfae90');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = grainPattern(ctx);
    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  // vellum catches the light: a soft diagonal sheen, and faint fibres
  function vellumSheen(ctx, sx, sy, cs, x, y) {
    const g = ctx.createLinearGradient(sx, sy, sx + cs, sy + cs);
    const ph = ((x + y) % 3) / 3;
    g.addColorStop(0, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.35 + ph * 0.2, 'rgba(255,255,255,0.24)');
    g.addColorStop(0.55 + ph * 0.2, 'rgba(255,255,255,0.04)');
    g.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx, sy, cs + 0.5, cs + 0.5);
  }

  /* ---------- flat paper ---------- */
  // cells: Map key → stack. skip: optional Set of keys not to draw.
  function drawFlat(ctx, v, state, skip) {
    const cs = v.cell;
    const occ = [];
    for (const [k, st] of state.cells) {
      if (!st.length || (skip && skip.has(k))) continue;
      const [x, y] = C.P(k);
      occ.push([x, y, st]);
    }
    if (!occ.length) return;

    // soft shadow beneath the whole footprint
    ctx.save();
    ctx.shadowColor = 'rgba(60,40,20,0.32)';
    ctx.shadowBlur = cs * 0.35;
    ctx.shadowOffsetY = cs * 0.08;
    ctx.fillStyle = '#000';
    for (const [x, y] of occ) {
      const [sx, sy] = toScreen(v, x, y);
      ctx.fillRect(sx, sy, cs + 0.5, cs + 0.5);
    }
    ctx.restore();

    // faces
    for (const [x, y, st] of occ) {
      const [sx, sy] = toScreen(v, x, y);
      const ch = C.see(st);
      // thicker stacks catch a touch more light
      ctx.fillStyle = shade(ch, Math.min(0.06, (st.length - 1) * 0.02));
      ctx.fillRect(sx, sy, cs + 0.5, cs + 0.5);
      if (C.isVellum(st[st.length - 1][0])) vellumSheen(ctx, sx, sy, cs, x, y);
    }
    // grain over the paper only
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of occ) { const [sx, sy] = toScreen(v, x, y); ctx.rect(sx, sy, cs + 0.5, cs + 0.5); }
    ctx.clip();
    ctx.fillStyle = grainPattern(ctx);
    ctx.globalAlpha = 0.7;
    ctx.fillRect(-9999, -9999, 99999, 99999);
    ctx.globalAlpha = 1;

    // creases between cells, and fold edges where stack depth changes
    ctx.lineWidth = Math.max(1, cs * 0.022);
    for (const [x, y, st] of occ) {
      const [sx, sy] = toScreen(v, x, y);
      const right = state.cells.get(C.K(x + 1, y));
      const down = state.cells.get(C.K(x, y + 1));
      if (right && right.length && !(skip && skip.has(C.K(x + 1, y)))) {
        const edge = right.length !== st.length;
        ctx.strokeStyle = edge ? 'rgba(50,30,10,0.30)' : 'rgba(50,30,10,0.10)';
        ctx.beginPath(); ctx.moveTo(sx + cs, sy); ctx.lineTo(sx + cs, sy + cs); ctx.stroke();
      }
      if (down && down.length && !(skip && skip.has(C.K(x, y + 1)))) {
        const edge = down.length !== st.length;
        ctx.strokeStyle = edge ? 'rgba(50,30,10,0.30)' : 'rgba(50,30,10,0.10)';
        ctx.beginPath(); ctx.moveTo(sx, sy + cs); ctx.lineTo(sx + cs, sy + cs); ctx.stroke();
      }
    }
    ctx.restore();

    // outer edge: a crisp hairline + lit top edge
    ctx.strokeStyle = 'rgba(70,45,20,0.35)';
    ctx.lineWidth = 1;
    for (const [x, y] of occ) {
      const [sx, sy] = toScreen(v, x, y);
      const has = (dx, dy) => { const s = state.cells.get(C.K(x + dx, y + dy)); return s && s.length && !(skip && skip.has(C.K(x + dx, y + dy))); };
      ctx.beginPath();
      if (!has(0, -1)) { ctx.moveTo(sx, sy + 0.5); ctx.lineTo(sx + cs, sy + 0.5); }
      if (!has(0, 1)) { ctx.moveTo(sx, sy + cs); ctx.lineTo(sx + cs, sy + cs); }
      if (!has(-1, 0)) { ctx.moveTo(sx + 0.5, sy); ctx.lineTo(sx + 0.5, sy + cs); }
      if (!has(1, 0)) { ctx.moveTo(sx + cs, sy); ctx.lineTo(sx + cs, sy + cs); }
      ctx.stroke();
    }
  }

  function drawStones(ctx, v, stones, wobble) {
    for (const k of stones) {
      const [x, y] = C.P(k);
      let [sx, sy] = toScreen(v, x + 0.5, y + 0.5);
      const w = wobble && wobble.key === k ? Math.sin(wobble.t * 40) * wobble.amp * v.cell * 0.06 : 0;
      sx += w;
      const r = v.cell * 0.3;
      ctx.save();
      ctx.shadowColor = 'rgba(30,20,10,0.45)';
      ctx.shadowBlur = r * 0.6;
      ctx.shadowOffsetY = r * 0.25;
      const g = ctx.createRadialGradient(sx - r * 0.35, sy - r * 0.4, r * 0.1, sx, sy, r * 1.1);
      g.addColorStop(0, '#9b958c');
      g.addColorStop(0.6, '#6d675f');
      g.addColorStop(1, '#4b463f');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 1.08, r * 0.92, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ---------- a lifting flap ---------- */
  function drawFlap(ctx, v, state, move, theta) {
    const flap = [];
    for (const [k, st] of state.cells) {
      if (!st.length) continue;
      const [x, y] = C.P(k);
      if (C.onFlap(move.axis, move.line, move.side, x, y)) flap.push([x, y, st]);
    }
    const ct = Math.cos(theta), sn = Math.sin(theta);

    // shadow cast on the table/paper beneath, falling away from the light
    if (sn > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(50,30,10,${0.22 * sn})`;
      ctx.filter = `blur(${Math.max(1, v.cell * 0.12 * sn)}px)`;
      for (const [x, y] of flap) {
        const pts = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(([px, py]) => {
          const s = flapPoint(v, move, theta * 0.85, px, py);
          return [s[0] + v.cell * 0.18 * sn, s[1] + v.cell * 0.28 * sn];
        });
        quad(ctx, pts); ctx.fill();
      }
      ctx.restore();
    }

    // faces: showing the top layer's up side until past vertical, then the bottom layer's down side
    const showBack = ct < 0;
    // light from top-left: a lifting flap brightens, then the turned-over face darkens slightly
    const light = showBack ? -0.18 * sn : 0.10 * sn - (move.side < 0 ? 0.08 : 0) * sn;
    for (const [x, y, st] of flap) {
      const ch = showBack ? C.seeUnder(st) : C.see(st);
      ctx.globalAlpha = C.allVellum(st) ? 0.74 : 1;
      const pts = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(([px, py]) => flapPoint(v, move, theta, px, py));
      ctx.fillStyle = shade(ch, light);
      quad(ctx, pts); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(50,30,10,0.13)';
      ctx.lineWidth = Math.max(1, v.cell * 0.02);
      ctx.stroke();
    }
    // grain over flap
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of flap) {
      const pts = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(([px, py]) => flapPoint(v, move, theta, px, py));
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
    }
    ctx.clip();
    ctx.fillStyle = grainPattern(ctx);
    ctx.globalAlpha = 0.6;
    ctx.fillRect(-9999, -9999, 99999, 99999);
    ctx.restore();
  }

  // The crease line while choosing a fold.
  function drawCrease(ctx, v, state, move, ok, alpha) {
    const b = C.bounds(state);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = ok ? 'rgba(40,30,20,0.55)' : 'rgba(190,50,30,0.8)';
    ctx.lineWidth = Math.max(1.5, v.cell * 0.035);
    ctx.setLineDash([v.cell * 0.12, v.cell * 0.1]);
    ctx.beginPath();
    if (move.axis === 'x') {
      const [a0, a1] = [toScreen(v, move.line, b.y0 - 0.35), toScreen(v, move.line, b.y1 + 1.35)];
      ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]);
    } else {
      const [a0, a1] = [toScreen(v, b.x0 - 0.35, move.line), toScreen(v, b.x1 + 1.35, move.line)];
      ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- a whole scene ---------- */
  // anim: {move, theta, ok} or null
  function scene(ctx, w, h, v, state, anim, extras) {
    extras = extras || {};
    drawTable(ctx, w, h);
    if (anim && anim.move && anim.ok !== false && anim.theta > 0.001) {
      const skip = new Set();
      for (const k of state.cells.keys()) {
        const [x, y] = C.P(k);
        if (C.onFlap(anim.move.axis, anim.move.line, anim.move.side, x, y)) skip.add(k);
      }
      drawFlat(ctx, v, state, skip);
      drawStones(ctx, v, state.stones, extras.wobble);
      drawFlap(ctx, v, state, anim.move, anim.theta);
    } else {
      drawFlat(ctx, v, state);
      drawStones(ctx, v, state.stones, extras.wobble);
    }
    if (anim && anim.move && anim.showCrease) drawCrease(ctx, v, state, anim.move, anim.ok !== false, anim.creaseAlpha == null ? 1 : anim.creaseAlpha);
  }

  /* ---------- small target picture (DOM canvas) ---------- */
  function drawTarget(cv, rows, opts) {
    opts = opts || {};
    const dpr = window.devicePixelRatio || 1;
    const W = cv.clientWidth || +cv.getAttribute('width'), H = cv.clientHeight || +cv.getAttribute('height');
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const h = rows.length, w = rows[0].length;
    const pad = opts.pad == null ? 6 : opts.pad;
    const cs = Math.min((W - pad * 2) / w, (H - pad * 2) / h, opts.maxCell || 999);
    const ox = (W - cs * w) / 2, oy = (H - cs * h) / 2;
    g.save();
    g.shadowColor = 'rgba(60,40,20,0.3)';
    g.shadowBlur = cs * 0.3;
    g.shadowOffsetY = cs * 0.06;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (ch === '.') continue;
      g.fillStyle = '#000';
      g.fillRect(ox + x * cs, oy + y * cs, cs + 0.5, cs + 0.5);
    }
    g.restore();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (ch === '.') continue;
      g.fillStyle = COLOURS[ch] || '#f0f';
      g.fillRect(ox + x * cs, oy + y * cs, cs + 0.5, cs + 0.5);
    }
    g.strokeStyle = 'rgba(50,30,10,0.12)';
    g.lineWidth = 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (rows[y][x] === '.') continue;
      g.strokeRect(ox + x * cs + 0.5, oy + y * cs + 0.5, cs - 1, cs - 1);
    }
    if (opts.stones) {
      g.fillStyle = '#5d574f';
      for (const [x, y] of opts.stones) {
        g.beginPath(); g.ellipse(ox + (x + 0.5) * cs, oy + (y + 0.5) * cs, cs * 0.28, cs * 0.24, 0.3, 0, 7); g.fill();
      }
    }
  }

  // the table grain as an image, for the page background
  function grainURL() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 160;
    const g = cv.getContext('2d');
    g.fillStyle = grainPattern(g); g.fillRect(0, 0, 160, 160);
    return cv.toDataURL();
  }

  window.CreaseDraw = { grainURL, COLOURS, shade, scene, toScreen, toWorld, drawTarget, drawCrease };
})();
