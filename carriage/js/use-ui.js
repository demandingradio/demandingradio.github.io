// Carriage: the paper things you hold up to read and choose from (menus, a chess board, a hand of cards,
// a postcard), and the little readouts at the edge of the view. While one is open the mouse moves a
// pointer over it instead of turning your head (the pointer stays locked to the page throughout).
const css = `
#usePanel { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 15; max-height: 86vh; overflow: auto;
  background: linear-gradient(#f4ecd8, #e9dec4); color: #2a1d10; border: 1px solid #8a6a3a; box-shadow: 0 12px 60px rgba(0,0,0,.65), inset 0 0 0 6px #f4ecd8, inset 0 0 0 7px #b89a62;
  padding: 26px 34px 22px; font-family: Georgia, 'Times New Roman', serif; min-width: 380px; max-width: 640px; display: none; }
#usePanel.on { display: block; }
#usePanel h2 { font-weight: normal; letter-spacing: .28em; text-align: center; font-size: 20px; margin: 0 0 2px; text-transform: uppercase; }
#usePanel .sub { text-align: center; font-style: italic; color: #6a5434; font-size: 14px; margin-bottom: 12px; }
#usePanel h3 { font-weight: normal; font-variant: small-caps; letter-spacing: .12em; font-size: 15px; color: #7a5424; margin: 14px 0 4px; border-bottom: 1px solid #cdb88a; }
#usePanel .it { display: flex; justify-content: space-between; gap: 14px; padding: 4px 8px; border-radius: 2px; cursor: default; }
#usePanel .it small { display: block; color: #6a5434; font-style: italic; font-size: 12.5px; }
#usePanel .it .r { color: #7a5424; white-space: nowrap; font-size: 13px; }
#usePanel [data-act].hot { background: rgba(140,100,40,.18); outline: 1px solid rgba(140,100,40,.5); }
#usePanel .btns { display: flex; justify-content: center; gap: 12px; margin-top: 16px; flex-wrap: wrap; }
#usePanel .btn { border: 1px solid #8a6a3a; padding: 5px 16px; letter-spacing: .12em; font-size: 13px; text-transform: uppercase; background: rgba(255,255,255,.35); }
#usePanel .btn.dim { opacity: .45; }
#usePanel .note { text-align: center; color: #6a5434; font-size: 13px; margin-top: 10px; font-style: italic; }
#usePanel .keys { text-align: center; color: #8a7450; font: 11px/1.6 ui-monospace, Consolas, monospace; margin-top: 12px; }
#usePanel textarea { width: 100%; box-sizing: border-box; height: 150px; resize: none; background: rgba(255,255,255,.45); border: 1px solid #b89a62; font: italic 17px/1.5 Georgia, serif; color: #1a1208; padding: 10px; outline: none; }
#usePanel .board { display: grid; grid-template-columns: repeat(8, 46px); margin: 6px auto; width: 368px; border: 6px solid #4a2c14; }
#usePanel .sq { width: 46px; height: 46px; display: grid; place-items: center; font-size: 34px; line-height: 1; user-select: none; }
#usePanel .sq.l { background: #e8d4a8; } #usePanel .sq.d { background: #9a6a3c; }
#usePanel .sq.sel { box-shadow: inset 0 0 0 3px #2a6a2a; } #usePanel .sq.tgt::after { content: ''; width: 12px; height: 12px; border-radius: 50%; background: rgba(30,80,30,.55); position: absolute; }
#usePanel .sq { position: relative; } #usePanel .sq.last { box-shadow: inset 0 0 0 3px rgba(200,150,40,.75); }
#usePanel .sq .w { color: #fffaf0; text-shadow: 0 0 2px #000, 0 1px 2px #000; } #usePanel .sq .b { color: #140c06; text-shadow: 0 0 2px rgba(255,240,210,.6); }
#usePanel .cards { display: flex; gap: 10px; justify-content: center; margin: 10px 0 4px; }
#usePanel .card { width: 64px; height: 92px; border-radius: 6px; background: #fffdf6; border: 1px solid #6a5434; display: flex; flex-direction: column; justify-content: space-between; padding: 5px 7px; font-size: 20px; box-sizing: border-box; box-shadow: 0 2px 4px rgba(0,0,0,.25); }
#usePanel .card .s { font-size: 30px; text-align: center; } #usePanel .card.red { color: #a8182a; } #usePanel .card.back { background: repeating-linear-gradient(45deg, #2a4a6a 0 6px, #1d3450 6px 12px); }
#usePanel .card.held { transform: translateY(-10px); box-shadow: 0 0 0 3px #2a6a2a, 0 6px 8px rgba(0,0,0,.3); }
#usePanel .card .hl { font-size: 10px; letter-spacing: .1em; text-align: center; color: #2a6a2a; height: 12px; }
#usePanel table.pay { margin: 6px auto 0; font-size: 12.5px; border-collapse: collapse; } #usePanel table.pay td { padding: 1px 10px; } #usePanel table.pay tr.win { background: rgba(40,110,40,.2); }
#useCursor { position: fixed; width: 14px; height: 14px; margin: -2px 0 0 -2px; z-index: 16; pointer-events: none; display: none;
  background: conic-gradient(from 135deg at 2px 2px, #fff 0 45deg, transparent 0); filter: drop-shadow(0 0 1px #000) drop-shadow(0 1px 2px rgba(0,0,0,.6)); }
#useCursor.on { display: block; }
#useHud { position: fixed; left: 22px; top: 18px; font: 13px/1.7 ui-monospace, Consolas, monospace; color: #f3ead8; text-shadow: 0 1px 4px rgba(0,0,0,.9); pointer-events: none; white-space: pre; z-index: 5; }
#useTint { position: fixed; inset: 0; pointer-events: none; opacity: 0; z-index: 4; }
#useFade { position: fixed; inset: 0; background: #000; pointer-events: none; opacity: 0; z-index: 12; display: grid; place-items: center; }
#useFade div { color: #cfc3a6; font: italic 22px Georgia, serif; letter-spacing: .08em; opacity: 0; transition: opacity 1.2s; }
#useFade div.on { opacity: 1; }
`;

export function makeUI() {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const el = (id, tag = 'div') => { const e = document.createElement(tag); e.id = id; document.body.appendChild(e); return e; };
  const panel = el('usePanel'), cursor = el('useCursor'), hud = el('useHud'), tint = el('useTint'), fade = el('useFade');
  const fadeText = document.createElement('div'); fade.appendChild(fadeText);
  const cur = { x: innerWidth / 2, y: innerHeight / 2 };
  let open = null, hot = null;

  function place() { cursor.style.left = cur.x + 'px'; cursor.style.top = cur.y + 'px'; }
  function targets() { return [...panel.querySelectorAll('[data-act]')].filter((e) => !e.classList.contains('dim')); }
  function setHot(e) { if (hot) hot.classList.remove('hot'); hot = e; if (hot) { hot.classList.add('hot'); } }
  function under() { const e = document.elementFromPoint(cur.x, cur.y); return e && e.closest ? e.closest('#usePanel [data-act]') : null; }

  // o: { html, onAct(name, el), onKey(e) -> true if used, onClose(), text: true for a panel you type into }
  function show(o) {
    open = o; panel.innerHTML = o.html; panel.classList.add('on'); cursor.classList.add('on');
    const r = panel.getBoundingClientRect(); if (!o.keepCursor) { cur.x = r.left + r.width / 2; cur.y = r.top + r.height * 0.6; } place();
    setHot(null);
    const ta = panel.querySelector('textarea'); if (ta) setTimeout(() => ta.focus(), 30);
  }
  function refresh(html) {
    if (!open) return;
    const keep = hot && hot.dataset.act; panel.innerHTML = html; open.html = html;
    setHot(keep ? panel.querySelector(`[data-act="${CSS.escape(keep)}"]`) : null);
  }
  function close(silent) {
    if (!open) return;
    const o = open; open = null; panel.classList.remove('on'); cursor.classList.remove('on'); setHot(null);
    const ta = panel.querySelector('textarea');
    if (ta) ta.blur();
    if (!silent && o.onClose) o.onClose();
  }
  function act(e) { if (!open || !e) return; const o = open; o.onAct && o.onAct(e.dataset.act, e); }
  // keys: arrows move between the things to choose, Enter takes one, Tab or Backspace puts the paper down
  function nav(dx, dy) {
    const ts = targets(); if (!ts.length) return;
    if (!hot || !ts.includes(hot)) { setHot(ts[0]); return; }
    const a = hot.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bd = 1e9;
    for (const t of ts) { if (t === hot) continue; const b = t.getBoundingClientRect(), bx = b.left + b.width / 2 - ax, by = b.top + b.height / 2 - ay;
      const along = bx * dx + by * dy, off = Math.abs(bx * dy) + Math.abs(by * dx);
      if (along <= 2) continue;
      const d = along + off * 2.5;
      if (d < bd) { bd = d; best = t; } }
    if (best) {
      setHot(best); const b = best.getBoundingClientRect(); cur.x = b.left + b.width / 2; cur.y = b.top + b.height / 2;
      place(); best.scrollIntoView({ block: 'nearest' });
    }
  }
  function key(e) {
    if (!open) return false;
    if (open.onKey && open.onKey(e)) return true;
    if (open.text) {
      if (e.code === 'Tab') { e.preventDefault(); close(); }
      else if (e.code === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); act(panel.querySelector('[data-act="ok"]')); }
      return true;              // everything else is typing
    }
    e.preventDefault();
    const c = e.code;
    if (c === 'ArrowUp' || c === 'KeyW') nav(0, -1); else if (c === 'ArrowDown' || c === 'KeyS') nav(0, 1);
    else if (c === 'ArrowLeft' || c === 'KeyA') nav(-1, 0); else if (c === 'ArrowRight' || c === 'KeyD') nav(1, 0);
    else if (c === 'Enter' || c === 'Space') { if (hot) act(hot); else nav(0, 1); }
    else if (c === 'Tab' || c === 'Backspace' || c === 'KeyQ' || c === 'KeyE') close();
    return true;
  }
  function mouse(e) {
    if (!open) return false;
    cur.x = Math.max(0, Math.min(innerWidth - 1, cur.x + e.movementX)); cur.y = Math.max(0, Math.min(innerHeight - 1, cur.y + e.movementY)); place();
    const u = under(); if (u !== hot) setHot(u);
    return true;
  }
  function click() { if (!open) return false; act(under()); return true; }
  addEventListener('mousedown', (e) => { if (open && document.pointerLockElement) { e.preventDefault(); click(); } });

  let fadeK = 0, fadeTo = 0, fadeRate = 1, tintNow = '', shown = -1;
  return {
    show, refresh, close, key, mouse, get open() { return open; }, panel,
    hud(t) { if (hud.textContent !== t) hud.textContent = t; },
    tint(color, k) {
      if (tintNow === color + k) return;
      tintNow = color + k; tint.style.background = color; tint.style.opacity = String(Math.max(0, Math.min(1, k)));
    },
    fadeTo(k, secs = 1.5, text) {
      fadeTo = k; fadeRate = 1 / Math.max(0.05, secs); if (text !== undefined) { fadeText.textContent = text; fadeText.classList.toggle('on', !!text); }
    },
    get fade() { return fadeK; },
    step(dt) {
      fadeK += Math.sign(fadeTo - fadeK) * Math.min(Math.abs(fadeTo - fadeK), dt * fadeRate);
      if (fadeK !== shown) { shown = fadeK; fade.style.opacity = String(fadeK); }
    },
  };
}
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
