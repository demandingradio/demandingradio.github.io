// Carriage: what the train is made of: the compartment's materials (from room.js) and a good many more, and
// the styles of car (staff, sleeper, social, well, suite). makeMaterials fills them in before anything is
// built; the telescope and car 19 add a few of their own later (scope-build.js, train-cars-observatory.js).
import * as THREE from '../vendor/three.module.js';
import * as T from './tex.js';
import { clockTex, checkerTex, backgammonTex, jigsawTex, jigsawLidTex, keysTex, plates } from './train-paint.js';
// the Earth: a globe's paper and the wall map, painted from real map data (carriage-dev/earth/bake.html). They're unpacked away from
// the game's own thread, the right way up for the graphics card (flipY can't be asked for later), or walking up to one stops the picture
const picture = (n) => {
  const t = new THREE.Texture(), url = new URL(`../earth/${n}.webp`, import.meta.url).href;
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = false;
  new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).load(url, (b) => { t.image = b; t.needsUpdate = true; });
  return t;
};

export const M = {}, style = {};
export let PL = null, paintings = null;          // the brass plates' atlas; the two paintings

export function makeMaterials(R, status) {
  Object.assign(M, R);
  const v2 = (k) => new THREE.Vector2(k, k);
  M.oak = new THREE.MeshPhysicalMaterial({ ...T.maps(T.oak(512, 512), [1, 1]), clearcoat: 0.5, clearcoatRoughness: 0.2, normalScale: v2(0.3) });
  M.walnutLight = new THREE.MeshPhysicalMaterial({ ...T.maps(T.walnut(512, 512, [0.40, 0.23, 0.11]), [1, 1]), clearcoat: 0.55,
    clearcoatRoughness: 0.2, normalScale: v2(0.35) });
  const carpet = (tone, gold) => new THREE.MeshStandardMaterial({ ...T.maps(T.carpet(512, 512, tone, gold, 8), [2.2, 4.4]), normalScale: v2(0.8) });
  status('weaving more carpet');
  M.carpetBlue = carpet([0.035, 0.05, 0.13], [0.5, 0.42, 0.22]);
  M.carpetGreen = carpet([0.04, 0.1, 0.06], [0.52, 0.44, 0.2]);
  M.lino = new THREE.MeshStandardMaterial({ ...T.maps(T.speckle(256, 0.12), [1, 1]), color: 0x4a443c, roughness: 0.75 });
  M.paint = new THREE.MeshStandardMaterial({ color: 0xd8cfb8, roughness: 0.5 });
  M.steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.85, roughness: 0.32 });
  M.machine = new THREE.MeshStandardMaterial({ color: 0x46564e, metalness: 0.35, roughness: 0.5 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 0.9 });
  M.felt = new THREE.MeshStandardMaterial({ color: 0x1b5235, roughness: 1 });
  M.piano = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.03 });
  M.white = new THREE.MeshStandardMaterial({ color: 0xefede8, roughness: 0.45 });
  M.towel = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 1 });
  M.cushion = new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.45, 0.38, 0.26]), [3, 3]) });
  M.velvet = new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.1, 0.22, 0.15]), [3, 3]) });
  M.duvet = new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.86, 0.83, 0.76]), [3, 3]) });
  M.blanket = new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.12, 0.2, 0.3]), [3, 3]) });
  M.cedar = new THREE.MeshStandardMaterial({ ...T.maps(T.oak(512, 512), [1, 1]), color: new THREE.Color(1.9, 1.45, 1.05), roughness: 0.7 });
  M.tileGreen = new THREE.MeshPhysicalMaterial({ ...T.maps(T.tile(512, 512, [0.5, 0.66, 0.6], 6, 12), [1, 1]), clearcoat: 1, clearcoatRoughness: 0.08 });
  M.bellows = new THREE.MeshStandardMaterial({ color: 0x242322, roughness: 0.85 });
  M.globeMap = new THREE.MeshStandardMaterial({ map: picture('globe'), roughness: 0.35 });
  M.dial = new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.4 });
  M.bronze = new THREE.MeshStandardMaterial({ color: 0x5a3a1c, metalness: 0.9, roughness: 0.45 });
  M.glaze = new THREE.MeshPhysicalMaterial({ color: 0x1c3a5a, roughness: 0.15, clearcoat: 1 });
  M.paper = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.9 });
  M.map = new THREE.MeshStandardMaterial({ map: picture('map'), roughness: 0.85 });
  M.chess = new THREE.MeshPhysicalMaterial({ map: checkerTex(), roughness: 0.3, clearcoat: 0.6 });
  M.backgammon = new THREE.MeshStandardMaterial({ map: backgammonTex(), roughness: 0.5 });
  M.jigsaw = new THREE.MeshStandardMaterial({ map: jigsawTex(), roughness: 0.8 });
  M.jigsawLid = new THREE.MeshStandardMaterial({ map: jigsawLidTex(), roughness: 0.7 });
  M.keys = new THREE.MeshStandardMaterial({ map: keysTex(), roughness: 0.35 });
  M.amber = new THREE.MeshPhysicalMaterial({ color: 0x6a2c08, roughness: 0.08, clearcoat: 1 });
  M.bottleG = new THREE.MeshPhysicalMaterial({ color: 0x1a3418, roughness: 0.08, clearcoat: 1 });
  M.bottleC = new THREE.MeshPhysicalMaterial({ color: 0xb8c4c0, roughness: 0.05, clearcoat: 1, metalness: 0.2 });
  M.ember = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.1, 0.25) });
  M.ledG = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.5, 0.4) });
  M.ledR = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 0.2, 0.1) });
  M.screen = new THREE.MeshStandardMaterial({ color: 0x0a1418, roughness: 0.2, emissive: 0x1a3a40, emissiveIntensity: 0.6 });
  M.matA = new THREE.MeshStandardMaterial({ color: 0x5a3a6a, roughness: 0.95 });
  M.matB = new THREE.MeshStandardMaterial({ color: 0x2a5a5a, roughness: 0.95 });
  M.flower = new THREE.MeshStandardMaterial({ color: 0xa8182a, roughness: 0.6 });
  M.leaf = new THREE.MeshStandardMaterial({ color: 0x2a4a1e, roughness: 0.7 });
  M.dome = new THREE.MeshStandardMaterial({ color: 0xf8f2e4, roughness: 0.25, emissive: 0xffd6a0, emissiveIntensity: 1.6, side: THREE.DoubleSide });
  M.globe = new THREE.MeshStandardMaterial({ color: 0xfaf2e0, roughness: 0.3, emissive: 0xffc890, emissiveIntensity: 1.8 });
  M.shade = R.mShade.clone();            // the compartment's lamp switches its own shade off; these stay lit
  M.frost = new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.35, emissive: 0x9a8a70, emissiveIntensity: 0.25 });
  M.mirror = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.04 });
  PL = plates();
  M.plate = new THREE.MeshStandardMaterial({ map: PL.tex, metalness: 0.6, roughness: 0.35 });
  paintings = [T.painting(), T.painting()].map((t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
  Object.assign(style, {
    staff: { wall: M.paint, trim: M.oak, floor: M.lino, corr: M.lino },
    sleeper: { wall: M.walnutLight, trim: M.mWalnutDark, floor: M.carpetBlue, corr: M.carpetBlue },
    social: { wall: M.mWalnut, trim: M.mWalnutDark, floor: M.mCarpet, corr: M.mCarpet },
    well: { wall: M.oak, trim: M.mWalnutDark, floor: M.carpetGreen, corr: M.carpetGreen },
    suite: { wall: M.mWalnut, trim: M.mWalnutDark, floor: M.mCarpet, corr: M.mCarpet },
  });
}
