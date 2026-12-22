// The picture: flat paper shapes with the ink line printed slightly out of place, like a 1950s cartoon.
const INK = '#1a1420', P = (d) => new Path2D(d), { sin, cos, PI, max, min, abs, round } = Math;
let c, T = 0;
function shape(fill, p, { ink = true, w = 3, ox = 3, oy = -2, line = INK } = {}) { if (typeof p === 'string') p = P(p); if (fill) { c.fillStyle = fill; c.fill(p); } if (ink) { c.save(); c.translate(ox, oy); c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = line; c.stroke(p); c.restore(); } }
const el = (x, y, rx, ry = rx, r = 0) => { const p = new Path2D(); p.ellipse(x, y, max(0.1, rx), max(0.1, ry), r, 0, 7); return p; }, box = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const line = (d, col = INK, w = 3) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(typeof d === 'string' ? P(d) : d); };
const at = (x, y, r, f, sx = 1, sy = sx) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); f(); c.restore(); };

// eyes do most of the acting
function face(a, r, { es = 0.2, gap = 0.38, ey = -0.08, mouthY = 0.48, nose, mouthW = 0.3, brow = INK, white = '#fffdf4', lidc } = {}) {
  const fx = a.face * r * 0.36, blink = (T * 0.31 + r) % 1 < 0.025 ? 1 : 0, lid = max(a.lid, blink), e = r * es * (1 + max(0, -a.lid + 0.05) * 3);
  for (const s of [-1, 1]) { const x = fx + s * r * gap * (1 - abs(a.face) * 0.22), y = r * ey; if (lid > 0.93) { line(`M${x - e} ${y}q${e} ${e * 0.7} ${e * 2} 0`, INK, 3); } else { shape(white, el(x, y, e, e * 1.18), { ink: false }); c.save(); c.clip(el(x, y, e, e * 1.18)); c.fillStyle = INK; c.fill(el(x + a.px * e * 0.5, y + a.py * e * 0.55, e * 0.42, e * 0.48)); if (lid > 0.03) { c.fillStyle = lidc; c.fillRect(x - e * 1.2, y - e * 1.3, e * 2.4, e * 2.4 * lid); line(`M${x - e * 1.1} ${y - e * 1.2 + e * 2.36 * lid}h${e * 2.2}`, INK, 2.5); } c.restore(); }
    const by = y - e * 1.75 - a.brow * r * 0.17, sl = a.brow < 0 ? s * a.brow * r * 0.2 : 0; line(`M${x - e} ${by + s * -sl * 0.6 * -1}L${x + e} ${by - s * -sl * 0.6 * -1}`, brow, r * 0.09); }
  if (nose) nose(fx); const my = r * mouthY, mw = r * mouthW, talk = a.talk ? 0.35 + 0.65 * abs(sin(T * 17 + r) * sin(T * 7.3)) : 0, o = max(talk, a.open);
  if (o > 0.12) shape('#5b1a26', el(fx, my, mw * (0.55 + 0.2 * cos(T * 9)), r * 0.2 * o), { w: 2.5, ox: 1, oy: -1 }); else line(`M${fx - mw} ${my}Q${fx} ${my + a.smile * r * 0.42} ${fx + mw} ${my}`, INK, 3.2);
}
const bob = (a, n = 1) => a.walk ? abs(sin(a.walk * 11)) * 6 * n : a.talk ? abs(sin(T * 9)) * 2.4 : 0;
const steam = (x, y) => { for (let i = 0; i < 2; i++) line(`M${x + i * 13 - 6} ${y}q${6 * sin(T * 3 + i)} -9 0 -17q${-6 * sin(T * 3 + i)} -8 0 -15`, 'rgba(255,253,244,.55)', 2.5); };
const bowl = (x, y, k = 1) => at(x, y, 0, () => { steam(0, -14); shape('#d9532c', el(0, -7, 25, 7), { ink: false }); shape('#fffdf4', 'M-28 -8H28Q24 15 0 15Q-24 15 -28 -8Z'); }, k);

function lordTop(a, bed = true) {
  const s = a.up > 1.5 ? 0 : 0; shape('#f4ecd8', 'M-46 150Q-58 40 -28 8Q0 -8 28 8Q58 40 46 150Z'); line('M0 22V92M-9 40H9M-9 60H9', '#b9a98c', 3);
  at(4, -36, a.tilt * 1.1 + 0.02 * sin(T * 1.3), () => {
    shape('#f0b39b', 'M-40 -26Q-44 34 -8 46Q30 46 38 12Q46 -40 8 -50Q-30 -52 -40 -26Z'); shape('#f0b39b', el(-41 + a.face * -4, 2, 9, 13)); const n = (fx) => shape('#e58e78', `M${fx - 4} -8Q${fx + 24 * (a.face || 0.2) + 4} 8 ${fx + 5 + 9 * a.face} 17Q${fx - 14} 20 ${fx - 11} 8Z`, { ox: 2, oy: -1 });
    face(a, 44, { es: 0.19, ey: -0.14, mouthY: 0.72, mouthW: 0.2, nose: n, brow: '#fffdf4', lidc: '#d9937e' }); const fx = a.face * 15; shape('#fffdf4', `M${fx} 19Q${fx + 22} 12 ${fx + 39} 31Q${fx + 18} 33 ${fx} 25Q${fx - 18} 33 ${fx - 39} 31Q${fx - 22} 12 ${fx} 19Z`, { ox: 2 });
    shape('#c8452f', `M-43 -25Q-20 -66 14 -57Q38 -52 40 -24Q0 -37 -43 -25Z`); shape('#c8452f', `M8 -57Q50 -84 ${66 + 5 * sin(T * 2)} ${-30 + a.tilt * 30}L48 -35Q42 -58 26 -52Z`); shape('#fffdf4', el(62 + 5 * sin(T * 2), -24 + a.tilt * 30, 10));
  });
}
function lord(a, S) {
  const dead = S.set.dead, inBed = a.up < 1.5 && abs(a.x - 225) < 70;
  if (inBed && dead === 2) return; if (inBed) { at(a.x, 366, dead ? -0.42 : -0.05, () => { at(0, -bob(a), 0, () => lordTop(a)); }); return; }
  const onBed = abs(a.x - 225) < 90 && a.up > 2.4, foot = abs(a.x - 225) < 90 ? 432 : 540, k = onBed ? sin(T * 9) : 0;
  if (dead) { at(a.x - 60, 512, -PI / 2 + 0.06, () => { legs(6, 0); at(0, -178, 0, () => lordTop(a)); }); return; }
  at(a.x + k * 14, foot - bob(a) - (onBed ? abs(cos(T * 9)) * 24 : 0), k * 0.07, () => { legs(a.walk ? sin(a.walk * 11) * 13 : onBed ? k * 24 : 0, 1); if (onBed) { shape('#f4ecd8', `M-34 -148L-92 ${-150 - k * 40}L-90 ${-132 - k * 40}L-34 -116Z`); shape('#f4ecd8', `M34 -148L92 ${-150 + k * 40}L90 ${-132 + k * 40}L34 -116Z`); } at(0, -178, 0, () => lordTop(a)); if (a.prop === 'bowl') { shape('#c9a15b', 'M-10 -92H82L76 -82H-4Z'); bowl(38, -104, 0.9); } });
  function legs(s) { line(`M-14 -34L${-18 - s} -4h-14M14 -34L${18 + s} -4h14`, INK, 9); line(`M-14 -34L${-18 - s} -4h-14M14 -34L${18 + s} -4h14`, '#f0b39b', 5); }
}
function iris(a) {
  at(a.x, 540 - bob(a), 0, () => {
    const s = a.walk ? sin(a.walk * 11) * 12 : 0; line(`M-10 -40L${-12 - s} -3h${a.face < 0 ? -14 : 14}M10 -40L${12 + s} -3h${a.face < 0 ? -14 : 14}`, INK, 7);
    shape('#f07a52', 'M-15 -196Q-26 -110 -62 -36Q0 -20 62 -36Q26 -110 15 -196Z'); line('M-24 -128Q0 -118 24 -128', '#ffe0b0', 6); shape('#8a5638', 'M-8 -222H8V-190Q0 -184 -8 -190Z', { ink: false });
    const up = a.arm, hx = a.prop === 'letter' || a.prop === 'wet' ? -30 : -46 + 14 * up, hy = a.prop ? -160 : -112 - 74 * up; line(`M-14 -184Q-52 -160 ${hx} ${hy}M14 -184Q46 -150 ${36 - (a.prop ? 26 : 0)} ${a.prop ? -158 : -108}`, INK, 12); line(`M-14 -184Q-52 -160 ${hx} ${hy}M14 -184Q46 -150 ${36 - (a.prop ? 26 : 0)} ${a.prop ? -158 : -108}`, '#8a5638', 8);
    if (a.prop === 'letter') shape('#fffdf4', 'M-46 -196H18L14 -146H-50Z'); if (a.prop === 'wet') { shape('#e8c48c', 'M-46 -190Q-20 -198 18 -188Q8 -168 16 -140Q-4 -132 -16 -142Q-34 -130 -48 -142Z'); for (let i = 0; i < 3; i++) shape('#d9532c', el(-38 + i * 22, -132 + (T * 70 + i * 40) % 110, 4, 6), { ink: false }); shape('#7fae4e', 'M-22 -184l26 6l-3 9l-26 -6z', { w: 2 }); }
    at(0, -254, a.tilt, () => irisHead(a));
  });
}
function irisHead(a) { shape('#1f1626', 'M-46 24Q-58 -58 0 -60Q58 -58 46 24Q38 34 30 22L-30 22Q-38 34 -46 24Z', { ink: false }); shape('#8a5638', 'M-33 -20Q-34 40 0 44Q34 40 33 -20Q0 -40 -33 -20Z'); face(a, 38, { es: 0.24, gap: 0.42, ey: 0.02, mouthY: 0.66, mouthW: 0.24, lidc: '#6f4129', nose: (fx) => line(`M${fx} 8q${6 * a.face + 2} 7 -2 9`, INK, 2.6) }); shape('#1f1626', 'M-38 -8Q-34 -50 4 -48Q38 -46 38 -8Q20 -26 -4 -24Q-28 -24 -38 -8Z', { ink: false }); shape('#ffc93c', el(-39, 32, 5), { w: 2, ox: 1 }); shape('#ffc93c', el(39, 32, 5), { w: 2, ox: 1 }); }
function butler(a, S) {
  if (S.set.swap) { at(225, 366, -0.05, () => { shape('#242c4a', 'M-40 150Q-46 20 -20 8H20Q46 20 40 150Z'); shape('#fffdf4', 'M-13 8H13L0 80Z'); at(0, -48, a.tilt, () => butlerHead(a)); }); return; }
  at(a.x, 540 - bob(a, 0.6), 0, () => {
    const s = a.walk ? sin(a.walk * 11) * 10 : 0; line(`M-9 -120L${-10 - s} -4h${a.face < 0 ? -15 : 15}M9 -120L${10 + s} -4h${a.face < 0 ? -15 : 15}`, INK, 13); shape('#242c4a', 'M-30 -262Q0 -274 30 -262L36 -120L46 -62L14 -104H-14L-46 -62L-36 -120Z'); shape('#fffdf4', 'M-14 -264H14L0 -176Z', { ox: 1, oy: -1 }); shape('#1a1420', 'M-13 -260L0 -254L13 -260V-246L0 -252L-13 -246Z', { ink: false });
    const tray = a.prop && a.prop !== 'hatOn'; line(tray ? 'M-28 -246Q-60 -190 -52 -168M28 -246Q40 -186 -18 -166' : 'M-28 -246Q-46 -190 -38 -140M28 -246Q46 -190 38 -140', '#1a1420', 15); line(tray ? 'M-28 -246Q-60 -190 -52 -168M28 -246Q40 -186 -18 -166' : 'M-28 -246Q-46 -190 -38 -140M28 -246Q46 -190 38 -140', '#242c4a', 11);
    if (a.prop === 'bowl') { shape('#c9a15b', 'M-92 -168H-6L-12 -158H-86Z'); bowl(-49, -181, 0.9); } if (a.prop === 'hat') { steam(-46, -196); shape('#1a1420', 'M-72 -190H-20L-26 -146H-66Z'); shape('#1a1420', el(-46, -190, 38, 8)); shape('#d9532c', el(-46, -191, 25, 5), { ink: false }); }
    if (a.prop === 'trolley') at(-88, 0, 0, trolley);
    at(0, -306, a.tilt, () => butlerHead(a));
  });
}
function butlerHead(a) { shape('#f3d3b3', 'M-25 -46Q-32 40 -9 52H9Q32 40 25 -46Q0 -66 -25 -46Z'); shape('#8b8b93', 'M-27 -20Q-42 -6 -28 12Z', { w: 2 }); shape('#8b8b93', 'M27 -20Q42 -6 28 12Z', { w: 2 }); face({ ...a, smile: a.smile * 1.7 }, 31, { es: 0.2, gap: 0.4, ey: -0.3, mouthY: 0.95 - Math.max(0, a.smile) * 0.12, mouthW: 0.36 + Math.max(0, a.smile) * 0.2, lidc: '#d9b592', nose: (fx) => shape('#e9bd98', `M${fx - 3} -10Q${fx + 13 * (a.face || 0.3)} 12 ${fx + 7 * a.face} 17L${fx - 6} 15Z`, { w: 2.4, ox: 1 }) });
  if (a.prop === 'hatOn') { shape('#1a1420', 'M-28 -96H28L25 -44H-25Z'); shape('#1a1420', el(0, -46, 42, 9)); for (const [x, l] of [[-24, 34], [-8, 18], [12, 26], [27, 46]]) shape('#d9532c', `M${x - 5} -42V${-42 + l + 4 * sin(T * 2 + x)}a5 5 0 0 0 10 0V-42Z`, { ink: false }); shape('#7fae4e', 'M20 -58l20 -8l3 8l-20 9z', { w: 2 }); } }
function you(a) {
  at(a.x, 545 - bob(a), 0, () => { line('M-12 -40V-3h-13M12 -40V-3h13', INK, 11); shape('#e8b23a', 'M-40 -44Q-48 -130 -18 -148H18Q48 -130 40 -44Q0 -34 -40 -44Z'); line('M0 -146V-42', '#a87516', 3); line('M-34 -128Q-52 -90 -38 -68M34 -128Q52 -90 38 -68', INK, 13); line('M-34 -128Q-52 -90 -38 -68M34 -128Q52 -90 38 -68', '#e8b23a', 9);
    at(0, -184, a.tilt, () => { shape('#d8a57f', el(0, 0, 38, 40)); shape('#7a4a2b', 'M-38 -8Q-36 -48 4 -45Q40 -42 38 -6Q24 -24 0 -22Q-24 -24 -38 -8Z', { ink: false }); face(a, 38, { es: 0.24, mouthY: 0.52, lidc: '#bd8961', nose: (fx) => line(`M${fx - 2} 6q5 5 6 0`, INK, 3) }); line('M-40 -2Q-42 -58 0 -56Q42 -58 40 -2', INK, 7); shape('#b8322b', box(-51, -14, 16, 32, 7)); shape('#b8322b', box(35, -14, 16, 32, 7)); line('M-43 18Q-46 60 -20 90', INK, 3); }); });
}
function goose(g) {
  const mv = abs(g.to - g.x) > 2, w = mv ? sin(T * 13 + g.d) : 0, dir = mv ? Math.sign(g.to - g.x) : (sin(g.d * 7) > 0 ? 1 : -1), up = g.honk ? 9 : 0, dip = mv || g.honk ? 0 : max(0, sin(T * 0.9 + g.d * 3)) * (g.mum ? 0.1 : 0.7);
  at(g.x, g.d - abs(w) * 4, w * 0.05, () => { line(`M-5 -18L${-6 + w * 8} 0h11M7 -18L${7 - w * 8} 0h11`, '#e8862a', 5); shape('#fbf7ea', 'M-46 -46Q-34 -70 0 -58Q32 -56 34 -34Q22 -8 -10 -12Q-38 -16 -46 -46Z'); line('M-24 -38Q-6 -24 12 -34', '#c6bda5', 3);
    at(24, -42, dip * 1.5, () => { shape('#fbf7ea', `M-9 8Q0 -30 -3 ${-58 - up}Q2 ${-80 - up} 20 ${-74 - up}Q30 ${-66 - up} 18 ${-56 - up}Q12 -28 12 8Z`); shape('#e8862a', g.honk ? `M22 ${-74 - up}L46 ${-78 - up}L24 ${-66 - up}L44 ${-56 - up}L20 ${-58 - up}Z` : `M23 ${-72 - up}L46 ${-62 - up}L20 ${-58 - up}Z`, { w: 2.4, ox: 1 }); c.fillStyle = INK; c.fill(el(14, -68 - up, 2.8)); if (g.mum) { shape('#6b3fa0', `M-16 -76Q6 -108 32 -80Z`); shape('#6b3fa0', el(8, -77, 32, 6)); shape('#f07a52', el(20, -92, 8)); for (let i = 0; i < 6; i++) shape('#fff', el(-7 + i * 4.4, -20 + 5 * sin(i / 5 * PI), 4), { w: 1.6, ox: 1, oy: 0 }); } }); }, dir * g.s, g.s);
}
function trolley() { line('M-52 -92V-14M52 -92V-14M-52 -40H52', INK, 6); shape('#c9a15b', box(-62, -98, 124, 10, 3)); for (const x of [-52, 52]) shape('#1a1420', el(x, -7, 8), { ink: false }); steam(0, -160); shape('#fffdf4', 'M-42 -140H42Q46 -98 18 -98H-18Q-46 -98 -42 -140Z'); shape('#d9532c', el(0, -140, 38, 8)); line('M14 -142L36 -178', '#8b8b93', 6); }

function room(S) {
  const s = S.set; shape('#2e6f73', box(0, 40, 880, 420), { ink: false }); c.fillStyle = 'rgba(255,240,200,.09)'; for (let y = 0; y < 7; y++) for (let x = 0; x < 13; x++) { const X = 34 + x * 70 + (y % 2) * 35, Y = 70 + y * 56; c.fill(P(`M${X} ${Y - 13}l8 13l-8 13l-8 -13z`)); }
  shape('#7c3b46', box(0, 440, 880, 160), { ink: false }); shape('#e8b23a', el(470, 548, 330, 40), { ink: false }); shape('#c8452f', el(470, 548, 296, 30), { ink: false }); shape('#1f4d55', box(0, 428, 880, 14), { ink: false });
  // the window, with the storm in it
  const wx = 560, wy = 90; shape('#151a38', box(wx, wy, 130, 190), { w: 4 }); c.save(); c.clip(box(wx, wy, 130, 190)); if (s.flash > 0.05) { c.fillStyle = `rgba(220,235,255,${s.flash})`; c.fillRect(wx, wy, 130, 190); line(`M${wx + 80} ${wy}l-22 60l24 4l-34 78`, '#fff6c9', 5); } c.strokeStyle = 'rgba(190,215,255,.5)'; c.lineWidth = 2; for (let i = 0; i < 22; i++) { const x = wx + (i * 37) % 150, y = wy + (T * 420 + i * 61) % 230 - 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 22); c.stroke(); } c.restore(); line(`M${wx + 68} ${wy}V${wy + 188}M${wx + 3} ${wy + 92}H${wx + 133}`, '#f4ecd8', 7); shape('#c8452f', `M${wx - 40} ${wy - 22}H${wx + 172}Q${wx + 152} ${wy + 40} ${wx + 166} ${wy + 214}H${wx + 132}Q${wx + 128} ${wy + 40} ${wx + 66} ${wy + 6}Q${wx + 6} ${wy + 40} ${wx} ${wy + 214}H${wx - 34}Q${wx - 20} ${wy + 40} ${wx - 40} ${wy - 22}Z`);
  // Mother
  shape('#c9a15b', box(344, 84, 118, 146, 4), { w: 4 }); shape('#3d2b46', box(358, 98, 90, 118)); at(403, 168, 0, () => { shape('#6b3fa0', 'M-36 48Q-30 14 0 14Q30 14 36 48Z', { ink: false }); shape('#f3d3b3', el(0, -8, 20, 25), { w: 2, ox: 1 }); shape('#6b3fa0', 'M-26 -22Q0 -56 26 -22Z', { w: 2, ox: 1 }); shape('#6b3fa0', el(0, -22, 33, 6), { w: 2, ox: 1 }); shape('#f07a52', el(13, -35, 7), { ink: false }); line('M-9 -8h4M6 -8h4M-6 6q6 -3 12 0', INK, 2.4); for (let i = 0; i < 6; i++) shape('#fff', el(-12 + i * 5, 18 + 4 * sin(i / 5 * PI), 3.4), { ink: false }); });
  // the door
  const open = S.cast.butler.on && S.cast.butler.x > 790 || S.cast.iris.x > 800; shape('#f4ecd8', box(792, 150, 88, 300), { w: 4 }); shape(open ? '#120d18' : '#8a5a34', box(802, 162, 78, 280)); if (!open) { line('M816 180H866V286H816ZM816 304H866V424H816Z', '#6a4122', 4); shape('#ffc93c', el(814, 298, 6)); }
  if (s.plaque) { shape('#d8b04a', box(700, 300, 78, 34, 3)); c.fillStyle = INK; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillText('MIND', 740, 312); c.fillText('THE NOISE', 740, 325); }
}
function bedBack() { shape('#3b2138', 'M52 540V250Q52 206 118 206Q190 206 190 250V540Z', { w: 4 }); shape('#fffdf4', 'M96 330Q150 296 262 322Q290 390 270 430H100Q84 380 96 330Z'); }
function bedFront(S) {
  shape('#3b2138', box(62, 500, 418, 26, 4)); shape('#f4ecd8', box(84, 446, 386, 58, 10)); shape('#e8b23a', 'M96 430Q190 404 290 414Q350 396 402 412Q440 366 470 414Q488 470 476 512H92Q84 460 96 430Z', { w: 4 }); for (const [x, y] of [[140, 452], [210, 474], [280, 448], [350, 474], [420, 452], [170, 492], [310, 494], [440, 488]]) shape('#c8452f', `M${x} ${y - 9}l8 9l-8 9l-8 -9z`, { ink: false }); shape('#3b2138', box(470, 420, 16, 120, 6), { w: 4 });
  const n = S.set.bowls; if (n) { shape('#c9a15b', box(282, 402, 104 + (n > 2 ? 34 : 0), 9, 3)); for (let i = 0; i < n; i++) bowl(312 + i * 44, 389, 0.72); }
  if (S.set.dead === 2) at(228, 420, 0.32 * sin(T * 6), () => { line('M0 40V-40', INK, 30); line('M0 40V-40', '#f4ecd8', 24); shape('#f0b39b', 'M-14 -44Q-20 -74 -11 -78Q-8 -84 -3 -82Q2 -92 7 -83Q15 -84 15 -72Q26 -76 22 -62L12 -42Z'); });
}
function cleaner(S, dt) { if (S.set.cleaner < 0) return; S.set.cleaner += dt; const x = 780 - (S.set.cleaner * 42) % 620; at(x, 545, 0, () => { line('M-10 -40V-3h-12M10 -40V-3h-12', INK, 9); shape('#5f8fb0', 'M-36 -40Q-34 -150 0 -154Q34 -150 36 -40Z'); shape('#fffdf4', 'M-20 -110H20L24 -46H-24Z', { w: 2 }); shape('#c98f6b', el(0, -180, 25, 28)); shape('#c8452f', 'M-28 -184Q-24 -216 0 -214Q24 -216 28 -184Q0 -200 -28 -184Z'); line('M-12 -178h6M4 -178h6M-8 -164h12', INK, 3); const k = sin(T * 6) * 16; line(`M-30 -120L${-62 + k} -10`, '#8a5a34', 7); shape('#e8b23a', `M${-78 + k} -14h34l6 16h-46z`); }); }

export function draw(ctx, S, v, dt) {
  c = ctx; T += dt; const { W, H, s, ox, oy, stageH } = v, set = S.set; set.flash *= Math.exp(-dt * 5); v.lit = (v.lit ?? 0) + (set.light - (v.lit ?? 0)) * min(1, dt * 5); v.cur = (v.cur ?? 1) + (set.curtain - (v.cur ?? 1)) * min(1, dt * 2.6); v.boom = (v.boom ?? 400) + (set.boom - (v.boom ?? 400)) * min(1, dt * 2.5);
  c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0); c.fillStyle = '#1c1522'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, W, oy + 600 * s); c.clip(); c.translate(ox, oy); c.scale(s, s);
  // the studio round the edges
  const L = -ox / s, R = (W - ox) / s, U = -oy / s; c.fillStyle = '#2a1f33'; c.fillRect(L, U, R - L, 700); c.fillStyle = '#392a40'; c.fillRect(L, 470, R - L, 200); c.strokeStyle = '#4a3850'; c.lineWidth = 6; for (let x = L - (L % 120); x < R; x += 120) if (x < -20 || x > 900) { c.beginPath(); c.moveTo(x, U); c.lineTo(x, 470); c.stroke(); }
  c.save(); c.beginPath(); c.rect(0, U, 880, 700); c.clip(); room(S); const cast = S.cast, cs = S.set.geese.slice().sort((a, b) => a.d - b.d);
  bedBack(); if (cast.lord.on && abs(cast.lord.x - 225) < 90 && !set.swap) lord(cast.lord, S); if (set.swap) butler(cast.butler, S); bedFront(S); if (set.trolley) at(610, 536, 0, trolley, 0.94);
  if (cast.butler.on && !set.swap && cast.butler.x > 780) butler(cast.butler, S); if (cast.iris.on && set.booth < 1) iris(cast.iris); if (cast.lord.on && (abs(cast.lord.x - 225) >= 90 || set.swap)) lord({ ...cast.lord, up: max(cast.lord.up, 2) }, S); if (cast.butler.on && !set.swap && cast.butler.x <= 780) butler(cast.butler, S); if (cast.you.on) you(cast.you); cleaner(S, dt); for (const g of cs) goose(g);
  c.restore(); shape(null, box(0, 40, 880, 560), { w: 6, ox: 0, oy: 0 });
  // lights, microphone, curtain
  const lx = [120, 440, 760]; for (const x of lx) { if (v.lit > 0.05) { const g = c.createLinearGradient(0, 30, 0, 480); g.addColorStop(0, `rgba(255,236,180,${0.2 * v.lit})`); g.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = g; c.fill(P(`M${x - 20} 26L${x - 150} 480H${x + 150}L${x + 20} 26Z`)); } }
  if (v.lit < 0.99) { c.fillStyle = `rgba(18,10,34,${0.8 * (1 - v.lit)})`; if (v.lit > 0.6 && v.lit < 0.8 && S.onAir && cast.iris.on) { const p = new Path2D(); p.rect(L, U, R - L, 700); p.ellipse(cast.iris.x, 420, 130, 200, 0, 0, 7); c.fillStyle = `rgba(18,10,34,${2 * (1 - v.lit)})`; c.fill(p, 'evenodd'); } else c.fillRect(L, U, R - L, 700); }
  for (const x of lx) { shape('#120d18', `M${x - 26} ${U}H${x + 26}L${x + 32} 34H${x - 32}Z`); if (v.lit > 0.1) shape('#fff1bf', el(x, 34, 27, 7), { ink: false }); }
  if (S.onAir && v.cur < 0.3) { const by = 92 + 5 * sin(T * 1.7); line(`M${v.boom + 190} ${U}L${v.boom + 14} ${by}`, '#120d18', 7); at(v.boom, by, 0.35, () => shape('#5a5260', box(-32, -13, 64, 26, 13))); }
  if (v.cur > 0.01) for (const k of [-1, 1]) { const w = 446 * v.cur, x = k < 0 ? 0 : 880 - w; c.fillStyle = '#b8322b'; c.fillRect(x, 40, w, 560); for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(60,8,20,.35)'; c.fillRect(x + (i + 0.6) * w / 7, 40, w / 22, 560); } c.fillStyle = '#e8b23a'; c.fillRect(x, 572, w, 14); }
  if (L < -130) camera(-150, 560, 1); if (R > 1010) camera(1030, 560, -1);
  if (set.year) { c.globalAlpha = 0.5; for (const [x, y, k] of [[0, 40, 1], [880, 40, -1]]) at(x, y, 0, () => { for (let i = 1; i < 6; i++) line(`M0 ${i * 34}Q${i * 16} ${i * 16} ${i * 34} 0`, '#e9e4f0', 1.6); line('M0 0L150 60M0 0L60 150M0 0L112 112', '#e9e4f0', 1.6); }, k, 1); c.globalAlpha = 1; } c.restore();
  if (set.booth >= 1) { const k = min(1.9, max(1.05, stageH / 330)) * (W < 620 ? 0.8 : 1), a = { ...cast.iris, on: true, face: set.booth > 1 ? -0.55 : 0.05, px: set.booth > 1 ? -0.7 : 0, py: set.booth > 1 ? -0.3 : 0.6, talk: cast.iris.talk }; v.ib = (v.ib ?? 1) + (0 - (v.ib ?? 1)) * min(1, dt * 5); at(W - min(170, W * 0.2) * (W < 620 ? 1.05 : 1.3), v.my - 62 * k + v.ib * 420, 0, () => { shape('#f07a52', 'M-76 140Q-70 58 -20 48H20Q70 58 76 140Z'); shape('#8a5638', 'M-10 34H10V56Q0 62 -10 56Z', { ink: false }); irisHead(a); }, k); }
  machine(W, H, v.my, H - v.my, S, v, dt); has(W, S, v, dt);
}
// the laugh, for anyone with the sound off: paper HAs, bigger the longer you lean on it
function has(W, S, v, dt) {
  const on = S.speak ? S.iris : S.held && !S.set.broken, L = v.has ||= [], big = min(1, S.heldT / 3); v.haT = (v.haT || 0) - dt;
  if (on && v.haT <= 0) { v.haT = 0.13 - 0.06 * big; const side = (v.haN = (v.haN || 0) + 1) % 2 ? 1 : -1, m = min(W, 1300) / 2; L.push({ x: W / 2 + side * m * (0.6 + 0.34 * Math.random()), y: v.my + 10, vx: side * 14, vy: -(150 + 130 * Math.random() + 90 * big), r: (Math.random() - 0.5) * 0.5, k: (W < 620 ? 17 : 25) * (0.8 + 0.5 * Math.random() + 0.8 * big), c: ['#e23b2e', '#e8b23a', '#2e8f8a', '#f07a52', '#8a54c4'][v.haN % 5], t: 0 }); }
  for (const h of L) { h.t += dt; h.x += h.vx * dt; h.y += h.vy * dt; h.vy *= Math.exp(-dt * 0.9); c.globalAlpha = max(0, min(1, (1.5 - h.t) * 2.5)); at(h.x, h.y, h.r + 0.1 * sin(h.t * 14), () => { shape(h.c, box(-h.k, -h.k * 0.72, h.k * 2, h.k * 1.44, 2), { ink: false }); c.fillStyle = '#fffdf4'; c.font = `800 ${h.k}px "Gill Sans","Gill Sans MT","Century Gothic","Trebuchet MS",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HA', 0, h.k * 0.05); }, min(1, h.t * 9)); } c.globalAlpha = 1; v.has = L.filter((h) => h.t < 1.5);
}
function camera(x, y, d) { at(x, y, 0, () => { line('M0 -130L-46 10M0 -130L46 10M0 -130V16', '#120d18', 9); shape('#120d18', box(-62, -214, 104, 74, 8), { line: '#5a4a66' }); shape('#120d18', 'M42 -200L78 -214V-142L42 -156Z', { line: '#5a4a66' }); shape('#120d18', el(-42, -236, 26), { line: '#5a4a66' }); shape('#120d18', el(8, -240, 30), { line: '#5a4a66' }); c.fillStyle = '#e23b2e'; c.fill(el(30, -222, 6)); }, d, 1); }

// ==================== the laugh machine ====================
function machine(W, H, y, h, S, v, dt) {
  const w = min(W, 1080), x = (W - w) / 2, m = h / 200, on = S.speak ? S.iris : S.held; v.key = (v.key ?? 0) + ((on || S.speak && S.held ? 1 : 0) - (v.key ?? 0)) * min(1, dt * 30); v.reel = (v.reel || 0) + dt * (on ? 7 : 0.25); v.vu = (v.vu ?? 0) + ((on ? 0.62 + 0.3 * abs(sin(T * 13) * sin(T * 5.7)) + min(0.1, S.heldT * 0.01) : 0.03) - (v.vu ?? 0)) * min(1, dt * 9);
  c.fillStyle = '#120d18'; c.fillRect(0, y, W, h); const sh = on ? sin(T * 60) * min(2.5, S.heldT * 0.4) : 0; c.save(); c.translate(sh, y);
  shape('#7b2231', `M${x + 14} ${14 * m}H${x + w - 14}L${x + w + 30} ${h + 20}H${x - 30}Z`, { w: 4, line: '#120d18' }); line(`M${x + 24} ${24 * m}H${x + w - 24}`, '#e8b23a', 3);
  const kx = W / 2, ky = h * 0.56, r = min(h * 0.37, w * 0.2), side = w / 2 - r - 30, dn = v.key * r * 0.13;
  // the button
  shape('#120d18', el(kx, ky + r * 0.14, r * 1.2, r * 1.08), { ink: false }); shape('#c9a15b', el(kx, ky + r * 0.1, r * 1.1, r * 0.98), { ink: false }); shape('#a3231f', el(kx, ky + r * 0.1, r, r * 0.88), { ink: false }); shape(S.set.broken ? '#6d5a5a' : '#e23b2e', el(kx, ky - r * 0.1 + dn, r, r * 0.88), { w: 4 }); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(el(kx - r * 0.3, ky - r * 0.52 + dn, r * 0.42, r * 0.17, -0.3)); c.fillStyle = '#fffdf4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${r * 0.4}px "Gill Sans","Gill Sans MT","Century Gothic","Trebuchet MS",sans-serif`; c.fillText(S.speak ? 'SPEAK' : 'LAUGH', kx, ky - r * 0.06 + dn);
  // reels
  const rr = min(h * 0.27, side * (w < 560 ? 0.42 : 0.24)), rn = w < 560 ? 1 : 2; for (let i = 0; i < rn; i++) at(x + 30 + rr + i * (rr * 2.3), h * 0.52, v.reel * (i ? 1.13 : 1), () => { shape('#2a1f33', el(0, 0, rr), { w: 3 }); shape('#d9cdb4', el(0, 0, rr * 0.9), { ink: false }); for (let k = 0; k < 3; k++) at(0, 0, k * PI * 2 / 3, () => shape('#2a1f33', el(rr * 0.5, 0, rr * 0.24), { ink: false })); shape('#2a1f33', el(0, 0, rr * 0.16), { ink: false }); });
  // the needle, and the lamp
  const vw = min(side * (w < 560 ? 0.92 : 0.46), h * 0.8), vh = vw * 0.6, vx = x + w - 30 - vw, vy = h * (w < 560 ? 0.52 : 0.4); shape('#fbedc4', box(vx, vy, vw, vh, 6), { w: 3 }); c.save(); c.clip(box(vx, vy, vw, vh, 6)); const px = vx + vw / 2, py = vy + vh * 1.05, len = vh * 0.86; for (let i = 0; i <= 8; i++) { const a = -PI / 2 + (i / 8 - 0.5) * 1.7; line(`M${px + cos(a) * len} ${py + sin(a) * len}L${px + cos(a) * len * 0.87} ${py + sin(a) * len * 0.87}`, i > 5 ? '#e23b2e' : INK, 2.4); } const na = -PI / 2 + (v.vu - 0.5) * 1.7; line(`M${px} ${py}L${px + cos(na) * len * 0.95} ${py + sin(na) * len * 0.95}`, INK, 3); c.restore();
  const lw = min(vw, 108 * m), lh = max(17, 27 * m), lx2 = vx + (vw - lw) / 2, ly = vy - lh - 12 * m; shape(S.onAir ? '#ff4b33' : '#4a1620', box(lx2, ly, lw, lh, 4), { w: 3 }); if (S.onAir) { c.shadowColor = '#ff4b33'; c.shadowBlur = 18; } c.fillStyle = S.onAir ? '#fffdf4' : '#8f4a52'; c.font = `800 ${lh * 0.56}px "Gill Sans","Gill Sans MT","Century Gothic","Trebuchet MS",sans-serif`; c.fillText('ON AIR', lx2 + lw / 2, ly + lh * 0.55); c.shadowBlur = 0;
  if (S.set.broken) for (let i = 0; i < 7; i++) line(`M${kx + (i - 3) * r * 0.2} ${ky - r * 0.4}q${6 * sin(T * 3 + i)} -14 0 -28t0 -28`, 'rgba(240,235,250,.4)', 6);
  c.restore();
}
