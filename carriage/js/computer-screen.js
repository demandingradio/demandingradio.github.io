// Carriage: the old computer's picture: 320 by 240 dots in four shades of green (0 is black), its lettering (each
// letter in a box 6 wide and 10 high, so 53 across and 24 down), the drawing commands, and the glass it's seen
// through. old-computer.js decides what goes on it.
import * as THREE from '../vendor/three.module.js';

export const SW = 320, SH = 240, CW = 6, CH = 10, COLS = 53, ROWS = 24;
// the letters from space to ~, five columns each, the lowest bit at the top
const FONT = ('0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0000070300 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0050300000 0808080808 0060600000 2010080402 '
  + '3E5149453E 00427F4000 4261514946 2141454B31 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414 0041221408 0201510906 '
  + '324979413E 7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E '
  + '7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543 007F414100 0204081020 0041417F00 0402010204 4040404040 '
  + '0001020400 2054545478 7F48444438 3844444420 384444487F 3854545418 087E090102 18A4A4A47C 7F08040478 00447D4000 4080847D00 7F10284400 00417F4000 7C04180478 7C08040478 3844444438 '
  + 'FC24242418 18242424FC 7C08040408 4854545420 043F444020 3C4040207C 1C2040201C 3C4030403C 4428102844 1CA0A0A07C 4464544C44 0008364100 00007F0000 0041360800 1008081008').split(' ').map((h) => h.match(/../g).map((b) => parseInt(b,
    16)));
export const plain = (s) => String(s).replace(/[\u2018\u2019]/g, '\'').replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g,
  '...').normalize('NFD').replace(/[\u0300-\u036f]/g,
  '').replace(/[^\n -~]/g,
  '?');

export function makeScreen() {
  const px = new Uint8Array(SW * SH), tex = new THREE.DataTexture(new Uint8Array(SW * SH), SW, SH, THREE.RedFormat);
  tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  const S = { px, tex, ink: 3, cx: 0, cy: 0, dirty: true };
  const R = Math.round, dot = (x, y, c = S.ink) => { x = R(x); y = R(y); if (x >= 0 && x < SW && y >= 0 && y < SH) { px[y * SW + x] = c; S.dirty = true; } };
  const span = (x0, x1, y, c) => {
    y = R(y);
    if (y < 0 || y >= SH) return;
    x0 = Math.max(0, R(x0)); x1 = Math.min(SW - 1, R(x1));
    if (x1 >= x0) { px.fill(c, y * SW + x0, y * SW + x1 + 1); S.dirty = true; }
  };
  const near = (...v) => v.every((n) => Math.abs(n) < 1e5);
  S.dot = dot; S.look = (x, y) => { x = R(x); y = R(y); return x >= 0 && x < SW && y >= 0 && y < SH ? px[y * SW + x] : 0; };
  S.line = (x0, y0, x1, y1, c = S.ink) => {
    if (!near(x0, y0, x1, y1)) return;
    x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let n = dx - dy + 2; n--;) {
      dot(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
    }
  };
  S.block = (x, y, w, h, c = S.ink) => {
    x = R(x); y = R(y); w = R(w); h = Math.min(SH - y, R(h)); for (let j = Math.max(0, -y); j < h; j++) span(x, x + w - 1, y + j, c);
  };
  S.box = (x, y, w, h, c = S.ink) => { S.block(x, y, w, 1, c); S.block(x, y + R(h) - 1, w, 1, c); S.block(x, y, 1, h, c); S.block(x + R(w) - 1, y, 1, h, c); };
  S.disc = (x, y, r, c = S.ink) => {
    r = Math.abs(r); if (r > 2000) return; for (let j = -Math.floor(r); j <= r; j++) { const w = Math.sqrt(r * r - j * j); span(x - w, x + w, y + j, c); }
  };
  S.ring = (x, y, r, c = S.ink) => {
    r = Math.abs(r);
    if (r > 2000) return;
    const n = Math.max(8, Math.ceil(r * 7));
    for (let i = 0; i < n; i++) dot(x + Math.cos(i / n * 6.28319) * r, y + Math.sin(i / n * 6.28319) * r, c);
  };
  // a picture made of words: any mark but a space or a full stop is a dot; 1, 2 and 3 are shades of their own
  S.shape = (rows, x, y, k = 1) => {
    x = R(x); y = R(y); k = Math.max(1, Math.min(40, R(k)));
    rows.forEach((s, j) => {
      s = String(s);
      for (let i = 0; i < s.length && i < SW; i++) if (s[i] !== ' ' && s[i] !== '.') {
        const c = '0123'.includes(s[i]) ? +s[i] : S.ink; if (k === 1) dot(x + i, y + j, c); else S.block(x + i * k, y + j * k, k, k, c);
      }
    });
  };
  S.glyph = (ch, x, y, c = S.ink, bg = -1, k = 1) => {
    const g = FONT[ch.charCodeAt(0) - 32];
    if (bg >= 0) S.block(x, y, CW * k, CH * k, bg);
    if (g) for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (g[i] >> j & 1) {
      if (k === 1) dot(x + i, y + 1 + j, c); else S.block(x + i * k, y + (1 + j) * k, k, k, c);
    }
  };
  S.letters = (s, x, y, c = S.ink, k = 1, bg = -1) => {
    x = R(x); y = R(y); k = Math.max(1, Math.min(20, R(k))); s = plain(s);
    for (let i = 0; i < s.length && x + i * CW * k < SW; i++) S.glyph(s[i], x + i * CW * k, y, c, bg, k);
  };
  // text put down in the boxes: at(column, row, words)
  S.at = (col, row, s, c = 2, bg = -1) => S.letters(s, 1 + col * CW, row * CH, c, 1, bg); S.bar = (row, c) => S.block(0, row * CH, SW, CH, c);
  S.clear = (c = 0) => { px.fill(c); S.cx = S.cy = 0; S.dirty = true; };
  S.up = () => { px.copyWithin(0, SW * CH); px.fill(0, SW * (SH - CH)); S.dirty = true; };
  S.newline = () => { S.cx = 0; if (++S.cy >= ROWS) { S.cy = ROWS - 1; S.up(); } };
  // the way a program speaks: words carry on from the cursor, and a word that won't fit goes on the next line
  S.say = (text) => {
    const bits = plain(text).split(/(\n| +)/);
    for (const w of bits) {
      if (w === '\n') { S.newline(); continue; }
      if (!w) continue;
      if (w[0] !== ' ' && w.length <= COLS && S.cx + w.length > COLS) S.newline();
      for (const ch of w) { if (S.cx >= COLS) { if (ch === ' ') continue; S.newline(); } S.glyph(ch, 1 + S.cx * CW, S.cy * CH, S.ink, 0); S.cx++; }
    }
  };
  S.back = () => { if (S.cx > 0) S.cx--; else if (S.cy > 0) { S.cy--; S.cx = COLS - 1; } S.block(1 + S.cx * CW, S.cy * CH, CW, CH, 0); };
  S.show = () => { if (!S.dirty) return; S.dirty = false; tex.image.data.set(px); tex.needsUpdate = true; };
  return S;
}

// the glass: dots of green phosphor in lines, a glow round the bright ones, dark at the bent edges
export function glassFor(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { pic: { value: tex }, bright: { value: 1 }, time: { value: 0 }, lit: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D pic; uniform float bright, time, lit; varying vec2 vUv; const vec2 SRC = vec2(${SW}.0, ${SH}.0);
      float at(vec2 q){ if (q.x < 0.0 || q.y < 0.0 || q.x >= SRC.x || q.y >= SRC.y) return 0.0; float v = texture2D(pic, (floor(q) + 0.5) / SRC).r * 255.0; return v < 0.5 ? 0.0 : v < 1.5 ? 0.19 : v < 2.5 ? 0.45 : 1.0; }
      void main(){
        vec2 cc = vUv - 0.5, uv = 0.5 + cc * (1.0 + 0.1 * dot(cc, cc)) * 1.07; vec2 q = vec2(uv.x, 1.0 - uv.y) * SRC, f = fract(q) - 0.5, fw = fwidth(q);
        // each dot is a soft-edged spot; from further off, the average of the dots under this point
        float near = 1.0 - smoothstep(0.35, 0.9, max(fw.x, fw.y)), a = at(q), spot = a * mix(1.0, exp(-f.y * f.y * 5.0) * (1.0 - 0.35 * f.x * f.x * 4.0) * 1.15, near);
        if (fw.x > 0.7) { spot = 0.0; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) spot += at(q + (vec2(float(i), float(j)) - 1.5) * fw * 0.25); spot *= 0.055; }
        float halo = 0.0; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) halo += at(q + vec2(float(i), float(j)) * 1.3) * exp(-float(i * i + j * j) * 0.35); halo *= 0.022;
        vec2 e = smoothstep(vec2(0.5), vec2(0.485), abs(vUv - 0.5)); float roll = 1.0 + 0.025 * sin(uv.y * 9.0 + time * 1.7);
        float v = (spot + halo + 0.006) * roll * lit; vec3 c = mix(vec3(0.03, 1.0, 0.16), vec3(0.42, 1.0, 0.55), clamp(v * 0.55, 0.0, 0.5)) * v;
        gl_FragColor = vec4((c * bright + vec3(0.0015, 0.003, 0.002)) * e.x * e.y, 1.0);
        #include <colorspace_fragment>
      }` });
}
