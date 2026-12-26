// Carriage: the old computer's manual, a booklet on the desk in car 19. Pick it up and it's in your hands, two pages
// at a time; press F1 at the computer and it's propped up on the left, one page at a time, while you type.
// The words are ../computer/manual.txt:  = chapter   == heading   | a line of program   > what the screen says
//   : word | what it does   and anything else is a paragraph.
import { clamp, soft } from './util.js';
const PW = 840, PH = 1160, L = 78, R = PW - 78, TOP = 118, BOT = PH - 92, INK = '#26241f', SOFT = '#6d675b', PAPER = '#efe9da',
  GREEN = '#1d5b3a', BODY = '"Helvetica Neue", Helvetica, Arial, sans-serif', CODE = '"Courier New", Courier, monospace';

export function parse(text) {
  const B = [];
  for (const s of text.replace(/\r/g, '').split('\n')) {
    const last = B[B.length - 1];
    if (s.startsWith('== ')) B.push({ k: 'sub', s: s.slice(3) });
    else if (s.startsWith('= ')) B.push({ k: 'chapter', s: s.slice(2) });
    else if (s[0] === '|') { const q = s.slice(2); last && last.k === 'code' ? last.L.push(q) : B.push({ k: 'code', L: [q] }); }
    else if (s[0] === '>') { last && last.k === 'out' ? last.L.push(s.slice(2)) : B.push({ k: 'out', L: [s.slice(2)] }); }
    else if (s.startsWith(': ')) { const i = s.lastIndexOf(' | '); B.push({ k: 'row', a: s.slice(2, i), s: s.slice(i + 3) }); }
    else if (s.trim()) B.push({ k: 'p', s });
  }
  return B;
}

export function makeManual(A) {
  let pages = null, chapters = [], at = 0, on = false, propped = false, k = 0, root = null, el = {}, hits = [],
    cur = { x: 0, y: 0 }, hot = null, turn = 0, loading = null;
  const mc = document.createElement('canvas').getContext('2d');
  function lay(text) {
    pages = []; chapters = []; let P = null, y = 0;
    const page = () => { P = []; pages.push(P); y = TOP; }, room = (h) => { if (y + h > BOT) page(); },
      wrap = (s, w, font) => {
        mc.font = font; const out = []; let l = '';
        for (const q of s.split(' ')) { if (l && mc.measureText(l + ' ' + q).width > w) { out.push(l); l = q; } else l = l ? l + ' ' + q : q; }
        out.push(l);
        return out;
      };
    pages.push([{ t: 'cover' }]); pages.push([{ t: 'contents' }]); const B = parse(text), body = `23px ${BODY}`, code = `bold 21px ${CODE}`;
    // a paragraph's lines, with the `commands` in it set the way they look on the screen
    const mixed = (s, w) => {
      const out = [[]]; let x = 0;
      const wide = (q, f) => { mc.font = f; return mc.measureText(q).width; }, gap = wide(' ', body), C = `bold 21px ${CODE}`;
      for (const word of s.match(/`[^`]*`\S*|\S+/g)) {
        const bits = word.split('`').map((q, i) => ({ s: q, f: i % 2 ? C : body, c: i % 2 ? GREEN : INK })).filter((q) => q.s),
          n = bits.reduce((a, q) => a + (q.w = wide(q.s, q.f)), 0);
        if (x && x + n > w) { out.push([]); x = 0; }
        for (const q of bits) { out[out.length - 1].push({ ...q, x }); x += q.w; }
        x += gap;
      }
      return out;
    };
    B.forEach((b, i) => {
      if (b.k === 'chapter') {
        page(); chapters.push({ s: b.s, page: pages.length - 1 });
        P.push({ t: 'text', s: b.s, x: L, y: y + 44, f: `bold 46px ${BODY}`, c: GREEN });
        P.push({ t: 'bar', x: L, y: y + 66, w: R - L, h: 4, c: GREEN }); y += 108;
      }
      else if (b.k === 'sub') { room(150); y += 14; P.push({ t: 'text', s: b.s, x: L, y: y + 26, f: `bold 27px ${BODY}`, c: GREEN }); y += 48; }
      else if (b.k === 'p') {
        const w = mixed(b.s, R - L), next = B[i + 1];
        if (w.length * 33 < 200) room(w.length * 33 + (next && next.k === 'code' ? 70 : 0));
        for (const l of w) { room(33); for (const o of l) P.push({ t: 'text', s: o.s, x: L + o.x, y: y + 24, f: o.f, c: o.c }); y += 33; }
        y += 13;
      }
      else if (b.k === 'code' || b.k === 'out') {
        const dark = b.k === 'out', lh = 27; let q = b.L; const whole = q.length * lh + 26;
        if (whole < BOT - TOP - 120) room(whole);
        while (q.length) {
          const n = Math.max(1, Math.min(q.length, Math.floor((BOT - y - 26) / lh)));
          if (n < q.length && n < 5) { page(); continue; }
          const some = q.slice(0, n); q = q.slice(n); const h = n * lh + 22;
          P.push({ t: 'bar', x: L, y, w: R - L, h, c: dark ? '#0b1a10' : '#dcd5c1' });
          if (!dark) P.push({ t: 'bar', x: L, y, w: 5, h, c: GREEN });
          some.forEach((s, j) => P.push({ t: 'text', s, x: L + 20, y: y + 28 + j * lh, f: code, c: dark ? '#6df08d' : INK }));
          y += h + (q.length ? 0 : B[i + 1] && B[i + 1].k === 'out' ? 0 : 20);
          if (q.length) page();
        }
      } else {
        const w = wrap(b.s, R - L - 300, `21px ${BODY}`), f = `bold 20px ${CODE}`; mc.font = f;
        const long = mc.measureText(b.a).width > 285, h = Math.max(long ? 1 : 0, 0) * 27 + w.length * 28 + 10;
        room(h); P.push({ t: 'text', s: b.a, x: L, y: y + 22, f, c: INK });
        if (long) y += 27;
        w.forEach((s, j) => P.push({ t: 'text', s, x: L + 300, y: y + 22 + j * 28, f: `21px ${BODY}`, c: SOFT }));
        y += w.length * 28 + 10; P.push({ t: 'bar', x: L, y: y - 4, w: R - L, h: 1, c: '#d3cbb7' });
        if (!(B[i + 1] && B[i + 1].k === 'row')) y += 16;
      }
    });
    if (pages.length % 2) pages.push([]);
  }
  function draw(cv, n) {
    const g = cv.getContext('2d'); g.fillStyle = PAPER; g.fillRect(0, 0, PW, PH); const P = pages && pages[n]; const out = [];
    if (!P) return out;
    g.textBaseline = 'alphabetic';
    for (const o of P) {
      if (o.t === 'text') { g.font = o.f; g.fillStyle = o.c; g.fillText(o.s, o.x, o.y); }
      else if (o.t === 'bar') { g.fillStyle = o.c; g.fillRect(o.x, o.y, o.w, o.h); }
      else if (o.t === 'cover') cover(g);
      else if (o.t === 'contents') {
        g.font = `bold 46px ${BODY}`; g.fillStyle = GREEN; g.fillText('What\u2019s in here', L, TOP + 44);
        g.fillRect(L, TOP + 66, R - L, 4);
        chapters.forEach((c, i) => {
          const y = TOP + 140 + i * 54; g.font = `26px ${BODY}`; g.fillStyle = INK; g.fillText(c.s, L, y);
          g.textAlign = 'right'; g.fillText(String(c.page), R, y); g.textAlign = 'left'; g.fillStyle = '#d3cbb7';
          g.fillRect(L, y + 15, R - L, 1); out.push({ x: L, y: y - 32, w: R - L, h: 46, go: c.page });
        });
      }
    }
    if (n > 1 && P.length) {
      const c = chapters.filter((q) => q.page <= n).pop(); g.font = `20px ${BODY}`; g.fillStyle = SOFT; const odd = n % 2;
      g.textAlign = odd ? 'right' : 'left'; g.fillText(String(n), odd ? R : L, PH - 42);
      if (c && c.page !== n) g.fillText(c.s, odd ? R : L, 72);
      g.textAlign = 'left';
    }
    const e = g.createLinearGradient(n % 2 ? 0 : PW, 0, n % 2 ? 60 : PW - 60, 0); e.addColorStop(0, 'rgba(60,45,20,.22)');
    e.addColorStop(1, 'rgba(60,45,20,0)'); g.fillStyle = e; g.fillRect(0, 0, PW, PH);
    return out;
  }
  function cover(g) {
    g.fillStyle = GREEN; g.fillRect(0, 0, PW, PH); g.fillStyle = PAPER; g.font = `bold 128px ${BODY}`;
    g.fillText('SHUNT', L - 6, 330); g.fillRect(L, 372, R - L, 6); g.font = `34px ${BODY}`;
    g.fillText('How to talk to the computer', L, 436);
    for (let i = 0; i < 4; i++) g.fillRect(L + i * 172, 760, 150, 84);
    for (let i = 0; i < 3; i++) g.fillRect(L + 150 + i * 172, 812, 22, 8);
    for (let i = 0; i < 4; i++) for (const x of [36, 114]) { g.beginPath(); g.arc(L + i * 172 + x, 852, 20, 0, 7); g.fill(); }
    g.fillRect(0, 880, PW, 5);
  }
  function load() {
    if (!loading) loading = fetch('computer/manual.txt').then((r) => {
      if (!r.ok) throw new Error('no manual'); return r.text();
    }).then(lay).catch((e) => { loading = null; throw e; });
    return loading;
  }

  function make() {
    const css = document.createElement('style');
    css.textContent = `.shManual{position:fixed;inset:0;z-index:21;display:none;pointer-events:none}.shManual .bk{position:absolute;display:flex;opacity:0;transform:translateY(5vh);transition:opacity .28s,transform .28s;filter:drop-shadow(0 18px 40px rgba(0,0,0,.6))}.shManual.on .bk{opacity:1;transform:none}.shManual canvas{display:block;height:100%;width:auto}.shManual .foot{position:absolute;left:0;right:0;bottom:12px;text-align:center;font:14px/1.6 Georgia,serif;color:#d9cfb8;text-shadow:0 1px 3px #000}.shManual .foot b{color:#ffd98e;font-weight:600}.shManual .hand{position:absolute;width:14px;height:14px;margin:-7px;border-radius:50%;border:2px solid rgba(30,60,40,.8);background:rgba(255,255,255,.35)}.shManual .hand.at{background:rgba(40,130,80,.6)}.shManual .dim{position:absolute;inset:0;background:rgba(8,6,3,.55);opacity:0;transition:opacity .28s}.shManual.on.held .dim{opacity:1}.shManual:not(.held) .hand,.shManual:not(.held) .foot{display:none}`;
    document.head.appendChild(css);
    root = document.createElement('div'); root.className = 'shManual';
    root.innerHTML = '<div class="dim"></div><div class="bk"></div><div class="foot"><b>wheel</b> or <b>A</b> <b>D</b> turn the page &nbsp; <b>Tab</b> what\u2019s in here &nbsp; <b>E</b> put it down</div><div class="hand"></div>';
    document.body.appendChild(root); el.bk = root.querySelector('.bk'); el.hand = root.querySelector('.hand');
    el.c = [0, 1].map(() => { const v = document.createElement('canvas'); v.width = PW; v.height = PH; el.bk.appendChild(v); return v; });
    addEventListener('resize', () => { if (on) size(); });
    addEventListener('mousedown', (e) => { if (on && !propped && !e.button && document.pointerLockElement && hot) { A.fx().play('paper'); show(hot.go); } });
    addEventListener('wheel', (e) => { if (on && !propped && document.pointerLockElement) wheel(e.deltaY); }, { passive: true });
  }
  const high = () => Math.min(innerHeight * 0.9, innerWidth * (propped ? 0.46 : 0.94) / (propped ? 1 : 2) * PH / PW);
  function size() {
    const h = high(), w = h * PW / PH * (propped ? 1 : 2); el.bk.style.height = h + 'px';
    el.bk.style.top = Math.max(8, (innerHeight - h) / 2 - (propped ? 26 : 12)) + 'px';
    el.bk.style.left = propped ? innerWidth * 0.012 + 'px' : (innerWidth - w) / 2 + 'px';
  }
  function show(n) {
    at = clamp(n, 0, pages.length - 1);
    if (propped) { el.c[0].style.display = 'none'; el.c[1].style.display = 'block'; hits = []; draw(el.c[1], at); return; }
    const l = at ? (at % 2 ? at - 1 : at) : 0; at = l; el.c[0].style.display = 'block'; el.c[0].style.visibility = 'visible';
    hits = [draw(el.c[0], l).map((h) => ({ ...h, s: 0 })), draw(el.c[1], l + 1).map((h) => ({ ...h, s: 1 }))].flat();
    touch();
  }
  const go = (d) => {
    if (!pages) return; const n = clamp(at + d * (propped ? 1 : 2), 0, pages.length - 1); if (n === at) return; A.fx().play('paper'); show(n);
  };
  function open(beside) {
    if (on) return;
    if (!root) make();
    on = true; propped = !!beside; root.classList.toggle('held', !propped); root.style.display = 'block';
    void root.offsetWidth; root.classList.add('on'); size(); A.fx().play('paper');
    cur = { x: innerWidth / 2, y: innerHeight / 2 };
    load().then(() => { if (on) show(at || (propped ? 2 : 0)); }, () => { close(); A.say('The manual won\u2019t open.', 'Try it again in a moment.'); });
    A.help && A.help();
  }
  let hide = 0; function close() { if (!on) return; on = false; root.classList.remove('on'); hide = 0.35; A.fx().play('paper'); A.help(); }
  function touch() {
    if (!el.bk || propped) return;
    const b = el.bk.getBoundingClientRect(), X = (cur.x - b.left) / b.width * 2, s = X >= 1 ? 1 : 0, x = (X - s) * PW, y = (cur.y - b.top) / b.height * PH;
    hot = hits.find((h) => h.s === s && x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h) || null;
    el.hand.style.left = cur.x + 'px'; el.hand.style.top = cur.y + 'px'; el.hand.classList.toggle('at', !!hot);
  }
  function key(e) {
    e.preventDefault(); const c = e.code;
    if (['KeyE', 'KeyQ', 'Backspace', 'F1', 'Escape'].includes(c)) { if (!e.repeat) close(); }
    else if (['KeyD', 'KeyS', 'ArrowRight', 'ArrowDown', 'PageDown', 'Space'].includes(c)) go(1);
    else if (['KeyA', 'KeyW', 'ArrowLeft', 'ArrowUp', 'PageUp'].includes(c)) go(-1);
    else if ((c === 'Tab' || c === 'Home') && pages) { A.fx().play('paper'); show(1); }
    return true;
  }
  function mouse(e) { cur.x = clamp(cur.x + e.movementX, 0, innerWidth); cur.y = clamp(cur.y + e.movementY, 0, innerHeight); touch(); return true; }
  function wheel(d) { turn += d; if (Math.abs(turn) > 60) { go(Math.sign(turn)); turn = 0; } }
  function step(dt) { k = clamp(k + (on && propped ? dt : -dt) / 0.35, 0, 1); if (hide > 0 && (hide -= dt) <= 0 && !on) root.style.display = 'none'; }
  const share = () => clamp((high() * PW / PH + innerWidth * 0.02) / innerWidth, 0, 0.5);
  return { open, close, key, mouse, wheel, step, go, share, load, show, cover: (g) => cover(g), get on() { return on; },
    get k() { return soft(k); }, get pages() { return pages; }, get chapters() { return chapters; },
    get at() { return at; }, draw };
}
export { PW as MANUAL_W, PH as MANUAL_H };
