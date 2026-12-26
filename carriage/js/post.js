// Carriage: the camera's own look. HDR scene -> (when you hold the Game Boy: the room goes soft
// behind it) -> bloom -> lens (vignette, slight fringe, grain) -> tone map.
import * as THREE from '../vendor/three.module.js';
import { WX_U } from './weather.js';
import { soft } from './util.js';
import { L_ROOM, L_HAND, L_OUT } from './layers.js';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const HDR = { type: THREE.HalfFloatType }, DEEP = { ...HDR, samples: 4, resolveDepthBuffer: false };         // (nothing reads how deep a picture was once it's drawn)

export class Post {
  constructor(renderer) {
    this.r = renderer;
    this.rtRoom = new THREE.WebGLRenderTarget(4, 4, DEEP);         // (full size only once it's needed: a handheld at your face)
    this.rtMain = new THREE.WebGLRenderTarget(4, 4, DEEP);
    // the outside on its own, so the drops on the window can show it bent
    this.rtOut = new THREE.WebGLRenderTarget(4, 4, { ...DEEP, storeMultisampledDepthBuffer: false }); WX_U.tOut.value = this.rtOut.texture;
    this.half = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...HDR, depthBuffer: false }));
    this.bl = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, { ...HDR, depthBuffer: false }));
    this.bl2 = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, { ...HDR, depthBuffer: false }));
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.qs = new THREE.Scene(); this.qs.add(this.quad);
    const mk = (frag, uni) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VS, fragmentShader: frag, depthTest: false,
      depthWrite: false, toneMapped: false });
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
      void main(){ vec3 c = clamp(texture2D(t, vUv).rgb, 0.0, 400.0); if (c.r != c.r || c.g != c.g || c.b != c.b) c = vec3(0.0); float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        gl_FragColor = vec4(c * smoothstep(thr, thr * 2.5, l), 1.0); }`, { t: { value: null }, thr: { value: 1.2 } });
    this.down = mk(`uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv + px * vec2(-1,-1)).rgb + texture2D(t, vUv + px * vec2(1,-1)).rgb + texture2D(t, vUv + px * vec2(-1,1)).rgb + texture2D(t, vUv + px * vec2(1,1)).rgb;
        gl_FragColor = vec4(c * 0.25, 1.0); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.up = mk(`uniform sampler2D t, low; uniform vec2 px; uniform float k; varying vec2 vUv;
      void main(){ vec3 l = (texture2D(low, vUv + px * vec2(-1,-1)).rgb + texture2D(low, vUv + px * vec2(1,-1)).rgb + texture2D(low, vUv + px * vec2(-1,1)).rgb + texture2D(low, vUv + px * vec2(1,1)).rgb) * 0.25;
        gl_FragColor = vec4(texture2D(t, vUv).rgb + l * k, 1.0); }`, { t: { value: null }, low: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } });
    this.comp = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, tBloom: { value: null }, bloomK: { value: 0.06 }, time: { value: 0 },
        aspect: { value: 1 }, exposure: { value: 1 }, fade: { value: 0 }, wet: { value: 0 }, drunk: { value: 0 },
        lids: { value: 0 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tScene, tBloom; uniform float bloomK, time, aspect, exposure, fade, wet, drunk, lids; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec2 uv = vUv, q = uv - 0.5;
          // water running down the lens when you stand under the shower
          if (wet > 0.0) { float s = sin(uv.x * 40.0 + sin(uv.y * 7.0 + time) * 2.0) * sin(uv.y * 23.0 - time * 3.0); uv += vec2(s * 0.004, s * 0.006) * wet; }
          // a lot to drink: the picture swims a little, and there are two of everything
          if (drunk > 0.02) uv += vec2(sin(uv.y * 5.0 + time * 0.9), sin(uv.x * 4.0 + time * 0.7)) * 0.0035 * drunk;
          float ca = 0.0012 * dot(q, q) * 4.0;
          vec3 c = vec3(texture2D(tScene, uv - q * ca).r, texture2D(tScene, uv).g, texture2D(tScene, uv + q * ca).b);
          if (drunk > 0.02) { vec2 o = vec2(0.010 + 0.008 * sin(time * 0.6), 0.005 * sin(time * 0.43 + 1.0)) * drunk;
            c = mix(c, (texture2D(tScene, uv + o).rgb + texture2D(tScene, uv - o).rgb) * 0.5, min(0.9, drunk * 1.2)); }
          c += texture2D(tBloom, uv).rgb * bloomK * (1.0 + drunk);
          c *= exposure;
          vec2 vq = q; vq.x *= aspect;
          c *= 1.0 - smoothstep(0.35, 1.2, length(vq)) * 0.6;
          c += (h(vUv * 731.0 + fract(time * 13.0)) - 0.5) * 0.012;
          c *= 1.0 - fade;
          // heavy eyelids: the dark comes down from the top and up from the bottom (1: shut)
          if (lids > 0.001) c *= 1.0 - smoothstep(1.12 - lids * 1.4, 1.42 - lids * 1.4, abs(q.y) * 2.0);
          gl_FragColor = vec4(max(c, 0.0), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
  }
  setSize(w, h, pr) {
    const W = Math.max(1, Math.floor(w * pr)), H = Math.max(1, Math.floor(h * pr));
    this.W = W; this.H = H;
    if (this.rtRoom.width > 4) this.rtRoom.setSize(W, H); this.rtMain.setSize(W, H); this.rtOut.setSize(W, H); WX_U.res.value.set(W, H);
    for (const t of this.half) t.setSize(W >> 1, H >> 1);
    this.bl.forEach((t, i) => t.setSize(Math.max(1, W >> (i + 1)), Math.max(1, H >> (i + 1))));
    this.bl2.forEach((t, i) => t.setSize(Math.max(1, W >> (i + 1)), Math.max(1, H >> (i + 1))));
    this.comp.uniforms.aspect.value = w / h;
  }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.qs, this.cam); }
  // hold: 0..1 how far the handheld is up at your face (layer 1 = the handheld and carts)
  // the world outside is drawn with its own far camera first, then the compartment over it with a
  // near camera (so neither the Game Boy up close nor the mountains far off lose depth precision)
  room(passes, cam, farCam, target, withHand, wetGlass) {
    const r = this.r;
    r.shadowMap.autoUpdate = false; farCam.layers.set(L_OUT);
    // with drops or frost on the windows the outside is needed as a picture of its own, for them to bend; otherwise straight in
    r.setRenderTarget(wetGlass ? this.rtOut : target); r.clear(); r.render(passes.outside, farCam);
    if (wetGlass) {
      this.copy.uniforms.a.value = this.copy.uniforms.b.value = this.rtOut.texture; this.copy.uniforms.k.value = 0;
      this.pass(this.copy, target);
    }
    r.setRenderTarget(target);
    r.autoClear = false; r.clearDepth();
    r.shadowMap.autoUpdate = true;
    cam.layers.set(L_ROOM); if (withHand) cam.layers.enable(L_HAND);
    // (toy.js: the real train, drawn through the toy's windows)
    if (this.within) this.within(target, () => r.render(passes.inside, cam)); else r.render(passes.inside, cam);
    r.autoClear = true;
  }
  // make every surface's program before the doors open, for the two ways room() draws, so that nothing has to be made (and
  // the picture stop for it) the first time it's seen. The programs depend on where they draw to and which lamps and
  // reflections reach them, so all of that has to be just as it is in room().
  async prepare(scene, passes, cam, farCam) {
    const r = this.r, out = [], rest = []; passes.ready(cam);
    farCam.layers.set(L_OUT); scene.traverse((o) => { (farCam.layers.test(o.layers) ? out : rest).push(o); });
    const only = (list) => ({ traverse: (f) => list.forEach(f), traverseVisible() {} });   // (the lamps come from the whole scene)
    r.setRenderTarget(this.rtMain);
    cam.layers.set(L_ROOM); cam.layers.enable(L_HAND); const a = r.compileAsync(only(rest), cam, passes.inside);
    const b = r.compileAsync(only(out), farCam, passes.outside);
    r.setRenderTarget(null); cam.layers.enableAll();
    // the graphics card makes them side by side; if it never says it has finished, start anyway
    await Promise.race([Promise.all([a, b]), new Promise((ok) => setTimeout(ok, 40000))]);
  }
  // draw a few more of the things you haven't come to yet, out of sight (passes.js)
  rehearse(passes) {
    if (passes.todo === null) return; if (!this.rtTry) { this.rtTry = this.rtMain.clone(); this.rtTry.setSize(8, 8); }
    passes.rehearse(this.r, this.rtTry);
  }
  // keep the last picture, to melt from it into the next one
  keep() {
    if (!this.rtOld) this.rtOld = new THREE.WebGLRenderTarget(4, 4, { ...HDR, depthBuffer: false });
    this.rtOld.setSize(this.W, this.H); const u = this.copy.uniforms; u.a.value = u.b.value = this.rtMain.texture;
    u.k.value = 0; this.pass(this.copy, this.rtOld); this.oldK = 1;
    if (!this.melt) this.melt = new THREE.ShaderMaterial({ uniforms: { t: { value: this.rtOld.texture }, k: { value: 1 } },
      vertexShader: VS,
      fragmentShader: `uniform sampler2D t; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, k); }`,
      transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  }
  // p: hold, and what the lens does (time, exposure, wet, drunk, lids, fade); wetGlass: there are drops or frost on the windows;
  // small: the mouse tunnels' picture (mice.js), if you're in one
  render(passes, cam, farCam, p) {
    const r = this.r, hold = p.hold || 0; if (!(p.small && p.small.blank)) passes.ready(cam);
    // small, in the tunnels (mice.js): the train's only drawn if there are slats to see it through, and the tunnel goes over it
    if (p.small && p.small.blank) { r.setRenderTarget(this.rtMain); r.clear(); }
    else if (hold > 0.01) {
      if (this.rtRoom.width !== this.W || this.rtRoom.height !== this.H) this.rtRoom.setSize(this.W, this.H);
      this.room(passes, cam, farCam, this.rtRoom, false, p.wetGlass);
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
      cam.layers.set(L_HAND);
      r.setRenderTarget(this.rtMain); r.autoClear = false; r.clearDepth(); r.shadowMap.autoUpdate = false;
      r.render(passes.inside, cam); r.shadowMap.autoUpdate = true; r.autoClear = true;
    } else this.room(passes, cam, farCam, this.rtMain, true, p.wetGlass);
    cam.layers.enableAll(); if (p.small) p.small.over(this.rtMain);
    if (this.oldK > 0) {
      this.melt.uniforms.k.value = soft(this.oldK); r.autoClear = false; this.pass(this.melt, this.rtMain); r.autoClear = true;
    }
    this.lens(p);
  }
  // the film before the game (opening.js): a scene of its own, through the same lens
  filmInto() { this.r.setRenderTarget(this.rtMain); }
  film(scene, cam, p) { const r = this.r; r.setRenderTarget(this.rtMain); r.clear(); r.render(scene, cam); this.lens(p); }
  // bloom: bright pass, a chain of downsamples, then back up; and the lens itself
  lens(p) {
    this.bright.uniforms.t.value = this.rtMain.texture; this.pass(this.bright, this.bl[0]);
    for (let i = 1; i < 5; i++) {
      this.down.uniforms.t.value = this.bl[i - 1].texture;
      this.down.uniforms.px.value.set(0.5 / this.bl[i - 1].width, 0.5 / this.bl[i - 1].height); this.pass(this.down, this.bl[i]);
    }
    let low = this.bl[4];
    for (let i = 3; i >= 0; i--) {
      this.up.uniforms.t.value = this.bl[i].texture; this.up.uniforms.low.value = low.texture;
      this.up.uniforms.px.value.set(0.5 / low.width, 0.5 / low.height); this.up.uniforms.k.value = 0.9;
      this.pass(this.up, this.bl2[i]); low = this.bl2[i];
    }
    const u = this.comp.uniforms;
    u.tScene.value = this.rtMain.texture; u.tBloom.value = this.bl2[0].texture;
    u.time.value = p.time || 0; u.exposure.value = p.exposure || 1; u.fade.value = p.fade || 0; u.wet.value = p.wet || 0;
    u.drunk.value = p.drunk || 0; u.lids.value = p.lids || 0;
    this.pass(this.comp, null);
  }
}
