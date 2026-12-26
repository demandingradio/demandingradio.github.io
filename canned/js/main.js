import { Stage, End } from './stage.js'; import { play, paper, PAPERS } from './play.js'; import { draw } from './draw.js'; import { Sound } from './sound.js';
const $ = (q) => document.querySelector(q), KEY = 'canned.v1', cv = $('#view'), ctx = cv.getContext('2d'), snd = new Sound(), v = {};
// the show goes on, whatever the speakers are doing
const hear = (f) => { try { f(); } catch (e) { console.warn(e); } };
const cast = snd.cast(1).catch((e) => { console.warn(e); snd.gate = 0; snd.got = 1; });
let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private window */ } mem.seen ||= {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* fine */ } };
let S, mode = 'title', ready = 0; const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function size() {
  const W = innerWidth, H = innerHeight, tall = W / H < 0.85; Object.assign(v, { W, H, dpr: Math.min(2, devicePixelRatio || 1) }); cv.width = W * v.dpr; cv.height = H * v.dpr;
  const mh = tall ? Math.max(170, Math.min(290, H * 0.3)) : Math.max(112, Math.min(210, H * 0.205)), cap = tall ? 150 : Math.max(74, Math.min(130, H * 0.145)); v.my = H - mh; v.s = Math.min(W / 880, (v.my - cap) / 575); v.stageH = 600 * v.s; v.ox = (W - 880 * v.s) / 2; v.oy = tall ? Math.max(0, (v.my - v.stageH - cap) * 0.4) : -25 * v.s;
  const top = v.oy + v.stageH; Object.assign($('#cap').style, { top: top + 'px', height: v.my - top + 'px' }); Object.assign($('#title').style, { height: v.my + 'px' });
}
const view = {
  caption(who, label, text, full) { const q = $('#cap'); q.className = who || 'note'; $('#who').textContent = label === 'JOAN' ? 'JOAN, in your headphones' : label === 'COLIN' ? 'COLIN, in your headphones' : label || ''; const cut = text.endsWith(' —') && full, vis = cut ? text.slice(0, -2) : text, rest = full ? full.slice(vis.length) : ''; $('#txt').innerHTML = `${esc(vis)}${cut ? '<b>—</b>' : ''}<i>${esc(rest)}</i>`; if (!full || full === text) $('#aloud').textContent = (label ? label + ': ' : '') + text; },
  voice: (...a) => hear(() => snd.voice(...a)), clip: (l, t) => snd.clip(l, t), speak: (...a) => { snd.speak(...a).catch((e) => console.warn(e)); }, hush: () => hear(() => snd.hush()), sfx: (n, o) => hear(() => snd.sfx(n, o)), laugh: (on) => hear(() => snd.laugh(on)), onAir() {},
  async card(a, b) { const c = $('#card'); c.innerHTML = `<b>${a}</b><span>${b}</span>`; c.style.height = v.my + 'px'; c.className = 'on'; view.sfx('title'); await S.beat(3.4); c.className = ''; },
};
// ---- before and after ----
const TILE = [['C', '#e23b2e', -4, 'M74 34Q56 14 36 26Q16 44 26 72Q42 96 76 76'], ['A', '#e8b23a', 3, 'M20 88L48 14L78 86M32 62H68'], ['N', '#2e6f73', -2, 'M24 88V16L74 84V14'], ['N', '#f07a52', 4, 'M24 86V14L74 86V16'], ['E', '#6b3fa0', -3, 'M74 18H28V84H76M28 50H64'], ['D', '#e23b2e', 3, 'M28 16V86Q82 88 78 48Q74 14 28 16Z']];
const logo = () => `<svg viewBox="0 0 640 126" role="img" aria-label="Canned">${TILE.map(([, col, r, d], i) => `<g transform="translate(${12 + i * 104} 12) rotate(${r} 50 50)"><path fill="${col}" d="M${2 + i % 3} ${i % 2 * 5}L98 ${3 - i % 3}L${96 + i % 4} 100L${(i * 3) % 5} 98Z"/><path d="${d}" fill="none" stroke="#fffdf4" stroke-width="17" stroke-linejoin="round"/><path d="${d}" transform="translate(4 -3)" fill="none" stroke="#1a1420" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></g>`).join('')}</svg>`;
function title() {
  mode = 'title'; ready = performance.now() + 350; S = new Stage(view); v.lit = 0; v.cur = 1; v.ib = 1; view.caption('', '', ''); $('#paper').className = ''; const n = PAPERS.filter((p) => mem.seen[p]).length;
  $('#title').innerHTML = `${logo()}<p>You work the laugh machine for live television.<br>Tonight’s play is not a comedy.</p><p class="go">${matchMedia('(pointer: coarse)').matches ? 'Tap anywhere' : 'Press <kbd>Space</kbd>, or click'}</p>${n ? `<div class="wall">${PAPERS.map((p) => `<div class="${mem.seen[p] ? 'got' : ''}">${mem.seen[p] ? esc(mem.seen[p]) : ''}</div>`).join('')}</div><small>${n === 8 ? 'All eight front pages. The television people would like a word.' : `${n} of 8 front pages`}</small>` : '<small>Best with the sound on</small>'}`; $('#title').className = 'on';
}
async function begin() {
  mode = 'show'; $('#title').className = ''; hear(() => snd.start()); let end = null; const mine = S;
  // the opening has to have arrived. If it can't, the show goes on in mumbles
  if (!(snd.got >= snd.gate)) { const c = $('#card'); c.innerHTML = '<b>One moment</b><span>The actors are being fetched.</span>'; c.style.height = v.my + 'px'; c.className = 'on'; await S.until(() => snd.got >= snd.gate, 20); c.className = ''; }
  try { await play(S, { last: mem.last, found: PAPERS.filter((p) => mem.seen[p]).length }); } catch (e) { if (!(e instanceof End)) throw e; end = e; }
  if (mine !== S || !end) return; const shot = halftone(), [head, sub, body] = paper(end.id, S, end.note); S.onAir = false; S.set.curtain = 1; S.view.caption('', '', ''); await S.beat(1.6); const first = !mem.seen[end.id]; mem.seen[end.id] = head; mem.last = end.id; save(); view.sfx('paper');
  const ads = { soup: 'SOUP. Ask for Leek.', lord: 'WANTED: one vase, to match description. D. Vale.', booth: 'LOST: headphones. Also, dignity.', pie: 'PONY SADDLE, small. No questions.', geese: 'FOUND: geese. Please.', hold: 'KEY, Studio Five. Owner no longer minds.', cover: 'WANTED: one pony, for a friend. J. Pike.', coat: 'COAT for sale. Moves slightly.' }, n = PAPERS.filter((p) => mem.seen[p]).length;
  $('#paper').innerHTML = `<article><header>The Morning Post-Mortem</header><h1>${esc(head)}</h1><h2>${esc(sub)}</h2><div class="cols"><figure></figure><p>${esc(body)}</p></div><div class="foot"><p><b>Elsewhere.</b> “Oh, Harold!” went out last night with no laughter at all. Harold is said to be resting.</p><p><b>Small ads.</b> ${ads[end.id]}</p></div></article><p class="go">${first ? `Front page ${n} of 8. ` : 'You’ve made this one before. '}${matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Press'} to go again</p>`; $('#paper figure').append(shot); $('#paper').className = 'on'; mode = 'paper'; ready = performance.now() + 2400;
}
// the photograph: the last thing on stage, printed in dots
function halftone() { const w = 120, h = 72, t = document.createElement('canvas'); t.width = w; t.height = h; const g = t.getContext('2d', { willReadFrequently: true }), d = v.dpr; draw(ctx, S, v, 0); g.drawImage(cv, v.ox * d, (v.oy + 60 * v.s) * d, 880 * v.s * d, 528 * v.s * d, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data, o = document.createElement('canvas'), k = 6; o.width = w * k; o.height = h * k; const q = o.getContext('2d'); q.fillStyle = '#efe7d2'; q.fillRect(0, 0, o.width, o.height); q.fillStyle = '#26202a'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, l = Math.min(1, (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 215); q.beginPath(); q.arc((x + (y % 2) / 2) * k + 3, y * k + 3, (1 - l) * k * 0.72, 0, 7); q.fill(); } return o; }

// ---- one button. All of them ----
const down = () => { if (mode === 'show') S.press(); else if (performance.now() > ready) { if (mode === 'title') begin(); else if (mode === 'paper') title(); } }, up = () => { if (S) S.release(); };
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || /^(F\d+|Tab|Escape|Shift|Control|Alt|Meta)/.test(e.key)) return; e.preventDefault(); if (!e.repeat) down(); }); addEventListener('keyup', up);
addEventListener('pointerdown', (e) => { if (e.isPrimary) { e.preventDefault(); down(); } }); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up); addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { up(); if (snd.a) document.hidden ? snd.a.suspend() : snd.a.resume(); }); addEventListener('resize', size);
let last = 0; function loop(t) { requestAnimationFrame(loop); const dt = Math.min(0.25, (t - last) / 1000 || 0.016); last = t; if (window.CANNED.hold) return; S.tick(dt); draw(ctx, S, v, dt); }
window.CANNED = { get S() { return S; }, v, mem, snd, title, frame(dt) { S.tick(dt); draw(ctx, S, v, dt); }, get mode() { return mode; } };
size(); title(); requestAnimationFrame(loop);
