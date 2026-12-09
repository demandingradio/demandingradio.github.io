// Small canvas line chart with a hover readout.
export function lineChart(el, { series, xLabel, yFormat, marks = [] }) {
  el.textContent = '';
  const legend = document.createElement('div');
  legend.className = 'legend';
  if (series.length > 1) for (const s of series) {
    const k = document.createElement('span');
    const sw = document.createElement('i');
    sw.style.background = s.color;
    k.append(sw, s.name);
    legend.append(k);
  }
  const wrap = document.createElement('div');
  wrap.className = 'plot';
  const cv = document.createElement('canvas'), tip = document.createElement('div');
  tip.className = 'tip';
  wrap.append(cv, tip);
  el.append(legend, wrap);

  const W = wrap.clientWidth || 320, H = 150, dpr = window.devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  const all = series.flatMap(s => s.points);
  if (!all.length) return;
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1e-6);
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = (y1 - y0) * 0.1 || Math.abs(y1) * 0.1 || 1;
  y0 = Math.max(0, y0 - pad); y1 += pad;
  const L = 48, R = 8, T = 6, B = 18;
  const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);

  const draw = hx => {
    g.clearRect(0, 0, W, H);
    g.font = '10px system-ui'; g.fillStyle = '#8a94a3'; g.strokeStyle = '#2a323d'; g.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const v = y0 + (y1 - y0) * i / 3;
      g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke();
      g.textAlign = 'right'; g.fillText(yFormat(v), L - 5, Y(v) + 3);
    }
    g.textAlign = 'left'; g.fillText(xLabel(x0), L, H - 5);
    g.textAlign = 'right'; g.fillText(xLabel(x1), W - R, H - 5);
    g.setLineDash([3, 3]); g.strokeStyle = '#667080';
    for (const m of marks) if (m >= x0 && m <= x1) { g.beginPath(); g.moveTo(X(m), T); g.lineTo(X(m), H - B); g.stroke(); }
    g.setLineDash([]);
    for (const s of series) {
      g.strokeStyle = s.color; g.lineWidth = 2; g.beginPath();
      s.points.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)));
      g.stroke();
      if (s.points.length === 1) { g.fillStyle = s.color; g.beginPath(); g.arc(X(s.points[0][0]), Y(s.points[0][1]), 3, 0, 7); g.fill(); }
    }
    if (hx != null) { g.strokeStyle = '#c7ced8'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(hx), T); g.lineTo(X(hx), H - B); g.stroke(); }
  };
  draw();
  cv.onpointermove = e => {
    const px = e.offsetX, hx = x0 + (px - L) / (W - L - R) * (x1 - x0);
    let snap = null;
    for (const p of all) if (snap == null || Math.abs(p[0] - hx) < Math.abs(snap - hx)) snap = p[0];
    draw(snap);
    const rows = series.map(s => { const p = s.points.find(q => Math.abs(q[0] - snap) < 1e-6); return p ? `${series.length > 1 ? s.name + ': ' : ''}${yFormat(p[1])}` : null; }).filter(Boolean);
    tip.textContent = [xLabel(snap), ...rows].join('\n');
    tip.style.display = 'block';
    tip.style.left = Math.min(W - tip.offsetWidth, Math.max(0, X(snap) + 8)) + 'px';
  };
  cv.onpointerleave = () => { tip.style.display = 'none'; draw(); };
}
