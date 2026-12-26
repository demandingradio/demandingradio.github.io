// The line-up on a phone: starts everything and runs each frame: the picture and your fingers on it, talking, going through lines and movements one
// at a time, and writing notes. The people are the game's own, stood in a room by people.js and stage.js.
import * as THREE from '/carriage/vendor/three.module.js';
import { best, phrases } from '/carriage/js/talk.js';
import { buildStage, LINE, stationZ } from './stage.js';
import { makePeople } from './people.js';
import { linesOf, fits, when, changes, clock, place, asked, KIND, TRIGGER, parseLine } from './lines.js';
import { movesOf } from './moves.js';
import { makeNotes, copied } from './phone-notes.js';
import { drawMoment, esc, cap, plain } from './phone-moment.js';

const $ = (id) => document.getElementById(id), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), N = (n) => n.toLocaleString('en-AU'), WHO3 = ['june', 'odile', 'tad'], PLACE = 'lineup_place', DRAFT = 'lineup_draft', EDIT = 'lineup_edit';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* full, or private: the notes say so for themselves */ } };
const was = read(PLACE) || {};                          // where you were when you last had this open
let toastT = 0; const toast = (t, ms = 2600) => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), ms); };
const trouble = (t) => { $('wait').innerHTML = `<span>${esc(t)}<br><br><button onclick="location.reload()">Try again</button></span>`; document.body.classList.add('loading'); document.body.classList.remove('form', 'nopic'); };

// ---------- the picture ----------
const canvas = $('gl'); let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { trouble('This browser can\'t draw in 3D, which the page needs even for the words.'); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, 0.05, 60); scene.add(cam); let sharp = Math.min(devicePixelRatio || 1, 2);
const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw3d(); };
const draw3d = () => { if (people && people.all.length) renderer.render(scene, cam); };
canvas.addEventListener('webglcontextlost', () => toast('The phone took the picture away for a moment. If it doesn\'t come back, reload the page: your notes are safe.', 6000));

// ---------- the moment, as their lines see it ----------
const moment = { hour: 10, weather: 'fair', day: 1, tunnel: false, juneWithYou: false, chatty: false, ...was.moment, you: new Set(was.moment ? was.moment.you : []) };
const P = { x: 4, z: stationZ(0), mode: 'walk', seat: null, eye: 1.6 }, view = { at: 'whole', az: 0, el: 0.06, dist: 3.3, focus: new THREE.Vector3(LINE, 0.95, stationZ(0)) };
let cur = null, speed = 1, tab = was.tab || 'talk', size = was.size ?? 2, remark = null, ready = false; const spot = was.spot || {}, F = { kind: was.kind || 'beat', find: '', only: '' };
const stage = buildStage(scene, renderer, WHO3.length), people = makePeople({ scene, renderer, cam, P, stage, moment, only: WHO3.slice(1), sound: () => null, onTalk: () => { dirty = true; }, onSaid });
const notes = makeNotes({ onChange: () => { dirty = true; }, onTrouble: (t) => { if (t && !full) toast('This browser won\'t keep your notes (it\'s full, or private). Copy them out before you close the page.', 9000); full = t; } }); let full = false, dirty = false;
new ResizeObserver(resize).observe(canvas); resize();
const keep = () => write(PLACE, { who: cur ? cur.id : was.who, tab, size, kind: F.kind, spot, moment: { ...moment, you: [...moment.you] }, each: ready ? Object.fromEntries(people.all.map((o) => [o.id, { fixed: !!o.fixed, place: o.place, act: o.act, company: [...o.company] }])) : was.each });

// ---------- who you're looking at ----------
function select(one) {
  if (!one || one === cur) return; if (run) stop(); const t = people.talking(); if (t) t.self.end(true); remark = null;
  if (cur) { if (cur.forward) cur.forward = false; if (!cur.home() || cur.me.x !== LINE) cur.plan([{ go: { kind: 'stand' } }]); }
  cur = one; look('whole', true); view.focus.copy(focusOf(cur)); cam.position.copy(away()); $('panel').scrollTop = 0; keep(); draw();
}
function standBy() { P.x = cur.me.x + 1.35 * Math.cos(view.az); P.z = cur.me.z + 1.35 * Math.sin(view.az); }

// ---------- the view ----------
const VIEWS = { whole: [0, 0.06, 3.1], face: [0, 0.02, 0.85], hands: [0, 0.12, 1.3], feet: [0.5, 0.2, 1.35], side: [Math.PI / 2, 0.05, 2.7], back: [Math.PI, 0.08, 2.5], talk: [0, 0.03, 1.35] }, v3 = new THREE.Vector3(), dir = new THREE.Vector3();
function look(at, still) {
  const [az, el, d] = VIEWS[at]; Object.assign(view, { at, az, el, dist: d }); if (!cur) return; if (cur.me.pose === 'lie' && at === 'whole') view.el = 0.65; standBy();
  if (!still && (at === 'side' || at === 'back') && cur.home() && !cur.forward) { const rest = [cur.step, ...cur.queue].filter(Boolean); cur.forward = true; cur.plan([{ go: cur.goal }, ...rest]); } strip();        // (then on with what they were at)
}
function focusOf(one) {
  const m = one.me, tall = (one.W.scale ? one.W.scale[1] : 1) * (one.W.size || 1); if (view.at === 'face' || view.at === 'talk') { one.person.matrices(); one.person.bones.Head.getWorldPosition(v3); v3.y += view.at === 'talk' ? -0.1 : 0.07; return v3; }
  const seat = m.pose === 'seat', lie = m.pose === 'lie'; return v3.set(m.x - (lie ? 0.8 : 0), lie ? 0.7 : view.at === 'hands' ? (seat ? 0.8 + m.y : tall) : view.at === 'feet' ? 0.25 : seat ? 0.75 + m.y * 0.6 : 0.92 * tall, m.z);
}
const away = () => { const c = Math.cos(view.el); v3.copy(view.focus).addScaledVector(dir.set(c * Math.cos(view.az), Math.sin(view.el), c * Math.sin(view.az)), view.dist * Math.max(1, 0.72 / cam.aspect)); return v3.set(clamp(v3.x, -2.45, 6.85), clamp(v3.y, 0.12, 3.25), clamp(v3.z, stage.zB + 0.2, stage.zA - 0.2)); };
function placeCamera(dt) {
  view.focus.lerp(focusOf(cur), 1 - Math.exp(-9 * dt)); cam.position.lerp(away(), 1 - Math.exp(-11 * dt)); cam.lookAt(view.focus);
  const m = cur.me, dx = cam.position.x - m.x, dz = cam.position.z - m.z, d = Math.hypot(dx, dz) || 1, near = Math.min(d, 1.35); P.x = m.x + dx / d * near; P.z = m.z + dz / d * near; cam.updateMatrixWorld();
}
// nobody else is drawn between you and the one you're looking at
const seg = new THREE.Line3(), near3 = new THREE.Vector3(), at3 = new THREE.Vector3();
function outOfTheWay() {
  seg.start.copy(cam.position).setY(0); seg.end.copy(view.focus).setY(0);
  for (const o of people.all) { let hide = false; if (o !== cur) { at3.set(o.me.x, 0, o.me.z); const t = seg.closestPointToPointParameter(at3, true); seg.at(t, near3); hide = near3.distanceTo(at3) < 0.25 + 0.4 * t && t < 0.93 || at3.distanceTo(seg.start) < 0.7; } if (hide) { o.aside = true; o.person.group.visible = false; } else if (o.aside) { o.aside = false; o.person.group.visible = true; } }
}
// a finger looks round them, two bring them closer, a tap on somebody else chooses them (or goes on, while they talk)
const fingers = new Map(); let far = 0, apart = 0; const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
canvas.addEventListener('pointerdown', (e) => { if (document.activeElement) document.activeElement.blur(); if (!fingers.size) far = 0; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch { /* gone already */ } if (fingers.size === 2) { apart = gap(); far = 99; } });
canvas.addEventListener('pointermove', (e) => { const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; far += Math.abs(dx) + Math.abs(dy);
  if (fingers.size === 2) { const g = gap(); if (g > 10 && apart > 10) view.dist = clamp(view.dist * apart / g, 0.35, 7); apart = g; } else if (far > 7) { view.az += dx * 0.008; view.el = clamp(view.el + dy * 0.006, -0.45, 1.35); } });
const lift = (e, tapped) => { if (!fingers.delete(e.pointerId) || fingers.size || !tapped || far > 7) return; if (cur && cur.talking() && !run) { onward(); return; } const o = under(e); if (o) select(o); };
canvas.addEventListener('pointerup', (e) => lift(e, true)); canvas.addEventListener('pointercancel', (e) => lift(e, false)); canvas.addEventListener('wheel', (e) => { view.dist = clamp(view.dist * Math.exp(clamp(e.deltaY, -120, 120) * 0.0011), 0.35, 7); }, { passive: true });
const ray = new THREE.Raycaster(); function under(e) { const r = canvas.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam); let b = null, bd = 1e9; for (const o of people.all) if (!o.aside) for (const y of [0.4, 0.9, 1.4]) { v3.set(o.me.x, y, o.me.z); if (ray.ray.distanceToPoint(v3) < 0.32) { const d = v3.distanceTo(cam.position); if (d < bd) { bd = d; b = o; } } } return b; }
const SPEEDS = [[1, 'Speed: normal'], [0.5, 'Speed: half'], [0.2, 'Speed: slow'], [0, 'Frozen']], SIZES = ['0px', '24dvh', '36dvh', '54dvh'];
function strip() {
  $('views').innerHTML = [['whole', 'Whole'], ['face', 'Face'], ['hands', 'Hands'], ['feet', 'Feet'], ['side', 'Side'], ['back', 'Behind']].map(([k, l]) => `<button data-view="${k}" class="${view.at === k ? 'on' : ''}">${l}</button>`).join('') + `<button data-speed="1" class="${speed === 1 ? '' : 'on'}">${SPEEDS.find((s) => s[0] === speed)[1]}</button><button data-light="1" class="${stage.asTrain ? 'on' : ''}">Train light</button>`;
}
$('strip').onclick = (e) => { const d = e.target.dataset, x = $('views').scrollLeft; if (d.size) { size = clamp(size + +d.size, 0, 3); sized(); keep(); return; } if (d.view) look(d.view); else if (d.speed) speed = SPEEDS[(SPEEDS.findIndex((s) => s[0] === speed) + 1) % 4][0]; else if (d.light) stage.light(!stage.asTrain); strip(); $('views').scrollLeft = x; };
function sized() { document.documentElement.style.setProperty('--pic', SIZES[size]); document.body.classList.toggle('nopic', !size); for (const b of document.querySelectorAll('[data-size]')) b.disabled = clamp(size + +b.dataset.size, 0, 3) === size; }

// ---------- going through things one at a time ----------
// run: { type: 'line' | 'move', list, i, shown (seconds), over }: what's being gone through, and where in it
let run = null, idleT = 0, auto = false; const running = () => run && run.list[run.i];
function begin(type, listed, i) { if (run && run.type !== type) stop(true); const t = people.talking(); if (t && !run) t.self.end(true); remark = null; run = { type, list: listed, i, shown: 0, over: false }; show(type === 'line' ? 'lines' : 'moves'); go(); }
function go() {
  const it = running(); if (!it) { stop(); return; } idleT = 0; run.shown = 0; run.over = false;
  if (run.type === 'line') { if (!['talk', 'face'].includes(view.at)) look('talk'); cur.play(it, () => {}); cur.unhold(); spot[cur.id] = it.key; keep(); }        // (getting to the line may have moved their story on: that's put back at once)
  else { if (view.at === 'talk') look('whole'); if (it.row) { moment.hour = (it.row[0] + 0.05) % 24; people.syncAll(); } if (it.act) cur.setMoment(cur.place, it.act); cur.plan(it.plan(cur)); if (it.alone) look('whole'); }
  draw(); if (run && run.type === 'line' && tab === 'lines') $('panel').scrollTop = 0;
}
function next(by) { if (!run) return; if (by > 0 && run.type === 'line') notes.mark(cur.id, 'lines', running().key); const i = run.i + by; if (i < 0) return; if (i >= run.list.length) { toast('That\'s the end of these.'); stop(); return; } run.i = i; go(); }
function stop(quiet) {
  const old = run; run = null; auto = false; awake(); if (!old) return;
  if (old.type === 'line') { cur.hold(); if (cur.talking()) cur.self.end(true); cur.box.hush(); cur.unhold(); } else { const stay = old.list[old.i] && old.list[old.i].stay; cur.halt(); if (!stay && !cur.home()) cur.plan([{ go: { kind: 'stand' } }]); }
  if (!quiet) draw();
}
// (while it goes on by itself the phone is asked to keep its screen lit)
let lit = null; async function awake() { try { if (auto && !lit) { lit = await navigator.wakeLock.request('screen'); lit.addEventListener('release', () => { lit = null; }); if (!auto) lit.release(); } else if (!auto && lit) lit.release(); } catch { lit = null; } }
function stepOn(dt) {
  if (!run) return; const it = running(); run.shown += dt; idleT += dt;
  if (run.type === 'line') {
    if (run.shown > 1.6) notes.mark(cur.id, 'lines', it.key);
    if (it.kind === 'bark') { if (!run.over && idleT > 1.6 + it.text.length * 0.045) { run.over = true; idleT = 0; } }
    else { const T = cur.talking() && cur.box.on; if (!T) run.over = true; else if (T.state !== 'read') idleT = 0; else if (T.i < T.lines.length - 1) { if (idleT > 0.6 + T.lines[T.i].text.length * 0.036) { idleT = 0; cur.box.next(); } } else if (!run.over && idleT > 0.8 + T.lines[T.i].text.length * 0.036) { run.over = true; idleT = 0; } }
    if (run.over && auto && idleT > 0.5) next(1);
  } else if (!run.over && !cur.busy()) { run.over = true; idleT = 0; notes.mark(cur.id, 'moves', it.key); dirty = true; } else if (run.over && auto && idleT > 0.5) next(1);
}

// ---------- talking to them, as in the game ----------
function talkTo() { if (!cur || people.talking() && !run) return; if (run) stop(true); remark = null; cur.halt(); cur.unhold(); cur.person.face.talking = false; look('talk'); cur.begin(); draw(); }
const onward = () => { const T = cur.box.on; if (T && !T.menu) cur.box.next(); };
$('boxes').addEventListener('click', (e) => { if (!cur || !cur.talking()) return; const li = e.target.closest('li'); if (li) { if (cur.box.on.menu) cur.box.choose([...li.parentNode.children].indexOf(li)); } else onward(); });
// (as more is said, the newest stays in sight: from the top of what they've just said, but always with something you could say to it)
function newest() { if (tab !== 'talk') return; const p = $('panel'), l = [...$('boxes').querySelectorAll('.on .now .said')].pop(), li = $('boxes').querySelector('.on li'), down = (e) => { let y = 0; for (; e && e !== p; e = e.offsetParent) y += e.offsetTop; return y; }; if (l) p.scrollTop = Math.max(down(l) - 10, li ? down(li) + li.offsetHeight + 24 - p.clientHeight : 0); }
new MutationObserver(newest).observe($('boxes'), { childList: true, subtree: true });
const lately = {};
function inPassing(trigger) {
  const S = { ...cur.snapshot(), ...(trigger === 'invite' ? { to: cur.place } : {}) }, l = lately[cur.id] ||= { last: null, ids: new Set(), today: (id) => l.ids.has(id) }, e = best(cur.lines.bark, S, l, (q) => q.trigger === trigger && (cur.me.pose !== 'lie' || trigger === 'wake'));
  if (!e) { toast(`${cur.name} has nothing to say for that at this moment.`); return; } l.ids.add(e.id); const it = cur.items.find((q) => q.entry === e); people.passing(cur, it); remark = it; notes.mark(cur.id, 'lines', it.key); draw();
}
function onSaid(one, it) { if (it && !run) notes.mark(one.id, 'lines', it.key); }

// ---------- the leaves ----------
const TABS = { talk: 'Talk', lines: 'Lines', moves: 'Moves', moment: 'Moment', notes: 'Notes' }; let drawn = '';
$('tabs').innerHTML = Object.entries(TABS).map(([k, l]) => `<button data-tab="${k}">${l}</button>`).join('');
$('tabs').onclick = (e) => { const t = e.target.dataset.tab; if (!t) return; if (t === 'lines' && tab === 'lines' && run) stop(); else if (t === 'talk' && run) stop(true); show(t); };
function show(t) { if ($('panel').contains(document.activeElement)) document.activeElement.blur(); if (t !== tab) $('panel').scrollTop = 0; tab = t; keep(); draw(); if (t === 'talk' && cur && cur.talking()) newest(); }
const words = (text) => phrases(text).map((p) => p.html).join('');
const lineText = (it) => it.say.map((s) => { const l = parseLine(s); return `<p>${words(l.text)}${l.tag ? ` <span class="tag">${esc(l.tag)}</span>` : ''}</p>`; }).join('');
function draw() {
  dirty = false; if (!cur) return; const talking = cur.talking() && !run, T = talking && cur.box.on;
  $('people').innerHTML = WHO3.map((id) => { const o = people.of(id); return `<button data-who="${id}" class="${o === cur ? 'on' : ''}" ${o ? '' : 'disabled'}>${id === 'june' ? 'June' : cap(id)}</button>`; }).join('');
  for (const k of Object.keys(TABS)) $(k).hidden = k !== tab; for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === tab); document.body.classList.toggle('form', tab === 'moment' || tab === 'notes');
  if (tab === 'talk') idle(talking); else if (tab === 'lines') lines(); else if (tab === 'moves') moves(); else if (tab === 'notes') theNotes(); else if (drawn !== 'moment' + cur.id) drawMoment($('moment'), app); drawn = tab + cur.id;
  const it = running(), B = $('bar'), runs = it && (run.type === 'line' ? tab === 'lines' : tab === 'moves'); B.hidden = !(runs || talking && tab === 'talk'); barWas = '';
  if (runs) B.innerHTML = `<button data-do="stop">${run.type === 'line' ? 'List' : 'Stop'}</button><button data-do="back" ${run.i ? '' : 'disabled'}>‹ Back</button><button data-do="again">Again</button><button data-do="on" class="main">Next ›</button>`; else if (T) talkBar();
}
let barWas = ''; function talkBar() { const T = cur && cur.talking() && !run && cur.box.on; if (!T || tab !== 'talk') return; const k = T.menu ? (T.menu.some((m) => m.leave) ? 'menu' : 'must') : T.state === 'pause' ? 'pause' : 'on'; if (k === barWas) return; barWas = k; $('bar').hidden = k === 'menu'; $('bar').innerHTML = `<button data-do="leave">Stop talking</button>${k === 'must' ? '' : `<button data-do="go" class="main" ${k === 'on' ? '' : 'disabled'}>Go on ›</button>`}`; newest(); }
$('bar').onclick = (e) => { const d = e.target.dataset.do; if (d === 'back') next(-1); else if (d === 'on') next(1); else if (d === 'again') go(); else if (d === 'stop') stop(); else if (d === 'go') onward(); else if (d === 'leave') { cur.self.end(true); draw(); } };
$('people').onclick = (e) => { const o = people.of(e.target.dataset.who); if (o) select(o); };

const count = (k, S) => cur.items.filter((it) => it.kind === k && !it.depth && it.way === 1 && fits(it, S) && (k !== 'beat' || !cur.mem.seen[it.entry.id]));
// (one of the cast moves their story on only once in a day)
const waits = (it) => cur.id !== 'june' && it.entry.stage > cur.mem.stage && cur.mem.stageDay === moment.day;
function idle(talking) {
  const el = $('talkIdle'); el.hidden = talking; $('boxes').hidden = !talking; if (talking) return; const S = cur.snapshot(), ripe = count('beat', S), b = ripe.filter((it) => !waits(it)).length, kinds = Object.entries(TRIGGER).filter(([k]) => cur.lines.bark.some((q) => q.trigger === k));
  el.innerHTML = `<button id="talkNow" class="main big">Talk to ${esc(cur.name)}</button>${remark ? `<div class="remark"><small>In passing, ${esc(TRIGGER[remark.trigger] || '')}</small>${remark.say.map((s) => words(parseLine(s).text)).join(' ')}</div>` : ''}
    <p><b>${clock(moment.hour)}</b> on <b>day ${moment.day}</b>, <b>${esc(place(cur.place))}</b>, ${esc(plain(cur.act))}.<br>Story: <b>${cur.mem.outcome ? 'ended, ' + esc(plain(cur.mem.outcome)) : cur.mem.stage ? 'step ' + cur.mem.stage : 'not begun'}</b>. Closeness: <b>${Math.round(cur.mem.close)}</b>.</p>
    <p class="dim">For this moment they have ${count('greet', S).length} greetings and ${count('topic', S).length} questions${b ? `, and ${b === 1 ? 'a step' : b + ' steps'} of their story to tell` : ''}.${ripe.length && !b ? ' The next step of their story waits for another day.' : ''}</p><div class="row two"><button id="toMoment">Change the moment</button></div>
    <select id="passing" aria-label="Something said in passing"><option value="">Hear something said in passing…</option>${kinds.map(([k, l]) => `<option value="${k}">${esc(cap(l))}</option>`).join('')}</select>`;
  $('talkNow').onclick = talkTo; $('toMoment').onclick = () => show('moment'); $('passing').onchange = (e) => { const v = e.target.value; e.target.value = ''; if (v) inPassing(v); };
}
// ---------- Lines: a list, or the one you're at ----------
let listed = [], upTo = 0; const listFor = () => { const find = F.find.trim().toLowerCase(), S = F.only === 'fits' ? cur.snapshot() : null; return cur.items.filter((it) => (F.kind === 'all' || it.kind === F.kind) && (!find || it.low.includes(find)) && (F.only !== 'new' || !notes.done(cur.id, 'lines', it.key)) && (F.only !== 'noted' || notes.about(cur.id, it.key)) && (!S || fits(it, S))); };
const short = (it) => { const w = it.entry.when || {}, p = [].concat(w.place || [])[0], a = [].concat(w.act || [])[0]; return [p && cap(place(p)), a && plain(a), w.stage !== undefined && 'step ' + (typeof w.stage === 'number' ? w.stage : (w.stage.min ?? '0') + (w.stage.max === undefined ? '+' : '–' + w.stage.max)), w.weather && [].concat(w.weather).join('/'), it.trigger && TRIGGER[it.trigger]].filter(Boolean).join(' · '); };
function lines() {
  const it = run && run.type === 'line' && running(); $('card').hidden = !it; $('list').hidden = !!it; if (it) { card(it); return; }
  const kinds = [['beat', 'Their story'], ['topic', 'You can ask'], ['greet', 'Greetings'], ['bark', 'In passing']].map(([k, l]) => { const a = cur.items.filter((q) => q.kind === k); return `<button data-kind="${k}" class="${F.kind === k ? 'on' : ''}">${l}<small>${N(a.filter((q) => notes.done(cur.id, 'lines', q.key)).length)} of ${N(a.length)} heard</small></button>`; }).join('');
  if (drawn !== 'lines' + cur.id || !$('rows')) { $('list').innerHTML = `<div class="kinds" id="kindsOf"></div><div class="row two"><select id="fOnly" aria-label="Which of them"><option value="">All of them</option><option value="new">Not heard yet</option><option value="fits">Fit this moment</option><option value="noted">With a note</option></select></div><input type="search" id="fFind" placeholder="Find words" aria-label="Find words in what they say"><div style="height:10px"></div><button id="carryOn" class="main big"></button><div id="rows"></div>`;
    $('fOnly').value = F.only; $('fFind').value = F.find; let t = 0; $('fOnly').onchange = (e) => { F.only = e.target.value; rows(); }; $('fFind').oninput = (e) => { F.find = e.target.value; clearTimeout(t); t = setTimeout(rows, 220); }; }
  $('fOnly').value = F.only; if (document.activeElement !== $('fFind')) $('fFind').value = F.find;
  $('kindsOf').innerHTML = kinds; $('kindsOf').onclick = (e) => { const b = e.target.closest('[data-kind]'); if (b) { F.kind = b.dataset.kind; keep(); draw(); } }; rows();
}
let rowsOf = '';
function rows() {
  const same = [cur.id, F.kind, F.find, F.only].join('|'), to = same === rowsOf ? upTo : 0, p = $('panel'), top = p.scrollTop; rowsOf = same;        // (the same list again: you stay where you'd got to in it)
  listed = listFor(); upTo = 0; $('rows').innerHTML = ''; more(); while (upTo < Math.min(to, listed.length)) more(); if (to) p.scrollTop = top; let from = listed.findIndex((q) => q.key === spot[cur.id]); const fresh = (q) => !notes.done(cur.id, 'lines', q.key); let i = listed.findIndex((q, k) => k > from && fresh(q)); if (i < 0) i = listed.findIndex(fresh); const heard = listed.some((q) => !fresh(q)); if (i < 0) i = 0;
  const b = $('carryOn'); b.disabled = !listed.length; b.textContent = !listed.length ? 'Nothing here for that' : heard ? `Carry on from line ${N(i + 1)} of ${N(listed.length)}` : `Start at the first of ${N(listed.length)}`; b.onclick = () => begin('line', listed, i);
}
function more() {
  const to = Math.min(listed.length, upTo + 80), h = []; for (let i = upTo; i < to; i++) { const it = listed[i], deep = Math.min(3, it.depth + (it.way > 1 ? 1 : 0)); h.push(`<button class="line${deep ? ' deep' : ''}${notes.done(cur.id, 'lines', it.key) ? ' done' : ''}${notes.about(cur.id, it.key) ? ' flagged' : ''}" style="--deep:${deep}" data-line="${i}"><i class="dot"></i><span>${it.ask && it.way === 1 ? `<span class="ask">${esc(it.ask)}</span>` : ''}<span class="t">${esc(it.text)}</span>${!it.depth && it.way === 1 && short(it) ? `<small>${esc(short(it))}</small>` : it.way > 1 ? '<small>another way of saying it</small>' : ''}</span></button>`); }
  $('rows').insertAdjacentHTML('beforeend', h.join('')); upTo = to;
}
$('panel').addEventListener('scroll', () => { const p = $('panel'); if (tab === 'lines' && !run && upTo && upTo < listed.length && p.scrollTop + p.clientHeight > p.scrollHeight - 900) more(); }, { passive: true });
$('list').addEventListener('click', (e) => { const b = e.target.closest('[data-line]'); if (b) begin('line', listed, +b.dataset.line); });
let cardOpen = false;
function card(it) {
  const w = when(it.entry.when), own = it.depth ? when(it.node.when) : [], ch = changes(it.node), noted = notes.about(cur.id, it.key);
  $('card').innerHTML = `<p class="where">${KIND[it.kind]}${it.trigger ? ', ' + esc(TRIGGER[it.trigger]) : ''} · ${N(run.i + 1)} of ${N(run.list.length)}${it.ways > 1 ? ` · way ${it.way} of ${it.ways}` : ''}${noted ? ' · ✎ noted' : ''}</p>${it.depth && it.before ? `<p class="dim">They'd said: ${esc(parseLine(it.before).text.slice(0, 220))}</p>` : ''}${it.ask ? `<p class="you">You: ${words(it.ask)}</p>` : ''}<div class="said">${lineText(it)}</div>
    <label class="tick"><input type="checkbox" id="auto" ${auto ? 'checked' : ''}><span>Keep going by itself</span></label><details ${cardOpen ? 'open' : ''}><summary>When it comes up</summary><ul>${[...w, ...own.map((s) => 'this answer: ' + s)].map((s) => `<li>${esc(s)}</li>`).join('') || '<li>any time</li>'}${ch.length ? `<li>then: ${esc(ch.join('; '))}</li>` : ''}</ul></details>`;
  $('auto').onchange = (e) => { auto = e.target.checked; idleT = 0; awake(); }; $('card').querySelector('details').ontoggle = (e) => { cardOpen = e.target.open; };
}
// ---------- Moves ----------
function moves() {
  const now = run && run.type === 'move' && running(), groups = []; cur.steps.forEach((s, i) => { let g = groups[groups.length - 1]; if (!g || g.name !== s.group) groups.push(g = { name: s.group, steps: [] }); g.steps.push([s, i]); });
  if (drawn !== 'moves' + cur.id) $('moves').innerHTML = groups.map((g) => `<h2>${esc(g.name)}</h2>` + g.steps.map(([s, i]) => `<button class="step" data-step="${i}"><i class="dot"></i><span>${esc(s.name)}${s.sub ? `<small>${esc(s.sub)}</small>` : ''}</span></button>`).join('')).join('') + '<p class="dim" style="margin-top:12px">Gold means you\'ve seen it. After something from their own day they stay there, so you can go to Talk and talk to them about it.</p>';
  for (const b of $('moves').querySelectorAll('.step')) { const s = cur.steps[+b.dataset.step], on = now === s; b.classList.toggle('done', notes.done(cur.id, 'moves', s.key)); b.classList.toggle('flagged', notes.about(cur.id, s.key)); if (on && !b.classList.contains('now')) { const r = b.getBoundingClientRect(), p = $('panel').getBoundingClientRect(); if (r.top < p.top || r.bottom > p.bottom) b.scrollIntoView({ block: 'center' }); } b.classList.toggle('now', on); }
}
$('moves').onclick = (e) => { const b = e.target.closest('[data-step]'); if (b) begin('move', cur.steps, +b.dataset.step); };
// ---------- Notes ----------
// editing: the notes being changed just now, id -> the words so far (kept, so that nothing pressed meanwhile can lose them)
let byHand = null, handed = []; const editing = read(EDIT) || {}, edits = () => write(EDIT, Object.keys(editing).length ? editing : null);
const letGo = () => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); };
function theNotes() {
  if ($('notes').contains(document.activeElement) && document.activeElement.tagName === 'TEXTAREA') return; const list = notes.all(), fresh = notes.fresh(), gone = notes.removed(), last = $('byHand') ? $('byHand').scrollTop : 0;
  $('notes').innerHTML = `${list.length ? `<button id="copyNew" class="main big">${fresh.length ? `Copy ${fresh.length === list.length ? (fresh.length === 1 ? 'my note' : `my ${fresh.length} notes`) : fresh.length === 1 ? 'the 1 new note' : `the ${fresh.length} new notes`}` : `Copy all ${list.length} again`}</button><p class="dim">${full ? '<b>This browser isn\'t keeping your notes.</b> Copy them out before you close the page.' : 'Then paste them into our chat. Until you do, they\'re only in this browser on this phone, and an iPhone may clear them if you don\'t open this page for a week. Copy them the same day.'}</p><div class="row two">${fresh.length && fresh.length < list.length ? `<button id="copyAll">Copy all ${list.length}</button>` : ''}${navigator.share ? '<button id="share">Send them another way</button>' : ''}</div>` : '<p>No notes yet. Press <b>✎ Note</b> at the top whenever something strikes you: it remembers who, which line and what moment.</p>'}
    ${byHand ? '<p>This browser won\'t copy for you. Hold a finger on these words, then Select all, then Copy:</p><textarea id="byHand" readonly></textarea><button id="handed" style="margin-bottom:10px">I\'ve copied them</button>' : ''}${gone.length ? `<button id="undo" style="margin-bottom:10px">Put back the ${gone.length > 1 ? 'last ' : ''}note you removed</button>` : ''}
    ${list.slice().reverse().map((n) => `<div class="noteItem" data-id="${esc(n.id)}">${n.id in editing ? `<textarea rows="4" aria-label="The note's words">${esc(editing[n.id])}</textarea>` : `<p>${n.text ? esc(n.text) : '<i>(marked, no words)</i>'}</p>`}<small class="dim">${esc(n.name || 'All three')} · ${esc(n.kind)}${n.sent ? ' · copied' : ''}<br>${esc(n.now ? `"${n.now.slice(0, 110)}${n.now.length > 110 ? '…' : ''}"` : n.doing)}</small><div class="row">${n.id in editing ? '<button data-n="save" class="main">Save</button><button data-n="leave">Leave it as it was</button>' : `${n.key || n.step ? '<button data-n="go">Show me</button>' : ''}<button data-n="edit">Change</button><button data-n="gone">Remove</button>`}</div></div>`).join('')}`;
  if (byHand) { $('byHand').value = byHand; $('byHand').scrollTop = last; $('handed').onclick = () => { letGo(); byHand = null; notes.markSent(handed); draw(); }; } if ($('copyNew')) $('copyNew').onclick = () => copy(fresh.length ? fresh : list); if ($('copyAll')) $('copyAll').onclick = () => copy(list); if ($('undo')) $('undo').onclick = () => { letGo(); byHand = null; notes.putBack(gone[0].id); draw(); };
  if ($('share')) $('share').onclick = async () => { const l = fresh.length ? fresh : list; try { await navigator.share({ text: copied(l, people.all, notes) }); notes.markSent(l); } catch (e) { if (e.name !== 'AbortError') toast('That didn\'t work. Try Copy.'); } };
}
async function copy(list) {
  letGo();
  const t = copied(list, people.all, notes); let ok = false; byHand = null; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); a.setSelectionRange(0, t.length); try { ok = document.execCommand('copy'); } catch { /* no */ } a.remove(); }
  if (ok) { notes.markSent(list); toast('Copied. Now paste them into our chat.', 4000); } else { byHand = t; handed = list; } draw();
}
$('notes').addEventListener('click', (e) => {
  const k = e.target.dataset.n, box = e.target.closest('.noteItem'); if (!k || !box) return; const n = notes.get(box.dataset.id); if (!n) return; letGo(); if (k === 'go') { revisit(n); return; }
  if (k === 'gone') { byHand = null; notes.remove(n.id); } else if (k === 'edit') editing[n.id] = n.text; else if (k === 'save') { byHand = null; const t = editing[n.id]; delete editing[n.id]; notes.change(n.id, { text: t.trim() }); } else if (k === 'leave') delete editing[n.id];
  edits(); draw(); if (k === 'edit') { const t = $('notes').querySelector(`[data-id="${CSS.escape(n.id)}"] textarea`); t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
});
$('notes').addEventListener('input', (e) => { const box = e.target.closest('.noteItem'); if (box && box.dataset.id in editing) { editing[box.dataset.id] = e.target.value; edits(); } });
function revisit(n) { const one = people.of(n.who || n.seenOn); if (!one) return; select(one); if (n.key) { const i = one.items.findIndex((q) => q.key === n.key); if (i >= 0) { F.kind = one.items[i].kind; F.find = F.only = ''; const l = listFor(); begin('line', l, l.indexOf(one.items[i])); return; } } if (n.step && one.stepOf.has(n.step)) begin('move', one.steps, one.steps.findIndex((s) => s.key === n.step)); }

// ---------- writing a note ----------
let draft = null; const KINDS = ['Words', 'Movement', 'Looks', 'Idea', 'Other'];
function openNote() {
  if (draft || !cur) return; const it = run ? (run.type === 'line' ? running() : null) : cur.talking() ? cur.saying : remark, T = cur.talking() && !run && cur.box.on, move = run && run.type === 'move' ? running() : null, now = it ? it.text : T && T.lines[T.i] ? T.lines[T.i].text : null;
  draft = { id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7), at: new Date().toISOString(), who: cur.id, name: cur.name, kind: now ? 'Words' : move ? 'Movement' : 'Other', doing: move ? `${move.group}: ${move.name}` : T ? 'talking to them, as in the game' : cur.home() ? 'standing in the line' : 'at: ' + (cur.goal.seat || cur.goal.kind), step: move ? move.key : null, key: it ? it.key : null, lineKind: it ? it.kind : null, now,
    moment: { hour: +moment.hour.toFixed(2), weather: moment.weather, day: moment.day, tunnel: moment.tunnel, you: [...moment.you], place: cur.place, act: cur.act, with: [...cur.company], close: Math.round(cur.mem.close), stage: cur.mem.stage, outcome: cur.mem.outcome || null }, clip: cur.person.currentName, view: document.body.classList.contains('nopic') ? 'words only' : view.at, speed, text: '', all: false };
  write(DRAFT, draft); noteForm(); $('words').focus();
}
function noteForm() { $('about').innerHTML = `About <b>${esc(draft.name)}</b>${draft.now ? `, saying "${esc(draft.now)}"` : ', ' + esc(draft.doing)}`; $('kinds').innerHTML = KINDS.map((k) => `<button type="button" data-kind="${k}" class="${k === draft.kind ? 'on' : ''}">${k}</button>`).join(''); $('words').value = draft.text; $('noteAll').checked = !!draft.all; $('note').hidden = $('shade').hidden = false; }
// (another copy of the page may have a half-written note of its own under DRAFT: that one is left alone)
function closeNote(save) {
  if (!draft) return; const d = draft; draft = null; $('note').hidden = $('shade').hidden = true; letGo(); const left = read(DRAFT); if (left && left.id === d.id) write(DRAFT, null); if (!save) return; delete d.all; byHand = null; d.text = $('words').value.trim(); if ($('noteAll').checked) { d.seenOn = d.who; d.who = null; d.name = null; }
  if (notes.add(d)) toast(d.text ? 'Noted.' : 'Marked.'); else toast('This browser isn\'t keeping it: copy your notes out before you close the page.', 7000); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); draw();
}
$('note').onsubmit = (e) => { e.preventDefault(); closeNote(true); }; $('noteNo').onclick = () => { if (!$('words').value.trim() || confirm('Throw this note away?')) closeNote(false); }; $('noteBtn').onclick = openNote; $('words').oninput = () => { draft.text = $('words').value; write(DRAFT, draft); }; $('noteAll').onchange = (e) => { draft.all = e.target.checked; write(DRAFT, draft); };
$('shade').onpointerdown = letGo;        // (so nothing behind the note can be pressed by mistake: a tap there only puts the keyboard away)
$('kinds').onclick = (e) => { const k = e.target.dataset.kind; if (!k) return; draft.kind = k; write(DRAFT, draft); for (const b of $('kinds').children) b.classList.toggle('on', b.dataset.kind === k); };

// ---------- each frame ----------
const app = { people, notes, moment, view, stage, look, select, begin, stop, next, talkTo, inPassing, show, toast, keep, openNote, copied: () => copied(notes.all(), people.all, notes), get cur() { return cur; }, get run() { return run; }, get tab() { return tab; }, get ready() { return ready; }, get sharp() { return sharp; }, running };
window.LINEUP = { app, renderer, scene, cam, P }; let last = 0, slow = 0, seen = 0;
function frame(ms) {
  requestAnimationFrame(frame); const gone = last ? (ms - last) / 1000 : 0.016, real = clamp(gone, 0.0001, 0.05); last = ms; if (!cur) return;
  people.update(real * (run && run.type === 'line' || cur.talking() ? speed || 1 : speed)); if (!draft && !(run && run.type === 'line' && tab !== 'lines')) stepOn(real * (speed || (run && run.type === 'line' ? 1 : 0))); placeCamera(real); const shown = canvas.clientHeight > 0;
  if (shown) { outOfTheWay(); stage.follow(view.focus); renderer.render(scene, cam); if (gone < 0.5) { slow += gone; if (++seen === 60) { if (slow / 60 > 0.04 && sharp > 1) { sharp = Math.max(1, sharp * 0.8); resize(); } slow = seen = 0; } } }
  if (cur.talking() && !run) talkBar(); if (dirty && !draft) { const t = $('panel').scrollTop, same = tab; draw(); if (same === tab && !(tab === 'talk' && cur.talking())) $('panel').scrollTop = t; }
}
window.lineupStarted = true; requestAnimationFrame(frame); sized(); addEventListener('pagehide', () => { notes.flush(); keep(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { notes.flush(); if (cur) keep(); } else { awake(); sharp = Math.min(devicePixelRatio || 1, 2); slow = seen = last = 0; resize(); } });        // (the picture gets another chance to be sharp)
people.load((one) => {
  movesOf(one); linesOf(one); one.asks = asked(one); stage.label(one.i, one.name, one.role); if (one.id === 'june') one.save = () => write('carriage_june', one.mem); $('wait').textContent = `They're coming in… ${people.all.length} of ${WHO3.length}`;
}).then((failed) => {
  if (failed.length || people.all.length < WHO3.length) { trouble('Not everybody came in. Is the phone online?'); return; } for (const id of ['cast', 'june']) $('boxes').append($(id));            // (the game's talk boxes are moved into the page)
  for (const o of people.all) { const s = (was.each || {})[o.id]; if (!s) continue; if (s.fixed) { o.fixed = true; o.setMoment(s.place, s.act); } o.company = new Set(s.company); }
  ready = true; document.body.classList.remove('loading'); const t = tab; select(people.of(was.who) || people.all[0]); show(TABS[t] ? t : 'talk'); strip();
  const d = read(DRAFT); if (d && d.id) { draft = d; noteForm(); toast('You were in the middle of this note.'); }
}).catch((e) => { console.error(e); trouble('Something didn\'t load. Is the phone online?'); });
