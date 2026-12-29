// Carriage: the cinema in the picture car. Choose a reel from the rack in the booth (or P, from a seat) and it's shown: the lamps go down,
// the leader counts, the picture's thrown on the screen and lights the room, and you can hear it murmuring out in the corridor.
// TO ADD A FILM: put the video in carriage/films/ and add a line for it to films/films.json (the README beside it says how).
// What you put on yourself, from your own computer, is only ever on your own computer: nothing's sent anywhere.
// A: { train, P, scene, snd, fx, say, menu, exposure, help, started }
import * as THREE from '../vendor/three.module.js';
import { carAt, carFront, PICTURES } from './train-measure.js';
import { HALL, SCREEN } from './train-cars-pictures.js';
import { billPicture, posterPicture, leaderPicture } from './pictures-paint.js';
import { canvas, clamp, damp } from './util.js';

const FOLDER = new URL('../films/', import.meta.url), LEAD = 5, K = PICTURES;
const mins = (s) => (s < 90 ? `${Math.round(s)} seconds` : `${Math.round(s / 60)} minutes`);

export function makeCinema(A) {
  const car = A.train.cars.find((c) => c.k === K), { screen, booth, house } = car, Z = (u) => carFront(K) - u, plain = screen.material;
  let list = null, asked = false, mine = null, state = 'idle', t = 0, film = null, dark = 0, bright = 0, away = 0, sampled = 0, url = null, spin = 0, tried = 0;

  // ---------- the picture, and the light it throws ----------
  const el = document.createElement('video'); el.playsInline = true; el.preload = 'auto';
  const [lead, lg] = canvas(640, 360), leadTex = new THREE.CanvasTexture(lead); leadTex.colorSpace = THREE.SRGBColorSpace;
  const pictureTex = new THREE.VideoTexture(el); pictureTex.colorSpace = THREE.SRGBColorSpace; pictureTex.generateMipmaps = false; pictureTex.minFilter = THREE.LinearFilter;
  // the camera's own look (post.js) presses the brightest and darkest together; this undoes that, so a film's as it was made
  const shown = new THREE.ShaderMaterial({ uniforms: { t: { value: leadTex }, k: { value: 1 }, video: { value: 0 } }, toneMapped: false,
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D t; uniform float k, video; varying vec2 v;
      void main(){ vec3 c = texture2D(t, v).rgb;                          // (a canvas arrives already straightened out; a video doesn't)
        if (video > 0.5) c = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); c *= 0.93; c = pow(c, vec3(0.92));
        vec3 a = 2.51 * vec3(1.0) - 2.43 * c, b = vec3(0.03) - 0.59 * c, d = -0.14 * c;
        c = (-b + sqrt(max(b * b - 4.0 * a * d, 0.0))) / (2.0 * a);
        vec2 q = abs(v - 0.5) * 2.0; c *= 1.0 - 0.1 * dot(q, q) * 0.5;
        gl_FragColor = vec4(max(c, vec3(0.0)) * k + vec3(0.0012), 1.0); }` });
  const glow = { p: new THREE.Vector3(SCREEN.x, SCREEN.y, Z(SCREEN.u + 0.75)), k: 0, k0: 0, col: 0xffffff, room: 'cinema' }, back = { p: new THREE.Vector3(SCREEN.x, 1.75, Z(8.4)), k: 0, k0: 0, col: 0xffffff, room: 'cinema' }; car.fixtures.push(glow, back);
  const [tiny, tg] = canvas(8, 5), colour = new THREE.Color(1, 1, 1), sum = new THREE.Color();
  tg.imageSmoothingEnabled = true;
  // the beam: what dust there is
  const beam = (() => {
    const a = [0.1, 1.72, Z(HALL[1] - 0.1)], { x, y, w, h, u } = SCREEN, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w / 2, y + j * h / 2, Z(u)]), pos = [], far = [];
    for (let i = 0; i < 4; i++) { pos.push(...a, ...q[i], ...q[(i + 1) % 4]); far.push(0, 1, 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('far', new THREE.Float32BufferAttribute(far, 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { c: { value: colour }, k: { value: 0 }, time: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false,
      vertexShader: 'attribute float far; varying float f; varying vec3 p; void main(){ f = far; p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 c; uniform float k, time; varying float f; varying vec3 p; void main(){ float s = 0.75 + 0.25 * sin(p.z * 3.1 + p.x * 9.0 + time * 0.6) * sin(p.y * 13.0 - time * 0.4); gl_FragColor = vec4(c * k * s * mix(0.05, 0.004, sqrt(f)), 1.0); }' }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 4; m.userData.keep = true; m.castShadow = false; car.g.add(m); return m;
  })();

  // ---------- its sound ----------
  let gain = null, pass = null;
  function wire() {
    const s = A.snd(); if (gain || !s) return; const a = s.a, src = a.createMediaElementSource(el); pass = a.createBiquadFilter(); pass.type = 'lowpass'; pass.frequency.value = 18000; gain = a.createGain(); gain.gain.value = 0; src.connect(pass).connect(gain).connect(s.master);
  }
  const place = () => (A.train.car !== K ? 'out' : A.train.roomAt(A.P) === 'cinema' ? 'in' : carFront(K) - A.P.z > HALL[1] && A.P.x > -1.3 && carFront(K) - A.P.z < 16.6 ? 'booth' : 'hall');
  const HEARD = { in: [1, 18000], booth: [0.3, 1500], hall: [0.14, 520], out: [0, 400] };

  // ---------- the films there are ----------
  function ask() {
    if (asked || performance.now() < tried) return; asked = true;
    fetch(new URL('films.json', FOLDER)).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((l) => { list = l.filter((f) => f && f.file && f.title); posters(); }).catch((e) => { console.warn('no list of films:', e.message); asked = false; tried = performance.now() + 20000; });
  }
  function hang(card, cv) { if (card.material.map) card.material.map.dispose(); const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; card.material.map = x; card.material.color.set(0xd8d2c6); card.material.needsUpdate = true; }
  function posters() {
    const cards = [car.poster, car.poster0, car.poster1, car.poster2];
    cards.forEach((c, i) => { const f = list[i]; hang(c, posterPicture(f || null, i)); if (f && f.poster) { const im = new Image(); im.onload = () => hang(c, posterPicture(f, i, im)); im.src = new URL(f.poster, FOLDER).href; } });
    hang(car.bill, billPicture(list));
  }
  posters.blank = () => { [car.poster, car.poster0, car.poster1, car.poster2].forEach((c, i) => hang(c, posterPicture(null, i))); hang(car.bill, billPicture([])); }; posters.blank();

  function choose() {
    ask(); if (!list) { A.say('The rack’s being sorted.', 'try again in a moment'); return; }
    const S = [['On the rack', list.map((f) => [f.title, [f.by, f.year, f.length].filter(Boolean).join(', ') + (f.note ? `. ${f.note}` : ''), 'film', { film: f }])]], more = [];
    if (state !== 'idle') more.push(['Stop the picture', 'and bring the lights up', 'stop']);
    more.push(['One of your own', 'thread a video file from your computer. Nobody else sees it', 'own']); S.push(['Besides', more]);
    A.menu('The programme', state === 'idle' ? 'the projectionist is nowhere to be seen' : `showing now: ${film.title}`, S, (it) => { if (it[2] === 'film') show(it[3].film); else if (it[2] === 'stop') stop(); else own(); });
  }
  function own() {
    if (!mine) { mine = document.createElement('input'); mine.type = 'file'; mine.accept = 'video/*'; mine.style.display = 'none'; document.body.appendChild(mine);
      mine.addEventListener('change', () => { const f = mine.files[0]; mine.value = ''; if (!f) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); show({ title: f.name.replace(/\.[^.]+$/, ''), src: url }); }); }
    mine.click();
  }
  function show(f) {
    wire(); film = f; state = 'lead'; t = 0; el.src = f.src || new URL(f.file, FOLDER).href; el.load(); shown.uniforms.t.value = leadTex; shown.uniforms.video.value = 0; fit(16 / 9); A.fx().play('switch');
    A.say(`<i>${f.title.replace(/[<&]/g, '')}</i>`, place() === 'booth' ? 'It’s threaded. You’ve time to find a seat.' : 'The lamps go down.'); A.help();
  }
  function stop() { if (state === 'idle') return; el.pause(); state = 'idle'; film = null; screen.material = plain; screen.scale.set(1, 1, 1); beam.visible = false; A.help(); }
  function fit(r) { const s = SCREEN.w / SCREEN.h; screen.scale.set(r < s ? r / s : 1, r < s ? 1 : s / r, 1); }
  el.addEventListener('ended', () => { if (state === 'run') { state = 'tail'; t = 0; shown.uniforms.t.value = leadTex; shown.uniforms.video.value = 0; fit(16 / 9); } });
  el.addEventListener('error', () => { if (state === 'idle') return; const f = film; stop(); if (f) A.say('The film’s torn.', f.src ? 'your browser can’t play that kind of file: try an .mp4' : 'it wouldn’t run'); });
  document.addEventListener('visibilitychange', () => { if (state === 'run') { if (document.hidden) el.pause(); else el.play().catch(() => {}); } });

  // ---------- each frame ----------
  function step(dt, time) {
    const here = Math.abs(carAt(A.P.z) - K) <= 0.5; if (here) ask();
    if (state !== 'idle') {
      t += dt; away = here ? 0 : away + dt; if (away > 90) { stop(); away = 0; return; }             // (nobody watching: the reel runs out)
      if (screen.material !== shown) screen.material = shown;
      if (state === 'lead') { leaderPicture(lg, 640, 360, t, LEAD); leadTex.needsUpdate = true; if (t > LEAD && el.readyState >= 2) { state = 'run'; el.play().then(() => { fit(el.videoWidth / el.videoHeight || 16 / 9); }, () => stop()); shown.uniforms.t.value = pictureTex; shown.uniforms.video.value = 1; } else if (t > 40) { stop(); A.say('The reel’s stuck.', 'try it again'); return; } }
      if (state === 'tail') { lg.fillStyle = t < 1.6 ? '#fff' : '#000'; lg.fillRect(0, 0, 640, 360); if (t < 1.6) { lg.fillStyle = 'rgba(0,0,0,.5)'; for (let i = 0; i < 9; i++) lg.fillRect(Math.random() * 640, Math.random() * 360, 1 + Math.random() * 2, 2 + Math.random() * 14); } leadTex.needsUpdate = true; if (t > 3) { stop(); return; } }
    }
    const on = state !== 'idle'; dark = damp(dark, on ? 1 : 0, on ? 1.1 : 0.7, dt); if (dark < 0.002 && !on) dark = 0;
    for (const h of house) { h.fix.k = h.fix.k0 * (1 - 0.985 * dark); h.shade.material.emissiveIntensity = h.e * (1 - 0.985 * dark); } A.train.gloom.cinema = 0.55 * (1 - dark) + (0.01 + bright * 0.05) * dark;
    if (!on) { bright = damp(bright, 0, 4, dt); glow.k = back.k = 0; if (gain) gain.gain.value = 0; booth.glow.material.color.setRGB(0, 0, 0); return; }
    if ((sampled -= dt) <= 0) {
      sampled = 0.08; const src = state === 'run' ? el : lead;
      try { tg.drawImage(src, 0, 0, 8, 5); const d = tg.getImageData(0, 0, 8, 5).data; sum.setRGB(0, 0, 0); for (let i = 0; i < d.length; i += 4) { sum.r += (d[i] / 255) ** 2.2; sum.g += (d[i + 1] / 255) ** 2.2; sum.b += (d[i + 2] / 255) ** 2.2; } sum.multiplyScalar(1 / 40); } catch (e) { sum.setRGB(0.2, 0.2, 0.2); }
    }
    const l = Math.max(sum.r, sum.g, sum.b, 0.001); bright = damp(bright, Math.sqrt(l), 14, dt); colour.r = damp(colour.r, sum.r / l, 9, dt); colour.g = damp(colour.g, sum.g / l, 9, dt); colour.b = damp(colour.b, sum.b / l, 9, dt);
    glow.col = back.col = colour.getHex(); glow.k = 3.4 * bright; back.k = 1.1 * bright; shown.uniforms.k.value = 1.05 / clamp(A.exposure(), 0.3, 4); beam.visible = true; beam.material.uniforms.k.value = bright * (0.25 + 0.75 * dark); beam.material.uniforms.time.value = time;
    // the machine: the full spool above empties into the one below
    const p = state === 'run' && el.duration ? clamp(el.currentTime / el.duration, 0, 1) : state === 'tail' ? 1 : 0, r = (f) => Math.sqrt(0.0025 + f * 0.03); spin += dt * 0.32;
    [1 - p, p].forEach((f, i) => { const g = booth.spools[i], R = r(f); g.rotation.x -= dt * 0.33 / R; g.userData.film.scale.set(R, 1, R); });
    const q = 0.8 + 0.2 * Math.sin(time * 91); booth.glow.material.color.setRGB(3 * q, 2.7 * q, 2 * q);
    if (gain) { const [v, f] = HEARD[place()], a = A.snd().a; gain.gain.setTargetAtTime(v, a.currentTime, 0.15); pass.frequency.setTargetAtTime(f, a.currentTime, 0.12); }
  }
  // from a seat, once the lamps go down, the picture's all you see: the view turns to it and closes in till it fills the window, and the words
  // round the edge go. Look away with the mouse and it opens out again; look back, or leave the mouse be, and it settles.
  const view = { k: 0, still: 9, said: 0 };
  function watch(dt, aspect) {
    const P = A.P, on = state !== 'idle' && seated(); let want = 0;
    if (on) {
      const dx = SCREEN.x - P.x, dz = Z(SCREEN.u) - P.z, d = Math.hypot(dx, dz), a = Math.atan2(-dx, -dz) - P.yaw, turn = Math.atan2(Math.sin(a), Math.cos(a)), nod = Math.atan2(SCREEN.y - P.eye, d) - P.pitch, off = Math.hypot(turn, nod);
      view.still += dt; if (view.still > 1.5 && off < 0.5) { const e = 1 - Math.exp(-2.2 * dt); P.yaw += turn * e; P.pitch += nod * e; }
      want = clamp((0.5 - off) / 0.25, 0, 1); view.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(SCREEN.h / 2 / 0.95, SCREEN.w / 2 / 0.97 / aspect) / d));
    } else view.still = 9;
    view.k = damp(view.k, want, on ? 1.6 : 3, dt); if (view.k < 0.001) view.k = 0; view.said = view.k > 0.5 ? view.said + dt : 0;
    document.body.classList.toggle('watching', view.k > 0.5); document.body.classList.toggle('quiet', view.said > 5 && view.still > 3);
  }
  const seated = () => A.P.mode === 'sit' && A.P.seat && A.P.seat.kind === 'picture' && A.P.sit >= 1;
  return { step, watch, fov: (f) => f + ((view.fov || f) - f) * view.k * view.k * (3 - 2 * view.k), mouse(e) { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) view.still = 0; }, slow: () => 1 - 0.55 * view.k,
    choose, show, stop, seated, el, get on() { return state !== 'idle'; }, get state() { return state; }, get film() { return film; }, get list() { return list; }, hang, place,
    // how much of the train you can hear over it, from in there
    get hush() { return place() === 'in' ? dark : 0; },
    key(e) { if (e.code !== 'KeyP' || e.repeat || !seated()) return false; choose(); return true; },
    help: () => (seated() ? `<b>P</b> ${state === 'idle' ? 'choose a film' : 'the programme'} &nbsp; <b>E</b> or <b>Space</b> get up` : null) };
}
