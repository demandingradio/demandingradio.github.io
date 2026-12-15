/* Glass — the plates menu and the loop. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const O = window.Optics;

  // a small picture of each plate: its lamps and targets, and its light if you've lit it
  function thumb(p, cvs) {
    const W = 384, H = 216, s = W / 1280, c = cvs.getContext('2d');
    cvs.width = W * 2; cvs.height = H * 2; c.scale(2, 2);
    c.fillStyle = '#1b1d20'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0d0e0f';
    for (let y = 22.5; y < 720; y += 50) for (let x = 15; x < 1280; x += 50) { c.beginPath(); c.arc(x * s, y * s, 1, 0, 7); c.fill(); }
    c.save(); c.scale(s, s);
    for (const w of p.walls || []) { c.fillStyle = '#0c0d0e'; c.fillRect(w.x, w.y, w.w, w.h); }
    const sol = Bench.save.solved[p.id];
    const pieces = (p.fixed || []).map((f) => Object.assign({}, f)).concat(sol ? sol.pieces : []);
    const sources = sol && sol.lamps ? sol.lamps : p.sources;
    if (sol || p.fixed) {
      const r = O.trace({ w: 1280, h: 720, sources, pieces, walls: p.walls || [], targets: p.targets || [] }, { rays: 7 });
      c.globalCompositeOperation = 'lighter'; c.lineWidth = 3;
      for (let i = 0; i < r.segs.length; i += 6) {
        const k = r.vis[i / 6] * 7 * 2.6, col = O.COL[r.segs[i + 4]];
        if (k < 0.02) continue;
        c.strokeStyle = `rgb(${Math.min(255, col[0] * k * 255) | 0},${Math.min(255, col[1] * k * 255) | 0},${Math.min(255, col[2] * k * 255) | 0})`;
        c.beginPath(); c.moveTo(r.segs[i], r.segs[i + 1]); c.lineTo(r.segs[i + 2], r.segs[i + 3]); c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
      for (const pc of pieces) { const we = O.worldEdges(pc); c.beginPath(); we.pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); if (we.pts.length > 2) c.closePath(); c.strokeStyle = 'rgba(200,230,245,0.55)'; c.lineWidth = O.KINDS[pc.kind].seg ? 6 : 3; c.stroke(); }
    }
    const ring = { any: '#e8d6b0', red: '#ff4a3a', green: '#46e070', blue: '#4a78ff', white: '#ffffff', dark: '#55504a' };
    for (const t of p.targets || []) { c.beginPath(); c.arc(t.x, t.y, t.r + 6, 0, 7); c.lineWidth = 7; c.strokeStyle = ring[t.want]; c.stroke(); c.fillStyle = sol ? '#cfc6b4' : '#2b2723'; c.fill(); }
    for (const l of sources) { c.save(); c.translate(l.x, l.y); c.rotate(l.a); c.fillStyle = '#3a3631'; c.fillRect(-36, -Math.max(13, l.w / 2 + 6), 52, Math.max(26, l.w + 12)); c.fillStyle = '#fff4dc'; c.fillRect(14, -l.w / 2, 5, l.w); c.restore(); }
    c.restore();
  }

  function menu() {
    Bench.close();
    document.body.classList.add('menu');
    const grid = $('grid'); grid.innerHTML = '';
    PLATES.forEach((p, i) => {
      const b = document.createElement('button'); b.className = 'card' + (Bench.save.solved[p.id] ? ' solved' : '');
      const cvs = document.createElement('canvas'); b.appendChild(cvs);
      const t = document.createElement('div'); t.className = 't';
      t.innerHTML = `<span></span><span class="n"></span>`;
      t.children[0].textContent = p.name;
      t.children[1].textContent = p.free ? 'free' : Bench.save.solved[p.id] ? 'lit' : String(i + 1);
      b.appendChild(t);
      b.addEventListener('click', () => go(p));
      grid.appendChild(b);
      thumb(p, cvs);
    });
    history.replaceState(null, '', location.pathname);
  }
  function go(p) {
    document.body.classList.remove('menu');
    Bench.resize(); Bench.open(p);
    history.replaceState(null, '', '#' + p.id);
  }

  $('toPlates').addEventListener('click', menu);
  $('reset').addEventListener('click', () => Bench.reset());
  $('hint').addEventListener('click', () => { if ($('hint').dataset.done) { delete $('hint').dataset.done; Bench.unhint(); } else Bench.hint(); });
  $('skip').addEventListener('click', () => { const i = PLATES.indexOf(Bench.plate), n = PLATES[i + 1]; if (n && !n.free) go(n); });
  const muteLabel = () => { $('mute').textContent = Bench.save.mute ? 'sound off' : 'sound on'; };
  $('mute').addEventListener('click', () => { Bench.save.mute = !Bench.save.mute; Sound.muted = Bench.save.mute; Bench.store(); muteLabel(); });
  muteLabel();
  $('next').addEventListener('click', () => {
    const i = PLATES.indexOf(Bench.plate), n = PLATES[i + 1];
    if (n && !n.free) go(n); else menu();
  });
  $('stay').addEventListener('click', () => $('done').classList.remove('on'));
  $('anyway').addEventListener('click', () => document.body.classList.add('anyway'));

  window.addEventListener('hashchange', () => {
    const p = PLATES.find((q) => '#' + q.id === location.hash);
    if (p) { if (p !== Bench.plate) go(p); } else if (Bench.plate) menu();
  });
  const start = PLATES.find((p) => '#' + p.id === location.hash);
  if (start) go(start); else menu();
  (function loop(now) { Bench.draw(now); requestAnimationFrame(loop); })(performance.now());
})();
