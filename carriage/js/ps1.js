// The games car's console: a grey 32-bit home console wired to a little CRT, playing HEAVENBREAK.
// The game is a real PlayStation program (ps1/heavenbreak.exe, built with PSn00bSDK). It runs in EmulatorJS
// (the pcsx_rearmed core, kept in ps1/ejs/), which draws into its own hidden canvas; each frame that picture
// is copied onto the TV's screen here. The emulator only loads when you first walk into the games car.
import * as THREE from '../vendor/three.module.js';
import { roundedBox } from './util.js';

// ---------- the TV and the console ----------
const plasticDark = new THREE.MeshStandardMaterial({ color: 0x202224, roughness: 0.55 });
const plasticGrey = new THREE.MeshStandardMaterial({ color: 0x9a9a9e, roughness: 0.5 });
const plasticMid = new THREE.MeshStandardMaterial({ color: 0x6e6f74, roughness: 0.55 });
const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.7 });
const ledOff = new THREE.MeshStandardMaterial({ color: 0x102010, roughness: 0.4 });
const ledOn = new THREE.MeshStandardMaterial({ color: 0x40ff60, emissive: 0x30ff50, emissiveIntensity: 2 });
const cableMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.8 });

const SW = 0.296, SH = 0.222;          // the picture: 4:3, about a 14-inch tube

function screenMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { pic: { value: tex }, power: { value: 0 }, live: { value: 0 }, bright: { value: 1.45 }, time: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D pic; uniform float power, live, bright, time; varying vec2 vUv;
      vec3 toLin(vec3 c){ return pow(max(c, 0.0), vec3(2.2)); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        // the tube bows out: the picture bends at the edges and stops short of the glass's corners
        vec2 cc = vUv - 0.5;
        vec2 uv = 0.5 + cc * (1.0 + 0.11 * dot(cc, cc) * 4.0) * 1.03;
        float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
        vec3 c = toLin(texture2D(pic, uv).rgb);
        // with no picture yet: the blue of an empty channel, with a little snow
        vec3 idle = vec3(0.004, 0.008, 0.05) + hash(floor(uv * vec2(160.0, 120.0)) + floor(time * 30.0)) * 0.015;
        c = mix(idle, c, live);
        // 240 scanlines, and the phosphor stripes across them
        float line = 0.72 + 0.28 * pow(abs(sin(uv.y * 240.0 * 3.14159)), 0.6);
        float px = fract(uv.x * 320.0 * 3.0 / 3.0 * 3.0);
        vec3 mask = vec3(0.86) + 0.14 * vec3(step(px, 0.333), step(0.333, px) * step(px, 0.666), step(0.666, px));
        vec3 lit = c * line * mask * bright;
        float vig = smoothstep(0.75, 0.25, length(cc * vec2(1.0, 1.25)));
        lit *= 0.55 + 0.45 * vig;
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
  const add = (geo, mat, x, y, z, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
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
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0, transparent: true, opacity: 0.05, envMapIntensity: 0.5, depthWrite: false });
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
  const add = (geo, mat, x, y, z, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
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
  const add = (geo, mat, x, y, z, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  add(roundedBox(0.1, 0.02, 0.05, 0.009, 2), plasticGrey, 0, 0.012, 0);
  for (const s of [-1, 1]) { const h = add(new THREE.CylinderGeometry(0.018, 0.014, 0.05, 16), plasticGrey, s * 0.042, 0.012, 0.03); h.rotation.x = Math.PI / 2 - 0.2; h.rotation.z = s * 0.25; }
  add(new THREE.BoxGeometry(0.022, 0.004, 0.007), plasticMid, -0.032, 0.023, 0); add(new THREE.BoxGeometry(0.007, 0.004, 0.022), plasticMid, -0.032, 0.023, 0);
  for (const [dx, dz] of [[0, -0.009], [0, 0.009], [-0.009, 0], [0.009, 0]]) add(new THREE.CylinderGeometry(0.0042, 0.0042, 0.004, 12), plasticMid, 0.032 + dx, 0.023, dz);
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
export const PSKEY = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  KeyU: 'square', KeyI: 'triangle', KeyO: 'R1', KeyJ: 'cross', KeyK: 'circle', KeyL: 'R2',
  Enter: 'start', ShiftLeft: 'select', ShiftRight: 'select', Backspace: 'select',
};

export class PS1 {
  constructor() {
    // the emulator's own player sits behind the 3D view: drawn (so the browser keeps its canvas alive), never seen.
    // It sizes itself to fill whatever holds it, so it goes in a fixed 320 x 240 holder (640 x 480 on a sharp screen).
    this.wrap = document.createElement('div');
    Object.assign(this.wrap.style, { position: 'fixed', left: '0', top: '0', width: '320px', height: '240px', zIndex: '-1', pointerEvents: 'none', overflow: 'hidden' });
    this.box = document.createElement('div'); this.box.id = 'ps1box';
    Object.assign(this.box.style, { width: '100%', height: '100%' });
    this.wrap.appendChild(this.box); document.body.prepend(this.wrap);
    document.querySelector('canvas#gl').style.zIndex = '0';
    this.state = 'off';           // off, loading, on
    this.canvas = null; this.tex = new THREE.Texture(); this.tex.colorSpace = THREE.NoColorSpace;
    this.tex.minFilter = THREE.LinearFilter; this.tex.magFilter = THREE.LinearFilter; this.tex.generateMipmaps = false;
    this.held = new Map(); this.vol = -1; this.paused = false; this.vpFrame = { w: 0, h: 0 };
  }
  boot() {
    if (this.state !== 'off') return;
    this.state = 'loading';
    // the TV copies the emulator's picture every frame, so its canvas must keep the last frame it drew
    // (the player makes its canvas before putting it in the page, so: every 3D canvas but the train's own)
    const orig = HTMLCanvasElement.prototype.getContext, mine = document.querySelector('canvas#gl'), self = this;
    HTMLCanvasElement.prototype.getContext = function (type, attrs) {
      if (!/webgl/.test(type) || this === mine) return orig.call(this, type, attrs);
      const gl = orig.call(this, type, Object.assign({}, attrs, { preserveDrawingBuffer: true }));
      // note the largest area it draws its picture into, to tell when it has the canvas's size wrong
      if (gl && !gl.__vp) { gl.__vp = true; const vp = gl.viewport.bind(gl); gl.viewport = (x, y, w, h) => { const f = self.vpFrame; f.w = Math.max(f.w, x + w); f.h = Math.max(f.h, y + h); vp(x, y, w, h); }; }
      return gl;
    };
    const empty = {}; for (let i = 0; i < 30; i++) empty[i] = { value: '', value2: '' };
    Object.assign(window, {
      EJS_player: '#ps1box', EJS_core: 'psx', EJS_pathtodata: 'ps1/ejs/', EJS_gameUrl: 'ps1/heavenbreak.exe', EJS_gameName: 'HEAVENBREAK',
      EJS_startOnLoaded: true, EJS_volume: 0, EJS_noAutoFocus: true, EJS_disableLocalStorage: true, EJS_disableDatabases: true,
      // no keys of its own: the train passes it the buttons while you sit at the TV
      EJS_defaultControls: { 0: { ...empty }, 1: {}, 2: {}, 3: {} },
      EJS_onGameStart: () => { this.state = 'on'; this.emu = window.EJS_emulator; this.canvas = this.emu.canvas; this.tex.image = this.canvas; },
    });
    const s = document.createElement('script'); s.src = 'ps1/ejs/loader.js';
    s.onerror = () => { this.state = 'failed'; };
    document.body.appendChild(s);
  }
  get ready() { return this.state === 'on' && !!this.canvas; }
  press(name, down) {
    if (!this.ready || !(name in PAD)) return;
    const n = (this.held.get(name) || 0) + (down ? 1 : -1), was = this.held.get(name) > 0;
    this.held.set(name, Math.max(0, n));
    if ((n > 0) !== was) this.emu.gameManager.simulateInput(0, PAD[name], n > 0 ? 1 : 0);
  }
  releaseAll() { if (!this.ready) { this.held.clear(); return; } for (const [k, n] of this.held) if (n > 0) this.emu.gameManager.simulateInput(0, PAD[k], 0); this.held.clear(); }
  // near: whether the games car is one you can see; dist: metres from the TV
  update(near, dist) {
    if (!this.ready) return;
    if (near && this.paused) { this.emu.play(); this.paused = false; }
    if (!near && !this.paused) { this.releaseAll(); this.emu.pause(); this.paused = true; }
    if (!near) return;
    // the player sizes its picture to its holder, but only once it has been told to look (it starts at 300 x 150)
    // the player sizes its canvas to its holder when the browser next lays the page out (it starts at 300 x 150, and
    // never gets a layout while the tab is in the background). So size it here, and once it is running change the
    // size again for a moment: the emulator fits its picture to the canvas only when it sees the size change.
    this.age = (this.age || 0) + 1;
    const cw = Math.round(320 * Math.min(devicePixelRatio || 1, 2)), ch = cw * 3 / 4;
    if (this.canvas.width < 320) { this.canvas.width = cw; this.canvas.height = ch; }
    if (this.nudge && this.age === this.nudge) this.canvas.width = cw;
    else if (this.age > (this.nudge || 0) + 20 && (this.vpFrame.w > this.canvas.width + 8 || this.vpFrame.h > this.canvas.height + 8)) { this.canvas.width = cw + 2; this.nudge = this.age + 4; }
    this.vpFrame.w = this.vpFrame.h = 0;
    const v = Math.round(Math.max(0, Math.min(1, 1.25 - dist * 0.22)) * 0.7 * 20) / 20;
    if (v !== this.vol) { this.vol = v; try { this.emu.setVolume(v); } catch (e) { /* not yet */ } }
    this.tex.needsUpdate = true;
  }
}
