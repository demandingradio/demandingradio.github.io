// Carriage: the light on a cat, and the soft shadow under it. The train's lamps cast no shadows and light everything flatly, so each cat
// brings a little of its own: a soft main light from above and to one side, a gentle fill, and a glow along the edges of its fur. They take
// their colour, strength and (partly) their direction from the lamps really near it, so a cat in the dark stays dark. Nothing else is lit.
import * as THREE from '../vendor/three.module.js';

export const newGlow = () => ({ keyDir: { value: new THREE.Vector3(-0.45, 0.75, 0.5) }, keyC: { value: new THREE.Color(0, 0, 0) },
  fillC: { value: new THREE.Color(0, 0, 0) }, floorY: { value: -99 } });

// put into a material of a cat's, in its onBeforeCompile (s: the shader). edge: how much of the edge light it takes
export function lit(s, glow, edge = 1) {
  Object.assign(s.uniforms, glow);
  s.fragmentShader = s.fragmentShader.replace('#include <common>',
    '#include <common>\n uniform vec3 keyDir; uniform vec3 keyC; uniform vec3 fillC; uniform float floorY;')
    .replace('#include <opaque_fragment>',
      `{ vec3 toMe = normalize( vViewPosition ), above = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz; float nk = dot( normal, keyDir ), nu = dot( normal, above );
          float high = ( cameraPosition - transpose( mat3( viewMatrix ) ) * vViewPosition ).y - floorY, low = mix( 0.42, 1.0, smoothstep( 0.0, 0.11, high + 0.05 * nu ) );      // (darker down by the floor, where less light gets in)
          float wrap = clamp( ( nk + 0.45 ) / 1.45, 0.0, 1.0 ), line = pow( 1.0 - clamp( dot( normal, toMe ), 0.0, 1.0 ), 3.0 ) * smoothstep( -0.35, 0.65, nu ) * ${edge.toFixed(2)};
          outgoingLight = outgoingLight * low + low * ( diffuseColor.rgb * ( keyC * wrap * wrap + fillC * ( 0.65 + 0.35 * nu ) ) + ( diffuseColor.rgb * 0.8 + 0.06 ) * line * ( keyC * 1.7 + fillC ) ); }
        #include <opaque_fragment>`);
}

// how bright it is where a cat is, from the lamps near it. look(): once a frame, before any cat's asked about, see which lamps are lit and
// where they are
const way = new THREE.Vector3(), sum = new THREE.Vector3(), side = new THREE.Vector3(), key = new THREE.Color(), one = new THREE.Color(),
  DAY = new THREE.Color(0.95, 0.97, 1.0);
export function makeLamps(scene) {
  const lamps = [], alight = []; scene.traverse((o) => { if (o.isPointLight) lamps.push({ l: o, p: new THREE.Vector3() }); });
  const light = (glow, pos, cam, dark, dt, now) => {
    sum.set(0, 0, 0); key.setRGB(0, 0, 0);
    for (const { l, p } of alight) {
      way.subVectors(p, pos);
      const d = way.length();
      if (d > 5.5) continue;
      const w = l.intensity / Math.max(0.25, d * d) * (l.distance > 0 ? Math.max(0, 1 - (d / l.distance) ** 4) ** 2 : 1);
      one.copy(l.color).multiplyScalar(w);
      key.add(one);
      sum.addScaledVector(way.divideScalar(d || 1), w);
    }
    one.copy(DAY).multiplyScalar(0.22 * (1 - dark) + 0.05);
    key.add(one);
    const top = Math.max(key.r, key.g, key.b);
    if (top > 0.62) key.multiplyScalar((0.62 + 0.25 * (1 - Math.exp(0.62 - top)) - 0.35 * Math.min(1, Math.max(0, top - 1) / 2)) / top);
    const k = now ? 1 : 1 - Math.exp(-dt * 3);
    one.copy(key).multiplyScalar(0.34);
    glow.keyC.value.lerp(one, k);
    one.copy(key).multiplyScalar(0.12);
    glow.fillC.value.lerp(one, k);
    // above and to the left of whoever is looking, drawn towards where the lamps are
    if (sum.lengthSq() > 1e-6) sum.normalize().transformDirection(cam.matrixWorldInverse);
    side.set(-0.50, 0.78, 0.55).normalize().addScaledVector(sum, 0.7).normalize();
    glow.keyDir.value.lerp(side, k).normalize();
  };
  light.look = () => { alight.length = 0; for (const q of lamps) if (q.l.intensity > 0) { q.l.getWorldPosition(q.p); alight.push(q); } };
  return light;
}

// the shadow: a flat piece just over the floor, darkened by how much of the room above each point of it the cat hides. The cat is taken
// as a string of balls along its bones, so the shadow follows every pose, tail and paws and all
const PARTS = [['hips', 0.052], ['spine1', 0.050], ['spine2', 0.050], ['chest', 0.052], ['neck', 0.040], ['head', 0.048], ['handL', 0.015], ['toeL', 0.017],
  ['handR', 0.015], ['toeR', 0.017], ['footL', 0.016], ['htoeL', 0.018], ['footR', 0.016], ['htoeR', 0.018], ['tail1', 0.016], ['tail3', 0.016],
  ['tail5', 0.016], ['tail7', 0.014]];
const sheet = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export function groundShadow(h, by) {
  const balls = PARTS.map(() => new THREE.Vector4()), u = { balls: { value: balls }, reach: { value: 0.44 }, k: { value: 1 } }, fat = h.plump || 1;
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: 'varying vec2 at; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); at = position.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec4 balls[ ${PARTS.length} ]; uniform float reach; uniform float k; varying vec2 at;
      void main() { float open = 1.0; vec2 p = at * 1.1; for ( int i = 0; i < ${PARTS.length}; i ++ ) { vec4 b = balls[ i ]; vec3 d = vec3( b.x - p.x, max( b.y, 0.004 ), b.z - p.y ); float q = dot( d, d ); open *= 1.0 - clamp( d.y * b.w * b.w / ( q * sqrt( q ) ), 0.0, 0.9 ); }
        gl_FragColor = vec4( 0.012, 0.008, 0.006, ( 1.0 - open ) * 0.90 * k * smoothstep( reach, reach * 0.55, length( p ) ) ); }` });
  const o = new THREE.Mesh(sheet, m); o.scale.setScalar(1.1); o.position.y = 0.003; o.renderOrder = -1;
  o.userData.follow = () => {
    PARTS.forEach(([b, r], i) => {
      const p = by[b].position, s = h.size, w = b.startsWith('tail') ? fat * (h.long ? 1.9 : 1) : i < 5 ? fat : 1;
      balls[i].set(p.x * s, p.y * s, p.z * s, r * s * w * 1.18);
    });
  };
  return o;
}

// the shadow the sun throws: of the fur too, not only the skin under it
export function furShadow() {
  const m = new THREE.MeshDepthMaterial();
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute vec4 coat;').replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed += normal * coat.a * 0.06 * 0.42;');
  };
  return m;
}
