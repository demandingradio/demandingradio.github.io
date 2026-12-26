// Carriage: a cat's body. The shape, bones, coat and the lie of the fur come ready made from ../cats/<id>.cat (made by
// bake.mjs in the cats dev folder); here it's given its fur (an undercoat of thin layers, each with fewer hairs than the one under it, and
// thousands of curved locks over that), its eyes and its whiskers. The bones are all loose: cat-moves.js says where each is, each frame.
import { bytes } from './ahead.js';
import * as THREE from '../vendor/three.module.js';
import { newGlow, lit, groundShadow, furShadow } from './cat-light.js';

const MOST = 18, lerp = (a, b, k) => a + (b - a) * k;

function furry(h, glow) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, envMapIntensity: 0.6 });
  m.alphaToCoverage = true;
  m.userData.coats = { value: h.coats || MOST };
  m.onBeforeCompile = (s) => {
    lit(s, glow, 0.8);
    s.uniforms.coats = m.userData.coats;
    s.uniforms.tip = { value: h.tip };
    s.uniforms.mouth = { value: new THREE.Vector4(...h.mouth, h.spots) };
    s.uniforms.line = { value: new THREE.Color(...h.line) };
    s.uniforms.place = { value: new THREE.Vector4(...h.piv.map((v, i) => v + (h.off ? h.off[i] : 0) + (i === 1 ? h.up : 0)), h.hs) };
    s.uniforms.piv = { value: new THREE.Vector3(...h.piv) };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 coat; attribute vec3 comb; uniform float coats; varying vec3 vAt; varying float vCoat; varying float vFur; varying vec3 vLie;`)
      .replace('#include <color_vertex>', 'vColor = vec4( coat.rgb * coat.rgb, 1.0 );')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFur = coat.a * 0.06; vCoat = float( gl_InstanceID ) / ( coats - 1.0 ); vAt = position;
        // each hair leaves the skin standing and lies down along the coat towards its tip; the longer, the flatter
        { float flat_ = mix( 0.75, 1.35, smoothstep( 0.004, 0.024, vFur ) ), c = vCoat; vec3 way = normal * ( c * ( 1.0 - 0.32 * c ) ) * mix( 0.72, 0.68, smoothstep( 0.004, 0.024, vFur ) ) + comb * ( c * c * 0.62 * flat_ );
          transformed += way * vFur; }`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vLie = normalize( normalMatrix * mat3( boneMatX ) * comb + vec3( 1e-5 ) );')
      .replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vAt; varying float vCoat; varying float vFur; varying vec3 vLie; uniform float tip; uniform vec4 mouth; uniform vec3 line; uniform vec4 place; uniform vec3 piv;
        float rnd( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        const mat3 TW = mat3( 0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6 ); vec3 at_ = TW * vAt;       // (turned, so the hairs aren't in rows)
        float bare = 1.0 - smoothstep( 0.0002, 0.0012, vFur ), lngK = smoothstep( 0.008, 0.028, vFur );
        // locks: neighbouring hairs that lie together, more of them the longer the coat
        vec3 lk = at_ * mix( 260.0, 330.0, lngK ), li = floor( lk ); float lock = rnd( li );
        vec3 q = at_ * mix( 1050.0, 860.0, lngK ), id = floor( q ); float len = 0.42 + 0.58 * rnd( id ); len *= mix( 1.0, 0.42 + 0.58 * lock, 0.25 + 0.2 * lngK ); float shortK = smoothstep( 0.0015, 0.0065, vFur );
        float thin = length( fract( q ) - 0.5 ), wide = max( length( dFdx( q ) ), length( dFdy( q ) ) );
        float hair = 1.0 - smoothstep( -0.12, 0.12, thin - ( 0.80 * ( 1.0 - vCoat / len ) + 0.10 ) );
        // from far off the hairs are finer than a dot of the screen: then each coat is simply thinner than the last
        float mean = clamp( 1.25 - vCoat * 1.45, 0.0, 1.0 ); mean *= mean; mean = mix( mean, 1.0 - smoothstep( -0.22, 0.10, vCoat - ( 0.62 + 0.38 * lock ) - 0.25 * ( thin - 0.5 ) ), lngK * ( 1.0 - smoothstep( 1.2, 2.6, wide * 0.21 ) ) );
        float a = vCoat < 0.001 ? 1.0 : mix( step( vCoat, len ) * hair, mean, smoothstep( 0.7, 1.9, wide ) );
        if ( a < 0.04 || ( bare > 0.5 && vCoat > 0.001 ) ) discard;
        diffuseColor.a = a;
        float deep = mix( mix( 0.50, 0.62, 1.0 - lngK ), 1.0, smoothstep( 0.0, mix( 0.75, 0.9, lngK ), vCoat ) ); deep = mix( deep, 1.0, bare );
        diffuseColor.rgb *= deep * mix( 1.0, 0.84 + 0.32 * rnd( id + 7.0 ), ( 0.25 + 0.6 * shortK ) * ( 1.0 - 0.45 * lngK ) * ( 1.0 - bare ) * ( 1.0 - smoothstep( 1.0, 2.5, wide ) ) ) * mix( 1.0, 0.86 + 0.22 * lock, ( 0.55 - 0.15 * lngK ) * ( 1.0 - bare ) );
        diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 1.5 + 0.03, tip * smoothstep( 0.45, 1.0, vCoat ) * ( 1.0 - bare ) );
        // the mouth, the crease up to the nose, and the spots the whiskers grow from: drawn here, finer than the skin's own points
        { vec3 f = piv + ( vAt - place.xyz ) / place.w; float x = abs( f.x );
          if ( f.z > 0.219 && x < 0.024 && f.y < 0.263 && f.y > 0.238 && bare < 0.5 ) {
            float t = x / mouth.x, my = mouth.y - mouth.z * sin( min( t, 1.0 ) * 3.1416 * 0.80 ) + 0.0030 * smoothstep( 0.62, 1.05, t ), fade = smoothstep( 1.06, 0.90, t ), px = length( fwidth( f.xy ) ) * 0.7;
            float dy = abs( f.y - my ) / sqrt( 1.0 + 0.6 * ( 1.0 - t ) ), w = mix( 0.00055, 0.00022, t );
            float l = ( 1.0 - smoothstep( w, w + 0.0005 + px, dy ) ) * fade, soft = ( 1.0 - smoothstep( 0.0, 0.0030, dy ) ) * fade;
            float up_ = step( mouth.y - 0.0004, f.y ); l = max( l, up_ * ( 1.0 - smoothstep( 0.00025, 0.0007 + px, x ) ) ); soft = max( soft, up_ * ( 1.0 - smoothstep( 0.0, 0.0024, x ) ) );
            vec2 g = vec2( x - 0.0080, f.y - 0.2546 + ( x - 0.008 ) * 0.10 ) / vec2( 0.0030, 0.0027 ), c = clamp( floor( g + 0.5 ), vec2( 0.0, -1.0 ), vec2( 3.0, 1.0 ) ); float dot_ = 1.0 - smoothstep( 0.13, 0.30 + px * 200.0, length( g - c - vec2( 0.18 * c.y, 0.0 ) ) );
            diffuseColor.rgb *= 1.0 - 0.45 * soft; diffuseColor.rgb = mix( diffuseColor.rgb, line, max( l * 0.88, dot_ * mouth.w ) ); } }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix( roughnessFactor, 0.50, bare );')
      // light slides along hair: the surface is turned a little to face across the way it lies
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 T = normalize( vLie ); normal = normalize( normal + T * ( 0.35 * ( rnd( id + 3.0 ) - 0.35 ) ) * ( 1.0 - bare ) ); }`)
      .replace('#include <opaque_fragment>', `float rim = pow( 1.0 - clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ), 2.6 ) * ( 1.0 - bare );
        outgoingLight += diffuseColor.rgb * rim * ( 0.25 + 0.75 * tip ) * dot( outgoingLight, vec3( 1.2 ) );
        #include <opaque_fragment>`);
  };
  return m;
}

// the locks: thousands of little curved ribbons over the coat, each a pinch of hairs that part towards the tip. They lie the way the
// fur lies, one over another, and give it its layers, its tufts and its soft broken edge. Each is one point on the skin, drawn many times over
const LOCK = (() => {
  const p = [], i = [], n = 5;
  for (let t = 0; t <= n; t++) p.push(-1, t / n, 0, 1, t / n, 0);
  for (let t = 0; t < n; t++) { const a = t * 2; i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  return { p, i };
})();
function locks(h, g, P, glow) {
  const A = g.attributes, idx = g.index.array, far = (a, b, c) => {
    const at = (v, k) => A.position.array[v * 3 + k], u = [0, 1, 2].map((k) => at(b, k) - at(a, k)), w = [0, 1, 2].map((k) => at(c, k) - at(a, k));
    return 0.5 * Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]);
  };
  let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const long = (v) => A.coat.array[v * 4 + 3] / 255 * 0.06, ear = (v) => {
    let e = 0;
    for (let k = 0; k < 4; k++) { const b = A.skinIndex.array[v * 4 + k]; if (b === 6 || b === 7) e += A.skinWeight.array[v * 4 + k]; }
    return e;
  };
  const wide = (L) => 0.0021 + 0.0034 * Math.min(1, Math.max(0, (L - 0.005) / 0.03)), pick = []; let owed = rnd();
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]], L = (long(a) + long(b) + long(c)) / 3;
    if (L < P.least || ear(a) > 60) continue;
    owed += far(a, b, c) * P.cover / (wide(L) * L);
    while (owed > 1) { owed--; let u = rnd(), w = rnd(); if (u + w > 1) { u = 1 - u; w = 1 - w; } pick.push([a, b, c, 1 - u - w, u, w]); }
    }
  for (const t of h.tufts || []) pick.push(t);      // (the fluff in the ears, planted when the body was made)
  // (shuffled, so that any first so many of them are spread all over)
  for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
  const n = pick.length, root = new Float32Array(n * 3), up = new Float32Array(n * 3), lay = new Float32Array(n * 3), coat = new Float32Array(n * 4),
    si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), seed = new Float32Array(n * 4), N = A.normal, K = A.comb;
  const mids = new Map(), mid = (a, b, c) => {
    const key = (a + 512) * 1048576 + (b + 512) * 1024 + c + 512;
    let m = mids.get(key);
    if (!m) { m = [0, 1, 2].map((k) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + k * 191.3) * 43758.5453; return v - Math.floor(v); }); mids.set(key, m); }
    return m;
  };
  pick.forEach((one, i) => {
    if (one.length > 6) {
      for (let k = 0; k < 3; k++) { root[i * 3 + k] = one[k]; up[i * 3 + k] = one[3 + k]; lay[i * 3 + k] = one[6 + k]; }
      for (let k = 0; k < 4; k++) { coat[i * 4 + k] = one[9 + k]; seed[i * 4 + k] = rnd(); }
      si[i * 4] = one[13];
      si[i * 4 + 1] = 5;
      sw[i * 4] = Math.round(one[14] * 255);
      sw[i * 4 + 1] = 255 - sw[i * 4];
      return;
    }
    const [a, b, c, x, y, z] = one;
    for (let k = 0; k < 3; k++) {
      root[i * 3 + k] = A.position.array[a * 3 + k] * x + A.position.array[b * 3 + k] * y + A.position.array[c * 3 + k] * z;
      up[i * 3 + k] = N.data.array[a * 4 + k] * x + N.data.array[b * 4 + k] * y + N.data.array[c * 4 + k] * z;
      lay[i * 3 + k] = K.data.array[a * 4 + k] * x + K.data.array[b * 4 + k] * y + K.data.array[c * 4 + k] * z;
    }
    for (let k = 0; k < 4; k++) {
      const q = (v) => A.coat.array[v * 4 + k] / 255;
      coat[i * 4 + k] = k < 3 ? q(a) ** 2 * x + q(b) ** 2 * y + q(c) ** 2 * z : (q(a) * x + q(b) * y + q(c) * z) * 0.06;
      const m = x > y && x > z ? a : y > z ? b : c;
      si[i * 4 + k] = A.skinIndex.array[m * 4 + k];
      sw[i * 4 + k] = A.skinWeight.array[m * 4 + k];
      seed[i * 4 + k] = rnd();
    }
    // neighbouring locks lean together into clumps, big ones where the coat is long, and it's darker down between the clumps
    const L = coat[i * 4 + 3], size = L > 0.022 ? 0.019 : L > 0.0095 ? 0.0115 : 0.0075, X = root[i * 3] / size, Y = root[i * 3 + 1] / size,
      Z = root[i * 3 + 2] / size, x0 = Math.floor(X), y0 = Math.floor(Y), z0 = Math.floor(Z);
    let near = 81, tx = 0, ty = 0, tz = 0;
    for (let a = x0 - 1; a < x0 + 2; a++) for (let b_ = y0 - 1; b_ < y0 + 2; b_++) for (let c_ = z0 - 1; c_ < z0 + 2; c_++) {
      const j = mid(a, b_, c_), dx = a + j[0] - X, dy = b_ + j[1] - Y, dz = c_ + j[2] - Z, d = dx * dx + dy * dy + dz * dz;
      if (d < near) { near = d; tx = dx; ty = dy; tz = dz; }
    }
    near = Math.sqrt(near); const to = [tx, ty, tz];
    const nn = [0, 1, 2].map((k) => up[i * 3 + k] / 127), ln = Math.hypot(...nn) || 1, dn = (to[0] * nn[0] + to[1] * nn[1] + to[2] * nn[2]) / ln / ln,
      kk = [0, 1, 2].map((k) => lay[i * 3 + k]), kl = Math.hypot(...kk) || 1, pull = seed[i * 4 + 1] > 0.9 ? 0.15 : 0.62;
    for (let k = 0; k < 3; k++) lay[i * 3 + k] = kk[k] / kl * L * 0.94 + (to[k] - nn[k] * dn) * size * pull;
    const dim = 1.10 - 0.42 * Math.min(1, Math.max(0, (near - 0.25) / 0.55)) * Math.min(1, 0.45 + L * 22); for (let k = 0; k < 3; k++) coat[i * 4 + k] *= dim; });
  const G = new THREE.InstancedBufferGeometry(), inst = (name, a, k, norm) => G.setAttribute(name, new THREE.InstancedBufferAttribute(a, k, norm));
  G.setAttribute('position', new THREE.Float32BufferAttribute(LOCK.p, 3));
  G.setIndex(LOCK.i);
  inst('root', root, 3);
  inst('stand', up, 3);
  inst('lay', lay, 3);
  inst('coat', coat, 4);
  inst('skinIndex', si, 4);
  inst('skinWeight', sw, 4, true);
  inst('seed', seed, 4);
  G.instanceCount = n;
  G.boundingSphere = g.boundingSphere;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, envMapIntensity: 0.6, side: THREE.DoubleSide }), few = m.userData.few = { value: 1 };
  m.alphaToCoverage = true;
  m.onBeforeCompile = (q) => {
    lit(q, glow, 1);
    q.uniforms.few = few; q.uniforms.tip = { value: h.tip };
    q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 root; attribute vec3 stand; attribute vec3 lay; attribute vec4 coat; attribute vec4 seed; uniform float few; varying vec2 vAt; varying vec4 vSeed; varying vec3 vN;`)
      .replace('#include <color_vertex>', 'vColor = vec4( coat.rgb, 1.0 ); vAt = position.xy; vSeed = seed;')
      .replace('#include <beginnormal_vertex>',
        `vec3 up_ = normalize( stand ), way_ = normalize( lay + up_ * 1e-3 + vec3( 1e-5 ) ), side_ = normalize( cross( way_, up_ ) + vec3( 1e-6 ) ); float long_ = coat.a, lk = smoothstep( 0.005, 0.035, long_ );
        vec3 objectNormal = normalize( up_ + side_ * position.x * 0.55 + way_ * 0.25 * position.y );`)
      .replace('#include <begin_vertex>',
        `float t = position.y, L = long_ * mix( 0.85, 1.25, seed.x ), loose = step( 0.90, seed.y );       // (one in ten stands a little loose of the rest)
        float wd = ( 0.0021 + 0.0034 * clamp( ( long_ - 0.005 ) / 0.03, 0.0, 1.0 ) ) * mix( 0.75, 1.3, seed.z ) * few;
        vec3 transformed = root + up_ * L * t * ( 1.0 - 0.40 * t ) * mix( 0.50, 0.76, lk ) * mix( 1.0, mix( 1.4, 1.2, lk ), loose ) + way_ * L * ( mix( 0.40, 0.22, lk ) * t + mix( 0.62, 0.72, lk ) * t * t ) + side_ * ( position.x * wd * mix( 1.0, 0.75, t ) + L * t * t * ( seed.w - 0.5 ) * mix( 0.25, 0.45, lk ) );`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vN = transformedNormal;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vAt; varying vec4 vSeed; varying vec3 vN; uniform float tip; float r1( float a ) { return fract( sin( a * 78.233 ) * 43758.5453 ); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float t = vAt.y, x = vAt.x / mix( 1.0, 0.42, t * t ); if ( abs( x ) > 1.0 ) discard;
        float s = ( x * 0.5 + 0.5 ) * 7.0, i = floor( s ), wide = fwidth( s ), one = r1( i + vSeed.x * 91.0 ), len = ( 0.58 + 0.42 * one ) * ( 1.0 - 0.22 * x * x );
        float hw = 0.52 * sqrt( max( 0.0, 1.0 - t / len ) ), a = 1.0 - smoothstep( hw - 0.10 - wide * 0.5, hw + 0.02 + wide * 0.5, abs( fract( s ) - 0.5 ) ); a = mix( a, hw * 1.7, smoothstep( 0.6, 1.6, wide ) ) * step( t, len );
        a *= smoothstep( 0.0, 0.12, t ); if ( a < 0.05 ) discard; diffuseColor.a = min( a, 1.0 );
        diffuseColor.rgb *= mix( 0.60, 1.06, smoothstep( 0.0, 0.7, t ) ) * ( 0.86 + 0.28 * vSeed.w ) * mix( 1.0, 0.86 + 0.28 * one, 1.0 - smoothstep( 0.8, 2.0, wide ) );
        diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 1.5 + 0.03, tip * smoothstep( 0.4, 1.0, t ) );`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize( vN );')
      .replace('#include <opaque_fragment>', `float rim = pow( 1.0 - clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ), 2.6 );
        outgoingLight += diffuseColor.rgb * rim * ( 0.25 + 0.75 * tip ) * dot( outgoingLight, vec3( 1.2 ) );
        #include <opaque_fragment>`);
  };
  const o = new THREE.SkinnedMesh(G, m), p = new THREE.Vector3(); o.boundingSphere = g.boundingSphere; o.receiveShadow = true;
  o.onBeforeRender = (r, sc, cam) => {
    const d = p.setFromMatrixPosition(o.matrixWorld).distanceTo(cam.position), k = d < 1.6 ? 1 : d < 3 ? 0.6 : d < 6 ? 0.3 : 0.12;
    G.instanceCount = Math.round(n * k);
    few.value = 1 / Math.sqrt(k);
  };
  o.userData.many = n; return o;
}

// the same, very short, on an upper eyelid: combed up from its edge and a little outwards. (r: how big a ball the lid is part of;
// ring: instead, one coat for the whole shut eye, parting at the lashes and running out past the socket, so that no seam shows)
function lidFur(h, m, r, out, ring = false) {
  const n = ring ? 1100 : 420, G = new THREE.InstancedBufferGeometry(), a = { root: [], stand: [], lay: [], coat: [], seed: [] };
  let sd = 5;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < n; i++) { const x = (rnd() * 2 - 1) * 0.97, u = 0.10 + rnd() * 1.35, w = Math.sqrt(1 - x * x), N = [x, Math.sin(u) * w, Math.cos(u) * w];
    a.root.push(...N.map((v) => v * r));
    a.stand.push(...N);
    a.lay.push(0.25 * out + 0.35 * x, Math.cos(u), -Math.sin(u));
    const dim = 0.90 + 0.2 * rnd();
    a.coat.push(...h.lid.map((v) => v * dim), 0.0034 * Math.min(1, 0.45 + u));
    a.seed.push(rnd(), rnd() * 0.9, rnd(), rnd());
    }
  if (ring) {
    for (const k in a) a[k].length = 0;
    while (a.coat.length < n * 4) {
      const t = rnd() * Math.PI * 2, s = 0.96 * Math.sqrt(rnd()), N = [Math.cos(t) * s, Math.sin(t) * s, Math.sqrt(1 - s * s)], lash = N[1] + 0.50 * N[2],
        down = lash < 0 ? -1 : 1;
      if (Math.abs(lash) < 0.05) continue;
    a.root.push(...N.map((v) => v * r));
    a.stand.push(...N);
    a.lay.push(N[0] * 1.1, down * 0.7 + N[1] * 0.6, -s * 0.8);
    const dim = 0.90 + 0.2 * rnd();
    a.coat.push(...h.lid.map((v) => v * dim), lerp(0.0030, 0.0064, s * s));
    a.seed.push(rnd(), rnd() * 0.9, rnd(), rnd());
    }
    }
  G.setAttribute('position', new THREE.Float32BufferAttribute(LOCK.p, 3));
  G.setIndex(LOCK.i);
  for (const k in a) G.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a[k]), a[k].length / n));
  G.instanceCount = n;
  const o = new THREE.Mesh(G, m); o.frustumCulled = false; o.receiveShadow = true; return o;
}

// the eye: a wet ball. The iris lies a little way in behind the clear front of it, so it shifts as you move round; it's darker at the
// rim, lit from across, and shaded by whichever way the upper lid is. The pupil is an oval that opens to a round
function eyeMat(h) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.06, envMapIntensity: 1.1 }),
    u = m.userData.u = { open: { value: 0.5 }, lidY: { value: 0.8 }, iris: { value: new THREE.Color(...h.iris) }, iris2: { value: new THREE.Color(...h.iris2) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec3 vE; varying vec3 vEye; varying vec3 vLook;').replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vE = position; vEye = ( inverse( modelViewMatrix ) * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz; vLook = normalMatrix * position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vE; varying vec3 vEye; varying vec3 vLook; uniform float open; uniform float lidY; uniform vec3 iris; uniform vec3 iris2; float spark = 0.0;
        float ring( float a, float n ) { float x = a * n, i = floor( x ), f = fract( x ); vec2 r = fract( sin( vec2( mod( i, n * 6.2831853 ), mod( i + 1.0, n * 6.2831853 ) ) * 91.7 ) * 4373.1 ); return mix( r.x, r.y, f * f * ( 3.0 - 2.0 * f ) ); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 on = normalize( vE ), ray = refract( normalize( vE - vEye ), on, 0.74 ); vec3 at_ = vE + ray * max( 0.0, ( 0.66 - vE.z ) / min( ray.z, -0.2 ) );
        vec2 e = at_.xy / 0.93; float r = length( e ), an = atan( e.y, e.x ) + 3.1415927;
        vec2 pp = e / vec2( mix( 0.27, 0.52, open ), mix( 0.46, 0.545, open ) ); float pu = length( pp );
        float fib = mix( ring( an, 14.0 ), ring( an, 37.0 ), 0.5 );
        vec3 c = mix( iris2, iris, smoothstep( 0.42, 0.92, r + ( fib - 0.5 ) * 0.22 ) ) * ( 0.88 + 0.24 * fib );
        c *= 0.72 + 0.85 * smoothstep( 0.35, -0.75, e.y + e.x * 0.35 ) * smoothstep( 1.0, 0.55, r );       // (light comes in at the top and falls on the far side)
        c *= mix( 1.0, 0.16, smoothstep( 0.80, 1.02, r ) );                                                // the dark ring round it
        c = mix( vec3( 0.003 ), c, smoothstep( 0.93, 1.10, pu ) );
        c *= mix( 1.0, 0.30, smoothstep( lidY - 0.50, lidY + 0.05, vE.y ) );                               // the lid's soft shade
        vec3 lk = normalize( vLook ); vec2 w = ( lk.xy - vec2( 0.17, 0.32 ) ) * mat2( 0.96, 0.28, -0.28, 0.96 );
        spark = 1.0 - smoothstep( 0.8, 1.25, length( w / vec2( 0.115, 0.145 ) ) ); spark += 0.2 * ( 1.0 - smoothstep( 0.3, 1.4, length( ( lk.xy - vec2( -0.24, -0.27 ) ) / 0.10 ) ) );       // a window caught in it, and the room opposite
        spark *= step( vE.y, lidY + 0.04 );
        diffuseColor.rgb = mix( c, vec3( 1.0 ), min( spark, 1.0 ) * 0.9 );`)
      .replace('#include <opaque_fragment>',
        'outgoingLight += diffuseColor.rgb * ( 0.10 + 0.5 * spark ) * dot( outgoingLight, vec3( 0.6 ) );\n#include <opaque_fragment>');
  };
  return m;
}
const ball = new THREE.SphereGeometry(1, 32, 24);
// an eyelid: a piece of a slightly bigger ball, hinged at the corners of the eye, with a thick dark edge to it
const lidGeo = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI, 0, Math.PI / 2), edgeGeo = new THREE.TorusGeometry(1, 0.05, 7, 28, Math.PI).rotateX(Math.PI / 2);
// its skin: fine short fur combed up and away from the edge, in shade where it goes in under the brow
function lidMat(h, glow) {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(...h.lid).multiplyScalar(Math.max(1.1, 0.075 / h.lid[1])), roughness: 0.85,
    envMapIntensity: 0.6, side: THREE.DoubleSide }),
    u = m.userData.u = { brow: { value: 0.8 } };
  m.onBeforeCompile = (s) => {
    lit(s, glow, 0.3); s.uniforms.brow = u.brow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vL = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vL; uniform float brow; float r2( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1130 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
        float hairs( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( r2( i ), r2( i + vec2( 1, 0 ) ), f.x ), mix( r2( i + vec2( 0, 1 ) ), r2( i + 1.0 ), f.x ), f.y ); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float up_ = atan( vL.y, max( vL.z, 0.02 ) ); vec2 hp = vec2( ( vL.x + 2.0 ) * 46.0 + up_ * 7.0 * vL.x, up_ * 9.0 + 3.0 );
        diffuseColor.rgb *= ( 0.74 + 0.52 * hairs( hp ) ) * mix( 0.5, 1.0, smoothstep( 0.02, 0.22, up_ ) ) * mix( 1.0, 0.55, smoothstep( brow - 0.35, brow + 0.1, up_ ) );`);
  };
  return m;
}

// whiskers: fine hairs, thick at the root and gone to nothing at the tip. Each is a ribbon that always faces you; where it would be
// thinner than a dot of the screen it's drawn a dot wide and fainter instead, so they never flicker
function whiskers(h, ox) {
  const P = [], D = [], R = [], I = [], hair = (o, way, L, r, droop) => {
    const n = 9, pts = []; for (let q = 0; q <= n; q++) { const t = q / n; pts.push([0, 1, 2].map((a) => o[a] + way[a] * L * t + droop[a] * L * t * t)); }
    pts.forEach((p, q) => {
      const a = pts[Math.max(0, q - 1)], b = pts[Math.min(n, q + 1)], d = b.map((v, i) => v - a[i]), at = P.length / 3;
      for (const s of [1, -1]) { P.push(...p); D.push(...d); R.push(s * r * Math.pow(1 - q / n, 0.7) + s * 1e-6); }
      if (q < n) I.push(at, at + 1, at + 2, at + 1, at + 3, at + 2);
    });
    };
  const fz = 0.2415 + h.muzzle + (h.mouth[0] > 0.013 ? -0.004 : 0.003);
  for (const s of [-1, 1]) {
    for (let r = -1; r <= 1; r++) for (let c = 0; c < 4; c++) {
      const j = ((r + 1) * 4 + c) * 0.37 % 1, x = 0.0080 + (c + 0.18 * r) * 0.0030, y = 0.2546 + r * 0.0027 - (x - 0.008) * 0.10;
      if (c === 3 && r === -1) continue;
      hair(ox(s * x, y, fz - c * c * 0.0009), [s * 0.92, 0.10 + r * 0.24 + (j - 0.5) * 0.10, 0.30 - c * 0.14], (0.040 + 0.011 * c + 0.010 * j) * h.hs * 0.95,
        0.00023, [s * 0.02, -0.20 - 0.08 * j, -0.30]);
      }
    for (let i = 0; i < 3; i++) hair(ox(s * (0.0150 + i * 0.0030), 0.2880 - i * 0.0004, 0.2170 - i * 0.002), [s * (0.30 + i * 0.16), 0.85, 0.42],
      (0.024 + 0.004 * (i % 2)) * h.hs, 0.00014, [s * 0.18, -0.28, 0.0]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(D, 3));
  g.setAttribute('wide', new THREE.Float32BufferAttribute(R, 1));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => [0, 0.8, 0.6][i % 3]), 3));
  g.setIndex(I);
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(h.whisker).multiplyScalar(0.72), roughness: 0.55, transparent: true, depthWrite: false,
    side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>',
      '#include <common>\nattribute vec3 along; attribute float wide; varying float vThin;').replace('#include <project_vertex>',
      `#include <project_vertex>
      { vec3 d = normalize( mat3( modelViewMatrix ) * along ), sideways = normalize( cross( d, normalize( mvPosition.xyz ) ) + vec3( 1e-6 ) ); float dot_ = 1.1 * - mvPosition.z / ( projectionMatrix[1][1] * 1000.0 ), r = abs( wide ), w = max( r, dot_ );
        vThin = r / w; mvPosition.xyz += sideways * sign( wide ) * w; gl_Position = projectionMatrix * mvPosition; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vThin;').replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.a *= 0.8 * vThin;');
  };
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

export async function loadCat(id) {
  const buf = await bytes(new URL(`../cats/${id}.cat`, import.meta.url)), n = new DataView(buf).getUint32(0, true),
    h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  let at = 4 + n; const V = h.verts, take = (T, size, k) => { const a = new T(buf, at, V * k); at += V * k * T.BYTES_PER_ELEMENT; return a; };
  const g = new THREE.InstancedBufferGeometry(), set = (name, a, k, norm, use = k) => {
    if (use === k) g.setAttribute(name, new THREE.BufferAttribute(a, k, norm));
    else { const b = new THREE.InterleavedBuffer(a, k); g.setAttribute(name, new THREE.InterleavedBufferAttribute(b, use, 0, norm)); }
  };
  set('position', take(Float32Array, 4, 3), 3);
  set('normal', take(Int8Array, 1, 4), 4, true, 3);
  set('comb', take(Int8Array, 1, 4), 4, true, 3);
  set('coat', take(Uint8Array, 1, 4), 4, true);
  set('skinIndex', take(Uint8Array, 1, 4), 4);
  set('skinWeight', take(Uint8Array, 1, 4), 4, true);
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(at)), 1));
  const COATS = h.coats || MOST;
  g.instanceCount = COATS;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.15, 0), 0.75);

  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.scale.setScalar(h.size);
  const bones = h.bones.map((b) => {
    const o = new THREE.Bone();
    o.name = b;
    o.position.fromArray(h.joints[b]);
    body.add(o);
    return o;
  }), by = Object.fromEntries(bones.map((b) => [b.name, b]));
  const glow = newGlow(), mat = furry(h, glow), skin = new THREE.SkinnedMesh(g, mat);
  skin.boundingSphere = g.boundingSphere;
  skin.castShadow = skin.receiveShadow = true;
  skin.customDepthMaterial = furShadow();
  body.add(skin);
  const under = groundShadow(h, by);
  root.add(under);
  body.updateMatrixWorld(true); skin.bind(new THREE.Skeleton(bones));
  const over = locks(h, g, h.locks || { least: 0.0045, cover: 2.6 }, glow); skin.add(over); over.bind(skin.skeleton);
  // its shadow needs only the skin; far off, fewer coats will do
  const p = new THREE.Vector3(); let coats = COATS;
  skin.onBeforeShadow = () => { g.instanceCount = 1; }; skin.onAfterShadow = () => { g.instanceCount = coats; };
  skin.onBeforeRender = (r, s, cam) => {
    const d = p.setFromMatrixPosition(skin.matrixWorld).distanceTo(cam.position);
    coats = d < 1.6 ? COATS : d < 3 ? Math.round(COATS * 0.67) : d < 6 ? 8 : 5;
    g.instanceCount = coats;
    mat.userData.coats.value = coats;
  };

  // eyes, lids and whiskers ride on the head
  const headAt = new THREE.Vector3().fromArray(h.joints.head), em = eyeMat(h), lm = lidMat(h, glow),
    rimM = new THREE.MeshStandardMaterial({ color: new THREE.Color(...h.rim), roughness: 0.45 }), lids = [], seams = [];
  for (const e of h.eyes) {
    const o = new THREE.Group(), X = new THREE.Vector3(...e.rx), Y = new THREE.Vector3(...e.ry), Z = new THREE.Vector3(...e.g);
    o.position.fromArray(e.c).sub(headAt);
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    // (the socket faces a little outwards; the eye in it looks ahead)
    const b = new THREE.Mesh(ball, em);
    b.scale.setScalar(e.r);
    b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(Math.sign(e.c[0]) * 0.16, 0.04, 1).normalize().applyQuaternion(o.quaternion.clone().invert()));
    o.add(b);
    // (sweet: the upper lids slope down and out, a gentle look)
    const pair = [1, -1].map((s) => {
      const hinge = new THREE.Group(), l = new THREE.Mesh(lidGeo, lm), k = e.r * (s > 0 ? 1.055 : 1.045), edge = new THREE.Mesh(edgeGeo, rimM);
      l.scale.set(k, s * k, k);
      edge.scale.set(k, s > 0 ? k : k * 0.7, k);
      hinge.add(l, edge);
      hinge.rotation.order = 'ZXY';
      if (s > 0) { hinge.rotation.z = -Math.sign(e.c[0]) * (h.sweet || 0); hinge.add(lidFur(h, over.material, k, Math.sign(e.c[0]))); }
      o.add(hinge);
      return hinge;
    });
    const seam = lidFur(h, over.material, e.r * 1.14, 0, true);
    seam.rotation.z = -Math.sign(e.c[0]) * (h.sweet || 0);
    o.add(seam);
    seams.push(seam);
    lids.push(pair);
    by.head.add(o);
  }
  // shut: 0 wide open, 1 shut. Awake, the lid only rests on the top of the iris; shut, the two meet low down in a curve
  const lidsTo = (shut) => {
    const k = Math.pow(shut, h.sleepy ? 1.0 : 1.7), a = lerp(-1.08, 0.46, k), z = lerp(1.06, 0.42, Math.max(0, k * 1.3 - 0.3));
    // (shut, they swell to fill the socket, level with the fur round them)
    const c = Math.min(1, Math.max(0, (k - 0.55) / 0.45)), full = 1 + 0.075 * c * c * (3 - 2 * c);
    // (only once the lids have all but met)
    for (const s of seams) { const q = Math.max(0, (c - 0.78) / 0.22); s.visible = q > 0; s.scale.setScalar(lerp(0.88, 1, q)); }
    for (const [up, low] of lids) { up.rotation.x = a; low.rotation.x = z; up.scale.setScalar(full); low.scale.setScalar(full * 0.998); }
    em.userData.u.lidY.value = Math.sin(-a);
    lm.userData.u.brow.value = 0.85 + a + c * 1.2;
  };
  const ox = (x, y, z) => [x, y, z].map((v, i) => h.piv[i] + (v - h.piv[i]) * h.hs + (i === 1 ? h.up : 0) + (h.off ? h.off[i] : 0));
  const wh = whiskers(h, ox); wh.position.copy(headAt).negate(); by.head.add(wh);
  lidsTo(0);
  return { id, h, glow, under, ground: under.userData.follow, root, body, bones: by, list: bones, skin, mat, lidsTo, pupils: (k) => {
    em.userData.u.open.value = Math.max(k, h.big || 0.45);
  }, whiskers: wh };
}
