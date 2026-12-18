// Again '26: everything you see. Reads snapshots from the simulation; never changes it.
import * as THREE from '../vendor/three.module.js';
import { Post } from './post.js?v=4';
import { R, H, CRUMT } from './sim.js?v=4';

export const KIND_COL = [0xffa23a, 0x3fd0ff, 0xff4fc8];            // plates, doors, levers: a b c
export const GHOST_COL = [0x5fe8ff, 0xa58bff, 0x63ffa8, 0xffd66b];  // ghosts by take
export const LIVE_COL = 0xff7a2e;

const lerp = (a, b, t) => a + (b - a) * t;
const lerpAng = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };

function blockTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  // fine grain
  const img = g.getImageData(0, 0, 128, 128);
  for (let i = 0; i < img.data.length; i += 4) { const n = 236 + Math.random() * 19; img.data[i] = img.data[i + 1] = img.data[i + 2] = n; }
  g.putImageData(img, 0, 0);
  // bevelled edge: a lit lip, then a dark seam
  const grd = (x0, y0, x1, y1, a, b) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, a); l.addColorStop(1, b); return l; };
  g.fillStyle = grd(0, 0, 0, 10, 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, 128, 10);
  g.fillStyle = grd(0, 128, 0, 118, 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0)'); g.fillRect(0, 118, 128, 10);
  g.fillStyle = grd(0, 0, 10, 0, 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, 10, 128);
  g.fillStyle = grd(128, 0, 118, 0, 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0)'); g.fillRect(118, 0, 10, 128);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.strokeRect(5, 5, 118, 118);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function crackTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(40,25,10,0.75)'; g.lineWidth = 2;
  let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let k = 0; k < 6; k++) {
    let x = 64, y = 64; g.beginPath(); g.moveTo(x, y);
    const a0 = k / 6 * Math.PI * 2;
    for (let i = 0; i < 6; i++) { const a = a0 + (rnd() - 0.5) * 1.2; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 6; g.strokeRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// holographic material for ghosts: a bright rim, travelling scan lines, see-through middle
function ghostMaterial(color) {
  return new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(color) }, time: { value: 0 }, fade: { value: 1 }, glitch: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `uniform float time, glitch; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0);
        // off script: bands of the body tear sideways
        float band = step(0.7, fract(sin(floor(w.y * 7.0 + floor(time * 18.0) * 3.1)) * 43758.5));
        w.x += glitch * band * 0.16 * sin(time * 71.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 col; uniform float time, fade, glitch; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ float rim = pow(1.0 - abs(dot(normalize(vN), vV)), 2.2);
        float scan = 0.65 + 0.35 * sin(vW.y * 38.0 - time * 7.0);
        float a = (0.16 + rim * 1.25) * scan * fade;
        float fl = glitch * step(0.5, fract(time * 13.0 + vW.y * 2.0));
        gl_FragColor = vec4(mix(col, vec3(1.0, 0.42, 0.32), fl * 0.7) * a * (1.7 + fl), 1.0); }`,
  });
}

function makeFigure(mats) {
  // mats: { body, dark, visor }  Height 1.5, feet at y = 0.
  const g = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.55; g.add(hips);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.3, 6, 14), mats.body);
  torso.position.y = 0.33; hips.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 14), mats.body);
  head.position.y = 0.78; hips.add(head);
  const visor = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.2, 4, 10), mats.visor);
  visor.rotation.z = Math.PI / 2; visor.position.set(0, 0.8, 0.16); visor.scale.set(1, 1, 0.6); hips.add(visor);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.14), mats.dark);
  pack.position.set(0, 0.38, -0.25); hips.add(pack);
  const legGeo = new THREE.CapsuleGeometry(0.085, 0.32, 4, 8); legGeo.translate(0, -0.25, 0);
  const armGeo = new THREE.CapsuleGeometry(0.065, 0.28, 4, 8); armGeo.translate(0, -0.2, 0);
  const legL = new THREE.Mesh(legGeo, mats.dark); legL.position.set(-0.11, 0.02, 0); hips.add(legL);
  const legR = new THREE.Mesh(legGeo, mats.dark); legR.position.set(0.11, 0.02, 0); hips.add(legR);
  const armL = new THREE.Mesh(armGeo, mats.body); armL.position.set(-0.3, 0.52, 0); hips.add(armL);
  const armR = new THREE.Mesh(armGeo, mats.body); armR.position.set(0.3, 0.52, 0); hips.add(armR);
  g.userData = { hips, legL, legR, armL, armR, torso, head, squash: 0 };
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  return g;
}

class Particles {
  constructor(scene, n = 900) {
    this.n = n;
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.mat = new THREE.PointsMaterial({ size: 0.13, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, map: dotTex() });
    this.pts = new THREE.Points(this.geo, this.mat); this.pts.frustumCulled = false;
    scene.add(this.pts);
    this.i = 0;
    this.c = new THREE.Color();
  }
  spawn(x, y, z, color, count, speed = 0.06, up = 0.02, life = 0.9, spread = 0.3, gravity = 1) {
    this.c.set(color);
    for (let k = 0; k < count; k++) {
      const i = this.i = (this.i + 1) % this.n;
      this.pos[i * 3] = x + (Math.random() - 0.5) * spread; this.pos[i * 3 + 1] = y + Math.random() * spread; this.pos[i * 3 + 2] = z + (Math.random() - 0.5) * spread;
      const a = Math.random() * Math.PI * 2, s = speed * (0.3 + Math.random());
      this.vel[i * 3] = Math.cos(a) * s; this.vel[i * 3 + 1] = up + Math.random() * speed; this.vel[i * 3 + 2] = Math.sin(a) * s;
      this.life[i] = this.max[i] = life * (0.6 + Math.random() * 0.6);
      this.grav = gravity;
      this.col[i * 3] = this.c.r * 2.2; this.col[i * 3 + 1] = this.c.g * 2.2; this.col[i * 3 + 2] = this.c.b * 2.2;
    }
  }
  update(dt) {
    const f = dt * 60;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.col[i * 3] = this.col[i * 3 + 1] = this.col[i * 3 + 2] = 0; continue; }
      this.life[i] -= dt;
      this.pos[i * 3] += this.vel[i * 3] * f; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * f; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * f;
      this.vel[i * 3 + 1] -= 0.0025 * f * (this.grav ?? 1);
      this.vel[i * 3] *= 0.97; this.vel[i * 3 + 2] *= 0.97;
      const k = Math.max(0, this.life[i] / this.max[i]);
      this.col[i * 3] *= 0.985; this.col[i * 3 + 1] *= 0.985; this.col[i * 3 + 2] *= 0.985;
      if (k < 0.25) { this.col[i * 3] *= 0.9; this.col[i * 3 + 1] *= 0.9; this.col[i * 3 + 2] *= 0.9; }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true;
  }
  clear() { this.life.fill(0); }
}

let _dot;
function dotTex() {
  if (_dot) return _dot;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return (_dot = new THREE.CanvasTexture(c));
}

export class View {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    this.post = new Post(r);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0d16);
    this.scene.fog = new THREE.Fog(0x0a0d16, 30, 70);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    this.cam = { yaw: 0, pitch: 1.0, dist: 20, tx: 0, ty: 0, tz: 0, yawT: 0, pitchT: 1.0, distT: 20, baseDist: 20 };
    this.time = 0;
    this.blockTex = blockTexture(); this.crackTex = crackTexture();

    const hemi = new THREE.HemisphereLight(0xb9c8ff, 0x2a2018, 0.9); this.scene.add(hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xfff0dc, 2.6);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 4;
    this.scene.add(sun); this.scene.add(sun.target);
    const rim = new THREE.DirectionalLight(0x7aa0ff, 0.7); rim.position.set(-10, 8, -14); this.scene.add(rim);

    this.root = new THREE.Group(); this.scene.add(this.root);
    this.particles = new Particles(this.scene);
    // the abyss under pits: a faint grid far below
    const grid = new THREE.GridHelper(200, 100, 0x1c2a4a, 0x131b30);
    grid.position.y = -7; grid.material.transparent = true; grid.material.opacity = 0.5; this.scene.add(grid);

    this.mats = {
      live: { body: new THREE.MeshStandardMaterial({ color: 0xf3efe8, roughness: 0.45, metalness: 0.05 }),
        dark: new THREE.MeshStandardMaterial({ color: 0x2b2f3a, roughness: 0.6 }),
        visor: new THREE.MeshStandardMaterial({ color: 0x220a00, emissive: LIVE_COL, emissiveIntensity: 3.2, roughness: 0.2 }) },
    };
    this.ghostMats = GHOST_COL.map((c) => ghostMaterial(c));
    this.figures = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  hatchTex() {
    if (this._hatch) return this._hatch;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#3a3f4c'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#8f97aa'; g.lineWidth = 7;
    for (let i = -128; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke(); }
    g.strokeStyle = '#1b1e26'; g.lineWidth = 8; g.strokeRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return (this._hatch = t);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    this.vw = w; this.vh = h;
    this.renderer.setSize(w, h, false);
    this.post.setSize(w, h, this.renderer.getPixelRatio());
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.fitCamera(true);
  }

  // ---------------------------------------------------------------- build a level
  build(world) {
    this.world = world;
    // clear old
    for (const o of [...this.root.children]) { this.root.remove(o); o.traverse?.((m) => { if (m.geometry) m.geometry.dispose(); }); }
    this.figures = []; this.particles.clear();
    const W = world.W, D = world.D;
    this.cx = W / 2; this.cz = D / 2;

    // terrain: a unit block for every voxel you could see
    const mat = new THREE.MeshStandardMaterial({ map: this.blockTex, roughness: 0.82, metalness: 0.0 });
    const geo = new THREE.BoxGeometry(1, 1, 1);
    // Tall walls are drawn cut away (an architect's section): they stop at cutY and wear a hatched cap,
    // which means "this goes on up; nobody gets over it". Everything you can climb is drawn at its real height.
    let maxLow = 1; const hc = {};
    for (let i = 0; i < W * D; i++) { const h = world.base[i]; if (h < 9) { maxLow = Math.max(maxLow, h); if (h > 0) hc[h] = (hc[h] || 0) + 1; } }
    const floor = +Object.keys(hc).sort((a, b) => hc[b] - hc[a])[0] || 1;
    const cutY = this.cutY = Math.min(9, Math.max(floor + 3, maxLow + 1));
    const list = [], caps = [];
    const colAt = (x, z) => (x < 0 || z < 0 || x >= W || z >= D) ? 99 : Math.min(cutY, world.base[z * W + x]);
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const h0 = world.base[z * W + x];
      const wall = h0 >= 9;
      const h = wall ? cutY : h0;
      for (let y = 0; y < h; y++) {
        const v = world.vox[world.vi(x, y, z)];
        if (v !== 1) continue;
        const top = y === h - 1;
        const exposed = top || colAt(x - 1, z) <= y || colAt(x + 1, z) <= y || colAt(x, z - 1) <= y || colAt(x, z + 1) <= y
          || world.crumbs.some((c) => Math.abs(c.x - x) + Math.abs(c.z - z) <= 1);
        if (!exposed) continue;
        (wall && top ? caps : list).push([x, y, z, h0]);
      }
    }
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    const fill = (inst, arr, cap) => {
      arr.forEach(([x, y, z, h], i) => {
        m4.makeTranslation(x + 0.5, y + 0.5, z + 0.5);
        inst.setMatrixAt(i, m4);
        const wall = h >= 9;
        if (wall) col.setHSL(0.62, 0.12, cap ? 0.42 : 0.17 + (y / cutY) * 0.1);
        else {
          const chk = (x + z) % 2 ? 0.0 : 0.035;
          const lift = Math.min(1, (h - 1) / 5);
          col.setHSL(0.09 - lift * 0.03, 0.16 + lift * 0.08, 0.62 + chk - (h - 1 - y) * 0.06 - lift * 0.06);
        }
        inst.setColorAt(i, col);
      });
      inst.castShadow = true; inst.receiveShadow = true;
      this.root.add(inst);
    };
    fill(new THREE.InstancedMesh(geo, mat, list.length), list);
    if (caps.length) {
      const hatch = new THREE.MeshStandardMaterial({ map: this.hatchTex(), roughness: 0.9 });
      fill(new THREE.InstancedMesh(geo, [mat, mat, hatch, mat, mat, mat], caps.length), caps, true);
    }

    // front lip: a thin glass edge where the map stops (the edge is a wall you can't see)
    const lipMat = new THREE.MeshBasicMaterial({ color: 0x8fb8ff, transparent: true, opacity: 0.1, depthWrite: false });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.5, toneMapped: false });
    for (let x = 0; x < W; x++) {
      const h = world.base[(D - 1) * W + x];
      if (h >= 9) continue;
      const lip = new THREE.Mesh(new THREE.BoxGeometry(1, 0.7, 0.04), lipMat); lip.position.set(x + 0.5, h + 0.35, D); this.root.add(lip);
      const ln = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.05), lineMat); ln.position.set(x + 0.5, h + 0.7, D); this.root.add(ln);
    }

    // spikes
    const spikes = [];
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (world.spikes[z * W + x]) spikes.push([x, z, world.base[z * W + x]]);
    if (spikes.length) {
      const cone = new THREE.ConeGeometry(0.13, 0.42, 6); cone.translate(0, 0.21, 0);
      const sm = new THREE.MeshStandardMaterial({ color: 0x9aa3b5, metalness: 0.85, roughness: 0.3, emissive: 0x3a0505, emissiveIntensity: 0.6 });
      const si = new THREE.InstancedMesh(cone, sm, spikes.length * 4);
      let n = 0;
      for (const [x, z, h] of spikes) for (let a = 0; a < 4; a++) {
        m4.makeTranslation(x + 0.27 + (a % 2) * 0.46, h, z + 0.27 + (a >> 1) * 0.46); si.setMatrixAt(n++, m4);
      }
      si.castShadow = true; this.root.add(si);
      // a red under-glow so the danger reads from any angle
      const glow = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false });
      for (const [x, z, h] of spikes) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glow); p.rotation.x = -Math.PI / 2; p.position.set(x + 0.5, h + 0.01, z + 0.5); this.root.add(p); }
    }

    // crumbling slabs
    this.crumbMeshes = world.crumbs.map((c) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.98, 0.98), new THREE.MeshStandardMaterial({ map: this.crackTex, color: 0xc9a27a, roughness: 0.9 }));
      m.position.set(c.x + 0.5, c.y + 0.5, c.z + 0.5); m.castShadow = m.receiveShadow = true; this.root.add(m);
      m.userData = { home: m.position.clone(), fallV: 0, gone: false };
      return m;
    });

    // plates
    this.plateMeshes = world.plates.map((p) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.86), new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.5, metalness: 0.4 }));
      base.position.y = 0.03; base.receiveShadow = true; g.add(base);
      const topM = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: KIND_COL[p.kind], emissiveIntensity: 0.6, roughness: 0.3 });
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.66), topM); top.position.y = 0.08; top.receiveShadow = true; g.add(top);
      g.position.set(p.x + 0.5, p.y, p.z + 0.5);
      g.userData = { top, topM, press: 0 };
      this.root.add(g); return g;
    });

    // doors (and the lock): glass slabs from floor to the wall top; open ones sink away
    const doorMat = (color) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.1, depthWrite: false });
    this.doorMeshes = [[], [], []];
    for (let k = 0; k < 3; k++) for (const d of world.doors[k]) {
      const hgt = Math.min(d.top, cutY) - d.y;
      const g = new THREE.Group(); g.position.set(d.x + 0.5, d.y, d.z + 0.5);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.92, hgt, 0.92), doorMat(KIND_COL[k])); pane.position.y = hgt / 2; g.add(pane);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 1.0), new THREE.MeshStandardMaterial({ color: 0x1d2029, emissive: KIND_COL[k], emissiveIntensity: 1.4 }));
      frame.position.y = 0.06; g.add(frame);
      pane.castShadow = true;
      if (d.top > cutY) { const cap = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), new THREE.MeshBasicMaterial({ map: this.hatchTex(), color: KIND_COL[k], transparent: true, opacity: 0.8 })); cap.rotation.x = -Math.PI / 2; cap.position.y = hgt / 2 + 0.002; pane.add(cap); pane.userData.cap = cap; }
      g.userData = { pane, hgt, open: 0 };
      this.root.add(g); this.doorMeshes[k].push(g);
    }
    this.lockMeshes = world.lockCells.map((c) => {
      const hgt = Math.min(c.top, cutY) - c.y;
      const g = new THREE.Group(); g.position.set(c.x + 0.5, c.y, c.z + 0.5);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.94, hgt, 0.94), new THREE.MeshStandardMaterial({ color: 0x6b5520, metalness: 0.8, roughness: 0.35, emissive: 0x3a2a00, emissiveIntensity: 0.5 }));
      pane.position.y = hgt / 2; pane.castShadow = pane.receiveShadow = true; g.add(pane);
      const hole = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 20), new THREE.MeshBasicMaterial({ color: 0xffd36b, toneMapped: false }));
      hole.position.set(0, 1.0, 0.48); g.add(hole);
      const hole2 = hole.clone(); hole2.position.z = -0.48; g.add(hole2);
      const hole3 = hole.clone(); hole3.rotation.y = Math.PI / 2; hole3.position.set(0.48, 1.0, 0); g.add(hole3);
      const hole4 = hole3.clone(); hole4.position.x = -0.48; g.add(hole4);
      g.userData = { pane, hgt, open: 0 };
      this.root.add(g); return g;
    });

    // levers
    this.leverMeshes = world.levers.map((l) => {
      const g = new THREE.Group(); g.position.set(l.x + 0.5, l.y, l.z + 0.5);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x2a2d36, metalness: 0.5, roughness: 0.4 }));
      base.position.y = 0.07; base.castShadow = true; g.add(base);
      const arm = new THREE.Group(); arm.position.y = 0.14; g.add(arm);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), new THREE.MeshStandardMaterial({ color: 0xc9ced8, metalness: 0.8, roughness: 0.25 }));
      stick.position.y = 0.4; stick.castShadow = true; arm.add(stick);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: KIND_COL[l.kind], emissiveIntensity: 2.2 }));
      knob.position.y = 0.82; arm.add(knob);
      g.userData = { arm, tilt: 0.5 };
      this.root.add(g); return g;
    });

    // the key
    this.keyMesh = null;
    if (world.keyHome) {
      const g = new THREE.Group();
      const gold = new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 0.9, roughness: 0.2, emissive: 0x7a4c00, emissiveIntensity: 0.9 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 10, 24), gold); ring.position.y = 0.16; g.add(ring);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), gold); shaft.position.y = -0.1; g.add(shaft);
      const bit = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.06), gold); bit.position.set(0.06, -0.2, 0); g.add(bit);
      g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex(), color: 0xffc94a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      halo.scale.setScalar(1.1); g.add(halo);
      const kl = new THREE.PointLight(0xffc94a, 2.5, 3, 2); g.add(kl);
      this.root.add(g); this.keyMesh = g;
    }

    // moving platforms and their tracks
    this.moverMeshes = world.movers.map((m) => {
      const g = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(m.w, 0.35, m.d), new THREE.MeshStandardMaterial({ color: 0x9aa6c0, metalness: 0.6, roughness: 0.35 }));
      slab.position.y = -0.175; slab.castShadow = slab.receiveShadow = true; g.add(slab);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(m.w + 0.04, 0.06, m.d + 0.04), new THREE.MeshBasicMaterial({ color: 0x6fe0ff, toneMapped: false }));
      strip.position.y = -0.3; g.add(strip);
      this.root.add(g);
      // track: dots along the way
      const n = Math.max(2, Math.round(Math.hypot(m.b[0] - m.a[0], m.b[2] - m.a[2], m.b[1] - m.a[1]) * 2));
      const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0x3b6fa0, toneMapped: false }), n + 1);
      for (let i = 0; i <= n; i++) { const f = i / n; m4.makeTranslation(lerp(m.a[0], m.b[0], f), lerp(m.a[1], m.b[1], f) - 0.5, lerp(m.a[2], m.b[2], f)); dots.setMatrixAt(i, m4); }
      this.root.add(dots);
      return g;
    });

    // exit: a ring of light and a beam
    const e = world.exit;
    const ex = new THREE.Group(); ex.position.set(e.x + 0.5, e.y, e.z + 0.5);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 40), new THREE.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.04; ex.add(ring);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02; ex.add(disc);
    const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      uniforms: { time: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float time; varying vec2 vUv; void main(){ float a = (1.0 - vUv.y) * (0.55 + 0.45 * sin(vUv.y * 20.0 - time * 4.0)); gl_FragColor = vec4(vec3(1.0, 0.85, 0.55) * a * 0.9, 1.0); }` });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 4, 32, 1, true), beamMat); beam.position.y = 2; ex.add(beam);
    const pl = new THREE.PointLight(0xffc77a, 6, 6, 1.6); pl.position.y = 1; ex.add(pl);
    this.root.add(ex); this.exitMesh = ex; this.beamMat = beamMat; this.exitRing = ring;

    // start pad
    const s = world.start;
    const pad = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 32), new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.6, toneMapped: false }));
    pad.rotation.x = -Math.PI / 2; pad.position.set(s.x, s.y + 0.012, s.z); this.root.add(pad);

    // shadow camera frames the level
    const sun = this.sun;
    sun.position.set(this.cx - 8, 22, this.cz + 10); sun.target.position.set(this.cx, 0, this.cz);
    const sc = sun.shadow.camera; const span = Math.max(W, D) * 0.85;
    sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.near = 1; sc.far = 60; sc.updateProjectionMatrix();

    // future paths (dots), filled by setTrails
    this.trailMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }), 4 * 200);
    this.trailMesh.count = 0; this.trailMesh.frustumCulled = false; this.root.add(this.trailMesh);
    this.trail = [];

    this.fitCamera(true);
  }

  // Fit the room into the part of the screen the HUD leaves free (title band on top, tape at the bottom):
  // the camera's centre is shifted into that band with a view offset, then the distance is found by projecting the room's corners.
  setMargins(top, bottom) { this.margins = { top, bottom }; this.fitCamera(true); }
  fitCamera(snap) {
    if (!this.world) return;
    const W = this.world.W, D = this.world.D, c = this.cam, cam = this.camera;
    const w = this.vw || 1280, h = this.vh || 720, m = this.margins || { top: 100, bottom: 150 };
    const top = Math.min(m.top, h * 0.2), bot = Math.min(m.bottom, h * 0.32), side = Math.max(16, w * 0.02);
    const s = (bot - top) / 2;
    if (Math.abs(s) > 0.5) cam.setViewOffset(w, h + 2 * Math.abs(s), 0, s > 0 ? 2 * s : 0, w, h); else cam.clearViewOffset();
    const yTop = Math.min(this.cutY || 4, 9);
    const corners = [];
    for (const x of [0, W]) for (const z of [0, D + 0.4]) for (const y of [0, yTop]) corners.push(new THREE.Vector3(x, y, z));
    const v = new THREE.Vector3();
    const bounds = (dist, tx, tz) => {
      const pitch = 1.0, cp = Math.cos(pitch), sp = Math.sin(pitch);
      cam.position.set(tx, 1.5 + sp * dist, tz + cp * dist); cam.lookAt(tx, 1.5, tz); cam.updateMatrixWorld();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of corners) { v.copy(p).project(cam); const px = (v.x + 1) / 2 * w, py = (1 - v.y) / 2 * h; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
      return { x0, x1, y0, y1 };
    };
    const fits = (b) => b.x0 >= side && b.x1 <= w - side && b.y0 >= top && b.y1 <= h - bot;
    let tx = W / 2, tz = D / 2 + 0.3, dist = 20;
    for (let it = 0; it < 4; it++) {
      let lo = 4, hi = 300;
      for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (fits(bounds(mid, tx, tz))) hi = mid; else lo = mid; }
      dist = Math.max(hi * 1.03, 12);
      // centre the room in the free band
      const b = bounds(dist, tx, tz), b2 = bounds(dist, tx + 1, tz + 1);
      const ex = (side + w - side) / 2 - (b.x0 + b.x1) / 2, ey = (top + h - bot) / 2 - (b.y0 + b.y1) / 2;
      const gx = ((b2.x0 + b2.x1) - (b.x0 + b.x1)) / 2, gy = ((b2.y0 + b2.y1) - (b.y0 + b.y1)) / 2;
      if (Math.abs(gx) > 1e-3) tx += ex / gx; if (Math.abs(gy) > 1e-3) tz += ey / gy;
    }
    c.tx = tx; c.ty = 1.5; c.tz = tz;
    c.baseDist = dist;
    if (snap) { c.distT = c.baseDist; c.dist = c.baseDist; c.yaw = c.yawT; c.pitch = c.pitchT; }
  }
  resetCamera() { const c = this.cam; c.yawT = 0; c.pitchT = 1.0; c.distT = c.baseDist; }
  orbit(dyaw, dpitch) {
    const c = this.cam;
    c.yawT = Math.max(-0.9, Math.min(0.9, c.yawT + dyaw));
    c.pitchT = Math.max(0.42, Math.min(1.35, c.pitchT + dpitch));
  }
  zoom(f) { const c = this.cam; c.distT = Math.max(c.baseDist * 0.45, Math.min(c.baseDist * 1.5, c.distT * f)); }
  // the direction "forward" for movement keys: away from the camera, flattened
  camYaw() { return this.cam.yaw; }

  setBodies(n) {
    for (const f of this.figures) this.root.remove(f);
    this.figures = [];
    for (let i = 0; i < n; i++) {
      const live = i === n - 1;
      let fig;
      if (live) fig = makeFigure(this.mats.live);
      else {
        const gm = this.ghostMats[i % 4];
        fig = makeFigure({ body: gm, dark: gm, visor: gm });
        fig.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      }
      fig.userData.live = live;
      // a soft ring under each body so you can judge where it stands
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 24), new THREE.MeshBasicMaterial({ color: live ? LIVE_COL : GHOST_COL[i % 4], transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.015;
      fig.add(ring); fig.userData.ring = ring;
      this.root.add(fig); this.figures.push(fig);
    }
  }

  // future paths: list per ghost of [x,y,z] every few frames
  setTrails(paths) {
    this.trail = paths;
  }

  // ---------------------------------------------------------------- per-frame drawing
  draw(sA, sB, a, dt, o = {}) {
    this.time += dt;
    const t = this.time;
    for (const gm of this.ghostMats) gm.uniforms.time.value = t;
    const s = sB;
    // bodies
    for (let i = 0; i < this.figures.length; i++) {
      const f = this.figures[i], A = sA.b[i], B = sB.b[i];
      if (!A || !B) { f.visible = false; continue; }
      f.visible = !!B[4] || (o.reverse && !!A[4]);
      f.position.set(lerp(A[0], B[0], a), lerp(A[1], B[1], a), lerp(A[2], B[2], a));
      f.rotation.y = lerpAng(A[3], B[3], a);
      const u = f.userData;
      const walk = lerp(A[5], B[5], a);
      const gnd = B[6];
      const ph = walk * 4.2;
      const sw = gnd ? Math.sin(ph) * Math.min(1, Math.abs(B[5] - A[5]) * 14 + 0.0) : 0;
      if (gnd) { u.legL.rotation.x = sw * 0.75; u.legR.rotation.x = -sw * 0.75; u.armL.rotation.x = -sw * 0.6; u.armR.rotation.x = sw * 0.6; u.hips.position.y = 0.55 + Math.abs(Math.cos(ph)) * 0.03 * Math.min(1, Math.abs(B[5] - A[5]) * 14); }
      else { const up = B[8] > 0 ? 1 : 0.4; u.legL.rotation.x = -0.5 * up; u.legR.rotation.x = 0.35 * up; u.armL.rotation.x = -2.4 * up; u.armR.rotation.x = -2.4 * up; u.armL.rotation.z = -0.3; u.armR.rotation.z = 0.3; }
      if (gnd) { u.armL.rotation.z = 0.06; u.armR.rotation.z = -0.06; }
      u.squash = Math.max(0, u.squash - dt * 5);
      f.scale.set(1 + u.squash * 0.18, 1 - u.squash * 0.22, 1 + u.squash * 0.18);
      u.ring.visible = !!gnd;
      if (!u.live) {
        const gm = this.ghostMats[i % 4];
        gm.uniforms.fade.value = o.ghostFade ?? 1;
        gm.uniforms.glitch.value = (o.glitch && o.glitch[i]) || 0;
      }
    }
    // plates
    this.plateMeshes.forEach((g, p) => {
      const held = s.p[p];
      g.userData.press = lerp(g.userData.press, held ? 1 : 0, Math.min(1, dt * 18));
      g.userData.top.position.y = 0.08 - g.userData.press * 0.05;
      g.userData.topM.emissiveIntensity = 0.6 + g.userData.press * 3.0;
    });
    // doors
    for (let k = 0; k < 3; k++) for (const g of this.doorMeshes[k]) {
      const u = g.userData;
      u.open = lerp(u.open, s.d[k] ? 1 : 0, Math.min(1, dt * 14));
      const sh = Math.max(0.02, 1 - u.open);
      u.pane.scale.y = sh; u.pane.position.y = u.hgt * sh / 2;
      u.pane.material.opacity = 0.55 * (0.4 + 0.6 * sh);
      u.pane.material.emissiveIntensity = 0.55 + 0.25 * Math.sin(t * 3 + g.position.x);
      u.pane.visible = sh > 0.03;
    }
    for (const g of this.lockMeshes) {
      const u = g.userData;
      u.open = lerp(u.open, s.lk ? 1 : 0, Math.min(1, dt * 6));
      const sh = Math.max(0.01, 1 - u.open);
      g.scale.set(1, sh, 1); g.visible = sh > 0.02;
    }
    // levers
    this.leverMeshes.forEach((g, l) => {
      const k = this.world.levers[l].kind;
      const want = s.l[k] ? -0.55 : 0.55;
      g.userData.tilt = lerp(g.userData.tilt, want, Math.min(1, dt * 16));
      g.userData.arm.rotation.z = g.userData.tilt;
    });
    // crumbling slabs
    this.crumbMeshes.forEach((m, c) => {
      const ct = s.c[c];
      const u = m.userData;
      if (ct < 0) { m.visible = true; m.position.copy(u.home); m.rotation.set(0, 0, 0); u.fallV = 0; return; }
      if (ct < CRUMT) {
        const k = ct / CRUMT;
        m.visible = true; m.position.copy(u.home);
        m.position.x += Math.sin(t * 70) * 0.03 * k; m.position.z += Math.cos(t * 63) * 0.03 * k; u.fallV = 0;
        m.material.color.setHex(0xc9a27a).lerp(new THREE.Color(0xff6a3a), k * 0.5);
        return;
      }
      // fallen: drop away (in reverse, it rises back)
      const age = Math.min(60, ct - CRUMT) / 60;
      m.position.set(u.home.x, u.home.y - age * age * 7, u.home.z);
      m.rotation.set(age * 1.2, 0, age * 0.7);
      m.visible = age < 0.98;
    });
    // key
    if (this.keyMesh) {
      const k = s.k;
      const km = this.keyMesh;
      if (k === 'lying') { const h = this.world.keyHome; km.visible = true; km.position.set(h.x, h.y + 0.55 + Math.sin(t * 2.5) * 0.08, h.z); km.rotation.y = t * 1.6; }
      else if (k === 'carried') {
        const who = s.b.findIndex((b) => b[7]);
        if (who >= 0 && this.figures[who]) { km.visible = true; const f = this.figures[who]; km.position.set(f.position.x, f.position.y + H + 0.35, f.position.z); km.rotation.y = t * 3; }
      } else km.visible = false;
    }
    // movers
    this.moverMeshes.forEach((g, k) => {
      const A = sA.m[k], B = sB.m[k];
      g.position.set(lerp(A[0], B[0], a), lerp(A[1], B[1], a), lerp(A[2], B[2], a));
    });
    // exit
    this.beamMat.uniforms.time.value = t;
    this.exitRing.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
    if (Math.random() < dt * 14) { const e = this.world.exit; this.particles.spawn(e.x + 0.5, e.y + 0.1, e.z + 0.5, 0xffd38a, 1, 0.004, 0.025, 1.6, 0.6, 0); }
    // future paths
    this.drawTrails(s.t, o.trails !== false);
    this.particles.update(dt);
    this.updateCamera(dt);
    this.post.render(this.scene, this.camera, { rew: o.rew || 0, time: t, flash: o.flash || 0, flashCol: o.flashCol, dim: o.dim || 0 });
  }

  drawTrails(now, on) {
    const tm = this.trailMesh;
    if (!on || !this.trail.length) { tm.count = 0; return; }
    const m4 = new THREE.Matrix4(), c = new THREE.Color();
    let n = 0;
    this.trail.forEach((path, i) => {
      for (const p of path) {
        if (n >= 800) break;
        const ahead = p[3] > now;
        if (!ahead) continue;
        const near = Math.max(0, 1 - (p[3] - now) / 240);
        m4.makeTranslation(p[0], p[1] + 0.06, p[2]);
        tm.setMatrixAt(n, m4);
        c.set(GHOST_COL[i % 4]).multiplyScalar(0.35 + near * 1.6);
        tm.setColorAt(n, c);
        n++;
      }
    });
    tm.count = n;
    tm.instanceMatrix.needsUpdate = true; if (tm.instanceColor) tm.instanceColor.needsUpdate = true;
  }

  updateCamera(dt) {
    const c = this.cam, k = Math.min(1, dt * 6);
    c.yaw = lerp(c.yaw, c.yawT, k); c.pitch = lerp(c.pitch, c.pitchT, k); c.dist = lerp(c.dist, c.distT, k);
    const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    this.camera.position.set(c.tx + Math.sin(c.yaw) * cp * c.dist, c.ty + sp * c.dist, c.tz + Math.cos(c.yaw) * cp * c.dist);
    this.camera.lookAt(c.tx, c.ty, c.tz);
  }

  // effects from simulation events
  fx(e, snap) {
    const b = (i) => snap.b[i];
    if (e.e === 'land' && this.figures[e.i] && e.v > 0.12) { this.figures[e.i].userData.squash = Math.min(1, e.v * 2.4); const p = b(e.i); this.particles.spawn(p[0], p[1] + 0.05, p[2], 0xcfc6b6, 6, 0.03, 0.01, 0.4, 0.4); }
    if (e.e === 'jump' && this.figures[e.i]) { const p = b(e.i); this.particles.spawn(p[0], p[1] + 0.05, p[2], 0xcfc6b6, 4, 0.025, 0.005, 0.35, 0.3); }
    if (e.e === 'poof' || e.e === 'die') { const p = b(e.i); const col = e.e === 'die' ? LIVE_COL : GHOST_COL[e.i % 4]; this.particles.spawn(p[0], p[1] + 0.7, p[2], col, 60, 0.07, 0.04, 1.1, 0.8); }
    if (e.e === 'plate' && e.on) { const p = this.world.plates[e.p]; this.particles.spawn(p.x + 0.5, p.y + 0.15, p.z + 0.5, KIND_COL[p.kind], 14, 0.035, 0.03, 0.6, 0.6); }
    if (e.e === 'door') for (const d of this.world.doors[e.k]) this.particles.spawn(d.x + 0.5, d.y + 0.3, d.z + 0.5, KIND_COL[e.k], 12, 0.03, 0.04, 0.8, 0.9);
    if (e.e === 'lever') { const l = this.world.levers[e.l]; this.particles.spawn(l.x + 0.5, l.y + 0.9, l.z + 0.5, KIND_COL[l.kind], 16, 0.04, 0.03, 0.6, 0.3); }
    if (e.e === 'key' || e.e === 'lock') { const p = b(e.i); this.particles.spawn(p[0], p[1] + 1.6, p[2], 0xffd36b, 30, 0.05, 0.03, 0.9, 0.5); }
    if (e.e === 'crumble') { const c = this.world.crumbs[e.c]; this.particles.spawn(c.x + 0.5, c.y + 0.6, c.z + 0.5, 0xc9a27a, 30, 0.04, 0.0, 1.0, 1.0); }
    if (e.e === 'win') { const p = b(snap.b.length - 1); this.particles.spawn(p[0], p[1] + 0.8, p[2], 0xffe0a0, 120, 0.09, 0.06, 1.6, 0.6); }
  }
}
