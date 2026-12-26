// Carriage: the handheld, its cartridges, the little case they live in, and the emulator inside.
// The emulator is binjgb (MIT), the same one the Again page uses; each cartridge is a real ROM file.
import * as THREE from '../vendor/three.module.js';
import * as T from './tex.js';
import { roundedBox, slab } from './util.js';

export const CARTS = [
  { id: 'again', title: 'AGAIN', file: 'carts/again.gb', save: 'again_sram', label: labelAgain },
  { id: 'freight', title: 'FREIGHT', file: 'carts/freight.gb', save: 'freight_sram', label: labelFreight },
  { id: 'sandboxx', title: 'SANDBOXX', file: 'carts/sandboxx.gb', save: 'sandboxx_sram', label: labelSandboxx },
  { id: 'lamplight', title: 'LAMPLIGHT', file: 'carts/lamplight.gb', save: 'lamplight_sram', label: labelLamplight },
  { id: 'longway', title: 'THE LONG WAY ROUND', file: 'carts/longway.gb', save: 'longway_sram', label: labelLongWay },
];
const W = 0.09, H = 0.148, D = 0.03;

// ---------- labels (original art, drawn here) ----------
function pix(g, rows, x0, y0, s, cols) {
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = cols[ch]; g.fillRect(x0 + x * s, y0 + y * s, s, s); } }));
}
function labelBase(bg, fg) {
  const c = document.createElement('canvas'); c.width = 400; c.height = 320; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 400, 320);
  return { c, g };
}
function labelAgain() {
  const { c, g } = labelBase('#0f380f');
  const grd = g.createLinearGradient(0, 0, 0, 320); grd.addColorStop(0, '#1d4a1a'); grd.addColorStop(1, '#0b260b');
  g.fillStyle = grd; g.fillRect(0, 0, 400, 320);
  // a figure and three fainter copies of it, each a little behind
  const fig = ['..aa..', '..aa..', '.aaaa.', 'a.aa.a', '..aa..', '.a..a.', '.a..a.'];
  [[0.18, 60], [0.32, 110], [0.55, 160], [1, 210]].forEach(([al, x]) => { g.globalAlpha = al; pix(g, fig, x, 130, 14, { a: '#9bbc0f' }); });
  g.globalAlpha = 1;
  g.fillStyle = '#306230'; g.fillRect(0, 250, 400, 8);
  g.fillStyle = '#9bbc0f'; g.font = 'bold 74px "Courier New", monospace'; g.textAlign = 'center'; g.fillText('AGAIN', 200, 92);
  g.font = '20px "Courier New", monospace'; g.fillStyle = '#8bac0f'; g.fillText('go again beside yourself', 200, 292);
  return c;
}
function labelFreight() {
  const { c, g } = labelBase('#7a3a1c');
  const grd = g.createLinearGradient(0, 0, 0, 320); grd.addColorStop(0, '#c0652b'); grd.addColorStop(1, '#5e2a14');
  g.fillStyle = grd; g.fillRect(0, 0, 400, 320);
  // stacked crates on a flat wagon
  const cr = (x, y, s, col) => {
    g.fillStyle = col; g.fillRect(x, y, s, s); g.strokeStyle = '#2a1408'; g.lineWidth = 3;
    g.strokeRect(x + 1.5, y + 1.5, s - 3, s - 3); g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + s - 4, y + s - 4);
    g.moveTo(x + s - 4, y + 4); g.lineTo(x + 4, y + s - 4); g.stroke();
  };
  const s = 34, cols = ['#e8c07a', '#d9a35a', '#f0d59a', '#c8894a'];
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [1, 1], [2, 1], [3, 1], [2, 2], [3, 2], [5, 0], [5, 1]].forEach(([x, y], i) => cr(95 + x * s, 222 - y * s - s, s,
    cols[i % 4]));
  g.fillStyle = '#2a1408'; g.fillRect(80, 222, 240, 12); for (const x of [110, 290]) { g.beginPath(); g.arc(x, 244, 13, 0, 7); g.fill(); }
  g.fillStyle = '#fff1d0'; g.font = 'bold 66px "Courier New", monospace'; g.textAlign = 'center'; g.fillText('FREIGHT', 200, 90);
  g.font = '20px "Courier New", monospace'; g.fillStyle = '#ffe2b0'; g.fillText('stack it, ship it', 200, 128);
  return c;
}
function labelSandboxx() {
  const { c, g } = labelBase('#20304a');
  const grd = g.createLinearGradient(0, 0, 0, 150); grd.addColorStop(0, '#5a86b8'); grd.addColorStop(1, '#a9c6de');
  g.fillStyle = grd; g.fillRect(0, 0, 400, 150);
  // a slice of ground: grass, dirt, stone with ore, a cave, water and a lamp on a wire
  const s = 20,
    cols = { g: '#5f9a3a', d: '#8a5a32', s: '#6d6f76', o: '#c27a45', w: '#3b74c4', a: '#1c1a22', l: '#f2d36b', r: '#b5651d', t: '#5a3a1e', f: '#2f6b2a' };
  const rows = [
    '.......ff...........',
    '......ffff..........',
    '.......t............',
    'gggg...t...ggggggggg',
    'ddddgggggggdddddwwww',
    'ddddddddddddddddwwww',
    'ssssdddssssssssswwww',
    'ssosssssssaaasssssss',
    'sssssrrrrrrlassssoss',
    'ssssssssssaaasssssss',
  ];
  pix(g, rows, 0, 120, s, cols);
  // the one in the middle of it all
  pix(g, ['.bb.', '.bb.', 'bbbb', '.bb.', 'b..b'], 262, 160, 5, { b: '#14141a' });
  g.fillStyle = '#ffffff'; g.font = 'bold 60px "Courier New", monospace'; g.textAlign = 'center'; g.fillText('SANDBOXX', 200, 70);
  g.font = '20px "Courier New", monospace'; g.fillStyle = '#1c2a40'; g.fillText('everything does something', 200, 104);
  return c;
}
function labelLamplight() {
  const { c, g } = labelBase('#0c0906');
  // a stone corridor going off into the dark, lit from the near end by a lamp
  const vx = 200, vy = 214,
    poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };
  const lin = (x0, x1, a, b) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  poly([[0, 130], [vx - 34, vy - 26], [vx - 34, vy + 26], [0, 320]], lin(0, vx - 34, '#8a6a3e', '#140e08'));
  poly([[400, 130], [vx + 34, vy - 26], [vx + 34, vy + 26], [400, 320]], lin(400, vx + 34, '#7a5c34', '#140e08'));
  const fl = g.createLinearGradient(0, 320, 0, vy + 26); fl.addColorStop(0, '#4a3820'); fl.addColorStop(1, '#0c0906');
  poly([[0, 320], [vx - 34, vy + 26], [vx + 34, vy + 26], [400, 320]], fl);
  poly([[vx - 34, vy - 26], [vx + 34, vy - 26], [vx + 34, vy + 26], [vx - 34, vy + 26]], '#080604');
  // block seams on the walls, closer together into the distance
  g.strokeStyle = 'rgba(10,6,3,0.75)'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const t = 1 - Math.pow(0.62, i + 0.6), xl = t * (vx - 34), yt = 130 + t * (vy - 26 - 130), yb = 320 + t * (vy + 26 - 320);
    g.beginPath(); g.moveTo(xl, yt); g.lineTo(xl, yb); g.moveTo(400 - xl, yt); g.lineTo(400 - xl, yb); g.stroke();
  }
  // the way down: stripes, faint, at the far end
  g.fillStyle = 'rgba(242,196,107,0.35)'; for (let y = vy - 22; y < vy + 24; y += 6) g.fillRect(vx - 26, y, 52, 2);
  // an oil can on the floor, and the lamp's glow over everything
  pix(g, ['..aa...', '.a..a..', '.bbbbc.', 'bbbbbbc', 'bdddbb.', 'bbbbbb.'], 248, 262, 6, { a: '#3a2a16', b: '#c99a52', c: '#3a2a16', d: '#6b4a24' });
  const glow = g.createRadialGradient(200, 300, 10, 200, 300, 300); glow.addColorStop(0, 'rgba(255,200,110,0.30)');
  glow.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = glow; g.fillRect(0, 0, 400, 320);
  g.fillStyle = '#0c0906'; g.fillRect(0, 0, 400, 124);
  g.fillStyle = '#f2c46b'; g.font = 'bold 58px "Courier New", monospace'; g.textAlign = 'center'; g.fillText('LAMPLIGHT', 200, 70);
  g.font = '20px "Courier New", monospace'; g.fillStyle = '#b8894a'; g.fillText('down, before the oil runs out', 200, 106);
  return c;
}

function labelLongWay() {
  const { c, g } = labelBase('#16243a');
  // dusk over the sea: a sloop under sail, islands, and a far lantern lit on the horizon
  const sky = g.createLinearGradient(0, 0, 0, 230); sky.addColorStop(0, '#1b2b48'); sky.addColorStop(0.55, '#a25a4a'); sky.addColorStop(1, '#e9a35c');
  g.fillStyle = sky; g.fillRect(0, 0, 400, 230);
  const sea = g.createLinearGradient(0, 230, 0, 320); sea.addColorStop(0, '#2c4a66'); sea.addColorStop(1, '#0f1c2c');
  g.fillStyle = sea; g.fillRect(0, 230, 400, 90);
  g.fillStyle = 'rgba(255,214,150,0.5)'; for (let y = 236; y < 320; y += 7) { const w = 8 + (y - 236) * 0.6; g.fillRect(338 - w / 2, y, w, 2); }
  g.fillStyle = '#1a2436'; g.beginPath(); g.moveTo(0, 232); g.quadraticCurveTo(60, 196, 130, 232); g.fill();
  g.beginPath(); g.moveTo(250, 232); g.quadraticCurveTo(290, 214, 320, 232); g.fill();
  g.fillStyle = '#1a2436'; g.fillRect(335, 196, 6, 36); g.fillStyle = '#ffe2a0'; g.fillRect(334, 190, 8, 7);
  const lamp = g.createRadialGradient(338, 193, 2, 338, 193, 60); lamp.addColorStop(0, 'rgba(255,226,160,0.8)');
  lamp.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = lamp; g.fillRect(270, 130, 140, 130);
  pix(g,
    ['....a.......', '....ab......', '....abb.....', '....abbb....', '....abbbb...', '....abbbbb..', '....abbbbbb.',
      '....a.......', 'cccccccccccc', '.cccccccccc.', '..cccccccc..'],
    150, 196, 6, { a: '#2a1c12', b: '#f1e4c6', c: '#3a2416' });
  g.fillStyle = '#f6e3b4'; g.font = 'bold 40px Georgia, serif'; g.textAlign = 'center'; g.fillText('THE LONG', 200, 56); g.fillText('WAY ROUND', 200, 98);
  g.font = 'italic 19px Georgia, serif'; g.fillStyle = '#f0c98a'; g.fillText('a voyage in eight harbours', 200, 130);
  return c;
}

// ---------- materials ----------
const spk = T.speckle(256, 0.05);
const plasticMaps = { normalMap: T.onto(spk.nor, new THREE.CanvasTexture(spk.nor)) };
plasticMaps.normalMap.wrapS = plasticMaps.normalMap.wrapT = THREE.RepeatWrapping; plasticMaps.normalMap.repeat.set(30, 30);
const mBody = new THREE.MeshPhysicalMaterial({ color: 0xc8c4bc, roughness: 0.48, clearcoat: 0.15, clearcoatRoughness: 0.4,
  ...plasticMaps, normalScale: new THREE.Vector2(0.15, 0.15) });
const mBezel = new THREE.MeshPhysicalMaterial({ color: 0x4b4d5b, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
const mDark = new THREE.MeshStandardMaterial({ color: 0x1f2024, roughness: 0.55 });
const mAB = new THREE.MeshPhysicalMaterial({ color: 0x8a1c4a, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
const mRubber = new THREE.MeshStandardMaterial({ color: 0x6a6c7a, roughness: 0.75 });
const mCart = new THREE.MeshPhysicalMaterial({ color: 0x9c9a96, roughness: 0.5, clearcoat: 0.1, ...plasticMaps, normalScale: new THREE.Vector2(0.15, 0.15) });

// ---------- the screen ----------
function screenMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { lcd: { value: tex }, power: { value: 0 }, bright: { value: 1.5 }, ambient: { value: 0.3 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D lcd; uniform float power, bright, ambient; varying vec2 vUv;
      vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){
        vec2 px = vUv * vec2(160.0, 144.0);
        vec2 f = fract(px);
        vec3 c = toLin(texture2D(lcd, vUv).rgb);
        // the gap between dots, and a faint shadow each dot casts down-right onto the back plane
        float gap = smoothstep(0.0, 0.07, f.x) * smoothstep(0.0, 0.07, f.y) * smoothstep(1.0, 0.94, f.x) * smoothstep(1.0, 0.94, f.y);
        vec3 offC = toLin(vec3(0.60, 0.66, 0.44));
        vec3 on = mix(offC * 0.85, c, 0.88 + 0.12 * gap);
        vec3 col = mix(offC, on, power);
        // the LCD is lit by the room (reflective) plus a little for the player's sake
        col *= bright * (ambient + 0.55) * mix(0.45, 1.0, power);
        float vig = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x) * smoothstep(0.0, 0.05, vUv.y) * smoothstep(1.0, 0.95, vUv.y);
        col *= 0.75 + 0.25 * vig;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

export function buildHandheld() {
  const gb = new THREE.Group();
  const add = (geo, mat, x, y, z, p = gb) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
  };
  add(slab(W - 0.004, H - 0.004, D - 0.004, [0.005, 0.005, 0.024, 0.006], 0.002), mBody, 0, 0, 0);
  // seam round the middle, ridges along the top
  add(slab(W - 0.0035, H - 0.0035, 0.0006, [0.005, 0.005, 0.024, 0.006], 0.0), mDark, 0, 0, -0.002).scale.set(1.002, 1.002, 1);
  for (const x of [-0.025, 0.025]) add(new THREE.BoxGeometry(0.03, 0.0006, 0.0006), mDark, x, H / 2 - 0.0095, D / 2 + 0.0005);
  // the bezel round the screen, with two thin stripes
  add(slab(0.077, 0.059, 0.0014, [0.004, 0.004, 0.015, 0.004], 0.0004), mBezel, 0, 0.033, D / 2 + 0.0004);
  add(new THREE.BoxGeometry(0.06, 0.0007, 0.0004), new THREE.MeshStandardMaterial({ color: 0x7a2448, roughness: 0.4 }), -0.003, 0.0585, D / 2 + 0.0019);
  add(new THREE.BoxGeometry(0.06, 0.0007, 0.0004), new THREE.MeshStandardMaterial({ color: 0x2a2e66, roughness: 0.4 }), -0.003, 0.0575, D / 2 + 0.0019);
  // the LCD
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 144;
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#9bbc0f'; ctx.fillRect(0, 0, 160, 144);
  const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false; tex.colorSpace = THREE.NoColorSpace;
  const sm = screenMaterial(tex);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.0475, 0.0428), sm); screen.position.set(0.003, 0.0325, D / 2 + 0.0019); gb.add(screen);
  // a glass over the bezel to catch the room in reflections
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.057), new THREE.MeshPhysicalMaterial({ color: 0xffffff,
    roughness: 0.04, transparent: true, opacity: 0.06, envMapIntensity: 1.6, depthWrite: false }));
  glass.position.set(0, 0.033, D / 2 + 0.0024); gb.add(glass);
  // power light
  const led = add(new THREE.SphereGeometry(0.0013, 10, 8), new THREE.MeshBasicMaterial({ color: 0x220000 }), -0.032, 0.039, D / 2 + 0.0019);
  // a small maker's line under the screen
  const lc = document.createElement('canvas'); lc.width = 256; lc.height = 40; const lg = lc.getContext('2d');
  lg.fillStyle = '#2a2e66'; lg.font = 'italic bold 26px Georgia, serif'; lg.fillText('Pocket', 4, 30);
  lg.font = 'bold 18px Arial'; lg.fillStyle = '#7a2448'; lg.fillText('MJ-89', 120, 28);
  const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.0056), new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 0.5 }));
  logo.position.set(-0.016, -0.0005, D / 2 + 0.0005); gb.add(logo);
  // d-pad in a shallow dish
  add(new THREE.CylinderGeometry(0.0145, 0.0145, 0.0006, 32), new THREE.MeshStandardMaterial({ color: 0xb8b4ac, roughness: 0.55 }),
    -0.026, -0.026, D / 2 + 0.0001).rotation.x = Math.PI / 2;
  const dpad = new THREE.Group(); dpad.position.set(-0.026, -0.026, D / 2 + 0.002); gb.add(dpad);
  add(roundedBox(0.026, 0.0085, 0.004, 0.0012), mDark, 0, 0, 0, dpad); add(roundedBox(0.0085, 0.026, 0.004, 0.0012), mDark, 0, 0, 0, dpad);
  add(new THREE.CylinderGeometry(0.003, 0.003, 0.0006, 16), new THREE.MeshStandardMaterial({ color: 0x18191c, roughness: 0.4 }), 0,
    0, 0.002, dpad).rotation.x = Math.PI / 2;
  // A and B on a tilted pill
  const ab = new THREE.Group(); ab.position.set(0.024, -0.022, D / 2); ab.rotation.z = 0.45; gb.add(ab);
  add(roundedBox(0.032, 0.012, 0.0008, 0.0006), new THREE.MeshStandardMaterial({ color: 0xb6b2aa, roughness: 0.55 }), 0, 0, 0.0002, ab);
  const bA = add(new THREE.CylinderGeometry(0.0052, 0.0052, 0.004, 32), mAB, 0.0085, 0, 0.002, ab); bA.rotation.x = Math.PI / 2;
  const bB = add(new THREE.CylinderGeometry(0.0052, 0.0052, 0.004, 32), mAB, -0.0085, 0, 0.002, ab); bB.rotation.x = Math.PI / 2;
  // select and start
  const bSel = add(roundedBox(0.011, 0.0032, 0.002, 0.0015), mRubber, -0.008, -0.05, D / 2 + 0.0008); bSel.rotation.z = 0.45;
  const bSta = add(roundedBox(0.011, 0.0032, 0.002, 0.0015), mRubber, 0.008, -0.05, D / 2 + 0.0008); bSta.rotation.z = 0.45;
  // speaker slots
  for (let i = 0; i < 6; i++) {
    const s = add(roundedBox(0.0026, 0.019, 0.0008, 0.0012), mDark, 0.022 + i * 0.0042, -0.058 + i * 0.0002, D / 2 - 0.0001); s.rotation.z = 0.45;
  }
  // power switch on the top edge
  const sw = add(roundedBox(0.008, 0.003, 0.006, 0.0008), mDark, -0.03, H / 2 - 0.0005, 0.004);
  // the cart slot sits at the back, top; a recess shows where the cartridge goes
  add(new THREE.BoxGeometry(0.06, 0.004, 0.009), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 }), 0, H / 2 - 0.0005, -D / 2 + 0.006);
  gb.userData = { screen, sm, cv, ctx, tex, led, dpad, bA, bB, bSel, bSta, sw, img: ctx.createImageData(160, 144) };
  return gb;
}
// pose the cartridge relative to the handheld when it is fully in
export const CART_IN = new THREE.Matrix4().compose(new THREE.Vector3(0, H / 2 - 0.022, -D / 2 + 0.0035),
  new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), new THREE.Vector3(1, 1, 1));
export const CART_OUT = new THREE.Matrix4().compose(new THREE.Vector3(0, H / 2 + 0.05, -D / 2 + 0.0035),
  new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), new THREE.Vector3(1, 1, 1));

export function buildCart(def) {
  const g = new THREE.Group();
  const CW = 0.057, CH = 0.065, CD = 0.0078;
  const body = new THREE.Mesh(slab(CW - 0.002, CH - 0.002, CD - 0.002, [0.002, 0.002, 0.007, 0.002], 0.001), mCart);
  body.castShadow = body.receiveShadow = true; g.add(body);
  for (let i = 0; i < 5; i++) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.0008, CD + 0.0006), mCart.clone());
    r.material.color.multiplyScalar(0.85); r.position.set(0, CH / 2 - 0.004 - i * 0.0016, 0); g.add(r);
  }
  const lt = new THREE.CanvasTexture(def.label()); lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 8;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.048, 0.039), new THREE.MeshPhysicalMaterial({ map: lt, roughness: 0.35, clearcoat: 0.5 }));
  label.position.set(0, -0.006, CD / 2 + 0.0002); g.add(label);
  // the back: a plain moulded arrow
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.006, 3), mCart); arrow.rotation.set(Math.PI / 2, 0, Math.PI);
  arrow.position.set(0, CH / 2 - 0.014, CD / 2 + 0.0003); arrow.scale.z = 0.1; g.add(arrow);
  g.userData.def = def;
  return g;
}

// the walnut case on the table: an upright slot for each cartridge, label side towards the armchair
export function buildCase() {
  const g = new THREE.Group();
  const wal = T.maps(T.walnut(256, 256, [0.24, 0.12, 0.06]), [1, 1]);
  const m = new THREE.MeshPhysicalMaterial({ ...wal, clearcoat: 0.7, clearcoatRoughness: 0.15 });
  const felt = new THREE.MeshStandardMaterial({ color: 0x2a0c12, roughness: 1 });
  const N = CARTS.length, L = 0.07 + (N - 1) * 0.0667, Dp = 0.05, Hh = 0.03;
  const base = new THREE.Mesh(roundedBox(L, Hh, Dp, 0.004), m); base.position.y = Hh / 2; base.castShadow = base.receiveShadow = true; g.add(base);
  const slots = [];
  for (let i = 0; i < N; i++) {
    const x = -L / 2 + 0.035 + i * 0.0667;
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.001, 0.012), felt); f.position.set(x, Hh + 0.0006, 0); g.add(f);
    slots.push(new THREE.Matrix4().compose(new THREE.Vector3(x, Hh + 0.0325 - 0.012, 0),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), new THREE.Vector3(1, 1, 1)));
  }
  const brass = new THREE.Mesh(new THREE.BoxGeometry(L - 0.01, 0.002, 0.002), new THREE.MeshStandardMaterial({ color: 0xd9a45b, metalness: 1, roughness: 0.3 }));
  brass.position.set(0, Hh - 0.004, -Dp / 2 - 0.0005); g.add(brass);
  g.userData.slots = slots;
  return g;
}

// ---------- the emulator ----------
const TICKS = 4194304, AUDIO_FRAMES = 4096, LATENCY = 0.12;
const SETK = { A: '_set_joyp_A', B: '_set_joyp_B', start: '_set_joyp_start', select: '_set_joyp_select', up: '_set_joyp_up',
  down: '_set_joyp_down', left: '_set_joyp_left', right: '_set_joyp_right' };
export class Emu {
  constructor(M, actx, out) { this.M = M; this.actx = actx; this.out = out; this.e = 0; this.cart = null; this.audioAt = 0; this.saveTimer = 0; }
  view(p, n) { return new Uint8Array(this.M.HEAPU8.buffer, p, n); }
  // The emulator's memory can't grow, so each cartridge gets one machine, made the first time it goes
  // in and kept. Switching on = putting that machine back to a snapshot of its first instant (a real
  // power cycle), then loading the cartridge's battery memory.
  insert(cart, rom) {
    this.eject();
    const M = this.M;
    this.units = this.units || {};
    let u = this.units[cart.id];
    if (!u) {
      const size = (rom.length + 0x7fff) & ~0x7fff, p = M._malloc(size);
      if (!p) throw new Error('no memory for the cartridge');
      M.HEAPU8.fill(0, p, p + size); M.HEAPU8.set(rom, p);
      const e = M._emulator_new_simple(p, size, this.actx.sampleRate, AUDIO_FRAMES, 0);
      if (!e) throw new Error('the emulator would not start');
      M._emulator_set_default_joypad_callback(e, M._joypad_new());
      for (let t = 0; t < 3; t++) M._emulator_set_bw_palette_simple(e, t, 0xff0fbc9b, 0xff0fac8b, 0xff306230, 0xff0f380f);
      const boot = M._state_file_data_new(e); M._emulator_write_state(e, boot);
      u = this.units[cart.id] = { e, boot };
    } else M._emulator_read_state(u.e, u.boot);
    this.e = u.e; this.cart = cart;
    this.load();
  }
  eject() {
    if (!this.e) return;
    clearTimeout(this.saveTimer); this.saveTimer = 0;
    this.save();
    this.e = 0; this.cart = null;
  }
  load() {
    const s = localStorage.getItem(this.cart.save); if (!s) return;
    const M = this.M, fd = M._ext_ram_file_data_new(this.e), b = this.view(M._get_file_data_ptr(fd), M._get_file_data_size(fd));
    const d = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    if (d.length === b.length) { b.set(d); M._emulator_read_ext_ram(this.e, fd); }
    M._file_data_delete(fd); M._free(fd);
  }
  save() {
    if (!this.e) return;
    const M = this.M, fd = M._ext_ram_file_data_new(this.e), b = this.view(M._get_file_data_ptr(fd), M._get_file_data_size(fd));
    M._emulator_write_ext_ram(this.e, fd);
    let s = ''; for (const x of b) s += String.fromCharCode(x);
    try { localStorage.setItem(this.cart.save, btoa(s)); } catch (err) { /* storage full or blocked */ }
    M._file_data_delete(fd); M._free(fd);
  }
  // put aside for a while: anything waiting to be saved is saved now (what's still to be heard is a fifth of a second)
  rest() {
    if (!this.e) return;
    clearTimeout(this.saveTimer); this.saveTimer = 0;
    this.save();
  }
  step(dt, keys, img) {
    if (!this.e) return false;
    const M = this.M, e = this.e;
    for (const k in SETK) M[SETK[k]](e, keys.has(k) ? 1 : 0);
    const until = M._emulator_get_ticks_f64(e) + Math.min(dt, 0.1) * TICKS;
    let drew = false;
    for (;;) {
      const ev = M._emulator_run_until_f64(e, until);
      if (ev & 1) { img.data.set(this.view(M._get_frame_buffer_ptr(e), M._get_frame_buffer_size(e))); drew = true; }
      if (ev & 2) this.pushAudio();
      if (ev & 4) break;
    }
    // battery memory changed: save soon. A throttle, not a debounce: a cartridge whose memory changes
    // every frame (Sandboxx keeps its whole world there) still gets saved every couple of seconds.
    if (M._emulator_was_ext_ram_updated(e) && !this.saveTimer) this.saveTimer = setTimeout(() => { this.saveTimer = 0; this.save(); }, 1500);
    return drew;
  }
  pushAudio() {
    const a = this.actx; if (a.state !== 'running') return;
    const src = this.view(this.M._get_audio_buffer_ptr(this.e), this.M._get_audio_buffer_capacity(this.e));
    const now = a.currentTime; if (this.audioAt < now) this.audioAt = now + LATENCY;
    const buf = a.createBuffer(2, AUDIO_FRAMES, a.sampleRate), l = buf.getChannelData(0), r = buf.getChannelData(1);
    for (let i = 0; i < AUDIO_FRAMES; i++) { l[i] = (src[2 * i] / 255 - 0.5) * 1.2; r[i] = (src[2 * i + 1] / 255 - 0.5) * 1.2; }
    const s = a.createBufferSource(); s.buffer = buf; s.connect(this.out); s.start(this.audioAt);
    this.audioAt += AUDIO_FRAMES / a.sampleRate;
  }
}
