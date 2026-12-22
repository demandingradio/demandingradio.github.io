// The inside of the signal box: everything you touch, and the hit-testing for it.

import { W, H, FONT, canvas, wood, brass, steel, plate, roundRect, screw, shadow, noShadow, wrap, grain, mix, rgba, clamp, spaced, rng } from './paint.js';
import { VIEW, lightAt } from './scene.js';
import { cs, NEIGHBOURS, LOOP } from '../sim/data.js';

export const LAYOUT = {
  lever: (n) => ({ x: 592 + (n - 1) * 105, top: 668, pivot: 1040 }),
  inst: { west: { x: 124, y: 394 }, east: { x: 1396, y: 394 } },
  instW: 400, instH: 234,
  bell: { west: { x: 66, y: 566 }, east: { x: 1854, y: 566 } },
  diagram: { x: 584, y: 462, w: 752, h: 160 },
  card: { x: 26, y: 664, w: 498, h: 200 },
  slate: { x: 26, y: 876, w: 498, h: 190 },
  book: { x: 1398, y: 664, w: 496, h: 402 },
  clock: { x: 960, y: 46, r: 50 },
  speeds: [0, 1, 3, 8, 16],
};
const LC = '#2e6b3c', TOLC = '#a3241c';

// which dial is which: the outer dial on each instrument is your own (trains coming to you)
export function dialGeom(side) {
  const p = LAYOUT.inst[side];
  const outerLeft = side === 'west';
  const L = { x: p.x + 104, y: p.y + 128, r: 62 }, R = { x: p.x + 296, y: p.y + 128, r: 62 };
  const ours = outerLeft ? L : R, theirs = outerLeft ? R : L;
  return { ours, theirs, tapper: { x: p.x + 200, y: p.y + 206, r: 17 } };
}
const POS_ANG = { LC: -0.86, LB: 0, TOL: 0.86 };
// the strip of words under each dial: [position, label, width, colour]
const CELLS = [['LC', 'CLEAR', 56], ['LB', 'BLOCKED', 74], ['TOL', 'ON LINE', 62]];
export function stripCells(d) {
  const total = CELLS.reduce((a, c) => a + c[2], 0);
  let x = d.x - total / 2;
  return CELLS.map(([pos, label, wdt]) => { const r = { pos, label, x, y: d.y + 9, w: wdt, h: 30 }; x += wdt; return r; });
}

export class BoxView {
  constructor() {
    this.bg = null;
    this.anim = { needles: {}, tapDown: { west: 0, east: 0 }, bell: { west: 0, east: 0 }, shake: {}, flash: {} };
    this.hot = null;
  }

  // ---------------- the static room, painted once ----------------
  paintRoom() {
    const c = canvas(W, H), g = c.getContext('2d');
    // walls
    wood(g, 0, 0, W, VIEW.y0, '#3d5a45', 3);                // tongue-and-groove above the window, painted green
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < W; x += 22) g.fillRect(x, 0, 1.5, VIEW.y0);
    wood(g, 0, VIEW.y1, W, 210, '#34503c', 4, true);
    g.fillStyle = 'rgba(0,0,0,0.22)'; for (let x = 0; x < W; x += 26) g.fillRect(x, VIEW.y1, 1.5, 210);
    // window frame (hole left transparent)
    g.save();
    g.fillStyle = '#e2dccb';
    g.beginPath(); g.rect(0, VIEW.y0 - 10, W, VIEW.y1 - VIEW.y0 + 26);
    g.rect(VIEW.x0, VIEW.y0, VIEW.x1 - VIEW.x0, VIEW.y1 - VIEW.y0);
    g.fill('evenodd');
    g.restore();
    // frame bars
    const fx = [VIEW.x0, 408, 776, 1144, 1512, VIEW.x1];
    for (let i = 0; i < fx.length; i++) {
      const x = fx[i];
      const bw = i === 0 || i === fx.length - 1 ? 0 : 16;
      if (bw) bar(g, x - bw / 2, VIEW.y0, bw, VIEW.y1 - VIEW.y0, '#e6e0cf');
      if (i < fx.length - 1) {
        // sash bars: two thin uprights and one rail per frame
        const x0 = x + 8, x1 = fx[i + 1] - 8, wdt = x1 - x0;
        bar(g, x0 + wdt / 2 - 3, VIEW.y0, 6, VIEW.y1 - VIEW.y0, '#e3ddcc');
        bar(g, x0, VIEW.y0 + 74, wdt, 7, '#e3ddcc');
      }
    }
    bar(g, 0, VIEW.y0 - 10, W, 12, '#d8d1bd');
    // sill
    wood(g, 0, VIEW.y1, W, 18, '#c9bfa6', 5);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, VIEW.y1 + 18, W, 5);
    // shelf board
    shadow(g, 14, 6, 0.5);
    wood(g, 0, 628, W, 26, '#5b3820', 6);
    noShadow(g);
    g.fillStyle = 'rgba(255,220,170,0.15)'; g.fillRect(0, 628, W, 2);
    // floor
    wood(g, 0, 654, W, H - 654, '#4a3020', 7);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.5;
    for (let y = 700; y < H; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // the frame bed and the slot each lever rides in
    const x0 = LAYOUT.lever(1).x - 60, x1 = LAYOUT.lever(8).x + 60;
    shadow(g, 18, 8, 0.6);
    g.fillStyle = '#1c1d1f'; roundRect(g, x0, 1000, x1 - x0, 80, 6); g.fill();
    noShadow(g);
    g.fillStyle = steel(g, 0, 1000, 0, 1040); g.globalAlpha = 0.25; g.fillRect(x0, 1000, x1 - x0, 8); g.globalAlpha = 1;
    for (let n = 1; n <= 8; n++) {
      const L = LAYOUT.lever(n);
      g.fillStyle = '#060606'; roundRect(g, L.x - 10, 1006, 20, 40, 3); g.fill();
    }
    // nameboard
    shadow(g, 8, 3, 0.5);
    plate(g, 30, 10, 400, 44, 'HARROW MOOR', { bg: '#151515', fg: '#f1ece0', rim: '#0a0a0a', size: 26, letter: 6 });
    noShadow(g);
    // the code card
    this.paintCard(g);
    grain(g, 0, 0, W, H, 0.9);
    this.bg = c;
  }

  paintCard(g) {
    const { x, y, w, h } = LAYOUT.card;
    shadow(g, 10, 4, 0.5);
    g.fillStyle = '#efe9d8'; roundRect(g, x, y, w, h, 6); g.fill();
    noShadow(g);
    g.strokeStyle = '#1e1b17'; g.lineWidth = 3; roundRect(g, x + 6, y + 6, w - 12, h - 12, 4); g.stroke();
    g.fillStyle = '#1e1b17'; g.font = 'bold 17px ' + FONT.plate; g.textAlign = 'center'; g.textBaseline = 'middle';
    spaced(g, 'BELL CODES', x + w / 2, y + 22, 3);
    g.font = '15px ' + FONT.plate;
    // two columns: what you ask about on the left, everything else on the right
    const asks = [['1', 'Are you there?'], ['4', 'Express'], ['3-1', 'Stopping train'], ['1-3-1', 'Fitted goods'], ['3-2', 'Through goods'], ['2-3', 'Light engine']];
    const rest = [['2', 'Entering section'], ['2-1', 'Out of section'], ['3-5', 'Cancel'], ['6', 'Obstruction danger'], ['9', 'No tail lamp'], ['7-5-5', 'Closing the box']];
    [asks, rest].forEach((rows, k) => rows.forEach(([c, m], i) => {
      const cx = x + 74 + k * 236, yy = y + 54 + i * 25;
      g.textAlign = 'right'; g.font = 'bold 17px ' + FONT.plate; g.fillText(c, cx, yy);
      g.textAlign = 'left'; g.font = '17px ' + FONT.plate; g.fillText(m, cx + 12, yy);
    }));
    g.strokeStyle = 'rgba(30,27,23,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + w / 2 - 12, y + 42); g.lineTo(x + w / 2 - 12, y + h - 16); g.stroke();
    g.textAlign = 'center';
  }

  // ---------------- per frame ----------------
  draw(g, w, ui, dt) {
    if (!this.bg) this.paintRoom();
    g.drawImage(this.bg, 0, 0);
    this.drawClock(g, w);
    this.drawSpeeds(g, ui);
    this.drawDiagram(g, w);
    for (const side of ['west', 'east']) { this.drawBell(g, side, dt); this.drawInstrument(g, w, side, ui, dt); }
    this.drawSlate(g, ui);
    this.drawBook(g, w, ui);
    for (let n = 1; n <= 8; n++) this.drawLever(g, w, n, ui, dt);
    this.drawLight(g, w);
  }

  drawLight(g, w) {
    const light = lightAt(w.clock(), w.weather);
    const n = light.night;
    if (n < 0.03) return;
    g.save();
    g.globalCompositeOperation = 'multiply';
    const gr = g.createRadialGradient(1060, 640, 80, 1060, 640, 1300);
    gr.addColorStop(0, mix('#ffffff', '#c59a6a', n));
    gr.addColorStop(1, mix('#ffffff', '#1d1712', n * 0.95));
    g.fillStyle = gr;
    g.fillRect(0, VIEW.y1 - 12, W, H);
    g.fillRect(0, 0, W, VIEW.y0 - 10);
    g.globalCompositeOperation = 'lighter';
    const lg = g.createRadialGradient(1060, 610, 0, 1060, 610, 520);
    lg.addColorStop(0, `rgba(255,190,110,${0.16 * n})`); lg.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = lg; g.fillRect(500, 200, 1200, 880);
    g.restore();
  }

  drawClock(g, w) {
    const { x, y, r } = LAYOUT.clock;
    g.save();
    shadow(g, 12, 5, 0.5);
    g.fillStyle = brass(g, x - r, y - r, x + r, y + r, true);
    g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.fill();
    noShadow(g);
    g.fillStyle = '#f4efe0'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = '#1b1814'; g.font = 'bold 13px ' + FONT.plate; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ROM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(ROM[i], x + Math.sin(a) * (r - 13), y - Math.cos(a) * (r - 13)); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; const r0 = i % 5 ? r - 3 : r - 5; g.fillRect(x + Math.sin(a) * r0 - 0.5, y - Math.cos(a) * r0 - 0.5, 1, 1); }
    const t = w.clock() % 43200;
    const hand = (a, len, wdt, col) => { g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.sin(a) * 6, y + Math.cos(a) * 6); g.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); g.stroke(); };
    hand((t / 43200) * Math.PI * 2, r * 0.5, 4, '#15120f');
    hand(((t % 3600) / 3600) * Math.PI * 2, r * 0.78, 2.6, '#15120f');
    hand(((t % 60) / 60) * Math.PI * 2, r * 0.82, 1, '#a3241c');
    g.fillStyle = '#15120f'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
    g.restore();
  }

  speedRect(i) { return { x: 1540 + i * 66, y: 12, w: 58, h: 40 }; }
  menuRect() { return { x: 444, y: 12, w: 110, h: 40 }; }
  drawSpeeds(g, ui) {
    const labels = ['\u275a\u275a', '1\u00d7', '3\u00d7', '8\u00d7', '16\u00d7'];
    LAYOUT.speeds.forEach((s, i) => {
      const r = this.speedRect(i);
      const on = ui.paused ? i === 0 : s === ui.speed && !ui.paused;
      const hot = this.hot && this.hot.type === 'speed' && this.hot.i === i;
      g.save();
      shadow(g, 6, 2, 0.5);
      plate(g, r.x, r.y, r.w, r.h, labels[i], { bg: on ? '#e9c770' : hot ? '#d8cfb8' : '#c8bfa8', fg: '#1e1a14', rim: on ? '#5c4310' : '#3a342a', size: 18, letter: 0 });
      g.restore();
    });
    if (ui.forcedRealtime && !ui.paused && ui.speed > 1) {
      g.fillStyle = 'rgba(30,24,16,0.85)'; g.font = 'italic 15px ' + FONT.plate; g.textAlign = 'right';
      g.fillText('bells: running at 1\u00d7', 1530, 33);
    }
    const m = this.menuRect();
    plate(g, m.x, m.y, m.w, m.h, 'MENU', { bg: this.hot && this.hot.type === 'menu' ? '#d8cfb8' : '#c8bfa8', fg: '#1e1a14', size: 17, letter: 2 });
  }

  // ---------------- block instruments ----------------
  drawInstrument(g, w, side, ui, dt) {
    const p = LAYOUT.inst[side], iw = LAYOUT.instW, ih = LAYOUT.instH;
    const nb = w.nb[side], def = NEIGHBOURS[side];
    const D = dialGeom(side);
    g.save();
    shadow(g, 16, 8, 0.55);
    g.fillStyle = '#4a2415'; roundRect(g, p.x, p.y, iw, ih, 10); g.fill();
    noShadow(g);
    wood(g, p.x + 4, p.y + 4, iw - 8, ih - 8, '#5e2c18', side === 'west' ? 41 : 42);
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2; roundRect(g, p.x + 4, p.y + 4, iw - 8, ih - 8, 8); g.stroke();
    plate(g, p.x + 60, p.y + 12, iw - 120, 30, def.name.toUpperCase(), { bg: '#141414', fg: '#ecdcb0', rim: '#c9a050', size: 17, letter: 4 });
    // dials
    const ourLine = def.rearLine, theirLine = def.advLine;
    this.drawDial(g, D.ours, w.handles[ourLine], 'ours:' + side, dt, ui, side);
    this.drawDial(g, D.theirs, nb.handle, 'theirs:' + side, dt, ui, side);
    g.fillStyle = '#ecdcb0'; g.font = 'bold 13px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
    const arrowIn = side === 'west' ? '\u2192' : '\u2190', arrowOut = side === 'west' ? '\u2190' : '\u2192';
    spaced(g, 'FROM ' + def.name.toUpperCase() + ' ' + arrowIn, D.ours.x, D.ours.y + 54, 1);
    spaced(g, 'TO ' + def.name.toUpperCase() + ' ' + arrowOut, D.theirs.x, D.theirs.y + 54, 1);
    g.fillStyle = 'rgba(236,220,176,0.6)'; g.font = 'bold 11px ' + FONT.sans;
    spaced(g, 'YOU TURN THIS', D.ours.x, D.ours.y + 70, 1);
    spaced(g, `${nb.he.toUpperCase()} TURNS THIS`, D.theirs.x, D.theirs.y + 70, 1);
    // tapper
    const tp = D.tapper, down = this.anim.tapDown[side];
    this.anim.tapDown[side] = Math.max(0, down - dt * 8);
    const hot = this.hot && this.hot.type === 'tap' && this.hot.side === side;
    g.fillStyle = '#20150e'; g.beginPath(); g.arc(tp.x, tp.y + 2, tp.r + 5, 0, 7); g.fill();
    g.fillStyle = brass(g, tp.x - tp.r, tp.y - tp.r, tp.x + tp.r, tp.y + tp.r);
    g.beginPath(); g.arc(tp.x, tp.y + down * 3, tp.r - down * 1.5, 0, 7); g.fill();
    if (hot) { g.strokeStyle = 'rgba(255,235,170,0.9)'; g.lineWidth = 2.5; g.beginPath(); g.arc(tp.x, tp.y, tp.r + 7, 0, 7); g.stroke(); }
    g.fillStyle = '#2a1a0b'; g.font = 'bold 11px ' + FONT.sans; g.fillText('TAP', tp.x, tp.y + down * 3 + 1);
    g.fillStyle = 'rgba(236,220,176,0.75)'; g.font = '12px ' + FONT.sans;
    g.fillText(side === 'west' ? 'key Q' : 'key P', tp.x, tp.y + 27);
    // what you're tapping, as you tap it
    const tr = w.taps[side];
    if (tr.busy) {
      const code = tr.pending();
      const prog = tr.progress(w.t);
      const bx = side === 'west' ? p.x + iw + 8 : p.x - 8 - 120;
      g.fillStyle = 'rgba(18,22,20,0.92)'; roundRect(g, bx, p.y + 150, 120, 56, 6); g.fill();
      g.strokeStyle = '#8a8f87'; g.lineWidth = 2; roundRect(g, bx, p.y + 150, 120, 56, 6); g.stroke();
      g.fillStyle = '#f2f0e6'; g.font = '26px ' + FONT.chalk; g.textAlign = 'center';
      g.fillText(cs(code), bx + 60, p.y + 174);
      g.fillStyle = '#e9c770'; g.fillRect(bx + 10, p.y + 196, 100 * prog, 4);
    }
    g.restore();
  }

  drawDial(g, d, pos, key, dt, ui, side) {
    const cur = this.anim.needles[key] ?? POS_ANG[pos];
    const target = POS_ANG[pos];
    const nv = cur + (target - cur) * Math.min(1, dt * 9);
    this.anim.needles[key] = nv;
    const ours = key.startsWith('ours');
    const hotPos = ours && this.hot && this.hot.type === 'handle' && this.hot.side === side ? this.hot.pos : null;
    g.save();
    // a half-moon face in a brass rim
    g.fillStyle = brass(g, d.x - d.r, d.y - d.r, d.x + d.r, d.y, true);
    g.beginPath(); g.arc(d.x, d.y, d.r + 6, Math.PI, 0); g.lineTo(d.x + d.r + 6, d.y + 6); g.lineTo(d.x - d.r - 6, d.y + 6); g.closePath(); g.fill();
    g.fillStyle = '#f3eedf';
    g.beginPath(); g.arc(d.x, d.y, d.r, Math.PI, 0); g.closePath(); g.fill();
    const sect = { LC: [-1.35, -0.44, LC], LB: [-0.42, 0.42, '#3b3b3b'], TOL: [0.44, 1.35, TOLC] };
    for (const ps in sect) {
      const [a0, a1, col] = sect[ps];
      g.fillStyle = pos === ps ? col : hotPos === ps ? rgba(col, 0.4) : rgba(col, 0.13);
      g.beginPath(); g.moveTo(d.x, d.y); g.arc(d.x, d.y, d.r - 4, -Math.PI / 2 + a0, -Math.PI / 2 + a1); g.closePath(); g.fill();
    }
    // needle
    g.strokeStyle = '#141414'; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x + Math.sin(nv) * (d.r - 9), d.y - Math.cos(nv) * (d.r - 9)); g.stroke();
    g.fillStyle = brass(g, d.x - 9, d.y - 9, d.x + 9, d.y + 9);
    g.beginPath(); g.arc(d.x, d.y, 8, 0, 7); g.fill();
    // the words, big enough to read at a glance
    for (const c of stripCells(d)) {
      const col = sect[c.pos][2], on = pos === c.pos, hot = hotPos === c.pos;
      g.fillStyle = on ? col : hot ? '#fff6dc' : '#d9d1bb';
      g.fillRect(c.x, c.y, c.w, c.h);
      g.strokeStyle = '#20150e'; g.lineWidth = 1.5; g.strokeRect(c.x, c.y, c.w, c.h);
      g.fillStyle = on ? '#fbf7ea' : '#5a5246';
      g.font = 'bold 13px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(c.label, c.x + c.w / 2, c.y + c.h / 2 + 1);
    }
    if (ours) {
      g.strokeStyle = 'rgba(233,199,112,0.9)'; g.lineWidth = 2;
      const cs0 = stripCells(d); g.strokeRect(cs0[0].x - 3, cs0[0].y - 3, 192 + 0, cs0[0].h + 6);
    }
    g.restore();
  }

  drawBell(g, side, dt) {
    const b = LAYOUT.bell[side];
    const k = this.anim.bell[side];
    this.anim.bell[side] = Math.max(0, k - dt * 2.2);
    g.save();
    shadow(g, 10, 5, 0.5);
    wood(g, b.x - 50, b.y + 6, 100, 62, '#4c2614', side === 'west' ? 51 : 52);
    noShadow(g);
    const wob = k * Math.sin(performance.now() * 0.09) * 1.6;
    g.translate(b.x + wob, b.y);
    g.fillStyle = brass(g, -38, -40, 38, 10);
    g.beginPath(); g.moveTo(-38, 6); g.bezierCurveTo(-38, -46, 38, -46, 38, 6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(80,55,15,0.8)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = brass(g, -6, -38, 6, -30, true); g.beginPath(); g.arc(0, -30, 6, 0, 7); g.fill();
    if (k > 0.05) {
      g.strokeStyle = `rgba(255,240,200,${k * 0.7})`; g.lineWidth = 2;
      for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(0, -10, 40 + i * 10 * (1 - k * 0.3), -Math.PI * 0.85, -Math.PI * 0.15); g.stroke(); }
    }
    g.restore();
    g.fillStyle = 'rgba(236,220,176,0.85)'; g.font = 'bold 12px ' + FONT.sans; g.textAlign = 'center';
    g.fillText(NEIGHBOURS[side].name.toUpperCase() + ' BELL', b.x, b.y + 58);
  }

  // ---------------- the diagram: a live map of the line ----------------
  // Your two neighbours' boxes sit at the ends, you in the middle. Each half of each track is a
  // section, coloured by what the block instruments say about it, and the trains move along it.
  diagramX(wx) {
    const { x, w: dw } = LAYOUT.diagram;
    const half = dw / 2 - 64;
    const v = Math.min(1.08, Math.abs(wx) / 3200);
    return x + dw / 2 + Math.sign(wx) * Math.pow(v, 0.6) * half;
  }
  sectionState(w, line, half) {
    // half: 'rear' = the section a train enters before reaching you; 'adv' = the one after you
    if (half === 'rear') return w.handles[line];
    const nb = w.nb[line === 'down' ? 'east' : 'west'];
    return nb.handle;
  }
  drawDiagram(g, w) {
    const { x, y, w: dw, h: dh } = LAYOUT.diagram;
    const X = (wx) => this.diagramX(wx);
    g.save();
    shadow(g, 12, 6, 0.5);
    g.fillStyle = '#f1ecdc'; roundRect(g, x, y, dw, dh, 6); g.fill();
    noShadow(g);
    g.strokeStyle = '#1e1b17'; g.lineWidth = 2.5; roundRect(g, x + 5, y + 5, dw - 10, dh - 10, 4); g.stroke();
    const yUp = y + 54, yDown = y + 100;
    const xW = X(-3000), xE = X(3000), xC = X(0);
    // the sections, coloured by state
    const COL = { LB: null, LC: '#3f8f4e', TOL: '#c2412f' };
    const WORD = { LB: 'BLOCKED', LC: 'CLEAR', TOL: 'TRAIN ON LINE' };
    const band = (x0, x1, yy, st, labelAbove) => {
      if (COL[st]) { g.fillStyle = rgba(COL[st], 0.32); g.fillRect(Math.min(x0, x1), yy - 9, Math.abs(x1 - x0), 18); }
      g.fillStyle = COL[st] || '#8a8170'; g.font = 'bold 11px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
      spaced(g, WORD[st], x0 < xC ? x0 + (x1 - x0) * 0.26 : x0 + (x1 - x0) * 0.74, labelAbove ? yy - 17 : yy + 17, 1);
    };
    // Down line: Ellerby -> you (rear), you -> Saltram (adv). Up line: Saltram -> you (rear), you -> Ellerby (adv).
    band(xW + 18, xC - 24, yDown, this.sectionState(w, 'down', 'rear'), false);
    band(xC + 24, xE - 18, yDown, this.sectionState(w, 'down', 'adv'), false);
    band(xC + 24, xE - 18, yUp, this.sectionState(w, 'up', 'rear'), true);
    band(xW + 18, xC - 24, yUp, this.sectionState(w, 'up', 'adv'), true);
    // rails
    g.strokeStyle = '#1e1b17'; g.lineWidth = 3;
    for (const yy of [yUp, yDown]) { g.beginPath(); g.moveTo(x + 18, yy); g.lineTo(x + dw - 18, yy); g.stroke(); }
    // the goods loop, below the Down line
    const yLoop = yDown + 34, lx0 = X(LOOP.in), lx1 = X(LOOP.out);
    if (w.shift.loop) {
      const set = w.frame.get(4).rev;
      g.lineWidth = 2.5; g.strokeStyle = set ? '#1e1b17' : '#7d7566';
      g.beginPath(); g.moveTo(lx0 - 6, yDown); g.lineTo(lx0 + 12, yLoop); g.lineTo(lx1 - 12, yLoop); g.lineTo(lx1 + 6, yDown); g.stroke();
      g.fillStyle = set ? '#1e1b17' : '#7d7566'; g.font = 'bold 9px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('4', lx0 - 6, yLoop - 8);
    }
    g.strokeStyle = '#1e1b17';
    g.font = 'bold 11px ' + FONT.plate; g.fillStyle = '#1e1b17'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('\u2190 UP', x + 18, yUp - 12);
    g.textAlign = 'right'; g.fillText('DOWN \u2192', x + dw - 18, yDown + 13);
    // the three boxes
    const boxAt = (bx, name, me) => {
      g.fillStyle = me ? '#1e1b17' : '#5a5046';
      g.fillRect(bx - (me ? 22 : 16), (yUp + yDown) / 2 - 9, me ? 44 : 32, 18);
      g.fillStyle = '#f1ecdc'; g.font = 'bold 9px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(me ? 'YOU' : 'BOX', bx, (yUp + yDown) / 2 + 0.5);
      g.fillStyle = '#1e1b17'; g.font = 'bold 12px ' + FONT.plate;
      spaced(g, name, bx, y + 20, 1.2);
    };
    boxAt(xW, 'ELLERBY', false); boxAt(xE, 'SALTRAM', false); boxAt(xC, 'HARROW MOOR', true);
    // signals: on the Down line they stand below the track, on the Up line above it
    const sigs = [[1, 'down.hm.dist'], [2, 'down.hm.home'], [3, 'down.hm.start'], [6, 'up.hm.start'], [7, 'up.hm.home'], [8, 'up.hm.dist']];
    if (w.shift.loop) sigs.push([5, 'down.hm.loop']);
    for (const [n, id] of sigs) {
      const sg = w.sigs[id];
      const wx = sg.line === 'down' ? sg.s : -sg.s;
      const lp = sg.kind === 'loop', px0 = lp ? lx1 + 8 : X(wx), up = sg.line === 'up';
      const ty = up ? yUp : lp ? yLoop - 18 : yDown;
      const py = up ? ty - 13 : ty + 13;
      g.strokeStyle = '#1e1b17'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(px0, ty); g.lineTo(px0, py); g.stroke();
      const dist = sg.kind === 'dist';
      g.fillStyle = sg.off ? '#2e8b45' : dist ? '#d09a1e' : '#b5221b';
      g.beginPath(); g.arc(px0, py + (up ? -5 : 5), 6.5, 0, 7); g.fill();
      g.strokeStyle = '#1e1b17'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 9px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(n), px0, py + (up ? -5 : 5) + 0.5);
    }
    // the trains: a dark bar from engine to tail, lamp at the front, red tail lamp at the back
    g.save();
    g.beginPath(); g.rect(x + 8, y + 8, dw - 16, dh - 16); g.clip();
    for (const tr of w.trains) {
      if (tr.gone || (tr.rem && !tr.known)) continue; // nobody knows about lost wagons until they are counted
      const sgn = tr.line === 'down' ? 1 : -1, yy = w.inLoop(tr) ? yLoop : tr.line === 'down' ? yDown : yUp;
      const hx = X(sgn * tr.s), tx = X(sgn * (tr.s - tr.len));
      const x0 = Math.min(hx, tx), x1 = Math.max(hx, tx, x0 + 6);
      g.fillStyle = tr.rem ? '#a3241c' : '#1e1b17'; roundRect(g, x0, yy - 5, Math.max(6, x1 - x0), 10, 3); g.fill();
      if (tr.rem) continue;
      g.fillStyle = '#f6e7a8'; g.beginPath(); g.arc(hx, yy, 2.5, 0, 7); g.fill();
    }
    g.restore();
    g.restore();
  }

  // ---------------- levers ----------------
  leverGeom(w, n) {
    const L = LAYOUT.lever(n), lv = w.frame.get(n);
    const p = lv.pos;
    const ease = p * p * (3 - 2 * p);
    const top = L.top + ease * 190;
    const width = 20 + ease * 7;
    const shake = this.anim.shake[n] || 0;
    const sx = Math.sin(performance.now() * 0.08) * shake * 5;
    return { x: L.x + sx, top, width, pivot: L.pivot, ease };
  }
  drawLever(g, w, n, ui, dt) {
    const lv = w.frame.get(n), G = this.leverGeom(w, n);
    if (this.anim.shake[n]) this.anim.shake[n] = Math.max(0, this.anim.shake[n] - dt * 3);
    const col = lv.kind === 'dist' ? '#d6a21f' : lv.kind === 'spare' ? '#ece8de' : lv.kind === 'points' ? '#34363a' : '#b8251c';
    const hot = this.hot && this.hot.type === 'lever' && this.hot.n === n;
    const flash = this.anim.flash[n] || 0;
    if (flash) this.anim.flash[n] = Math.max(0, flash - dt * 1.2);
    g.save();
    // shadow on the floor
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath(); g.ellipse(G.x + 30 + G.ease * 10, 1060, 30, 7, 0, 0, 7); g.fill();
    // the lever
    const x = G.x, t = G.top, b = G.pivot, wd = G.width;
    shadow(g, 10, 5, 0.5);
    g.fillStyle = col;
    g.beginPath(); g.moveTo(x - wd * 0.42, b); g.lineTo(x - wd / 2, t + 70); g.lineTo(x + wd / 2, t + 70); g.lineTo(x + wd * 0.42, b); g.closePath(); g.fill();
    noShadow(g);
    const sh = g.createLinearGradient(x - wd / 2, 0, x + wd / 2, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0.28)'); sh.addColorStop(0.4, 'rgba(255,255,255,0.05)'); sh.addColorStop(1, 'rgba(0,0,0,0.35)');
    g.fillStyle = sh; g.fill();
    // polished steel handle and catch handle
    g.fillStyle = steel(g, x - wd / 2, 0, x + wd / 2, 0);
    roundRect(g, x - wd * 0.36, t, wd * 0.72, 78, wd * 0.3); g.fill();
    g.fillStyle = steel(g, x - wd, 0, x + wd, 0);
    roundRect(g, x - wd * 0.62, t + 78 - G.ease * 6, wd * 1.24, 10, 4); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 1; g.stroke();
    // number plate
    const ny = t + 116 + G.ease * 10, nr = 17 + G.ease * 3;
    g.fillStyle = flash > 0 ? mix('#f6f1e2', '#ffd75a', Math.abs(Math.sin(flash * 14))) : '#f6f1e2';
    g.beginPath(); g.arc(x, ny, nr, 0, 7); g.fill();
    g.strokeStyle = '#1b1814'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#1b1814'; g.font = `bold ${21 + G.ease * 3}px ` + FONT.plate; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(n), x, ny + 1);
    if (hot) { g.strokeStyle = 'rgba(255,236,170,0.95)'; g.lineWidth = 3; g.beginPath(); g.arc(x, ny, nr + 6, 0, 7); g.stroke(); }
    g.restore();
    // the lead plate on the frame
    const L = LAYOUT.lever(n);
    const name = lv.name.toUpperCase().replace('STARTING', 'START');
    g.fillStyle = '#d9d2bf'; roundRect(g, L.x - 48, 1050, 96, 24, 3); g.fill();
    g.fillStyle = '#1b1814'; g.font = 'bold 11px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(name, L.x, 1062.5);
  }

  // ---------------- the slate: hints, or what you were told ----------------
  drawSlate(g, ui) {
    const { x, y, w, h } = LAYOUT.slate;
    g.save();
    shadow(g, 10, 4, 0.5);
    wood(g, x, y, w, h, '#6a4527', 61);
    noShadow(g);
    g.fillStyle = '#26302b'; roundRect(g, x + 10, y + 10, w - 20, h - 20, 3); g.fill();
    grain(g, x + 10, y + 10, w - 20, h - 20, 1.5);
    g.fillStyle = 'rgba(240,240,232,0.9)';
    g.textAlign = 'left'; g.textBaseline = 'top';
    const items = ui.slate || [];
    let yy = y + 22;
    g.font = '17px ' + FONT.chalk;
    if (!items.length) {
      g.fillStyle = 'rgba(240,240,232,0.45)';
      for (const ln of wrap(g, ui.slateIdle || 'All quiet.', w - 60)) { g.fillText(ln, x + 26, yy); yy += 23; }
    }
    for (const [i, it] of items.entries()) {
      g.fillStyle = i === 0 ? 'rgba(250,250,240,0.95)' : 'rgba(235,235,225,0.6)';
      g.font = (i === 0 ? '17px ' : '15px ') + FONT.chalk;
      const lines = wrap(g, it, w - 60);
      for (const ln of lines) { if (yy > y + h - 34) break; g.fillText(ln, x + 26, yy); yy += i === 0 ? 23 : 20; }
      yy += 6;
      if (yy > y + h - 34) break;
    }
    g.restore();
  }

  // ---------------- the book: working timetable and train register ----------------
  drawBook(g, w, ui) {
    const { x, y, w: bw, h: bh } = LAYOUT.book;
    g.save();
    shadow(g, 16, 8, 0.55);
    g.fillStyle = '#3b1f12'; roundRect(g, x, y, bw, bh, 8); g.fill();
    noShadow(g);
    const pw = (bw - 24) / 2;
    for (const k of [0, 1]) {
      const px = x + 10 + k * (pw + 4);
      const pg = g.createLinearGradient(px, 0, px + pw, 0);
      pg.addColorStop(0, k ? '#d8ceb4' : '#efe6cc'); pg.addColorStop(0.08, '#f1e9d1'); pg.addColorStop(0.92, '#efe6cc'); pg.addColorStop(1, k ? '#efe6cc' : '#d8ceb4');
      g.fillStyle = pg; g.fillRect(px, y + 10, pw, bh - 20);
      g.strokeStyle = 'rgba(80,110,150,0.25)'; g.lineWidth = 1;
      for (let yy = y + 58; yy < y + bh - 16; yy += 26) { g.beginPath(); g.moveTo(px + 6, yy); g.lineTo(px + pw - 6, yy); g.stroke(); }
    }
    g.fillStyle = '#2a1e14'; g.font = 'bold 13px ' + FONT.plate; g.textAlign = 'center'; g.textBaseline = 'middle';
    spaced(g, 'WORKING TIMETABLE', x + 10 + pw / 2, y + 30, 1.5);
    spaced(g, 'TRAIN REGISTER', x + 14 + pw * 1.5, y + 30, 1.5);
    // left page: what's coming
    g.textAlign = 'left';
    const rows = ui.timetable || [];
    rows.slice(0, 13).forEach((r, i) => {
      const yy = y + 52 + i * 26;
      g.fillStyle = r.done ? 'rgba(40,30,20,0.4)' : r.now ? '#7a1a14' : '#2a1e14';
      g.font = (r.now ? 'bold ' : '') + '15px ' + FONT.plate;
      g.fillText(r.time, x + 18, yy + 13);
      g.fillText(r.line === 'down' ? 'D \u2192' : '\u2190 U', x + 62, yy + 13);
      g.fillText(r.code, x + 104, yy + 13);
      g.font = (r.now ? 'bold ' : '') + '13px ' + FONT.plate;
      g.fillText(r.late ? r.short.replace(/ (train|engine|goods)$/, '') : r.short, x + 150, yy + 13);
      if (r.late) { g.textAlign = 'right'; g.fillStyle = '#8a1a10'; g.fillText('+' + r.late, x + pw + 2, yy + 13); g.textAlign = 'left'; }
      if (r.done) { g.strokeStyle = 'rgba(60,40,30,0.5)'; g.beginPath(); g.moveTo(x + 16, yy + 13); g.lineTo(x + pw + 2, yy + 13); g.stroke(); }
    });
    // right page: what has happened, in pencil
    const lines = ui.register || [];
    const px = x + 14 + pw;
    g.font = '15px ' + FONT.hand;
    lines.slice(-13).forEach((ln, i) => {
      const yy = y + 52 + i * 26;
      g.fillStyle = ln.bad ? '#8a1a10' : '#2b2c3a';
      let txt = ln.text;
      while (g.measureText(txt).width > pw - 16 && txt.length > 4) txt = txt.slice(0, -2);
      if (txt !== ln.text) txt = txt.trim() + '\u2026';
      g.fillText(txt, px + 8, yy + 13);
    });
    g.restore();
  }

  // ---------------- hit testing ----------------
  hit(x, y, w) {
    for (let i = 0; i < LAYOUT.speeds.length; i++) { const r = this.speedRect(i); if (inR(x, y, r)) return { type: 'speed', i }; }
    if (inR(x, y, this.menuRect())) return { type: 'menu' };
    for (const side of ['west', 'east']) {
      const D = dialGeom(side);
      if (Math.hypot(x - D.tapper.x, y - D.tapper.y) < D.tapper.r + 8) return { type: 'tap', side };
      const o = D.ours, dx = x - o.x, dy = y - o.y, r = Math.hypot(dx, dy);
      for (const c of stripCells(o)) if (x >= c.x && x <= c.x + c.w && y >= c.y - 2 && y <= c.y + c.h + 2) return { type: 'handle', side, line: NEIGHBOURS[side].rearLine, pos: c.pos };
      if (r < o.r + 8 && dy < 4) {
        const a = Math.atan2(dx, -dy);
        const pos = a < -0.43 ? 'LC' : a > 0.43 ? 'TOL' : 'LB';
        return { type: 'handle', side, line: NEIGHBOURS[side].rearLine, pos };
      }
      const t = D.theirs;
      if (Math.hypot(x - t.x, y - t.y) < t.r + 10 && y < t.y + 40) return { type: 'repeater', side };
      const b = LAYOUT.bell[side];
      if (Math.hypot(x - b.x, y - b.y + 10) < 45) return { type: 'bell', side };
    }
    for (let n = 1; n <= 8; n++) {
      const G = this.leverGeom(w, n);
      if (x > G.x - 34 && x < G.x + 34 && y > G.top - 10 && y < G.pivot + 40) return { type: 'lever', n };
    }
    if (inR(x, y, LAYOUT.book)) return { type: 'book' };
    if (inR(x, y, LAYOUT.card)) return { type: 'card' };
    if (inR(x, y, LAYOUT.slate)) return { type: 'slate' };
    if (inR(x, y, LAYOUT.diagram)) return { type: 'diagram' };
    if (x > VIEW.x0 && x < VIEW.x1 && y > VIEW.y0 && y < VIEW.y1) return { type: 'window' };
    return null;
  }
}

function inR(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function bar(g, x, y, w, h, col) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
  const sh = w > h ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0);
  sh.addColorStop(0, 'rgba(255,255,255,0.4)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.25)');
  g.fillStyle = sh; g.fillRect(x, y, w, h);
}
