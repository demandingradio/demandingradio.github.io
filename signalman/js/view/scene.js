// The view through the window: a cylindrical perspective of the line receding both ways,
// so an approaching train grows out of the distance, fills the window, and shrinks away.

import { canvas, rng, mix, rgba, clamp, lerp } from './paint.js';
import { LOCO_LEN, COACH_LEN, WAGON_LEN, VAN_LEN, LOOP, sToX } from '../sim/data.js';

export const VIEW = { x0: 40, y0: 64, x1: 1880, y1: 448, cx: 960, horizon: 206 };
const HALF = 940, TMAX = (84 * Math.PI) / 180, F = HALF / TMAX, CAMH = 14;
export const Z = { down: 52, up: 60, loop: 44, downSig: 48, upSig: 64.5, loopSig: 40.5, poles: 74 };
// how near the window the loop road lies, along its length: it leaves the Down line and comes back
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const loopZ = (x) => lerp(Z.down, Z.loop, Math.min(ease((x - LOOP.in) / 55), ease((LOOP.out - x) / 55)));

export function proj(x, z, h = 0) {
  const th = Math.atan2(x, z), r = Math.hypot(x, z);
  return { x: VIEW.cx + th * F, y: VIEW.horizon + ((CAMH - h) * F) / r, s: F / r, th };
}
export const visibleX = (z) => z * Math.tan(TMAX + 0.03);

// ---------------- light ----------------
// sunrise and sunset change with the time of year: each shift sets its own
let RISE = 5.75 * 3600, SET = 19.2 * 3600;
export function setSun(sun) { [RISE, SET] = (sun || [5.75, 19.2]).map((h) => h * 3600); }
export function sunAt(clock) {
  const t = ((clock % 86400) + 86400) % 86400;
  if (t >= RISE && t <= SET) return Math.sin((Math.PI * (t - RISE)) / (SET - RISE));
  const night = 86400 - (SET - RISE);
  const u = t > SET ? t - SET : t + 86400 - SET;
  return -Math.sin((Math.PI * u) / night);
}
export function lightAt(clock, weather) {
  const e = sunAt(clock);
  let day = clamp((e + 0.1) / 0.22, 0, 1);
  if (weather === 'rain' || weather === 'fog') day *= 0.8;
  if (weather === 'fog') day = Math.max(day, 0.35);
  return { e, day, night: 1 - day };
}

function skyColours(e, weather) {
  let zen, hor;
  if (e > 0.3) { zen = '#5f93c9'; hor = '#cfe1ec'; }
  else if (e > 0.05) { const t = (e - 0.05) / 0.25; zen = mix('#6d86b6', '#5f93c9', t); hor = mix('#f0c38c', '#cfe1ec', t); }
  else if (e > -0.08) { const t = (e + 0.08) / 0.13; zen = mix('#26325a', '#6d86b6', t); hor = mix('#c86f4f', '#f0c38c', t); }
  else if (e > -0.25) { const t = (e + 0.25) / 0.17; zen = mix('#070b18', '#26325a', t); hor = mix('#141c33', '#c86f4f', t); }
  else { zen = '#060912'; hor = '#121a2e'; }
  if (weather !== 'clear') {
    const k = weather === 'fog' ? 0.75 : 0.55;
    const grey = e > -0.05 ? '#8e959c' : '#1d222b';
    zen = mix(zen, grey, k); hor = mix(hor, mix(grey, '#c5c9cc', clamp(e * 2, 0, 1)), k);
  }
  return { zen, hor };
}

// ---------------- the scene ----------------
export class Scene {
  constructor() {
    this.w = VIEW.x1 - VIEW.x0;
    this.h = VIEW.y1 - VIEW.y0;
    this.bg = canvas(this.w, this.h);
    this.bgKey = '';
    this.puffs = [];
    this.drops = [];
    this.streaks = [];
    this.trainBoxes = [];
    this.wind = 1.6;
    this.puff = makePuff();
    this.clouds = makeClouds();
    this.cloudT = 0;
    this.stars = makeStars();
    this.wheelTurn = new Map();
    this.lastChuff = new Map();
    const R = rng(4);
    this.flakes = [];
    for (let i = 0; i < 260; i++) this.flakes.push({ x: R() * this.w, y: R() * this.h, d: 0.3 + R() * 0.7, p: R() * 7 });
    for (let i = 0; i < 70; i++) this.drops.push({ x: R() * this.w, y: R() * this.h, r: 1.5 + R() * 3.5, v: 0, wait: R() * 8 });
  }

  // everything that only changes with the light: sky, hills, fields, track, poles
  paintBackground(light, weather, loop) {
    const key = Math.round(light.e * 60) + weather + (loop ? 'loop' : '') + (this.morning ? 'm' : '');
    if (key === this.bgKey) return;
    this.bgKey = key;
    const g = this.bg.getContext('2d');
    const ox = VIEW.x0, oy = VIEW.y0, w = this.w, h = this.h;
    g.setTransform(1, 0, 0, 1, -ox, -oy);
    const { zen, hor } = skyColours(light.e, weather);
    const sky = g.createLinearGradient(0, oy, 0, VIEW.horizon + 10);
    sky.addColorStop(0, zen); sky.addColorStop(1, hor);
    g.fillStyle = sky; g.fillRect(ox, oy, w, h);

    // the sun or a low glow
    if (light.e > -0.1 && weather === 'clear') {
      const sx = light.e < 0.6 && this.morning ? 1500 : 420, sy = VIEW.horizon - 10 - light.e * 260;
      const gl = g.createRadialGradient(sx, sy, 0, sx, sy, 220);
      gl.addColorStop(0, 'rgba(255,240,200,0.9)'); gl.addColorStop(0.08, 'rgba(255,230,180,0.6)'); gl.addColorStop(1, 'rgba(255,220,170,0)');
      g.fillStyle = gl; g.fillRect(ox, oy, w, h);
    }
    // far hills: moorland ridges, paler with distance
    const L = light.day;
    // ground colours: under snow everything turns pale, and stays pale in the dark
    const snow = weather === 'snow';
    const ground = (night, day, k = 0.8) => (snow ? mix(mix(night, '#8f9bb0', k), mix(day, '#e6ebf1', k), L) : mix(night, day, L));
    this.ground = ground;
    const haze = mix(hor, '#9aa3a8', 0.3);
    const ridge = (seed, base, amp, colDay, colNight, fade) => {
      const R = rng(seed);
      const pts = [];
      let y = base;
      const ph = [R() * 6, R() * 6, R() * 6];
      for (let x = ox - 20; x <= ox + w + 20; x += 12) {
        y = base - amp * (0.5 + 0.3 * Math.sin(x * 0.0021 + ph[0]) + 0.2 * Math.sin(x * 0.0067 + ph[1]) + 0.08 * Math.sin(x * 0.031 + ph[2]));
        pts.push([x, y]);
      }
      g.beginPath(); g.moveTo(ox - 20, oy + h);
      for (const [x, yy] of pts) g.lineTo(x, yy);
      g.lineTo(ox + w + 20, oy + h); g.closePath();
      g.fillStyle = mix(ground(colNight, colDay, 0.7), haze, fade);
      g.fill();
    };
    ridge(11, VIEW.horizon - 4, 46, '#7d8a86', '#141a24', 0.55);
    ridge(12, VIEW.horizon + 2, 30, '#6d5f5a', '#11161c', 0.35);
    ridge(13, VIEW.horizon + 10, 18, '#5d6d43', '#0e1318', 0.15);
    // fields and walls between the hills and the line: a patchwork, hazier with distance
    const fieldTop = VIEW.horizon + 2;
    g.fillStyle = ground('#0f1416', '#6b7a45'); g.fillRect(ox, fieldTop, w, oy + h - fieldTop);
    const R = rng(21);
    const greens = ['#6f8446', '#7b8d4c', '#5f7a3e', '#86914f', '#8a8a52', '#6a7348', '#7f7a4a', '#5b6f3c'];
    const zs = [Z.up + 8];
    while (zs[zs.length - 1] < 2600) zs.push(zs[zs.length - 1] * (1.28 + R() * 0.2) + 10);
    const wallCol = mix('#15181a', '#9b9686', L);
    for (let i = zs.length - 2; i >= 0; i--) {
      const z0 = zs[i], z1 = zs[i + 1];
      const far = clamp(Math.log(z0 / 60) / Math.log(45), 0, 1);
      let x = -z1 * 9;
      while (x < z1 * 9) {
        const fw = (60 + R() * 140) * (z0 / 100) ** 0.75;
        const col = mix(ground('#0e1214', greens[Math.floor(R() * greens.length)], 0.86), haze, far * 0.55);
        g.fillStyle = col;
        g.beginPath();
        const N = 6;
        for (let k = 0; k <= N; k++) { const p = proj(x + (fw * k) / N, z0); k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
        for (let k = N; k >= 0; k--) { const p = proj(x + (fw * k) / N, z1); g.lineTo(p.x, p.y); }
        g.closePath(); g.fill();
        // stone walls along the field's near edge and one side
        g.strokeStyle = rgba(wallCol, 0.75 - far * 0.45); g.lineWidth = Math.max(0.5, 1.2 * (F / z0) * 0.06);
        g.beginPath();
        for (let k = 0; k <= N; k++) { const p = proj(x + (fw * k) / N, z0); k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
        const q0 = proj(x, z0), q1 = proj(x, z1); g.moveTo(q0.x, q0.y); g.lineTo(q1.x, q1.y);
        g.stroke();
        // sheep in the nearer fields
        if (far < 0.35 && R() < 0.5) {
          g.fillStyle = mix('#2a2c2c', '#ece8dc', L);
          for (let k = 0; k < 2 + R() * 5; k++) { const p = proj(x + R() * fw, z0 + R() * (z1 - z0)); const r = Math.max(0.8, p.s * 0.55); g.beginPath(); g.ellipse(p.x, p.y - r * 0.5, r * 1.3, r * 0.8, 0, 0, 7); g.fill(); }
        }
        x += fw;
      }
    }
    // a church tower in the distance, and smoke from a farm chimney
    const ch = proj(-420, 1500);
    g.fillStyle = mix('#0e1114', '#7a7a74', L * 0.8);
    g.fillRect(ch.x - 3, ch.y - 14, 6, 14); g.beginPath(); g.moveTo(ch.x - 3.5, ch.y - 14); g.lineTo(ch.x, ch.y - 22); g.lineTo(ch.x + 3.5, ch.y - 14); g.fill();
    // a farm and a few trees on the far side
    this.farm(g, -230, 230, L);
    this.tree(g, 120, 190, 9, L, 5);
    this.tree(g, 150, 200, 7, L, 6);
    this.tree(g, -380, 150, 10, L, 7);
    this.tree(g, 520, 300, 12, L, 8);
    this.tree(g, -60, 420, 10, L, 9);
    // the near bank below the line
    const zb = loop ? 39 : Z.down - 5, zf = loop ? 37.5 : Z.down - 7; // the loop pushes the bank and its fence back towards the box
    const bank = g.createLinearGradient(0, proj(0, zb).y, 0, oy + h);
    bank.addColorStop(0, ground('#0e1110', '#5f6b33')); bank.addColorStop(1, ground('#090b0a', '#45502a'));
    g.fillStyle = bank;
    g.beginPath();
    for (let i = 0; i <= 120; i++) { const th = -TMAX - 0.05 + (i / 120) * (2 * TMAX + 0.1); const x = Math.tan(th) * zb; const p = proj(x, zb); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
    g.lineTo(ox + w + 10, oy + h); g.lineTo(ox - 10, oy + h); g.closePath(); g.fill();
    // fence along the cess on your side
    g.strokeStyle = mix('#0a0b0b', '#6a5d4a', L);
    for (let x = -480; x <= 480; x += 3) {
      const p0 = proj(x, zf, 0), p1 = proj(x, zf, 1.1);
      if (Math.abs(p0.th) > TMAX + 0.05) continue;
      g.lineWidth = Math.max(0.5, p0.s * 0.09);
      g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
    }
    for (const hh of [0.5, 0.95]) {
      g.lineWidth = 0.8;
      g.beginPath();
      for (let i = 0; i <= 160; i++) { const th = -TMAX + (i / 160) * 2 * TMAX; const x = Math.tan(th) * zf; const p = proj(x, zf, hh); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
      g.stroke();
    }
    this.paintTrack(g, L);
    if (loop) this.paintLoop(g, L);
    this.paintPoles(g, L);
  }

  farm(g, x, z, L) {
    const p = proj(x, z), s = p.s;
    g.fillStyle = mix('#0f1214', '#8b8574', L);
    g.fillRect(p.x - 6 * s, p.y - 5 * s, 12 * s, 5 * s);
    g.fillStyle = mix('#0b0d10', '#4f4c47', L);
    g.beginPath(); g.moveTo(p.x - 7 * s, p.y - 5 * s); g.lineTo(p.x, p.y - 8.5 * s); g.lineTo(p.x + 7 * s, p.y - 5 * s); g.fill();
    g.fillStyle = mix('#0f1214', '#7b7566', L);
    g.fillRect(p.x + 7 * s, p.y - 3.5 * s, 9 * s, 3.5 * s);
    if (L < 0.6) {
      g.fillStyle = `rgba(255,200,110,${0.9 - L})`;
      g.fillRect(p.x - 3 * s, p.y - 3 * s, 1.4 * s, 1.3 * s);
      g.fillRect(p.x + 2 * s, p.y - 3 * s, 1.4 * s, 1.3 * s);
    }
  }
  tree(g, x, z, hgt, L, seed) {
    const p = proj(x, z), s = p.s, R = rng(seed);
    g.fillStyle = mix('#0b0d0c', '#3a3a26', L);
    g.fillRect(p.x - 0.25 * s, p.y - hgt * 0.45 * s, 0.5 * s, hgt * 0.45 * s);
    for (let i = 0; i < 7; i++) {
      g.fillStyle = mix('#0a0c0b', ['#3e4d24', '#4a5a2a', '#344420'][i % 3], L);
      g.beginPath();
      g.ellipse(p.x + (R() - 0.5) * hgt * 0.5 * s, p.y - (0.55 + R() * 0.4) * hgt * s, hgt * (0.22 + R() * 0.12) * s, hgt * (0.18 + R() * 0.1) * s, 0, 0, 7);
      g.fill();
    }
  }

  paintTrack(g, L) {
    for (const [line, z] of [['up', Z.up], ['down', Z.down]]) {
      const N = 240;
      const edge = (dz, hh) => {
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const th = -TMAX - 0.04 + (i / N) * (2 * TMAX + 0.08);
          const x = Math.tan(th) * (z + dz);
          pts.push(proj(x, z + dz, hh));
        }
        return pts;
      };
      // ballast shoulder
      const a = edge(-2.2, 0), b = edge(2.2, 0);
      g.beginPath();
      a.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      for (let i = b.length - 1; i >= 0; i--) g.lineTo(b[i].x, b[i].y);
      g.closePath();
      g.fillStyle = this.ground('#111214', '#8d8476', 0.6);
      g.fill();
      g.strokeStyle = mix('#0a0a0a', '#5d564b', L); g.lineWidth = 1; g.stroke();
      // sleepers
      g.fillStyle = mix('#090909', '#4a3a2a', L);
      for (let x = -360; x <= 360; x += 0.72) {
        const p = proj(x, z - 1.3), q = proj(x, z + 1.3);
        if (p.s * 0.72 < 2.2) continue;
        const wdt = Math.max(1, p.s * 0.24);
        g.beginPath(); g.moveTo(p.x - wdt / 2, p.y); g.lineTo(p.x + wdt / 2, p.y); g.lineTo(q.x + wdt / 2, q.y); g.lineTo(q.x - wdt / 2, q.y); g.fill();
      }
      // rails
      for (const dz of [-0.72, 0.72]) {
        const r = edge(dz, 0.15);
        g.beginPath(); r.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
        g.strokeStyle = mix('#1a1c1f', '#3c3a37', L); g.lineWidth = 2.4; g.stroke();
        g.strokeStyle = mix('#4a505a', '#e2ded2', L); g.lineWidth = 1.2; g.stroke();
      }
    }
  }

  // the goods loop, laid nearer the box, joining the Down line at both ends
  paintLoop(g, L) {
    const xs = [];
    for (let x = LOOP.in; x <= LOOP.out; x += 1) xs.push(x);
    const edge = (dz, hh) => xs.map((x) => { const z = loopZ(x) + dz; return proj(x, z, hh); });
    const line = (ps) => ps.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.beginPath(); line(edge(-2.2, 0)); for (const p of edge(2.0, 0).reverse()) g.lineTo(p.x, p.y); g.closePath();
    g.fillStyle = this.ground('#141311', '#7d7263', 0.6); g.fill();
    g.fillStyle = mix('#090909', '#4a3a2a', L);
    for (let x = LOOP.in; x <= LOOP.out; x += 0.72) {
      const z = loopZ(x), p = proj(x, z - 1.3), q = proj(x, z + 1.3);
      if (p.s * 0.72 < 2.2) continue;
      const wdt = Math.max(1, p.s * 0.24);
      g.beginPath(); g.moveTo(p.x - wdt / 2, p.y); g.lineTo(p.x + wdt / 2, p.y); g.lineTo(q.x + wdt / 2, q.y); g.lineTo(q.x - wdt / 2, q.y); g.fill();
    }
    for (const dz of [-0.72, 0.72]) {
      g.beginPath(); line(edge(dz, 0.15));
      g.strokeStyle = mix('#1a1c1f', '#3c3a37', L); g.lineWidth = 2.4; g.stroke();
      g.strokeStyle = mix('#40444c', '#c9bfa9', L); g.lineWidth = 1.2; g.stroke();
    }
  }

  paintPoles(g, L) {
    const z = Z.poles, xs = [];
    for (let x = -1100; x <= 1100; x += 55) xs.push(x);
    g.strokeStyle = mix('#08090a', '#4a3d30', L);
    for (const x of xs) {
      const a = proj(x, z, 0), b = proj(x, z, 8);
      if (Math.abs(a.th) > TMAX + 0.05) continue;
      g.lineWidth = Math.max(0.6, a.s * 0.22);
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      g.lineWidth = Math.max(0.5, a.s * 0.1);
      for (const hh of [7.6, 7.0]) { const l = proj(x, z, hh); g.beginPath(); g.moveTo(l.x - a.s * 0.9, l.y); g.lineTo(l.x + a.s * 0.9, l.y); g.stroke(); }
    }
    g.strokeStyle = mix('rgba(10,10,12,0.6)', 'rgba(40,40,40,0.55)', L);
    g.lineWidth = 0.7;
    for (const hh of [7.6, 7.0]) {
      for (const off of [-0.7, 0.7]) {
        g.beginPath();
        for (let i = 0; i + 1 < xs.length; i++) {
          for (let k = 0; k <= 8; k++) {
            const x = xs[i] + (k / 8) * 55, sag = Math.sin((k / 8) * Math.PI) * 0.6;
            const p = proj(x + off, z, hh - sag);
            k === 0 && i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y);
          }
        }
        g.stroke();
      }
    }
  }

  // ---------------- per frame ----------------
  draw(g, w, dt, opts) {
    const clock = w.clock();
    setSun(w.shift.sun);
    const light = lightAt(clock, w.weather);
    this.morning = (clock % 86400) < 12 * 3600;
    this.paintBackground(light, w.weather, w.shift.loop);
    g.save();
    g.beginPath(); g.rect(VIEW.x0, VIEW.y0, this.w, this.h); g.clip();
    g.drawImage(this.bg, VIEW.x0, VIEW.y0);
    this.drawSky(g, light, w, dt);
    this.trainBoxes = [];
    // far line first, then signals on the far side, then the near line
    const trains = w.trains.filter((t) => !t.gone || w.t - t.exitT < 5);
    this.drawSignals(g, w, 'up', light);
    for (const tr of trains) if (tr.line === 'up') this.drawTrain(g, tr, w, light, dt);
    for (const tr of trains) if (tr.line === 'down' && !tr.loop) this.drawTrain(g, tr, w, light, dt);
    this.drawSignals(g, w, 'down', light);
    for (const tr of trains) if (tr.loop) this.drawTrain(g, tr, w, light, dt);
    if (w.shift.loop) this.drawSignals(g, w, 'loop', light);
    this.drawPuffs(g, dt, light, w);
    // darkness over the whole view, then the lights on top of it
    if (light.night > 0.02) {
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = mix('#ffffff', '#2a3350', light.night * 0.92);
      g.fillRect(VIEW.x0, VIEW.y0, this.w, this.h);
      g.globalCompositeOperation = 'source-over';
    }
    if (w.weather === 'fog') {
      const fg = g.createLinearGradient(0, VIEW.y0, 0, VIEW.y1);
      const white = mix('#2c3038', '#c9cdd0', light.day);
      fg.addColorStop(0, rgba(white, 0.97)); fg.addColorStop(0.38, rgba(white, 0.94)); fg.addColorStop(0.6, rgba(white, 0.45)); fg.addColorStop(1, rgba(white, 0.18));
      g.fillStyle = fg; g.fillRect(VIEW.x0, VIEW.y0, this.w, this.h);
      // and thicker along the line, the further it is from the box
      const along = g.createLinearGradient(VIEW.cx - HALF, 0, VIEW.cx + HALF, 0);
      for (let i = 0; i <= 24; i++) along.addColorStop(i / 24, rgba(white, 1 - fogAt((i / 24 - 0.5) * 2 * TMAX)));
      g.fillStyle = along; g.fillRect(VIEW.x0, VIEW.y0, this.w, this.h);
    }
    this.drawLights(g, w, light);
    if (w.weather === 'rain') this.drawRain(g, dt, light);
    if (w.weather === 'snow') this.drawSnow(g, dt, light);
    g.restore();
  }

  drawSky(g, light, w, dt) {
    if (light.night > 0.4 && w.weather === 'clear') {
      g.save(); g.globalAlpha = (light.night - 0.4) / 0.6;
      for (const s of this.stars) { g.fillStyle = `rgba(255,255,240,${s.a})`; g.fillRect(VIEW.x0 + s.x * this.w, VIEW.y0 + s.y * (VIEW.horizon - VIEW.y0 - 20), s.r, s.r); }
      g.restore();
    }
    this.cloudT += dt;
    if (w.weather === 'fog') return;
    const cov = w.weather === 'clear' ? 0.55 : 1;
    g.save();
    for (const c of this.clouds) {
      const x = ((c.x + this.cloudT * c.v) % (this.w + 700)) - 350 + VIEW.x0;
      g.globalAlpha = c.a * cov * (0.35 + 0.65 * light.day);
      g.drawImage(w.weather === 'clear' ? c.img : c.dark, x, VIEW.y0 + c.y, c.img.width * c.k, c.img.height * c.k);
    }
    g.restore();
  }

  // ---------- signals ----------
  drawSignals(g, w, line, light) {
    // your four stop signals are in sight; the distants are round the curve, out of view
    const list = line === 'down'
      ? [['down.hm.home', 'back'], ['down.hm.start', 'front']]
      : line === 'loop' ? [['down.hm.loop', 'front']]
      : [['up.hm.home', 'back'], ['up.hm.start', 'front']];
    const z = line === 'down' ? Z.downSig : line === 'loop' ? Z.loopSig : Z.upSig;
    this.sigLamps = this.sigLamps || {};
    for (const [id, face] of list) {
      const sg = w.sigs[id];
      const x = sToX(sg.line, sg.s);
      const base = proj(x, z, 0), top = proj(x, z, 8.2);
      const k = line === 'loop' ? 1.25 : 1.7; // drawn a little larger than life, so the arms read from the box
      const s = base.s * k;
      const out = Math.sign(x); // arms point away from the box
      const postH = (base.y - top.y) * 1.25;
      const ty = base.y - postH;
      g.save();
      const L = light.day;
      // post and ladder
      g.fillStyle = mix('#3c3e42', '#e9e6dc', L);
      g.fillRect(base.x - 0.16 * s, ty, 0.32 * s, postH);
      g.strokeStyle = mix('#222', '#6b6b6b', L); g.lineWidth = Math.max(0.5, s * 0.03);
      g.beginPath(); g.moveTo(base.x - 0.16 * s, ty); g.lineTo(base.x - 0.16 * s, base.y); g.stroke();
      g.fillStyle = mix('#111', '#1c1c1c', L);
      g.beginPath(); g.moveTo(base.x - 0.22 * s, ty); g.lineTo(base.x, ty - 0.5 * s); g.lineTo(base.x + 0.22 * s, ty); g.fill();
      for (let i = 0; i < 10; i++) { const yy = base.y - (i / 10) * postH * 0.86; g.fillRect(base.x - out * 0.55 * s, yy, out * 0.3 * s, Math.max(0.6, s * 0.03)); }
      // arm (lower quadrant: dropped about 45 degrees when off)
      const ang = sg.arm * 0.78;
      const ax = base.x + out * 0.15 * s, ay = ty + 0.9 * s;
      g.translate(ax, ay);
      g.rotate(out * ang);
      const len = 1.45 * s, hh = 0.3 * s;
      g.fillStyle = face === 'front' ? mix('#3a1110', '#b5221b', L) : mix('#3a3a3a', '#ece9e0', L);
      g.fillRect(0, -hh / 2, out * len, hh);
      g.fillStyle = face === 'front' ? mix('#555', '#f2efe6', L) : mix('#111', '#151515', L);
      g.fillRect(out * len * 0.72, -hh / 2, out * len * 0.1, hh);
      // spectacle
      g.fillStyle = mix('#111', '#222', L);
      g.fillRect(-out * 0.35 * s, -hh * 0.9, out * 0.35 * s, hh * 1.8);
      g.restore();
      this.sigLamps[id] = { x: base.x - out * 0.12 * s, y: ay, s, face, off: sg.off, arm: sg.arm };
      // lamp case
      g.fillStyle = mix('#0d0d0d', '#222', L);
      g.fillRect(base.x - out * 0.42 * s - 0.12 * s, ay - 0.18 * s, 0.3 * s, 0.4 * s);
    }
  }

  drawLights(g, w, light) {
    const fog = w.weather === 'fog', n = fog ? Math.max(0.6, light.night) : light.night;
    const thin = (x) => (fog ? fogAt((x - VIEW.cx) / F) : 1);
    g.save();
    g.globalCompositeOperation = 'lighter';
    if (n >= 0.08) for (const id in this.sigLamps) {
      const L = this.sigLamps[id];
      let col;
      if (L.face === 'front') col = L.arm > 0.5 ? [90, 255, 160] : [255, 60, 40];
      else { if (L.arm > 0.25) continue; col = [255, 245, 220]; } // the back light shows only with the arm on
      glow(g, L.x, L.y, Math.max(4, L.s * (L.face === 'front' ? 1.6 : 0.8)), col, n * (L.face === 'front' ? 0.95 : 0.6) * thin(L.x));
    }
    for (const b of this.lampsThisFrame || []) if (n >= 0.08 || b.tail) glow(g, b.x, b.y, b.r, b.col, (b.tail ? Math.max(0.55, n) : n) * b.a * thin(b.x));
    g.restore();
  }

  // ---------- trains ----------
  drawTrain(g, tr, w, light, dt) {
    const zm = tr.line === 'down' ? Z.down : Z.up;
    const zAt = (x) => (tr.loop ? loopZ(x) : zm);
    const dir = tr.line === 'down' ? 1 : -1;
    const xh = sToX(tr.line, tr.s);
    const vis = visibleX(zm), z = zAt(xh);
    const L = light.day;
    const C = tr.C;
    // wheel rotation
    const turn = (this.wheelTurn.get(tr.id) || 0) + tr.v * dt;
    this.wheelTurn.set(tr.id, turn);
    if (!this.lampsThisFrame || this.lampsFrame !== w.t) { this.lampsThisFrame = []; this.lampsFrame = w.t; }
    const parts = consist(tr);
    let u = 0, minX = 1e9, maxX = -1e9, any = false;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const xa = xh - dir * (u + p.len), xb = xh - dir * u; // xa = rear end, xb = front end of this vehicle
      u += p.len + 0.6;
      const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
      if (hi < -vis || lo > vis) continue;
      any = true;
      minX = Math.min(minX, lo); maxX = Math.max(maxX, hi);
      const last = i === parts.length - 1;
      drawVehicle(g, p, xa, xb, zAt((xa + xb) / 2), dir, L, turn, tr, last, this.lampsThisFrame, light.night);
    }
    if (tr.rem) return;
    if (any) {
      const a = proj(Math.max(minX, -vis), z, 4.2), b = proj(Math.min(maxX, vis), z, 0);
      this.trainBoxes.push({ tr, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: a.y, y1: b.y });
    }
    // smoke: one puff per exhaust beat
    const xc = xh - dir * 3.2;
    if (Math.abs(xc) < vis + 200) {
      const beat = 6.3 / 4 / Math.max(0.5, tr.v);
      const lc = this.lastChuff.get(tr.id) ?? 0;
      const working = tr.acc > 0.01 || tr.v > C.vmax * 0.9;
      const interval = working ? Math.max(0.05, beat) : 0.25;
      if (w.t - lc > interval && (tr.v > 0.3 || this.puffs.length < 600)) {
        this.lastChuff.set(tr.id, w.t);
        const strong = working ? 1 : 0.35;
        if (tr.v > 0.2 || this.puffs.length < 400) this.puffs.push({
          x: xc, z, h: 4.3, vx: -dir * tr.v * 0.15 + this.wind * 0.3, vh: 2.4 * strong + 0.6, r: 0.6, age: 0,
          life: 5 + Math.random() * 3 * strong, dark: C.kind === 'goods' ? 0.55 : 0.3, a: 0.55 * (0.4 + strong * 0.6),
        });
      }
      if (tr.standing && Math.random() < dt * 3) this.puffs.push({ x: xh - dir * 9, z: z - 0.3, h: 2.4, vx: this.wind * 0.3, vh: 0.6, r: 0.4, age: 0, life: 3, dark: 0, a: 0.35 });
    }
  }

  drawPuffs(g, dt, light) {
    const keep = [];
    for (const p of this.puffs) {
      p.age += dt;
      if (p.age > p.life) continue;
      p.x += (p.vx + this.wind) * dt;
      p.h += p.vh * dt;
      p.vh *= Math.pow(0.6, dt);
      p.r += dt * (0.9 + p.age * 0.15);
      keep.push(p);
    }
    this.puffs = keep;
    if (this.puffs.length > 900) this.puffs.splice(0, this.puffs.length - 900);
    g.save();
    const L = light.day;
    for (const p of this.puffs) {
      const q = proj(p.x, p.z, p.h);
      if (q.x < VIEW.x0 - 80 || q.x > VIEW.x1 + 80) continue;
      const r = p.r * q.s * 1.4;
      const fade = 1 - p.age / p.life;
      g.globalAlpha = p.a * fade * fade;
      const img = p.dark > 0.4 ? this.puff.dark : this.puff.light;
      g.filter = 'none';
      g.drawImage(img, q.x - r, q.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    g.restore();
  }

  drawRain(g, dt, light) {
    g.save();
    // streaks outside
    g.strokeStyle = `rgba(200,210,225,${0.18 + light.night * 0.05})`;
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 140; i++) {
      const x = VIEW.x0 + ((i * 137.7 + performance.now() * 0.9 * (0.7 + (i % 5) * 0.08)) % this.w);
      const y = VIEW.y0 + ((i * 61.3 + performance.now() * 1.3 * (0.8 + (i % 7) * 0.05)) % this.h);
      g.moveTo(x, y); g.lineTo(x - 3, y + 14);
    }
    g.stroke();
    // drops on the glass that gather and run
    for (const d of this.drops) {
      d.wait -= dt;
      if (d.wait < 0) { d.v += dt * 30; d.y += d.v * dt; if (Math.random() < dt * 0.6) { d.v = 0; d.wait = 1 + Math.random() * 6; } }
      if (d.y > this.h) { d.y = -5; d.x = Math.random() * this.w; d.v = 0; }
      const x = VIEW.x0 + d.x, y = VIEW.y0 + d.y;
      g.fillStyle = `rgba(20,28,40,${0.25})`;
      g.beginPath(); g.arc(x, y, d.r, 0, 7); g.fill();
      g.fillStyle = `rgba(230,235,245,${0.35 + light.night * 0.2})`;
      g.beginPath(); g.arc(x - d.r * 0.3, y - d.r * 0.35, d.r * 0.35, 0, 7); g.fill();
      if (d.v > 5) { g.strokeStyle = 'rgba(200,210,225,0.18)'; g.lineWidth = d.r * 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 18); g.stroke(); }
    }
    g.restore();
  }

  drawSnow(g, dt, light) {
    g.save();
    g.fillStyle = `rgba(240,244,250,${0.45 + 0.35 * light.day})`;
    for (const f of this.flakes) {
      f.y += dt * (26 + 60 * f.d); f.p += dt * 1.3;
      f.x += dt * (18 + 40 * f.d) + Math.sin(f.p) * 0.4;
      if (f.y > this.h) { f.y = -4; f.x = Math.random() * this.w; }
      if (f.x > this.w) f.x -= this.w;
      const r = 0.7 + f.d * 1.9;
      g.beginPath(); g.arc(VIEW.x0 + f.x, VIEW.y0 + f.y, r, 0, 7); g.fill();
    }
    // a little drift in the corners of the panes
    g.fillStyle = `rgba(214,222,234,${0.5 + 0.4 * light.day})`;
    for (const [x0, x1] of [[40, 400], [416, 768], [784, 1136], [1152, 1504], [1520, 1880]]) {
      g.beginPath(); g.moveTo(x0, VIEW.y1); g.lineTo(x0, VIEW.y1 - 26); g.quadraticCurveTo(x0 + 34, VIEW.y1 - 6, x0 + 120, VIEW.y1 - 3);
      g.lineTo(x1 - 90, VIEW.y1 - 3); g.quadraticCurveTo(x1 - 24, VIEW.y1 - 5, x1, VIEW.y1 - 18); g.lineTo(x1, VIEW.y1); g.fill();
    }
    g.restore();
  }

  trainAt(x, y) {
    for (const b of this.trainBoxes) if (x >= b.x0 && x <= b.x1 && y >= b.y0 - 10 && y <= b.y1 + 6) return b.tr;
    return null;
  }
}

// ---------- vehicles ----------
export function consist(tr) {
  if (tr._consist) return tr._consist;
  const C = tr.C, out = [{ kind: 'loco', len: 11, cls: tr.cls }, { kind: 'tender', len: LOCO_LEN - 11.6, cls: tr.cls }];
  const R = rng((tr.cutId || tr.id) * 17 + 3);
  if (C.kind === 'pass') for (let i = 0; i < C.cars; i++) out.push({ kind: 'coach', len: COACH_LEN - 0.6, brake: i === 0 || i === C.cars - 1 });
  if (C.kind === 'goods') {
    for (let i = 0; i < C.wagons; i++) {
      const r = R();
      out.push({ kind: r < 0.45 ? 'open' : r < 0.7 ? 'van' : r < 0.85 ? 'coal' : 'sheeted', len: WAGON_LEN - 0.6, tone: R() });
    }
    out.push({ kind: 'brakevan', len: VAN_LEN - 0.6 });
    // a divided train: the front part has lost its van, the rest has lost its engine
    if (tr.cut != null) out.length = 2 + tr.cut;
    if (tr.cutFrom != null) out.splice(0, 2 + tr.cutFrom);
  }
  tr._consist = out;
  return out;
}

function quad(g, z, xa, xb, h0, h1) {
  const a = proj(xa, z, h0), b = proj(xb, z, h0), c = proj(xb, z, h1), d = proj(xa, z, h1);
  g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath();
  return { a, b, c, d };
}

function wheel(g, x, z, r, turn, L, big) {
  const p = proj(x, z, r);
  const sx = Math.max(1, Math.abs(proj(x + r, z, r).x - proj(x - r, z, r).x) / 2);
  const sy = Math.max(1, r * p.s);
  g.fillStyle = mix('#050505', '#151515', L);
  g.beginPath(); g.ellipse(p.x, p.y, sx, sy, 0, 0, 7); g.fill();
  if (sy > 5) {
    g.strokeStyle = mix('#1b1b1b', '#555', L);
    g.lineWidth = Math.max(0.7, sy * 0.12);
    g.beginPath(); g.ellipse(p.x, p.y, sx * 0.82, sy * 0.82, 0, 0, 7); g.stroke();
    if (big) {
      g.lineWidth = Math.max(0.5, sy * 0.06);
      const n = 14, a0 = turn / r;
      g.beginPath();
      for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2; g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(a) * sx * 0.8, p.y + Math.sin(a) * sy * 0.8); }
      g.stroke();
    }
    g.fillStyle = mix('#222', '#777', L);
    g.beginPath(); g.ellipse(p.x, p.y, sx * 0.18, sy * 0.18, 0, 0, 7); g.fill();
  }
  return { p, sx, sy };
}

const LIVERY = {
  pass: { body: '#24472e', line: '#d8b25a', dark: '#16301e' },   // North Vale passenger green
  goods: { body: '#1d1d1f', line: '#8a2a20', dark: '#0f0f10' },   // goods engines in black
};

function drawVehicle(g, p, xa, xb, z, dir, L, turn, tr, last, lamps, night) {
  const k = tr.C.kind === 'pass' || tr.C.kind === 'engine' && tr.id % 2 ? 'pass' : 'goods';
  const liv = LIVERY[tr.C.kind === 'pass' ? 'pass' : tr.C.kind === 'engine' ? (tr.id % 2 ? 'pass' : 'goods') : 'goods'];
  const front = (u) => xb - dir * u; // u metres back from this vehicle's front
  const span = (u0, u1) => [Math.min(front(u0), front(u1)), Math.max(front(u0), front(u1))];
  const shade = (c) => mix('#07080a', c, 0.25 + 0.75 * L);
  if (p.kind === 'loco') {
    const big = tr.cls === 'exp';
    const dr = big ? 1.0 : tr.C.kind === 'goods' ? 0.75 : 0.9;
    // frames and running plate
    let [a, b] = span(0, p.len);
    g.fillStyle = shade('#151515'); quad(g, z, a, b, 0.7, 1.4); g.fill();
    g.fillStyle = shade(liv.body); quad(g, z, a, b, 1.35, 1.55); g.fill();
    // buffer beam
    [a, b] = span(-0.4, 0.15); g.fillStyle = shade('#9c2418'); quad(g, z, a, b, 0.75, 1.4); g.fill();
    // boiler
    [a, b] = span(1.6, 7.4);
    const bo = quad(g, z, a, b, 1.75, 3.25);
    const grd = g.createLinearGradient(0, bo.d.y, 0, bo.a.y);
    grd.addColorStop(0, shade(mix(liv.body, '#ffffff', 0.25))); grd.addColorStop(0.35, shade(liv.body)); grd.addColorStop(1, shade(liv.dark));
    g.fillStyle = grd; g.fill();
    // boiler bands
    g.strokeStyle = shade(liv.line); g.lineWidth = 1;
    for (const uu of [2.8, 4.6, 6.4]) { const q0 = proj(front(uu), z, 1.75), q1 = proj(front(uu), z, 3.25); g.beginPath(); g.moveTo(q0.x, q0.y); g.lineTo(q1.x, q1.y); g.stroke(); }
    // smokebox
    [a, b] = span(0.3, 1.7); g.fillStyle = shade('#121212'); quad(g, z, a, b, 1.6, 3.3); g.fill();
    // chimney
    [a, b] = span(0.75, 1.25); g.fillStyle = shade('#0e0e0e'); quad(g, z, a, b, 3.2, 4.15); g.fill();
    [a, b] = span(0.65, 1.35); quad(g, z, a, b, 4.05, 4.25); g.fill();
    // dome and safety valves
    [a, b] = span(3.9, 4.7); g.fillStyle = big ? shade('#c8a24a') : shade(liv.body); quad(g, z, a, b, 3.2, 3.85); g.fill();
    [a, b] = span(6.6, 7.0); g.fillStyle = shade('#b8923c'); quad(g, z, a, b, 3.2, 3.6); g.fill();
    // firebox and cab
    [a, b] = span(7.3, 8.6); g.fillStyle = shade(liv.body); quad(g, z, a, b, 1.5, 3.3); g.fill();
    [a, b] = span(8.4, 10.8); g.fillStyle = shade(liv.body); quad(g, z, a, b, 1.5, 3.7); g.fill();
    [a, b] = span(8.2, 11.0); g.fillStyle = shade('#151515'); quad(g, z, a, b, 3.7, 3.95); g.fill();
    // cab window: the fire glows through it at night
    [a, b] = span(8.9, 9.7); g.fillStyle = night > 0.3 ? `rgba(255,${150 + 40 * Math.random()},70,${0.6 + night * 0.4})` : shade('#2a2f33'); quad(g, z, a, b, 2.6, 3.3); g.fill();
    // lining
    g.strokeStyle = shade(liv.line); g.lineWidth = 0.8;
    [a, b] = span(8.55, 10.65); quad(g, z, a, b, 1.65, 2.45); g.stroke();
    // splashers and wheels
    const wheels = big ? [[1.3, 0.48], [3.1, 0.48], [5.6, dr], [8.4, dr]] : tr.C.kind === 'goods' ? [[2.2, dr], [5.0, dr], [7.8, dr]] : [[2.0, 0.6], [5.4, dr], [8.4, dr]];
    const coupled = [];
    for (const [uu, rr] of wheels) {
      const wv = wheel(g, front(uu), z - 0.05, rr, turn, L, rr > 0.7);
      if (rr > 0.7) coupled.push({ wv, rr });
      if (rr > 0.7) { const [s0, s1] = span(uu - rr - 0.1, uu + rr + 0.1); g.fillStyle = shade(liv.body); const q = quad(g, z - 0.06, s0, s1, 1.45, rr * 2 + 0.15); g.fill(); }
    }
    // coupling rod
    if (coupled.length > 1) {
      const ph = turn / dr;
      g.strokeStyle = mix('#2a2a2a', '#c9c9c3', L);
      g.lineWidth = Math.max(1, coupled[0].wv.sy * 0.16);
      g.beginPath();
      coupled.forEach((c, i) => {
        const x = c.wv.p.x + Math.cos(ph) * c.wv.sx * 0.38, y = c.wv.p.y + Math.sin(ph) * c.wv.sy * 0.38;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.stroke();
    }
    // headlamps by class: express two on the buffer beam, stopping one at the chimney,
    // goods one at the chimney and one over the left buffer, light engine one over the right buffer
    const positions = { exp: [[0.1, 1.6, -0.6], [0.1, 1.6, 0.6]], ord: [[1.0, 3.3, 0]], fit: [[1.0, 3.3, 0], [0.1, 1.6, 0.6]], thr: [[0.1, 1.6, 0.6], [1.0, 3.3, 0]], le: [[0.1, 1.6, -0.6]] }[tr.cls] || [];
    for (const [uu, hh, dz] of positions) {
      const q = proj(front(uu), z - 0.8 + dz * 0.2, hh + 0.2);
      g.fillStyle = mix('#555', '#f4f1e6', L * 0.9 + 0.1);
      g.fillRect(q.x - q.s * 0.18, q.y - q.s * 0.2, q.s * 0.36, q.s * 0.36);
      lamps.push({ x: q.x, y: q.y, r: Math.max(3, q.s * 0.9), col: [255, 240, 200], a: 0.9 });
    }
  } else if (p.kind === 'tender') {
    let [a, b] = span(0, p.len);
    g.fillStyle = shade('#121212'); quad(g, z, a, b, 0.7, 1.35); g.fill();
    g.fillStyle = shade(liv.body); const q = quad(g, z, a, b, 1.3, 3.0); g.fill();
    g.strokeStyle = shade(liv.line); g.lineWidth = 0.8;
    [a, b] = span(0.4, p.len - 0.4); quad(g, z, a, b, 1.5, 2.8); g.stroke();
    g.fillStyle = shade('#0c0c0c'); [a, b] = span(0.5, p.len - 1.0); quad(g, z, a, b, 3.0, 3.35); g.fill();
    for (const uu of [1.3, 3.2, 5.1]) wheel(g, front(uu), z - 0.05, 0.6, turn, L, false);
  } else if (p.kind === 'coach') {
    let [a, b] = span(0, p.len);
    g.fillStyle = shade('#111'); quad(g, z, a, b, 0.55, 1.0); g.fill();
    const body = quad(g, z, a, b, 0.95, 3.6);
    g.fillStyle = shade('#5a1a1c'); g.fill();             // crimson lower panels
    g.fillStyle = shade('#e7dcc0'); quad(g, z, a, b, 2.35, 3.45); g.fill(); // cream upper panels
    g.fillStyle = shade('#3b3b38'); quad(g, z, a, b, 3.55, 3.95); g.fill(); // roof
    g.strokeStyle = shade('#c9a45a'); g.lineWidth = 0.6; quad(g, z, a, b, 1.1, 3.4); g.stroke();
    // compartments: doors and windows
    const comps = 7;
    for (let i = 0; i < comps; i++) {
      const u0 = 0.6 + (i * (p.len - 1.2)) / comps, u1 = u0 + (p.len - 1.2) / comps;
      const [w0, w1] = span(u0 + 0.35, u1 - 0.35);
      const win = quad(g, z, w0, w1, 2.5, 3.25);
      if (night > 0.25) g.fillStyle = `rgba(255,214,140,${0.5 + night * 0.5})`;
      else g.fillStyle = shade('#3a4249');
      g.fill();
      if (night > 0.25) { const c = proj((w0 + w1) / 2, z, 2.9); lamps.push({ x: c.x, y: c.y, r: Math.max(3, c.s * 1.1), col: [255, 200, 120], a: 0.35 }); }
      const d0 = proj(front(u0), z, 1.0), d1 = proj(front(u0), z, 3.4);
      g.strokeStyle = shade('#2a0d0e'); g.lineWidth = 0.7; g.beginPath(); g.moveTo(d0.x, d0.y); g.lineTo(d1.x, d1.y); g.stroke();
    }
    for (const uu of [1.6, 3.4, p.len - 3.4, p.len - 1.6]) wheel(g, front(uu), z - 0.05, 0.48, turn, L, false);
  } else {
    // goods vehicles
    let [a, b] = span(0, p.len);
    g.fillStyle = shade('#121212'); quad(g, z, a, b, 0.55, 1.0); g.fill();
    if (p.kind === 'open' || p.kind === 'coal') {
      g.fillStyle = shade(['#6e5a44', '#5b4a3a', '#7a6650', '#55473b'][Math.floor(p.tone * 4)]);
      quad(g, z, a, b, 0.95, 2.15); g.fill();
      g.strokeStyle = shade('#2b231b'); g.lineWidth = 0.6;
      for (const hh of [1.35, 1.75]) { const q0 = proj(a, z, hh), q1 = proj(b, z, hh); g.beginPath(); g.moveTo(q0.x, q0.y); g.lineTo(q1.x, q1.y); g.stroke(); }
      if (p.kind === 'coal') { g.fillStyle = shade('#151515'); quad(g, z, a + 0.2, b - 0.2, 2.15, 2.5); g.fill(); }
    } else if (p.kind === 'van' || p.kind === 'brakevan') {
      g.fillStyle = shade(p.kind === 'brakevan' ? '#5c5a55' : ['#7d6a52', '#8a5a3c', '#6b5c4d'][Math.floor(p.tone * 3)]);
      quad(g, z, a, b, 0.95, 3.0); g.fill();
      g.fillStyle = shade('#cfcbc0'); quad(g, z, a, b, 3.0, 3.25); g.fill();
      if (p.kind === 'brakevan') { const [v0, v1] = span(p.len - 1.6, p.len); g.fillStyle = shade('#3c3a36'); quad(g, z, v0, v1, 0.95, 3.0); g.fill(); }
    } else {
      g.fillStyle = shade('#2f3a2c'); quad(g, z, a, b, 0.95, 2.5); g.fill();
      g.strokeStyle = shade('#1a2219'); g.lineWidth = 0.6; g.stroke();
    }
    for (const uu of [1.2, p.len - 1.2]) wheel(g, front(uu), z - 0.05, 0.45, turn, L, false);
  }
  // the tail lamp: the proof the whole train has passed
  if (last && tr.tailLamp) {
    const q = proj(xa, z - 0.6, 1.9);
    g.fillStyle = mix('#5a0d08', '#d4281c', 0.6 + 0.4 * L);
    g.beginPath(); g.arc(q.x, q.y, Math.max(2.2, q.s * 0.36), 0, 7); g.fill();
    g.fillStyle = mix('#222', '#efeae0', L); g.fillRect(q.x - q.s * 0.2, q.y - q.s * 0.55, q.s * 0.4, q.s * 0.18);
    lamps.push({ x: q.x, y: q.y, r: Math.max(4, q.s * 1.2), col: [255, 40, 24], a: 1, tail: true });
  }
}

// how much gets through the fog from something on the line, seen at this angle
function fogAt(th) { return Math.exp(-Math.max(0, Z.down / Math.max(0.03, Math.cos(th)) - Z.down) / 70); }

// ---------- sprites ----------
function glow(g, x, y, r, col, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r * 3);
  gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
  gr.addColorStop(0.18, `rgba(${col[0]},${col[1]},${col[2]},${a * 0.55})`);
  gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
  g.fillStyle = gr;
  g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
}

function makePuff() {
  const mk = (c0, c1) => {
    const c = canvas(64, 64), g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, c0); gr.addColorStop(0.6, c1); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return c;
  };
  return { light: mk('rgba(245,245,242,1)', 'rgba(220,222,224,0.45)'), dark: mk('rgba(110,108,106,1)', 'rgba(150,150,150,0.45)') };
}

function makeClouds() {
  const R = rng(33), out = [];
  for (let i = 0; i < 9; i++) {
    const cw = 360 + R() * 300, ch = 70 + R() * 50;
    const mk = (tone) => {
      const c = canvas(cw, ch), g = c.getContext('2d');
      for (let k = 0; k < 18; k++) {
        const x = 40 + R() * (cw - 80), y = ch * 0.45 + (R() - 0.5) * ch * 0.4, r = 20 + R() * 36;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, tone); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      return c;
    };
    out.push({ x: R() * 2400, y: R() * 90, v: 2 + R() * 3, a: 0.5 + R() * 0.4, k: 1, img: mk('rgba(255,252,246,0.8)'), dark: mk('rgba(110,116,124,0.85)') });
  }
  return out;
}

function makeStars() {
  const R = rng(5), out = [];
  for (let i = 0; i < 160; i++) out.push({ x: R(), y: R(), r: R() < 0.9 ? 1 : 2, a: 0.3 + R() * 0.7 });
  return out;
}
