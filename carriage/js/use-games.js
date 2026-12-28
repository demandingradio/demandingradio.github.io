// Carriage: a quick game of patience at the lounge's card table, and the bar car's piano, whose keys are the keyboard's middle row.
// (The games car's games are board-hand.js and the board-*.js files.)
export function makeGames({ fx, A }) {
  // ---- patience (a quick deal, and whether it comes out) ----
  function patience() {
    fx.play('cards'); const won = Math.random() < 0.3;
    A.toast(won ? 'It comes out.' : 'It doesn\'t come out.', won ? 'Every king home. That doesn\'t happen often.' : 'Stuck with the seven of clubs buried. Again?');
  }

  // ---- the piano: A S D F G H J K L ; ' are the white keys, W E T Y U O P the black; Z and X change octave ----
  const PK = { KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11,
    KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16, Quote: 17 };
  let oct = 0; const voices = new Map();
  function note(code, down) {
    const s = A.snd(); if (!s) return;
    const a = s.a, t = a.currentTime;
    if (!down) {
      const v = voices.get(code);
      if (v) {
        v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.setTargetAtTime(0, t, 0.09);
        setTimeout(() => v.o.forEach((o) => o.stop()), 900); voices.delete(code);
      }
      return;
    }
    if (voices.has(code)) return;
    const n = PK[code] + 12 * oct, f = 261.63 * Math.pow(2, n / 12);
    const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.006);
    g.gain.setTargetAtTime(0.0, t + 0.01, 0.9 * Math.pow(0.85, n / 12 + 1));
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t);
    lp.frequency.setTargetAtTime(f * 2.5, t, 0.4);
    g.connect(lp).connect(s.master);
    const os = [[1, 'triangle', 0.7], [2, 'sine', 0.35], [3, 'sine', 0.12], [1.003, 'sine', 0.4]].map(([m, type, v]) => {
      const o = a.createOscillator(); o.type = type; o.frequency.value = f * m; const og = a.createGain(); og.gain.value = v;
      o.connect(og).connect(g); o.start(t);
      return o;
    });
    voices.set(code, { g, o: os });
    fx.play('hammer');
  }
  function pianoKey(e, down) {
    if (e.code === 'KeyZ' && down) { oct = Math.max(-2, oct - 1); A.toast(`octave ${oct >= 0 ? '+' : ''}${oct}`); return true; }
    if (e.code === 'KeyX' && down) { oct = Math.min(2, oct + 1); A.toast(`octave ${oct >= 0 ? '+' : ''}${oct}`); return true; }
    if (PK[e.code] !== undefined) { if (!e.repeat) note(e.code, down); return true; }
    return false;
  }
  function pianoStop() { for (const code of [...voices.keys()]) note(code, false); }

  return { patience, pianoKey, pianoStop, get oct() { return oct; } };
}
