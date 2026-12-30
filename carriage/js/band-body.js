// Carriage: the tiny orchestra: what they look like. All thirteen, their instruments, their stands and seats and the inside of the piano are one
// mesh with one picture (people/band.bin and people/band.webp, made by light.html in the band's own folder), so they cost one thing to draw.
//   makeBand()   promises { mesh, players, spot, seat, bulbs, moved(q), place(...), mat }
// They're worked out life size in a space of their own (x to the player's right as you look in, y up, z towards you; one unit is about a metre to
// them), and the mesh is put in the piano at about a sixth of that. Their bones aren't in the scene: moved(q) copies a player's to the card.
import * as THREE from '../vendor/three.module.js';
import { small } from './shrink.js';
import { makePlayer } from './band-winds.js';

const HERE = new URL('../people/', import.meta.url);
// the band's own light: a string of tiny bulbs, a reading lamp, the glow inside the lid. Worked out in their own material, so the train has no more lamps than before
const LAMPS = [[[-1.36, 1.55, 2.35], [1, .5, .2], 2.6], [[1.2, 3.0, -1.2], [1, .58, .28], 2.7], [[4.9, 2.2, 2.6], [1, .54, .24], 2.3], [[-3.2, 2.4, .6], [1, .54, .24], 1.9], [[1.0, 3.6, 6.4], [1, .74, .5], 1.9]];

async function unpack(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  let b = await r.arrayBuffer(); if (new Uint8Array(b)[0] === 0x1f) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new Uint32Array(b, 4, 1)[0]; return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), b, at: 8 + n };
}

export async function makeBand() {
  const [{ head, b, at }, map] = await Promise.all([unpack(new URL('band.bin', HERE)), small(new URL('band.webp', HERE), { alpha: true, anisotropy: 4 })]);
  const N = head.chunks.reduce((s, c) => s + c.n, 0), T = head.chunks.reduce((s, c) => s + c.t, 0), pos = new Float32Array(N * 3), nor = new Int8Array(N * 4), uv = new Uint16Array(N * 2), si = new Uint16Array(N * 4), sw = new Uint8Array(N * 4), col = new Uint8Array(N * 4), how = new Uint8Array(N * 4), ix = new Uint32Array(T);
  const players = head.players.map(makePlayer), bones = [], first = new Map(); for (const q of players) { first.set(q, bones.length); bones.push(...q.list, ...q.nodes); } const still = bones.length; bones.push(new THREE.Object3D());
  let v0 = 0, t0 = 0;
  for (const c of head.chunks) {
    const q = players.find((p) => p.id === c.name), base = q ? first.get(q) : still, A = (k, Type, n) => new Type(b, at + c[k], n), p = A('pos', Uint16Array, c.n * 3), n = A('nor', Int8Array, c.n * 3), u = A('uv', Uint16Array, c.n * 2), s = A('si', Uint8Array, c.n * 4), w = A('sw', Uint8Array, c.n * 4), l = A('col', Uint8Array, c.n * 3), h = A('how', Uint8Array, c.n * 3), x = A('ix', Uint16Array, c.t);
    for (let i = 0; i < c.n; i++) { const o = v0 + i; for (let j = 0; j < 3; j++) { pos[o * 3 + j] = c.lo[j] + p[i * 3 + j] / 65535 * (c.hi[j] - c.lo[j]); nor[o * 4 + j] = n[i * 3 + j]; col[o * 4 + j] = l[i * 3 + j]; how[o * 4 + j] = h[i * 3 + j]; } col[o * 4 + 3] = c.name === 'piano' ? 0 : 255; uv[o * 2] = u[i * 2]; uv[o * 2 + 1] = 65535 - u[i * 2 + 1]; for (let j = 0; j < 4; j++) { si[o * 4 + j] = base + s[i * 4 + j]; sw[o * 4 + j] = w[i * 4 + j]; } }
    for (let i = 0; i < c.t; i++) ix[t0 + i] = v0 + x[i]; v0 += c.n; t0 += c.t;
  }
  const g = new THREE.BufferGeometry(), put = (k, a, n, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, n, norm)); put('position', pos, 3); put('normal', nor, 4, true); put('uv', uv, 2, true); put('skinIndex', si, 4); put('skinWeight', sw, 4, true); put('bandCol', col, 4, true); put('bandHow', how, 4); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const S = head.shade, lit = { value: 0 }, mat = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, alphaTest: .35, roughness: 1, metalness: 1, envMapIntensity: .8 });
  const uni = { bandLit: lit, bandDown: { value: 0 }, bandPer: { value: 1 }, bandAt: { value: LAMPS.map(([p]) => new THREE.Vector3(...p)) }, bandGlow: { value: LAMPS.map(([, c, k]) => new THREE.Color(...c).multiplyScalar(k)) }, bandBox: { value: new THREE.Vector4(S.x0, S.z0, 1 / (S.x1 - S.x0), 1 / (S.z1 - S.z0)) }, bandShade: { value: new THREE.Vector4(S.at[0], 1 - S.at[1], S.at[2], -S.at[3]) } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni); const V = 'varying vec4 vHow; varying vec3 vTint; varying vec3 vBand; varying vec3 vTo[ 5 ];\n';
    sh.vertexShader = 'attribute vec4 bandCol; attribute vec4 bandHow; uniform vec3 bandAt[ 5 ]; uniform float bandDown;\n' + V + sh.vertexShader.replace('#include <project_vertex>', `transformed.y -= bandCol.a * bandDown;      // (all of them and their things, sunk below the strings: band.js)
#include <project_vertex>
      vHow = vec4( bandHow.x / 255.0, bandHow.y / 255.0, bandHow.z, bandCol.a ); vTint = pow( bandCol.rgb, vec3( 2.2 ) ); vBand = transformed;
      #pragma unroll_loop_start
      for ( int i = 0; i < 5; i ++ ) { vTo[ i ] = ( modelViewMatrix * vec4( bandAt[ i ], 1.0 ) ).xyz - mvPosition.xyz; }
      #pragma unroll_loop_end
`);
    sh.fragmentShader = 'uniform float bandLit; uniform float bandPer; uniform vec3 bandGlow[ 5 ]; uniform vec4 bandBox; uniform vec4 bandShade;\n' + V + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        if ( vHow.w > 0.5 && vBand.y < -0.1 ) discard; float kind = floor( vHow.z + 0.5 ); if ( kind != 2.0 ) diffuseColor.a = 1.0; diffuseColor.rgb *= vTint;
        // (it's darker low down among them, and round everything that stands on the floor)
        vec2 on = ( vBand.xz - bandBox.xy ) * bandBox.zw; float near = texture2D( map, bandShade.xy + bandShade.zw * clamp( on, 0.004, 0.996 ) ).r;
        float shade = kind == 5.0 ? near : kind == 4.0 ? 1.0 : mix( 0.45 + 0.55 * near, 1.0, smoothstep( 0.05, 0.9, vBand.y ) );`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = max( vHow.x, 0.08 );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vHow.y;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= shade; reflectedLight.indirectSpecular *= shade; reflectedLight.directDiffuse *= shade;
        float skin = kind == 1.0 || kind == 6.0 ? 1.0 : 0.0;
        #pragma unroll_loop_start
        for ( int i = 0; i < 5; i ++ ) { {
          float d2 = dot( vTo[ i ], vTo[ i ] ) * bandPer; vec3 to = normalize( vTo[ i ] ); float nl = dot( geometryNormal, to );
          vec3 c = bandGlow[ i ] * bandLit * shade / ( 1.0 + d2 * 0.55 ); vec3 wrap = clamp( ( vec3( nl ) + vec3( 0.3, 0.16, 0.1 ) * skin ) / ( 1.0 + vec3( 0.3, 0.16, 0.1 ) * skin ), 0.0, 1.0 );
          reflectedLight.directDiffuse += wrap * c * material.diffuseColor; vec3 hv = normalize( to + geometryViewDir ); float a = material.roughness * material.roughness, nh = max( dot( geometryNormal, hv ), 0.0 ), q = nh * nh * ( a * a - 1.0 ) + 1.0;
          reflectedLight.directSpecular += max( nl, 0.0 ) * c * material.specularColor * min( a * a / ( q * q ), 60.0 ) * 0.25;
        } }
        #pragma unroll_loop_end
`)
      .replace('#include <opaque_fragment>', 'if ( kind == 4.0 ) outgoingLight = diffuseColor.rgb * ( 0.25 + 1.6 * bandLit );\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'tiny band';
  // bones to the card: only those of whoever has moved
  const inv = bones.map(() => new THREE.Matrix4()); for (const q of players) q.list.forEach((o, i) => inv[first.get(q) + i].copy(o.matrixWorld).invert());
  const skel = new THREE.Skeleton(bones, inv), mesh = new THREE.SkinnedMesh(g, mat), M = new THREE.Matrix4(); mesh.name = 'tiny band'; mesh.bindMode = THREE.DetachedBindMode; mesh.bind(skel, new THREE.Matrix4()); mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(.9, .8, .3), 4.6); mesh.castShadow = false; mesh.receiveShadow = false; skel.computeBoneTexture(); skel.update = () => {};
  const write = (i) => { M.multiplyMatrices(bones[i].matrixWorld, inv[i]).toArray(skel.boneMatrices, i * 16); }; for (let i = 0; i < bones.length; i++) write(i);
  const moved = (q) => { const a = first.get(q), n = q.list.length + q.nodes.length; for (let i = a; i < a + n; i++) write(i); skel.boneTexture.needsUpdate = true; };
  for (const q of players) { const s = head.spot[q.id]; q.group.position.set(s.x, s.y, s.z); q.group.rotation.y = s.yaw; q.group.updateMatrixWorld(true); moved(q); }
  // only the piano's own strings, or the band as well (the piano's are first in the list)
  const show = (all) => g.setDrawRange(0, all ? T : head.chunks[0].t); show(false);
  // the soft light round each of the little bulbs: squares that always face you
  const bp = [], bc = [], bi = []; head.bulbs.forEach((q, i) => { for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { bp.push(...q.p); bc.push(...(i ? q.c : [0.3, 0.17, 0.07]), a, c, q.s * (i ? 1 : 0.55), i); } bi.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const bg = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(new Float32Array(bc), 7); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('tint', new THREE.InterleavedBufferAttribute(ib, 3, 0)); bg.setAttribute('way', new THREE.InterleavedBufferAttribute(ib, 4, 3)); bg.setIndex(bi); bg.boundingSphere = mesh.boundingSphere;
  const beads = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, t: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: 'attribute vec3 tint; attribute vec4 way; uniform float t; varying vec2 v; varying vec3 c; void main(){ v = way.xy; c = tint * ( 0.85 + 0.15 * sin( t * 0.9 + way.w * 1.7 ) ); vec4 m = modelViewMatrix * vec4( position, 1.0 ); m.xy += way.xy * way.z * 0.5 * length( modelViewMatrix[ 0 ].xyz ); m.z += 0.012; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'uniform float k; varying vec2 v; varying vec3 c; void main(){ float r = length( v ); gl_FragColor = vec4( c * k * 0.34 * ( pow( max( 1.0 - r, 0.0 ), 3.0 ) + 0.8 * smoothstep( 0.22, 0.0, r ) ), 1.0 ); }' })); beads.castShadow = false; beads.renderOrder = 3;
  return { mesh, beads, show, mat, players, spot: head.spot, bulbs: head.bulbs, moved, lit, uni, tris: T / 3 };
}
