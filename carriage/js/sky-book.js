// Carriage: the big book in the observatory's chart room, which says where everything in the sky is. Look a thing
// up, click it to copy its two numbers on to your slip, then set them on the telescope (scope.js). The planets' page
// is worked out for tonight; the rest is the same star list and catalogue the telescope uses. The pages are drawn
// here as they're turned to; the same drawings go on the open book in the room.
import { LIST, TYPES, CREDIT, farAway } from './scope-list.js';
import { raDec, altAz, msOf, cross, unit, dot } from './heavens.js';
import { clamp, soft } from './util.js';

// (Georgia's noughts look like the letter o)
const D = Math.PI / 180, PW = 1000, PH = 1360, L = 84, R = PW - 84, TOP = 150, ROW = 33, ROWS = 33, INK = '#2a1d12',
  SOFT = '#7d6a4e', RED = '#93301c', F = 'Georgia, serif', NUM = '"Times New Roman", Times, serif';
const two = (n) => String(n).padStart(2, '0');
// the two numbers, as they're written: hours, minutes, seconds; degrees, minutes, seconds
export function splitRa(ra) { const s = Math.round(((ra % 360 + 360) % 360) * 240) % 86400; return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]; }
export function splitDec(dec) { const s = Math.round(Math.abs(dec) * 3600); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, dec < 0 && s > 0]; }
export const hms = (ra) => { const a = splitRa(ra); return `${two(a[0])}h ${two(a[1])}m ${two(a[2])}s`; };
export const dms = (dec) => { const a = splitDec(dec); return `${a[3] ? '\u2212' : '+'}${two(a[0])}\u00b0 ${two(a[1])}\u2032 ${two(a[2])}\u2033`; };
const wide = (f) => (f >= 1 ? `${+f.toFixed(1)}\u00b0` : f >= 1 / 60 ? `${+(f * 60).toFixed(1)}\u2032` : `${+(f * 3600).toFixed(1)}\u2033`);
const bare = (s) => { const t = s.replace(/^(a|an) /, ''); return t; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// the month it's highest at nine in the evening
const evening = (ra) => MONTHS[new Date(Date.UTC(2026, 2, 20) + ((ra / 15 - 9 + 48) % 24) * 15.22 * 86400000).getUTCMonth()];

const css = `
#skyBook{position:fixed;inset:0;z-index:13;display:none;background:radial-gradient(ellipse at center,rgba(16,11,7,.74),rgba(5,4,3,.95));opacity:0;transition:opacity .28s;perspective:2600px}#skyBook.on{opacity:1}
#skyBook .bk{position:absolute;left:50%;top:calc(50% - 26px);transform:translate(-50%,-50%);transform-style:preserve-3d;background:#3b1f14;border-radius:6px;box-shadow:0 0 0 9px #42231a,0 0 0 10px #6d4a24,0 26px 70px 10px rgba(0,0,0,.7)}
#skyBook canvas{position:absolute;top:0;width:50%;height:100%;display:block;backface-visibility:hidden}#skyBook .l{left:0}#skyBook .r{left:50%}
#skyBook .leaf{position:absolute;left:50%;top:0;width:50%;height:100%;transform-origin:0 50%;transform-style:preserve-3d;display:none}#skyBook .leaf canvas{width:100%;left:0}#skyBook .leaf canvas+canvas{transform:rotateY(180deg)}
#skyFoot{position:absolute;left:0;right:0;bottom:13px;text-align:center;font:13px/1.75 Georgia,serif;color:#d8caa8}#skyFoot b{color:#ffd98e;font-weight:600}#skyFoot i{color:#f1e3bf}
#skyHand{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:1.6px solid rgba(40,26,14,.9);box-shadow:0 0 0 1px rgba(255,246,220,.75),inset 0 0 0 1px rgba(255,246,220,.5)}#skyHand.at{background:rgba(147,48,28,.35);transform:scale(1.25)}
.skySlip{position:fixed;right:30px;top:26px;z-index:12;min-width:238px;padding:11px 16px 13px;background:linear-gradient(#efe4c6,#e2d4b0);color:#2a1d12;font:13.5px/1.5 Georgia,serif;box-shadow:0 6px 24px rgba(0,0,0,.6);transform:rotate(1.1deg);opacity:0;transition:opacity .35s;pointer-events:none}.skySlip.on{opacity:.93}
.skySlip div{border-bottom:1px solid rgba(90,60,30,.22);padding:4px 0 3px}.skySlip div:last-child{border:0}.skySlip em{display:block;font:600 15.5px/1.4 "Times New Roman",Times,serif;font-style:normal;white-space:nowrap}.skySlip .got{opacity:.45}`;

// A: { fx, sky, things, tonight() the moment to look things up for, horizon(d), place(o, d), nightFor(o, d), leaves: the two pages of the book in the room }
export function makeSkyBook(A) {
  // (now, not when it's first opened: a slip from last time needs it too)
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const SAVE = 'carriage_slip', sky = A.sky;
  let root = null, el = {}, on = false, pages = null, sections = [], spread = 1, turning = null, hits = [], cur = { x: 0, y: 0 },
    at = null, hideT = 0, wheel = 0, d0 = 0, hz = null, slip = [];
  try { slip = JSON.parse(localStorage.getItem(SAVE) || '[]').slice(0, 8); } catch { slip = []; }
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(slip)); } catch { /* it still works until you go */ } };
  const page = () => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; return c; };
  const same = (a, b) => a.name === b.name && Math.abs(a.dec - b.dec) < 0.5;

  // ---------- drawing on a page ----------
  // g: the page; H: where the things you can click are. Everything's in the page's own units, 1000 by 1360
  function paper(g, right, i) {
    g.fillStyle = '#ecdfc0'; g.fillRect(0, 0, PW, PH);
    const s = g.createLinearGradient(right ? 0 : PW, 0, right ? 150 : PW - 150, 0); s.addColorStop(0, 'rgba(70,40,16,.42)');
    s.addColorStop(0.35, 'rgba(90,56,24,.13)'); s.addColorStop(1, 'rgba(90,56,24,0)'); g.fillStyle = s;
    g.fillRect(0, 0, PW, PH);
    const e = g.createLinearGradient(right ? PW : 0, 0, right ? PW - 60 : 60, 0); e.addColorStop(0, 'rgba(120,80,36,.2)');
    e.addColorStop(1, 'rgba(120,80,36,0)'); g.fillStyle = e; g.fillRect(0, 0, PW, PH);
    if (i > 0) {
      g.fillStyle = SOFT; g.font = `22px ${F}`; g.textAlign = right ? 'right' : 'left'; g.fillText(String(i), right ? R : L, PH - 52); g.textAlign = 'left';
    }
  }
  const text = (g, s, x, y, size, col = INK, o = '') => {
    g.font = /^[+\u2212]?\d/.test(s) ? `${o} ${size * 1.07}px ${NUM}` : `${o} ${size}px ${F}`; g.fillStyle = col;
    g.fillText(s, x, y);
    return g.measureText(s).width;
  };
  const right = (g, s, x, y, size, col, o) => { g.textAlign = 'right'; text(g, s, x, y, size, col, o); g.textAlign = 'left'; };
  const fit = (g, s, w) => {
    if (g.measureText(s).width <= w) return s; while (s.length > 2 && g.measureText(s + '\u2026').width > w) s = s.slice(0, -1); return s.trimEnd() + '\u2026';
  };
  function wrap(g, s, x, y, w, size, lh, col = INK, o = '') {
    g.font = `${o} ${size}px ${F}`; g.fillStyle = col; let l = '';
    for (const q of s.split(' ')) { if (l && g.measureText(l + ' ' + q).width > w) { g.fillText(l, x, y); y += lh; l = q; } else l = l ? l + ' ' + q : q; }
    if (l) { g.fillText(l, x, y); y += lh; }
    return y;
  }
  function head(g, s, sub) {
    text(g, s, L, 92, 34);
    if (sub) right(g, sub, R, 92, 21, SOFT, 'italic');
    g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(L, 110); g.lineTo(R, 110); g.stroke();
  }
  // a pencil ring round what's on your slip
  function ring(g, x, y, w, h) {
    g.strokeStyle = 'rgba(60,56,60,.75)'; g.lineWidth = 2.4; g.beginPath();
    g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, -0.006, 0.12, Math.PI * 2 + 0.3); g.stroke();
  }
  const isUp = (v) => altAz(hz, v).alt > 15;
  function note(g, H, o, x, y, w, h) { H.push({ x, y, w, h, o }); if (slip.some((s) => same(s, o))) ring(g, x - 6, y, w + 12, h); }

  // rows: { name, what, ra, dec, size, mag, v }
  function table(title, sub, rows, cols) {
    return (g, H) => {
      head(g, title, sub);
      const X = cols === 'star' ? [L + 22, 395, 560, 738, R] : [L + 22, 285, 488, 640, 846, R],
        T = cols === 'star' ? ['', 'across', 'up', 'far away', 'bright'] : ['', '', 'across', 'up', 'size', 'bright'];
      T.forEach((t, i) => (i >= T.length - (cols === 'star' ? 2 : 2)
        ? right(g, t, X[i] + (i < T.length - 1 ? (cols === 'star' ? 100 : 6) : 0), 138, 18, SOFT, 'italic') : text(g, t, X[i], 138, 18, SOFT, 'italic')));
      rows.forEach((o, i) => {
        const y = TOP + i * ROW, b = y + 23;
        if (i % 2) { g.fillStyle = 'rgba(120,86,40,.07)'; g.fillRect(L - 8, y, R - L + 16, ROW); }
        if (isUp(o.v)) { g.fillStyle = RED; g.beginPath(); g.arc(L + 6, y + 16, 4.5, 0, 7); g.fill(); }
        g.font = `21px ${F}`; g.fillStyle = INK; g.fillText(fit(g, o.name, X[1] - X[0] - 12), X[0], b);
        if (cols !== 'star') { g.font = `italic 19px ${F}`; g.fillStyle = SOFT; g.fillText(fit(g, o.what, X[2] - X[1] - 12), X[1], b); }
        const k = cols === 'star' ? 1 : 2; text(g, hms(o.ra), X[k], b, 20); text(g, dms(o.dec), X[k + 1], b, 20);
        right(g, cols === 'star' ? (o.ly ? farAway(o.ly).replace('light years', 'ly') : '') : o.size ? wide(o.size / 60) : '',
          X[k + 2] + (cols === 'star' ? 100 : 6), b, 20);
        right(g, o.mag ? o.mag.toFixed(1).replace('-', '\u2212') : '', R, b, 20);
        note(g, H, o, L - 4, y, R - L + 8, ROW);
      });
      text(g, '\u25cf', L, PH - 82, 17, RED); text(g, 'up tonight', L + 20, PH - 82, 18, SOFT, 'italic');
      right(g,
        `bright: the smaller the number, the brighter; by eye you\u2019ll see to about 6${cols === 'star' ? '. ly: light years' : ''}`,
        R, PH - 82, 18, SOFT, 'italic');
    };
  }

  // a little chart of the stars round a place: north at the top, east on the left, as the telescope shows it
  function chart(g, v, x, y, r, f, size) {
    const n = Math.abs(v[2]) > 0.9995 ? [1, 0, 0] : [0, 0, 1], Rt = unit(cross(v, n)), Up = cross(Rt, v),
      k = r / Math.tan(f / 2 * D), P = sky.pos, cs = Math.cos(f * 0.75 * D);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#e4d5b1'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK;
    g.stroke(); g.clip(); g.fillStyle = INK; const named = [];
    for (let i = 0; i < sky.n && sky.mag[i] < 7.2; i++) {
      const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], w = dot(q, v);
      if (w < cs) continue;
      const a = x + dot(q, Rt) / w * k, b = y - dot(q, Up) / w * k; g.beginPath();
      g.arc(a, b, clamp(5.6 - sky.mag[i] * 0.72, 0.9, 6.5), 0, 7); g.fill(); const nm = sky.names.get(i);
      if (nm && sky.mag[i] < 4.6 && named.length < 4
        && Math.hypot(a - x, b - y) < r * 0.8) if (Math.hypot(a - x, b - y) > 17
          && !named.some((q) => Math.abs(q[2] - b) < 19 && Math.abs(q[1] - a) < 110)) named.push([nm.name, a, b]);
    }
    for (const [s, a, b] of named) {
      g.font = `italic 17px ${F}`; const w = g.measureText(s).width; text(g, s, a + 9 + w > x + r * 0.86 ? a - 9 - w : a + 9, b + 6, 17, SOFT, 'italic');
    }
    g.strokeStyle = RED; g.lineWidth = 2; const s = Math.max(13, size * D / 2 * k); g.beginPath();
    g.arc(x, y, Math.min(s, r * 0.7), 0, 7);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const e = Math.min(s, r * 0.7); g.moveTo(x + a * e, y + b * e); g.lineTo(x + a * (e + 13), y + b * (e + 13));
    }
    g.stroke(); g.restore();
    g.textAlign = 'center'; text(g, 'N', x, y - r - 8, 17, SOFT);
    text(g, `${f}\u00b0 across`, x, y + r + 24, 17, SOFT, 'italic'); g.textAlign = 'left';
    text(g, 'E', x - r - 19, y + 6, 17, SOFT);
  }
  function entry(g, H, o, y) {
    const [ra, dec] = o.at, x = R - 158; chart(g, o.v, x, y + 196, 152, o.fov > 3 ? 40 : 14, o.fov * 0.8);
    const w = R - 372 - L; let q = wrap(g, o.name, L, y + 34, w, 35, 40);
    q = wrap(g, o.what[0].toUpperCase() + o.what.slice(1), L, q - 2, w, 22, 28, SOFT, 'italic'); q += 28;
    const n = { name: o.name, ra, dec }; text(g, 'across', L, q, 19, SOFT, 'italic');
    text(g, hms(ra), L + 78, q, 32, INK, '600'); text(g, 'up', L, q + 44, 19, SOFT, 'italic');
    text(g, dms(dec), L + 78, q + 44, 32, INK, '600'); note(g, H, n, L - 6, q - 36, 352, 98); q += 94;
    const big = Math.round(52 / o.fov); text(g, 'fills the view at', L, q, 19, SOFT, 'italic');
    text(g, `${big.toLocaleString('en')}\u00d7`, L + 146, q, 22); q += 32; text(g, 'far away', L, q, 19, SOFT, 'italic');
    text(g, farAway(o.far), L + 146, q, 22); q += 32; text(g, 'highest', L, q, 19, SOFT, 'italic');
    text(g, `${evening(ra)} evenings`, L + 146, q, 22);
    if (isUp(o.v)) { q += 32; text(g, '\u25cf', L, q, 17, RED); text(g, 'up tonight', L + 20, q, 20, SOFT, 'italic'); }
    q += 40;
    if (o.line) wrap(g, o.line, L, Math.max(q, y + 424), R - L, 23, 32);
  }

  // ---------- the pages ----------
  function worldRows() {
    return LIST[0].list.map((o) => {
      let d = d0, h = null;
      if (o.at === 'sun') d = Math.floor(d0) + (d0 % 1 > 0.42 ? 1 : 0) + 9.5 / 24; else { const n = A.nightFor(o, d0); if (n) { d = d0 + n; h = n; } }
      const [ra, dec] = raDec(A.place(o, d)), when = new Date(msOf(d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
      return { name: h ? `${o.name} (${when})` : o.name, plain: o.name, what: o.what, ra, dec, o,
        say: o.at === 'sun' ? 'by day' : h ? `not up tonight; this is for ${when}` : 'up tonight', up: !h && o.at !== 'sun' };
    });
  }
  // (it stops at each yield to let a frame by: see putTogether)
  function* build() {
    const all = [], parts = [], sec = (name, sub) => parts.push({ name, sub, page: all.length }), add = (f) => all.push(f),
      each = (rows, title, sub, cols) => { for (let i = 0; i < rows.length; i += ROWS) add(table(title, sub, rows.slice(i, i + ROWS), cols)); };
    add((g) => {
      g.textAlign = 'center'; g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(70, 70, PW - 140, PH - 140); g.lineWidth = 1;
      g.strokeRect(82, 82, PW - 164, PH - 164); text(g, 'WHERE', PW / 2, 420, 84); text(g, 'EVERYTHING IS', PW / 2, 520, 84);
      text(g, 'the places of the stars, the planets', PW / 2, 640, 30, SOFT, 'italic');
      text(g, `and ${sky.objects.filter((q) => q.id).length.toLocaleString('en')} things beyond them`, PW / 2, 682, 30, SOFT, 'italic');
      text(g, 'Car 19', PW / 2, 1180, 28); g.textAlign = 'left';
    });
    add((g) => {
      head(g, 'How to find something'); let y = 170; const p = (s) => { y = wrap(g, s, L, y, R - L, 27, 38) + 16; };
      p('Every place in the sky has two numbers, the way every place on Earth does.');
      for (const [a, b] of [['Across', 'goes from 0 to 24 hours, all the way round the sky and back to where it began. Astronomers call it right ascension.'],
        ['Up', 'goes from \u221290\u00b0 at the sky\u2019s south pole to +90\u00b0 at its north. It\u2019s nought over the Equator. Astronomers call it declination.']]) {
        text(g, a, L, y, 30, RED, '600'); y = wrap(g, b, L + 150, y, R - L - 150, 27, 38) + 16;
      }
      p('Hours and degrees both split into sixty minutes, and each minute into sixty seconds.'); y += 14; g.strokeStyle = SOFT;
      g.lineWidth = 1; g.beginPath(); g.moveTo(L, y - 22); g.lineTo(R, y - 22); g.stroke(); y += 24;
      ['Find what you want in here and click it. That copies its numbers on to your slip.',
        'At the telescope, type the numbers. They go in left to right; press \u2212 first if it\u2019s in the south.',
        'Press Enter. The telescope swings round and stops with it in the middle.',
        'Roll the wheel to go in. Try the camera (Space): it sees far more than your eye does.'].forEach((s, i) => {
        text(g, String(i + 1), L + 4, y + 2, 38, RED); y = wrap(g, s, L + 56, y, R - L - 56, 27, 38) + 18;
      });
      y += 10;
      p('Stars keep their places. The planets, the Moon and the Sun wander, so theirs are worked out fresh each night. If a thing isn\u2019t up tonight, the telescope will show it to you on a night when it is.');
    });
    const contents = all.length;
    add((g, H) => {
      head(g, 'What\u2019s in here'); let y = 168;
      for (const s of sections.filter((q) => q.hour === undefined)) {
        text(g, s.name, L, y, 28); right(g, String(s.page), R, y, 26, SOFT); g.strokeStyle = 'rgba(60,40,20,.35)';
        g.setLineDash([2, 7]); g.beginPath(); g.font = `28px ${F}`; g.moveTo(L + g.measureText(s.name).width + 14, y - 4);
        g.lineTo(R - 74, y - 4); g.stroke(); g.setLineDash([]);
        H.push({ x: L - 8, y: y - 32, w: R - L + 16, h: 46, page: s.page }); y += 46;
      }
      y += 22; text(g, 'Everything else, by its first number', L, y, 28); y += 22;
      sections.filter((q) => q.hour !== undefined).forEach((s, i) => {
        const x = L + (i % 6) * 140, Y = y + Math.floor(i / 6) * 84; g.strokeStyle = SOFT; g.lineWidth = 1.2;
        g.strokeRect(x, Y, 124, 70); g.textAlign = 'center'; text(g, `${s.hour}h`, x + 62, Y + 34, 28);
        text(g, `page ${s.page}`, x + 62, Y + 58, 16, SOFT, 'italic'); g.textAlign = 'left';
        H.push({ x, y: Y, w: 124, h: 70, page: s.page });
      });
    });
    sec('The Sun, the Moon and the planets, tonight');
    add((g, H) => {
      head(g, 'The Sun, the Moon and the planets',
        new Date(msOf(d0)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
      let y = 134;
      for (const o of worldRows()) {
        text(g, o.plain, L, y + 36, 32); right(g, o.say, R, y + 36, 20, SOFT, 'italic');
        if (o.up) right(g, '\u25cf', R - 98, y + 35, 17, RED);
        text(g, 'across', L, y + 80, 18, SOFT, 'italic'); text(g, hms(o.ra), L + 66, y + 80, 28, INK, '600');
        text(g, 'up', L + 330, y + 80, 18, SOFT, 'italic'); text(g, dms(o.dec), L + 366, y + 80, 28, INK, '600');
        note(g, H, { name: o.name, ra: o.ra, dec: o.dec }, L - 6, y + 50, 640, 44); y += 112;
      }
    });
    sec('The best things to see'); const best = A.things.filter((o) => o.v), groups = LIST.slice(1);
    for (const gr of groups) {
      sec('\u2003' + gr.name); const l = gr.list.filter((o) => best.includes(o));
      for (let i = 0; i < l.length; i += 2) add((g, H) => { head(g, gr.name); l.slice(i, i + 2).forEach((o, j) => entry(g, H, o, 132 + j * 588)); });
    }
    yield;
    const ob = sky.objects.filter((q) => q.id), label = (q) => ({ ra: q.ra, dec: q.dec, size: q.size, mag: q.mag, v: q.v }),
      type = (q) => bare(TYPES[q.type] || TYPES.Other), up1 = (s) => s[0].toUpperCase() + s.slice(1);
    sec('Stars with names');
    const st = [...sky.names].filter(([, q]) => q.name).map(([i, q]) => {
      const v = [sky.pos[i * 3], sky.pos[i * 3 + 1], sky.pos[i * 3 + 2]], [ra, dec] = raDec(v); return { name: q.name, ra, dec, v, ly: q.ly, mag: sky.mag[i] };
    }).sort((a, b) => a.name.localeCompare(b.name));
    for (let i = 0; i < st.length; i += ROWS) {
      const r = st.slice(i, i + ROWS); add(table('Stars with names', `${r[0].name} to ${r[r.length - 1].name}`, r, 'star'));
    }
    yield;
    sec('Other things with names');
    const nm = ob.filter((q) => q.common).map((q) => ({ ...label(q), name: up1(q.common.split(',')[0]), what: type(q) })).sort((a, b) => a.name.localeCompare(b.name));
    each(nm, 'Other things with names', 'A to Z'); yield;
    sec('Messier\u2019s list');
    const me = ob.filter((q) => q.m).map((q) => ({ ...label(q), k: parseInt(q.m.replace(/\D/g, ''), 10),
      what: q.common ? q.common.split(',')[0] : type(q) })).map((o) => ({ ...o, name: `Messier ${o.k}` })).sort((a, b) => a.k - b.k);
    each(me, 'Messier\u2019s list', 'made in Paris, 1771 to 1781, of things that aren\u2019t comets');
    const hours = Array.from({ length: 24 }, () => []); for (const q of ob) hours[Math.floor(q.ra / 15)]?.push(q);
    for (let h = 0; h < 24; h++) {
      yield; parts.push({ name: '', hour: h, page: all.length });
      const r = hours[h].sort((a, b) => a.ra - b.ra).map((q) => ({ ...label(q),
        name: q.id + (q.m ? ` (M${parseInt(q.m.replace(/\D/g, ''), 10)})` : ''), what: q.common ? q.common.split(',')[0] : type(q) }));
      each(r, `${h} hours`, 'everything else, in order');
    }
    sec('Where all this came from');
    add((g) => { head(g, 'Where all this came from'); let y = 170; for (const s of CREDIT.split(' \u00b7 ')) y = wrap(g, s, L, y, R - L, 25, 36) + 18; });
    if (all.length % 2 === 0) add(() => {});
    build.contents = contents; sections = parts; pages = all;
  }
  // the pages are put together a little at a time once you're in the car (step), or all at once if you open the book first.
  // ms: how long it may take now
  let making = null;
  function putTogether(ms) {
    if (!making) making = build();
    const t = performance.now(); let done = false; while (!done && performance.now() - t < ms) done = making.next().done;
    if (done) making = null;
  }
  function show(cv, i) {
    const g = cv.getContext('2d'), H = []; g.setTransform(cv.width / PW, 0, 0, cv.height / PH, 0, 0);
    if (i < 0 || i >= pages.length) { g.fillStyle = '#3b1f14'; g.fillRect(0, 0, PW, PH); return H; }
    paper(g, i % 2 === 0, i); pages[i](g, H);
    return H;
  }
  const moment = () => { d0 = A.tonight(); hz = A.horizon(d0); };
  // the spread is pages 2n-1 and 2n: the title page is on the right by itself, like any book
  function draw() { hits = [show(el.l, spread * 2 - 1).map((h) => ({ ...h, s: 0 })), show(el.r, spread * 2).map((h) => ({ ...h, s: 1 }))].flat(); }
  const last = () => pages.length >> 1;
  function go(n) {
    n = clamp(n, 0, last());
    if (n === spread || !pages) return;
    const f = n > spread, was = spread;
    if (turning) finish();
    spread = n; A.fx().play('paper'); const [a, b] = el.faces;
    if (f) { show(a, was * 2); show(b, n * 2 - 1); show(el.r, n * 2); } else { show(a, n * 2); show(b, was * 2 - 1); show(el.l, n * 2 - 1); }
    el.leaf.style.display = 'block'; turning = { t: 0, f }; swing(); at = null; hits = [];
  }
  function swing() { const e = soft(turning.t); el.leaf.style.transform = `rotateY(${-180 * (turning.f ? e : 1 - e)}deg)`; }
  function finish() { turning = null; el.leaf.style.display = 'none'; draw(); touch(); }

  // ---------- opening and using it ----------
  function make() {
    root = document.createElement('div'); root.id = 'skyBook';
    root.innerHTML = '<div class="bk"><div class="leaf"></div></div><div id="skyFoot"></div><div id="skyHand"></div>';
    document.body.appendChild(root);
    el = { bk: root.querySelector('.bk'), leaf: root.querySelector('.leaf'), foot: root.querySelector('#skyFoot'),
      hand: root.querySelector('#skyHand'), l: page(), r: page(), faces: [page(), page()] };
    el.l.className = 'l'; el.r.className = 'r'; el.bk.prepend(el.l, el.r); el.leaf.append(...el.faces);
    addEventListener('mousedown', (e) => { if (on && !e.button && document.pointerLockElement) click(); }); addEventListener('resize', () => on && size());
    addEventListener('wheel', (e) => {
      if (!on || !pages) return; wheel += e.deltaY * (e.deltaMode === 1 ? 33 : 1); if (Math.abs(wheel) > 60) { go(spread + Math.sign(wheel)); wheel = 0; }
    }, { passive: true });
  }
  function size() {
    const h = Math.min(innerHeight - 104, (innerWidth - 60) / 2 * PH / PW); el.bk.style.height = h + 'px'; el.bk.style.width = h * PW / PH * 2 + 'px';
  }
  function open() {
    if (on) return;
    if (!root) make();
    on = true; hideT = 0; wheel = 0; root.style.display = 'block'; void root.offsetWidth; root.classList.add('on'); size();
    cur = { x: innerWidth / 2, y: innerHeight * 0.55 }; A.fx().play('paper'); foot();
    sky.load().then(() => {
      if (!on) return;
      if (!sky.ready) { close(); return A.say('The pages are stuck together.', 'Try it again in a moment.'); }
      if (!pages) putTogether(Infinity);
      moment(); draw(); foot();
    });
  }
  function close() { if (!on) return; on = false; if (turning) finish(); root.classList.remove('on'); hideT = 0.35; A.fx().play('paper'); inRoom(true); }
  function foot() {
    el.foot.innerHTML = (slip.length ? `on your slip: <i>${slip.map((s) => s.name).join(' &nbsp;\u00b7&nbsp; ')}</i>`
      : 'your slip is empty') + '<br><b>click</b> a place to copy it down, or rub it out &nbsp; <b>wheel</b> or <b>A</b> <b>D</b> turn the page &nbsp; <b>Tab</b> what\u2019s in here &nbsp; <b>E</b> step back';
  }
  function touch() {
    if (!el.bk) return;
    const b = el.bk.getBoundingClientRect(), x = (cur.x - b.left) / b.width * 2, y = (cur.y - b.top) / b.height * PH, s = x >= 1 ? 1 : 0, X = (x - s) * PW;
    at = hits.find((h) => h.s === s && X >= h.x && X <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
    el.hand.style.left = cur.x + 'px'; el.hand.style.top = cur.y + 'px'; el.hand.classList.toggle('at', !!at);
  }
  function click() {
    if (turning) finish();
    if (!at) return;
    if (at.page !== undefined) return go((at.page + 1) >> 1);
    const o = at.o, i = slip.findIndex((s) => same(s, o));
    if (i >= 0) slip.splice(i, 1); else { slip.push({ name: o.name, ra: +o.ra.toFixed(5), dec: +o.dec.toFixed(5) }); if (slip.length > 8) slip.shift(); }
    A.fx().play('pen'); save(); draw(); touch(); foot();
  }
  function key(e) {
    e.preventDefault(); const c = e.code;
    if (['KeyE', 'KeyQ', 'Backspace', 'Escape'].includes(c)) { if (!e.repeat) close(); return true; }
    if (!pages) return true;
    if (e.repeat && turning) return true;
    if (['KeyD', 'ArrowRight', 'KeyS', 'ArrowDown', 'PageDown'].includes(c)) go(spread + 1);
    else if (['KeyA', 'ArrowLeft', 'KeyW', 'ArrowUp', 'PageUp'].includes(c)) go(spread - 1);
    else if ((c === 'Tab' || c === 'Home') && !e.repeat) go((build.contents + 1) >> 1);
    else if ((c === 'Enter' || c === 'Space') && !e.repeat) click();
    return true;
  }
  function mouse(e) { cur.x = clamp(cur.x + e.movementX, 0, innerWidth); cur.y = clamp(cur.y + e.movementY, 0, innerHeight); touch(); return true; }
  function step(dt) {
    if (hideT > 0 && (hideT -= dt) <= 0 && !on) root.style.display = 'none';
    if (turning) { turning.t += dt / 0.42; if (turning.t >= 1) finish(); else swing(); }
    // the book in the room: put together, then its two pages painted, one a frame
    if (making) putTogether(4);
    else if (lay < 2 && pages && !on) {
      if (!lay) moment();
      const m = A.leaves[lay]; show(m.userData.cv, spread * 2 - 1 + lay); m.material.map.needsUpdate = true; lay++;
    }
  }

  // ---------- the book lying open in the room ----------
  // lay: which of its two pages is to be painted next (2: they're both done); again: you've been at it, and left it open somewhere else
  let laid = false, lay = 2;
  function inRoom(again) {
    if (laid && !again || !A.leaves) return;
    if (!sky.ready) { sky.load(false); return; }
    laid = true; lay = 0;
    if (!pages) putTogether(0);
  }

  // ---------- the slip, by the telescope ----------
  let card = null;
  function slipBy(show_, V) {     // V: where it points; what you've found is crossed off
    if (!card) { if (!show_ || !slip.length) return; card = document.createElement('div'); card.className = 'skySlip'; document.body.appendChild(card); }
    if (show_ && V) for (const s of slip) if (!s.got && Math.abs((V[0] - s.ra + 540) % 360 - 180) * Math.cos(s.dec * D) < 0.05 && Math.abs(V[1] - s.dec) < 0.05) {
      s.got = 1;
      save();
    }
    const h = slip.map((s) => `<div class="${s.got ? 'got' : ''}">${s.name}${s.got ? ' \u2713' : ''}<em>${hms(s.ra)} &nbsp; ${dms(s.dec)}</em></div>`).join('');
    if (h !== slipBy.h) { card.innerHTML = h; slipBy.h = h; }
    card.classList.toggle('on', !!(show_ && slip.length));
  }
  const tick = (ra, dec) => { for (const s of slip) if (Math.abs(s.ra - ra) < 0.01 && Math.abs(s.dec - dec) < 0.01) s.got = 1; save(); };
  return { open, close, key, mouse, step, inRoom, slipBy, tick, get on() { return on; }, get slip() { return slip; },
    get pages() { return pages; }, get sections() { return sections; }, go, get spread() { return spread; },
    get hits() { return hits; }, point(h) {
    const b = el.bk.getBoundingClientRect(); cur.x = b.left + (h.s + (h.x + h.w / 2) / PW) * b.width / 2;
    cur.y = b.top + (h.y + h.h / 2) / PH * b.height; touch();
  }, click };
}
