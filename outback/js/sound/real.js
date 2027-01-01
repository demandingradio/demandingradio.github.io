// Outback: playing the real recordings: galahs, and trees coming down. Until they've been unpacked (a blink after the first key) the noises made from nothing stand in.
P.parts.sound.real = (sfx) => {
  const { S, R, to } = sfx;
  let tape = null,
    asked = 0,
    last = -1;

  const unpack = () => {
    if (asked || !sfx.a.decodeAudioData || !P.RECORDINGS) return;
    asked = 1;
    const s = atob(P.RECORDINGS),
      b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    sfx.a.decodeAudioData(b.buffer).then(
      (d) => {
        tape = d;
      },
      () => {},
    );
  };

  const start = S.start;
  S.start = () => {
    start();
    unpack();
  };

  const play = (k, v, pan, speed, wet) => {
    const [from, long] = P.PIECES[k],
      s = sfx.a.createBufferSource(),
      g = sfx.a.createGain();
    s.buffer = tape;
    s.playbackRate.value = speed;
    g.gain.value = v;
    s.connect(g);
    to(g, pan, wet);
    s.start(0, from, long);
  };

  const { galah, creak, thud } = S;
  S.galah = (pan, v) => {
    if (!tape) return galah(pan, v);
    if (!S.on) return;
    // never the same call twice running, and no two birds quite the same size
    let i = (R() * 4) | 0;
    if (i >= last) i++;
    last = i;
    play('galah' + i, 0.3 * v, pan, 0.94 + R() * 0.14, 1);
  };

  // the last swing: a tree cracks and starts to go; a log only splits
  S.fell = (k) => {
    if (!tape) return creak();
    play(P.FALL[k] ? 'fall_' + k : 'crack', 0.5, 0, 1, 1);
  };

  // and the ground
  S.land = (k) => {
    if (!tape) return thud();
    play('land_' + k, 0.8, 0, 1, 1);
  };
};
