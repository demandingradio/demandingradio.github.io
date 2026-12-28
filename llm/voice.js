// Made by speak/build.mjs in the llm dev folder. Don't edit it here.
// Carriage: the old computer's voice, for the word aloud (and so for Yappy Pete). It isn't a recording: each line is worked out as it's
// wanted, by a very small network, in a worker (voice-work.js), a sentence at a time so that the first one starts soon.
//   makeVoice({ sound, work }): sound() gives { a: the sound's clock, to: where to play }, or null when nothing can be heard;
//   work: elsewhere() with the worker in it. say(words) says them after whatever's still being said; hush() leaves off; playing: is it talking?
const MOST = 24;                                                     // sentences waiting: past this it lets them go by

export function makeVoice({ sound, work }) {
  let turn = 0, waiting = 0, next = 0, clock = null, chain = Promise.resolve(), going = [];
  const able = () => { const s = sound(); return s && s.a.state === 'running' ? s : null; };
  function say(words) {
    const mine = turn;
    if (!able()) return;
    for (const part of words.slice(0, 2000).split(/(?<=[.!?]['")]*)\s+|\s*~\s*/)) {
      if (!/[a-z0-9]/i.test(part)) continue;
      if (waiting >= MOST) return;
      waiting++; const made = work.ask({ say: part }); made.catch(() => {});
      chain = chain.then(() => (mine === turn ? made : null)).then((r) => {
        const s = r && mine === turn && able();
        if (!s) return;
        const b = s.a.createBuffer(1, Math.max(1, r.wave.length), r.rate), q = s.a.createBufferSource(); b.copyToChannel(r.wave, 0); q.buffer = b;
        q.connect(s.to); clock = s.a; next = Math.max(s.a.currentTime + 0.03, next); q.start(next); next += r.wave.length / r.rate; going.push(q);
        q.onended = () => { going = going.filter((o) => o !== q); };
      }).catch(() => { /* it stays silent: the words are on the screen */ }).then(() => { if (mine === turn) waiting--; });
    }
  }
  function hush() { turn++; waiting = 0; next = 0; for (const q of going) try { q.stop(); } catch (e) { /* it had stopped */ } going = []; }
  return { say, hush, get playing() { return waiting > 0 || (!!clock && clock.currentTime < next); } };
}
