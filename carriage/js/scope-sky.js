// Carriage: what the telescope sees. It draws the real sky for one direction and one width of view: the
// survey photographs (sky-tiles.js), 115,000 real stars, the famous pictures laid where they belong, and the
// Sun, Moon and planets as they are tonight (heavens.js, scope-worlds.js); then the eyepiece or the camera.
import * as THREE from '../vendor/three.module.js';
import { SkyTiles } from './sky-tiles.js';
import { Worlds } from './scope-worlds.js';
import { dirOf, dot, apart } from './heavens.js';
import { loadStars, inTurns } from './stars-load.js';
import { tryAgain } from './try-again.js';
import { clamp } from './util.js';

const D = Math.PI / 180, HERE = './scope/', ss = THREE.MathUtils.smoothstep;
const add = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };
const FLAT = `attribute vec4 at; varying vec2 vUv; void main(){ vUv = uv; gl_Position = at; }`;
// two pictures of one place: the ones in heat-light show only when you ask for infrared, and hide these
const IR = { weic2216b: 'heic1501a', heic1307a: 'eso0202a' };

export class ScopeSky {
  constructor(renderer) {
    this.r = renderer; this.tiles = new SkyTiles(); this.worlds = new Worlds(renderer); this.scene = new THREE.Scene();
    this.cam = new THREE.Camera(); this.pics = []; this.stars = null; this.names = new Map(); this.objects = [];
    this.ready = false; this.ir = false; this.glare = 0;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.tileMat = (tex) => new THREE.ShaderMaterial({ uniforms: { t: { value: tex }, k: { value: 0 } }, vertexShader: FLAT,
      fragmentShader: `uniform sampler2D t; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, k); }`,
      transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    this.black = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } },
      vertexShader: `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `uniform float k; void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, k); }`, transparent: true,
      depthTest: false, depthWrite: false, toneMapped: false }));
    this.black.frustumCulled = false; this.black.renderOrder = 15; this.scene.add(this.black);
    this.scene.add(this.worlds.group); this.shown = new Set(); this.makeEye(); this.again = tryAgain();
    // (its shaders put everything straight on to the screen, and never ask where anything is in the world)
    this.scene.matrixWorldAutoUpdate = false;
  }
  // asked: you've asked for it yourself, so try at once, even if it's only just failed
  async load(asked = true) {
    if (this.loading) return this.loading;
    if (!asked && !this.again.ready()) return;
    const get = async (f, how) => { const r = await fetch(HERE + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r[how](); };
    this.loading = (async () => {
      const [list, names, obj, known] = await Promise.all([loadStars(), get('star-names.json', 'json'),
        get('objects.txt', 'text'), get('pics.json', 'json')]);
      // (made a little at a time, so the train doesn't stutter as you come into the car, and only then put to use)
      const rest = inTurns(), stars = await this.makeStars(list, rest), objects = [], pics = [], lines = obj.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (i % 500 === 0) await rest();
        const a = lines[i].split('|');
        objects.push({ ra: +a[0], dec: +a[1], size: +a[2], mag: +a[3], type: a[4], id: a[5], m: a[6], common: a[7], z: +a[8] || 0, v: dirOf(+a[0], +a[1]) });
      }
      for (const n in known) { await rest(); pics.push(this.makePic(n, known[n])); }
      pics.sort((a, b) => b.h - a.h);
      pics.forEach((p, i) => { p.mesh.renderOrder = 20 + i; p.within = pics.some((q) => q !== p && q.h > p.h * 1.3 && apart(p.v, q.v) < q.h / 2); });
      for (const [i, n, ly, sp] of names) this.names.set(i, { name: n, ly, sp });
      this.pos = list.pos; this.mag = list.mag; this.n = list.n; this.starMat = stars.material; this.stars = stars;
      this.objects = objects; this.pics = pics; this.scene.add(stars, ...pics.map((p) => p.mesh));
      this.ready = true; this.warm();
    })().catch((e) => { this.loading = null; this.again.failed(); console.warn('telescope: ' + e.message); });
    return this.loading;
  }
  // have the graphics card make every sort of surface there is up here ready now, while you're still in the room: made
  // the first time you looked, the picture would stop for it. (One of each sort will do: the others are the same underneath)
  async warm() {
    const r = this.r, was = r.getRenderTarget(), { sun } = this.worlds.balls,
      // (a tile's shape carries just what a picture's does. With anything more or less on it, it'd be a different program)
      spare = new THREE.Mesh(this.pics[0].mesh.geometry, this.tileMat(this.worlds.blank)),
      only = (list) => ({ traverse: (f) => list.forEach(f), traverseVisible() {} });
    this.spare = spare;                    // (kept, or its program would be thrown away with the last of the tiles)
    try {
      r.setRenderTarget(this.rt);
      const a = r.compileAsync(only([this.black, this.stars, sun, this.worlds.points, this.pics[0].mesh, spare]), this.cam, this.scene);
      r.setRenderTarget(null);             // (the eyepiece is drawn straight on to the screen)
      const b = r.compileAsync(this.eyeScene, this.cam);
      r.setRenderTarget(was); await Promise.all([a, b]);
    } catch (e) { r.setRenderTarget(was); console.warn('telescope: ' + e.message); }
  }

  // ---------- the stars ----------
  // list: from stars-load.js; rest: called now and then, to let a frame by
  async makeStars({ n, ci, at, bright }, rest) {
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      if (i % 1000 === 0) await rest();
      // its colour, from its temperature
      const bv = clamp(ci[i] / 90 - 0.5, -0.35, 1.9), T = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62)) / 100;
      const r = T <= 66 ? 1 : 1.292936 * (T - 60) ** -0.1332,
        g = T <= 66 ? 0.39008 * Math.log(T) - 0.63184 : 1.12989 * (T - 60) ** -0.0755,
        b = T >= 66 ? 1 : T <= 19 ? 0 : 0.54321 * Math.log(T - 10) - 1.19625, mx = Math.max(r, g, b);
      col[i * 3] = clamp(r / mx, 0, 1) ** 2.6; col[i * 3 + 1] = clamp(g / mx, 0, 1) ** 2.6; col[i * 3 + 2] = clamp(b / mx, 0, 1) ** 2.6;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', at); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('mag', bright); g.setDrawRange(0, n);          // (what comes after the last star isn't ours)
    const mat = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Vector3() }, R: { value: new THREE.Vector3() },
      U: { value: new THREE.Vector3() }, tn: { value: new THREE.Vector2(1, 1) }, lim: { value: 8 }, dpr: { value: 1 },
      spike: { value: 0 }, k: { value: 1 }, tw: { value: 0 }, near: { value: 0 }, time: { value: 0 } },
      vertexShader: `uniform vec3 c, R, U; uniform vec2 tn; uniform float lim, dpr, tw, time, near; attribute float mag; attribute vec3 color; varying vec3 vC; varying float vR, vS;
        void main(){ vec3 d = position - c; float w = dot(position, c), rel = lim - mag; if (mag < 2.5 && near > 0.0) rel += near * (5.5 - mag); vC = color; vR = rel;
          float s = clamp(2.2 + rel * 0.95, 2.0, 15.0) + max(0.0, rel - 6.0) * 5.0; vS = s; gl_PointSize = s * dpr * 2.0;
          vC *= clamp(rel * 0.35, 0.0, 1.0) * (1.0 + tw * 0.35 * sin(time * (7.0 + fract(mag * 37.0) * 9.0) + position.x * 900.0));
          gl_Position = rel <= 0.0 || w <= 0.0 ? vec4(9.0, 9.0, 0.0, 1.0) : vec4(dot(d, R) / tn.x, dot(d, U) / tn.y, 0.0, w); }`,
      fragmentShader: `uniform float spike, k; varying vec3 vC; varying float vR, vS;
        void main(){ vec2 q = (gl_PointCoord - 0.5) * 2.0; float r = length(q) * vS, big = clamp((vR - 3.0) * 0.2, 0.0, 1.6), core = exp(-r * r / (0.7 + big * big * 5.0)), halo = big * 0.12 / (1.0 + r * r * 0.09);
          float ed = smoothstep(1.0, 0.55, length(q)), sp = spike * smoothstep(5.0, 9.0, vR) * (exp(-abs(q.x) * vS * 0.9) + exp(-abs(q.y) * vS * 0.9)) * 0.55 * smoothstep(1.0, 0.1, length(q));
          vec3 c = mix(vC, vec3(dot(vC, vec3(0.34))) + 0.5 * step(0.5, big), core * clamp(big * 0.6, 0.0, 0.75)) * core * (1.0 + big) + vC * (halo * ed + sp); gl_FragColor = vec4(c * k, 1.0); }`,
            ...add });
    const p = new THREE.Points(g, mat); p.frustumCulled = false; p.renderOrder = 60; return p;
  }
  // the brightest star near a direction (within so many degrees), out of the first `upTo`
  nearStar(v, within, upTo = this.n) {
    if (!this.stars) return null; const p = this.pos, lim = Math.cos(within * D); let best = -1;
    if (within > 0.2) { for (let i = 0; i < upTo; i++) if (p[i * 3] * v[0] + p[i * 3 + 1] * v[1] + p[i * 3 + 2] * v[2] > lim) { best = i; break; } }
    else {
      const w = (within * D) ** 2;
      for (let i = 0; i < upTo; i++) {
        const a = p[i * 3] - v[0], b = p[i * 3 + 1] - v[1], c = p[i * 3 + 2] - v[2]; if (a * a + b * b + c * c < w) { best = i; break; }
      }
    }
    return best < 0 ? null : { i: best, mag: this.mag[best], v: [p[best * 3], p[best * 3 + 1], p[best * 3 + 2]], ...(this.names.get(best) || {}) };
  }

  // ---------- the famous pictures ----------
  makePic(id, [ra, dec, w, h, px, py, rot, late]) {         // (late: its colours don't match the sky round it, so it comes in only once it fills the view)
    const c = dirOf(ra, dec), N = dirOf(ra + 180, 90 - dec), E = [-Math.sin(ra * D), Math.cos(ra * D), 0], t = -rot * D, G = 6, dirs = [], uv = [], ix = [];
    const at = (u, v) => {
      const X = (u - px) * w * D, Y = (v - py) * h * D, n = Y * Math.cos(t) + X * Math.sin(t),
        e = Y * Math.sin(t) - X * Math.cos(t), o = [0, 1, 2].map((i) => c[i] + e * E[i] + n * N[i]), l = Math.hypot(...o);
      return o.map((x) => x / l);
    };
    for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) {
      dirs.push(at(i / G, j / G)); uv.push(i / G, j / G);
      if (i < G && j < G) { const a = j * (G + 1) + i; ix.push(a, a + 1, a + G + 1, a + 1, a + G + 2, a + G + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('at', new THREE.BufferAttribute(new Float32Array(dirs.length * 4), 4));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 0 }, dim: { value: 1 } }, vertexShader: FLAT,
      fragmentShader: `uniform sampler2D t; uniform float k, dim; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv); vec2 e = max(vec2(0.0), 0.2 - min(vUv, 1.0 - vUv)) / 0.2; float f = 1.0 - smoothstep(0.0, 1.0, length(e)); gl_FragColor = vec4(c.rgb * dim, c.a * f * k); }`,
      transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false;
    return { id, v: at(0.5, 0.5), w, h, late, dirs, mesh, tex: null, k: 0, used: 0, state: 'new', again: tryAgain() };
  }
  loadPic(p) {
    p.state = 'asked';
    new THREE.TextureLoader().load(HERE + 'pics/' + p.id + '.webp', async (t) => {
      await t.image.decode().catch(() => {});             // (unpacked first, out of the way of the game)
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; p.tex = t; p.mesh.material.uniforms.t.value = t; p.state = 'here'; p.k = 0;
    }, undefined, () => { p.state = 'new'; p.again.failed(); });
    const here = this.pics.filter((q) => q.tex).sort((a, b) => a.used - b.used); for (let i = 0; i < here.length - 7; i++) this.dropPic(here[i]);
  }
  dropPic(p) { if (p.tex) p.tex.dispose(); p.tex = null; p.mesh.material.uniforms.t.value = null; p.mesh.visible = false; p.state = 'new'; }

  // ---------- one look ----------
  // v: { c, R, U } where you point, and which way is right and up; fov, the height of the view in degrees; aspect
  // eye 1 at the eyepiece, 0 on the camera; expo, how long the camera has been collecting light (0 to 1); steady, how
  // still the air is; day, how bright the sky is; cloud; dark (a tunnel); time. (Where the planets are is worlds.when.)
  render(v, dt, target) {
    const r = this.r, W = r.domElement.width, H = r.domElement.height, tn = Math.tan(v.fov * D / 2), tx = tn * v.aspect, { c, R, U } = v;
    if (this.rt.width !== W || this.rt.height !== H) this.rt.setSize(W, H);
    const put = (dirs, arr) => {
      for (let i = 0; i < dirs.length; i++) {
        const p = dirs[i]; arr[i * 4] = dot(p, R) / tx; arr[i * 4 + 1] = dot(p, U) / tn; arr[i * 4 + 2] = 0; arr[i * 4 + 3] = dot(p, c);
      }
    };
    const now = this.count = (this.count || 0) + 1, half = Math.atan(Math.hypot(tn, tx)) / D,
      sunNear = this.worlds.sky && apart(c, this.worlds.sky.sun.v) < 1.2 + half;
    this.filter = !!sunNear && v.day > 0.02;
    // the photographs of the sky
    const none = this.filter || v.fov < 0.0009, still = !none && this.still(c, R, U, tn, tx);
    const show = none ? [] : this.tiles.need((x, y) => {
      const p = [0, 1, 2].map((i) => c[i] + R[i] * x * tx * 1.03 + U[i] * y * tn * 1.03), l = Math.hypot(...p); return p.map((q) => q / l);
    }, half, v.fov / H, dt, still),
      seen = new Set();
    show.forEach((t, i) => {
      if (!t.mesh) this.tileMesh(t);
      put(t.dirs, t.mesh.geometry.attributes.at.array); t.mesh.geometry.attributes.at.needsUpdate = true;
      t.mesh.material.uniforms.k.value = t.k; t.mesh.renderOrder = t.order;
      if (!t.mesh.parent) this.scene.add(t.mesh);
      seen.add(t);
    });
    for (const t of this.shown) if (!seen.has(t)) this.scene.remove(t.mesh); this.shown = seen;
    // a bright star is a great white blot in the survey's photographs: close to one, they give way to the star itself
    if (now % 8 === 0) {
      const s = this.nearStar(c, v.fov * 0.6 + 0.02, 14000); let g = 0;
      if (s && s.mag < 7.5 && !this.pics.some((p) => p.k > 0.5 && p.h < v.fov * 6)) {
        const blot = 0.11 * 10 ** (-0.1 * s.mag); g = ss(blot / v.fov, 0.18, 0.7);
        if (s.mag < 2.5) g = Math.max(g, ss(0.3 * 10 ** (-0.22 * s.mag) / v.fov, 0.08, 0.25));
      }
      this.glareTo = g;
    }
    this.glare += (Math.max(this.glareTo || 0, this.worlds.bright || 0) - this.glare) * Math.min(1, dt * 4);
    this.black.material.uniforms.k.value = Math.min(1, this.glare * 1.04); this.black.visible = this.glare > 0.004;
    if (this.starMat) this.starMat.uniforms.near.value = this.glareTo > 0.1 ? this.glare : 0;
    // the famous pictures
    // (a picture inside another: the one round it steps back)
    let inner = 0;
    for (const p of this.pics) if (p.within && p.k > inner && p.mesh.visible && apart(c, p.v) < p.h * 0.7 + v.fov * 0.3) inner = p.k;
    for (const p of this.pics) {
      const a = apart(c, p.v), big = Math.max(p.w, p.h), other = IR[p.id],
        hid = other ? !this.ir : this.ir && Object.values(IR).includes(p.id), on = !this.filter && !hid && a < half + big * 0.7,
        frac = p.h / v.fov,
        want = on ? (p.late ? ss(frac, 0.9, 1.45) : p.within && !other ? ss(frac, 0.55, 0.95) : ss(frac, 0.1, 0.24)) : 0;
      if (on && frac > 0.07 && p.state === 'new' && p.again.ready() && (this.pics.filter((q) => q.state === 'asked').length < 3)) this.loadPic(p);
      if (want > 0) p.used = now;
      p.k += clamp((p.tex ? want : 0) - p.k, -dt * 2.5, dt * 1.6); p.mesh.visible = p.k > 0.003 && !!p.tex;
      if (p.mesh.visible) {
        put(p.dirs, p.mesh.geometry.attributes.at.array); p.mesh.geometry.attributes.at.needsUpdate = true;
        p.mesh.material.uniforms.k.value = p.k; p.mesh.material.uniforms.dim.value = p.within ? 1 : 1 - 0.62 * inner;
      }
    }
    // the stars: the closer in, the fainter you can see
    if (this.stars) {
      const u = this.starMat.uniforms; u.c.value.set(...c); u.R.value.set(...R); u.U.value.set(...U); u.tn.value.set(tx, tn);
      u.lim.value = clamp(8.6 + 2.2 * Math.log10(12 / v.fov), 8, 12.5) - v.day * 8.5; u.dpr.value = H / 900;
      u.spike.value = 1 - v.eye; u.k.value = this.filter ? 0 : 1; u.tw.value = 1 - v.steady; u.time.value = v.time;
    }
    this.worlds.place(v, tn, tx, H, dt);
    r.setRenderTarget(this.rt); const cc = r.getClearColor(new THREE.Color()).getHex(), ca = r.getClearAlpha();
    r.setClearColor(0, 1); r.clear(); r.render(this.scene, this.cam); r.setClearColor(cc, ca);
    const u = this.eyeMat.uniforms; u.t.value = this.rt.texture; u.px.value.set(1 / W, 1 / H); u.aspect.value = v.aspect;
    u.eye.value = v.eye; u.expo.value = v.expo; u.time.value = v.time; u.dark.value = v.dark; u.fade.value = v.fade;
    u.cloud.value = v.cloud; u.day.value = this.filter ? 0 : v.day;
    u.shake.value = (1 - v.steady) * 0.55 / 3600 / v.fov; u.soft.value = (1 - v.steady) * 0.75 / 3600 / v.fov;
    r.setRenderTarget(target || null); r.render(this.eyeScene, this.cam); r.setRenderTarget(null);
    return show.length;
  }
  // is the view as it was when its tiles were last picked? (To a five-hundredth of itself: they reach further past its edges)
  still(c, R, U, tn, tx) {
    const o = this.picked, near = (a, b, e) => Math.abs(a[0] - b[0]) < e && Math.abs(a[1] - b[1]) < e && Math.abs(a[2] - b[2]) < e;
    if (o && Math.abs(tn / o.tn - 1) < 0.002 && Math.abs(tx / o.tx - 1) < 0.002 && near(c, o.c, tn * 0.002) &&
      near(R, o.R, 0.002) && near(U, o.U, 0.002)) return true;
    this.picked = { c, R, U, tn, tx }; return false;
  }
  tileMesh(t) {
    const G = t.G, uv = [], ix = [];
    for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) {
      uv.push(j / G, 1 - i / G); if (i < G && j < G) { const a = j * (G + 1) + i; ix.push(a, a + 1, a + G + 1, a + 1, a + G + 2, a + G + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('at', new THREE.BufferAttribute(new Float32Array(t.dirs.length * 4), 4));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    t.mesh = new THREE.Mesh(g, this.tileMat(t.tex)); t.mesh.frustumCulled = false;
    t.tex.addEventListener('dispose', () => { g.dispose(); t.mesh.material.dispose(); });
  }

  // ---------- the eyepiece, or the camera ----------
  makeEye() {
    this.eyeMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, px: { value: new THREE.Vector2() },
      aspect: { value: 1 }, eye: { value: 1 }, expo: { value: 0 }, time: { value: 0 }, dark: { value: 0 }, fade: { value: 0 },
      cloud: { value: 0 }, day: { value: 0 }, shake: { value: 0 }, soft: { value: 0 } },
      depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `uniform sampler2D t; uniform vec2 px; uniform float aspect, eye, expo, time, dark, fade, cloud, day, shake, soft; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ return n(p) * 0.5 + n(p * 2.1 + 3.1) * 0.27 + n(p * 4.3 + 7.7) * 0.15 + n(p * 8.9) * 0.08; }
        void main(){
          vec2 q = (vUv - 0.5) * vec2(aspect, 1.0); float rr = length(q);
          // the air: it shimmers, and softens what's small
          float sh = min(shake, 0.02), so = min(soft, 0.012);
          vec2 uv = vUv + (vec2(n(q * 9.0 + time * 2.7), n(q * 9.0 - time * 2.3 + 40.0)) - 0.5) * 2.0 * sh * vec2(1.0 / aspect, 1.0) + (vec2(n(vec2(time * 6.0, 1.0)), n(vec2(time * 5.3, 9.0))) - 0.5) * sh * vec2(1.0 / aspect, 1.0);
          vec3 c = texture2D(t, uv).rgb;
          if (so > 0.0004) { vec3 s = c; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 12.0) * so; s += texture2D(t, uv + vec2(cos(a) / aspect, sin(a)) * r).rgb; } c = s / 13.0; }
          float L = dot(c, vec3(0.25, 0.65, 0.1));
          // by eye: faint light has little colour, and the faintest is lost
          vec3 e = mix(vec3(L) * vec3(0.93, 1.0, 1.02), c, 0.38 + 0.62 * smoothstep(0.05, 0.6, L)) * (0.35 + 0.75 * smoothstep(0.0, 0.35, L));
          // on the camera: the longer it collects light, the more there is, and the less it's speckled
          float g = 0.12 + 1.05 * expo; vec3 k = mix(vec3(L), c, 1.0 + 0.3 * expo) * g; k = max(k, 0.0);
          k += (h(vUv * 917.0 + fract(time * 7.0)) - 0.42) * 0.09 * pow(1.0 - expo, 2.0) + (h(vUv * 517.0 + fract(time * 3.0)) - 0.5) * 0.008;
          c = mix(k, e, eye);
          // daylight and cloud are in front of everything
          c = c * (1.0 - 0.55 * day) + vec3(0.16, 0.34, 0.68) * day * 0.62;
          if (cloud > 0.001) { float f = fbm(q * 1.6 + vec2(time * 0.05, time * 0.013)); f = clamp(smoothstep(0.75 - cloud * 0.75, 1.05 - cloud * 0.6, f), 0.0, 1.0) * min(1.0, cloud * 1.6); c = mix(c, mix(vec3(0.012, 0.013, 0.016), vec3(0.42, 0.45, 0.5), day) * (0.8 + 0.5 * f), f * 0.97); }
          c *= 1.0 - dark;
          // the round field of the eyepiece, soft at its rim, with a breath of light on the barrel
          float ring = smoothstep(0.476, 0.470, rr), v = 1.0 - 0.22 * smoothstep(0.2, 0.47, rr); vec3 rim = vec3(0.010, 0.009, 0.008) * smoothstep(0.62, 0.476, rr) + vec3(0.03, 0.026, 0.02) * smoothstep(0.004, 0.0, abs(rr - 0.479)) * (0.6 + 0.8 * smoothstep(-0.4, 0.5, q.y));
          c = mix(c * (1.0 - 0.25 * smoothstep(0.5, 1.2, rr)), c * ring * v + rim * (1.0 - ring), eye);
          c *= fade; c = clamp(c, 0.0, 1.0); c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
          gl_FragColor = vec4(c + (h(vUv * 331.0 + fract(time)) - 0.5) / 255.0, 1.0); }` });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.eyeMat); m.frustumCulled = false; this.eyeScene = new THREE.Scene(); this.eyeScene.add(m);
  }
  // put the big things away when nobody's looking
  rest() {
    for (const p of this.pics) if (p.tex) this.dropPic(p);
    for (const t of this.shown) this.scene.remove(t.mesh);
    this.shown = new Set(); this.tiles.clear(); this.worlds.rest(); this.picked = null;
    this.rt.setSize(4, 4);               // (the picture it's drawn on is as big as the screen: render() makes it again)
  }
}
