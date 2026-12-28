// Carriage: talking, for June and the cast alike: which of their lines fit the moment, what a line looks like
// (its [tag] picks a face and a gesture; an emoji in it says how it's meant), and the conversation on the screen:
// what's being said now in the middle, under their face; what was said before down the right. And how what has passed between you is kept (keeper).
import { list, pick } from './util.js';
import { voices } from './voices.js';

// ---------- which lines fit ----------
export const HOURS = { early: [5, 7], morning: [7, 12], noon: [12, 14], afternoon: [14, 18], evening: [18, 22], night: [22, 5] };
export const inHour = (h, [a, b]) => (a <= b ? h >= a && h < b : h >= a || h < b);
const inRange = (v, r) => (typeof r === 'number' ? v === r : (r.min === undefined || v >= r.min) && (r.max === undefined || v <= r.max));
const story = (w, q) => (w.stage === undefined || inRange(q.stage, w.stage)) && (w.outcome === undefined || list(w.outcome).includes(q.outcome));
// what a line's `when` may ask of the moment, S (each person's snapshot() makes one)
const ASKS = {
  chance: (v) => Math.random() < v,
  place: (v, S) => list(v).includes(S.place),
  act: (v, S) => list(v).includes(S.act),
  to: (v, S) => list(v).includes(S.to),
  time: (v, S) => list(v).some((t) => inHour(S.hour, HOURS[t])),
  hour: (v, S) => inHour(S.hour, v),
  weekday: (v, S) => list(v).includes(S.weekday),
  weather: (v, S) => list(v).includes(S.weather),
  tunnel: (v, S) => !!v === S.tunnel,
  day: (v, S) => inRange(S.day, v),
  close: (v, S) => inRange(S.close, v),
  stage: (v, S) => inRange(S.stage, v),
  outcome: (v, S) => list(v).includes(S.outcome),
  flag: (v, S) => list(v).every((f) => S.flag(f)),
  not: (v, S) => !list(v).some((f) => S.flag(f)),
  seen: (v, S) => list(v).every((id) => S.seen[id]),
  unseen: (v, S) => !list(v).some((id) => S.seen[id]),
  later: (v, S) => list(v).some((id) => S.seen[id] && [S.seen[id]].flat()[0] < S.day),       // seen first on an earlier day
  with: (v, S) => list(v).some((id) => S.with.has(id)),
  out: (v, S) => list(v).some((o) => S.out.has(o)),                                   // what's outside the window just now (outside.js)
  alone: (v, S) => !!v === S.alone,                                                 // nobody else in this car
  has: (v, S) => list(v).every((t) => S.has(t)),                                     // it's there with them to be seen (kit.js)
  hears: (v, S) => list(v).some((t) => S.hears.has(t)),                              // to be heard here just now: piano, rain, fire, record
  june: (v, S) => !!S.june && story(v, S.june),
  other: (v, S) => list(v).every((o) => story(o, S.other(o.who))),
  you: (v, S) => list(v).every((y) => S.you.has(y)),
};
const ORDER = Object.keys(ASKS);
export function holds(when, S) {
  if (when) for (const k of ORDER) if (when[k] !== undefined && !ASKS[k](when[k], S)) return false;
  return true;
}
// somebody's lines, sorted by kind: what they greet you with, say in passing, answer to what you ask, the steps of their story, and how they end a
// chat: for now (wind), and when they've talked enough for one day (done)
export function byKind(all) {
  const lines = { greet: [], bark: [], topic: [], beat: [], wind: [], done: [] }; for (const e of all) if (lines[e.kind]) lines[e.kind].push(e);
  return lines;
}
// how particular a line is: the more it asks for, the better it fits when it does
export const specific = (e) => (e.when ? Object.keys(e.when).reduce((n, k) => n + (k === 'you' ? list(e.when.you).length : k === 'has' || k === 'hears' ? 0 : 1), 0) : 0) + (e.boost || 0);

// A reply is a list of lines, or { reply, when, show }: one that only suits some moments, or that brings something out to show you. A topic's
// first reply can have those too (its `first`). Those that suit the moment; the first alone, the first time
export function replies(e, S) {
  const all = [e.first ? { reply: e.reply, sound: e.sound, ...e.first } : { reply: e.reply, show: e.show, sound: e.sound }, ...(e.alt || []).map((r) => (Array.isArray(r) ? { reply: r } : r))];
  const ok = all.filter((r) => holds(r.when, S)); return S.seen[e.id] === undefined && ok.includes(all[0]) ? [all[0]] : ok;
}

// the most particular line that fits. Among equals: one not said today, then any but the last one said.
// who: { last, today(id) } remembers what they've said
export function best(entries, S, who, ok = () => true) {
  let top = -1, out = [];
  for (const e of entries) {
    if (!ok(e) || !holds(e.when, S)) continue;
    const k = specific(e); if (k > top) { top = k; out = [e]; } else if (k === top) out.push(e);
  }
  if (!out.length) return null;
  const fresh = out.filter((e) => e.id !== who.last && !who.today(e.id)), other = out.filter((e) => e.id !== who.last);
  const e = pick(fresh.length ? fresh : other.length ? other : out); who.last = e.id; return e;
}
// the four things you could best bring up now. `offers`: what the last reply leads on to; spread: how much luck is in it
export function topics(entries, S, who, offers, spread) {
  const c = [];
  for (const e of entries) {
    if (!holds(e.when, S) || (e.first || e.alt) && !replies(e, S).length) continue;
    const seen = S.seen[e.id] !== undefined; if (seen && (e.once || who.today(e.id) || !e.alt && Math.random() < 0.6)) continue;
    c.push([(e.prio ?? 3) * 10 + specific(e) * 3 + (seen ? 0 : 15) + Math.random() * spread + (offers.includes(e.id) ? 1000 : 0), e]);
  }
  return c.sort((a, b) => b[0] - a[0]).slice(0, 4).map(([, e]) => ({ ask: e.ask, node: e, topic: true, seen: S.seen[e.id] !== undefined }));
}

// ---------- a line ----------
// its tag picks a face, and a clip: standing, sitting in an easy chair, or while they go on talking
export const TAG = {
  laugh: { face: { smile: 1, raise: 0.4 }, stand: 'gestic_laugh_low', sit: 'sit_chair_idle_look_around', once: 3.2 },
  smile: { face: { smile: 0.8 } }, shrug: { face: { raise: 0.6 }, stand: 'gestic_shrug_01', sit: 'sit_chair_gestic_shrug_01', once: 1.6 },
  nod: { face: { smile: 0.3 }, stand: 'gestic_listen_accept_01', once: 1.9 }, shake: { face: { frown: 0.4 }, stand: 'gestic_listen_deny_01', once: 2.6 },
  thoughtful: { face: { frown: 0.2 }, stand: 'gestic_thoughtful_01', sit: 'sit_chair_gestic_thoughtful', once: 4 },
  sigh: { face: { frown: 0.3 }, stand: 'idle_breathe_01', once: 2.4 }, sad: { face: { frown: 0.7 }, talk: 'gestic_talk_sad_01' },
  look: { face: {}, look: false }, hair: { face: { smile: 0.2 }, stand: 'idle_touch_hair_01', sit: 'sit_chair_idle_touch_hair', once: 4.4 },
  cross: { face: { frown: 1 }, talk: 'gestic_talk_angry_01' }, nervous: { face: { frown: 0.3, raise: 0.4 }, talk: 'gestic_talk_nervous_01' },
  yawn: { face: {}, stand: 'idle_yawn_01', sit: 'sit_chair_idle_yawn', once: 5 }, wave: { face: { smile: 0.7 }, stand: 'wave_01', once: 3 },
  drink: { face: {}, stand: 'drink_drinking', once: 5 },
};
export const parseLine = (s) => { const m = /^\[(\w+)\]\s*/.exec(s); return m ? { tag: m[1], text: s.slice(m[0].length) } : { tag: null, text: s }; };
// *word* leans on a word. An emoji stays with the word before it, and never slants
const EMOJI = /[ \u00a0]?((?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*)+)/gu;
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(EMOJI, '\u00a0<i class="emoji">$1</i>');

// ---------- how it looks ----------
const css = (id, barkAt) => `
#${id} { position: fixed; inset: 0; z-index: 14; pointer-events: none; padding: 0 0 8.5vh; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; opacity: 0; transition: opacity .3s;
  font: min(25px, 3.5vh)/1.4 Georgia, 'Times New Roman', serif; color: #f3e9d2; text-shadow: 0 1px 3px rgba(0,0,0,.9), 0 0 14px rgba(0,0,0,.7);
  background: linear-gradient(to left, rgba(8,6,4,.78) 0, rgba(8,6,4,.67) 19vw, rgba(8,6,4,.25) 27vw, rgba(8,6,4,0) 36vw), linear-gradient(to top, rgba(8,6,4,.82) 0, rgba(8,6,4,.69) 32%, rgba(8,6,4,0) 60%), radial-gradient(ellipse 62% 78% at 50% 36%, transparent 55%, rgba(8,6,4,.55)); }
#${id}.on { opacity: 1; }
#${id} .now { width: min(26em, 50vw); }
#${id} .said { transition: opacity .5s; }
#${id} .now .said { padding: 0 0 .28em; text-align: center; text-wrap: balance; }
#${id} .now .name { display: none; }
#${id} .now .you { margin: 0 0 .3em; font-size: .74em; font-style: italic; color: #b9cfdf; }
#${id} .now .old { opacity: .6; }
#${id} .before { position: absolute; right: 2vw; top: 5vh; bottom: 11vh; width: 20vw; overflow: hidden; display: flex; flex-direction: column; font-size: max(14px, min(15.5px, 2.4vh)); line-height: 1.42; opacity: .62; transition: opacity .3s;
  -webkit-mask-image: linear-gradient(transparent, #000 30%); mask-image: linear-gradient(transparent, #000 30%); }
#${id} .before::before { content: ''; margin-top: auto; }
#${id} .before .said { flex: none; padding: 0 0 .4em; }
#${id} .before .you { color: #cfe0ee; border-left: 2px solid #7d9cb5; padding: 0 0 0 9px; margin: .35em 0 .6em; }
#${id} .before .act { font-style: italic; }
#${id}.back .before { opacity: 1; -webkit-mask-image: none; mask-image: none; }
#${id} .name { font-size: .7em; letter-spacing: .16em; font-variant: small-caps; color: #d9b878; line-height: 1.7; }
#${id} .you .name { color: #a9c3d8; }
#${id} em { font-style: italic; color: #fff6e0; }
#${id} .ph { opacity: 0; transition: opacity .22s; }
#${id} .ph.here { opacity: 1; }
#${id} .on-e { font: 600 11px/1.5 ui-monospace, Consolas, monospace; border: 1px solid rgba(217,184,120,.6); border-bottom-width: 2px; border-radius: 4px; padding: 0 5px; margin-left: 8px; color: #d9b878; opacity: 0; transition: opacity .3s; }
#${id} .on-e.here { opacity: 1; }
#${id} ol { width: min(26em, 50vw); list-style: none; margin: .5em 0 0; padding: 0; font-size: .77em; }
#${id} li { display: flex; justify-content: center; gap: 12px; padding: .2em 12px; border-radius: 3px; color: #eadfc8; transition: background .1s, opacity .18s, color .1s; animation: ${id}In .28s both; }
#${id} li b { font: .68em/2.2 ui-monospace, Consolas, monospace; color: #c9a86a; }
#${id} li.seen, #${id} li.leave { color: #b3a68c; }
#${id} li.leave { font-style: italic; }
#${id} li.hot { background: rgba(226,181,106,.17); color: #fffaf0; }
#${id} ol.gone li { opacity: 0; }
#${id} ol.gone li.picked { opacity: 1; background: rgba(226,181,106,.5); color: #fff; }
@keyframes ${id}In { from { opacity: 0; transform: translateY(6px); } }
.emoji { position: relative; font: normal 1.08em/1 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif; text-shadow: none; }
#${id} .now .here .emoji { animation: ${id}Hop .3s cubic-bezier(.3,1.6,.5,1); }
@keyframes ${id}Hop { from { top: .5em; } to { top: 0; } }
#${id}Bark { position: fixed; left: 50%; bottom: ${barkAt}; transform: translateX(-50%); max-width: 70vw; z-index: 13; pointer-events: none; text-align: center;
  font: italic 18px/1.4 Georgia, serif; color: #f3e9d2; text-shadow: 0 1px 4px rgba(0,0,0,.95), 0 0 12px rgba(0,0,0,.6); opacity: 0; transition: opacity .6s; }
#${id}Bark.on { opacity: 1; }
#${id}Bark small { display: block; font: 11px ui-monospace, Consolas, monospace; font-style: normal; letter-spacing: .2em; color: #c9a86a; margin-bottom: 2px; }
`;

// ---------- how a line arrives ----------
// a phrase at a time: cut where you'd take a breath, never more than eight words, and each emoji a moment after what it follows.
// Each: { html, words, stop (a longer breath after it) }
export function phrases(text) {
  const out = []; let now = [];
  const cut = (stop) => {
    if (!now.length) return; let h = '', em = 0;
    for (const [w, e] of now) { if (e !== em) { h += e ? '<em>' : '</em>'; em = e; } h += html(w); }
    out.push({ html: h + (em ? '</em>' : ''), words: now.length, stop }); now = [];
  };
  for (const [i, part] of text.split(EMOJI).entries()) {
    if (i % 2) { cut(0.1); out.push({ html: html(part), words: 0, stop: 0.2 }); continue; }
    part.split(/\*([^*]+)\*/).forEach((bit, k) => {
      for (const w of bit.match(/\S+\s*|\s+/g) || []) {
        now.push([w, k % 2]); const t = w.trim();
        if (/[.!?…]['"’”)]*$/.test(t)) cut(0.2); else if (/[,;:]['"’”)]*$/.test(t) && now.length > 2) cut(0.09); else if (now.length >= 8) cut(0);
      }
    });
  }
  cut(0); return out;
}
// how they talk: some feelings come quicker, some slower
const PACE = { laugh: 0.85, nervous: 0.7, cross: 0.8, thoughtful: 1.45, sigh: 1.35, sad: 1.45, yawn: 1.5 };
const WORD = 0.058;                                            // seconds a word

// ---------- keeping what has passed between you ----------
// save() writes it down (localStorage) once, as soon as whatever is happening now is done, however many times it's asked for; atOnce(): write
// at each asking. Nothing can come between the asking and the writing, not even the page being closed.
export function keeper(name, what, atOnce) {
  let due = false;
  const write = () => { due = false; try { localStorage.setItem(name, JSON.stringify(what())); } catch (e) { /* full, or private */ } };
  const save = () => { if (atOnce()) write(); else if (!due) { due = true; queueMicrotask(() => { if (due) write(); }); } };
  save.forget = () => { due = false; localStorage.removeItem(name); };
  return save;
}

// ---------- the conversation ----------
// one at a time. Whoever it's with is the box's `with`:
// { id, me, name, person, gesture(tag, speaking), listen(), run(node, isTopic), end(chose) }
// talk.state: 'say' (words arriving), 'read' (they've arrived: E goes on), 'menu' (you choose), 'pause' (you've spoken; they take it in)
// sound(k): 'move' or 'choose', as you go over what you could say
export function makeTalkBox(id, barkAt, sound = () => {}) {
  const el = (tag, name) => { const e = document.createElement(tag); if (name) e.className = name; return e; };
  const st = document.head.appendChild(el('style')); st.textContent = css(id, barkAt);
  const box = document.body.appendChild(el('div')), barkEl = document.body.appendChild(el('div')); box.id = id; barkEl.id = id + 'Bark';
  const now = box.appendChild(el('div', 'now')), before = box.appendChild(el('div', 'before')); let ol = null;
  let talk = null, who = null, barkTimer = 0, wheelSum = 0, wheelAt = 0;

  const down = () => { box.classList.remove('back'); before.scrollTop = before.scrollHeight; };
  function add(name, you, text) {
    const e = el('div', 'said' + (you ? ' you' : '') + (you && /^\(/.test(text) ? ' act' : ''));
    if (talk.lastName !== name) e.appendChild(el('div', 'name')).textContent = name; talk.lastName = name;
    now.append(e); return e.appendChild(el('span'));
  }
  // what's been said slides over to the side, all but the last `keep`
  function putAside(keep) {
    const go = [...now.children].slice(0, Math.max(0, now.children.length - keep)), from = go.map((e) => e.getBoundingClientRect());
    before.append(...go); while (before.children.length > 240) before.firstChild.remove();
    down(); for (const e of now.children) if (!e.classList.contains('you')) e.classList.add('old');
    go.forEach((e, i) => {
      const to = e.getBoundingClientRect();
      e.animate([{ transform: `translate(${from[i].left - to.left}px, ${from[i].top - to.top}px)`, opacity: 0.9 }, { opacity: 0.15, offset: 0.6 },
        { transform: 'none', opacity: 1 }],
        { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)' });
    });
  }
  const clearMenu = () => { if (ol) ol.remove(); ol = null; };
  function showLine() {
    if (talk.i) putAside(2);
    if (talk.each) talk.each(talk.i); const L = talk.lines[talk.i], p = who.person, last = talk.i === talk.lines.length - 1, w = add(who.name, false, L.text), pace = PACE[L.tag] || 1;
    let at = 0.05;
    talk.coming = phrases(L.text).map((q) => {
      const s = w.appendChild(el('span', 'ph')), mine = at;
      s.innerHTML = q.html;
      at += (q.words * WORD + q.stop) * pace;
      return [mine, s];
    });
    talk.t = 0; talk.state = 'say'; talk.full = at; talk.goOn = last && !talk.wait;
    if (!talk.goOn) { talk.mark = w.parentNode.appendChild(el('span', 'on-e')); talk.mark.textContent = 'E'; }
    who.gesture(L.tag, true); p.face.talking = true; talk.speakT = (who.me && voices.say(who.id, [L.text], who.me)) || Math.min(5, 0.6 + L.text.length * 0.045); p.lookAt.weight = L.tag === 'look' ? 0.15 : 1;
  }
  const arrived = () => {
    for (const [, s] of talk.coming) s.classList.add('here');
    talk.coming = [];
    talk.state = 'read';
    talk.t = 0;
    if (talk.mark) talk.mark.classList.add('here');
  };
  function next() {
    if (talk.mark) { talk.mark.remove(); talk.mark = null; }
    if (++talk.i < talk.lines.length) { showLine(); return; }
    const f = talk.then; talk.then = null; if (f) f();
  }
  const answer = () => { const m = talk.chosen; talk.chosen = null; who.run(m.node, !!m.topic); };
  const hot = (i) => { if (i === talk.hot) return; talk.hot = i; [...ol.children].forEach((e, k) => e.classList.toggle('hot', k === i)); sound('move'); };
  // what you chose goes up into the conversation
  function youSay() {
    const from = talk.up.getBoundingClientRect(); talk.up = null; clearMenu(); putAside(0);
    const w = add('You', true, talk.chosen.ask); w.innerHTML = html(talk.chosen.ask); who.person.lookAt.weight = 1;
    const e = w.parentNode, to = e.getBoundingClientRect();
    e.animate([{ transform: `translateY(${from.top - to.top}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }

  const T = {
    get on() { return talk; }, get with() { return who; },
    open(person) {
      who = person; voices.stop();
      clearMenu();
      now.textContent = before.textContent = '';
      talk = { lines: [], i: 0, menu: null, hot: 0, coming: [], state: 'read', t: 0 };
      box.classList.remove('back');
      box.classList.add('on');
    },
    close() { voices.stop(); talk = null; who = null; box.classList.remove('on'); },
    // they say these lines, one at a time (each(i) as it begins), and then. wait: E once more after the last (when `then` is them going, and not you choosing)
    say(lines, then, wait, each) { clearMenu(); talk.menu = null; talk.lines = lines.map(parseLine); talk.i = 0; talk.then = then; talk.wait = !!wait; talk.each = each; if (who.me) voices.ahead(who.id, talk.lines.map((l) => l.text)); showLine(); },
    next() {
      if (!talk || talk.menu) return;
      down();
      if (talk.state === 'pause') { if (talk.up) youSay(); answer(); } else if (talk.state === 'say') arrived(); else next();
    },
    // what you could say: [{ ask, node, topic, seen }] and perhaps { ask, leave: true }
    offer(menu) {
      talk.menu = menu; talk.hot = 0; talk.state = 'menu'; talk.t = 0; wheelSum = 0; who.listen(); clearMenu(); ol = box.appendChild(el('ol'));
      ol.innerHTML = menu.map((m, i) => `<li class="${i ? '' : 'hot'}${m.leave ? ' leave'
        : m.seen ? ' seen' : ''}" style="animation-delay:${i * 0.045 + 0.2}s"><b>${i + 1}</b><span>${html(m.ask)}</span></li>`).join('');
      now.animate([{ transform: `translateY(${ol.offsetHeight}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' });
    },
    // yours lights up and the rest go; it slides up into the conversation; a moment, and they answer
    choose(i) {
      const m = talk && talk.menu && talk.menu[i]; if (!m) return; hot(i); sound('choose'); voices.stop();
      if (m.leave) { who.end(true); return; }
      const li = ol.children[i]; ol.classList.add('gone'); li.classList.add('picked'); talk.menu = null; talk.chosen = m; talk.state = 'pause'; talk.t = 0; talk.up = li;
    },
    tick(dt) {
      if (!talk) return; talk.t += dt; talk.speakT -= dt; if (!(talk.speakT > 0)) who.person.face.talking = false;
      if (talk.state === 'say') {
        while (talk.coming.length && talk.coming[0][0] <= talk.t) talk.coming.shift()[1].classList.add('here');
        if (talk.t >= talk.full) arrived();
      }
      else if (talk.state === 'read' && talk.goOn && talk.t > 0.3) { talk.goOn = false; next(); }
      else if (talk.state === 'pause') { if (talk.up && talk.t > 0.2) youSay(); if (talk.t > 0.85) answer(); }
    },
    // something said in passing, over the bottom of the screen for a while
    bark(head, text, ms) {
      barkEl.innerHTML = `<small>${head}</small>${html(text)}`; barkEl.classList.add('on'); clearTimeout(barkTimer); barkTimer = setTimeout(T.hush, ms);
    },
    hush() { barkEl.classList.remove('on'); },
    // look back over what's been said (up or down a page's part)
    back(part) {
      box.classList.add('back');
      before.scrollBy({ top: before.clientHeight * part, behavior: 'instant' });
      box.classList.toggle('back', before.scrollTop + before.clientHeight < before.scrollHeight - 4);
    },
    // the keys while you're talking: 1-9 choose, W/S or the arrows move, E, Enter or Space go on, Page Up looks back, Esc or Q leave
    key({ code, repeat }) {
      if (!talk) return false;
      const go = code === 'KeyE' || code === 'Enter' || code === 'Space', leave = code === 'Escape' || code === 'KeyQ' || code === 'Backspace';
      if (code === 'PageUp' || code === 'PageDown') { T.back(code === 'PageUp' ? -0.6 : 0.6); return true; }
      if (repeat && (go || leave)) return true;
      if (!talk.menu) { if (go || code === 'KeyF') T.next(); else if (leave) who.end(false); return true; }
      const n = talk.menu.length, num = /^(?:Digit|Numpad)([1-9])$/.exec(code);
      const move = code === 'KeyW' || code === 'ArrowUp' ? n - 1 : code === 'KeyS' || code === 'ArrowDown' ? 1 : 0;
      if (num) T.choose(+num[1] - 1);
      else if (move) { down(); hot((talk.hot + move) % n); }
      else if (go) T.choose(talk.hot);
      else if (leave) who.end(true);
      return true;
    },
    click() { if (!talk) return false; if (talk.menu) T.choose(talk.hot); else T.next(); return true; },
    // the wheel: up and down what you could say (a notch each, however fine the wheel); while they talk, back over what's been said
    wheel({ deltaY, deltaMode, timeStamp }) {
      if (!talk) return false; const y = deltaY * (deltaMode === 1 ? 33 : deltaMode === 2 ? 400 : 1);
      if (!talk.menu) { T.back(Math.max(-0.3, Math.min(0.3, y / 400))); return true; }
      if (timeStamp - wheelAt > 250 || wheelSum * y < 0) wheelSum = 0; wheelAt = timeStamp; wheelSum += y;
      if (Math.abs(wheelSum) >= 50) { down(); hot(Math.max(0, Math.min(talk.menu.length - 1, talk.hot + Math.sign(wheelSum)))); wheelSum = 0; }
      return true;
    },
  };
  return T;
}
