import { THINGS, LINKS } from './data.js'; import { tape, jumper } from './tape.js'; import { tangle } from './tangle.js';
const $ = (q) => document.querySelector(q), page = $('#page'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
document.documentElement.style.background = jumper();
const KEY = 'yarn.v1'; let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private window */ } mem.best ||= {}; mem.seen ||= {}; mem.done ||= 0; for (const k in mem.seen) if (!LINKS[k.replace('-', '>')]) delete mem.seen[k]; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* fine */ } };

// ---- the web itself ----
const JOIN = {}; for (const k in LINKS) { const [a, b] = k.split('>'); (JOIN[a] ??= []).push(b); }
const IDS = Object.keys(THINGS), pairKey = (a, b) => a < b ? a + '-' + b : b + '-' + a, TOTAL = Object.keys(LINKS).length / 2;
const open = (id) => id !== 'me' || mem.done >= 5; // somebody turns up later on
const next = (id) => JOIN[id].filter(open);
function away(goal) { const d = { [goal]: 0 }, q = [goal]; for (const x of q) for (const y of next(x)) if (!(y in d)) { d[y] = d[x] + 1; q.push(y); } return d; }
function ways(a, b, most) { let n = 0; const d = away(b), on = new Set([a]), go = (x, left) => { if (x === b) { n++; return; } for (const y of next(x)) if (!on.has(y) && d[y] < left) { on.add(y); go(y, left - 1); on.delete(y); } }; go(a, most); return n; }
const PAIRS = 'nutmeg>moon cleopatra>robots geese>television penguins>atombomb sheep>starwars kangaroos>dracula mammoths>popcorn frogs>moon chickens>everest cricket>frankenstein lego>plague beavers>wifi alice>bricks pandas>typewriters tax>bicycles pineapples>submarines snails>computers cheese>einstein octopuses>shakespeare gin>dinosaurs falseteeth>gps pirates>pluto unicorns>fridges luddites>wine monalisa>football bananas>titanic wasps>blackholes monopoly>mushrooms toilets>beethoven dolly>antarctica botox>napoleon mozart>dynamite barnacles>rock pizza>pyramids camels>enigma moths>vaccines houdini>cabbages bikini>vikings teapots>volcano jeans>ravens mermaids>nobel vanilla>velcro leeches>starwars elvis>mosquitoes hats>dinosaurs knights>microwaves emus>edison nutmeg>volcano pooh>pompeii carrots>beatles barnacles>dolly ketchup>greatwall rats>opera chocolate>sputnik eels>lasers goats>gps lawnmowers>frankenstein sherlock>spiders parrots>voyager oysters>chernobyl surfing>waterlilies'.split(' ');
const rnd = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
function anyPair(r, lo = 4) { for (;;) { const a = IDS[r() * IDS.length | 0], b = IDS[r() * IDS.length | 0]; if (a !== b && a !== 'me' && b !== 'me' && away(b)[a] >= lo) return a + '>' + b; } }
const today = () => { const t = new Date(), n = t.getFullYear() * 372 + t.getMonth() * 31 + t.getDate(), r = rnd(n * 7919 % 2147483646 + 1); r(); r(); return anyPair(r); };
const bare = (id) => name(id).toLowerCase().replace(/’/g, '\'').replace(/^(the|a) /, ''), name = (id) => THINGS[id][0], label = (id) => THINGS[id][1], count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function tp(id, cell, tag = 'span') { const e = el(tag, 'tp'); if (tag === 'button') e.type = 'button'; e.append(tape(label(id), cell)); e.setAttribute(tag === 'button' ? 'aria-label' : 'data-n', name(id)); if (tag === 'span') { e.setAttribute('role', 'img'); e.setAttribute('aria-label', name(id)); } return e; }

// ---- wool ----
const NS = 'http://www.w3.org/2000/svg', HOT = [[0, [255, 77, 58]], [0.34, [255, 150, 60]], [0.67, [255, 214, 110]], [1, [138, 190, 222]], [1.7, [112, 128, 214]]];
function colour(d, D) { const k = Math.min(1.7, d / D); let i = 1; while (k > HOT[i][0]) i++; const [a, A] = HOT[i - 1], [b, B] = HOT[i], t = (k - a) / (b - a); return `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * t))})`; }
function strand(svg, d, col, w = 7, draw) { const g = document.createElementNS(NS, 'g'); for (const [c, sw, dash] of [['rgba(6,10,24,.55)', w + 3], [col, w], ['rgba(255,255,255,.34)', w * 0.72, `${w * 0.3} ${w * 0.62}`], ['rgba(0,0,0,.16)', w * 0.72, `0 ${w * 0.46} ${w * 0.2} ${w * 0.26}`]]) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', c); p.setAttribute('stroke-width', sw); p.setAttribute('stroke-linecap', dash ? 'butt' : 'round'); if (dash) p.setAttribute('stroke-dasharray', dash); g.append(p); } svg.append(g); if (draw && !calm) { const id = 'm' + Math.random().toString(36).slice(2), m = document.createElementNS(NS, 'mask'), p = g.firstChild.cloneNode(); m.id = id; m.setAttribute('maskUnits', 'userSpaceOnUse'); m.setAttribute('x', -50); m.setAttribute('y', -50); m.setAttribute('width', 3000); m.setAttribute('height', 30000); p.setAttribute('stroke', '#fff'); p.setAttribute('stroke-width', w + 6); m.append(p); g.append(m); const L = p.getTotalLength(); p.setAttribute('stroke-dasharray', `${L} ${L}`); g.setAttribute('mask', `url(#${id})`); const a = p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }); a.onfinish = () => g.removeAttribute('mask'); } return g; }
function mini(e, col) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 44 16'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('width', '100%'); s.setAttribute('height', 16); strand(s, 'M-4 8C10 0 14 16 24 8S38 4 48 8', col, 5); e.append(s); }

// ---- the front ----
function pairRow(k, big) {
  const [a, b] = k.split('>'), row = el('button', 'pair' + (big ? ' big' : '')), i = el('i'), best = mem.best[k], par = away(b)[a]; row.type = 'button'; mini(i, best ? 'rgb(255,77,58)' : 'rgb(120,136,175)'); row.append(tp(a, big ? 1.9 : 1.25), i, tp(b, big ? 1.9 : 1.25)); row.append(el('span', 'n', best ? (best === par ? `joined in ${best}, the shortest there is` : `joined in ${best}, can be done in ${par}`) : big ? '' : `${par} pulls`)); row.setAttribute('aria-label', `Join ${name(a)} to ${name(b)}`); row.onclick = () => begin(k); return row;
}
function chooser() {
  const f = el('form', 'choose'), list = el('datalist'), ids = IDS.filter(open).sort((x, y) => bare(x).localeCompare(bare(y))), find = (t) => { t = t.trim().toLowerCase().replace(/’/g, '\'').replace(/^(the|a) /, ''); return t && (ids.find((x) => bare(x) === t) || ids.find((x) => bare(x).startsWith(t)) || ids.find((x) => bare(x).includes(t))); }; list.id = 'all'; for (const x of ids) { const o = el('option'); o.value = label(x); list.append(o); }
  const box = (t) => { const i = el('input'); i.setAttribute('list', 'all'); i.placeholder = t; i.setAttribute('aria-label', t); i.autocomplete = 'off'; i.spellcheck = false; return i; }, A = box('This'), B = box('to this'), go = el('button', 'pull', 'Join them'), say = el('p', 'say'); say.setAttribute('role', 'status');
  f.onsubmit = (e) => { e.preventDefault(); const a = find(A.value), b = find(B.value); if (!a || !b) { say.textContent = !A.value.trim() || !B.value.trim() ? 'Put something in both.' : `I haven’t got ${(a ? B : A).value.trim()}. There are ${ids.length} things to choose from, and they come up as you type.`; return; } if (a === b) { say.textContent = 'Those are the same thing, so you’ve done it already.'; return; } begin(a + '>' + b); }; f.append(A, B, go, list, say); return f;
}
function home() {
  G = null; $('#bar').className = ''; page.innerHTML = ''; page.id = 'page'; const h = el('div'); h.id = 'home'; page.style.padding = '0 0 90px'; const t = el('h1', 'tp'); t.append(tape('Yarn', 5)); t.setAttribute('aria-label', 'Yarn'); h.append(t);
  h.append(el('p', 'lead', 'You get two things with nothing in common. Join them up, one true connection at a time.'), el('p', 'lead', 'Whichever way you go, it reads as a story, and nobody may ever have told it before.'));
  const fresh = PAIRS.find((k) => !mem.best[k]) || PAIRS[0]; h.append(pairRow(fresh, true)); const go = el('button', 'pull', 'Start pulling'); go.style.marginTop = '16px'; go.onclick = () => begin(fresh); h.append(go);
  h.append(el('h2', '', 'Today’s yarn, the same for everyone')); h.append(pairRow(today())); h.append(el('h2', '', 'More yarns')); const left = PAIRS.filter((k) => k !== fresh && !mem.best[k]), done = PAIRS.filter((k) => k !== fresh && mem.best[k]), more = el('div'), show = (n) => { more.innerHTML = ''; left.slice(0, n).forEach((k) => more.append(pairRow(k))); if (left.length > n) { const b = el('button', 'link', `Show the other ${left.length - n}`); b.onclick = () => show(999); more.append(b); } }; show(8); h.append(more);
  h.append(el('h2', '', 'Or choose your own two')); h.append(chooser()); if (done.length) { h.append(el('h2', '', 'Joined')); done.forEach((k) => h.append(pairRow(k))); }
  const l = el('div', 'links'), any = el('button', '', 'Any two things'), tg = el('button', '', `See the whole tangle (${Object.keys(mem.seen).length} of ${TOTAL} threads found)`); any.onclick = () => begin(anyPair(Math.random, 3)); tg.onclick = () => showTangle(); l.append(any, tg); h.append(l); page.append(h); scrollTo(0, 0);
}

// ---- pulling ----
let G = null;
function begin(k) {
  const [a, b] = k.split('>'); G = { k, a, b, path: [a], d: away(b), over: false, undone: 0 }; G.par = G.d[a]; page.style.padding = ''; page.innerHTML = '<div id="run"></div>'; const bar = $('#bar'); bar.className = 'on'; bar.innerHTML = '<div></div>'; const back = el('button', 'back', 'Leave'); back.onclick = home; const how = el('span', 'how'); bar.firstChild.append(back, el('span', 'to', 'Get to'), tp(b, 1.25), how);
  const run = $('#run'), s = document.createElementNS(NS, 'svg'); s.id = 'wool'; run.append(s); addStep(a); ends(); scrollTo(0, 0); wool();
}
function prose(text, animate) { const p = el('p'); let n = 0; text.split(/(\*[^*]+\*)/).forEach((bit) => { const mark = bit[0] === '*' && bit.length > 1, host = mark ? el('b') : p; (mark ? bit.slice(1, -1) : bit).split(/(\s+)/).forEach((w) => { if (!animate || !w.trim()) return host.append(w); const s = el('span', '', w); s.style.animationDelay = 180 + n++ * 16 + 'ms'; host.append(s); }); if (mark) p.append(host); }); return p; }
function addStep(id, before) {
  const st = el('div', 'step'); st.dataset.id = id;
  if (before) { const p = prose(LINKS[before + '>' + id], !calm), look = el('a', 'look', 'Don’t believe me?'); look.href = 'https://en.wikipedia.org/w/index.php?search=' + encodeURIComponent(name(before).replace('the ', '') + ' ' + name(id).replace('the ', '')); look.target = '_blank'; look.rel = 'noopener'; p.append(' ', look); st.append(p); }
  const t = tp(id, 2, 'button'), i = G.path.length - 1; t.onclick = () => { if (!G.over && i < G.path.length - 1) unpick(i); }; st.append(t);
  if (before && id !== G.b) { const was = G.d[before], now = G.d[id]; st.append(el('span', 'heat', now === 1 ? 'one pull away' : now < was ? 'warmer' : now > was ? 'colder' : 'no nearer')); }
  $('#run').append(st); return st;
}
function ends() {
  $('.tail')?.remove(); const tail = el('div', 'tail'), here = G.path.at(-1), opts = next(here).filter((x) => !G.path.includes(x)).sort((x, y) => name(x).replace('the ', '').localeCompare(name(y).replace('the ', '')));
  tail.append(el('p', 'ask', opts.length ? G.path.length === 1 ? `Which of these could lead from ${name(here)} to ${name(G.b)}? Pull one.` : 'Pull another.' : 'There’s nothing left to pull here.')); const w = el('div', 'ends'); opts.forEach((o, i) => { const b = tp(o, 1.6, 'button'); b.style.animationDelay = (G.path.length > 1 ? 650 : 100) + i * Math.min(55, 420 / opts.length) + 'ms'; b.onclick = () => pull(o, b); w.append(b); }); tail.append(w);
  if (G.path.length > 1) { const u = el('button', 'link unpick', 'Unpick that one'); u.onclick = () => unpick(G.path.length - 2); tail.append(u); }
  $('#run').append(tail); const n = G.path.length - 1; $('#bar .how').textContent = n ? `${count(n, 'pull')}. Best is\u00a0${G.par}` : `Best is ${count(G.par, 'pull')}`;
}
function pull(id, btn) {
  if (G.over || G.busy) return; G.busy = true; const was = btn.getBoundingClientRect(), before = G.path.at(-1); G.path.push(id); mem.seen[pairKey(before, id)] = 1; save(); $('.tail').remove(); const st = addStep(id, before); if (id === G.b) finish(); else ends(); wool(true);
  const t = st.querySelector('.tp'), top = st.getBoundingClientRect().top + scrollY - $('#bar').offsetHeight - Math.min(110, innerHeight * 0.14); scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
  if (!calm) { const now = t.getBoundingClientRect(); t.animate([{ transform: `translate(${was.left - now.left}px, ${was.top - now.top}px) scale(.8)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.8,.3,1)' }); } setTimeout(() => { if (G) G.busy = false; }, calm ? 0 : 350); t.focus({ preventScroll: true });
}
function unpick(i) { if (G.over || G.busy) return; const steps = page.querySelectorAll('.step'); G.undone += G.path.length - 1 - i; G.path.length = i + 1; steps.forEach((s, j) => { if (j > i) s.remove(); }); ends(); wool(); const s = page.querySelectorAll('.step')[i]; scrollTo({ top: s.getBoundingClientRect().top + scrollY - $('#bar').offsetHeight - 60, behavior: calm ? 'auto' : 'smooth' }); s.querySelector('.tp').focus({ preventScroll: true }); }
const plain = (path) => `How ${name(path[0])} got to ${name(path.at(-1))}\n\n` + path.slice(1).map((x, i) => LINKS[path[i] + '>' + x].replace(/\*/g, '')).join('\n\n');
function shortest() { const p = [G.a]; while (p.at(-1) !== G.b) { const x = p.at(-1); p.push(next(x).find((y) => G.d[y] === G.d[x] - 1)); } return p; }
function finish() {
  G.over = true; const n = G.path.length - 1, first = !mem.best[G.k]; mem.best[G.k] = Math.min(mem.best[G.k] || 99, n); const meBefore = mem.done >= 5; if (first) mem.done++; save(); const most = G.par + 3, W = ways(G.a, G.b, most);
  const D = el('div', 'done'); D.append(el('h2', '', `That’s how ${name(G.a)} got to ${name(G.b)}`)); D.append(el('p', '', (n === G.par ? `You did it in ${n}, and there’s no shorter way.` : `You did it in ${n}. It can be done in ${G.par}.`) + ` There are ${W.toLocaleString('en-AU')} ways to do it in ${most} pulls or fewer, and every one of them is a different story. Yours is above. Every link in it has been checked, and where nobody’s sure, it says so.`));
  if (!meBefore && mem.done >= 5) D.append(el('p', '', 'By the way, something has been added to the tangle. It’s near the books.'));
  const l = el('div', 'links'); l.style.marginTop = '22px'; const nk = PAIRS.find((k) => !mem.best[k]), go = el('button', 'pull', nk ? `Next: ${name(nk.split('>')[0])} to ${name(nk.split('>')[1])}` : 'Any two things'); go.onclick = () => begin(nk || anyPair(Math.random)); l.append(go);
  const cp = el('button', '', 'Copy this yarn'); cp.onclick = async () => { const text = plain(G.path) + `\n\nmondayjeffrey.com/yarn`; try { await navigator.clipboard.writeText(text); cp.textContent = 'Copied'; } catch { const a = el('textarea'); a.value = text; a.style.cssText = 'width:100%;height:12em;font:16px Georgia;margin-top:12px'; D.append(a); a.select(); cp.textContent = 'Select and copy'; } setTimeout(() => { cp.textContent = 'Copy this yarn'; }, 2500); };
  const tg = el('button', '', 'See it in the tangle'), path = [...G.path]; tg.onclick = () => showTangle(path); l.append(cp, tg);
  if (n > G.par) { const sh = el('button', '', 'Show me a shortest way'); sh.onclick = () => { sh.remove(); const p = shortest(), box = el('div'); box.style.marginTop = '30px'; box.append(el('p', 'ask', p.map(name).join(', then ') + '.')); p.slice(1).forEach((x, i) => { mem.seen[pairKey(p[i], x)] = 1; box.append(prose(LINKS[p[i] + '>' + x])); }); save(); D.append(box); }; l.append(sh); }
  const h = el('button', '', 'All the yarns'); h.onclick = home; l.append(h); D.append(l); $('#run').append(D); $('#bar .how').textContent = `Joined in ${count(n, 'pull')}`;
}
// run the wool down the left, through each tape in turn
function wool(draw) {
  const run = $('#run'), s = $('#wool'); if (!run) return; s.innerHTML = ''; const box = (e) => { let x = 0, y = 0, n = e; while (n && n !== run) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; }, T = [...page.querySelectorAll('.step > .tp')].map(box); s.setAttribute('width', run.offsetWidth); s.setAttribute('height', run.offsetHeight); const X = -(innerWidth <= 600 ? 24 : 32);
  const stitch = (t, c) => { for (const x of [t.x + 5, t.x + t.w - 5]) strand(s, `M${x} ${t.y + 5}V${t.y + t.h - 5}`, c, 3); };
  T.forEach((t, i) => { const c = colour(G.d[G.path[i]], G.par); if (i) { const p = T[i - 1], y0 = p.y + p.h / 2, y1 = t.y + t.h / 2, H = y1 - y0, n = Math.max(1, Math.round(H / 110)); let d = `M${p.x + 5} ${y0}C${X * 0.4} ${y0} ${X} ${y0 + 6} ${X} ${y0 + 30}`, y = y0 + 30; const seg = (H - 60) / n; for (let j = 0; j < n; j++) { const b = (j + i) % 2 ? 7 : -7; d += `C${X + b} ${y + seg * 0.33} ${X + b} ${y + seg * 0.67} ${X} ${y + seg}`; y += seg; } d += `C${X} ${y1 - 6} ${X * 0.4} ${y1} ${t.x + 5} ${y1}`; strand(s, d, c, 7, draw && i === T.length - 1); } });
  T.forEach((t, i) => stitch(t, colour(G.d[G.path[i]], G.par)));
  // the loose ends you could pull
  if (!G.over && T.length) { const t = T.at(-1), ax = t.x + t.w * 0.5, ay = t.y + t.h; for (const e of page.querySelectorAll('.ends .tp')) { const b = box(e), bx = b.x + b.w / 2, p = document.createElementNS(NS, 'path'), my = (b.y - ay) * 0.55; p.setAttribute('d', `M${ax} ${ay - 3}C${ax} ${ay + my} ${bx} ${b.y - my} ${bx} ${b.y + 4}`); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'rgba(205,216,240,.28)'); p.setAttribute('stroke-width', 2); s.prepend(p); } }
}
addEventListener('resize', () => { if (G) wool(); }); new ResizeObserver(() => { if (G) wool(); }).observe(page);
function showTangle(path) { tangle({ THINGS, LINKS, IDS: IDS.filter(open), seen: mem.seen, pairKey, path, total: TOTAL, prose, tp, open }); }
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#tangle').className) $('#tangle').className = ''; });
window.YARN = { get G() { return G; }, begin, pull: (id) => { const b = [...document.querySelectorAll('.ends .tp')].find((x) => x.getAttribute('aria-label') === name(id)); b?.click(); return !!b; }, shortest, ways, away, today, home, PAIRS, mem };
home();
