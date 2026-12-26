// Carriage: the sky is a set of real photographs of one place across a day (Poly Haven's Qwantani
// "pure sky" series, CC0), blended by the hour. Each photo was measured offline (carriage-dev/sky.py):
// where its sun is, how much light the sun and the sky give, so the lights here follow the photo.
// The same photos colour the haze on everything far away (aerial perspective).
import * as THREE from '../vendor/three.module.js';

export async function loadSky(base = 'sky/') {
  const loader = new THREE.TextureLoader();
  const tex = {};
  // (everything's asked for at once, the clouds without waiting to hear what the photos are called)
  const facts = fetch(base + 'sky.json').then((r) => r.json());
  // the cloud map (weather): shapes and relief, not colours, so it is read as plain data
  const cloudMap = new Promise((ok, bad) => loader.load(base + 'clouds.jpg', (t) => {
    t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; ok(t);
  }, undefined, bad));
  const photos = facts.then((info) => Promise.all(Object.keys(info).map((k) => new Promise((ok, bad) => loader.load(base + k + '.jpg', (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; tex[k] = t; ok();
  }, undefined, bad)))));
  const [info, clouds] = await Promise.all([facts, cloudMap, photos]);
  const keys = Object.keys(info).sort((a, b) => info[a].hour - info[b].hour);
  return { info, keys, tex, clouds };
}

// shared by the sky dome and by every outdoor material's haze, clouds and weather
export const SKY_U = {
  skyA: { value: null }, skyB: { value: null }, skyRot: { value: new THREE.Vector2() }, skyMul: { value: new THREE.Vector2(1, 1) },
  skyMix: { value: 0 }, skyBelow: { value: 12 * Math.PI / 180 }, sunDirW: { value: new THREE.Vector3(0, 1, 0) },
  sunColW: { value: new THREE.Color() }, hazeDens: { value: 0.00016 }, hazeFar: { value: 1 }, hazeDark: { value: 0 },
  // weather (weather.js sets these): the cloud map, how much of it shows, the light the clouds get
  cloudTex: { value: null }, cloudRot: { value: 0 }, cover: { value: 0 }, ovc: { value: 0 }, ovcThick: { value: 0 },
  cloudSun: { value: new THREE.Color() }, cloudAmb: { value: new THREE.Color() }, ovcCol: { value: new THREE.Color() },
  fogK: { value: 0 }, mistD: { value: 0 }, mistCol: { value: new THREE.Color() },
  // cloud shadows on the ground, wet ground, lying snow
  tNoise: { value: null }, wTravel: { value: 0 }, csAmt: { value: 0 }, csTh: { value: 1 }, csShift: { value: new THREE.Vector2() }, csHere: { value: 1 },
  wetK: { value: 0 }, snowK: { value: 0 }, waveT: { value: 0 },
};
const SKY_GLSL = `
uniform sampler2D skyA, skyB, cloudTex, tNoise; uniform vec2 skyRot, skyMul; uniform float skyMix, skyBelow;
uniform vec3 sunDirW, sunColW; uniform float hazeDens, hazeFar, hazeDark;
uniform float cloudRot, cover, ovc, ovcThick, fogK, mistD; uniform vec3 cloudSun, cloudAmb, ovcCol, mistCol;
uniform float waveT, wTravel, csAmt, csTh, csHere, wetK, snowK; uniform vec2 csShift;
vec2 skyUv(vec3 d, float rot){
  float el = asin(clamp(d.y, -1.0, 1.0));
  float az = atan(d.z, d.x) - rot;
  float v = (1.5707963 - el) / (1.5707963 + skyBelow);
  return vec2(az / 6.2831853 + 0.5, 1.0 - clamp(v, 0.0, 0.999));
}
vec3 skyClear(vec3 d, float lod){
  vec2 ua = skyUv(d, skyRot.x), ub = skyUv(d, skyRot.y);
  vec3 a = textureLod(skyA, vec2(fract(ua.x), ua.y), lod).rgb * skyMul.x;
  vec3 b = textureLod(skyB, vec2(fract(ub.x), ub.y), lod).rgb * skyMul.y;
  return mix(a, b, skyMix);
}
// the clouds over a clear photo. Their shapes come from photos (cumulus from one, the texture of an
// overcast sky from another); their light is worked out here from the hour, so a cloud at sunset is lit
// by the sunset. Cumulus: bright where the sun is on it, a silver edge toward the sun, dark bellies.
vec3 cloudsOver(vec3 c, vec3 d, vec3 cm){
  float g = max(dot(d, sunDirW), 0.0);
  float ca = smoothstep(1.0 - cover * 1.05, 1.35 - cover * 1.05, cm.r);
  float sh = clamp(cm.g * 2.0, 0.0, 2.0);
  vec3 lit = cloudSun * 0.2 * mix(0.3, 1.3, clamp((sh - 0.45) / 1.1, 0.0, 1.0)) * (1.0 + (pow(g, 10.0) * 3.0 + pow(g, 60.0) * 6.0) * (1.0 - cm.r))
           + cloudAmb * (0.75 + 0.35 * sh);
  lit *= 1.0 - 0.7 * ovc;
  c = mix(c, lit, ca);
  // the overcast: brighter overhead than at the horizon, its own texture, and a pale patch where the sun is
  vec3 ov = ovcCol * (0.55 + 0.9 * max(d.y, 0.0)) * (0.72 + 0.56 * cm.b)
          + cloudSun * (pow(g, 5.0) * 0.035 + pow(g, 40.0) * 0.22) * (1.0 - ovcThick);
  return mix(c, ov, ovc);
}
vec3 skyAt(vec3 d, float lod){
  vec2 uc = skyUv(d, cloudRot);
  return cloudsOver(skyClear(d, lod), d, textureLod(cloudTex, vec2(fract(uc.x), uc.y), lod).rgb);
}
// the colour of the air in a direction: the sky just above the horizon, blurred, plus a brighter
// patch toward the sun (light scattered forward by haze)
vec3 hazeCol(vec3 d){
  vec3 h = normalize(vec3(d.x, clamp(d.y, 0.035, 0.25), d.z));
  vec3 c = skyAt(h, 6.0);
  float g = max(dot(normalize(vec3(d.x, max(d.y, 0.0), d.z)), sunDirW), 0.0);
  c += sunColW * (pow(g, 6.0) * 0.08 + pow(g, 40.0) * 0.12) * (1.0 + fogK * 2.0);
  return c;
}
vec3 applyHaze(vec3 col, vec3 dirW, float dist, float hW){
  // denser near the ground, thinner up the mountains (fog lies lower still)
  float dens = hazeDens * exp(-max(hW, 0.0) / mix(900.0, 300.0, fogK));
  float T = exp(-dist * dens);
  T *= 1.0 - smoothstep(3600.0, 5800.0, dist) * hazeFar;   // the far edge of the world melts into the sky
  col = mix(hazeCol(dirW) * (1.0 - hazeDark), col, T);
  // mist lying in the fields: a layer thickest at the ground, gone a few tens of metres up
  if (mistD > 0.0) {
    float y0 = -1.6, Hm = 9.0, yc = cameraPosition.y - y0, yp = hW - y0;
    float ec = exp(-max(yc, 0.0) / Hm), ep = exp(-max(yp, 0.0) / Hm);
    float tau = abs(yp - yc) < 0.05 ? mistD * dist * ec : mistD * Hm * dist * (ec - ep) / (yp - yc);
    col = mix(mistCol * (1.0 - hazeDark), col, exp(-max(tau, 0.0)));
  }
  return col;
}
// how much of the sun gets through the clouds here (1 = all of it), relative to where the train is now:
// the sunlight itself is already set for the train's spot
float cloudLit(vec2 pg){
  if (csAmt <= 0.0) return 1.0;
  float n = texture2D(tNoise, pg / 1638.4 + csShift).r * 0.68 + texture2D(tNoise, pg / 630.15 + csShift * 2.3 + 0.37).r * 0.32;
  float here = 1.0 - csAmt * smoothstep(csTh, csTh + 0.09, n);
  return here / max(csHere, 0.04);
}`;

// outdoor materials whose shaders come out word for word the same share one program. Each different wording gets a number
const wordings = new Map();
const numberOf = (words) => { if (!wordings.has(words)) wordings.set(words, wordings.size); return wordings.get(words); };

// patch a lit material so its fog is the haze above (needs vViewPosition, so Standard/Lambert/Phong);
// it also takes the weather: cloud shadows, snow lying on what faces up, wet ground.
// A material with a patch of its own says what's in it in userData.patch (all the text that can differ), or it gets a program
// to itself. Anything else in userData that changes the text below has to be in the list the number is made from
export function hazy(mat) {
  if (mat.userData.hazy) return mat;   // a material shared by several meshes is patched once
  mat.userData.hazy = true;
  const ud = mat.userData, prev = mat.onBeforeCompile, patch = Object.hasOwn(mat, 'onBeforeCompile') ? ud.patch || mat.uuid : 'none';
  const key = 'hazy' + numberOf([ud.noSnow, ud.snowLo, ud.snowHi, ud.snowMax, ud.matte, ud.wets, ud.ground, ud.water, patch].join('|'));
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, SKY_U);
    const wpos = `vec3 vdirW = transpose(mat3(viewMatrix)) * (-vViewPosition); vec3 posW = cameraPosition + vdirW; vec2 pG = vec2(posW.x, posW.z + wTravel);`;
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + SKY_GLSL);
    // snow settles on whatever faces the sky (roofs, tops of hedges and trees, the ballast)
    if (!ud.noSnow) f = f.replace('#include <lights_physical_fragment>', `{
        ${wpos}
        float upk = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
        float sn = snowK * smoothstep(${ud.snowLo || '0.25'}, ${ud.snowHi || '0.7'}, upk + (texture2D(tNoise, pG / 6.0).r - 0.5) * 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.8, 0.84), sn * ${ud.snowMax || '0.92'});
      }
      #include <lights_physical_fragment>`);
    f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        ${wpos}
        float cl = cloudLit(pG);
        reflectedLight.directDiffuse *= cl; reflectedLight.directSpecular *= cl;
        ${ud.matte !== undefined ? `reflectedLight.directSpecular *= ${ud.matte.toFixed(3)};` : ''}
        ${ud.wets ? `float wd = 1.0 - ${ud.wets.toFixed(2)} * wetK * (1.0 - snowK);
          reflectedLight.directDiffuse *= wd; reflectedLight.indirectDiffuse *= wd;` : ''}
      }`);
    f = f.replace('#include <fog_fragment>', `{
        vec3 vdir = transpose(mat3(viewMatrix)) * (-vViewPosition);
        float dd = length(vdir); vec3 dW = vdir / max(dd, 1e-4);
        ${ud.ground ? `// wet ground: a sheen of sky, and puddles that mirror it
        if (wetK > 0.0) { vec3 posW = cameraPosition + vdir; vec2 pG = vec2(posW.x, posW.z + wTravel);
          float pud = smoothstep(0.73, 0.78, texture2D(tNoise, pG / 11.0).r * 0.62 + texture2D(tNoise, pG / 2.6 + 0.5).r * 0.38);
          float fr = 0.02 + 0.98 * pow(1.0 - clamp(-dW.y, 0.0, 1.0), 5.0);
          vec3 rf = skyAt(reflect(dW, vec3(0.0, 1.0, 0.0)), mix(4.5, 1.5, pud));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, rf, fr * wetK * (1.0 - snowK) * mix(${ud.ground === 'ballast' ? '0.25' : '0.08'}, 0.55, pud)); }` : ''}
        ${ud.water ? `// lakes, rivers and the sea (world.js says where): the sky in them, broken up by ripples, and the sun's track
        if (isWater > 0.01) { vec3 posW = cameraPosition + vdir; vec2 pG = vec2(posW.x, posW.z + wTravel);
          vec2 rp = vec2(texture2D(tNoise, pG / 9.0 + waveT * vec2(0.021, 0.013)).r - texture2D(tNoise, pG / 7.0 - waveT * vec2(0.012, 0.024) + 0.4).r, texture2D(tNoise, pG / 41.0 + waveT * vec2(0.006, -0.004)).r - 0.5);
          vec3 nW = normalize(vec3(rp.x * 0.16 + rp.y * 0.05, 1.0, rp.y * 0.12 - rp.x * 0.07)); vec3 rd = reflect(dW, nW); rd.y = abs(rd.y);
          float fr = 0.03 + 0.97 * pow(1.0 - clamp(dot(-dW, nW), 0.0, 1.0), 5.0); vec3 rf = skyAt(rd, 3.0) + sunColW * pow(max(dot(rd, sunDirW), 0.0), 500.0) * 9.0;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(gl_FragColor.rgb, rf, fr), isWater); }` : ''}
        gl_FragColor.rgb = applyHaze(gl_FragColor.rgb, dW, dd, cameraPosition.y + dW.y * dd);
      }`);
    sh.fragmentShader = f;
  };
  mat.fog = true;
  mat.customProgramCacheKey = () => key;
  return mat;
}

export function makeSkyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { ...SKY_U, sunVis: { value: 1 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz); vec4 p = projectionMatrix * viewMatrix * vec4((modelMatrix * vec4(position, 1.0)).xyz, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `${SKY_GLSL}
      uniform float sunVis; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        // sample with smooth derivatives (the u wrap would otherwise show a seam)
        vec2 ua = skyUv(d, skyRot.x), ub = skyUv(d, skyRot.y), uc = skyUv(d, cloudRot);
        vec2 gx = vec2(dFdx(ua.x), dFdx(ua.y)), gy = vec2(dFdy(ua.x), dFdy(ua.y));
        if (abs(gx.x) > 0.5) gx.x = 0.0; if (abs(gy.x) > 0.5) gy.x = 0.0;
        vec3 a = textureGrad(skyA, vec2(fract(ua.x), ua.y), gx, gy).rgb * skyMul.x;
        vec3 b = textureGrad(skyB, vec2(fract(ub.x), ub.y), gx, gy).rgb * skyMul.y;
        vec3 c = mix(a, b, skyMix);
        // the sun's disc (painted out of the photos; drawn here so it sits exactly where the light comes from)
        float sd = dot(d, sunDirW);
        c += sunColW * smoothstep(0.99996, 0.999975, sd) * 2.2e3 * sunVis;
        c += sunColW * pow(max(sd, 0.0), 900.0) * 6.0 * sunVis;
        if (cover > 0.0 || ovc > 0.0) c = cloudsOver(c, d, textureGrad(cloudTex, vec2(fract(uc.x), uc.y), gx, gy).rgb);
        // below the photo's horizon the ground hides it anyway; keep it the horizon's colour
        if (d.y < -skyBelow) c = hazeCol(d);
        // fog closes the sky in; mist hides the horizon
        if (fogK > 0.0) c = mix(c, hazeCol(d), fogK * (1.0 - smoothstep(0.0, 0.7, d.y) * (1.0 - fogK)));
        if (mistD > 0.0) c = mix(c, mistCol, min(1.0, mistD * 120.0) * (1.0 - smoothstep(-0.02, 0.05, d.y)));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(9000, 64, 32), mat); m.frustumCulled = false;
  // drawn last of the solid things (its depth is the very farthest there is), so only where there's no land in front of it
  m.renderOrder = 10; m.updateMatrix(); m.matrixAutoUpdate = false;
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
  const ia = info[A], ib = info[B];
  const lum = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  // irradiances in game units
  const f = (x, k) => x.map((v) => v * k);
  const sA = f(ia.E_sun, ia.K), sB = f(ib.E_sun, ib.K), kA = f(ia.E_sky, ia.K), kB = f(ib.E_sky, ib.K);
  out.sun = sA.map((v, j) => THREE.MathUtils.lerp(v, sB[j], w));
  out.sky = kA.map((v, j) => THREE.MathUtils.lerp(v, kB[j], w));
  out.mulA = ia.scale * ia.K; out.mulB = ib.scale * ib.K;
  out.moon = A === 'night' || B === 'night' ? (A === 'night' ? 1 - w : w) : 0;
  out.lum = lum;
  return out;
}
