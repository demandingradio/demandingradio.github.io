// Again '26: post-processing. Scene -> HDR target -> bloom -> composite (rewind tape effect, vignette, tone map).
import * as THREE from '../vendor/three.module.js';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export class Post {
  constructor(renderer) {
    this.r = renderer;
    const opts = { type: THREE.HalfFloatType, depthBuffer: true };
    this.rtScene = new THREE.WebGLRenderTarget(4, 4, { ...opts, samples: 4 });
    this.rtA = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.rtB = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.qscene = new THREE.Scene();
    this.qscene.add(this.quad);
    this.bright = new THREE.ShaderMaterial({
      uniforms: { t: { value: null }, thr: { value: 1.0 } }, vertexShader: VS, toneMapped: false,
      fragmentShader: `uniform sampler2D t; uniform float thr; varying vec2 vUv;
        void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b));
          gl_FragColor = vec4(c * smoothstep(thr, thr + 0.8, l), 1.0); }`,
    });
    this.blur = new THREE.ShaderMaterial({
      uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: VS, toneMapped: false,
      fragmentShader: `uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
        void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227;
          c += (texture2D(t, vUv + dir * 1.385).rgb + texture2D(t, vUv - dir * 1.385).rgb) * 0.316;
          c += (texture2D(t, vUv + dir * 3.231).rgb + texture2D(t, vUv - dir * 3.231).rgb) * 0.070;
          gl_FragColor = vec4(c, 1.0); }`,
    });
    this.comp = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, tBloom: { value: null }, bloomK: { value: 0.9 }, rew: { value: 0 }, time: { value: 0 },
        flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 1, 1) }, aspect: { value: 1 }, dim: { value: 0 } },
      vertexShader: VS,
      fragmentShader: `uniform sampler2D tScene, tBloom; uniform float bloomK, rew, time, flash, aspect, dim; uniform vec3 flashCol; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec2 uv = vUv;
          if (rew > 0.0) {
            // the tape running backwards: a rolling tracking band, a fine wobble, colour fringes
            float band = smoothstep(0.0, 0.06, abs(fract(uv.y * 0.7 - time * 0.9) - 0.5) - 0.42);
            uv.x += (sin(uv.y * 210.0 + time * 60.0) * 0.0012 + (1.0 - band) * 0.006 * sin(time * 40.0)) * rew;
          }
          float ca = 0.0025 * rew;
          vec3 c = vec3(texture2D(tScene, uv + vec2(ca, 0.0)).r, texture2D(tScene, uv).g, texture2D(tScene, uv - vec2(ca, 0.0)).b);
          c += texture2D(tBloom, uv).rgb * bloomK;
          if (rew > 0.0) {
            // a cool, slightly crushed picture with scan lines, grain and a bright tracking band rolling up
            float g = dot(c, vec3(0.299, 0.587, 0.114));
            c = mix(c, vec3(g) * vec3(0.7, 0.92, 1.2), 0.38 * rew);
            c = mix(c, c * c * 1.6, 0.25 * rew);
            c *= 1.0 - 0.16 * rew * (0.5 + 0.5 * sin(vUv.y * 700.0));
            float tb = exp(-pow((fract(vUv.y * 0.7 - time * 0.9) - 0.5) * 30.0, 2.0));
            c += vec3(0.25, 0.3, 0.4) * tb * rew * (0.6 + 0.4 * hash(vec2(floor(vUv.x * 160.0), time)));
            c += (hash(vUv * 400.0 + time) - 0.5) * 0.05 * rew;
          }
          c = mix(c, flashCol * 2.0, flash);
          vec2 q = vUv - 0.5; q.x *= aspect;
          c *= 1.0 - smoothstep(0.45, 1.15, length(q)) * 0.55;
          c *= 1.0 - dim;
          gl_FragColor = vec4(max(c, 0.0), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
  }
  setSize(w, h, pr) {
    const W = Math.max(1, Math.floor(w * pr)), H = Math.max(1, Math.floor(h * pr));
    this.rtScene.setSize(W, H);
    this.rtA.setSize(W >> 1, H >> 1);
    this.rtB.setSize(W >> 1, H >> 1);
    this.comp.uniforms.aspect.value = w / h;
  }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.qscene, this.cam); }
  render(scene, camera, p) {
    const r = this.r;
    r.setRenderTarget(this.rtScene);
    r.render(scene, camera);
    this.bright.uniforms.t.value = this.rtScene.texture;
    this.pass(this.bright, this.rtA);
    const tw = 1 / this.rtA.width, th = 1 / this.rtA.height;
    for (let i = 0; i < 3; i++) {
      const s = 1 + i * 1.6;
      this.blur.uniforms.t.value = this.rtA.texture; this.blur.uniforms.dir.value.set(tw * s, 0); this.pass(this.blur, this.rtB);
      this.blur.uniforms.t.value = this.rtB.texture; this.blur.uniforms.dir.value.set(0, th * s); this.pass(this.blur, this.rtA);
    }
    const u = this.comp.uniforms;
    u.tScene.value = this.rtScene.texture; u.tBloom.value = this.rtA.texture;
    u.rew.value = p.rew || 0; u.time.value = p.time || 0; u.flash.value = p.flash || 0; u.dim.value = p.dim || 0;
    if (p.flashCol) u.flashCol.value.copy(p.flashCol);
    this.pass(this.comp, null);
  }
}
