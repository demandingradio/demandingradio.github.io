/* Glass — the bench: drawing the table, the light and the pieces, and the hands that move them. */
(function () {
  'use strict';
  const O = window.Optics, TW = 1280, TH = 720, TOP = 70, TRAY = 118;
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), g = cv.getContext('2d');
  const rc = document.createElement('canvas'), rg = rc.getContext('2d');      // the light as traced
  const lc = document.createElement('canvas'), lg = lc.getContext('2d');      // the light, tone-mapped
  const gc = document.createElement('canvas'), gg = gc.getContext('2d');      // the light, blurred small
  const bc = document.createElement('canvas'), bg = bc.getContext('2d');      // the breadboard
  let W = 0, H = 0, DPR = 1, SC = 1, OX = 0, OY = 0;

  /* ---------- saving ---------- */
  const KEY = 'glass_v1';
  let save = { solved: {}, work: {}, mute: false };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private window */ } };
  Sound.muted = save.mute;

  /* ---------- state ---------- */
  let plate = null, pieces = [], tray = {}, sources = [], light = null, results = [], dirty = true;
  let hintLevel = 0, opening = false, hover = null, drag = null, mouse = { x: -1, y: -1, tx: -1, ty: -1 }, solvedAt = 0, wasOk = [], t0 = performance.now();
  const free = () => plate && plate.free;

  /* ---------- sizes ---------- */
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    SC = Math.min((W - 48) / TW, (H - TOP - TRAY - 16) / TH);
    OX = (W - TW * SC) / 2; OY = TOP + (H - TOP - TRAY - TH * SC) / 2;
    lc.width = rc.width = Math.ceil(TW * SC * DPR); lc.height = rc.height = Math.ceil(TH * SC * DPR);
    gc.width = Math.ceil(lc.width / 4); gc.height = Math.ceil(lc.height / 4);
    paintBoard(); dirty = true;
  }
  const toT = (x, y) => [(x - OX) / SC, (y - OY) / SC];

  function paintBoard() {
    bc.width = lc.width; bc.height = lc.height;
    const s = SC * DPR;
    bg.setTransform(s, 0, 0, s, 0, 0);
    const gr = bg.createLinearGradient(0, 0, TW, TH);
    gr.addColorStop(0, '#202326'); gr.addColorStop(0.5, '#1a1c1f'); gr.addColorStop(1, '#151719');
    bg.fillStyle = gr; bg.fillRect(0, 0, TW, TH);
    // brushed aluminium, anodised black: faint horizontal grain
    let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    bg.globalAlpha = 0.035;
    for (let i = 0; i < 900; i++) { const y = rnd() * TH; bg.fillStyle = rnd() < 0.5 ? '#fff' : '#000'; bg.fillRect(0, y, TW, 0.6); }
    bg.globalAlpha = 1;
    // the tapped holes, every 25 mm
    for (let y = 22.5; y < TH; y += 25) for (let x = 15; x < TW; x += 25) {
      bg.beginPath(); bg.arc(x, y, 2.9, 0, 7); bg.fillStyle = '#0b0c0d'; bg.fill();
      bg.beginPath(); bg.arc(x, y + 0.7, 2.9, 0.15 * Math.PI, 0.85 * Math.PI); bg.strokeStyle = 'rgba(255,255,255,0.07)'; bg.lineWidth = 0.8; bg.stroke();
    }
    const v = bg.createRadialGradient(TW * 0.45, TH * 0.4, TH * 0.2, TW / 2, TH / 2, TW * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
    bg.fillStyle = v; bg.fillRect(0, 0, TW, TH);
  }

  /* ---------- the scene ---------- */
  function scene() {
    return { w: TW, h: TH, sources, pieces, walls: plate.walls || [], targets: plate.targets || [] };
  }
  function retrace() {
    const sc = scene();
    // full detail when still; about half the rays while something is moving, so dragging stays smooth
    let rays = Math.max(11, Math.min(41, Math.round(Math.max(...sources.map((s) => s.w)) / 1.5)));
    if (drag) rays = Math.max(5, Math.round(rays / 2) | 1);
    light = O.trace(sc, { rays });
    light.rays = rays;
    results = (plate.targets || []).map((t, i) => Object.assign(O.judge(t, light.got[i]), { c: O.mix(light.got[i]) }));
    paintLight();
    const all = results.length > 0 && results.every((r) => r.ok);
    if (!opening) results.forEach((r, i) => { if (r.ok && !wasOk[i] && !drag) Sound.lit(plate.targets[i].want, i); });
    if (!drag) wasOk = results.map((r) => r.ok);
    if (all && !solvedAt && !drag && !opening) win();
    if (!all && solvedAt) unwin();
    dirty = false;
  }

  const LEVEL = [1.15, 0.5, 0.18, 0.06, 0.017];
  function paintLight() {
    const s = SC * DPR;
    const lgx = rg;
    lgx.setTransform(1, 0, 0, 1, 0, 0); lgx.clearRect(0, 0, rc.width, rc.height);
    lgx.setTransform(s, 0, 0, s, 0, 0);
    lgx.globalCompositeOperation = 'lighter'; lgx.lineCap = 'butt';
    const segs = light.segs, M = light.rays, gain = 0.2;
    const bins = new Map();
    for (let i = 0; i < segs.length; i += 6) {
      const r = light.vis[i / 6] * M;
      if (r < 0.002) continue;
      // five brightness levels per colour: each level is one stroke, and strokes are what cost
      const b = r > 0.8 ? 0 : r > 0.3 ? 1 : r > 0.1 ? 2 : r > 0.03 ? 3 : 4;
      const k = segs[i + 4] * 64 + b;
      let p = bins.get(k); if (!p) { p = new Path2D(); bins.set(k, p); }
      p.moveTo(segs[i], segs[i + 1]); p.lineTo(segs[i + 2], segs[i + 3]);
    }
    const lw = Math.max(1, (Math.max(...sources.map((x) => x.w)) / (M - 1)) * 1.05);
    lgx.lineWidth = lw;
    for (const [k, p] of bins) {
      const l = Math.floor(k / 64), r = LEVEL[k % 64] * gain, c = O.HUE[l];
      lgx.strokeStyle = `rgb(${Math.min(255, c[0] * r * 255) | 0},${Math.min(255, c[1] * r * 255) | 0},${Math.min(255, c[2] * r * 255) | 0})`;
      lgx.stroke(p);
    }
    // a tone curve, 1 - (1 - x)^3: the light laid over itself in screen mode. Faint light (a spread-out
    // spectrum) comes up a lot, bright light hardly at all, so colours glow without the white blowing out.
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lc.width, lc.height);
    lg.drawImage(rc, 0, 0);
    lg.globalCompositeOperation = 'screen'; lg.drawImage(rc, 0, 0); lg.drawImage(rc, 0, 0);
    lg.globalCompositeOperation = 'source-over';
    // the glow: the light drawn small and soft, laid back over the table later
    gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, gc.width, gc.height);
    gg.filter = `blur(${Math.max(2, 3 * SC * DPR)}px)`;
    gg.drawImage(lc, 0, 0, gc.width, gc.height);
    gg.filter = 'none';
  }

  /* ---------- drawing ---------- */
  function poly(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
  function drawPieceBody(c, pc, ghost) {
    const K = O.KINDS[pc.kind], we = O.worldEdges(pc);
    c.save();
    if (ghost) c.globalAlpha = 0.45;
    if (K.seg) {
      const [a, b] = we.pts, nx = we.edges[0].nx * 3.2, ny = we.edges[0].ny * 3.2;
      // a dark back, then the silvered face
      c.lineCap = 'butt';
      c.strokeStyle = '#2d2f33'; c.lineWidth = 6.5;
      c.beginPath(); c.moveTo(a[0] - nx * 0.4, a[1] - ny * 0.4); c.lineTo(b[0] - nx * 0.4, b[1] - ny * 0.4); c.stroke();
      const gr = c.createLinearGradient(a[0], a[1], b[0], b[1]);
      if (pc.kind === 'mirror') { gr.addColorStop(0, '#9aa3ab'); gr.addColorStop(0.45, '#eef3f7'); gr.addColorStop(1, '#8a939b'); }
      else { gr.addColorStop(0, 'rgba(170,190,205,0.55)'); gr.addColorStop(0.5, 'rgba(225,235,245,0.8)'); gr.addColorStop(1, 'rgba(160,180,195,0.55)'); }
      c.strokeStyle = gr; c.lineWidth = pc.kind === 'mirror' ? 3.2 : 2.6;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      if (pc.kind === 'splitter') { c.setLineDash([3, 4]); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0] - nx * 0.6, a[1] - ny * 0.6); c.lineTo(b[0] - nx * 0.6, b[1] - ny * 0.6); c.stroke(); c.setLineDash([]); }
    } else {
      poly(c, we.pts);
      c.fillStyle = 'rgba(170,215,235,0.075)'; c.fill();
    }
    c.restore();
  }
  function drawPieceEdges(c, pc, hot, ghost, bad) {
    const K = O.KINDS[pc.kind];
    if (K.seg) {
      if (pc.fixed) clamp(c, pc);
      return;
    }
    const we = O.worldEdges(pc);
    c.save(); if (ghost) c.globalAlpha = 0.5;
    poly(c, we.pts);
    c.lineJoin = 'round';
    c.strokeStyle = bad ? 'rgba(255,120,100,0.8)' : hot ? 'rgba(220,240,255,0.75)' : 'rgba(190,225,240,0.42)';
    c.lineWidth = hot ? 1.6 : 1.1; c.stroke();
    // a thin bright line on the lit-side edges, like a polished face catching the lamp
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 3; c.stroke();
    c.restore();
    if (pc.fixed) clamp(c, pc);
  }
  // fixed pieces are clamped to the table: a small dark clamp with a screw
  function clamp(c, pc) {
    const ca = Math.cos(pc.a), sa = Math.sin(pc.a), K = O.KINDS[pc.kind];
    const d = K.seg ? 0 : 0, x = pc.x + (K.seg ? -sa * 9 : 0), y = pc.y + (K.seg ? ca * 9 : 0);
    c.save();
    c.beginPath(); c.arc(x + d, y, 4.2, 0, 7); c.fillStyle = '#5a5248'; c.fill();
    c.strokeStyle = '#2a2622'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.moveTo(x - 2.6, y); c.lineTo(x + 2.6, y); c.strokeStyle = '#1a1714'; c.lineWidth = 1.1; c.stroke();
    c.restore();
  }
  function drawWall(c, w) {
    c.save();
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(w.x + 4, w.y + 5, w.w, w.h);
    c.fillStyle = '#2a2622'; c.fillRect(w.x, w.y, w.w, w.h);
    // hatched like a section drawing: solid, and light stops here
    c.save(); c.beginPath(); c.rect(w.x, w.y, w.w, w.h); c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 2;
    for (let k = -w.h; k < w.w + w.h; k += 9) { c.beginPath(); c.moveTo(w.x + k, w.y); c.lineTo(w.x + k - w.h, w.y + w.h); c.stroke(); }
    c.restore();
    c.strokeStyle = 'rgba(255,240,220,0.14)'; c.lineWidth = 1; c.strokeRect(w.x + 0.5, w.y + 0.5, w.w - 1, w.h - 1);
    c.restore();
  }
  function drawLamp(c, s, hot) {
    const ca = Math.cos(s.a), sa = Math.sin(s.a);
    c.save(); c.translate(s.x, s.y); c.rotate(s.a);
    // cable
    c.beginPath(); c.moveTo(-34, 0); c.bezierCurveTo(-60, 4, -64, 26, -96, 30);
    c.strokeStyle = '#111'; c.lineWidth = 3.5; c.stroke();
    // body
    const bw = Math.max(26, s.w + 12);
    const gr = c.createLinearGradient(0, -bw / 2, 0, bw / 2);
    gr.addColorStop(0, '#4b4740'); gr.addColorStop(0.5, '#2f2c28'); gr.addColorStop(1, '#1f1d1a');
    c.fillStyle = gr; c.beginPath(); c.roundRect(-36, -bw / 2, 52, bw, 5); c.fill();
    c.strokeStyle = hot ? 'rgba(255,230,190,0.6)' : 'rgba(255,255,255,0.1)'; c.lineWidth = 1; c.stroke();
    // fins
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1.2;
    for (let x = -30; x < -6; x += 5) { c.beginPath(); c.moveTo(x, -bw / 2 + 3); c.lineTo(x, bw / 2 - 3); c.stroke(); }
    // the slit
    c.fillStyle = '#fff8e8'; c.fillRect(14, -s.w / 2, 4, s.w);
    c.restore();
    void ca; void sa;
  }
  const WANT = {
    any: { label: 'any light', ring: ['#e8d6b0'] },
    red: { label: 'red only', ring: ['#ff4a3a'] },
    green: { label: 'green only', ring: ['#46e070'] },
    blue: { label: 'blue only', ring: ['#4a78ff'] },
    white: { label: 'white', ring: ['#ff4a3a', '#46e070', '#4a78ff'] },
    dark: { label: 'keep dark', ring: ['#55504a'] },
  };
  function drawTarget(c, t, r, now, i) {
    const W8 = WANT[t.want] || WANT.any;
    c.save(); c.translate(t.x, t.y);
    // post holder shadow and brass rim
    c.beginPath(); c.arc(2, 3, t.r + 6, 0, 7); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fill();
    c.beginPath(); c.arc(0, 0, t.r + 5, 0, 7); c.fillStyle = '#3a342c'; c.fill();
    // the frosted screen, glowing with what it receives
    const col = r ? r.c : [0, 0, 0], k = 1.6;
    const R = Math.min(255, 34 + col[0] * 255 * k), G = Math.min(255, 32 + col[1] * 255 * k), B = Math.min(255, 30 + col[2] * 255 * k);
    const gr = c.createRadialGradient(-t.r * 0.3, -t.r * 0.3, 1, 0, 0, t.r);
    gr.addColorStop(0, `rgb(${R | 0},${G | 0},${B | 0})`);
    gr.addColorStop(1, `rgb(${R * 0.72 | 0},${G * 0.72 | 0},${B * 0.72 | 0})`);
    c.beginPath(); c.arc(0, 0, t.r, 0, 7); c.fillStyle = gr; c.fill();
    // what it wants: the ring's colour; how close: how much of the ring is drawn
    const ok = r && r.ok, f = r ? r.f : 0;
    const rr = t.r + 2.6;
    c.lineWidth = 2.2; c.lineCap = 'round';
    c.beginPath(); c.arc(0, 0, rr, 0, 7); c.strokeStyle = 'rgba(255,255,255,0.08)'; c.stroke();
    const n = W8.ring.length;
    if (t.want === 'dark') {
      c.beginPath(); c.arc(0, 0, rr, 0, 7); c.strokeStyle = ok ? '#8a8378' : '#ff7a5a'; c.stroke();
    } else for (let k2 = 0; k2 < n; k2++) {
      const a0 = -Math.PI / 2 + (k2 / n) * Math.PI * 2, span = (Math.PI * 2) / n;
      c.beginPath(); c.arc(0, 0, rr, a0, a0 + span * Math.max(0.001, f) - (n > 1 ? 0.08 : 0));
      c.strokeStyle = W8.ring[k2]; c.globalAlpha = ok ? 1 : 0.75; c.stroke(); c.globalAlpha = 1;
    }
    if (ok) {
      const p = 0.5 + 0.5 * Math.sin(now / 520 + i);
      c.beginPath(); c.arc(0, 0, rr + 3 + p * 1.5, 0, 7); c.strokeStyle = `rgba(255,250,235,${0.14 + 0.1 * p})`; c.lineWidth = 1.2; c.stroke();
    }
    c.restore();
    // the label underneath: what it wants, and what's wrong if anything
    c.save();
    c.font = '11px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'top';
    c.fillStyle = ok ? 'rgba(240,230,210,0.85)' : 'rgba(200,190,175,0.6)';
    const below = t.labelUp ? -(t.r + 22) : t.r + 10;
    const lw2 = c.measureText(W8.label).width + 10;
    c.fillStyle = 'rgba(14,14,15,0.78)'; c.beginPath(); c.roundRect(t.x - lw2 / 2, t.y + below - 2, lw2, 15, 7); c.fill();
    c.fillStyle = ok ? 'rgba(240,230,210,0.85)' : 'rgba(200,190,175,0.6)';
    c.fillText(W8.label, t.x, t.y + below);
    let why = '';
    if (r && !ok) {
      if (t.want === 'dark') why = 'too much light';
      else if (r.impure) why = 'too mixed';
      else if (r.f > 0.05) why = 'brighter';
    }
    if (why) { c.fillStyle = 'rgba(255,170,130,0.7)'; c.font = 'italic 10.5px Georgia, serif'; c.fillText(why, t.x, t.y + below + 13); }
    c.restore();
  }

  function draw(now) {
    if (dirty && plate) retrace();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#0c0b0a'; g.fillRect(0, 0, cv.width, cv.height);
    if (!plate) return;
    const s = SC * DPR;
    // table shadow and board
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(OX + 6, OY + 10, TW * SC, TH * SC);
    g.drawImage(bc, OX * DPR, OY * DPR, ...[bc.width, bc.height].map((v) => v / DPR));
    g.setTransform(s, 0, 0, s, OX * DPR, OY * DPR);
    g.save(); g.beginPath(); g.rect(0, 0, TW, TH); g.clip();
    for (const w of plate.walls || []) drawWall(g, w);
    for (const pc of pieces) if (pc !== drag?.pc) drawPieceBody(g, pc);
    // the light: glow first, then the beam itself
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.5; g.drawImage(gc, OX, OY, TW * SC, TH * SC);
    g.globalAlpha = 1; g.drawImage(lc, OX, OY, TW * SC, TH * SC);
    g.globalCompositeOperation = 'source-over';
    g.setTransform(s, 0, 0, s, OX * DPR, OY * DPR);
    for (const pc of pieces) if (pc !== drag?.pc) drawPieceEdges(g, pc, pc === hover);
    plate.targets.forEach((t, i) => drawTarget(g, t, results[i], now, i));
    sources.forEach((src) => drawLamp(g, src, free() && hover === src));
    if (hintLevel >= 2 && plate.hint) {
      const show = hintLevel >= 3 ? plate.hint.pieces : plate.hint.pieces.slice(0, 1);
      // a pencilled outline where a piece could go, pulsing gently, with its name beside it
      g.save(); const pulse = 0.7 + 0.25 * Math.sin(now / 380);
      for (const q of show) {
        const pts = shapeOf(q);
        g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
        g.fillStyle = 'rgba(255,215,140,0.10)'; g.fill();
        g.setLineDash([6, 4]); g.lineWidth = 2.2; g.strokeStyle = 'rgba(255,215,140,' + pulse + ')'; g.stroke(); g.setLineDash([]);
        const top = Math.min(...pts.map((p) => p[1]));
        g.font = 'italic 12px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,220,160,0.85)';
        g.fillText(O.KINDS[q.kind].name + ' here', q.x, top - 10);
      }
      g.restore();
    }
    g.restore();
    // the piece in hand, drawn over everything, even off the table
    if (drag && drag.pc) {
      const bad = drag.bad;
      drawPieceBody(g, drag.pc, false); drawPieceEdges(g, drag.pc, true, false, bad);
    }
    const sel = drag && drag.rot ? drag.pc : (!drag && hover && !hover.fixed && !hover.isLamp ? hover : null);
    if (sel) drawTurner(g, sel);
    if (drag && drag.lamp) drawLamp(g, drag.lamp, true);
    drawTray(now);
  }
  // a faint ring with a handle, to turn a piece by dragging if there's no scroll wheel
  function radius(pc) { const K = O.KINDS[pc.kind]; if (K.seg) return K.seg / 2; return Math.max(...K.poly.map(([x, y]) => Math.hypot(x, y))); }
  function handlePos(pc) { const r = radius(pc) + 22; return [pc.x + Math.cos(pc.a - Math.PI / 2) * r, pc.y + Math.sin(pc.a - Math.PI / 2) * r]; }
  function drawTurner(c, pc) {
    const r = radius(pc) + 22, [hx, hy] = handlePos(pc);
    c.save();
    c.beginPath(); c.arc(pc.x, pc.y, r, 0, 7); c.fillStyle = 'rgba(255,245,225,0.025)'; c.fill();
    c.setLineDash([2, 5]); c.strokeStyle = 'rgba(230,220,200,0.3)'; c.lineWidth = 1;
    c.beginPath(); c.arc(pc.x, pc.y, r, 0, 7); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.arc(hx, hy, 5, 0, 7); c.fillStyle = 'rgba(235,225,205,0.8)'; c.fill();
    c.font = '11px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(230,220,200,0.55)';
    let deg = ((pc.a * 180) / Math.PI) % 360; if (deg < 0) deg += 360;
    c.fillText(deg.toFixed(1) + '°', pc.x, pc.y + r + 16);
    c.restore();
  }

  /* ---------- the tray ---------- */
  const ORDER = ['mirror', 'splitter', 'block', 'prism', 'corner', 'lens', 'spread'];
  const DOES = {
    mirror: 'reflects all of the light, leaving at the same angle it arrived',
    splitter: 'reflects half of the light and lets the other half straight through',
    block: 'bends light going in and bends it back coming out: the beam leaves shifted sideways',
    prism: 'bends each colour by a different amount, so white light fans out into a spectrum',
    corner: 'light inside that meets the long face too steeply can\u2019t get out, and turns back',
    lens: 'bends every part of a beam toward one point, about 210 away',
    spread: 'bends every part of a beam away from the middle, so it spreads',
  };
  let slots = [];
  function drawTray(now) {
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const kinds = ORDER.filter((k) => tray[k] !== undefined);
    const sw = Math.min(112, (W - 470) / Math.max(1, kinds.length)), y0 = H - TRAY + 20, x0 = W / 2 - (kinds.length * sw) / 2;
    slots = [];
    kinds.forEach((k, i) => {
      const x = x0 + i * sw, n = tray[k], cx = x + sw / 2, cy = y0 + 44;
      const over = mouse.x > x && mouse.x < x + sw && mouse.y > y0 && mouse.y < y0 + 90;
      slots.push({ k, x, y: y0, w: sw, h: 90 });
      g.save();
      g.fillStyle = over && n ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)';
      g.beginPath(); g.roundRect(x + 6, y0, sw - 12, 88, 8); g.fill();
      g.translate(cx, cy - 4); g.scale(0.5, 0.5);
      const pc = { kind: k, x: 0, y: 0, a: k === 'mirror' || k === 'splitter' ? -Math.PI / 4 : k === 'lens' || k === 'spread' ? 0 : 0 };
      g.globalAlpha = n ? 1 : 0.25;
      drawPieceBody(g, pc); drawPieceEdges(g, pc, over && n);
      g.restore();
      g.save();
      g.font = '12px Georgia, serif'; g.textAlign = 'center'; g.fillStyle = n ? 'rgba(230,220,200,0.75)' : 'rgba(230,220,200,0.3)';
      g.fillText(O.KINDS[k].name + (n === Infinity ? '' : '  ×' + n), cx, y0 + 78);
      g.restore();
    });
    // the piece you're pointing at, in words
    const sl = slotAt(mouse.x, mouse.y);
    const k = drag && drag.pc ? drag.pc.kind : sl ? sl.k : hover && !hover.isLamp ? hover.kind : null;
    if (k) {
      g.save(); g.textAlign = 'center'; g.font = 'italic 13px Georgia, serif';
      g.fillStyle = 'rgba(240,230,210,0.8)';
      g.fillText(O.KINDS[k].name + ': ' + DOES[k], W / 2, H - TRAY + 8);
      g.restore();
    }
  }

  /* ---------- touching things ---------- */
  function inside(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
  function segDist(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
  function pieceAt(x, y) {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const pc = pieces[i], K = O.KINDS[pc.kind], we = O.worldEdges(pc);
      if (K.seg ? segDist(x, y, we.pts[0], we.pts[1]) < 9 : inside(we.pts, x, y) || Math.hypot(x - pc.x, y - pc.y) < 12) return pc;
    }
    return null;
  }
  // the ring drawn round a piece is its reach: inside it you can turn it, grab it or put it back.
  // The piece you're already on stays yours while you're inside its ring, so a small slip of the
  // mouse mid-turn doesn't drop it.
  function reachAt(x, y) {
    const on = pieceAt(x, y);
    if (on) return on;
    const inRing = (pc) => !pc.fixed && Math.hypot(x - pc.x, y - pc.y) < radius(pc) + 22;
    if (hover && !hover.isLamp && pieces.includes(hover) && inRing(hover)) return hover;
    let best = null, bd = Infinity;
    for (const pc of pieces) { if (!inRing(pc)) continue; const d = Math.hypot(x - pc.x, y - pc.y) - radius(pc); if (d < bd) { bd = d; best = pc; } }
    return best;
  }
  function lampAt(x, y) { if (!free()) return null; for (const s of sources) { const dx = x - s.x, dy = y - s.y; const u = dx * Math.cos(s.a) + dy * Math.sin(s.a), v = -dx * Math.sin(s.a) + dy * Math.cos(s.a); if (u > -40 && u < 20 && Math.abs(v) < Math.max(16, s.w / 2 + 8)) return s; } return null; }
  function onHandle(pc, x, y) { const [hx, hy] = handlePos(pc); return Math.hypot(x - hx, y - hy) < 10; }

  const shapeOf = O.shapeOf, overlap = O.overlap, lampShape = O.lampShape, inside2 = O.insidePoly;
  const blocked = (pc) => O.blocked(scene(), pc);
  void inside2;

  function setMouse(e) { mouse.x = e.clientX; mouse.y = e.clientY; [mouse.tx, mouse.ty] = toT(e.clientX, e.clientY); }
  function slotAt(x, y) { return slots.find((s) => x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h); }
  const overTray = (y) => y > H - TRAY + 4;

  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    if (!plate) return;
    Sound.resume(); setMouse(e);
    const x = mouse.tx, y = mouse.ty;
    if (e.button === 2) { const pc = reachAt(x, y); if (pc && !pc.fixed) putBack(pc); return; }
    if (e.button !== 0) return;
    cv.setPointerCapture(e.pointerId);
    const sl = slotAt(mouse.x, mouse.y);
    if (sl && tray[sl.k] > 0) {
      const pc = { kind: sl.k, x, y, a: sl.k === 'mirror' || sl.k === 'splitter' ? -Math.PI / 4 : 0 };
      tray[sl.k]--; pieces.push(pc);
      drag = { pc, dx: 0, dy: 0, fresh: true }; dirty = true; Sound.tink(true); return;
    }
    if (hover && !hover.isLamp && !hover.fixed && onHandle(hover, x, y)) { drag = { pc: hover, rot: true, a0: hover.a, m0: Math.atan2(y - hover.y, x - hover.x) }; return; }
    const pc = reachAt(x, y);
    if (pc && !pc.fixed) { pieces.splice(pieces.indexOf(pc), 1); pieces.push(pc); drag = { pc, dx: pc.x - x, dy: pc.y - y, from: [pc.x, pc.y, pc.a] }; dirty = true; return; }
    const lamp = lampAt(x, y);
    if (lamp) { drag = { lampSrc: lamp, dx: lamp.x - x, dy: lamp.y - y }; }
  });
  cv.addEventListener('pointermove', (e) => {
    setMouse(e);
    const x = mouse.tx, y = mouse.ty;
    if (drag && drag.rot) {
      const m = Math.atan2(y - drag.pc.y, x - drag.pc.x);
      let a = drag.a0 + (m - drag.m0);
      if (!e.shiftKey) a = Math.round(a / (Math.PI / 360)) * (Math.PI / 360);
      if (Math.abs(a - drag.pc.a) > 0.04) Sound.tick();
      const old = drag.pc.a; drag.pc.a = a; if (blocked(drag.pc)) drag.pc.a = old;
      dirty = true; return;
    }
    if (drag && drag.pc) {
      drag.pc.x = x + drag.dx; drag.pc.y = y + drag.dy;
      drag.bad = overTray(mouse.y) ? false : blocked(drag.pc);
      dirty = true; return;
    }
    if (drag && drag.lampSrc) {
      const s = drag.lampSrc, ox = s.x, oy = s.y;
      s.x = x + drag.dx; s.y = y + drag.dy;
      if (s.x < 50 || s.y < 30 || s.x > TW - 30 || s.y > TH - 30 || pieces.some((q) => overlap(lampShape(s), shapeOf(q)))) { s.x = ox; s.y = oy; }
      dirty = true; return;
    }
    const h = reachAt(x, y) || lampAt(x, y);
    const keep = hover && !hover.isLamp && !hover.fixed && onHandle(hover, x, y);
    if (!keep) hover = h;
    cv.style.cursor = keep ? 'grab' : h && !h.fixed ? 'grab' : slotAt(mouse.x, mouse.y) ? 'pointer' : 'default';
  });
  function endDrag() {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.pc && !d.rot) {
      if (overTray(mouse.y) || d.pc.x < 0 || d.pc.x > TW || d.pc.y < 0 || d.pc.y > TH) { putBack(d.pc); }
      else if (blocked(d.pc)) {
        if (d.fresh) putBack(d.pc);
        else { [d.pc.x, d.pc.y, d.pc.a] = d.from; Sound.tink(true); }
      } else Sound.tink(false);
    }
    hover = reachAt(mouse.tx, mouse.ty) || hover;
    dirty = true; keepWork();
  }
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);
  function putBack(pc) {
    const i = pieces.indexOf(pc); if (i >= 0) pieces.splice(i, 1);
    if (tray[pc.kind] !== undefined) tray[pc.kind]++;
    if (hover === pc) hover = null;
    dirty = true; keepWork(); Sound.tink(true);
  }
  function turn(pc, step) {
    const old = pc.a; pc.a += step;
    if (!drag && blocked(pc)) { pc.a = old; return; }
    Sound.tick(); dirty = true; keepWork();
  }
  let lastWheel = 0, spin = 0;
  cv.addEventListener('wheel', (e) => {
    if (!plate) return;
    e.preventDefault(); setMouse(e);
    const pc = (drag && drag.pc) || (drag && drag.lampSrc) || reachAt(mouse.tx, mouse.ty) || lampAt(mouse.tx, mouse.ty);
    if (!pc || pc.fixed) return;
    const dlt = e.deltaY || e.deltaX, fine = e.shiftKey || e.altKey;
    // a notch is 5°; spinning the wheel quickly turns faster; shift (or alt) is half a degree
    const now = performance.now();
    spin = now - lastWheel < 90 ? Math.min(spin + 1, 8) : 0; lastWheel = now;
    const mag = Math.min(3, Math.max(0.25, Math.abs(dlt) / (e.deltaMode === 1 ? 3 : 100)));
    const deg = fine ? 0.5 * Math.min(1, mag) : 5 * mag * (1 + spin * 0.25);
    const step = (Math.sign(dlt) * deg * Math.PI) / 180;
    if (pc.isLamp) { pc.a += step; dirty = true; Sound.tick(); return; }
    turn(pc, step);
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (!plate) return;
    const pc = (drag && drag.pc) || (hover && !hover.fixed && !hover.isLamp ? hover : null);
    if (!pc) return;
    const fine = e.shiftKey;
    if (e.key === 'q' || e.key === 'Q' || e.key === '[') turn(pc, -((fine ? 0.5 : 5) * Math.PI) / 180);
    else if (e.key === 'e' || e.key === 'E' || e.key === ']') turn(pc, ((fine ? 0.5 : 5) * Math.PI) / 180);
    else if ((e.key === 'Delete' || e.key === 'Backspace') && !drag) putBack(pc);
  });

  /* ---------- plates ---------- */
  function keepWork() {
    if (!plate) return;
    save.work[plate.id] = { pieces: pieces.filter((p) => !p.fixed).map(({ kind, x, y, a }) => ({ kind, x: +x.toFixed(2), y: +y.toFixed(2), a: +a.toFixed(5) })) };
    if (free()) save.work[plate.id].lamps = sources.map(({ x, y, a, w }) => ({ x, y, a, w }));
    store();
  }
  function open(p, fresh) {
    plate = p; drag = null; hover = null; solvedAt = 0; wasOk = []; $('done').classList.remove('on');
    sources = p.sources.map((s) => Object.assign({}, s, { isLamp: true }));
    pieces = (p.fixed || []).map((f) => Object.assign({}, f, { fixed: true }));
    tray = {}; for (const k in p.tray) tray[k] = p.tray[k] === 'inf' ? Infinity : p.tray[k];
    const w = !fresh && save.work[p.id];
    if (w) {
      for (const q of w.pieces) if (tray[q.kind] > 0) { pieces.push(Object.assign({}, q)); tray[q.kind]--; }
      if (w.lamps && free()) w.lamps.forEach((l, i) => sources[i] && Object.assign(sources[i], l));
    }
    hintLevel = 0; $('hint').textContent = 'hint'; $('hint').style.display = p.hint ? '' : 'none';
    $('skip').style.display = !p.free && PLATES[PLATES.indexOf(p) + 1] && !PLATES[PLATES.indexOf(p) + 1].free ? '' : 'none';
    $('note').classList.remove('hinted');
    $('title').textContent = p.name; $('note').textContent = p.note || '';
    $('num').textContent = p.free ? '' : 'plate ' + (PLATES.indexOf(p) + 1) + ' of ' + (PLATES.length - 1);
    dirty = true;
    opening = true; retrace(); opening = false; wasOk = results.map((r) => r.ok);
    if (results.length && results.every((r) => r.ok)) solvedAt = 1;
    save.last = p.id; store();
  }
  function win() {
    solvedAt = performance.now();
    const first = !save.solved[plate.id];
    save.solved[plate.id] = save.work[plate.id] || { pieces: [] };
    store();
    setTimeout(() => { if (solvedAt) Sound.solved(plate.targets.length); }, 260);
    const i = PLATES.indexOf(plate), next = PLATES[i + 1];
    $('doneText').textContent = plate.after || 'Lit.';
    $('next').textContent = next && !next.free ? 'next plate' : 'the plates';
    $('done').classList.add('on');
    void first;
  }
  function unwin() { solvedAt = 0; $('done').classList.remove('on'); }

  window.Bench = {
    open, resize, draw, get plate() { return plate; }, close() { plate = null; },
    hint() {
      if (!plate || !plate.hint) return;
      hintLevel = Math.min(3, hintLevel + 1);
      if (hintLevel === 1) { $('note').textContent = plate.hint.text; $('note').classList.add('hinted'); }
      const many = plate.hint.pieces.length > 1;
      $('hint').textContent = hintLevel === 1 ? 'show me where' : hintLevel === 2 && many ? 'show me all of it' : 'hint';
      if (hintLevel === 3 || (hintLevel === 2 && !many)) { hintLevel = 3; $('hint').textContent = 'hide hint'; $('hint').dataset.done = '1'; }
      return hintLevel;
    },
    unhint() { hintLevel = 0; $('hint').textContent = 'hint'; $('note').classList.remove('hinted'); if (plate) $('note').textContent = plate.note || ''; },
    reset() { if (!plate) return; delete save.work[plate.id]; store(); open(plate, true); },
    save, store,
    toScreen(x, y) { return [OX + x * SC, OY + y * SC]; },
    // for tests and the solver page
    get results() { return results; }, get pieces() { return pieces; }, get tray() { return tray; },
    place(list) { for (const q of list) { if (tray[q.kind] > 0 || tray[q.kind] === Infinity) { tray[q.kind]--; pieces.push(Object.assign({}, q)); } } dirty = true; keepWork(); retrace(); return results.map((r) => r.ok); },
  };
  window.addEventListener('resize', resize);
})();
