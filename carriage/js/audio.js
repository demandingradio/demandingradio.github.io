// Carriage: the sound engine, and every sound that's made on the spot: the shower, little clicks, and a train and rain of its own.
// Those last two are only stand-ins now: the train, rain, talk and footsteps you hear are recordings (real-sounds.js, kept here as
// `real`), and these take over if a recording won't come. The Game Boy's own sound comes from its emulator, through a panner.
export class Sound {
  constructor() {
    const a = this.a = new (window.AudioContext || window.webkitAudioContext)();
    this.master = a.createGain(); this.master.gain.value = 0.9;
    const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
    this.ears = a.createBiquadFilter(); this.ears.type = 'lowpass'; this.ears.frequency.value = 20000; this.ears.Q.value = 0.4;
    this.master.connect(comp); comp.connect(this.ears); this.ears.connect(a.destination);
    // noise
    const n = a.createBuffer(1, a.sampleRate * 4, a.sampleRate), d = n.getChannelData(0);
    let b0 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.98 * b0 + 0.02 * w; d[i] = w * 0.5 + b0 * 3; }
    this.noise = n;
    const src = (rate = 1) => {
      const s = a.createBufferSource(); s.buffer = n; s.loop = true; s.playbackRate.value = rate; s.start(a.currentTime + Math.random()); return s;
    };
    const filt = (type, f, q = 0.7) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
    const gain = (v) => { const g = a.createGain(); g.gain.value = v; return g; };
    this.bus = gain(1); this.bus.connect(this.master);
    // the body of the sound: a low rumble through the floor, the roar of wheels, wind on the glass
    this.rumble = gain(0); src(0.7).connect(filt('lowpass', 95)).connect(this.rumble).connect(this.bus);
    this.roar = gain(0); src(1).connect(filt('lowpass', 340, 0.5)).connect(filt('highpass', 90)).connect(this.roar).connect(this.bus);
    this.wind = gain(0); src(1.3).connect(filt('highpass', 1300)).connect(filt('lowpass', 4200)).connect(this.wind).connect(this.bus);
    // the carriage rocks gently on its springs: a slow swell in the rumble
    const rock = a.createOscillator(); rock.frequency.value = 0.21; const rockG = this.rockG = gain(0.07); rock.connect(rockG).connect(this.rumble.gain); rock.start();
    // the track is heard through the floor and the padded room: muffled, with a little of the room's ring
    this.trackBus = gain(1); const muffle = filt('lowpass', 1100, 0.5); this.trackBus.connect(muffle).connect(this.bus);
    const verb = a.createConvolver(); verb.buffer = this.roomIR(); const wet = gain(0.22); muffle.connect(verb).connect(wet).connect(this.bus);
    // air conditioning hum
    this.hum = gain(0.012); const o = a.createOscillator(); o.frequency.value = 100; o.connect(this.hum).connect(this.bus); o.start();
    // tunnels: a short slap-back echo of the roar
    this.echo = gain(0); const dl = a.createDelay(1); dl.delayTime.value = 0.045; const fb = gain(0.5);
    this.roar.connect(this.echo).connect(dl); dl.connect(fb).connect(dl); dl.connect(this.bus);
    // rail-joint knocks, a nearer and a farther version
    this.click = [this.knock(1), this.knock(0.35)];
    // the shower
    this.showerG = gain(0); this.showerP = this.panner();
    src(1.1).connect(filt('bandpass', 2200, 0.4)).connect(this.showerG);
    src(0.9).connect(filt('highpass', 5000)).connect(gain(0.5)).connect(this.showerG);
    this.showerG.connect(this.showerP).connect(this.master);
    // the Game Boy's speaker
    this.gbP = this.panner(); this.gbG = gain(0.55); this.gbG.connect(this.gbP).connect(this.master);
    this.gbOut = a.createGain(); this.gbTone = filt('highpass', 160); this.gbOut.connect(this.gbTone).connect(this.gbG);
    // rain: a hiss on the glass, a soft drumming on the roof, and single drops ticking on the window
    this.rainG = gain(0); src(1.05).connect(filt('bandpass', 2600, 0.45)).connect(this.rainG).connect(this.bus);
    this.rainLow = gain(0); src(0.8).connect(filt('lowpass', 520)).connect(filt('highpass', 110)).connect(this.rainLow).connect(this.bus);
    this.winP = this.panner(); this.winG = gain(1); this.winG.connect(this.winP).connect(this.master);
    this.dripAcc = 0;
    this.lastAhead = null;
    this.told = new Map();            // what each volume was last asked to be (update)
    this.real = null;                 // the recordings (real-sounds.js; main.js puts them here)
  }
  // k: 0 to 1, how far away everything sounds (when you've had a lot to drink)
  muffle(k) {
    const f = 20000 * Math.pow(0.08, Math.max(0, Math.min(1, (k - 0.35) * 1.5)));
    if (Math.abs(f - (this.earsAt || 20000)) > 40) { this.earsAt = f; this.ears.frequency.setTargetAtTime(f, this.a.currentTime, 0.2); }
  }
  drip() {
    const a = this.a, t = a.currentTime + Math.random() * 0.03, s = a.createBufferSource(); s.buffer = this.noise;
    const b = a.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 2200 + Math.random() * 3800; b.Q.value = 2.5;
    const e = a.createGain(), v = 0.02 + Math.random() * 0.05;
    e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.02 + Math.random() * 0.03);
    s.connect(b).connect(e).connect(this.winG); s.start(t, Math.random() * 3); s.stop(t + 0.06);
  }
  panner() { const p = this.a.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 0.4; p.rolloffFactor = 1.2; return p; }
  // a rail-joint knock: the wheel dropping over the gap is a deep thud falling in pitch, the frame
  // answers with a soft woody tock, and a little muffled grit; no bright crack or ring (that was harsh)
  knock(bright) {
    const a = this.a, SR = a.sampleRate, L = Math.floor(SR * 0.4), b = a.createBuffer(1, L, SR), d = b.getChannelData(0);
    let l1 = 0, l2 = 0, ph = 0;
    for (let i = 0; i < L; i++) {
      const t = i / SR;
      ph += 2 * Math.PI * (40 + 34 * Math.exp(-t * 26)) / SR;
      const thump = Math.sin(ph) * Math.exp(-t * 13);
      const tock = (Math.sin(2 * Math.PI * 185 * t) + 0.45 * Math.sin(2 * Math.PI * 372 * t + 1)) * Math.exp(-t * 32) * 0.32 * bright;
      l1 += (Math.random() * 2 - 1 - l1) * 0.1; l2 += (l1 - l2) * 0.1;
      const grit = l2 * Math.exp(-t * 70) * 1.6 * bright;
      d[i] = (thump * 0.85 + tock + grit) * Math.min(1, t / 0.003) * 0.8;
    }
    return b;
  }
  // the compartment's own short, soft echo
  roomIR() {
    const a = this.a, SR = a.sampleRate, L = Math.floor(SR * 0.45), b = a.createBuffer(2, L, SR);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < L; i++) { lp += (Math.random() * 2 - 1 - lp) * 0.25; d[i] = lp * Math.exp(-i / SR * 9) * (i < SR * 0.004 ? 0 : 1); }
    }
    return b;
  }
  play(buf, when, vol, rate = 1) {
    const s = this.a.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; const g = this.a.createGain();
    g.gain.value = vol; s.connect(g).connect(this.trackBus); s.start(when);
  }
  // called every frame
  update(dt, o) {
    const a = this.a, t = a.currentTime, v = o.speed, k = Math.min(1, v / 30);
    const tun = o.tunnel, real = this.real; if (real) real.update(dt, o);
    const made = real ? 1 - real.have.train : 1, madeRain = real ? 1 - real.have.rain : 1;       // how much is left to these
    const set = (p, x) => {
      if (this.told.get(p) === x) return;                 // (it's on its way there already)
      this.told.set(p, x); p.setTargetAtTime(x, t, 0.15);
    };
    set(this.rumble.gain, (0.5 + 0.25 * tun) * k * made);
    set(this.roar.gain, (0.07 + 0.2 * tun) * k * made);
    set(this.rockG.gain, 0.07 * made); set(this.hum.gain, 0.012 * made);
    const rain = o.rain || 0, snow = o.snow || 0;
    set(this.wind.gain, (0.008 + 0.022 * tun + rain * 0.006) * k * (1 - snow * 0.35) * made);
    set(this.rainG.gain, rain * 0.045 * (1 - tun) * madeRain);
    set(this.rainLow.gain, rain * 0.07 * (1 - tun * 0.7) * madeRain);
    this.dripAcc += dt * (o.glass || 0) * 16 * (1 - tun) * madeRain;
    while (this.dripAcc > 1) { this.dripAcc -= 1 + Math.random() * 0.6; this.drip(); }
    set(this.echo.gain, tun * 0.6);
    // rail joints every 25 m; axles at fixed places along the train relative to this compartment
    const AX = [[-13.75, 0.35], [-11.25, 0.35], [5.25, 1], [7.75, 1], [21.25, 0.25], [23.75, 0.25]];
    const ahead = o.travelAbs + v * 0.2;
    if (this.lastAhead === null) this.lastAhead = ahead;
    // (walking along the train, the axles pass under you: pz is where you are, as if in this car)
    if (made > 0.02) for (const [ax0, vol] of AX) { const ax = ax0 - (o.pz || 0);
      // joints J (multiples of 25) with lastAhead < J - ax <= ahead
      const k0 = Math.floor((this.lastAhead + ax) / 25) + 1, k1 = Math.floor((ahead + ax) / 25);
      for (let j = k0; j <= k1; j++) {
        const when = t + (j * 25 - ax - o.travelAbs) / Math.max(v, 0.1);
        this.play(this.click[vol > 0.5 ? 0 : 1], Math.max(t, when), vol * (0.5 + 0.5 * k) * (1 + tun * 0.6) * 0.8 * made, 0.94 + Math.random() * 0.12);
      }
    }
    this.lastAhead = ahead;
    // listener follows the camera
    const L = a.listener, c = o.cam, f = o.fwd, u = o.up;
    if (L.positionX) {
      L.positionX.value = c.x; L.positionY.value = c.y; L.positionZ.value = c.z; L.forwardX.value = f.x;
      L.forwardY.value = f.y; L.forwardZ.value = f.z; L.upX.value = u.x; L.upY.value = u.y; L.upZ.value = u.z;
    }
    else { L.setPosition(c.x, c.y, c.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
    const pp = (p, v3) => {
      if (p.positionX) { p.positionX.value = v3.x; p.positionY.value = v3.y; p.positionZ.value = v3.z; } else p.setPosition(v3.x, v3.y, v3.z);
    };
    pp(this.gbP, o.gbPos); pp(this.showerP, o.showerPos); pp(this.winP, { x: 1.35, y: 1.3, z: c.z + 0.3 });
    set(this.showerG.gain, o.shower ? 0.5 : 0);
  }
  // small one-off noises. run: for a footstep, how nearly you're running (0 to 1)
  sfx(kind, run = 0) {
    if (kind === 'step' && this.real && this.real.step(run)) return;
    const a = this.a, t = a.currentTime, g = a.createGain(); g.connect(this.master);
    const tone = (f, d, vol, type = 'sine', f2) => {
      const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      const e = a.createGain(); e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(e).connect(g); o.start(t); o.stop(t + d);
    };
    const hiss = (d, f, vol, q = 1, delay = 0) => {
      const s = a.createBufferSource(); s.buffer = this.noise; const b = a.createBiquadFilter(); b.type = 'bandpass';
      b.frequency.value = f; b.Q.value = q; const e = a.createGain(); e.gain.setValueAtTime(vol, t + delay);
      e.gain.exponentialRampToValueAtTime(0.0001, t + delay + d); s.connect(b).connect(e).connect(g);
      s.start(t + delay, Math.random() * 3); s.stop(t + delay + d);
    };
    if (kind === 'click') { hiss(0.03, 3000, 0.4, 2); tone(1400, 0.02, 0.05, 'square'); }
    else if (kind === 'move') tone(760, 0.04, 0.045, 'triangle', 420);
    else if (kind === 'choose') tone(420, 0.09, 0.14, 'triangle', 150);
    else if (kind === 'switch') { hiss(0.04, 1800, 0.6, 3); hiss(0.03, 900, 0.3, 2, 0.03); }
    else if (kind === 'rattle') { for (let i = 0; i < 5; i++) { hiss(0.06, 300 + Math.random() * 200, 0.6, 2, i * 0.07); hiss(0.03, 2400, 0.2, 4, i * 0.07); } }
    else if (kind === 'blind') { hiss(0.5, 900, 0.25, 0.6); hiss(0.08, 2000, 0.3, 2, 0.45); }
    else if (kind === 'pickup') { hiss(0.08, 1200, 0.25, 1.5); hiss(0.05, 600, 0.3, 1.5, 0.05); }
    else if (kind === 'cartout') { hiss(0.05, 2600, 0.4, 3); hiss(0.12, 800, 0.2, 1, 0.04); }
    else if (kind === 'cartin') { hiss(0.1, 900, 0.2, 1); hiss(0.04, 2800, 0.5, 4, 0.1); tone(220, 0.05, 0.1, 'triangle'); }
    else if (kind === 'power') { hiss(0.03, 3500, 0.35, 3); }
    else if (kind === 'sit') { hiss(0.35, 260, 0.5, 0.8); hiss(0.2, 1200, 0.08, 1, 0.1); }
    else if (kind === 'page') { hiss(0.28, 2600, 0.12, 0.6); hiss(0.12, 1100, 0.08, 0.8, 0.16); }
    else if (kind === 'step') { hiss(0.09, 160 + Math.random() * 60, 0.25, 1.2); }
  }
}
