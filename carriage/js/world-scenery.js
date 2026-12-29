// Carriage: what's built or stands about on the land (houses, churches, boats, sheep, bales), and the telegraph poles and wires.
// The things' shapes are in world-things.js; which stand where, in world-line.js; the lists they're drawn from, in world-lists.js.
// buildScenery() is called once by world.js (after the plants: things are drawn in the order they're added) with what everything
// on the land is given: { world: the group to add to, travel: how far we've come (a uniform), list: from world-lists.js,
// drawn: world.js's notes on what's drawn from what }. It gives back NIGHT, the uniforms for lit windows and the lighthouse's
// lamp, which world-light.js sets each frame.
import * as THREE from '../vendor/three.module.js';
import { GROUND, KINDS, WATER } from './world-line.js';
import { scrolled } from './world-ground.js';
import { RISE } from './world-lists.js';
import { makeThings } from './world-things.js';

// how many metres of wall or roof each photograph covers (world-ground.js: loadWalls)
const COVERS = [3.2, 2.5, 3, 1.9, 1.7, 1.8, 1.3];
function merge(parts) {     // [{geo, color, keepNormals, made}] -> one non-indexed geometry with vertex colours, and which photograph lies where (made: its number and 1; 0 is none)
  let n = 0;
  const gs = parts.map(({ geo, color, keepNormals, made = 0 }) => {
    const g = geo.index ? geo.toNonIndexed() : geo; n += g.attributes.position.count; return { g, color, keepNormals, made };
  });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 3); let o = 0;
  const t = new THREE.Vector3(), b = new THREE.Vector3(), m3 = new THREE.Vector3(), p = new THREE.Vector3();
  for (const { g, color, keepNormals, made } of gs) {
    if (!keepNormals) g.computeVertexNormals();
    P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
    // each face's photograph is laid upright on it (up the slope of a roof), at its true size
    if (made) for (let i = 0; i < g.attributes.position.count; i++) { m3.fromBufferAttribute(g.attributes.normal, i); t.set(m3.z, 0, -m3.x); if (t.lengthSq() < 1e-4) t.set(1, 0, 0); t.normalize(); b.crossVectors(m3, t); p.fromBufferAttribute(g.attributes.position, i); const s = COVERS[made - 1]; const across = p.dot(t) / s, up = p.dot(b) / s; U.set(made === 6 ? [up, across, made] : [across, up, made], (o + i) * 3); }   // (boards stand on end)
    for (let i = 0; i < g.attributes.position.count; i++) {
      const k = color[3] || 0.85 + Math.random() * 0.3; C[(o + i) * 3] = color[0] * k; C[(o + i) * 3 + 1] = color[1] * k; C[(o + i) * 3 + 2] = color[2] * k;
    }
    o += g.attributes.position.count;
  }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); m.setAttribute('color', new THREE.BufferAttribute(C, 3));
  m.setAttribute('made', new THREE.BufferAttribute(U, 3));
  return m;
}

export function buildScenery({ world, travel, list, drawn, walls }) {
  // houses with somebody in: their windows light at dusk, and fewer stay lit as the night goes on
  const NIGHT = { nightK: { value: 0 }, awakeK: { value: 1 }, lampT: { value: 0 } };
  // where: a kind's list, or for the poles a list of places that comes round every 2L
  function scenery(geo, where, L, mat, opts = {}) {
    const ig = new THREE.InstancedBufferGeometry(); ig.index = geo.index;
    for (const k in geo.attributes) ig.setAttribute(k, geo.attributes[k]);
    if (typeof where === 'string') { const l = list(where); ig.setAttribute('inst', l.inst); l.on.push(ig); }
    else {
      const a = new Float32Array(where.length * 4);
      where.forEach((t, i) => a.set(t, i * 4));
      ig.setAttribute('inst', new THREE.InstancedBufferAttribute(a, 4));
      ig.instanceCount = where.length;
    }
    const m = scrolled(mat, {
      travel, span: L,
      vhead: 'attribute vec4 inst; attribute vec3 made; varying float vWho, vFoot; varying vec3 vMade;',
      ...({ uniforms: { ...NIGHT, tWall: { value: walls } }, fhead: 'uniform float nightK, awakeK, lampT; varying float vWho, vFoot; varying vec3 vMade; uniform mediump sampler2DArray tWall;', fragAt: '#include <emissivemap_fragment>', frag: `
          if (vMade.z > 0.5) { diffuseColor.rgb *= texture(tWall, vec3(vMade.xy + vWho * 7.0, floor(vMade.z - 0.5))).rgb / 0.36; }
          diffuseColor.rgb *= mix(vec3(0.62, 0.6, 0.52), vec3(1.0), smoothstep(-0.2, 1.3, vFoot));          // (rain-splashed and green at the foot)
          ` + (!opts.lit ? '' : opts.lit === 'lamp'
        ? 'if (vColor.b > 0.5 && vColor.b < 0.6) totalEmissiveRadiance += nightK * vec3(1.0, 0.86, 0.6) * (3.0 + 90.0 * pow(max(0.0, sin(lampT * 0.9 + vWho * 6.0)), 24.0));'
        : 'if (abs(vColor.b - 0.06) < 0.0004 && abs(vColor.g - 0.03) < 0.0004 && fract(vWho * 7.0 + vColor.r * 71.0) < awakeK * (0.35 + vWho * 0.9)) totalEmissiveRadiance += nightK * mix(vec3(0.62, 0.27, 0.075), vec3(0.7, 0.4, 0.16), vWho);') }),
      normal: `float cr = cos(inst.w), sr = sin(inst.w);
        vec3 objectNormal = vec3(cr * normal.x + sr * normal.z, normal.y, -sr * normal.x + cr * normal.z);`,
      vertex: `vWho = fract(sin(dot(inst.xw, vec2(12.99, 78.23))) * 437.5); float zv = ${L ? 'mod(inst.y - travel + span, 2.0 * span) - span' : 'inst.y - travel'};
        vMade = made; vFoot = position.y; vec3 lp = position * inst.z${L ? '' : ' * ' + RISE}; lp = vec3(cr * lp.x + sr * lp.z, lp.y, -sr * lp.x + cr * lp.z);
        float baseY = ${opts.flat !== undefined ? opts.flat.toFixed(2) : 'terrainH(inst.x, zv + travel)'};
        vec3 transformed = lp + vec3(inst.x, baseY + ${opts.lift || '0.0'}, zv);`,
    });
    const mesh = new THREE.Mesh(ig, m); mesh.frustumCulled = false; world.add(mesh);
    if (typeof where === 'string') drawn.set(mesh, { list: list(where) });
    return mesh;
  }
  const treeMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: false });
  const things = makeThings();
  for (const k of ['sheep', 'cow', 'bale']) list(k);           // (drawn as pictures, in world-plants.js; people aboard still ask where they are)
  for (const kind of KINDS) if (things[kind] && !['sheep', 'cow', 'bale'].includes(kind)) scenery(merge(things[kind].map(([geo, color, made]) => ({ geo, color, made }))), kind, 0, treeMat(), { ...(kind === 'boat'
    || kind === 'light'
    ? { flat: WATER } : {}), ...(kind === 'light' ? { lit: 'lamp' } : ['house', 'cottage', 'brick', 'works'].includes(kind) ? { lit: true } : {}) });

  // telegraph poles every 51.2 m, close to the line, with four drooping wires between each pair
  const PL = 1024, gap = 51.2, px = 8.5;
  const poleGeo = merge([
    { geo: new THREE.CylinderGeometry(0.1, 0.14, 8, 8).translate(0, 4, 0), color: [0.24, 0.18, 0.13], made: 6 },
    { geo: new THREE.BoxGeometry(1.8, 0.12, 0.12).translate(0, 7.5, 0), color: [0.22, 0.16, 0.12] },
    ...[-0.75, -0.25, 0.25, 0.75].map((x) => ({ geo: new THREE.CylinderGeometry(0.04, 0.05, 0.18, 8).translate(x, 7.65, 0), color: [0.6, 0.62, 0.6] })),
  ]);
  const poles = []; for (let s = -PL; s < PL; s += gap) poles.push([px, s, 1, 0]);
  scenery(poleGeo, poles, PL, treeMat(), { flat: GROUND });
  // each wire runs from this pole's insulator to the next pole's, sagging in the middle
  const wireParts = [-0.75, -0.25, 0.25, 0.75].map((wx) => {
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector3(wx, 7.74 - Math.sin(Math.PI * t) * 0.9, t * gap)); }
    return { geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.014, 4, false), color: [0.07, 0.07, 0.07] };
  });
  scenery(merge(wireParts), poles, PL, treeMat(), { flat: GROUND });
  return NIGHT;
}
