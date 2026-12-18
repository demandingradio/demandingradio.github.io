// Carriage: the camera's own look. HDR scene -> (when you hold the Game Boy: the room goes soft
// behind it) -> bloom -> lens (vignette, slight fringe, grain) -> tone map.
import * as THREE from '../vendor/three.module.js';
import { WX_U } from './weather.js';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const HDR = { type: THREE.HalfFloatType };

export class Post {
  constructor(renderer) {
    this.r = renderer;
    this.rtRoom = new THREE.WebGLRenderTarget(4, 4, { ...HDR, samples: 4 });
    this.rtMain = new THREE.WebGLRenderTarget(4, 4, { ...HDR, samples: 4 });
    // the outside on its own, so the drops on the window can show it bent
    this.rtOut = new THREE.WebGLRenderTarget(4, 4, { ...HDR, samples: 4 }); WX_U.tOut.value = this.rtOut.texture;
    this.half = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...HDR, depthBuffer: false }));
    this.bl = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, { ...HDR, depthBuffer: false }));
    this.bl2 = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, { ...HDR, depthBuffer: false }));
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.qs = new THREE.Scene(); this.qs.add(this.quad);
    const mk = (frag, uni) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VS, fragmentShader: frag, depthTest: false, depthWrite: false, toneMapped: false });
    // a 13-tap blur in one direction
    this.blur = mk(`uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv).rgb * 0.196;
        c += (texture2D(t, vUv + dir * 1.41).rgb + texture2D(t, vUv - dir * 1.41).rgb) * 0.297;
        c += (texture2D(t, vUv + dir * 3.29).rgb + texture2D(t, vUv - dir * 3.29).rgb) * 0.0945;
        c += (texture2D(t, vUv + dir * 5.18).rgb + texture2D(t, vUv - dir * 5.18).rgb) * 0.0104;
        gl_FragColor = vec4(c, 1.0); }`, { t: { value: null }, dir: { value: new THREE.Vector2() } });
    this.copy = mk(`uniform sampler2D a, b; uniform float k; varying vec2 vUv;
      void main(){ gl_FragColor = vec4(mix(texture2D(a, vUv).rgb, texture2D(b, vUv).rgb, k), 1.0); }`, { a: { value: null }, b: { value: null }, k: { value: 0 } });
    this.bright = mk(`uniform sampler2D t; uniform float thr; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        gl_FragColor = vec4(c * smoothstep(thr, thr * 2.5, l), 1.0); }`, { t: { value: null }, thr: { value: 1.2 } });
    this.down = mk(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv + px * vec2(-1,-1)).rgb + texture2D(t, vUv + px * vec2(1,-1)).rgb + texture2D(t, vUv + px * vec2(-1,1)).rgb + texture2D(t, vUv + px * vec2(1,1)).rgb;
        gl_FragColor = vec4(c * 0.25, 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.up = mk(`uniform sampler2D t, low; uniform vec2 px; uniform float k; varying vec2 vUv;
      void main(){ vec3 l = (texture2D(low, vUv + px * vec2(-1,-1)).rgb + texture2D(low, vUv + px * vec2(1,-1)).rgb + texture2D(low, vUv + px * vec2(-1,1)).rgb + texture2D(low, vUv + px * vec2(1,1)).rgb) * 0.25;
        gl_FragColor = vec4(texture2D(t, vUv).rgb + l * k, 1.0); }`, { t: { value: null }, low: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } });
    this.comp = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, tBloom: { value: null }, bloomK: { value: 0.06 }, time: { value: 0 }, aspect: { value: 1 }, exposure: { value: 1 }, fade: { value: 0 }, wet: { value: 0 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tScene, tBloom; uniform float bloomK, time, aspect, exposure, fade, wet; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec2 uv = vUv, q = uv - 0.5;
          // water running down the lens when you stand under the shower
          if (wet > 0.0) { float s = sin(uv.x * 40.0 + sin(uv.y * 7.0 + time) * 2.0) * sin(uv.y * 23.0 - time * 3.0); uv += vec2(s * 0.004, s * 0.006) * wet; }
          float ca = 0.0012 * dot(q, q) * 4.0;
          vec3 c = vec3(texture2D(tScene, uv - q * ca).r, texture2D(tScene, uv).g, texture2D(tScene, uv + q * ca).b);
          c += texture2D(tBloom, uv).rgb * bloomK;
          c *= exposure;
          vec2 vq = q; vq.x *= aspect;
          c *= 1.0 - smoothstep(0.35, 1.2, length(vq)) * 0.6;
          c += (h(vUv * 731.0 + fract(time * 13.0)) - 0.5) * 0.012;
          c *= 1.0 - fade;
          gl_FragColor = vec4(max(c, 0.0), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
  }
  setSize(w, h, pr) {
    const W = Math.max(1, Math.floor(w * pr)), H = Math.max(1, Math.floor(h * pr));
    this.W = W; this.H = H;
    this.rtRoom.setSize(W, H); this.rtMain.setSize(W, H); this.rtOut.setSize(W, H); WX_U.res.value.set(W, H);
    for (const t of this.half) t.setSize(W >> 1, H >> 1);
    this.bl.forEach((t, i) => t.setSize(Math.max(1, W >> (i + 1)), Math.max(1, H >> (i + 1))));
    this.bl2.forEach((t, i) => t.setSize(Math.max(1, W >> (i + 1)), Math.max(1, H >> (i + 1))));
    this.comp.uniforms.aspect.value = w / h;
  }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.qs, this.cam); }
  // hold: 0..1 how far the handheld is up at your face (layer 1 = the handheld and carts)
  // the world outside is drawn with its own far camera first, then the compartment over it with a
  // near camera (so neither the Game Boy up close nor the mountains far off lose depth precision)
  room(scene, cam, farCam, target, withHand) {
    const r = this.r;
    r.setRenderTarget(this.rtOut); r.clear();
    r.shadowMap.autoUpdate = false;
    // the outside has no use for the compartment's reflections
    const env = scene.environment; scene.environment = null;
    farCam.layers.set(2); r.render(scene, farCam);
    scene.environment = env;
    this.copy.uniforms.a.value = this.copy.uniforms.b.value = this.rtOut.texture; this.copy.uniforms.k.value = 0;
    this.pass(this.copy, target);
    r.setRenderTarget(target);
    r.autoClear = false; r.clearDepth();
    r.shadowMap.autoUpdate = true;
    cam.layers.set(0); if (withHand) cam.layers.enable(1);
    r.render(scene, cam);
    r.autoClear = true;
  }
  render(scene, cam, farCam, p) {
    const r = this.r, hold = p.hold || 0;
    if (hold > 0.01) {
      this.room(scene, cam, farCam, this.rtRoom, false);
      let src = this.rtRoom;
      const hw = this.half[0].width, hh = this.half[0].height;
      for (let i = 0; i < 2; i++) {
        const s = (1 + i * 1.5) * hold * 1.6;
        this.blur.uniforms.t.value = src.texture; this.blur.uniforms.dir.value.set(s / hw, 0); this.pass(this.blur, this.half[0]);
        this.blur.uniforms.t.value = this.half[0].texture; this.blur.uniforms.dir.value.set(0, s / hh); this.pass(this.blur, this.half[1]);
        src = this.half[1];
      }
      this.copy.uniforms.a.value = this.rtRoom.texture; this.copy.uniforms.b.value = this.half[1].texture; this.copy.uniforms.k.value = Math.min(1, hold * 1.3);
      this.pass(this.copy, this.rtMain);
      cam.layers.set(1);
      r.setRenderTarget(this.rtMain); r.autoClear = false; r.clearDepth(); r.shadowMap.autoUpdate = false; r.render(scene, cam); r.shadowMap.autoUpdate = true; r.autoClear = true;
    } else this.room(scene, cam, farCam, this.rtMain, true);
    cam.layers.enableAll();
    // bloom: bright pass, a chain of downsamples, then back up
    this.bright.uniforms.t.value = this.rtMain.texture; this.pass(this.bright, this.bl[0]);
    for (let i = 1; i < 5; i++) { this.down.uniforms.t.value = this.bl[i - 1].texture; this.down.uniforms.px.value.set(0.5 / this.bl[i - 1].width, 0.5 / this.bl[i - 1].height); this.pass(this.down, this.bl[i]); }
    let low = this.bl[4];
    for (let i = 3; i >= 0; i--) { this.up.uniforms.t.value = this.bl[i].texture; this.up.uniforms.low.value = low.texture; this.up.uniforms.px.value.set(0.5 / low.width, 0.5 / low.height); this.up.uniforms.k.value = 0.9; this.pass(this.up, this.bl2[i]); low = this.bl2[i]; }
    const u = this.comp.uniforms;
    u.tScene.value = this.rtMain.texture; u.tBloom.value = this.bl2[0].texture;
    u.time.value = p.time || 0; u.exposure.value = p.exposure || 1; u.fade.value = p.fade || 0; u.wet.value = p.wet || 0;
    this.pass(this.comp, null);
  }
}
