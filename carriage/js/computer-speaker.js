// Carriage: the old computer's little speaker, which plays what a program asks for (one square note after another),
// says what it's told to (computer-voice.js), and the sound of its disk drive.
import { clamp } from './util.js';
import { settings } from './settings.js';
import { elsewhere } from './elsewhere.js';
import { makeVoice } from './computer-voice.js';

// A: old-computer.js's (snd(), the train's sound, or null; fx(), the sounds of things); glass: the screen, where the sound comes from
const SPEAKS = 1.1;                                                    // how loud its voice is, beside people's

export function makeSpeaker(A, glass) {
  let gain = null, voices = [], nextNote = 0;
  function out() {
    const s = A.snd();
    if (!s) return null;
    if (!gain) {
      gain = s.a.createGain(); const f = s.a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300;
      f.Q.value = 0.35; gain.gain.value = 0; gain.connect(f).connect(s.master);
    }
    return s;
  }
  function tone(hz, sec, at) {
    const s = out();
    if (!s || voices.length > 400) return;
    const a = s.a, t = Math.max(a.currentTime + 0.01, at), o = a.createOscillator(), g = a.createGain(); o.type = 'square';
    o.frequency.value = clamp(hz, 20, 12000); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.004);
    g.gain.setValueAtTime(1, t + Math.max(0.005, sec - 0.012)); g.gain.linearRampToValueAtTime(0, t + sec);
    o.connect(g).connect(gain); o.start(t); o.stop(t + sec + 0.02); voices.push(o);
    o.onended = () => { voices = voices.filter((q) => q !== o); };
  }
  // its voice goes through the same small speaker, a bit tinny, and is as loud as the voices in the pause menu
  let mouth = null;
  function lips() {
    const s = A.snd();
    if (!s || !settings.voices || !heard()) return null;
    if (!mouth) {
      const f = s.a.createBiquadFilter(), g = s.a.createBiquadFilter(); mouth = s.a.createGain(); mouth.gain.value = 0;
      f.type = 'highpass'; f.frequency.value = 260; g.type = 'peaking'; g.frequency.value = 1700; g.Q.value = 0.8; g.gain.value = 4;
      mouth.connect(f).connect(g).connect(s.master); step();
    }
    return { a: s.a, to: mouth };
  }
  const voice = makeVoice({ sound: lips, work: elsewhere('computer-voice-work.js', 180000) });
  function hush() { voice.hush(); quiet(); }
  function quiet() { for (const o of voices) try { o.stop(); } catch (e) { /* it had stopped */ } voices = []; nextNote = 0; }
  function grind() {
    const s = A.snd(); A.fx().play('clack');
    if (!s) return;
    const a = s.a, t = a.currentTime, near = heard();
    for (let i = 0; i < 7; i++) {
      const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); n.buffer = s.noise; f.type = 'bandpass';
      f.frequency.value = 700 + 260 * (i % 3); f.Q.value = 5; const at = t + 0.12 + i * 0.075; g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.16 * near, at + 0.008); g.gain.linearRampToValueAtTime(0, at + 0.055);
      n.connect(f).connect(g).connect(s.master); n.start(at, i * 0.3); n.stop(at + 0.07);
    }
  }
  const heard = () => {
    const d = Math.hypot(A.P.x - glass.position.x, A.P.z - glass.position.z), c = A.train.car;
    return c === 19 ? 1 / (1 + Math.max(0, d - 1) * 0.35) : c === 18.5 ? 0.05 : 0;
  };
  // it carries round the car, and a little into the next
  function step() {
    if (mouth && A.snd()) {
      const v = SPEAKS * heard() * settings.voices; if (Math.abs(v - (mouth.v ?? -1)) > 0.002) { mouth.v = v; mouth.gain.setTargetAtTime(v, A.snd().a.currentTime, 0.08); }
    }
    if (!gain || !A.snd()) return;
    const v = 0.05 * heard(); if (Math.abs(v - (gain.v || 0)) > 0.0005) { gain.v = v; gain.gain.setTargetAtTime(v, A.snd().a.currentTime, 0.1); }
  }
  // one note, now; or a tune, [[hertz (0: a rest), seconds], ...], after whatever's still playing
  const beep = (hz, sec) => { const s = out(); if (s && hz) tone(hz, sec, s.a.currentTime); };
  function tune(notes) {
    const s = out(); if (!s) return;
    nextNote = Math.max(s.a.currentTime + 0.02, nextNote);
    for (const [hz, sec] of notes) { if (hz) tone(hz, sec * 0.92, nextNote); nextNote += sec; }
  }
  const playing = () => { const s = A.snd(); return voice.playing || !!(s && nextNote > s.a.currentTime); };
  return { beep, tune, hush, quiet, playing, grind, step, say: voice.say };
}
