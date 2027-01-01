// Outback: what the rest of the game uses to set the loudness.
P.parts.sound.volume = (sfx) => {
  const { hiss, now, S, tone } = sfx;

  S.start_ = () => {
    if (!S.on) return;
    const t = now();
    for (let i = 0; i < 4; i++) hiss(t + i * 0.13, 0.08, 300, 1, 0.8, 0);
    hiss(t + 0.55, 0.4, 200, 0.5, 1.1, 0, 'lowpass');
    tone(t + 0.55, 60, 0.3, 0.4, 'sawtooth', 0, 38);
  };

  S.dest = () => sfx.lim;

  S.setVol = (v) => {
    S.vol = v;
    if (sfx.out) sfx.out.gain.setTargetAtTime(0.8 * v, sfx.a.currentTime, 0.05);
  };

  S.ctx = () => sfx.a;
};
