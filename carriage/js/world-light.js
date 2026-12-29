// Carriage: the light and the weather outside: the sun or moon, the light from the sky, haze, cloud shadows, rain and snow.
// (What the weather is doing is decided in weather.js, and the sky itself is painted in sky.js. Here it's all worked out for the
// hour, each frame, from the light measured in the sky photographs.)
// makeLight() is called once by world.js, with:
//   scene, world   where the lamps go; the group of everything outside, for the rain
//   SKY, sky       the sky photographs and what was measured in them; the dome they're painted on
//   state          world.js's: travel is read; sunDir, lightL and wx are kept up to date in it
//   NIGHT, shadeK  uniforms to set: lit windows and lamps (world-scenery.js), the trees' shade (world-plants.js)
// It gives back:
//   sun, hemi, fog      as they're added to the scene
//   precip, precip2     the rain or snow on each side of the train
//   SS                  the hour's light, from skyState() in sky.js: the same object always (A, B, w: which photographs, and the mix)
//   update(dt, t, opts) each frame: opts is what main.js hands world.update()
//   dim(inside)         each frame after that: takes the daylight away for a tunnel (inside: 0 to 1)
import * as THREE from '../vendor/three.module.js';
import { SKY_U, skyState } from './sky.js';
import { makeNoise, makePrecip } from './weather.js';
import { CX } from './train-measure.js';
import { LEG } from './world-line.js';

const K = (n) => (n * 2 * Math.PI) / LEG;

export function makeLight({ scene, world, SKY, sky, state, NIGHT, shadeK }) {
  // ---- weather: the shared noise (cloud shadows, puddles) and the rain or snow going past ----
  const NOISE = makeNoise(); SKY_U.tNoise.value = NOISE.tex; SKY_U.cloudTex.value = SKY.clouds;
  const precip = makePrecip(); world.add(precip.mesh);
  // the same rain on the corridor side of the train
  const precip2 = new THREE.Mesh(precip.mesh.geometry, precip.mesh.material); precip2.frustumCulled = false; precip2.renderOrder = 5;
  precip2.scale.x = -1; precip2.position.x = 2 * CX; world.add(precip2);

  // ---- lights outside ----
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -3.4; sc.right = 3.4; sc.top = 3.4; sc.bottom = -3.4; sc.near = 0.5; sc.far = 30;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  scene.add(sun); scene.add(sun.target);
  const hemi = new THREE.HemisphereLight(0x8fb0e0, 0x3a3020, 0.4); scene.add(hemi);
  // a token fog: the outdoor materials replace it with the photo haze, indoors it is negligible
  const fog = new THREE.FogExp2(0x9ab0c8, 0.00002); scene.fog = fog;

  const sunDir = state.sunDir, moonDir = new THREE.Vector3(), tmpCol = new THREE.Color(), SS = {};
  let sunI = 0, csHere = 1;                   // how bright the sun or moon is; how much of it gets past the clouds, where the train is
  function update(dt, t, opts) {
    // which photographs, and the light they measured
    const hrs = ((opts.hours % 24) + 24) % 24;
    skyState(SKY, hrs, SS);
    SKY_U.skyA.value = SKY.tex[SS.A]; SKY_U.skyB.value = SKY.tex[SS.B]; SKY_U.skyMix.value = SS.w;
    SKY_U.skyMul.value.set(SS.mulA, SS.mulB);
    // the sun's bearing: the hour sets it, and the line's slow curves swing it round the carriage
    const heading = Math.sin(state.travel * K(2) * 1) * 0.9 + Math.sin(t * 0.004) * 0.4;
    const az = (hrs / 24) * Math.PI * 2 + heading + 2.1;
    const elev = SS.elev;
    sunDir.set(Math.cos(az) * Math.cos(elev), Math.sin(elev), Math.sin(az) * Math.cos(elev));
    NIGHT.lampT.value = t;
    NIGHT.nightK.value = 1 - THREE.MathUtils.smoothstep(sunDir.y, -0.03, 0.1); NIGHT.awakeK.value = 0.12 + 0.88 * THREE.MathUtils.smoothstep(sunDir.y, -0.6, -0.15);
    // turn each photo so its sun (or, at night, its moon: opposite the sun) lies where ours is
    const rotFor = (k) => k === 'night' ? az + Math.PI - SKY.info.night.moon.az : az - SKY.info[k].az;
    SKY_U.skyRot.value.set(rotFor(SS.A), rotFor(SS.B));
    const me = SKY.info.night.moon.elev, maz = az + Math.PI;
    moonDir.set(Math.cos(maz) * Math.cos(me), Math.sin(me), Math.sin(maz) * Math.cos(me));
    const vis = THREE.MathUtils.smoothstep(sunDir.y, -0.01, 0.02), sunY = Math.max(0, sunDir.y);

    // ---- the weather over it all ----
    const wx = opts.wx, v = wx.v, ss = THREE.MathUtils.smoothstep;
    SKY_U.cover.value = v.cover; SKY_U.ovc.value = v.ovc; SKY_U.ovcThick.value = v.thick;
    SKY_U.cloudRot.value = heading + wx.drift;
    // how much sun gets through: a thickening overcast takes it first, fog too
    const sunT = Math.pow(1 - v.ovc, 1.6) * (1 - 0.8 * v.fog);
    // light on level ground under the clear sky, and what an overcast lets through of it (greyed)
    const Eh = [0, 1, 2].map((j) => SS.sun[j] * sunY * vis + SS.sky[j]), EhL = SS.lum(Eh);
    const ovT = THREE.MathUtils.lerp(0.34, 0.15, v.thick);
    const Eov = Eh.map((x) => (x + (EhL - x) * 0.55) * ovT + 0.00025);
    Eov[0] *= 1 - 0.04 * v.rain; Eov[2] *= 1 + 0.05 * v.rain;
    SKY_U.cloudSun.value.setRGB(SS.sun[0] * vis, SS.sun[1] * vis, SS.sun[2] * vis);
    SKY_U.cloudAmb.value.setRGB(SS.sky[0], SS.sky[1], SS.sky[2]).multiplyScalar(1 / Math.PI);
    SKY_U.ovcCol.value.setRGB(Eov[0], Eov[1], Eov[2]).multiplyScalar(1.05 / Math.PI * (1 + 0.45 * v.rain * (0.3 + 0.7 * v.thick) * ss(sunDir.y, -0.05, 0.25)));      // (rain clouds, as a camera set for the land beneath them has them)
    // the sky's light on things: the clear sky's, the overcast's, and in fog the sun's, scattered
    const skyIrr = [0, 1, 2].map((j) => SS.sky[j] * (1 - v.ovc) + Eov[j] * v.ovc + SS.sun[j] * sunY * vis * (1 - v.ovc) * v.fog * 0.45);
    // cloud shadows running over the fields; the same pattern read here, where the train is
    const csAmt = 0.82 * ss(v.cover, 0.12, 0.5) * Math.pow(1 - v.ovc, 2) * (1 - v.fog) * vis;
    const csTh = NOISE.cut(v.cover * 0.45);
    SKY_U.csAmt.value = csAmt; SKY_U.csTh.value = csTh; SKY_U.csShift.value.copy(wx.cs); SKY_U.wTravel.value = state.travel;
    const pz = state.travel + (opts.pz || 0);
    const nHere = NOISE.sample(wx.cs.x, pz / 1638.4 + wx.cs.y) * 0.68 + NOISE.sample(wx.cs.x * 2.3 + 0.37, pz / 630.15 + wx.cs.y * 2.3 + 0.37) * 0.32;
    csHere = 1 - csAmt * ss(nHere, csTh, csTh + 0.09);
    SKY_U.csHere.value = csHere;
    SKY_U.wetK.value = wx.wet; SKY_U.snowK.value = wx.snowCover;

    // in the rain, and when the sun's low, a photographer lets the sky go pale to keep the land in the picture; so does the eye. The land (not
    // the room: that keeps its own light) gets that much more of the sky's light. By night it's as dark as it is
    const day = ss(sunDir.y, -0.2, 0.0), low = day * (1 - ss(sunDir.y, 0.1, 0.5));
    const lift = 1 + ((1 + (0.95 + 0.6 * v.rain) * v.ovc * day * (0.35 + 0.65 * v.thick)) * (1 + 1.1 * low) - 1) * (1 - 0.85 * wx.snowCover) * (1 - 0.6 * v.fog * (1 - v.rain));
    // under a clear sky at the end of the day, the glow round the sun warms it
    const glow = low * (1 - ss(sunDir.y, 0.15, 0.4)) * (1 - v.ovc) * (1 - v.fog); SKY_U.lift.value.set(lift * (1 + 0.24 * glow), lift, lift * (1 - 0.3 * glow));

    // direct light: the sun's measured irradiance, or moonlight at night
    const sunL = SS.lum(SS.sun);
    const moonI = 0.05 * SS.moon * sunT;
    if (sunL * vis * sunT > moonI) {
      sunI = sunL * vis * sunT; sun.color.setRGB(SS.sun[0] / sunL, SS.sun[1] / sunL, SS.sun[2] / sunL);
      sun.position.copy(opts.anchor).addScaledVector(sunDir, 12);
    } else {
      sunI = moonI; sun.color.setRGB(0.62, 0.72, 1.0);
      sun.position.copy(opts.anchor).addScaledVector(moonDir, 12);
    }
    sun.target.position.copy(opts.anchor);
    // the sun's shadow box: tight round the compartment, wider elsewhere in the train
    if (opts.shadowR && opts.shadowR !== sc.right) { sc.left = sc.bottom = -opts.shadowR; sc.right = sc.top = opts.shadowR; sc.updateProjectionMatrix(); }
    SKY_U.ovcCol.value.multiplyScalar(1 + 1.3 * low);         // (and a grey evening's clouds with it)
    SKY_U.sunDirW.value.copy(sunDir);
    SKY_U.sunColW.value.setRGB(SS.sun[0], SS.sun[1], SS.sun[2]).multiplyScalar(vis * sunT);
    sky.material.uniforms.sunVis.value = vis;
    // the sky's light from above, and what the fields (or the snow) throw back up from below
    const skyL = Math.max(1e-5, SS.lum(skyIrr));
    hemi.color.setRGB(skyIrr[0] / skyL, skyIrr[1] / skyL, skyIrr[2] / skyL);
    const sunHere = sunY * sunI * (0.5 + 0.5 * csHere);
    const up = sunHere + skyL;
    state.lightL = up;   // how much light falls on the fields (main.js sets the exposure from it)
    hemi.groundColor.setRGB(0.11, 0.1, 0.06).lerp(tmpCol.setRGB(0.55, 0.56, 0.6), wx.snowCover * 0.8).multiplyScalar(up / skyL);
    hemi.intensity = skyL;
    shadeK.value = THREE.MathUtils.lerp(1, skyL / (skyL + sunY * sunI * csHere + 1e-4) * 0.75 + 0.25, ss(sunDir.y, 0.02, 0.08));
    // the fog colour stands for "the sky by the horizon" (used by the room's reflections)
    const hz = (k) => {
      const b = SKY.info[k].horizon; const c = [0, 0, 0];
      for (const x of b) for (let j = 0; j < 3; j++) c[j] += x[j] / b.length;
      return c.map((x) => x * SKY.info[k].K);
    };
    const ha = hz(SS.A), hb = hz(SS.B);
    fog.color.setRGB(...ha.map((x, j) => THREE.MathUtils.lerp(THREE.MathUtils.lerp(x, hb[j], SS.w), Eov[j] / Math.PI * 0.85, v.ovc)));
    // haze thickens under cloud, in rain and snow, and closes right in in fog; mist lies in the fields
    SKY_U.hazeDens.value = 0.00016 * (1 + 3 * v.ovc) + v.fog * 0.0045 + v.rain * 0.0011 + v.snow * 0.0018;
    SKY_U.fogK.value = v.fog;
    SKY_U.mistD.value = wx.mist * 0.026;
    const lit = [0, 1, 2].map((j) => (skyIrr[j] + SS.sun[j] * sunY * vis * sunT) / Math.PI * 0.85);
    SKY_U.mistCol.value.setRGB(...lit).multiplyScalar(1.15);
    // rain shows the bright sky in each drop; a flake is lit like snow on the ground
    precip.update(dt, t, wx, opts.speed, v.snow > v.rain ? tmpCol.setRGB(...lit) : tmpCol.copy(fog.color).multiplyScalar(1.4));
    precip.mesh.position.z = precip2.position.z = opts.pz || 0;
    state.wx = wx;
  }
  function dim(inside) {
    // in a tunnel the daylight is cut off almost entirely
    sun.intensity = sunI * csHere * (1 - inside);
    SKY_U.hazeDark.value = inside;
    shadeK.value = THREE.MathUtils.lerp(shadeK.value, 1, inside);
    hemi.intensity *= 1 - inside * 0.97;
    sky.visible = inside < 0.999;
  }
  return { sun, hemi, fog, precip, precip2, SS, update, dim };
}
