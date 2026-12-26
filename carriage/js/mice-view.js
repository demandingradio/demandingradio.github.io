// Carriage, the mice: drawing it. The tunnel goes over the train's own picture; where there are slats, the train is seen through them, from inside
// its walls. makeView is called once, by mice.js, with:
//   A      what main.js gave mice.js (scene, renderer, post and cam are used here)
//   Y      where you've got to; made: the tunnel (mice-make.js); cam: the small camera; rcam: its place on the train, and how wide it sees
//   people()   everybody aboard
// It gives back small(): you're a mouse; look(exposure): what post.js needs, or null; cut(rc) and uncut(rc): before and after main.js draws.
import * as THREE from '../vendor/three.module.js';
import { carAt } from './train-measure.js';

const LAMP = 1.05;                                                   // the exposure the tunnels are lit for

export function makeView({ A, Y, made, cam, rcam, people }) {
  const { scene, renderer, post } = A;
  const small = () => Y.state === 'mouse' || Y.state === 'squeeze', clipM = new THREE.Matrix4(), plane = new THREE.Plane(), pt = new THREE.Vector3(),
    clip = new THREE.Vector4(), q4 = new THREE.Vector4();
  let clipped = false;
  // the slats you could be looking out of now, if any
  function window() {
    if (!small() || Y.m.way !== 'main') return null;
    let b = null, d = 1e9;
    for (const c of made.ride.track.collars) if (c.face !== 'track') { const e = c.s - Y.m.s; if (e > -14 && e < 150 && Math.abs(e) < d) { d = Math.abs(e); b = c; } }
    return b;
  }
  // through the slats you only ever see the car you're under, so the others needn't be drawn: everything of theirs is put away for the moment, and brought back after
  const away = [];
  function alone() {
    const put = (o, k) => { if (o.visible && k !== Y.k) { o.visible = false; away.push(o); } };
    for (const o of scene.children) { const n = /^(?:car|use)(\d+)$/.exec(o.name); if (n) put(o, +n[1]); else if (o.name === 'toy') put(o, 12); }
    for (const c of people()) put(c.group, carAt(c.group.position.z));
  }
  // the train, seen from inside its walls: cut away everything on this side of the panelling
  function cut(rc) {
    const c = window(); if (!c) return; const side = Math.sign(c.c[0]); alone();
    if (c.face === 'floor') plane.set(pt.set(0, 1, 0), -0.035);
    else if (c.face === 'ceiling') plane.set(pt.set(0, -1, 0), 2.12);
    else if (side > 0) plane.set(pt.set(-1, 0, 0), 1.3 - 0.1); else plane.set(pt.set(1, 0, 0), 2.25 - 0.1);
    rc.updateMatrixWorld();
    plane.applyMatrix4(rc.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    if (clip.w > -0.004) return;
    const M = rc.projectionMatrix, e = M.elements;
    clipM.copy(M);
    q4.x = (Math.sign(clip.x) + e[8]) / e[0];
    q4.y = (Math.sign(clip.y) + e[9]) / e[5];
    q4.z = -1;
    q4.w = (1 + e[10]) / e[14];
    clip.multiplyScalar(2 / clip.dot(q4));
    e[2] = clip.x;
    e[6] = clip.y;
    e[10] = clip.z + 1;
    e[14] = clip.w;
    clipped = true;
  }
  function uncut(rc) { for (const o of away) o.visible = true; away.length = 0; if (clipped) { rc.projectionMatrix.copy(clipM); clipped = false; } }
  const gain = new THREE.Mesh(new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ uniforms: { k: { value: 1 } }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform float k; void main(){ gl_FragColor = vec4(vec3(k), 1.0); }', blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, depthTest: false, depthWrite: false, toneMapped: false })),
    gs = new THREE.Scene(), gc = new THREE.Camera();
  gain.frustumCulled = false;
  gs.add(gain);
  let dots = null, copy = null;
  function over(target, exposure) {
    const r = renderer;
    cam.fov = rcam.fov;
    cam.aspect = A.cam.aspect;
    cam.updateProjectionMatrix();
    r.setRenderTarget(target);
    r.autoClear = false;
    r.shadowMap.autoUpdate = false;
    gain.material.uniforms.k.value = exposure / LAMP; r.render(gs, gc); r.clearDepth(); r.render(made.ride.draw.scene, cam);
    r.clearDepth(); if (Y.state === 'mouse') r.render(made.self.scene, cam);
    if (made.ride.theme.special === 'pixels') {                             // the Game Boy's: big dots, in four greens
      if (!dots) {
        copy = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
        copy.texture.magFilter = copy.texture.minFilter = THREE.LinearFilter;
        dots = new THREE.Mesh(new THREE.PlaneGeometry(2, 2),
          new THREE.ShaderMaterial({ uniforms: { t: { value: copy.texture }, n: { value: new THREE.Vector2() } },
            vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', depthTest: false, depthWrite: false,
            toneMapped: false,
          fragmentShader: `uniform sampler2D t; uniform vec2 n; varying vec2 u; float b2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); } float b4(vec2 a){ return b2(0.5 * a) * 0.25 + b2(a); }
            void main(){ vec2 g = floor(u * n), c = (g + 0.5) / n; vec3 q = texture2D(t, c).rgb; float l = pow(clamp(dot(q, vec3(0.3, 0.55, 0.15)) * 1.15, 0.0, 1.0), 0.5) * 3.0 + (b4(g) - 0.5) * 0.85; l = floor(clamp(l + 0.5, 0.0, 3.0));
              vec3 o = l < 0.5 ? vec3(0.004, 0.034, 0.004) : l < 1.5 ? vec3(0.026, 0.12, 0.026) : l < 2.5 ? vec3(0.28, 0.44, 0.006) : vec3(0.5, 0.72, 0.03); vec2 e = fract(u * n); o *= 1.0 - 0.16 * step(0.86, max(e.x, e.y)); gl_FragColor = vec4(o, 1.0); }` }));
        dots.frustumCulled = false;
        dots.scene = new THREE.Scene();
        dots.scene.add(dots);
      }
      if (copy.width !== target.width || copy.height !== target.height) copy.setSize(target.width, target.height);
      post.copy.uniforms.a.value = post.copy.uniforms.b.value = target.texture;
      post.copy.uniforms.k.value = 0;
      post.pass(post.copy, copy);
      const h = 200;
      dots.material.uniforms.n.value.set(Math.round(h * cam.aspect), h);
      r.setRenderTarget(target);
      r.render(dots.scene, gc);
    }
    r.autoClear = true; r.shadowMap.autoUpdate = true;
  }
  // what post.js needs: whether there's anything of the train to see, and what goes over it
  function look(exposure) {
    if (!small()) return null;
    return { blank: !window(), over: (target) => over(target, exposure), exposure: LAMP };
  }
  return { small, look, cut, uncut };
}
