// Carriage: the sky is a set of real photographs of one place across a day (Poly Haven's Qwantani
// "pure sky" series, CC0), blended by the hour. Each photo was measured offline (carriage-dev/sky.py):
// where its sun is, how much light the sun and the sky give, so the lights here follow the photo.
// The same photos colour the haze on everything far away (aerial perspective).
import * as THREE from '../vendor/three.module.js';

export async function loadSky(base = 'sky/') {
  const info = await (await fetch(base + 'sky.json')).json();
  const keys = Object.keys(info).sort((a, b) => info[a].hour - info[b].hour);
  const loader = new THREE.TextureLoader();
  const tex = {};
  await Promise.all(keys.map((k) => new Promise((ok, bad) => loader.load(base + k + '.jpg', (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; tex[k] = t; ok();
  }, undefined, bad))));
  return { info, keys, tex };
}

// shared by the sky dome and by every outdoor material's haze
export const SKY_U = {
  skyA: { value: null }, skyB: { value: null }, skyRot: { value: new THREE.Vector2() }, skyMul: { value: new THREE.Vector2(1, 1) },
  skyMix: { value: 0 }, skyBelow: { value: 12 * Math.PI / 180 }, sunDirW: { value: new THREE.Vector3(0, 1, 0) },
  sunColW: { value: new THREE.Color() }, hazeDens: { value: 0.00016 }, hazeFar: { value: 1 }, hazeDark: { value: 0 },
};
export const SKY_GLSL = `
uniform sampler2D skyA, skyB; uniform vec2 skyRot, skyMul; uniform float skyMix, skyBelow;
uniform vec3 sunDirW, sunColW; uniform float hazeDens, hazeFar, hazeDark;
vec2 skyUv(vec3 d, float rot){
  float el = asin(clamp(d.y, -1.0, 1.0));
  float az = atan(d.z, d.x) - rot;
  float v = (1.5707963 - el) / (1.5707963 + skyBelow);
  return vec2(az / 6.2831853 + 0.5, 1.0 - clamp(v, 0.0, 0.999));
}
vec3 skyAt(vec3 d, float lod){
  vec2 ua = skyUv(d, skyRot.x), ub = skyUv(d, skyRot.y);
  vec3 a = textureLod(skyA, vec2(fract(ua.x), ua.y), lod).rgb * skyMul.x;
  vec3 b = textureLod(skyB, vec2(fract(ub.x), ub.y), lod).rgb * skyMul.y;
  return mix(a, b, skyMix);
}
// the colour of the air in a direction: the sky just above the horizon, blurred, plus a brighter
// patch toward the sun (light scattered forward by haze)
vec3 hazeCol(vec3 d){
  vec3 h = normalize(vec3(d.x, clamp(d.y, 0.035, 0.25), d.z));
  vec3 c = skyAt(h, 6.0);
  float g = max(dot(normalize(vec3(d.x, max(d.y, 0.0), d.z)), sunDirW), 0.0);
  c += sunColW * (pow(g, 6.0) * 0.08 + pow(g, 40.0) * 0.12);
  return c;
}
vec3 applyHaze(vec3 col, vec3 dirW, float dist, float hW){
  // denser near the ground, thinner up the mountains
  float dens = hazeDens * exp(-max(hW, 0.0) / 900.0);
  float T = exp(-dist * dens);
  T *= 1.0 - smoothstep(3600.0, 5800.0, dist) * hazeFar;   // the far edge of the world melts into the sky
  return mix(hazeCol(dirW) * (1.0 - hazeDark), col, T);
}`;

// patch a lit material so its fog is the haze above (needs vViewPosition, so Standard/Lambert/Phong)
export function hazy(mat) {
  if (mat.userData.hazy) return mat;   // a material shared by several meshes is patched once
  mat.userData.hazy = true;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, SKY_U);
    // grass, leaves and soil scatter light in every direction: they don't take on the glassy sheen a
    // smooth surface gets at a low angle, which would grey a whole field over
    if (mat.userData.matte !== undefined) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directSpecular *= ${mat.userData.matte.toFixed(3)};`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + SKY_GLSL)
      .replace('#include <fog_fragment>', `{
        vec3 vdir = transpose(mat3(viewMatrix)) * (-vViewPosition);
        float dd = length(vdir); vec3 dW = vdir / max(dd, 1e-4);
        gl_FragColor.rgb = applyHaze(gl_FragColor.rgb, dW, dd, cameraPosition.y + dW.y * dd);
      }`);
  };
  mat.fog = true;
  mat.customProgramCacheKey = () => 'hazy' + mat.uuid;
  return mat;
}

export function makeSkyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { ...SKY_U, sunVis: { value: 1 }, moonDir: { value: new THREE.Vector3(0, -1, 0) } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz); vec4 p = projectionMatrix * viewMatrix * vec4((modelMatrix * vec4(position, 1.0)).xyz, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `${SKY_GLSL}
      uniform float sunVis; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        // sample with smooth derivatives (the u wrap would otherwise show a seam)
        vec2 ua = skyUv(d, skyRot.x), ub = skyUv(d, skyRot.y);
        vec2 gx = vec2(dFdx(ua.x), dFdx(ua.y)), gy = vec2(dFdy(ua.x), dFdy(ua.y));
        if (abs(gx.x) > 0.5) gx.x = 0.0; if (abs(gy.x) > 0.5) gy.x = 0.0;
        vec3 a = textureGrad(skyA, vec2(fract(ua.x), ua.y), gx, gy).rgb * skyMul.x;
        vec3 b = textureGrad(skyB, vec2(fract(ub.x), ub.y), gx, gy).rgb * skyMul.y;
        vec3 c = mix(a, b, skyMix);
        // the sun's disc (painted out of the photos; drawn here so it sits exactly where the light comes from)
        float sd = dot(d, sunDirW);
        c += sunColW * smoothstep(0.99996, 0.999975, sd) * 2.2e3 * sunVis;
        c += sunColW * pow(max(sd, 0.0), 900.0) * 6.0 * sunVis;
        // below the photo's horizon the ground hides it anyway; keep it the horizon's colour
        if (d.y < -skyBelow) c = hazeCol(d);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(9000, 64, 32), mat); m.frustumCulled = false; m.renderOrder = -10;
  return m;
}

// where in the day are we: which two photos, how far between, and the light they imply
export function skyState(sky, hours, out) {
  const { info, keys } = sky;
  const n = keys.length;
  let i = n - 1;
  for (let k = 0; k < n; k++) if (info[keys[k]].hour <= hours) i = k;
  const A = keys[i], B = keys[(i + 1) % n];
  let hA = info[A].hour, hB = info[B].hour; let h = hours;
  if (hB <= hA) { hB += 24; if (h < hA) h += 24; }
  // the night photo holds for most of the night, then gives way to dawn
  const hold = A === 'night' ? 6.0 : 0;
  const w = THREE.MathUtils.smoothstep(h, hA + hold, hB);
  out.A = A; out.B = B; out.w = w;
  out.elev = THREE.MathUtils.lerp(info[A].elev, info[B].elev, w);
  out.azA = info[A].az; out.azB = info[B].az;
  const ia = info[A], ib = info[B];
  const lum = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  // irradiances in game units
  const f = (x, k) => x.map((v) => v * k);
  const sA = f(ia.E_sun, ia.K), sB = f(ib.E_sun, ib.K), kA = f(ia.E_sky, ia.K), kB = f(ib.E_sky, ib.K);
  out.sun = sA.map((v, j) => THREE.MathUtils.lerp(v, sB[j], w));
  out.sky = kA.map((v, j) => THREE.MathUtils.lerp(v, kB[j], w));
  out.mulA = ia.scale * ia.K; out.mulB = ib.scale * ib.K;
  out.moon = A === 'night' || B === 'night' ? (A === 'night' ? 1 - w : w) : 0;
  out.moonInfo = info.night.moon;
  out.lum = lum;
  return out;
}
