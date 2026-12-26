// The line-up on a phone: your notes, and which lines and movements you've been through. Kept in this browser, and nowhere else, until you copy them
// out (copied() makes the words that are pasted into the chat). Two copies of the page open at once add to the same notes.
import { clock, KIND } from './lines.js';
const NOTES = 'lineup_notes', HEARD = 'lineup_heard', read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) || or; } catch { return or; } };
export function makeNotes({ onChange, onTrouble }) {
  let kept = [], heard = {}, timer = 0; const bad = new Set();
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); bad.delete(k); onTrouble(bad.size > 0); return true; } catch { bad.add(k); onTrouble(true); return false; } };
  // (whichever was changed last is right)
  function gather() { const by = new Map(kept.map((n) => [n.id, n])); for (const n of read(NOTES, [])) { const m = by.get(n.id); if (!m || n.up > m.up) by.set(n.id, n); } kept = [...by.values()].sort((a, b) => (a.at < b.at ? -1 : 1));
    for (const [id, p] of Object.entries(read(HEARD, {}))) for (const k of ['lines', 'moves']) for (const q of p[k] || []) mine(id)[k].add(q); }
  const mine = (id) => (heard[id] ||= { lines: new Set(), moves: new Set() });
  const save = () => { gather(); const ok = write(NOTES, kept); onChange(); return ok; };
  const flush = () => { clearTimeout(timer); timer = 0; gather(); write(HEARD, Object.fromEntries(Object.entries(heard).map(([id, p]) => [id, { lines: [...p.lines], moves: [...p.moves] }]))); };
  gather(); addEventListener('storage', (e) => { if (e.key === NOTES || e.key === HEARD) { gather(); onChange(); } });
  const all = () => kept.filter((n) => !n.gone);
  return {
    all, get: (id) => kept.find((n) => n.id === id), of: (who) => all().filter((n) => n.who === who), fresh: () => all().filter((n) => !n.sent), about: (who, key) => kept.some((n) => !n.gone && (n.who || n.seenOn) === who && (n.key === key || n.step === key)),
    add(n) { gather(); if (this.get(n.id)) n.id += '-' + Math.random().toString(36).slice(2, 5); n.up = Date.now(); kept.push(n); return save(); },
    change(id, o) { const n = this.get(id); if (n) { Object.assign(n, o.text !== undefined && o.text !== n.text ? { sent: 0 } : {}, o, { up: Date.now() }); save(); } },
    remove(id) { this.change(id, { gone: true }); }, putBack(id) { this.change(id, { gone: false }); }, removed: () => kept.filter((n) => n.gone && Date.now() - n.up < 864e5).sort((a, b) => b.up - a.up),        // (for a day)
    markSent(list) { const now = Date.now(); for (const n of list) Object.assign(this.get(n.id) || {}, { sent: now, up: now }); save(); },
    done: (who, k, key) => mine(who)[k].has(key), count: (who, k) => mine(who)[k].size,
    mark(who, k, key) { const p = mine(who)[k]; if (p.has(key)) return; p.add(key); if (!timer) timer = setTimeout(flush, 1200); }, flush: () => { if (timer) flush(); },
  };
}
// the notes as words, for pasting: what was written, then what it was about (enough to set the same moment up again)
export function copied(list, people, notes) {
  const m = (n) => { const q = n.moment || {}; return [`day ${q.day} ${clock(q.hour || 0)}`, q.weather, q.tunnel && 'tunnel', `${q.place}/${q.act}`, `closeness ${q.close}`, `step ${q.stage}`, q.outcome && `ended ${q.outcome}`, q.you && q.you.length && 'you: ' + q.you.join('+'), q.with && q.with.length && 'with: ' + q.with.join('+')].filter(Boolean).join(', '); };
  return [`LINE-UP NOTES (${list.length})`, ...list.map((n, i) => `${i + 1}. ${n.name || 'All three'} · ${n.kind}\n${n.text || '(marked, no words)'}\n${n.now ? `  "${n.now}"\n` : ''}  [${[n.key && `${n.lineKind ? KIND[n.lineKind] : 'Line'} ${n.key}`, n.step && `movement ${n.step}`, !n.key && !n.step && n.doing, n.seenOn && `seen on ${n.seenOn}`, m(n), n.clip && `pose ${n.clip}`, n.view && `view ${n.view}`, n.speed !== 1 && n.speed !== undefined && `speed ${n.speed}`].filter(Boolean).join(' | ')}]`),
    'Heard so far: ' + people.map((o) => `${o.name} ${notes.count(o.id, 'lines')} of ${o.items.length} lines, ${notes.count(o.id, 'moves')} of ${o.steps.length} movements`).join('; ')].join('\n\n');
}
