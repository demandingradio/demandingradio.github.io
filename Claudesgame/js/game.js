/* Crease — the game: screens, input, folding, saving. */
(function () {
  'use strict';
  const C = window.Crease, D = window.CreaseDraw, S = window.CreaseSound;
  const $ = (id) => document.getElementById(id);

  document.documentElement.style.setProperty('--grain', 'url(' + D.grainURL() + ')');

  /* ---------- levels, flat ---------- */
  const CHAPTERS = window.CREASE_LEVELS;
  const LEVELS = [];
  CHAPTERS.forEach((ch, ci) => ch.levels.forEach((lv, li) => LEVELS.push(Object.assign({ ci, li, chapter: ch }, lv))));

  /* ---------- save ---------- */
  const SAVE_KEY = 'crease_v1';
  let save = { solved: {}, seen: {}, last: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
  const isSolved = (i) => save.solved[LEVELS[i].id] != null;
  const isOpen = (i) => i === 0 || isSolved(i) || isSolved(i - 1) || (i > 1 && isSolved(i - 2));

  /* ---------- screens ---------- */
  let screen = 'title';
  function show(name) {
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('show', s.id === name);
    screen = name;
    if (name === 'levels') buildLevelList();
    kick();
  }

  /* ---------- sound buttons ---------- */
  const SOUND_ON = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7"/><path d="M19 6a8.5 8.5 0 010 12"/></svg>';
  const SOUND_OFF = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 10l4 4M21 10l-4 4"/></svg>';
  function paintSound() { for (const id of ['soundBtn', 'soundBtn2']) $(id).innerHTML = S.muted ? SOUND_OFF : SOUND_ON; }
  for (const id of ['soundBtn', 'soundBtn2']) $(id).addEventListener('click', () => { S.setMuted(!S.muted); paintSound(); if (!S.muted) { S.unlock(); S.tick(); } });
  paintSound();
  document.addEventListener('pointerdown', () => S.unlock(), { once: false, passive: true });

  /* ---------- canvas plumbing ---------- */
  const board = $('board'), bctx = board.getContext('2d');
  const tcv = $('titleCanvas'), tctx = tcv.getContext('2d');
  let BW = 0, BH = 0, dpr = 1;
  function sizeCanvas(cv, g) {
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const r = cv.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return [w, h];
  }

  /* ---------- play state ---------- */
  let L = null;            // current level
  let idx = 0;
  let state = null;        // current paper
  let history = [];        // [{state, move}]
  let targetKey = '';
  let solvedNow = false;
  const view = { cx: 0, cy: 0, cell: 40, ox: 0, oy: 0 };
  const viewT = { cx: 0, cy: 0, cell: 40 };
  let baseCell = 40;
  let anim = null;         // {kind:'drag'|'commit'|'cancel'|'undo'|'hint', move, theta, ...}
  let wobble = null;
  let hint = null;         // {move, t0}
  let pop = 0;             // win pulse

  function startLevel(i, opts) {
    opts = opts || {};
    idx = i; L = LEVELS[i];
    save.last = i; persist();
    state = C.fromSpec(L.spec);
    history = []; anim = null; hint = null; wobble = null; solvedNow = false; pop = 0;
    targetKey = L.target.join('/');
    $('lvlNo').textContent = (L.ci + 1) + '·' + (L.li + 1);
    $('lvlName').textContent = L.name;
    $('parLabel').textContent = 'fewest ' + L.par;
    hideOverlay('win');
    show('play');
    requestAnimationFrame(() => {
      fitBase(true);
      drawCards();
      updateHud();
      kick();
      if (!save.seen[L.chapter.name] && L.li === 0) {
        save.seen[L.chapter.name] = 1; persist();
        showIntro();
      } else if (L.id === '1-1' && !isSolved(0)) startDemo();
      if (L.note && !isSolved(i)) setTimeout(() => { if (L === LEVELS[i] && !history.length) whisper(L.note, 6500); }, 700);
    });
    whisper('');
  }

  function drawCards() {
    const g = $('goalCard').querySelector('canvas');
    D.drawTarget(g, L.target, { pad: 6, maxCell: 26 });
    // the back, as you'd see it if you turned the sheet over left-to-right
    const rows = L.spec.front.map((r, y) => {
      let out = '';
      for (let x = r.length - 1; x >= 0; x--) {
        if (r[x] === '.') { out += '.'; continue; }
        const bk = L.spec.back;
        out += !bk ? r[x] : (typeof bk === 'string' ? bk : bk[y][x]);
      }
      return out;
    });
    D.drawTarget($('backCard').querySelector('canvas'), rows, { pad: 5, maxCell: 12 });
  }

  function updateHud() {
    $('foldCount').textContent = history.length;
    $('undoBtn').disabled = !history.length;
    $('resetBtn').disabled = !history.length;
  }

  /* ---------- view fitting ---------- */
  function fitBase(snap) {
    [BW, BH] = sizeCanvas(board, bctx);
    const b0 = C.bounds(C.fromSpec(L.spec));
    baseCell = Math.min(BW / (b0.w + 1.6), BH / (b0.h + 1.6), 84);
    refit(snap);
  }
  function refit(snap) {
    const b = C.bounds(state);
    const cell = Math.min(baseCell, BW / (b.w + 1.4), BH / (b.h + 1.4));
    viewT.cell = cell;
    viewT.cx = b.x0 + b.w / 2;
    viewT.cy = b.y0 + b.h / 2;
    if (snap) { view.cell = viewT.cell; view.cx = viewT.cx; view.cy = viewT.cy; }
    view.ox = BW / 2; view.oy = BH / 2;
  }

  /* ---------- input ---------- */
  let press = null; // {id, sx, sy, wx, wy, axis, line, side, ok, reason, theta, t, hist:[]}

  function along(axis, wx, wy) { return axis === 'x' ? wx : wy; }

  function evalDrag(p, ex, ey) {
    const [wx, wy] = D.toWorld(view, ex, ey);
    const b = C.bounds(state);
    const lo = (p.axis === 'x' ? b.x0 : b.y0) + 1;
    const hi = (p.axis === 'x' ? b.x1 : b.y1);
    if (lo > hi) { p.move = null; return; }
    const s = along(p.axis, p.wx, p.wy), f = along(p.axis, wx, wy);
    const m = (s + f) / 2;
    const line = Math.max(lo, Math.min(hi, Math.round(m)));
    const side = s < line ? -1 : 1;
    const d = Math.max(Math.abs(s - line), 0.6);
    const travel = side > 0 ? s - f : f - s;
    const cos = Math.max(-1, Math.min(1, 1 - travel / d));
    const theta = Math.acos(cos);
    const move = { axis: p.axis, line, side };
    const reason = C.check(state, p.axis, line, side);
    if (p.move && (p.move.line !== line || p.move.side !== side)) { S.tick(); S.buzz(4); }
    if (!p.move && !reason) S.lift();
    p.move = move; p.reason = reason; p.ok = !reason; p.theta = theta;
    if (reason === 'pinned' || reason === 'blocked') {
      const key = offendingStone(move, reason);
      if (key && (!wobble || wobble.key !== key || performance.now() - wobble.t0 > 500)) { wobble = { key, t0: performance.now(), amp: 1 }; S.nope(); S.buzz(20); }
    }
    anim = { kind: 'drag', move, theta: p.ok ? theta : Math.min(theta, 0.1), ok: p.ok, showCrease: theta > 0.04 || !p.ok, creaseAlpha: 1 };
  }

  function offendingStone(move, reason) {
    for (const k of state.cells.keys()) {
      const [x, y] = C.P(k);
      if (!C.onFlap(move.axis, move.line, move.side, x, y)) continue;
      if (state.stones.has(k)) return k;
      const [mx, my] = C.mirror(move.axis, move.line, x, y);
      const mk = C.K(mx, my);
      if (state.stones.has(mk)) return mk;
    }
    return null;
  }

  board.addEventListener('pointerdown', (e) => {
    if (screen !== 'play' || press || solvedNow) return;
    if (anim && anim.kind !== 'demo' && anim.kind !== 'hint') return;
    stopDemo();
    board.setPointerCapture(e.pointerId);
    const r = board.getBoundingClientRect();
    const ex = e.clientX - r.left, ey = e.clientY - r.top;
    const [wx, wy] = D.toWorld(view, ex, ey);
    press = { id: e.pointerId, sx: ex, sy: ey, wx, wy, axis: null, move: null, trail: [[ex, ey, performance.now()]] };
    hint = null;
    whisper('');
  });

  board.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    const r = board.getBoundingClientRect();
    const ex = e.clientX - r.left, ey = e.clientY - r.top;
    press.trail.push([ex, ey, performance.now()]);
    if (press.trail.length > 6) press.trail.shift();
    if (!press.axis) {
      const dx = ex - press.sx, dy = ey - press.sy;
      if (Math.hypot(dx, dy) < 9) return;
      press.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    evalDrag(press, ex, ey);
    kick();
  });

  function endPress(e, cancelled) {
    if (!press || e.pointerId !== press.id) return;
    const p = press; press = null;
    if (!p.move || !p.ok || cancelled) {
      if (anim && anim.kind === 'drag') settle(anim.move, anim.theta, 0, 'cancel');
      return;
    }
    // a flick toward the crease counts
    let flick = 0;
    if (p.trail.length > 2) {
      const a = p.trail[0], b = p.trail[p.trail.length - 1];
      const dt = Math.max(1, b[2] - a[2]);
      const v = p.axis === 'x' ? (b[0] - a[0]) / dt : (b[1] - a[1]) / dt; // px/ms
      flick = -v * p.move.side; // positive = toward crease
    }
    if (p.theta > Math.PI * 0.52 || (flick > 0.5 && p.theta > 0.5)) settle(p.move, p.theta, Math.PI, 'commit');
    else settle(p.move, p.theta, 0, 'cancel');
  }
  board.addEventListener('pointerup', (e) => endPress(e, false));
  board.addEventListener('pointercancel', (e) => endPress(e, true));

  /* ---------- fold animations ---------- */
  function settle(move, from, to, kind) {
    const dur = 90 + 200 * Math.abs(to - from) / Math.PI;
    anim = { kind, move, from, to, theta: from, t0: performance.now(), dur, ok: true, showCrease: kind === 'commit', creaseAlpha: 1 };
    if (kind === 'cancel' && from > 0.2) S.unfold();
    kick();
  }

  function finishAnim() {
    const a = anim; anim = null;
    if (a.kind === 'commit') {
      history.push({ state, move: a.move });
      state = C.fold(state, a.move.axis, a.move.line, a.move.side);
      S.fold(C.maxLayers(state)); S.buzz(12);
      refit(false);
      updateHud();
      if (C.visibleKey(state) === targetKey) win();
      else if (history.length >= L.par + 3) whisper('Lost? “unfold” walks it back.');
    }
  }

  function undo() {
    if (!history.length || solvedNow || (anim && anim.kind !== 'demo' && anim.kind !== 'hint')) return;
    stopDemo(); hint = null;
    const h = history.pop();
    state = h.state;
    refit(false);
    updateHud();
    S.unfold();
    anim = { kind: 'undo', move: h.move, from: Math.PI, to: 0, theta: Math.PI, t0: performance.now(), dur: 260, ok: true };
    kick();
  }

  function reset() {
    if (!history.length || solvedNow) return;
    stopDemo(); hint = null; anim = null;
    state = history[0].state; history = [];
    refit(false); updateHud(); S.page(); S.buzz(8);
    kick();
  }

  let thinking = false;
  function giveHint() {
    if (solvedNow || thinking) return;
    stopDemo();
    thinking = true;
    whisper('…');
    setTimeout(() => { thinking = false; hintNow(); }, 40);
  }
  function hintNow() {
    let path = null;
    // still on the known route? then the next step is free
    const onRoute = history.length < L.sol.length && history.every((h, i) => sameMove(h.move, L.sol[i]));
    if (onRoute) path = L.sol.slice(history.length);
    else path = C.solve(state, targetKey, Math.max(1, L.par + 1 - Math.floor(history.length / 2)), 250000);
    if (!path) {
      whisper(path === null ? 'This sheet can’t get there any more. Unfold a step or two.' : 'I can’t see a way from here. Try unfolding a step or two.');
      $('undoBtn').classList.remove('glow'); void $('undoBtn').offsetWidth; $('undoBtn').classList.add('glow');
      return;
    }
    if (!path.length) return;
    hint = { move: path[0], t0: performance.now() };
    const m = path[0];
    whisper(m.axis === 'x' ? 'Fold along the glowing line, ' + (m.side < 0 ? 'left side over.' : 'right side over.')
                           : 'Fold along the glowing line, ' + (m.side < 0 ? 'top over.' : 'bottom over.'));
    kick();
  }

  function sameMove(a, b) {
    if (a.axis !== b.axis || a.side !== b.side) return false;
    return a.line === b.line;
  }

  $('undoBtn').addEventListener('click', undo);
  $('resetBtn').addEventListener('click', reset);
  $('hintBtn').addEventListener('click', giveHint);

  let whisperTimer = 0;
  function whisper(t, ms) {
    const w = $('whisper');
    clearTimeout(whisperTimer);
    if (!t) { w.classList.remove('show'); return; }
    w.textContent = t; w.classList.add('show');
    whisperTimer = setTimeout(() => w.classList.remove('show'), ms || 4200);
  }

  /* ---------- winning ---------- */
  function win() {
    solvedNow = true;
    const folds = history.length;
    const prev = save.solved[L.id];
    if (prev == null || folds < prev) save.solved[L.id] = folds;
    persist();
    pop = performance.now();
    S.solved(); S.buzz([10, 60, 14]);
    const perfect = folds <= L.par;
    setTimeout(() => {
      $('winKicker').textContent = perfect ? 'folded ✦' : 'folded';
      $('winTitle').textContent = L.name;
      $('winText').textContent = perfect
        ? (folds === 1 ? 'One fold. Nothing wasted.' : folds + ' folds — as few as it can be done.')
        : folds + ' folds. It can be done in ' + L.par + '.';
      const last = idx === LEVELS.length - 1;
      $('winNext').textContent = last ? 'Finish' : (LEVELS[idx + 1].ci !== L.ci ? 'Next chapter' : 'Next sheet');
      showOverlay('win');
    }, 650);
  }
  $('winNext').addEventListener('click', () => {
    hideOverlay('win');
    if (idx === LEVELS.length - 1) { show('levels'); setTimeout(() => finale(), 300); return; }
    S.page();
    startLevel(idx + 1);
  });
  $('winAgain').addEventListener('click', () => { hideOverlay('win'); startLevel(idx); });

  function finale() {
    const el = document.createElement('div');
    el.className = 'chapter';
    el.innerHTML = '<h2>That’s every sheet.</h2><p>Thank you for folding. Try for a ✦ on each one, if you like.</p>';
    $('chapterList').prepend(el);
    $('chapterList').scrollTop = 0;
  }

  /* ---------- overlays ---------- */
  function showOverlay(id) { $(id).classList.add('show'); }
  function hideOverlay(id) { $(id).classList.remove('show'); }
  function showIntro() {
    $('introKicker').textContent = 'chapter ' + (L.ci + 1);
    $('introTitle').textContent = L.chapter.name;
    $('introText').textContent = L.chapter.blurb + (L.ci === 0 ? ' Drag an edge across the paper — the crease forms halfway between where you grab and where you let go.' : '');
    showOverlay('intro');
  }
  $('introGo').addEventListener('click', () => {
    hideOverlay('intro'); S.page();
    if (L.id === '1-1' && !isSolved(0)) startDemo();
  });

  /* ---------- the ghost hand (first sheet only) ---------- */
  let demo = null;
  function startDemo() { demo = { t0: performance.now() + 600 }; kick(); }
  function stopDemo() { if (demo) { demo = null; if (anim && anim.kind === 'demo') anim = null; } }
  function demoFrame(now) {
    if (!demo) return;
    const t = ((now - demo.t0) / 2600);
    if (t < 0) return;
    const ph = t % 1;
    // ease the right half up and over, hold, then let it fall back
    let th;
    if (ph < 0.15) th = 0;
    else if (ph < 0.6) th = Math.PI * 0.62 * easeInOut((ph - 0.15) / 0.45);
    else if (ph < 0.75) th = Math.PI * 0.62;
    else th = Math.PI * 0.62 * (1 - easeInOut((ph - 0.75) / 0.25));
    const b = C.bounds(state);
    const move = { axis: 'x', line: b.x0 + b.w / 2, side: 1 };
    anim = { kind: 'demo', move, theta: th, ok: true, showCrease: th > 0.05, creaseAlpha: 0.5 };
    demo.finger = { move, th, alpha: ph < 0.1 ? ph / 0.1 : ph > 0.9 ? (1 - ph) / 0.1 : 1 };
  }

  /* ---------- easing ---------- */
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------- frame loop ---------- */
  let running = false;
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

  function frame(now) {
    let busy = false;
    if (screen === 'play' && L) busy = drawPlay(now);
    else if (screen === 'title') { drawTitle(now); busy = true; }
    if (busy) requestAnimationFrame(frame); else running = false;
  }

  function drawPlay(now) {
    [BW, BH] = sizeCanvas(board, bctx);
    view.ox = BW / 2; view.oy = BH / 2;
    let busy = false;

    // ease the view
    const k = 0.16;
    for (const p of ['cx', 'cy', 'cell']) {
      const d = viewT[p] - view[p];
      if (Math.abs(d) > 0.0005) { view[p] += d * k; busy = true; } else view[p] = viewT[p];
    }

    if (demo) { demoFrame(now); busy = true; }

    if (anim && (anim.kind === 'commit' || anim.kind === 'cancel' || anim.kind === 'undo')) {
      const t = Math.min(1, (now - anim.t0) / anim.dur);
      anim.theta = anim.from + (anim.to - anim.from) * easeOut(t);
      anim.creaseAlpha = anim.kind === 'commit' ? 1 - t : 0;
      busy = true;
      if (t >= 1) { finishAnim(); }
    }
    if (anim && anim.kind === 'drag') busy = true;

    const extras = {};
    if (wobble) {
      const wt = (now - wobble.t0) / 1000;
      if (wt < 0.45) { extras.wobble = { key: wobble.key, t: wt, amp: 1 - wt / 0.45 }; busy = true; } else wobble = null;
    }

    // win pulse: the sheet breathes once
    if (pop) {
      const pt = (now - pop) / 900;
      if (pt < 1) {
        const s = 1 + Math.sin(pt * Math.PI) * 0.06;
        view.cell = viewT.cell * s;
        busy = true;
      } else { view.cell = viewT.cell; pop = 0; }
    }

    const a = anim && anim.theta > 0.0001 || (anim && anim.showCrease) ? anim : null;
    D.scene(bctx, BW, BH, view, state, a, extras);

    if (hint) {
      const ht = (now - hint.t0) / 1000;
      const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ht * 5));
      drawHintCrease(hint.move, alpha);
      busy = true;
    }
    if (demo && demo.finger) drawFinger(demo.finger);
    if (solvedNow && !pop) drawSolvedGlow(now);
    return busy || !!press;
  }

  function drawHintCrease(move, alpha) {
    const b = C.bounds(state);
    bctx.save();
    bctx.globalAlpha = alpha;
    bctx.strokeStyle = '#c4533a';
    bctx.lineWidth = Math.max(2, view.cell * 0.06);
    bctx.setLineDash([view.cell * 0.14, view.cell * 0.1]);
    bctx.beginPath();
    let a0, a1, mid, dir;
    if (move.axis === 'x') {
      a0 = D.toScreen(view, move.line, b.y0 - 0.4); a1 = D.toScreen(view, move.line, b.y1 + 1.4);
      mid = D.toScreen(view, move.line + move.side * 1.0, b.y0 + b.h / 2); dir = [-move.side, 0];
    } else {
      a0 = D.toScreen(view, b.x0 - 0.4, move.line); a1 = D.toScreen(view, b.x1 + 1.4, move.line);
      mid = D.toScreen(view, b.x0 + b.w / 2, move.line + move.side * 1.0); dir = [0, -move.side];
    }
    bctx.moveTo(a0[0], a0[1]); bctx.lineTo(a1[0], a1[1]); bctx.stroke();
    // a curved arrow showing which way the flap goes
    bctx.setLineDash([]);
    const L0 = view.cell * 0.9;
    const sx = mid[0], sy = mid[1];
    const ex = sx + dir[0] * L0 * 1.6, ey = sy + dir[1] * L0 * 1.6;
    const cx = (sx + ex) / 2 - dir[1] * L0 * 0.6 + (dir[0] ? 0 : 0), cy = (sy + ey) / 2 - (dir[0] ? L0 * 0.6 : 0);
    bctx.beginPath(); bctx.moveTo(sx, sy); bctx.quadraticCurveTo(cx, cy, ex, ey); bctx.stroke();
    const ang = Math.atan2(ey - cy, ex - cx), hs = view.cell * 0.2;
    bctx.beginPath();
    bctx.moveTo(ex, ey); bctx.lineTo(ex - Math.cos(ang - 0.5) * hs, ey - Math.sin(ang - 0.5) * hs);
    bctx.moveTo(ex, ey); bctx.lineTo(ex - Math.cos(ang + 0.5) * hs, ey - Math.sin(ang + 0.5) * hs);
    bctx.stroke();
    bctx.restore();
  }

  function drawFinger(f) {
    // a soft fingertip riding the flap's grabbed edge
    const b = C.bounds(state);
    const gx = b.x1 + 0.6, gy = b.y0 + b.h / 2;
    const c = f.move.line;
    const x = c + (gx - c) * Math.cos(f.th);
    const [sx, sy] = D.toScreen(view, x, gy);
    bctx.save();
    bctx.globalAlpha = 0.55 * f.alpha;
    bctx.fillStyle = '#fff';
    bctx.shadowColor = 'rgba(40,25,10,.35)'; bctx.shadowBlur = 12;
    bctx.beginPath(); bctx.arc(sx, sy - view.cell * 0.1 * Math.sin(f.th), view.cell * 0.32, 0, 7); bctx.fill();
    bctx.restore();
  }

  function drawSolvedGlow(now) {
    // faint warm vignette, so the finished sheet sits in a pool of light
    const g = bctx.createRadialGradient(BW / 2, BH / 2, 10, BW / 2, BH / 2, Math.max(BW, BH) * 0.6);
    g.addColorStop(0, 'rgba(255,245,220,0.10)');
    g.addColorStop(1, 'rgba(255,245,220,0)');
    bctx.fillStyle = g; bctx.fillRect(0, 0, BW, BH);
  }

  /* ---------- title: a sheet that folds itself ---------- */
  const titleSheet = { front: ['vvcc', 'vvcc', 'ccii', 'ccii'], back: 'o' };
  let tState = C.fromSpec(titleSheet), tSeq = [], tAnim = null, tHist = [], tNext = 0;
  const tView = { cx: 2, cy: 2, cell: 60, ox: 0, oy: 0 };
  function drawTitle(now) {
    const [w, h] = sizeCanvas(tcv, tctx);
    tView.ox = w / 2; tView.oy = h * 0.3;
    tView.cell = Math.min(w / 8, h / 11, 70);
    const b = C.bounds(tState);
    tView.cx += (b.x0 + b.w / 2 - tView.cx) * 0.05;
    tView.cy += (b.y0 + b.h / 2 - tView.cy) * 0.05;
    if (!tAnim && now > tNext) {
      if (tHist.length < 3) {
        const ms = C.moves(tState);
        const m = ms[(Math.random() * ms.length) | 0];
        tAnim = { move: m, from: 0, to: Math.PI, t0: now, dur: 1300, fwd: true };
      } else {
        const hh = tHist.pop();
        tState = hh.state;
        tAnim = { move: hh.move, from: Math.PI, to: 0, t0: now, dur: 1100, fwd: false };
      }
    }
    let a = null;
    if (tAnim) {
      const t = Math.min(1, (now - tAnim.t0) / tAnim.dur);
      const th = tAnim.from + (tAnim.to - tAnim.from) * easeInOut(t);
      a = { move: tAnim.move, theta: th, ok: true };
      if (t >= 1) {
        if (tAnim.fwd) { tHist.push({ state: tState, move: tAnim.move }); tState = C.fold(tState, tAnim.move.axis, tAnim.move.line, tAnim.move.side); }
        tAnim = null; a = null;
        tNext = now + (tHist.length === 3 ? 1400 : 500);
      }
    }
    D.scene(tctx, w, h, tView, tState, a);
  }

  /* ---------- level list ---------- */
  function buildLevelList() {
    const list = $('chapterList');
    list.innerHTML = '';
    let firstOpenUnsolved = -1;
    LEVELS.forEach((lv, i) => { if (firstOpenUnsolved < 0 && isOpen(i) && !isSolved(i)) firstOpenUnsolved = i; });
    CHAPTERS.forEach((ch, ci) => {
      const sec = document.createElement('section');
      const anyOpen = LEVELS.some((lv, i) => lv.ci === ci && isOpen(i));
      sec.className = 'chapter' + (anyOpen ? '' : ' locked');
      sec.innerHTML = `<h2><small>${ci + 1}</small>${ch.name}</h2><p>${ch.blurb}</p>`;
      const tiles = document.createElement('div');
      tiles.className = 'tiles';
      LEVELS.forEach((lv, i) => {
        if (lv.ci !== ci) return;
        const open = isOpen(i), done = isSolved(i);
        const b = document.createElement('button');
        b.className = 'tile' + (open ? '' : ' locked') + (i === firstOpenUnsolved ? ' next' : '');
        const best = save.solved[lv.id];
        const mark = done ? (best <= lv.par ? '✦' : '✓') : '';
        b.innerHTML = `<span class="t-mark">${mark}</span><canvas></canvas><span class="t-name">${open ? lv.name : '·'}</span>`;
        if (open) b.addEventListener('click', () => { S.page(); startLevel(i); });
        tiles.appendChild(b);
        requestAnimationFrame(() => { if (open) D.drawTarget(b.querySelector('canvas'), lv.target, { pad: 4, maxCell: 16 }); });
      });
      sec.appendChild(tiles);
      list.appendChild(sec);
    });
  }

  /* ---------- buttons ---------- */
  function firstUnsolved() {
    for (let i = 0; i < LEVELS.length; i++) if (!isSolved(i) && isOpen(i)) return i;
    return Math.min(save.last || 0, LEVELS.length - 1);
  }
  $('begin').textContent = Object.keys(save.solved).length ? 'Continue' : 'Begin';
  $('begin').addEventListener('click', () => { S.unlock(); S.page(); startLevel(firstUnsolved()); });
  $('toLevels').addEventListener('click', () => { S.unlock(); S.page(); show('levels'); });
  $('levelsBack').addEventListener('click', () => { $('begin').textContent = Object.keys(save.solved).length ? 'Continue' : 'Begin'; show('title'); });
  $('playBack').addEventListener('click', () => { stopDemo(); S.page(); show('levels'); });

  window.addEventListener('resize', () => { if (screen === 'play' && L) { fitBase(false); drawCards(); } kick(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  // debugging hooks (harmless)
  window.__crease = { LEVELS, get state() { return state; }, startLevel, save };

  kick();
})();
