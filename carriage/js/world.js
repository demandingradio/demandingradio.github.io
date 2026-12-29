// Carriage: the world outside the window. The train stands still; the world slides past along -z.
// buildWorld() puts it together, once, and hands main.js its update() (each frame) and see() (just before each drawing).
// The parts, each in a file of its own:
//   world-ground.js    the land itself, and how it's painted     world-track.js     the track, and the train's outer side
//   world-lists.js     what stands near the train just now       world-tunnels.js   the tunnels
//   world-plants.js    trees, bushes, and the trees' shade       world-light.js     sun, sky light, haze, rain and snow
//   world-scenery.js   houses and the rest; telegraph poles
// What the country is like at each place along the line, and what stands there, is in world-line.js; the built
// things' shapes are in world-things.js. What stands on the land is laid out a piece at a time, as the train comes to it.
// Both sides of the line are here (the far one a mirrored copy), but only what can be seen is drawn: see show() and see().
// The distance is counted from the start of a leg (8,192 m) so the card's sums stay fine; the count is put
// back a leg only while you're deep in a tunnel, where nothing shows.
import * as THREE from '../vendor/three.module.js';
import { SKY_U, hazy, makeSkyDome } from './sky.js';
import { CX, TRAIN_X0, TRAIN_X1, TRAIN_Z0, TRAIN_Z1 } from './train-measure.js';
import { LEG, LEGS, LINE, LINE_U, terrainH } from './world-line.js';
import { makeGround } from './world-ground.js';
import { makeLists } from './world-lists.js';
import { growPlants } from './world-plants.js';
import { buildScenery } from './world-scenery.js';
import { loadHills, makeHills } from './world-hills.js';
import { layTrack } from './world-track.js';
import { makeTunnels } from './world-tunnels.js';
import { makeLight } from './world-light.js';

export { loadGround } from './world-ground.js';
import { loadTrees as loadSheet } from './world-plants.js';
// (the real hills are fetched along with the plants, so whoever loads the world needn't know of them)
export const loadTrees = async (base = 'trees/') => { const [sheet, hills] = await Promise.all([loadSheet(base), loadHills(base.replace(/trees\/$/, 'hills/'))]); return { ...sheet, hills }; };

// renderer is only for sending the sky photos to the graphics card ahead of time: left out, each goes when it's first needed
export function buildWorld(scene, assets, renderer = null) {
  const { sky: SKY, ground: GR, trees: PLANTS } = assets;
  const world = new THREE.Group(); scene.add(world);
  const travel = { value: 0 }, blurLen = { value: 1 };
  const state = { travel: 0, leg: 0, inTunnel: 0, sunDir: new THREE.Vector3() };
  const sky = makeSkyDome(); scene.add(sky);
  SKY_U.skyA.value = SKY.tex[SKY.keys[0]]; SKY_U.skyB.value = SKY.tex[SKY.keys[1]];

  // the parts. Keep them in this order: it's the order they're drawn in when nothing else decides it
  makeGround(world, GR, travel, blurLen, PLANTS.hills.photo);
  // what show() needs to know of each: { list } its kind's list, { shade } it's shade on the ground, { track } it's the next line's
  const drawn = new Map();
  const { list, cards, layOut } = makeLists(state), hills = makeHills(world, PLANTS.hills, travel, drawn, renderer), land = { world, travel, list, cards, drawn, hills, walls: GR.walls };
  const { sway, impBlur, shadeK } = growPlants(PLANTS, land);
  const NIGHT = buildScenery(land);
  const { skin, own, bSlide, bBlur } = layTrack(world, GR, drawn);
  const tunnels = makeTunnels(world), { tunnel, tunnel2, lampGlow } = tunnels;
  const light = makeLight({ scene, world, SKY, sky, state, NIGHT, shadeK }), { sun, hemi, fog, precip, precip2, SS } = light;

  // go to a place on the whole line; put the count back a leg when it can't be seen
  function place(z) { z = ((z % LINE) + LINE) % LINE; state.leg = Math.floor(z / LEG); state.travel = z - state.leg * LEG; LINE_U.leg.value = state.leg; }
  const where = () => state.leg * LEG + state.travel;
  function backALeg() { state.travel -= LEG; state.leg = (state.leg + 1) % LEGS; LINE_U.leg.value = state.leg; }
  place(Math.floor(Math.random() * LEGS) * LEG);                // (each visit joins the line somewhere new)
  function update(dt, t, opts) {
    state.travel += opts.speed * dt; if (state.travel >= LEG && (state.inTunnel > 0.9995 || state.travel > LEG * 1.5)) backALeg();
    layOut(); hills.update(state); onFoot = opts.shadowR > 40;
    travel.value = state.travel; blurLen.value = opts.speed * 0.03;
    sway.value = SKY_U.waveT.value = t; impBlur.value = opts.speed * 0.02;
    bSlide.value = -((state.travel / 1.6) % 1); bBlur.value = opts.speed * 0.012 / 1.6;
    light.update(dt, t, opts);
    const inside = tunnels.update(state, opts, begun);
    light.dim(inside);
    falling = precip.mesh.visible && inside < 0.5;
    for (const side of SIDES) side.seen = true;                 // (until see() says otherwise)
    show(); photosAhead(t);
    return state;
  }
  // the sky photos are 25 MB each on the graphics card, and the picture would stop while one was sent. So the next is sent while
  // you're deep in a tunnel, or when it's nearly wanted, and one that hasn't been wanted for ten minutes is let go again
  const wanted = {};                                            // when each photo on the card was last wanted
  function photosAhead(t) {
    if (!renderer) return;
    const soon = SKY.keys[(SKY.keys.indexOf(SS.B) + 1) % SKY.keys.length];
    wanted[SS.A] = wanted[SS.B] = t;
    if (soon in wanted) wanted[soon] = t;
    else if (state.inTunnel > 0.999 || SS.w > 0.7) {
      const p = SKY.tex[soon]; wanted[soon] = t;
      p.image.decode().catch(() => {}).then(() => renderer.initTexture(p));       // (unpacked first, out of the way of the game)
    }
    for (const k in wanted) if (t - wanted[k] > 600) { SKY.tex[k].dispose(); delete wanted[k]; }     // (it goes back by itself if it's used)
  }
  world.traverse((o) => { if (o.material && (o.material.isMeshStandardMaterial || o.material.isMeshLambertMaterial)) hazy(o.material); });
  // ---- the other side of the train: the same countryside, mirrored across the train's centre line and
  // shifted along the line so the two sides don't match (the tunnel, rain and our own track are shared) ----
  const mirror = new THREE.Group(); mirror.scale.x = -1; mirror.position.set(2 * CX, 0, 211);
  const keep = new Set([tunnel, tunnel2, precip.mesh, precip2, skin, ...own, ...lampGlow]);
  // each side: whether it can be seen just now, and what's on it. way: which way along x it lies
  const SIDES = [{ way: 1, seen: true, things: [] }, { way: -1, seen: true, things: [] }];
  for (const o of [...world.children]) if (!keep.has(o) && !o.isLight) {
    const c = o.clone(), q = drawn.get(o) || {}; mirror.add(c);
    SIDES[0].things.push({ o, ...q }); SIDES[1].things.push({ o: c, ...q });
  }
  const skin2 = skin.clone(); skin2.position.x = TRAIN_X0 - 0.2; world.add(skin2);
  world.add(mirror);
  // nothing out here moves about but these: the scenery slides by in its shaders
  const moves = new Set([tunnel, tunnel2, precip.mesh, precip2, ...lampGlow]);
  world.traverse((o) => { if (!moves.has(o)) { o.updateMatrix(); o.matrixAutoUpdate = false; } });

  // ---- only what can be seen is drawn ----
  let falling = false, begun = false, onFoot = false;         // rain or snow in the air; whether everything has been drawn once
  // Deep in a tunnel only the next line's track is left (it runs through too). A kind of thing with none about isn't drawn, nor
  // the trees' shade when the sun's too low or too dim to cast any. The first picture has everything, whatever: it's drawn behind
  // the title, and that's when the photographs of the plants go to the graphics card.
  // onFoot: stood outside after the crash, which grows finer grass of its own, so the grass by the line goes
  function show() {
    const deep = state.inTunnel >= 0.999, cast = shadeK.value < 0.9995 || !begun;
    // (shade from the trees on one side reaches over the line to the other when the sun's behind them)
    const across = SKY_U.sunDirW.value.x > -0.05;
    for (const side of SIDES) for (const q of side.things) {
      if (q.track) q.o.visible = side.seen;
      else if (deep || (q.verge && onFoot) || (begun && q.list && !q.list.count)) q.o.visible = false;
      else q.o.visible = q.shade ? cast && (side.seen || across) : side.seen;
    }
    precip.mesh.visible = falling && SIDES[0].seen; precip2.visible = falling && SIDES[1].seen;
  }
  // which sides of the line can cam see? Called each frame when the camera's in its place, just before the drawing. Everything on a
  // side lies beyond the train's centre line, so it can't be seen if every edge of the view has crossed to the other half of the
  // line while still alongside the train: then the train itself is in the way. (Not so looking out of the window at the back,
  // or from outside the train: then both are drawn.)
  function see(cam) {
    if (!begun) { begun = true; return; }
    const e = cam.matrixWorld.elements, p = cam.projectionMatrix.elements, tx = 1.05 / p[0], ty = 1.05 / p[5], x = e[12], z = e[14];
    const aboard = x > TRAIN_X0 && x < TRAIN_X1 && z > TRAIN_Z0 && z < TRAIN_Z1;
    for (const side of SIDES) {
      const far = (x - CX) * side.way + 0.5;                   // how far across to be clear of this side
      side.seen = !aboard;
      for (let i = 0; i < 4 && !side.seen; i++) {               // the four corners of the view (and a little over)
        const a = i & 1 ? tx : -tx, b = i & 2 ? ty : -ty;
        const dx = (e[0] * a + e[4] * b - e[8]) * side.way, dz = e[2] * a + e[6] * b - e[10];
        if (dx > -0.001) side.seen = true;
        else if (far > 0) { const at = z - dz * far / dx; side.seen = at < TRAIN_Z0 + 2 || at > TRAIN_Z1 - 2; }
      }
    }
    show();
  }
  return { world, sun, hemi, fog, sky, update, see, state, terrainH, place, where, list, hillsReady: () => hills.ready(state) };
}
