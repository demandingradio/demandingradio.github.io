// Carriage: spoken lines. In a conversation the words are on the screen too, and a line with no recording is simply silent. What people say in passing
// is never on the screen: it's only said if it can be heard (recorded).
// The recordings are ../voices/<id>/<key>.webm, one for each line, and ../voices/<id>.json says which there are and how long each lasts (tenths
// of a second). <key> is worked out from the line's own words (keyOf), so a line that's reworded falls silent until it's made again.
// They're made by gen10.py in the voice dev folder, which has the same sum in select10.mjs: change both. Whose voices: credits.txt in ../voices/.
//   voices.start(snd)              the game's sound (audio.js)
//   voices.ahead(id, texts)        fetch these, they're coming
//   voices.say(id, texts, me)      say them one after another, from where they are (me: { x, z, pose }). Gives back how long it takes, in seconds: 0 if silent
//   voices.recorded(id, entries)   those of the entries (say: a line, or several) that are recorded all through; none while voices are off
//   voices.stop(), voices.busy     leave off, softly; is somebody speaking?
import { settings } from './settings.js';
import { parseLine } from './spoken-line.js';
import { list } from './util.js';

export const VOICED = ('june callum tamsin thea yasmin priya desmond finch imogen lavinia'
  + ' achille amara ana anselm aubrey aurelio benedict bert bridie chidi conrad cordelia daniel eamon edith emil enid estelle felix ferenc gaspard gordon greta halina hartwell ignace jocelyn'
  + ' jules kenji lev margaret maud milo mina miriam munro nico odile otto pemba pym reggie rosalba ruth sabine seun sunniva tad teo tomas trixie valentina wen yusuf').split(' ');
const FOLDER = new URL('../voices/', import.meta.url), LOUD = 1.6, GAP = 0.32, KEEP = 60;

export function keyOf(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

// (a shout and a mutter brought nearer to each other, so that neither jumps out nor is lost under the train)
const even = (c) => { c.threshold.value = -26; c.knee.value = 12; c.ratio.value = 3; c.attack.value = 0.002; c.release.value = 0.18; };
let snd = null, now = null, until = 0;
const known = {}, spoken = {}, bufs = new Map();                    // known: id -> { key: tenths of a second }; bufs: the recordings fetched lately, newest last
function fetched(id, key) {
  const name = id + '/' + key; let p = bufs.get(name); if (p) bufs.delete(name);
  else p = fetch(new URL(name + '.webm', FOLDER)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => snd.a.decodeAudioData(b)).catch(() => { bufs.delete(name); return null; });
  bufs.set(name, p); if (bufs.size > KEEP) bufs.delete(bufs.keys().next().value); return p;
}
const which = (id, texts) => (known[id] ? texts.map(keyOf).filter((k) => known[id][k]) : []), able = () => snd && settings.voices > 0 && snd.a.state === 'running';

export const voices = {
  start(s) {
    if (snd) return; snd = s;
    for (const id of VOICED) fetch(new URL(id + '.json', FOLDER)).then((r) => (r.ok ? r.json() : null)).then((k) => { if (k) known[id] = k; }, () => { /* they stay silent */ });
  },
  recorded(id, entries) {
    if (!able() || !known[id]) return []; const at = id + ':' + entries.length;
    return spoken[at] || (spoken[at] = entries.filter((e) => list(e.say).every((s) => known[id][keyOf(parseLine(s).text)])));
  },
  get busy() { return performance.now() < until; },
  ahead(id, texts) { if (able()) for (const k of which(id, texts)) fetched(id, k); },
  say(id, texts, me) {
    voices.stop(); if (!able()) return 0; const keys = which(id, texts); if (!keys.length) return 0;
    const a = snd.a, mine = now = { even: a.createDynamicsCompressor(), out: a.createGain(), pan: a.createPanner(), playing: [], timer: 0 }, long = keys.reduce((t, k) => t + known[id][k] / 10, 0) + GAP * (keys.length - 1);
    // (as loud as ordinary talk at arm's length, and falling away from there)
    Object.assign(mine.pan, { panningModel: 'HRTF', distanceModel: 'inverse', refDistance: 1.6, rolloffFactor: 0.9 }); mine.out.gain.value = LOUD * settings.voices; even(mine.even); mine.even.connect(mine.out).connect(mine.pan).connect(snd.master);
    const where = () => { const t = a.currentTime, p = mine.pan; p.positionX.setTargetAtTime(me.x, t, 0.05); p.positionY.setTargetAtTime(me.pose === 'seat' ? 1.2 : me.pose === 'lie' ? 0.8 : 1.55, t, 0.05); p.positionZ.setTargetAtTime(me.z, t, 0.05); };
    mine.pan.positionX.value = me.x; mine.pan.positionY.value = 1.4; mine.pan.positionZ.value = me.z; mine.timer = setInterval(where, 100); until = performance.now() + long * 1000;
    Promise.all(keys.map((k) => fetched(id, k))).then((all) => {
      let t = a.currentTime + 0.02; if (now !== mine) return; until = performance.now() + long * 1000;
      for (const b of all) { if (!b) continue; const s = a.createBufferSource(); s.buffer = b; s.connect(mine.even); s.start(t); t += b.duration + GAP; mine.playing.push(s); }
      const last = mine.playing.at(-1); if (last) last.onended = () => { if (now === mine) voices.stop(); }; else voices.stop();
    });
    return long;
  },
  stop() {
    const was = now; now = null; until = 0; if (!was) return; clearInterval(was.timer); const t = snd.a.currentTime; was.out.gain.setTargetAtTime(0, t, 0.035);
    for (const s of was.playing) { try { s.stop(t + 0.25); } catch { /* it had ended */ } } setTimeout(() => { was.even.disconnect(); was.out.disconnect(); was.pan.disconnect(); }, 400);
  },
  loud(v) { if (now) now.out.gain.setTargetAtTime(LOUD * v, snd.a.currentTime, 0.05); },
  debug: { known, bufs, get snd() { return snd; }, get now() { return now; } },
};
