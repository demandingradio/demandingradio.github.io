// Carriage, the mice: what a skateboard sounds like: wheels on wood, the pop and the landing, brass under the board. They're made as they play, the
// same as on the test page they came from. M: the MiceSound (mice-sound.js), whose way out they use.
export function boardSound(M) {
  const a = M.a, out = a.createGain(); out.gain.value = 0.62; out.connect(M.out);
  const loop = (type, f, q) => { const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = M.noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return { b, g }; };
  const roll = loop('lowpass', 300, 0.8), hum = loop('bandpass', 140, 2.5), metal = loop('bandpass', 2900, 5), scrape = loop('bandpass', 900, 1.2);
  const hiss = (f0, f1, long, v, type = 'bandpass', q = 1) => { const t = a.currentTime, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); M.wake(t + long); s.buffer = M.noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + long); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + long); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + long); };
  const note = (f0, f1, long, v, type = 'sine') => { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); M.wake(t + long); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + long); g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + long); o.connect(g).connect(out); o.start(t); o.stop(t + long); };
  const wood = (v) => { note(210, 90, 0.09, v * 0.9, 'triangle'); hiss(1900, 700, 0.05, v * 0.8); }; let gone = 0;
  const does = {
    pop: () => { hiss(2600, 900, 0.05, 0.75); note(330, 120, 0.08, 0.6, 'triangle'); }, land: (e) => { wood(0.35 + e.k * 0.65); if (e.sketchy) hiss(1500, 500, 0.25, 0.4, 'bandpass', 2); }, catch: () => hiss(3200, 1800, 0.03, 0.4), flick: () => hiss(900, 2600, 0.16, 0.16),
    grind: () => { hiss(3800, 2400, 0.12, 0.6, 'bandpass', 4); note(1240, 1210, 0.4, 0.09, 'triangle'); }, push: () => hiss(420, 240, 0.16, 0.22, 'lowpass'), bump: (e) => wood(0.3 + e.k * 0.5), thud: (e) => { note(120, 60, 0.12, 0.3 + e.k * 0.5); hiss(500, 200, 0.08, 0.3, 'lowpass'); }, dropin: () => wood(0.7), manual: () => wood(0.25), grab: () => hiss(1400, 900, 0.05, 0.2),
    kicker: () => hiss(500, 1700, 0.2, 0.16), slip: () => hiss(300, 2600, 0.5, 0.4), cool: (e) => { for (let i = 0; i <= Math.max(0, e.level); i++) setTimeout(() => note(660 * 1.189 ** (i * 2), 660 * 1.189 ** (i * 2), 0.18, 0.07), i * 75); },
    bail: () => { note(2100, 3300, 0.09, 0.16); setTimeout(() => note(3000, 1700, 0.16, 0.14), 90); }, up: () => note(1900, 2600, 0.08, 0.07),
  };
  return {
    does: (e) => { if (does[e.what]) does[e.what](e); },
    // S: the skater, or null for quiet
    frame(S, dt) {
      const t = a.currentTime, sp = S ? Math.hypot(...S.v) : 0, set = (l, v, f) => { l.g.gain.setTargetAtTime(v, t, 0.03); if (f) l.b.frequency.setTargetAtTime(f, t, 0.05); }, g = S && S.mode === 'ground' && !S.hopD ? Math.min(1, sp / 34) : 0, r = S && S.mode === 'grind' ? 1 : 0;
      set(roll, g * 0.34, 220 + sp * 30); set(hum, g * 0.5, 90 + sp * 4); set(metal, r ? 0.2 + sp * 0.004 : 0, 2300 + sp * 26); set(scrape, r * 0.13 + (g && S.landT < 0.25 && S.sketchy ? 0.2 : 0), 800 + sp * 10);
      if (g) { gone += sp * dt; if (gone > 6) { gone %= 6; if (sp > 5) hiss(1500, 900, 0.018, 0.05 + 0.12 * g); } }          // (the joins in the floor)
    },
  };
}
