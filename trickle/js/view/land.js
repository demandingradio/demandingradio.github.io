// The ground and the water lying on it.
import { THREE, C } from './kit.js';
import { NX, NY, N, DX, noise, streamY, valleyY, DAM_X } from '../sim/terrain.js';

const PV = new THREE.Vector3();
export class Land {
  constructor(scene, w, q) {
    this.w = w; this.scene = scene; this.q = q;
    // four numbers per cell for the shaders: water height, depth, and which way it's going
    this.data = new Float32Array(N * 4); this.tex = new THREE.DataTexture(this.data, NX, NY, THREE.RGBAFormat, THREE.FloatType); this.tex.magFilter = this.tex.minFilter = THREE.NearestFilter;
    this.HH = new Float32Array(N); this.makeNoise(); this.makeGround(); this.makeWater(); this.fill(true); this.season('autumn');
  }
  makeNoise() {
    const n = 256, a = new Uint8Array(n * n * 4), f = (x, y, p) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = (t) => t * t * (3 - 2 * t), h = (a, b) => { const q = Math.sin(((a % p + p) % p) * 127.1 + ((b % p + p) % p) * 311.7) * 43758.5453; return q - Math.floor(q); }; return (h(i, j) * (1 - s(u)) + h(i + 1, j) * s(u)) * (1 - s(v)) + (h(i, j + 1) * (1 - s(u)) + h(i + 1, j + 1) * s(u)) * s(v); };
    const H = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = f(x / 32, y / 32, 8) * 0.5 + f(x / 16, y / 16, 16) * 0.28 + f(x / 8, y / 8, 32) * 0.15 + f(x / 4, y / 4, 64) * 0.07;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, dx = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], dy = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]; a[k * 4] = 128 + dx * 900; a[k * 4 + 1] = 128 + dy * 900; a[k * 4 + 2] = H[k] * 255; a[k * 4 + 3] = f(x / 5, y / 5, 256 / 5 | 0) * 255; }
    this.noise = new THREE.DataTexture(a, n, n, THREE.RGBAFormat); this.noise.wrapS = this.noise.wrapT = THREE.RepeatWrapping; this.noise.magFilter = THREE.LinearFilter; this.noise.minFilter = THREE.LinearMipmapLinearFilter; this.noise.generateMipmaps = true; this.noise.anisotropy = 4; this.noise.needsUpdate = true;
  }
  makeGround() {
    const w = this.w, pos = new Float32Array(N * 3), idx = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; pos[k * 3] = (i + 0.5) * DX; pos[k * 3 + 1] = w.bed[k] + w.water.dam[k] * 0.8; pos[k * 3 + 2] = (j + 0.5) * DX; if (i < NX - 1 && j < NY - 1) idx.push(k, k + NX, k + 1, k + 1, k + NX, k + NX + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setIndex(idx); g.computeVertexNormals(); this.gg = g;
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }); this.gu = { uNoise: { value: this.noise }, uW: { value: this.tex }, uSnow: { value: 0 } };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.gu);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform sampler2D uNoise, uW; uniform float uSnow;').replace('#include <color_fragment>', `#include <color_fragment>
        vec4 n1 = texture2D(uNoise, vWP.xz * .11), n2 = texture2D(uNoise, vWP.xz * .73 + .3);
        diffuseColor.rgb *= .62 + .5 * n1.z + .42 * n2.z;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1.02, .7), smoothstep(.5, .7, n1.w) * .5);
        vec2 cell = vWP.xz / ${DX.toFixed(1)} - .5; ivec2 c0 = ivec2(clamp(floor(cell), vec2(0.), vec2(${NX - 2}., ${NY - 2}.))); vec2 fr = clamp(cell - vec2(c0), 0., 1.);
        vec4 wa = mix(mix(texelFetch(uW, c0, 0), texelFetch(uW, c0 + ivec2(1, 0), 0), fr.x), mix(texelFetch(uW, c0 + ivec2(0, 1), 0), texelFetch(uW, c0 + ivec2(1, 1), 0), fr.x), fr.y);
        float above = vWP.y - wa.x; float wet = (1. - smoothstep(.02, .22 + .1 * n2.z, above));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.5, .47, .44), wet * .85);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .9, .96) * (.85 + .2 * n1.z), uSnow * smoothstep(.02, .1, above) * smoothstep(.12, .3, n1.z + .1));`); };
    this.ground = new THREE.Mesh(g, m); this.ground.receiveShadow = true; this.scene.add(this.ground);
  }
  season(s) {
    this.gu.uSnow.value = s === 'winter' ? 1 : 0; const w = this.w, col = this.gg.attributes.color.array, bed = w.bed;
    const G = { autumn: ['#80773a', '#9c8140', '#565a31'], winter: ['#7a7466', '#8d8674', '#5a5a50'], spring: ['#64813f', '#7f9150', '#48633a'], summer: ['#577c3b', '#738f45', '#3d5f33'] }[s].map(C), mud = C('#6b5a42'), sand = C('#9a8a68'), rock = C('#7d7a72'), clay = C('#5b4632'), t = new THREE.Color(); this.damCol = clay; this.G = G;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = (i + 0.5) * DX, y = (j + 0.5) * DX, sl = i && j && i < NX - 1 && j < NY - 1 ? Math.hypot(bed[k + 1] - bed[k - 1], bed[k + NX] - bed[k - NX]) : 0, n = noise(x / 7, y / 7);
      t.copy(G[0]).lerp(G[1], Math.max(0, n - 0.3) * 1.3).lerp(G[2], Math.min(1, Math.max(0, Math.abs(y - valleyY(x)) - 24) / 14)); if (sl > 0.75) t.lerp(rock, Math.min(0.7, (sl - 0.75) * 1.2));
      const b = Math.min(1, w.d0[k] * 4); if (w.d0[k] > 0.01) t.lerp(noise(x, y) > 0.5 ? sand : mud, 0.5 + b * 0.5); else if (sl > 0.32 && Math.abs(y - streamY(x)) < 4.5) t.lerp(mud, 0.75);
      col[k * 3] = t.r; col[k * 3 + 1] = t.g; col[k * 3 + 2] = t.b; }
    this.base = col.slice(); this.gg.attributes.color.needsUpdate = true; this.dirty = true; if (this.wu) this.wu.uIce.value = s === 'winter' ? 1 : 0;
  }
  // the mound under the sticks
  mound() {
    const w = this.w, p = this.gg.attributes.position, c = this.gg.attributes.color.array, cl = this.damCol, now = new Set(w.stack.keys()); const all = new Set([...now, ...(this.was || [])]); this.was = now;
    for (const k of all) { const h = w.water.dam[k], s = w.water.seal[k], m = Math.min(1, h * 5); p.array[k * 3 + 1] = w.bed[k] + h * (0.55 + 0.4 * s); for (let q = 0; q < 3; q++) c[k * 3 + q] = this.base[k * 3 + q] * (1 - m) + [cl.r, cl.g, cl.b][q] * m * (0.75 + 0.5 * s); }
    p.needsUpdate = true; this.gg.attributes.color.needsUpdate = true;
    const nor = this.gg.attributes.normal; for (const k of all) for (const o of [0, 1, -1, NX, -NX]) { const m = k + o, a = p.array, dx = a[(m + 1) * 3 + 1] - a[(m - 1) * 3 + 1], dy = a[(m + NX) * 3 + 1] - a[(m - NX) * 3 + 1], l = Math.hypot(dx, 1, dy); nor.setXYZ(m, -dx / l, 1 / l, -dy / l); } nor.needsUpdate = true;
  }
  makeWater() {
    const w = this.w, map = new Int32Array(N).fill(-1), pos = [], id = [], idx = []; const v = (k) => { if (map[k] < 0) { map[k] = pos.length / 3; pos.push(((k % NX) + 0.5) * DX, 0, ((k / NX | 0) + 0.5) * DX); id.push(k % NX, k / NX | 0); } return map[k]; };
    for (let j = 1; j < NY - 2; j++) for (let i = 1; i < NX - 3; i++) { const k = j * NX + i; if (Math.min(w.bed[k], w.bed[k + 1], w.bed[k + NX], w.bed[k + NX + 1]) > 7.4) continue; const a = v(k), b = v(k + 1), c = v(k + NX), d = v(k + NX + 1); idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('cell', new THREE.Float32BufferAttribute(id, 2)); g.setIndex(idx);
    this.rt = new THREE.WebGLRenderTarget(960, 540, { samples: 0, type: THREE.HalfFloatType });
    this.rings = Array.from({ length: 14 }, () => new THREE.Vector4(0, 0, -1, 0)); this.leaks = Array.from({ length: 7 }, () => new THREE.Vector4(0, 0, 0, 0)); this.ri = 0;
    this.wu = { uW: { value: this.tex }, uNoise: { value: this.noise }, uRef: { value: this.rt.texture }, uRM: { value: new THREE.Matrix4() }, uT: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: C('#fff') }, uSky: { value: C('#88aacc') }, uFogC: { value: C('#889') }, uFog: { value: 0.01 }, uDeep: { value: C('#12302f') }, uRings: { value: this.rings }, uLeaks: { value: this.leaks }, uListen: { value: 0 }, uIce: { value: 0 }, uLit: { value: 1 }, uRain: { value: 0 }, uHasRef: { value: 1 }, uMe: { value: new THREE.Vector3() } };
    const m = new THREE.ShaderMaterial({ uniforms: this.wu, transparent: true, side: THREE.DoubleSide, depthWrite: true, vertexShader: `
      precision highp sampler2D; attribute vec2 cell; uniform sampler2D uW; uniform mat4 uRM; varying vec3 vP; varying vec4 vW; varying vec4 vR; varying vec3 vN;
      void main() { ivec2 c = ivec2(cell); vW = texelFetch(uW, c, 0); vec3 p = vec3(position.x, vW.x, position.z);
        float hx = texelFetch(uW, c + ivec2(1, 0), 0).x - texelFetch(uW, c - ivec2(1, 0), 0).x, hy = texelFetch(uW, c + ivec2(0, 1), 0).x - texelFetch(uW, c - ivec2(0, 1), 0).x;
        vN = normalize(vec3(-clamp(hx, -1., 1.), 1., -clamp(hy, -1., 1.))); vP = p; vR = uRM * vec4(p, 1.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, fragmentShader: `
      precision highp float; varying vec3 vP; varying vec4 vW; varying vec4 vR; varying vec3 vN;
      uniform sampler2D uNoise, uRef; uniform float uT, uFog, uListen, uIce, uLit, uRain, uHasRef; uniform vec3 uSun, uSunC, uSky, uFogC, uDeep, uMe; uniform vec4 uRings[14], uLeaks[7];
      vec4 tx(vec2 p) { return texture2D(uNoise, p); }
      vec2 hh(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      // distance to the nearest edge between shards of ice
      float shard(vec2 x) { vec2 n = floor(x), f = fract(x), mr; float md = 8.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + hh(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; } } md = 8.; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = vec2(i, j), r = g + hh(n + g) - f; if (dot(mr - r, mr - r) > .00001) md = min(md, dot(.5 * (mr + r), normalize(r - mr))); } return md; }
      void main() {
        float d = vW.y; if (d < .012) discard; vec2 v = vW.zw; float sp = length(v); vec3 V = cameraPosition - vP; float dist = length(V); V /= dist;
        // ripples ride along with the water, in two overlapping phases so they never stretch
        float a = fract(uT * .45), b = fract(uT * .45 + .5), k = abs(a - .5) * 2.; vec2 p = vP.xz * .32; vec2 fl = clamp(v, -2.2, 2.2) * .7;
        vec4 n = mix(tx(p - fl * a), tx(p - fl * b + .37), k); vec4 w2 = tx(vP.xz * .09 + vec2(uT * .012, uT * .009)), w3 = tx(vP.xz * .55 - vec2(uT * .02, -uT * .025));
        vec2 g = (n.xy - .5) * (.12 + min(sp, 1.6) * .75) + (w2.xy - .5) * .11 + (w3.xy - .5) * .07; 
        float ringLight = 0.;
        for (int i = 0; i < 14; i++) { vec4 r = uRings[i]; if (r.z < 0.) continue; vec2 q = vP.xz - r.xy; float l = length(q), R = r.z * 1.5 + .15, e = exp(-pow((l - R) * 5., 2.)) * r.w * exp(-r.z * 1.3); g += q / max(l, .05) * e * .55 * sin((l - R) * 14.); ringLight += e; }
        if (uRain > .01) { vec2 c = floor(vP.xz * 2.2), f = fract(vP.xz * 2.2) - .5; float h = fract(sin(dot(c, vec2(12.98, 78.23))) * 43758.5), t = fract(uT * 1.4 + h), l = length(f); g += f / max(l, .05) * uRain * .5 * exp(-pow((l - t * .5) * 16., 2.)) * (1. - t); }
        vec3 N = normalize(vN * vec3(1.6, 1., 1.6) + vec3(g.x, 0., g.y)); if (uIce > .5) N = normalize(vec3(0., 1., 0.) + vec3(w3.x - .5, 0., w3.y - .5) * .05);
        float F = .025 + .975 * pow(1. - max(0., dot(N, V)), 5.); F = min(F, .92);
        vec3 ref = uSky; if (uHasRef > .5) { vec2 uv = vR.xy / vR.w + N.xz * vec2(.16, .1); ref = texture2D(uRef, clamp(uv, .002, .998)).rgb; }
        float body = 1. - exp(-d * (uIce > .5 ? .9 : 1.7)); vec3 deep = uDeep * uLit; vec3 col = deep * (1. + .35 * (n.z - .5));
        float spec = pow(max(0., dot(reflect(-uSun, N), V)), 260.) * 2.2 + pow(max(0., dot(reflect(-uSun, N), V)), 40.) * .12;
        float foam = smoothstep(.75, 1.9, sp + (1. - min(1., d * 5.)) * sp * .5) * smoothstep(.42, .72, n.z + n.w * .25) + smoothstep(.12, .6, length(vN.xz)) * smoothstep(.45, .75, n.z) * smoothstep(.25, .9, sp) * .7;
        float edge = (1. - smoothstep(.0, .05, d)) * .25; foam = clamp(foam + edge * n.w, 0., .9);
        vec3 foamC = mix(uSky, uSunC, .45) * .95 * uLit + .05;
        float al = max(body * .93, F); vec3 c = mix(col, ref, F) / 1.; c = mix(c, foamC, foam); al = max(al, foam); c += uSunC * spec * uLit * (1. - uIce * .6); al = max(al, min(1., spec));
        c += uSky * ringLight * .14; al = max(al, ringLight * .1);
        if (uIce > .5) { // black ice you can see through, white cracks, frost creeping in from the banks
          vec2 wob = (n.zw - .5) * .12; float e1 = shard(vP.xz * .13 + wob * .5), e2 = shard(vP.xz * .47 + 7. + wob); float cr = smoothstep(.007, .0, e1) * .85 + smoothstep(.05, .0, e1) * .16 + smoothstep(.012, .0, e2) * .28 * smoothstep(.45, .62, w2.z), fr = smoothstep(.75, .15, d + (n.z - .5) * .5) + smoothstep(.62, .8, tx(vP.xz * .05).z) * .65; vec3 wh = vec3(.75, .83, .92) * uLit * 1.1;
          float hole = smoothstep(1.4, 6., length(vP.xz - uMe.xz)); cr *= .3 + .7 * hole; fr *= hole; c = mix(vec3(.015, .05, .07) * uLit + ref * F, wh, clamp(cr + fr, 0., .95)); al = clamp(max(mix(.08, .42, hole), max(F, cr + fr)), 0., 1.); }
        if (uListen > .01) { // what a beaver hears
          float st = smoothstep(.56, .7, mix(tx(vP.xz * vec2(.5) - fl * a * 1.6).z, tx(vP.xz * vec2(.5) - fl * b * 1.6 + .37).z, k)) * smoothstep(.04, .5, sp); c = mix(c, c * .35 + vec3(.25, .75, .85) * st, uListen); al = mix(al, max(al, st), uListen);
          for (int i = 0; i < 7; i++) { vec4 L = uLeaks[i]; if (L.w <= 0.) continue; float l = length(vP.xz - L.xy), t = fract(uT * .8 + float(i) * .37), R = t * (1.2 + 3.5 * L.w); float e = exp(-pow((l - R) * 4., 2.)) * (1. - t); c += vec3(1., .72, .25) * e * 1.6 * uListen; al = max(al, e * uListen); } }
        float fog = 1. - exp(-pow(dist * uFog, 2.)); c = mix(c, uFogC, fog); al = mix(al, 1., fog * .6);
        gl_FragColor = vec4(c, al); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    m.fragmentShader = m.fragmentShader.replace('gl_FragColor = vec4(c, al); #include', 'gl_FragColor = vec4(c, al);\n#include');
    this.water = new THREE.Mesh(g, m); this.water.frustumCulled = false; this.water.renderOrder = 2; this.scene.add(this.water);
  }
  ring(x, y, a) { this.rings[this.ri].set(x, y, 0, a); this.ri = (this.ri + 1) % this.rings.length; }
  // hand this moment's water to the shaders; the surface runs on a little way under the banks so the edge is clean
  fill(all) {
    const { bed, dam, d, qx, qy, sx, sy } = this.w.water, D = this.data, HH = this.HH, ice = this.wu.uIce.value > 0.5;
    const W = this.w.water; if (all || !this.once) { this.once = true; for (let k = 0; k < N; k++) { D[k * 4] = bed[k] - 0.25; D[k * 4 + 1] = -0.25; } }
    for (let j = 1; j < NY - 1; j++) for (let i = Math.max(1, W.a0[j] - 1), e = Math.min(NX - 2, W.a1[j] + 1); i <= e; i++) {
      const k = j * NX + i, h = d[k], T = bed[k] + dam[k] * 0.6, o = k * 4; let H = bed[k] + h, free = H > bed[k] + dam[k] || dam[k] < 0.03;
      if (h < 0.01 || !free) { let s = 0, n = 0; for (const m of [k - 1, k + 1, k - NX, k + NX, k - NX - 1, k - NX + 1, k + NX - 1, k + NX + 1]) if (d[m] > 0.01 && dam[m] < 0.03) { s += bed[m] + d[m]; n++; } H = n ? s / n : (h > 0.01 ? H : bed[k] - 0.25); if (n && H > T + 0.3 && h < 0.01) H = T - 0.02; }
      const dd = Math.max(0.16, h), u = (qx[k] + qx[k - 1] + sx[k] + sx[k - 1]) / 2 / dd, v = (qy[k] + qy[k - NX] + sy[k] + sy[k - NX]) / 2 / dd;
      D[o] = H; D[o + 1] = H - T; D[o + 2] = u; D[o + 3] = v;
    }
    this.tex.needsUpdate = true; if (this.dirty) { this.dirty = false; this.mound(); }
  }
  // draw the world upside down for the reflection
  reflect(renderer, scene, cam, h, hide) {
    const vc = this.vc || (this.vc = new THREE.PerspectiveCamera()); const pos = cam.position.clone(), dir = new THREE.Vector3(); cam.getWorldDirection(dir); if (pos.y < h) { this.wu.uHasRef.value = 0; return; } this.wu.uHasRef.value = 1;
    vc.position.set(pos.x, 2 * h - pos.y, pos.z); vc.up.set(0, 1, 0).applyQuaternion(cam.quaternion); vc.up.y *= -1; const t = pos.clone().add(dir); t.y = 2 * h - t.y; vc.lookAt(t); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    this.wu.uRM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    const vis = [this.water, ...hide].map((o) => [o, o.visible]); vis.forEach(([o]) => { o.visible = false; });
    const cp = renderer.clippingPlanes, sh = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping; renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -h + 0.04)]; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene, vc); renderer.setRenderTarget(null); renderer.clippingPlanes = cp; renderer.shadowMap.autoUpdate = sh; renderer.toneMapping = tm; vis.forEach(([o, v]) => { o.visible = v; });
  }
}
