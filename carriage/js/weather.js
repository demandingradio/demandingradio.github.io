// Carriage: the weather. It changes by itself as the hours pass (one kind of weather leads to its likely
// neighbours: fair -> cloudy -> overcast -> rain...), and everything else follows it: the clouds over the
// sky photos, the light, cloud shadows running over the fields, fog and morning mist, rain or snow
// streaming past the window, drops and frost on the glass, wet fields and lying snow.
import * as THREE from '../vendor/three.module.js';
import { clamp } from './util.js';

// what each kind of weather looks like at its height
export const STATES = {
  clear:    { cover: 0,    ovc: 0,    thick: 0,   rain: 0,    snow: 0, fog: 0 },
  fair:     { cover: 0.55, ovc: 0,    thick: 0,   rain: 0,    snow: 0, fog: 0 },
  cloudy:   { cover: 0.95, ovc: 0.42, thick: 0,   rain: 0,    snow: 0, fog: 0 },
  overcast: { cover: 1,    ovc: 1,    thick: 0.3, rain: 0,    snow: 0, fog: 0.08 },
  drizzle:  { cover: 1,    ovc: 1,    thick: 0.6, rain: 0.35, snow: 0, fog: 0.22 },
  rain:     { cover: 1,    ovc: 1,    thick: 1,   rain: 1,    snow: 0, fog: 0.32 },
  fog:      { cover: 0.2,  ovc: 0.6,  thick: 0.2, rain: 0,    snow: 0, fog: 1 },
  snow:     { cover: 1,    ovc: 1,    thick: 0.5, rain: 0,    snow: 1, fog: 0.3 },
};
// what tends to come next, and how likely
const NEXT = {
  clear: { fair: 3, fog: 1 },
  fair: { clear: 2, cloudy: 3 },
  cloudy: { fair: 2, overcast: 3 },
  overcast: { cloudy: 3.2, drizzle: 1.3, rain: 1.2, snow: 1, fog: 0.6 },
  drizzle: { rain: 1.2, overcast: 2, cloudy: 1 },
  rain: { drizzle: 1.5, overcast: 1.5, cloudy: 1 },
  fog: { clear: 1, fair: 1.5, overcast: 1 },
  snow: { overcast: 3, cloudy: 1 },
};
// how long each tends to last (times 1.2-3 game hours)
const LASTS = { clear: 1.3, fair: 1.4, cloudy: 1, overcast: 0.75, drizzle: 0.7, rain: 0.6, fog: 0.6, snow: 0.8 };
const KEYS = ['cover', 'ovc', 'thick', 'rain', 'snow', 'fog'];

export class Weather {
  constructor(start = 'fair') {
    this.v = { ...STATES[start] };
    this.wet = 0; this.snowCover = 0; this.glass = 0; this.frost = 0; this.mist = 0;
    this.drift = Math.random() * 6.28; this.cs = new THREE.Vector2(Math.random(), Math.random());
    this.mistDay = 0.7; this.lastH = null;
    this.set(start, true);
    this.left = 1.3;     // the first change comes a few minutes in
  }
  // start a kind of weather now (instant: as if it had been going for hours)
  set(name, instant) {
    if (!STATES[name]) return;
    this.name = name; this.left = (1.2 + Math.random() * 1.8) * LASTS[name];
    if (instant) {
      Object.assign(this.v, STATES[name]);
      if (name === 'rain' || name === 'drizzle') this.wet = this.glass = 1;
      if (name === 'snow') this.snowCover = this.frost = 1;
      if (name === 'fog') this.mist = 1;
    }
  }
  pickNext() {
    const n = NEXT[this.name]; let sum = 0; for (const k in n) sum += n[k];
    let r = Math.random() * sum; for (const k in n) { r -= n[k]; if (r <= 0) return k; }
    return 'fair';
  }
  // dh: game hours passed this frame
  update(dh, hours) {
    this.left -= dh;
    if (this.left <= 0) this.set(this.pickNext(), false);
    const T = STATES[this.name], v = this.v;
    const k = 1 - Math.exp(-dh / 0.35);
    for (const key of KEYS) {
      // clouds gather before the rain, and the rain stops before they clear
      const tk = key === 'rain' || key === 'snow' ? (T[key] > v[key] ? (v.ovc > 0.8 ? 1 : 0) : 1.5) : key === 'ovc' && T.ovc < v.ovc && v.rain + v.snow > 0.1 ? 0 : 1;
      v[key] += (T[key] - v[key]) * k * tk;
    }
    const sunny = (1 - v.ovc) * clamp((Math.sin((hours - 6) / 12 * Math.PI)), 0, 1);
    // the ground wets quickly in rain and dries over hours; snow lies within the hour and melts slowly
    if (v.rain > 0.05) this.wet = Math.min(1, this.wet + dh * v.rain * 3);
    else this.wet = Math.max(0, this.wet - dh * (0.2 + 0.5 * sunny));
    if (v.snow > 0.05) this.snowCover = Math.min(1, this.snowCover + dh * v.snow * 0.9);
    else this.snowCover = Math.max(0, this.snowCover - dh * (0.1 + v.rain * 1.2 + sunny * 0.25));
    this.glass += ((v.rain > 0.05 ? Math.max(v.rain, 0.5) : 0) - this.glass) * (1 - Math.exp(-dh / (v.rain > this.glass ? 0.06 : 0.3)));
    this.frost += (Math.max(v.snow, this.snowCover * 0.45) - this.frost) * (1 - Math.exp(-dh / 0.5));
    // mist in the fields: in fog, and on some mornings (less often of an evening), when the sky is open
    if (this.lastH !== null && hours < this.lastH) this.mistDay = Math.random() < 0.3 ? 0.1 : 0.45 + Math.random() * 0.55;
    this.lastH = hours;
    const dawn = Math.exp(-(((hours - 6.4) / 1.5) ** 2)), eve = 0.35 * Math.exp(-(((hours - 21.5) / 1.6) ** 2));
    this.mist = clamp(v.fog * 0.9 + (dawn + eve) * this.mistDay * (1 - v.ovc * 0.6) * (1 - v.rain), 0, 1);
    // the clouds drift, and their shadows run with the wind (8 m/s)
    this.drift += dh * 0.25;
    this.cs.x += dh * 180 * 7 / 1638.4; this.cs.y += dh * 180 * 4 / 1638.4;
    this.cs.x %= 1; this.cs.y %= 1;
    return this;
  }
}

// ---- a tileable noise for cloud shadows and puddles: the GPU reads it as a texture, the CPU reads the
// same numbers, so the sunlight in the compartment dims exactly when the train runs into a shadow ----
export function makeNoise(N = 256) {
  const rnd = (() => { let s = 777; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const data = new Uint8Array(N * N), f = new Float32Array(N * N);
  let amp = 1, tot = 0;
  for (let o = 0, P = 4; o < 6; o++, P *= 2) {
    const g = new Float32Array(P * P).map(() => rnd());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x / N * P, fy = y / N * P, ix = Math.floor(fx), iy = Math.floor(fy);
      let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const a = g[iy * P + ix], b = g[iy * P + (ix + 1) % P], c = g[((iy + 1) % P) * P + ix], d = g[((iy + 1) % P) * P + (ix + 1) % P];
      f[y * N + x] += amp * ((a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty);
    }
    tot += amp; amp *= 0.52;
  }
  let lo = 1e9, hi = -1e9; for (const v of f) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < f.length; i++) data[i] = Math.round((f[i] - lo) / (hi - lo) * 255);
  // the picture's other three channels are for the land (world-ground.js): two of plain chance numbers, and one of the same smoothed
  // and piled up, 32 steps of it across. Read there in place of a page of sums for every dot
  const four = new Uint8Array(N * N * 4), heap = new Float32Array(N * N); amp = 0.5333;
  for (let P = 32; P <= N; P *= 2, amp *= 0.5) {
    const g = new Float32Array(P * P).map(() => rnd());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x / N * P, fy = y / N * P, ix = Math.floor(fx), iy = Math.floor(fy), r = (ix + 1) % P, b = (iy + 1) % P; let tx = fx - ix, ty = fy - iy; tx *= tx * (3 - 2 * tx); ty *= ty * (3 - 2 * ty);
      heap[y * N + x] += amp * ((g[iy * P + ix] * (1 - tx) + g[iy * P + r] * tx) * (1 - ty) + (g[b * P + ix] * (1 - tx) + g[b * P + r] * tx) * ty);
    }
  }
  for (let i = 0; i < f.length; i++) four.set([data[i], rnd() * 256, rnd() * 256, Math.min(255, heap[i] * 255)], i * 4);
  const tex = new THREE.DataTexture(four, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.needsUpdate = true;
  // the same bilinear read the GPU does (texel centres at (i + 0.5) / N)
  const sample = (u, v) => {
    const x = ((u % 1) + 1) % 1 * N - 0.5, y = ((v % 1) + 1) % 1 * N - 0.5;
    const ix = Math.floor(x), iy = Math.floor(y), tx = x - ix, ty = y - iy, w = (i) => ((i % N) + N) % N;
    const at = (i, j) => data[w(j) * N + w(i)] / 255;
    return (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) + (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty;
  };
  // the shade pattern mixes two reads; find where to cut it so a given share of the ground is in shadow
  const vals = [];
  for (let i = 0; i < 20000; i++) {
    const u = rnd(), v = rnd(); vals.push(sample(u, v) * 0.68 + sample(u * 1638.4 / 630.15 + 0.37, v * 1638.4 / 630.15 + 0.37) * 0.32);
  }
  vals.sort((a, b) => a - b);
  const cut = (share) => vals[Math.floor(clamp(1 - share, 0, 0.9999) * vals.length)];
  return { tex, sample, cut };
}

// ---- rain or snow streaming past the window. The train is doing ~110 km/h, so drops and flakes go by
// almost level, as streaks: each is a thin card stretched along its path over a fraction of a second ----
export function makePrecip(N = 12000) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 2, 1, 2, 3, 1]);
  const rnd = (() => { let s = 4242; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const a = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) a.set([2.6 + Math.pow(rnd(), 2.2) * 70, rnd() * 18, rnd() * 96, rnd()], i * 4);
  g.setAttribute('inst', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = 0;
  const U = { airZ: { value: 0 }, fallY: { value: 0 }, fallV: { value: 7 }, spd: { value: 31 }, shutter: { value: 0.02 },
    isSnow: { value: 0 }, pTime: { value: 0 }, pCol: { value: new THREE.Color() }, pAmt: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `uniform float airZ, fallY, fallV, spd, shutter, isSnow, pTime; attribute vec4 inst; varying float vA; varying vec2 vC;
      void main(){
        vec3 P = vec3(inst.x, mod(inst.y - fallY, 18.0) - 1.8, mod(inst.z - airZ, 96.0) - 48.0);
        vec3 vel = vec3(0.0, -fallV, -spd);
        if (isSnow > 0.5) { float s = inst.w * 40.0; P.x += sin(pTime * 1.3 + s) * 0.3; P.y += sin(pTime * 1.9 + s * 1.7) * 0.2; vel.x += cos(pTime * 1.3 + s) * 0.4; }
        vec4 h = viewMatrix * modelMatrix * vec4(P, 1.0), t = viewMatrix * modelMatrix * vec4(P - vel * shutter, 1.0);
        vec3 c = mix(h.xyz, t.xyz, position.x);
        vec3 dir = normalize(t.xyz - h.xyz + 1e-5);
        float dist = length(c);
        float w0 = isSnow > 0.5 ? 0.006 + inst.w * 0.004 : 0.0011, w = max(w0, dist * 0.0009);
        c += normalize(cross(dir, c / dist)) * position.y * w;
        // thinner than a pixel: spread over one, fainter
        vA = pow(w0 / w, 0.6) * (1.0 - smoothstep(30.0, 72.0, dist)) * smoothstep(2.2, 4.0, dist);
        vC = position.xy;
        gl_Position = projectionMatrix * vec4(c, 1.0);
      }`,
    fragmentShader: `uniform vec3 pCol; uniform float pAmt, isSnow; varying float vA; varying vec2 vC;
      void main(){
        float a = vA * (1.0 - vC.y * vC.y) * smoothstep(0.0, 0.2, vC.x) * (1.0 - smoothstep(0.75, 1.0, vC.x));
        a *= isSnow > 0.5 ? 1.0 : 0.9;
        // rain only adds light (a drop shows the bright sky); a flake hides what's behind it
        gl_FragColor = vec4(pCol * a, a * isSnow);
      }`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 5;
  return {
    mesh, U,
    update(dt, t, wx, speed, col) {
      const snow = wx.v.snow > wx.v.rain, amt = snow ? wx.v.snow : wx.v.rain;
      g.instanceCount = Math.floor(N * clamp((amt - 0.03) * 1.1, 0, 1) * (snow ? 0.75 : 1));
      mesh.visible = g.instanceCount > 0;
      U.isSnow.value = snow ? 1 : 0; U.fallV.value = snow ? 1.1 : 7.5; U.spd.value = speed;
      U.shutter.value = snow ? 0.012 : 0.022;
      U.airZ.value = (U.airZ.value + speed * dt) % 96; U.fallY.value = (U.fallY.value + U.fallV.value * dt) % 18;
      U.pTime.value = t; U.pCol.value.copy(col);
    },
  };
}

// ---- the window: rain beads and runs on the glass, frost creeps in from the edges in snow ----
// shared by every pane; post.js fills in tOut (the outside, drawn before the compartment) and res
export const WX_U = {
  tOut: { value: null }, res: { value: new THREE.Vector2(1, 1) }, gRain: { value: 0 }, gFrost: { value: 0 }, gSnow: { value: 0 },
  gTime: { value: 0 }, gRun: { value: 0 }, gSpeed: { value: 31 }, hiCol: { value: new THREE.Color() },
};
export function makeDrops(w, h, seed) {
  return new THREE.ShaderMaterial({
    uniforms: { ...WX_U, size: { value: new THREE.Vector2(w, h) }, seed: { value: seed } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tOut; uniform vec2 res, size; uniform float gRain, gFrost, gSnow, gTime, gRun, gSpeed, seed; uniform vec3 hiCol;
      varying vec2 vUv;
      float h1(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      vec2 h2(vec2 p){ return vec2(h1(p), h1(p + 17.17)); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      // one element of water: (where in it we are, in its radii; how much it covers; its radius in metres)
      vec4 best; void keep(vec2 v, float m, float r){ if (m > best.z) best = vec4(v, m, r); }
      // beads sitting on the glass, at most one to a cell: each lands, sits a while and dries away
      void beads(vec2 q, float cs, float dens, float sd){
        vec2 id = floor(q / cs), f = fract(q / cs) - 0.5;
        vec2 r = h2(id + sd);
        if (r.x > dens) return;
        float life = fract(gTime * 0.05 * (0.6 + r.y) + r.x * 13.0);
        float rad = mix(0.14, 0.36, h1(id + sd + 3.1)) * (1.0 - smoothstep(0.55, 1.0, life)) * smoothstep(0.0, 0.03, life);
        vec2 c = (h2(id + sd + 5.3) - 0.5) * max(0.0, 0.92 - 2.0 * rad);
        vec2 v = (f - c) / max(rad, 1e-3);
        keep(v, 1.0 - smoothstep(0.82, 1.0, length(v)), rad * cs);
      }
      // drops blown back along the glass by the train's speed, each leaving a thinning trail of water
      void runners(vec2 q, float sd){
        float laneH = 0.045, lane = floor(q.y / laneH), ly = (fract(q.y / laneH) - 0.5) * laneH;
        float r = h1(vec2(lane, sd + 3.7));
        float segL = 0.7 + r * 0.8, spd = 0.35 + 0.6 * h1(vec2(lane, sd + 9.1));
        float xs = q.x + gRun * spd;
        float seg = floor(xs / segL), lx = (fract(xs / segL) - 0.5) * segL;
        if (h1(vec2(seg, lane + sd)) > gRain * 0.85) return;
        float rd = 0.0032 + 0.0022 * h1(vec2(seg, lane + 2.0));
        // the path wanders a little (fixed on the glass: the trail follows it)
        float yo = sin(q.x * 11.0 + r * 30.0) * 0.005 + sin(q.x * 31.0 + seg) * 0.0015;
        float dy = ly - yo;
        keep(vec2(lx / (rd * 1.35), dy / rd), 1.0 - smoothstep(0.8, 1.0, length(vec2(lx / (rd * 1.35), dy / rd))), rd);
        float L = segL * 0.45 * (0.5 + 0.5 * h1(vec2(seg, lane + 5.0)));
        if (lx > 0.0 && lx < L) {
          float k = 1.0 - lx / L, tw = rd * 0.32 * k;
          keep(vec2(0.0, dy / max(tw, 1e-4)) * 0.6, (1.0 - smoothstep(tw * 0.6, tw, abs(dy))) * k * 0.75, tw);
          // and beads left along it
          float bx = fract(lx / 0.011 + h1(vec2(seg, lane)) ) - 0.5; float bid = floor(lx / 0.011);
          float br = 0.0016 * k * step(0.45, h1(vec2(bid, lane + seg)));
          vec2 bv = vec2(bx * 0.011, dy) / max(br, 1e-4);
          keep(bv, (1.0 - smoothstep(0.8, 1.0, length(bv))) * step(1e-5, br), br);
        }
      }
      vec3 outAt(vec2 px){ return texture2D(tOut, clamp(px / res, vec2(0.001), vec2(0.999))).rgb; }
      void main(){
        vec2 P = vUv * size;
        vec2 px = gl_FragCoord.xy;
        mat2 J = mat2(dFdx(P), dFdy(P));
        float det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
        mat2 Ji = abs(det) > 1e-14 ? inverse(J) : mat2(0.0);
        best = vec4(0.0);
        // drops run back and a little down (the air over the glass, against gravity)
        vec2 e1 = normalize(vec2(1.0, 0.16 + 6.0 / max(gSpeed, 6.0))), e2 = vec2(-e1.y, e1.x);
        vec2 Q = vec2(dot(P, e1), dot(P, e2));
        float wetv = max(gRain, gSnow * 0.22);
        if (wetv > 0.0) {
          beads(P, 0.011, wetv * 0.5, seed);
          beads(P + 0.37, 0.026, wetv * 0.32, seed + 9.0);
          if (gRain > 0.0) runners(Q, seed);
        }
        // a thin sheet of water streaming over the glass: it wavers the view a little
        float sheet = gRain * (0.35 + 0.65 * vn(vec2(Q.x * 2.0 + gRun * 0.6, Q.y * 70.0)));
        vec2 wob = (vec2(vn(vec2(Q.x * 9.0 + gRun, Q.y * 160.0)), vn(vec2(Q.x * 8.0 - gRun, Q.y * 150.0 + 3.0))) - 0.5) * 0.0025 * sheet;
        vec3 col; float alpha;
        vec3 base = outAt(px + Ji * wob);
        vec3 soft = (base + outAt(px + Ji * (wob + vec2(0.0035, 0.002))) + outAt(px + Ji * (wob - vec2(0.0035, 0.002)))) / 3.0;
        col = mix(base, soft, min(1.0, gRain * 0.7)) * (1.0 + 0.06 * gRain); alpha = min(1.0, sheet * 1.2);
        if (best.z > 0.0) {
          // a bead is a tiny lens: it shows a small, upside-down picture of what's behind it
          vec2 v = best.xy; float rv = length(v);
          vec3 refr = outAt(px + Ji * (-v * best.w * 7.0));
          if (gSnow > gRain) refr = mix(refr, vec3(dot(refr, vec3(0.3, 0.6, 0.1))) * 1.4, 0.4);   // melting flakes, a little milky
          vec3 d = refr * (0.92 - 0.55 * smoothstep(0.55, 1.0, rv));
          d += hiCol * smoothstep(0.38, 0.0, length(v - vec2(-0.32, 0.42))) * 0.3;
          col = mix(col, d, best.z); alpha = max(alpha, best.z);
        }
        // frost, creeping in from the frame
        if (gFrost > 0.0) {
          float ed = min(min(P.x, size.x - P.x), min(P.y, size.y - P.y));
          // feathery: fern-like fingers reaching in from the edge, fine grain within
          float n = vn(P * 22.0) * 0.55 + vn(P * 75.0) * 0.3 + vn(P * 260.0) * 0.15;
          float reach = gFrost * 0.075;
          float fm = smoothstep(0.0, 0.012, reach - ed + (n - 0.5) * 0.06) * (0.45 + 0.55 * smoothstep(0.35, 0.75, vn(P * 420.0) * 0.5 + n * 0.5));
          vec3 fc = soft * 0.6 + vec3(dot(hiCol, vec3(0.3, 0.6, 0.1))) * 0.28;
          col = mix(col, fc, fm * 0.8); alpha = max(alpha, fm * 0.8);
        }
        gl_FragColor = vec4(col, alpha);
      }`,
  });
}
