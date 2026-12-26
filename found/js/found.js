/* Found — every page has a poem in it.
 *
 * A page is a list of words laid out as real text. You keep some; the marker takes the
 * rest. Words are measured after layout, so the pencil rings and marker strokes sit on
 * the words wherever the browser put them. Strokes are seeded by word index, so the same
 * poem always inks the same way.
 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEY = 'found_v1';

  /* ---------- save ---------- */
  let save = { seen: false, work: {}, inked: {}, mine: {}, book: [], mute: false };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  /* ---------- little helpers ---------- */
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function grainURL() {
    const c = document.createElement('canvas'); c.width = c.height = 160;
    const g = c.getContext('2d'), d = g.createImageData(160, 160), r = rng(9);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 128 + (r() - 0.5) * 60;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 14 + r() * 12;
    }
    g.putImageData(d, 0, 0);
    // a few longer fibres
    g.strokeStyle = 'rgba(90,70,50,0.06)'; g.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const x = r() * 160, y = r() * 160, a = r() * 6.3, l = 4 + r() * 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return c.toDataURL();
  }
  document.documentElement.style.setProperty('--grain', 'url(' + grainURL() + ')');
  let toastT = 0;
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 1800); }

  /* ---------- sound: a pencil, a marker, a page ---------- */
  let ac = null, noise = null;
  function audio() {
    if (save.mute) return null;
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0); let b = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.82 * b + 0.18 * w; d[i] = w * 0.6 + b * 0.4; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function hiss(t, dur, type, f0, f1, q, gain, wobble) {
    const s = ac.createBufferSource(); s.buffer = noise;
    const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.03, dur * 0.25));
    if (wobble) for (let k = 1; k < 6; k++) g.gain.setValueAtTime(gain * (0.75 + Math.random() * 0.4), t + dur * k / 6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(ac.destination);
    s.start(t, Math.random() * 1.5, dur + 0.05);
  }
  const Sound = {
    pencil(on) { const a = audio(); if (!a) return; hiss(a.currentTime, 0.045, 'highpass', on ? 3800 : 2600, on ? 3000 : 2200, 0.8, 0.05); },
    marker(dur) { const a = audio(); if (!a) return; hiss(a.currentTime, Math.max(0.08, dur), 'bandpass', 1500 + Math.random() * 300, 1100, 1.1, 0.09, true); },
    page() { const a = audio(); if (!a) return; hiss(a.currentTime, 0.32, 'lowpass', 2400, 500, 0.5, 0.07); },
    cap() { const a = audio(); if (!a) return; hiss(a.currentTime, 0.03, 'bandpass', 900, 900, 3, 0.12); },
  };
  function paintSound() { document.querySelectorAll('.soundBtn').forEach((b) => { b.textContent = save.mute ? 'sound off' : 'sound on'; }); }
  document.querySelectorAll('.soundBtn').forEach((b) => b.addEventListener('click', () => { save.mute = !save.mute; store(); paintSound(); if (!save.mute) Sound.pencil(true); }));
  paintSound();

  /* ---------- pages into words ---------- */
  function parse(page) {
    const paras = [], words = [];
    let inB = false;
    for (let raw of page.text.split('\n')) {
      raw = raw.trim(); if (!raw) continue;
      let type = 'p';
      if (raw.startsWith('## ')) { type = 'sub'; raw = raw.slice(3); }
      else if (raw.startsWith('# ')) { type = 'h'; raw = raw.slice(2); }
      else if (raw.startsWith('> ')) { type = 'ind'; raw = raw.slice(2); }
      const p = { type, words: [] };
      let lead = true;
      for (let tok of raw.split(/\s+/)) {
        let mine = inB;
        if (tok.startsWith('{')) { inB = true; mine = true; tok = tok.slice(1); }
        if (tok.endsWith('}')) { tok = tok.slice(0, -1); mine = true; inB = false; }
        const cap = lead && /^[A-Z]{2,}[A-Z,:.]*$/.test(tok) && page.style === 'news';
        if (!cap) lead = false;
        const w = { text: tok, mine, para: paras.length, i: words.length, cap };
        words.push(w); p.words.push(w);
      }
      paras.push(p);
    }
    return { paras, words };
  }
  const PARSED = {};
  for (const p of PAGES) PARSED[p.id] = parse(p);
  const pageById = (id) => PAGES.find((p) => p.id === id);
  const titleOf = (p) => PARSED[p.id].paras[0].words.map((w) => w.text).join(' ');
  const mineOf = (id) => new Set(PARSED[id].words.filter((w) => w.mine).map((w) => w.i));

  // the poem, as lines: words that sat together stay together; a gap or a full stop breaks the line
  function poemLines(id, keep) {
    const W = PARSED[id].words, out = [];
    let cur = null, prev = -9;
    for (let i = 0; i < W.length; i++) {
      if (!keep.has(i)) continue;
      const w = W[i];
      if (cur && i === prev + 1 && w.para === W[prev].para && !/[.?!;:]$/.test(W[prev].text)) cur.push(w.text);
      else { cur = [w.text]; out.push(cur); }
      prev = i;
    }
    return out.map((l) => l.join(' '));
  }

  /* ---------- the desk ---------- */
  const paper = $('paper'), textEl = $('text'), cv = $('ink'), g = cv.getContext('2d'), stage = $('stage');
  stage.addEventListener('scroll', () => { stage.scrollTop = 0; });
  let page = null, words = [], keep = new Set(), mode = 'edit', shown = null, viewEntry = null;
  let rects = [], fitScale = 1, anim = 0;

  function openPage(id, opts) {
    opts = opts || {};
    page = pageById(id);
    const P = PARSED[id];
    paper.className = 's-' + page.style;
    textEl.innerHTML = '';
    words = [];
    for (const p of P.paras) {
      const el = document.createElement('p');
      if (p.type !== 'p') el.className = p.type;
      p.words.forEach((w, k) => {
        if (k) el.appendChild(document.createTextNode(' '));
        const s = document.createElement('span'); s.className = 'w' + (w.cap ? ' cap' : ''); s.textContent = w.text;
        el.appendChild(s); words.push({ el: s, w });
      });
      textEl.appendChild(el);
    }
    $('deskKind').textContent = page.kind;
    mode = opts.mode || 'edit';
    viewEntry = opts.entry || null;
    keep = new Set(opts.keep || save.work[id] || []);
    if (mode !== 'shared') sharedBy = false;
    show('desk');
    cancelAnimationFrame(anim);
    hideCard(true);
    layout();
    if (mode === 'view') { drawInk(keep, 1); showCard(); }
    else if (mode === 'shared') { clear(); setTimeout(() => { if (mode === 'shared') inkAnim(keep, () => setTimeout(showCard, 300)); }, 900); }
    else draw();
    paintStrip();
    Sound.page();
  }

  // fit the page to the screen: as big as it can be without scrolling
  function layout() {
    paper.style.transform = 'none';
    const availW = stage.clientWidth - 20, availH = stage.clientHeight - 12;
    paper.style.width = Math.min(availW, 460) + 'px';
    let lo = 9, hi = 21;
    for (let k = 0; k < 14; k++) {
      const mid = (lo + hi) / 2;
      paper.style.fontSize = mid + 'px';
      if (paper.offsetHeight <= availH) lo = mid; else hi = mid;
    }
    let f = Math.floor(lo * 100) / 100;
    paper.style.fontSize = f + 'px';
    while (paper.offsetHeight > availH && f > 8) { f -= 0.25; paper.style.fontSize = f + 'px'; }
    const pr = paper.getBoundingClientRect();
    rects = words.map(({ el }) => { const r = el.getBoundingClientRect(); return { x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height }; });
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(paper.offsetWidth * dpr); cv.height = Math.round(paper.offsetHeight * dpr);
    cv.style.width = paper.offsetWidth + 'px'; cv.style.height = paper.offsetHeight + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    fitScale = 1;
    if ($('card').classList.contains('on')) shrinkForCard();
  }

  /* pencil rings round the words you keep */
  function ring(ctx, i, alpha) {
    const r = rects[i], q = rng(i * 13 + 5);
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 + 4 + q() * 2, ry = r.h / 2 + 1 + q() * 2;
    const a0 = q() * 6.28, turns = 6.28 + 0.35 + q() * 0.3;
    ctx.beginPath();
    for (let t = 0; t <= 1.0001; t += 1 / 40) {
      const a = a0 + t * turns, wob = 1 + (q() - 0.5) * 0.05 + t * 0.06;
      const x = cx + Math.cos(a) * rx * wob, y = cy + Math.sin(a) * ry * wob;
      t ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = `rgba(80,72,66,${0.55 * alpha})`; ctx.lineWidth = 1.2; ctx.stroke();
  }

  /* marker strokes: one per run of struck words on a line */
  function runsFor(set) {
    const out = []; let cur = null;
    for (let i = 0; i < words.length; i++) {
      if (set.has(i)) { cur = null; continue; }
      const r = rects[i];
      if (cur && Math.abs(r.y - cur.y) < r.h * 0.5 && words[i].w.para === words[i - 1].w.para) { cur.x1 = r.x + r.w; cur.i1 = i; }
      else { cur = { x0: r.x, x1: r.x + r.w, y: r.y, h: r.h, i0: i, i1: i }; out.push(cur); }
    }
    // a kept word right beside a stroke on the same line: don't let the marker touch it
    const sameLine = (i, run) => i >= 0 && i < words.length && Math.abs(rects[i].y - run.y) < run.h * 0.5;
    for (const run of out) {
      const q = rng(run.i0 * 31 + 7);
      const pad = run.h * 0.14;
      run.a = run.x0 - pad - q() * 2; run.b = run.x1 + pad + q() * 2;
      if (sameLine(run.i0 - 1, run)) run.a = Math.max(run.a, rects[run.i0 - 1].x + rects[run.i0 - 1].w + 2);
      if (sameLine(run.i1 + 1, run)) run.b = Math.min(run.b, rects[run.i1 + 1].x - 2);
      const cy = run.y + run.h * 0.53, hh = run.h * 0.5, tilt = (q() - 0.5) * run.h * 0.12;
      const p = new Path2D(), L = run.b - run.a;
      const yAt = (x, side) => cy + side * hh * (0.94 + (q() - 0.5) * 0.16) + tilt * ((x - run.a) / Math.max(1, L) - 0.5);
      p.moveTo(run.a + 3, yAt(run.a, -1));
      for (let x = run.a + 3; x < run.b - 3; x += 6) p.lineTo(x, yAt(x, -1));
      p.quadraticCurveTo(run.b + 2, cy + tilt * 0.5, run.b - 3, yAt(run.b, 1));
      for (let x = run.b - 3; x > run.a + 3; x -= 6) p.lineTo(x, yAt(x, 1));
      p.quadraticCurveTo(run.a - 2, cy - tilt * 0.5, run.a + 3, yAt(run.a, -1));
      run.path = p;
      run.streak = cy - hh * (0.2 + q() * 0.3);
    }
    return out;
  }
  function stroke(ctx, run, upto) {
    ctx.save();
    if (upto < run.b) { ctx.beginPath(); ctx.rect(run.a - 6, run.y - run.h, upto - run.a + 6, run.h * 3); ctx.clip(); }
    ctx.fillStyle = '#1b1613'; ctx.fill(run.path);
    ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = Math.max(1, run.h * 0.12);
    ctx.beginPath(); ctx.moveTo(run.a + 6, run.streak); ctx.lineTo(run.b - 6, run.streak + 0.8); ctx.stroke();
    ctx.restore();
  }
  function clear() { g.clearRect(0, 0, cv.width, cv.height); }
  function draw() { clear(); if (mode === 'edit') for (const i of keep) ring(g, i, 1); else if (shown) drawInk(shown, 1); }
  function drawInk(set, prog) {
    clear(); shown = set;
    const runs = runsFor(set);
    if (prog >= 1) { for (const r of runs) stroke(g, r, r.b); return runs; }
    return runs;
  }
  // the marker goes along every line, top to bottom, and takes what you didn't keep
  function inkAnim(set, done, rings) {
    cancelAnimationFrame(anim);
    shown = set;
    const runs = runsFor(set);
    const total = runs.reduce((s, r) => s + (r.b - r.a), 0) || 1;
    const T = Math.max(1100, Math.min(3000, total / 1.4));
    const t0 = performance.now(); let started = -1, lastSound = 0;
    const ringsFrom = rings || [];
    const frame = (now) => {
      const e = Math.min(1, (now - t0) / T), len = total * e;
      clear();
      for (const i of ringsFrom) ring(g, i, 1 - e);
      let acc = 0;
      for (let k = 0; k < runs.length; k++) {
        const r = runs[k], L = r.b - r.a;
        if (acc >= len) break;
        stroke(g, r, Math.min(r.b, r.a + (len - acc)));
        if (k > started) { started = k; if (L > 30 && now - lastSound > 85) { lastSound = now; Sound.marker((L / total) * T / 1000); } }
        acc += L;
      }
      if (e < 1) anim = requestAnimationFrame(frame);
      else { drawInk(set, 1); if (done) done(); }
    };
    Sound.cap();
    anim = requestAnimationFrame(frame);
  }

  /* ---------- touching the page ---------- */
  let dragging = false, dragKeep = true, last = -1;
  function local(e) { const r = paper.getBoundingClientRect(); return { x: (e.clientX - r.left) / fitScale, y: (e.clientY - r.top) / fitScale }; }
  function hit(p) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      const dx = Math.max(r.x - p.x, 0, p.x - (r.x + r.w)), dy = Math.max(r.y - p.y, 0, p.y - (r.y + r.h));
      const d = dx * dx + dy * dy * 2.5;
      if (d < bd) { bd = d; best = i; }
    }
    return bd <= 14 * 14 ? best : -1;
  }
  function apply(i) {
    if (keep.has(i) === dragKeep) return;
    if (dragKeep) keep.add(i); else keep.delete(i);
    Sound.pencil(dragKeep);
    changed();
  }
  function changed() { save.work[page.id] = [...keep].sort((a, b) => a - b); store(); draw(); paintStrip(); }
  paper.addEventListener('pointerdown', (e) => {
    if (mode !== 'edit') return;
    audio();
    const i = hit(local(e)); if (i < 0) return;
    e.preventDefault();
    dragKeep = !keep.has(i); dragging = true; last = i;
    try { paper.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    apply(i);
  });
  paper.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const i = hit(local(e)); if (i < 0 || i === last) return;
    // a quick swipe can skip a word: fill the gap if it's on the same line
    const a = Math.min(i, last), b = Math.max(i, last);
    if (b - a <= 12 && Math.abs(rects[a].y - rects[b].y) < rects[a].h * 0.5) for (let k = a; k <= b; k++) apply(k);
    else apply(i);
    last = i;
  });
  const end = () => { dragging = false; };
  paper.addEventListener('pointerup', end); paper.addEventListener('pointercancel', end);

  function paintStrip() {
    const s = $('strip'), ink = $('inkBtn');
    if (mode !== 'edit') { s.innerHTML = ''; ink.disabled = true; ink.style.visibility = 'hidden'; return; }
    ink.style.visibility = 'visible';
    ink.disabled = keep.size < 1;
    const lines = poemLines(page.id, keep);
    if (!lines.length) s.innerHTML = '<span class="hint">tap the words you want to keep</span>';
    else {
      // the first time a poem gets a second line, say why
      if (lines.length > 1 && !save.toldBreaks) { save.toldBreaks = true; store(); toast('a new line starts where you skip words, or after a full stop', 4200); }
      // two lines at most: if it's long, show the newest end of it
      let t = lines.join(' / ');
      const max = Math.floor(s.clientWidth / 7.4) * 2;
      if (t.length > max) t = '… ' + t.slice(t.length - max + 2).replace(/^\S*\s/, '');
      s.textContent = t;
    }
  }

  /* ---------- the card under the page ---------- */
  function shrinkForCard() {
    const card = $('card'), room = $('desk').clientHeight - card.offsetHeight - stage.offsetTop - 14;
    fitScale = Math.max(0.3, Math.min(1, room / paper.offsetHeight));
    paper.style.transform = fitScale < 1 ? `scale(${fitScale})` : 'none';
  }
  function showCard() {
    const id = page.id, card = $('card');
    let who, lines, btns = [];
    if (mode === 'shared') {
      who = sharedBy ? 'a poem Claude found on this page' : 'someone found this on this page'; lines = poemLines(id, keep);
      btns.push(['try this page yourself', tryIt, true]);
      btns.push(['all pages', openShelf]);
    } else if (mode === 'mine') {
      who = 'what I found'; lines = poemLines(id, mineOf(id));
      btns.push(['back to yours', backToYours, true]);
      btns.push(['share', () => shareMenu(mineOf(id), lines, true, 'found by Claude')]);
    } else if (mode === 'view') {
      who = 'from your book · ' + page.kind; lines = poemLines(id, keep);
      btns.push(['share', () => shareMenu(keep, lines, false, 'found by me'), true]);
      btns.push(['what I found', showMine]);
      btns.push(['remove', removeEntry]);
    } else {
      who = 'yours'; lines = poemLines(id, keep);
      const kept = save.book.some((b) => b.id === id && b.keep.join() === [...keep].sort((a, c) => a - c).join());
      btns.push([kept ? 'kept' : 'keep it', keepIt, true]);
      btns.push(['share', () => shareMenu(keep, lines, false, 'found by me')]);
      btns.push(['what I found', showMine]);
      btns.push(['keep working', keepWorking]);
    }
    $('cardWho').textContent = who;
    $('cardLines').innerHTML = '';
    for (const l of lines) { const d = document.createElement('div'); d.textContent = l; $('cardLines').appendChild(d); }
    const B = $('cardBtns'); B.innerHTML = '';
    for (const [label, fn, main] of btns) {
      const b = document.createElement('button'); b.className = 'pill' + (main ? ' main' : ''); b.textContent = label;
      b.addEventListener('click', fn); B.appendChild(b);
      if (label === 'kept') b.disabled = true;
    }
    card.classList.add('on');
    requestAnimationFrame(shrinkForCard);
  }
  function hideCard(instant) {
    const card = $('card');
    if (instant) { card.style.transition = 'none'; requestAnimationFrame(() => { card.style.transition = ''; }); }
    card.classList.remove('on');
    fitScale = 1; paper.style.transform = 'none';
  }

  $('inkBtn').addEventListener('click', () => {
    if (mode !== 'edit' || !keep.size) return;
    const rings = [...keep];
    mode = 'inked'; paintStrip();
    save.inked[page.id] = true; store();
    inkAnim(keep, () => setTimeout(showCard, 250), rings);
  });
  function keepIt() {
    const k = [...keep].sort((a, b) => a - b);
    if (!save.book.some((b) => b.id === page.id && b.keep.join() === k.join())) {
      save.book.unshift({ id: page.id, keep: k, at: Date.now() }); store();
    }
    toast('kept in your book');
    showCard();
  }
  function keepWorking() {
    cancelAnimationFrame(anim);
    hideCard(); mode = 'edit'; shown = null; draw(); paintStrip();
  }
  let mineFrom = null;
  function showMine() {
    mineFrom = { mode, keep: new Set(keep) };
    hideCard();
    mode = 'mine'; save.mine[page.id] = true; store();
    setTimeout(() => { clear(); inkAnim(mineOf(page.id), () => setTimeout(showCard, 250)); }, 420);
  }
  function backToYours() {
    const was = mineFrom || { mode: 'inked', keep };
    hideCard();
    mode = was.mode === 'view' ? 'view' : 'inked';
    setTimeout(() => { inkAnim(was.keep, () => setTimeout(showCard, 200)); }, 420);
  }
  let removeArmed = 0;
  function removeEntry(e) {
    if (Date.now() - removeArmed > 2500) { removeArmed = Date.now(); e.target.textContent = 'tap again to remove'; return; }
    save.book = save.book.filter((b) => b !== viewEntry); store();
    toast('removed'); openBook();
  }

  /* ---------- sharing a link: the page, and which words were kept ----------
   * The poem lives entirely in the link (page id + a bitset of word numbers), so no server
   * is needed. That's why a live page's words must never change: links point at word numbers. */
  function encode(set, n) {
    const bytes = new Uint8Array(Math.ceil(n / 8));
    for (const i of set) if (i < n) bytes[i >> 3] |= 1 << (i & 7);
    let end = bytes.length; while (end > 0 && !bytes[end - 1]) end--;
    let bin = ''; for (let i = 0; i < end; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(str, n) {
    const out = new Set();
    try {
      const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
      for (let b = 0; b < bin.length; b++) for (let k = 0; k < 8; k++) if (bin.charCodeAt(b) & (1 << k)) { const i = b * 8 + k; if (i < n) out.add(i); }
    } catch (e) { /* a broken link: no poem */ }
    return out;
  }
  function linkFor(set, byClaude) {
    return location.origin + location.pathname + '#' + page.id + '.' + encode(set, PARSED[page.id].words.length) + (byClaude ? '.c' : '');
  }
  async function shareLink(set, lines, byClaude) {
    const url = linkFor(set, byClaude);
    // phones get their own share sheet; on a computer, just copy the link
    if (isPhone() && navigator.share) {
      try { await navigator.share({ title: 'Found', text: lines.join('\n') + '\n', url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); toast('link copied'); }
    catch (e) { window.prompt('Copy this link:', url); }
  }
  let sharedBy = false;
  function openShared() {
    const m = /^#([a-z]+)\.([A-Za-z0-9_-]*)(\.c)?$/.exec(location.hash || '');
    if (!m || !PARSED[m[1]]) return false;
    const set = decode(m[2], PARSED[m[1]].words.length);
    if (!set.size) return false;
    sharedBy = !!m[3];
    openPage(m[1], { mode: 'shared', keep: [...set] });
    return true;
  }
  function clearHash() { if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
  function tryIt() { const id = page.id; clearHash(); openPage(id); if (!save.seen) $('intro').classList.add('on'); }

  /* ---------- sharing: the inked page and the poem, as a picture ---------- */
  function render(set, lines, who) { return new Promise((resolve) => {
    const W0 = paper.offsetWidth, H0 = paper.offsetHeight, S = 1080 / W0;
    const tmp = document.createElement('canvas').getContext('2d');
    tmp.font = 'italic 40px Georgia, serif';
    const wrapped = [];
    for (const l of lines) {
      let cur = '';
      for (const word of l.split(' ')) {
        const t = cur ? cur + ' ' + word : word;
        if (tmp.measureText(t).width > 920 && cur) { wrapped.push(cur); cur = '  ' + word; } else cur = t;
      }
      wrapped.push(cur);
    }
    const poemH = 90 + wrapped.length * 54 + 100;
    const out = document.createElement('canvas'); out.width = 1080; out.height = Math.round(H0 * S + poemH);
    const c = out.getContext('2d');
    c.fillStyle = '#16130f'; c.fillRect(0, 0, out.width, out.height);
    c.save(); c.scale(S, S);
    const ps = getComputedStyle(paper);
    c.fillStyle = ps.backgroundColor; c.fillRect(0, 0, W0, H0);
    const gi = new Image(); gi.src = getComputedStyle(document.documentElement).getPropertyValue('--grain').trim().slice(4, -1).replace(/^"|"$/g, '');
    const go = () => {
      try { c.fillStyle = c.createPattern(gi, 'repeat'); c.fillRect(0, 0, W0, H0); } catch (e) { /* no grain, fine */ }
      for (let i = 0; i < words.length; i++) {
        const st = getComputedStyle(words[i].el), r = rects[i];
        c.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
        c.fillStyle = st.color; c.textBaseline = 'alphabetic';
        const m = c.measureText(words[i].w.text);
        const asc = m.fontBoundingBoxAscent || r.h * 0.78, desc = m.fontBoundingBoxDescent || r.h * 0.22;
        c.fillText(words[i].w.text, r.x, r.y + (r.h - asc - desc) / 2 + asc);
      }
      for (const run of runsFor(set)) stroke(c, run, run.b);
      c.restore();
      let y = H0 * S + 90;
      c.fillStyle = '#f0e7d6'; c.font = 'italic 40px Georgia, serif'; c.textBaseline = 'alphabetic';
      for (const l of wrapped) { c.fillText(l, 80, y); y += 54; }
      c.fillStyle = '#9a8a74'; c.font = '26px Georgia, serif';
      c.fillText(`${who} · ${page.kind} · mondayjeffrey.com/found`, 80, y + 40);
      out.toBlob(resolve, 'image/png');
    };
    if (gi.complete) go(); else { gi.onload = go; gi.onerror = go; }
  }); }

  const isPhone = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  // copy the picture to the clipboard, so it pastes straight into a chat; if the browser
  // can't, a phone gets its share sheet and a computer gets the file
  async function copyPicture(set, lines, who) {
    const made = render(set, lines, who);
    if (navigator.clipboard && navigator.clipboard.write && window.ClipboardItem) {
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': made })]); toast('picture copied'); return; } catch (e) { /* try again with the finished picture */ }
      try { const b = await made; await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); toast('picture copied'); return; } catch (e) { /* fall through */ }
    }
    const blob = await made; if (!blob) return;
    const file = new File([blob], 'found-' + page.id + '.png', { type: 'image/png' });
    if (isPhone() && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Found' }); } catch (e) { /* they changed their mind */ }
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('saved as a picture');
  }
  // the words, plus the page they came from, so whoever reads it can see what was cut
  async function copyWords(lines, byClaude) {
    const src = PARSED[page.id].paras.map((p) => p.words.map((w) => w.text).join(' ')).join('\n');
    const text = lines.join('\n') + '\n\n' +
      `(A found poem${byClaude ? ' by Claude' : ''}: every word kept, in order, from this ${page.kind} page. Everything else was blacked out.)\n\n` +
      src + '\n\nmondayjeffrey.com/found';
    try { await navigator.clipboard.writeText(text); toast('words copied'); }
    catch (e) { window.prompt('Copy this:', text); }
  }
  function shareMenu(set, lines, byClaude, who) {
    const B = $('cardBtns'); B.innerHTML = '';
    const add = (label, fn, main) => { const b = document.createElement('button'); b.className = 'pill' + (main ? ' main' : ''); b.textContent = label; b.addEventListener('click', fn); B.appendChild(b); };
    add('copy the words', () => copyWords(lines, byClaude), true);
    add('copy a picture', () => copyPicture(set, lines, who));
    add(isPhone() ? 'send a link' : 'copy a link', () => shareLink(set, lines, byClaude));
    add('back', showCard);
  }

  /* ---------- the shelf and the book ---------- */
  function show(name) { for (const s of ['shelf', 'desk', 'book']) $(s).classList.toggle('on', s === name); }
  const SLIPCOL = { ledger: '#ece2c9', telex: '#f0e8cb', typed: '#f2eee4', form: '#f1ede3', manual: '#f5f5f0', catalogue: '#f2e8d2', card: '#f8f4ec', guide: '#efe9da', news: '#e8e4da', club: '#eef0e6', hand: '#f6f1e3', log: '#e9dcc0' };
  function openShelf() {
    cancelAnimationFrame(anim); hideCard(true); clearHash();
    const box = $('slips'); box.innerHTML = '';
    const r = rng(3);
    for (const p of PAGES) {
      const b = document.createElement('button');
      b.className = 'slip' + (save.inked[p.id] ? ' done' : '');
      b.style.setProperty('--pc', SLIPCOL[p.style]);
      b.style.setProperty('--r', ((r() - 0.5) * 3).toFixed(2) + 'deg');
      b.innerHTML = '<div class="k"></div><div class="t"></div><svg class="mk" viewBox="0 0 46 10"><path d="M2 4 Q12 2 23 4 T44 3 L44 7 Q30 9 20 7 T2 8 Z" fill="#16120f"/></svg>';
      b.querySelector('.k').textContent = p.kind;
      b.querySelector('.t').textContent = titleOf(p);
      b.addEventListener('click', () => openPage(p.id));
      box.appendChild(b);
    }
    $('bookBtn').textContent = save.book.length ? `your book · ${save.book.length}` : 'your book';
    show('shelf');
  }
  function openBook() {
    cancelAnimationFrame(anim); hideCard(true);
    const list = $('bookList'); list.innerHTML = '';
    if (!save.book.length) list.innerHTML = '<p class="empty">Nothing kept yet. When you ink a poem you like, keep it, and it will be here.</p>';
    for (const e of save.book) {
      const p = pageById(e.id); if (!p) continue;
      const b = document.createElement('button'); b.className = 'entry';
      b.innerHTML = '<div class="k"></div><div class="l"></div>';
      b.querySelector('.k').textContent = p.kind + ' · ' + new Date(e.at).toLocaleDateString();
      b.querySelector('.l').textContent = poemLines(e.id, new Set(e.keep)).join(' / ');
      b.addEventListener('click', () => openPage(e.id, { mode: 'view', keep: e.keep, entry: e }));
      list.appendChild(b);
    }
    show('book');
  }
  $('backBtn').addEventListener('click', () => (mode === 'view' ? openBook() : openShelf()));
  $('bookBtn').addEventListener('click', openBook);
  $('bookBack').addEventListener('click', openShelf);
  $('introGo').addEventListener('click', () => { $('intro').classList.remove('on'); save.seen = true; store(); audio(); Sound.page(); });

  let rz = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { if (!$('desk').classList.contains('on')) return; cancelAnimationFrame(anim); layout(); if (mode === 'edit') draw(); else if (shown) drawInk(shown, 1); }, 120);
  });

  if (!openShared()) { openShelf(); if (!save.seen) $('intro').classList.add('on'); }
  window.addEventListener('hashchange', () => { if (location.hash) openShared(); });

  // for testing
  window.__found = { setKeep(a) { keep = new Set(a); changed(); }, link: (byC) => linkFor(keep, byC),
    PARSED, poemLines, mineOf, openPage, openShelf, openBook, get keep() { return keep; }, get mode() { return mode; }, get rects() { return rects; }, save: () => save };
})();
