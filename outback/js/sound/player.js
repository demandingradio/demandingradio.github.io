// Outback: playing the music: which tune, fading, and looking a little way ahead.
// ---------- the player ----------
P.makeMusic = function (ctx, dest) {
  const M = { id: null, vol: 1, mob: 0, left: 0, loops: 0, follow: null };
  let a = null,
    bus,
    echo,
    lfo,
    inst = null,
    cur = null;
  const VOL = P.MUSIC_VOL;
  function wake() {
    if (a || !ctx()) return !!a;
    a = ctx();
    bus = a.createGain();
    bus.gain.value = VOL * M.vol;
    bus.connect(dest());
    echo = a.createDelay(1);
    echo.delayTime.value = 0.23;
    const f = a.createGain(),
      l = a.createBiquadFilter(),
      h = a.createBiquadFilter();
    f.gain.value = 0.36;
    l.type = 'lowpass';
    l.frequency.value = 2600;
    h.type = 'highpass';
    h.frequency.value = 240;
    echo.connect(l).connect(h).connect(f).connect(echo);
    h.connect(bus);
    lfo = a.createOscillator();
    lfo.frequency.value = 5.1;
    lfo.start();
    inst = P.INST || P.instruments();
    for (const k in inst)
      for (const q of inst[k].s) {
        q.b = a.createBuffer(1, q.d.length, P.SR);
        q.b.copyToChannel(q.d, 0);
      }
    return true;
  }
  M.wake = wake;
  function note([, id, m, len, v, pan], t, out) {
    const I = inst[id];
    let q = I.s[0];
    for (const z of I.s) if (Math.abs(z.m - m) < Math.abs(q.m - m)) q = z;
    const s = a.createBufferSource();
    s.buffer = q.b;
    s.playbackRate.value = id === 'brush' || id === 'shake' || id === 'stomp' || id === 'clap' ? 1 : 2 ** ((m - q.m - q.tune) / 12);
    const g = a.createGain(),
      p = a.createStereoPanner(),
      pk = I.g * v,
      A2 = I.a || 0.002,
      end = t + Math.max(len, A2 + 0.02),
      stop = end + I.rel * 3;
    p.pan.value = pan;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + A2);
    if (q.loop) {
      s.loop = true;
      g.gain.setTargetAtTime(pk * 0.8, t + A2, 0.4);
    }
    g.gain.setTargetAtTime(0, end, I.rel / 2);
    let node = s;
    if (I.low) {
      const l = a.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.setValueAtTime(I.low * 0.6, t);
      l.frequency.linearRampToValueAtTime(I.low * (0.7 + v * 0.5), t + A2 + 0.06);
      s.connect(l);
      node = l;
    }
    if (I.vib && len > 0.35) {
      const d = a.createGain();
      d.gain.setValueAtTime(0, t);
      d.gain.setValueAtTime(0, t + 0.22);
      d.gain.linearRampToValueAtTime(I.vib, t + 0.6);
      lfo.connect(d);
      d.connect(s.detune);
      s.onended = () => d.disconnect();
    }
    node.connect(g).connect(p);
    p.connect(out);
    const e = a.createGain();
    e.gain.value = I.echo;
    p.connect(e).connect(out.echo);
    s.start(t);
    s.stop(stop);
  }
  // play a piece through once; whoever asked decides how long the quiet after it is
  M.play = (id, { fade = 0.8, again = false } = {}) => {
    M.want = id;
    if (!wake()) return;
    if (cur && cur.id === id && !again) return;
    M.stop(fade);
    const sc = P.score(id),
      out = a.createGain();
    out.gain.value = 1;
    out.connect(bus);
    out.echo = a.createGain();
    out.echo.connect(echo);
    cur = { id, sc, i: 0, t0: a.currentTime + 0.12, out };
    M.id = id;
    M.loops = 0;
  };
  M.stop = (fade = 1.2) => {
    if (!cur) return;
    const c = cur,
      t = a.currentTime;
    for (const g of [c.out, c.out.echo]) {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, fade / 3);
    }
    setTimeout(
      () => {
        c.out.disconnect();
        c.out.echo.disconnect();
      },
      fade * 1000 + 700,
    );
    cur = null;
    M.id = null;
  };
  M.tick = (ahead = 0.5) => {
    if (!cur) return;
    const n = a.currentTime - cur.t0;
    M.left = cur.sc.len - n;
    while (cur.i < cur.sc.ev.length && cur.sc.ev[cur.i][0] < n + ahead) {
      const e = cur.sc.ev[cur.i++],
        t = cur.t0 + e[0],
        v = e[6] ? Math.min(1, 0.15 + M.mob) : 1;
      if (t > a.currentTime - 0.05) note(v < 1 ? [...e.slice(0, 4), e[4] * v, e[5]] : e, Math.max(t, a.currentTime), cur.out);
    }
    // at the end it goes straight on: round again, or into the next piece, while the last notes are still ringing. (The score's length has a bit of room on the end, so the join comes before that.)
    if (n > cur.sc.join - 0.4 && cur.i >= cur.sc.ev.length) {
      const was = cur,
        nx = (M.follow && M.follow(was.id)) || was.id,
        n0 = M.loops + 1;
      setTimeout(() => {
        was.out.disconnect();
        was.out.echo.disconnect();
      }, 5000);
      const at = was.t0 + was.sc.join;
      cur = null;
      M.id = null;
      const sc = nx === was.id ? was.sc : P.score(nx),
        out = a.createGain();
      out.connect(bus);
      out.echo = a.createGain();
      out.echo.connect(echo);
      cur = { id: nx, sc, i: 0, t0: Math.max(a.currentTime + 0.05, at), out };
      M.id = nx;
      M.loops = nx === was.id ? n0 : 0;
      M.ended = a.currentTime;
    }
  };
  M.setVol = (v) => {
    M.vol = v;
    if (bus) bus.gain.setTargetAtTime(VOL * v, a.currentTime, 0.15);
  };
  M.duck = (v) => {
    if (bus) bus.gain.setTargetAtTime(VOL * M.vol * v, a.currentTime, 0.3);
  };
  return M;
};
// the instruments take half a second to make, so they're made off to one side while you're looking at the first morning
if (typeof document !== 'undefined')
  try {
    const w = new Worker(
      URL.createObjectURL(new Blob([`const P={SR:${P.SR}};P.instruments=${P.instruments};postMessage(P.instruments())`], { type: 'text/javascript' })),
    );
    w.onmessage = (e) => {
      P.INST = e.data;
      w.terminate();
    };
  } catch {
    /* made on the first key instead */
  }
