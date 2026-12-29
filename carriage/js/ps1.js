// The games car's console: a grey 32-bit home console wired to a little CRT, with four discs beside it: HEAVENBREAK,
// Long way, GUSTO and BROADSIDE. All are real PlayStation programs (built with PSn00bSDK): HEAVENBREAK a bare EXE, the others CD images
// (a zip or 7z of cue + bin, which reads its areas off the disc as it goes). They run in EmulatorJS (the pcsx_rearmed core,
// kept in ps1/ejs/), which draws into its own hidden canvas; each frame that picture is copied onto the TV's screen
// here. The emulator only loads when you first walk into the games car, in a little page of its own (ps1/player.html)
// behind the train. Putting the other disc in throws that page away and opens a fresh one on that disc, as a real console
// starts again when you change the disc: with its page goes everything the old emulator held, about 540 MB.
// The memory card (one for the console, shared by all the games, as on a real one) lives in localStorage
// 'carriage-ps1-card1': it goes into each new emulator before its first frame, and is copied back out whenever it
// changes (checked about once a second while the console runs, and when it's paused, or you get up or leave the page).
import * as THREE from '../vendor/three.module.js';
import { roundedBox } from './util.js';

// ---------- the TV and the console ----------
const plasticDark = new THREE.MeshStandardMaterial({ color: 0x202224, roughness: 0.55 });
const plasticGrey = new THREE.MeshStandardMaterial({ color: 0x9a9a9e, roughness: 0.5 });
const plasticMid = new THREE.MeshStandardMaterial({ color: 0x6e6f74, roughness: 0.55 });
const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.7 });
const ledOff = new THREE.MeshStandardMaterial({ color: 0x102010, roughness: 0.4 });
const cableMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.8 });

const SW = 0.296, SH = 0.222;          // the picture: 4:3, about a 14-inch tube

function screenMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { pic: { value: tex }, power: { value: 0 }, live: { value: 0 }, bright: { value: 1.5 }, time: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D pic; uniform float power, live, bright, time; varying vec2 vUv;
      const vec2 SRC = vec2(320.0, 240.0);            // the console's picture: 320 x 240, so 240 scanlines
      vec3 toLin(vec3 c){ return pow(max(c, 0.0), vec3(2.2)); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      // one scanline's colour at x: composite video smears sideways a little, and red and blue land slightly apart
      // from green towards the edges (the three guns never quite meet)
      vec3 line(float x, float row, float conv){
        float y = (row + 0.5) / SRC.y, d = 0.75 / SRC.x;
        vec3 c = toLin(texture2D(pic, vec2(x, y)).rgb) * 0.5
               + toLin(texture2D(pic, vec2(x - d, y)).rgb) * 0.25 + toLin(texture2D(pic, vec2(x + d, y)).rgb) * 0.25;
        c.r = mix(c.r, toLin(texture2D(pic, vec2(x + conv, y)).rgb).r, 0.6);
        c.b = mix(c.b, toLin(texture2D(pic, vec2(x - conv, y)).rgb).b, 0.6);
        return c;
      }
      // the beam across a line: a soft hump that swells on bright lines, so highlights bleed into the dark gaps
      float beam(float d, vec3 c){
        float w = mix(0.17, 0.4, sqrt(clamp(dot(c, vec3(0.3, 0.6, 0.1)) * 1.4, 0.0, 1.0)));
        return exp(-0.5 * d * d / (w * w));
      }
      void main(){
        // the tube bows out: the picture bends at the edges and stops short of the glass, with rounded corners
        vec2 cc = vUv - 0.5;
        vec2 uv = 0.5 + cc * (1.0 + 0.2 * dot(cc, cc) * 4.0) * 1.05;
        vec2 e = max(abs(uv - 0.5) * 2.0 - vec2(1.0 - 0.07, 1.0 - 0.09), 0.0) / vec2(0.07, 0.09);
        float inside = smoothstep(1.0, 0.85, length(e)) * step(abs(uv.x - 0.5), 0.5) * step(abs(uv.y - 0.5), 0.5);
        // the two scanlines either side of this point, each drawn as a beam
        float y = uv.y * SRC.y - 0.5, r0 = floor(y), f = y - r0;
        float conv = (0.35 + 1.2 * dot(cc, cc)) / SRC.x;
        vec3 a = line(uv.x, r0, conv), b = line(uv.x, r0 + 1.0, conv);
        vec3 c = a * beam(f, a) + b * beam(1.0 - f, b);
        // the glow round bright things, spreading through the glass
        vec2 g = vec2(2.5 / SRC.x, 2.5 / SRC.y);
        vec3 halo = (toLin(texture2D(pic, uv + g).rgb) + toLin(texture2D(pic, uv - g).rgb)
                   + toLin(texture2D(pic, uv + vec2(g.x, -g.y)).rgb) + toLin(texture2D(pic, uv + vec2(-g.x, g.y)).rgb)) * 0.25;
        c += halo * 0.13;
        // with no picture yet: the blue of an empty channel, with snow
        vec3 idle = vec3(0.004, 0.008, 0.05) + hash(floor(uv * vec2(160.0, 120.0)) + floor(time * 30.0)) * 0.03;
        c = mix(idle, c, live);
        // the aperture grille: red, green and blue phosphor stripes, three to a pixel; it fades out when the TV is
        // too small on screen to show them, rather than shimmering
        float sx = uv.x * SRC.x * 3.0, fw = fwidth(sx);
        float k = fract(sx / 3.0) * 3.0;
        vec3 stripe = vec3(smoothstep(1.0, 0.6, abs(k - 0.5)), smoothstep(1.0, 0.6, abs(k - 1.5)), smoothstep(1.0, 0.6, min(abs(k - 2.5), k + 0.5)));
        vec3 mask = mix(vec3(1.0), 0.55 + 0.75 * stripe, 0.6 * (1.0 - smoothstep(0.45, 0.9, fw)));
        // the lines, too, soften rather than flicker when there are more of them than screen pixels
        float lw = fwidth(y);
        c = mix(c, (a + b) * 0.5 * 0.62, smoothstep(0.5, 0.85, lw));
        vec3 lit = c * mask * bright;
        // past full brightness keep the hue (a bright blue stays blue), with only a little bloom towards white
        float mx = max(max(lit.r, lit.g), lit.b);
        if (mx > 1.0) lit = lit / mx + vec3(min(mx - 1.0, 1.0) * 0.12);
        // a faint hum bar rolling up the picture, and a touch of flicker
        lit *= 1.0 - 0.05 * smoothstep(0.0, 0.25, 0.25 - abs(fract(uv.y * 0.6 - time * 0.07) - 0.5)) - 0.012 * hash(vec2(floor(time * 60.0), 3.0));
        float vig = smoothstep(0.78, 0.2, length(cc * vec2(1.0, 1.3)));
        lit *= 0.45 + 0.55 * vig;
        // switched off, the glass is a dark grey-green
        vec3 glass = vec3(0.012, 0.016, 0.014);
        vec3 col = glass + lit * inside * power;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

function bulge(w, h, depth, sx = 16, sy = 12) {
  const g = new THREE.PlaneGeometry(w, h, sx, sy), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2); p.setZ(i, depth * (1 - 0.5 * (x * x + y * y))); }
  g.computeVertexNormals(); return g;
}

export function buildTV(tex) {
  const g = new THREE.Group();     // front = +z, standing on y = 0
  const add = (geo, mat, x, y, z, p = g) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m;
  };
  const W = 0.44, H = 0.37, D = 0.17;
  // the cabinet: a front case, then the tube's back tapering away behind it
  add(roundedBox(W, H, D, 0.02, 2), plasticDark, 0, H / 2, -D / 2 + 0.17);
  const back = add(new THREE.CylinderGeometry(0.13, 0.19, 0.19, 4, 1), plasticDark, 0, H / 2 - 0.01, -0.09);
  back.rotation.set(Math.PI / 2, Math.PI / 4, 0); back.scale.set(1.15, 1, 0.95);
  for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(0.18, 0.004, 0.06), blackMat, 0, H - 0.02, -0.03 - i * 0.012).rotation.x = 0.4;   // vents
  // the bezel: a dark recess round the glass
  add(new THREE.BoxGeometry(SW + 0.03, SH + 0.03, 0.01), blackMat, 0, H / 2 + 0.02, 0.166);
  const scr = add(bulge(SW + 0.012, SH + 0.012, 0.012), screenMaterial(tex), 0, H / 2 + 0.02, 0.168);
  scr.castShadow = false;
  // a glass sheet over it for the room's reflections
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0, transparent: true, opacity: 0.05,
    envMapIntensity: 0.5, depthWrite: false });
  add(bulge(SW + 0.012, SH + 0.012, 0.0125), glass, 0, H / 2 + 0.02, 0.1685).castShadow = false;
  // the strip under the glass: power button, a green light, a speaker grille
  add(new THREE.BoxGeometry(0.022, 0.012, 0.006), plasticMid, 0.17, 0.025, 0.172);
  const led = add(new THREE.SphereGeometry(0.0035, 8, 6), ledOff, 0.145, 0.025, 0.171);
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.07, 0.0025, 0.002), blackMat, -0.14, 0.017 + i * 0.006, 0.171);
  g.userData = { screen: scr, led, keep: true };
  return g;
}

export function buildConsole() {
  const g = new THREE.Group();     // front = +z
  const add = (geo, mat, x, y, z, p = g) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m;
  };
  // the body, a step up at the back, and the round lid for the disc
  add(roundedBox(0.27, 0.045, 0.19, 0.008, 2), plasticGrey, 0, 0.0225, 0);
  add(roundedBox(0.27, 0.012, 0.07, 0.004, 2), plasticGrey, 0, 0.049, -0.055);
  add(new THREE.CylinderGeometry(0.07, 0.07, 0.006, 40), plasticGrey, -0.03, 0.047, 0.02);
  add(new THREE.TorusGeometry(0.07, 0.0018, 6, 40), plasticMid, -0.03, 0.05, 0.02).rotation.x = Math.PI / 2;
  // open, power, reset, and the light by the power button
  add(new THREE.CylinderGeometry(0.011, 0.011, 0.005, 20), plasticMid, 0.085, 0.0475, 0.05);
  add(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 20), plasticMid, 0.1, 0.0475, -0.01);
  add(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 20), plasticMid, 0.1, 0.0475, 0.03);
  const led = add(new THREE.SphereGeometry(0.003, 8, 6), ledOff, 0.115, 0.0465, 0.0);
  // two pad sockets in the front, one with a lead going to the controller
  for (const x of [-0.06, 0.06]) add(new THREE.BoxGeometry(0.05, 0.016, 0.004), blackMat, x, 0.022, 0.096);
  g.userData = { led, keep: true };
  return g;
}

export function buildPad() {
  const g = new THREE.Group();     // lying flat, front edge (the shoulder buttons) toward -z
  const add = (geo, mat, x, y, z, p = g) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m;
  };
  add(roundedBox(0.1, 0.02, 0.05, 0.009, 2), plasticGrey, 0, 0.012, 0);
  for (const s of [-1, 1]) {
    const h = add(new THREE.CylinderGeometry(0.018, 0.014, 0.05, 16), plasticGrey, s * 0.042, 0.012, 0.03);
    h.rotation.x = Math.PI / 2 - 0.2; h.rotation.z = s * 0.25;
  }
  add(new THREE.BoxGeometry(0.022, 0.004, 0.007), plasticMid, -0.032, 0.023, 0); add(new THREE.BoxGeometry(0.007, 0.004, 0.022), plasticMid, -0.032, 0.023, 0);
  for (const [dx, dz] of [[0, -0.009], [0, 0.009], [-0.009, 0],
    [0.009, 0]]) add(new THREE.CylinderGeometry(0.0042, 0.0042, 0.004, 12), plasticMid, 0.032 + dx, 0.023, dz);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.02, 0.008, 0.01), plasticMid, s * 0.035, 0.016, -0.027);
  g.userData = { keep: true };
  return g;
}
export function buildCable(points) {
  const curve = new THREE.CatmullRomCurve3(points);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.0028, 6, false), cableMat); m.castShadow = true; m.userData.keep = true;
  return m;
}

// ---------- the emulator ----------
// RetroPad numbers, as EmulatorJS's PlayStation core takes them
const PAD = { cross: 0, square: 1, select: 2, start: 3, up: 4, down: 5, left: 6, right: 7, circle: 8, triangle: 9, L1: 10, R1: 11, L2: 12, R2: 13 };
// HEAVENBREAK's buttons: square, triangle, R1 the three punches; cross, circle, R2 the three kicks
// (the keys are the ones the ePSXe emulator starts with, and Enter as a second START)
export const PSKEY = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyZ: 'cross', KeyX: 'circle', KeyS: 'square', KeyD: 'triangle', KeyW: 'L1', KeyR: 'R1', KeyE: 'L2', KeyT: 'R2',
  KeyV: 'start', Enter: 'start', KeyC: 'select',
};

// ---------- the discs and the memory card ----------
export const DISCS = [
  { id: 'heavenbreak', title: 'HEAVENBREAK', url: 'ps1/heavenbreak-2.exe', ink: '#e8c070', paper: '#2a1638', line: 'TEN GODS. ONE THRONE.',
    help: '<b>arrows</b> move &nbsp; <b>S</b> <b>D</b> <b>R</b> punch light, medium, heavy &nbsp; <b>Z</b> <b>X</b> <b>T</b> kick &nbsp; <b>W</b> throw &nbsp; <b>V</b> START<br><b>Z</b> choose &nbsp; <b>X</b> back &nbsp; <b>Q</b> get up' },
  { id: 'longway', title: 'Long way', url: 'ps1/longway-3.7z', ink: '#f0e4c8', paper: '#23466e', line: 'a sailing story',
    help: '<b>arrows</b> walk &nbsp; <b>Z</b> OK / talk &nbsp; <b>X</b> back &nbsp; <b>hold S</b> run &nbsp; <b>V</b> menu, skip the opening<br><b>Q</b> get up' },
  { id: 'gusto', title: 'GUSTO', url: 'ps1/gusto.zip', ink: '#ffb43c', paper: '#1667b4', line: 'a sailing race',
    help: '<b>&larr; &rarr;</b> steer &nbsp; <b>hold R</b> carve, let go to boost &nbsp; <b>S</b> use your item &nbsp; <b>&uarr; &darr;</b> in the air: a trick &nbsp; <b>V</b> pause<br><b>Z</b> OK &nbsp; <b>X</b> back &nbsp; <b>Q</b> get up' },
  { id: 'broadside', title: 'BROADSIDE', url: 'ps1/broadside.zip', ink: '#ffd23a', paper: '#a82a2a', line: 'cannons at sea',
    help: '<b>&larr; &rarr;</b> steer &nbsp; <b>S</b> fire &nbsp; <b>hold Z</b> swerve, let go to boost &nbsp; <b>X</b> use your item &nbsp; <b>hold D</b> look at them &nbsp; <b>V</b> pause<br><b>Z</b> OK &nbsp; <b>X</b> back &nbsp; <b>Q</b> get up' },
];
const CARD_KEY = 'carriage-ps1-card1', DISC_KEY = 'carriage-ps1-disc';
const toB64 = (u8) => {
  let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s);
};
const fromB64 = (b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
function same(a, b) {
  if (!b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
const store = { get: (k) => {
  try { return localStorage.getItem(k); } catch (e) { return null; }
}, set: (k, v) => {
  try { localStorage.setItem(k, v); return true; } catch (e) { return false; }
} };

// a jewel case lying flat (142 x 125 x 10 mm), its printed cover on top; front = +z
export function buildDiscCase(disc) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 226;
  const x = c.getContext('2d');
  x.fillStyle = disc.paper; x.fillRect(0, 0, 256, 226);
  const g = x.createLinearGradient(0, 0, 0, 226); g.addColorStop(0, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0.25)'); x.fillStyle = g; x.fillRect(0, 0, 256, 226);
  x.fillStyle = '#0c0c0e'; x.fillRect(0, 0, 18, 226);                         // the black spine strip of the console's discs
  x.fillStyle = disc.ink; x.textAlign = 'center';
  x.font = 'bold ' + (disc.title.length > 8 ? 30 : 40) + 'px Georgia, serif'; x.fillText(disc.title, 137, 96);
  x.font = 'italic 17px Georgia, serif'; x.fillText(disc.line, 137, 128);
  x.font = '11px sans-serif'; x.globalAlpha = 0.7; x.fillText('HOMEBREW FOR PLAYSTATION', 137, 208);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const g3 = new THREE.Group();
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.01, 0.125), [clear, clear,
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }), blackMat, clear, clear]);
  body.position.y = 0.005; body.castShadow = body.receiveShadow = true; g3.add(body);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.136, 0.004, 0.12), blackMat); tray.position.y = 0.002; g3.add(tray);
  g3.userData = { keep: true, disc };
  return g3;
}

export class PS1 {
  constructor() {
    // the emulator's own page sits behind the 3D view: drawn (so the browser keeps its canvas alive), never seen.
    // The player sizes itself to fill whatever holds it, so it goes in a fixed 320 x 240 holder (640 x 480 on a sharp screen).
    this.wrap = document.createElement('div');
    Object.assign(this.wrap.style, { position: 'fixed', left: '0', top: '0', width: '320px', height: '240px', zIndex: '-1',
      pointerEvents: 'none', overflow: 'hidden' });
    this.page = null; document.body.prepend(this.wrap);
    document.querySelector('canvas#gl').style.zIndex = '0';
    this.state = 'off';           // off, loading, on, or failed (something of its wouldn't download: sitting down to it tries again)
    this.canvas = null; this.tex = new THREE.Texture(); this.tex.colorSpace = THREE.NoColorSpace;
    this.tex.minFilter = THREE.LinearFilter; this.tex.magFilter = THREE.LinearFilter; this.tex.generateMipmaps = false;
    this.held = new Map(); this.vol = -1; this.paused = false; this.vpFrame = { w: 0, h: 0 };
    const d = DISCS.findIndex((x) => x.id === store.get(DISC_KEY));
    this.disc = d >= 0 ? d : 0;                  // which disc is in (the last one you put in)
    this.cardLast = store.get(CARD_KEY); this.cardSeen = null; this.cardTick = 0;
    this.onDisc = null;                          // tv.js: told when another disc is in (it may have waited for the console to start)
    this.onCardSaved = null;                     // tv.js: told when a game has written to the card
    addEventListener('pagehide', () => this.cardStore());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.cardStore(); });
  }
  get discInfo() { return DISCS[this.disc]; }
  // the card: into a new emulator before its first frame ('start' comes after the core has loaded the disc), and
  // back out to localStorage when it has changed (getSaveFile flushes the core's copy first: about 0.4 ms)
  cardRestore() {
    const b = store.get(CARD_KEY); if (!b) return;
    try {
      const g = this.emu.gameManager, p = g.getSaveFilePath();
      let d = ''; for (const part of p.split('/').slice(0, -1)) if (part) { d += '/' + part; if (!g.FS.analyzePath(d).exists) g.FS.mkdir(d); }
      g.FS.writeFile(p, fromB64(b)); g.loadSaveFiles();
    } catch (e) { console.warn('the memory card would not go in:', e.message); }
  }
  cardStore() {
    if (!this.ready) return;
    let u; try { u = this.emu.gameManager.getSaveFile(); } catch (e) { return; }
    if (!u || same(u, this.cardSeen)) return;
    this.cardSeen = new Uint8Array(u);           // (a copy of our own: nothing here may hold on to the emulator's page)
    const b = toB64(u); if (b === this.cardLast) return;
    const was = this.cardLast; this.cardLast = b;
    if (store.set(CARD_KEY, b) && was && this.onCardSaved) this.onCardSaved();
  }
  boot() {
    if (this.state === 'failed') this.reset();
    if (this.state === 'off') { this.state = 'loading'; this.open(); }
  }
  // it wouldn't start: throw its page away, ready to try again (with the disc you put in while it was trying, if you did)
  reset() {
    this.page.remove(); this.state = 'off';
    if (this.want !== undefined) { this.disc = this.want; this.want = undefined; store.set(DISC_KEY, DISCS[this.disc].id); }
  }
  // a fresh page for the emulator, and the disc that's in started on it
  open() {
    const page = this.page = document.createElement('iframe');
    Object.assign(page.style, { width: '100%', height: '100%', border: '0', display: 'block' });
    page.tabIndex = -1; page.setAttribute('aria-hidden', 'true'); page.title = 'the console'; page.src = 'ps1/player.html';
    page.onload = () => this.load(page.contentWindow);
    this.wrap.appendChild(page);
  }
  load(win) {
    let box = null; try { box = win.document.getElementById('ps1box'); } catch (e) { /* (the browser's own page about it not coming) */ }
    if (!box) { this.state = 'failed'; return; }       // (its page didn't come)
    // the TV copies the emulator's picture every frame, so its canvas must keep the last frame it drew
    const proto = win.HTMLCanvasElement.prototype, orig = proto.getContext, self = this;
    proto.getContext = function (type, attrs) {
      if (!/webgl/.test(type)) return orig.call(this, type, attrs);
      const gl = orig.call(this, type, Object.assign({}, attrs, { preserveDrawingBuffer: true }));
      // note the largest area it draws its picture into, to tell when it has the canvas's size wrong
      if (gl && !gl.__vp) {
        gl.__vp = true; const vp = gl.viewport.bind(gl);
        gl.viewport = (x, y, w, h) => { const f = self.vpFrame; f.w = Math.max(f.w, x + w); f.h = Math.max(f.h, y + h); vp(x, y, w, h); };
      }
      return gl;
    };
    const empty = {}; for (let i = 0; i < 30; i++) empty[i] = { value: '', value2: '' };
    const d = this.discInfo;
    Object.assign(win, {
      EJS_player: '#ps1box', EJS_core: 'psx', EJS_pathtodata: 'ps1/ejs/', EJS_gameUrl: d.url, EJS_gameName: d.title,
      EJS_startOnLoaded: true, EJS_volume: 0, EJS_noAutoFocus: true, EJS_disableLocalStorage: true, EJS_disableDatabases: true,
      // no keys of its own: the train passes it the buttons while you sit at the TV
      EJS_defaultControls: { 0: empty, 1: {}, 2: {}, 3: {} },
      EJS_onGameStart: () => this.started(win.EJS_emulator),
    });
    const s = win.document.createElement('script'); s.src = 'ps1/ejs/loader.js';
    s.onerror = () => { this.state = 'failed'; };
    win.document.body.appendChild(s);
  }
  started(emu) {
    this.state = 'on'; this.emu = emu; this.canvas = emu.canvas; this.tex.image = this.canvas;
    this.cardRestore();                          // before the game's first frame
    this.paused = false; this.age = 0; this.nudge = 0; this.vol = -1;
    if (this.want !== undefined && this.want !== this.disc) { const w = this.want; this.want = undefined; this.insert(w); }
  }
  // put disc i in: the emulator's page goes, and a new one opens on that disc
  insert(i) {
    if (i === this.disc && this.want === undefined) return;
    if (this.state === 'failed') this.reset();
    if (this.state === 'off') { this.disc = i; store.set(DISC_KEY, DISCS[i].id); return; }
    if (this.state === 'loading') { this.want = i; return; }        // the one already starting: swap as soon as it's up
    this.want = undefined;
    this.cardStore(); this.releaseAll();
    this.disc = i; store.set(DISC_KEY, DISCS[i].id); if (this.onDisc) this.onDisc();
    this.state = 'loading'; this.emu = null; this.canvas = null;
    this.tex.image = null;                       // nothing here may hold on to the old page (the TV keeps its last picture)
    // (in a moment, not now: this can be called from inside the old page itself, as it starts)
    setTimeout(() => { this.page.remove(); this.open(); }, 0);
  }
  get ready() { return this.state === 'on' && !!this.canvas; }
  // while a disc comes down (the biggest takes a while on a slow line): what to say, from the player's own count
  get reading() {
    if (this.state !== 'loading') return '';
    let s = ''; try { s = this.page.contentWindow.EJS_emulator.textElem.innerText; } catch (e) { /* not that far yet */ }
    const p = /(Download|Decompress) Game Data\D*(\d+)\s*%/.exec(s);    // (the player itself comes down first, with a count of its own)
    return (/Decompress Game Data/.test(s) ? 'unpacking' : 'reading') + ' the disc...' + (p ? ' ' + p[2] + '%' : '');
  }
  press(name, down) {
    if (!this.ready || !(name in PAD)) return;
    const n = (this.held.get(name) || 0) + (down ? 1 : -1), was = this.held.get(name) > 0;
    this.held.set(name, Math.max(0, n));
    if ((n > 0) !== was) this.emu.gameManager.simulateInput(0, PAD[name], n > 0 ? 1 : 0);
  }
  releaseAll() {
    if (!this.ready) { this.held.clear(); return; }
    for (const [k, n] of this.held) if (n > 0) this.emu.gameManager.simulateInput(0, PAD[k], 0);
    this.held.clear();
  }
  // near: whether it should be running (tv.js: you're in its car, or can see its screen); dist: metres from the TV
  update(near, dist) {
    // if a file of its own won't come, the player says so to itself
    if (this.state === 'loading') {
      let e = null; try { e = this.page.contentWindow.EJS_emulator; } catch (x) { /* no page yet */ }
      if (e && e.failedToStart) this.state = 'failed';
    }
    if (!this.ready) return;
    if (near && this.paused) { this.emu.play(); this.paused = false; }
    if (!near && !this.paused) { this.releaseAll(); this.cardStore(); this.emu.pause(); this.paused = true; }
    if (!near) return;
    if (++this.cardTick >= 60) { this.cardTick = 0; this.cardStore(); }   // about once a second
    // the player sizes its picture to its holder, but only once it has been told to look (it starts at 300 x 150)
    // the player sizes its canvas to its holder when the browser next lays the page out (it starts at 300 x 150, and
    // never gets a layout while the tab is in the background). So size it here, and once it is running change the
    // size again for a moment: the emulator fits its picture to the canvas only when it sees the size change.
    this.age = (this.age || 0) + 1;
    const cw = Math.round(320 * Math.min(devicePixelRatio || 1, 2)), ch = cw * 3 / 4;
    if (this.canvas.width < 320) { this.canvas.width = cw; this.canvas.height = ch; }
    if (this.nudge && this.age === this.nudge) this.canvas.width = cw;
    else if (this.age > (this.nudge || 0) + 20 && (this.vpFrame.w > this.canvas.width + 8 || this.vpFrame.h > this.canvas.height + 8)) {
      this.canvas.width = cw + 2;
      this.nudge = this.age + 4;
    }
    this.vpFrame.w = this.vpFrame.h = 0;
    const v = Math.round(Math.max(0, Math.min(1, 1.25 - dist * 0.22)) * 0.7 * 20) / 20;
    if (v !== this.vol) { this.vol = v; try { this.emu.setVolume(v); } catch (e) { /* not yet */ } }
    this.tex.needsUpdate = true;
  }
}
