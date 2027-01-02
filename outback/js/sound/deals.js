// Outback: the two noises for buying and selling. Both are STAND-INS, made from nothing until there are real recordings.
// To swap one: cut the recording into test/make/recordings.mjs, and play it under the same name (deal, nope) in real.js, the way galah is. Nothing else needs telling.
P.parts.sound.deals = (sfx) => {
  const { hiss, now, S, tone } = sfx;

  // bought, or sold: two soft notes, going up
  S.deal = () => {
    if (!S.on) return;
    const t = now();
    tone(t, 659, 0.13, 0.08);
    tone(t + 0.06, 988, 0.13, 0.09);
  };

  // no good: one low, dull knock
  S.nope = () => {
    if (!S.on) return;
    const t = now();
    tone(t, 150, 0.22, 0.12, 'triangle', 0, 95);
    hiss(t, 0.06, 260, 0.8, 0.5, 0, 'lowpass');
  };
};
