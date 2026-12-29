// Carriage: everybody's suitcase. Each stands in its owner's room; E opens it in front of you: what's packed is laid in one half, and what you've looked at goes over into the
// other. If they're there and awake they'd rather you didn't; if they're asleep, a bell or a bag of coins will wake them; and anybody whose room it is may come in. What you find
// gives you something to say to them (topics), and being caught is remembered (greets), both added to their own lines when they come aboard. What's in them is
// ../people/cases.json, made by carriage-dev/cases/build.mjs from a file for each person; the models are case-things.js, and the papers shown-cards.js.
// main.js: place(cam) after the camera's put, step(dt) each frame; use.js: key, mouse, on, help. What you've found is kept with everything else between you (mem.seen):
// <id>_case_<item>, <id>_case_open, <id>_case_caught. Your own trunk's isn't kept.
import * as THREE from '../vendor/three.module.js';
import { bits, kitShape, kitGlass, M4 } from './kit-things.js';
import './kit-last.js';
import { pack } from './case-things.js';
import { CARDS } from './shown-cards.js';
import { DAYS } from './cast-day.js';
import { carFront } from './train-measure.js';
import { setLayer, L_HAND } from './layers.js';
import { holds } from './talk.js';
import { settings } from './settings.js';
const { box, cyl, ball, ring, at, DULL, WOOD, GLAZE, STEEL, BRASS } = bits, PI = Math.PI, H = PI / 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = (k) => k * k * (3 - 2 * k);
const col = new THREE.Color(), shade = (c, k) => '#' + col.set(c).lerp(new THREE.Color(k < 0 ? 0x000000 : 0xffffff), Math.abs(k)).getHexString();

// ---------- where each one stands: [car, x, metres back, turned], standing up on its long side; and the room it's in: [from, to] ----------
const WIDE = 0.38, LONG = 0.52;                 // one half of an open case, inside
const XK = -1.34, X1 = 1.3;                    // the corridor wall; the window side's
function homes() {
  const out = {}, put = {}, spot = (id, k, u0, u1, x, us, r = 0) => { const n = put[k + ' ' + u0] = (put[k + ' ' + u0] ?? -1) + 1; out[id] = { k, x, u: us[Math.min(n, us.length - 1)], r, room: [u0, u1] }; };
  for (const [id, rows] of Object.entries(DAYS)) {
    if (id === 'june' || id === 'jules') continue;
    const s = rows.map((r) => r[4] && r[3] === 'sleeping' && r[4].lie).find(Boolean) || rows.map((r) => r[4] && r[4].lie).find(Boolean); if (!s) continue; const [k, , , u] = s;
    if (k === 3) { const i = Math.floor((u - 1.5) / 2), a = 1.5 + i * 2; spot(id, k, a, a + 2, 1.0, [a + 0.2, a + 0.42]); }
    else if (k <= 8) { const i = Math.floor((u - 1.5) / 2.5), a = 1.5 + i * 2.5; spot(id, k, a, a + 2.5, 0.97, [a + 0.2, a + 0.42]); }
    else if (u < 11.5) spot(id, k, 1.5, 11.5, 0.98, [11.34, 11.12, 10.9]); else spot(id, k, 11.5, 21.5, 0.98, [11.68, 11.9, 12.12]);
  }
  out.jules = { k: 2, x: 0.57, u: 13.2, r: H, room: null };           // (down in the hold, with everybody else's)
  return out;
}

// ---------- shut: as it stands in the room (0.5 long, about 0.36 high), and what it's made of when it's open ----------
const SOFT = /holdall|kitbag|rucksack|carpetbag/;
const plump = (w, h, d, r = 0.05) => {
  const g = new THREE.BoxGeometry(w, h, d, 16, 12, 12), p = g.attributes.position; r = Math.min(r, w / 2, h / 2, d / 2);
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], c = [w / 2 - r, h / 2 - r, d / 2 - r].map((m, j) => clamp(v[j], -m, m)), e = v.map((q, j) => q - c[j]), l = Math.hypot(...e) || 1; p.setXYZ(i, ...c.map((q, j) => q + e[j] / l * r)); }
  g.computeVertexNormals(); return g;
};
function shut(L) {
  const c = L.color, t = L.trim, w = 0.5, h = L.kind === 'trunk' ? 0.4 : 0.34, d = L.kind === 'trunk' ? 0.21 : 0.17, P = [], tag = [[box(0.045, 0.07, 0.003), M4(0.09, h - 0.03, d / 2 + 0.006, { rz: 0.16 }), 0xe6d6ae, DULL], [cyl(0.0012, 0.0012, 0.05, 5), M4(0.072, h + 0.018, d / 2 + 0.002, { rz: 0.9 }), 0x5a4630, DULL]];
  if (L.kind === 'kitbag') return [[cyl(0.115, 0.12, 0.5, 26), M4(0, 0.118, 0, { rz: H }), c, DULL], [cyl(0.119, 0.119, 0.035, 26), M4(-0.18, 0.118, 0, { rz: H }), t, DULL], [cyl(0.02, 0.1, 0.05, 20), M4(0.27, 0.118, 0, { rz: -H }), shade(c, -0.12), DULL], [ring(0.036, 0.006), M4(0.29, 0.118, 0, { r: H }), t, DULL], [box(0.3, 0.006, 0.028), M4(-0.02, 0.238, 0), t, DULL], ...at(tag, 0.12, -0.12, 0.03)];
  if (L.kind === 'rucksack') return [[plump(0.34, 0.42, 0.2, 0.08), M4(0, 0.21), c, DULL], [plump(0.24, 0.17, 0.08, 0.035), M4(0, 0.13, 0.12), shade(c, 0.07), DULL], [plump(0.35, 0.1, 0.23, 0.045), M4(0, 0.4, 0.015), shade(c, -0.1), DULL], ...[-1, 1].flatMap((s) => [[box(0.022, 0.2, 0.006), M4(s * 0.09, 0.32, 0.128, { rx: 0.1 }), t, WOOD], [box(0.028, 0.02, 0.01), M4(s * 0.09, 0.25, 0.137), 0xb08a4a, BRASS]]), [ring(0.03, 0.006, PI), M4(0, 0.445, -0.04), t, DULL], ...at(tag, 0.05, 0.02, 0.06)];
  if (SOFT.test(L.kind)) {
    P.push([plump(w, h * 0.82, d + 0.03, 0.065), M4(0, h * 0.41), c, DULL], [box(w * 0.72, 0.006, 0.012), M4(0, h * 0.82, 0), 0xb08a4a, BRASS]);
    if (L.kind === 'carpetbag') { for (let i = 0; i < 10; i++) P.push([cyl(0.024, 0.024, 0.004, 6), M4(-0.17 + (i % 5) * 0.085, 0.085 + Math.floor(i / 5) * 0.105, d / 2 + 0.0145, { rx: H }), i % 2 ? t : shade(c, 0.3), DULL]); P.push([box(w * 0.8, 0.018, 0.05), M4(0, h * 0.82, 0), t, WOOD]); }
    else for (const s of [-1, 1]) P.push([box(0.028, h * 0.8, d + 0.037), M4(s * 0.12, h * 0.41), t, WOOD]);
    for (const s of [-1, 1]) P.push([ring(0.075, 0.008, PI), M4(0, h * 0.8, s * 0.035, { rx: s * 0.18, s: [1, 1, 1] }), t, WOOD]); return [...P, ...at(tag, 0.02, -0.05, 0.026)];
  }
  if (L.kind === 'box') return [[box(0.44, 0.3, 0.26), M4(0, 0.15), c, DULL], [box(0.442, 0.302, 0.03), M4(0, 0.15), 0xb89a5a, WOOD], [box(0.1, 0.06, 0.002), M4(0.1, 0.17, 0.131), 0xe6d6ae, DULL]];
  P.push([plump(w, h, d, 0.022), M4(0, h / 2), c, WOOD], [box(w + 0.003, 0.006, 0.003), M4(0, h / 2, d * 0.18), shade(c, -0.4), DULL], [box(w * 0.98, h + 0.002, 0.004), M4(0, h / 2, d * 0.18), shade(c, -0.4), DULL]);
  for (const x of [-1, 1]) for (const y of [0, 1]) P.push([plump(0.052, 0.052, d + 0.006, 0.018), M4(x * (w / 2 - 0.0235), y ? h - 0.0235 : 0.0235), t, WOOD]);
  if (L.kind === 'trunk') { for (const x of [-0.13, 0.13]) P.push([box(0.03, h + 0.008, d + 0.008), M4(x, h / 2), t, WOOD]); P.push([box(0.05, 0.05, 0.006), M4(0, h * 0.6, d / 2 + 0.003), 0xb08a4a, BRASS]); for (const s of [-1, 1]) P.push([ring(0.04, 0.007, PI), M4(s * (w / 2 + 0.002), h * 0.6, 0, { r: H, rz: 0 }), t, WOOD]); }
  else { P.push([ring(0.045, 0.008, PI), M4(0, h - 0.002, 0, { s: [1.15, 0.62, 1] }), t, WOOD]); for (const x of [-0.15, 0.15]) P.push([box(0.036, 0.02, 0.03), M4(x, h + 0.001, 0.02), 0xc8a860, BRASS]); }
  if (L.worn > 0.4) for (let i = 0; i < 9; i++) P.push([box(0.03 + (i * 7 % 5) * 0.012, 0.0022, 0.0012), M4(-0.2 + (i * 37 % 41) / 100, 0.04 + (i * 53 % 27) / 100, d / 2 + 0.0002, { rz: Math.sin(i * 9) * 1.2 }), shade(c, 0.28), DULL]);
  return [...P, ...tag];
}
const LININGS = ['#7c6a58', '#5e6b62', '#6b5a66', '#8a7350', '#54616e', '#7a5550'];        // (the paper or cloth inside: each has one, by its colours)
// one half of it, open on its back: x from the hinge outwards, the long way along z. The lid has a pocket across it, the other straps
function half(L, lid) {
  const s = SOFT.test(L.kind), w = WIDE, l = LONG, d = lid ? 0.05 : L.kind === 'trunk' ? 0.13 : 0.085, c = L.color, t = L.trim, wall = s ? 0.02 : 0.008, lining = LININGS[Math.abs([...c + t].reduce((n, q) => n * 31 + q.charCodeAt(0) | 0, 7)) % LININGS.length], P = [];
  const wallOf = (a, b, m) => P.push([s ? plump(a, d, b, 0.0099) : box(a, d, b), m, c, s ? DULL : WOOD]);
  P.push([box(w + wall * 2, 0.008, l + wall * 2), M4(w / 2, -0.004), c, DULL], [box(w, 0.002, l), M4(w / 2, 0.001), lining, DULL]);
  wallOf(w + wall * 2, wall, M4(w / 2, d / 2, -l / 2 - wall / 2)); wallOf(w + wall * 2, wall, M4(w / 2, d / 2, l / 2 + wall / 2)); wallOf(wall, l, M4(-wall / 2, d / 2)); wallOf(wall, l, M4(w + wall / 2, d / 2));
  for (const [a, b, x, z] of [[w, 0.0016, w / 2, -l / 2 + 0.0008], [w, 0.0016, w / 2, l / 2 - 0.0008], [0.0016, l, 0.0008, 0], [0.0016, l, w - 0.0008, 0]]) P.push([box(a, d - 0.004, b), M4(x, d / 2 - 0.002, z), shade(lining, -0.1), DULL]);
  if (!s && L.kind !== 'box') { for (const x of [0, 1]) for (const z of [-1, 1]) P.push([plump(0.05, d + 0.006, 0.05, 0.012), M4(x ? w + 0.006 : -0.006, d / 2 - 0.004, z * (l / 2 + 0.006)), t, WOOD]); P.push([box(w + wall * 2 + 0.002, 0.004, wall + 0.002), M4(w / 2, d, -l / 2 - wall / 2), 0xb08a4a, BRASS], [box(w + wall * 2 + 0.002, 0.004, wall + 0.002), M4(w / 2, d, l / 2 + wall / 2), 0xb08a4a, BRASS], [box(wall + 0.002, 0.004, l), M4(w + wall / 2, d, 0), 0xb08a4a, BRASS]); }
  // the lining's pattern: a small sprig, in rows
  for (let i = 0; i < 91; i++) { const x = 0.022 + (i % 7) * 0.056 + (Math.floor(i / 7) % 2) * 0.03, z = -l / 2 + 0.03 + Math.floor(i / 7) * 0.0385; if (x < w - 0.01) P.push([cyl(0.0032, 0.0032, 0.0006, 5), M4(x, 0.0022, z, { r: i }), shade(lining, i % 2 ? -0.3 : 0.34), DULL], ...[0, 1, 2].map((q) => [cyl(0.0021, 0.0021, 0.0006, 5), M4(x + Math.cos(q * 2.1 + i) * 0.0062, 0.0022, z + Math.sin(q * 2.1 + i) * 0.0062), shade(lining, 0.16), DULL])); }
  if (lid) { P.push([plump(0.17, 0.008, l - 0.02, 0.004), M4(w - 0.09, 0.005), shade(lining, -0.14), DULL]); for (let i = 0; i < 23; i++) P.push([box(0.007, 0.007, 0.009), M4(w - 0.176, 0.008, -l / 2 + 0.03 + i * 0.0216), shade(lining, -0.28), DULL]); }
  return P;
}

// the papers are everybody's (shown-cards.js), but a sheet of paper here is a sheet of paper, and a bill or a catalogue says what it says
const PAPERS = { ...CARDS, print: { w: 0.165, h: 0.113, gloss: 0.35, draw(g, w, h) { g.fillStyle = '#efeade'; g.fillRect(0, 0, w, h); } }, paper: { ...CARDS.page, h: 0.19 }, billoffare: { ...CARDS.printed, w: 0.14, h: 0.19 } };

// ---------- where everything lies: the lowest place it will go, the big things first ----------
const CELL = 0.02;
function settle(things) {
  const nx = Math.round(WIDE / CELL), nz = Math.round(LONG / CELL), top = new Float32Array(nx * nz), byId = Object.fromEntries(things.map((t) => [t.id, t]));
  for (const t of things) t.over = t.under && byId[t.under] ? byId[t.under] : null;
  const pile = (t) => { const kids = things.filter((q) => q.over === t).flatMap(pile); return [...kids, t]; };
  const groups = things.filter((t) => !t.over).map((t) => { const g = pile(t); return { g, w: Math.max(...g.map((q) => q.w)), d: Math.max(...g.map((q) => q.d)), h: g.reduce((n, q) => n + q.h, 0) }; }).sort((a, b) => b.w * b.d - a.w * a.d);
  for (const G of groups) {
    let best = null;
    for (const turned of [0, 1]) {
      const w = Math.min(WIDE, turned ? G.d : G.w), d = Math.min(LONG, turned ? G.w : G.d), a = Math.min(nx, Math.ceil((w - 0.004) / CELL)), b = Math.min(nz, Math.ceil((d - 0.004) / CELL));
      for (let x = 0; x + a <= nx; x++) for (let z = 0; z + b <= nz; z++) {
        let h = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) h = Math.max(h, top[(x + i) * nz + z + j]);
        const score = h * 10 + turned * (G.g.some((q) => PAPERS[q.thing]) ? 0.4 : 0.02) + (x + z * 0.6) * 0.0012; if (!best || score < best.score) best = { score, h, x, z, a, b, turned };
      }
    }
    let y = best.h; for (const t of G.g) { t.at = [(best.x + best.a / 2) * CELL, y, (best.z + best.b / 2) * CELL - LONG / 2]; t.turned = best.turned; y += t.h + 0.001; }
    for (let i = 0; i < best.a; i++) for (let j = 0; j < best.b; j++) top[(best.x + i) * nz + best.z + j] = best.h + G.h; G.best = best;
  }
  // (whatever room is left over is left all round)
  const mid = (lo, n, all) => (all - Math.max(...groups.map((G) => G.best[lo] + G.best[n])) - Math.min(...groups.map((G) => G.best[lo]))) / 2 * CELL, dx = mid('x', 'a', nx), dz = mid('z', 'b', nz); for (const t of things) { t.at[0] += dx; t.at[2] += dz; }
}

// A: { scene, cam, P, use, cast, june, say, snd, day, tunnel, help }
export function makeCases(A) {
  const HOME = homes(), group = new THREE.Group(), shutOf = {}, k0 = { v: 0 }; group.name = 'cases'; A.scene.add(group);
  let data = null, open = null, k = 0, spread = 0, held = null, hot = null, noise = 0, told = '', heard = 0, closing = false, turn = [0, 0], who = null, blocked = 0, count = 0;
  // (lit a little of itself, for a case is opened in a corner and the lamp's behind you)
  const stuff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  stuff.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float shine = vColor.a; float roughnessFactor = shine < 0.5 ? mix(0.98, 0.1, shine * 2.0) : mix(0.62, 0.12, shine * 2.0 - 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = step(0.5, shine) * 0.8;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * mix(0.1, 0.06, step(0.5, shine));');
  };

  // ---------- the words on the screen ----------
  const st = document.head.appendChild(document.createElement('style')), el = (id) => { const e = document.createElement('div'); e.id = id; document.body.appendChild(e); return e; };
  st.textContent = `#caseLine { position: fixed; left: 50%; bottom: 9vh; transform: translateX(-50%); width: min(680px, 84vw); text-align: center; z-index: 6; pointer-events: none; opacity: 0; transition: opacity .25s; color: #f6eedd; font: 19px/1.45 Georgia, serif; text-shadow: 0 1px 3px #000, 0 0 14px rgba(0,0,0,.9); padding: 10px 40px 12px; background: radial-gradient(closest-side, rgba(8,6,4,.72), rgba(8,6,4,.5) 60%, transparent); }
#caseLine.on { opacity: 1; } #caseLine b { display: block; font-weight: normal; letter-spacing: .06em; color: #e8cf9a; font-size: 17px; margin-bottom: 3px; } #caseLine i { color: #d8ccb4; }
#caseHand { position: fixed; width: 14px; height: 14px; margin: -2px 0 0 -2px; z-index: 7; pointer-events: none; display: none; background: conic-gradient(from 135deg at 2px 2px, #fff 0 45deg, transparent 0); filter: drop-shadow(0 0 1px #000) drop-shadow(0 1px 2px rgba(0,0,0,.6)); }
#caseHand.on { display: block; } .searching #dot, .searching #prompt { visibility: hidden; } .talking #caseLine { opacity: 0; }`;
  const line = el('caseLine'), hand = el('caseHand'), cur = { x: 0, y: 0 };
  function tell(name, text = '', aside = '') { const t = name + '|' + text + aside; if (t === told) return; told = t; line.classList.toggle('on', !!(name || text)); if (!name && !text) return; line.textContent = ''; if (name) line.appendChild(document.createElement('b')).textContent = name; line.append(text); if (aside) { if (text) line.appendChild(document.createElement('br')); line.appendChild(document.createElement('i')).textContent = aside; } }

  // ---------- standing about the train ----------
  const solids = [];
  function stand(id, D, h) {
    const g = kitShape(shut(D.look)), m = new THREE.Mesh(g, stuff), z = carFront(h.k) - h.u; m.position.set(h.x, h.y || 0, z); m.rotation.y = h.r; m.castShadow = m.receiveShadow = true; m.userData.keep = true; group.add(m);
    shutOf[id] = { m, k: h.k, id, h, z }; if (!h.y) solids.push(h.r ? [h.x - 0.1, z - 0.27, h.x + 0.1, z + 0.27] : [h.x - 0.27, z - 0.1, h.x + 0.27, z + 0.1]);
    const hit = A.use().hitBox(h.k, h.x, (h.y || 0) + 0.2, z, 0.56, 0.42, 0.24, h.r);
    A.use().act(hit, () => (open || !data ? null : nameOf(id)), () => tryIt(id), 1.9);
  }
  const person = (id) => (id === 'june' ? A.june() : A.cast() && A.cast().of(id)), tidy = (t) => (t ? `the case marked \u201c${t}\u201d` : 'the case');
  const nameOf = (id) => (id === 'june' ? 'open June\u2019s case' : `open ${tidy(data[id].look.tag)}`);
  fetch(new URL('../people/cases.json', import.meta.url)).then((r) => r.json()).then((d) => { data = d; }).catch((e) => console.warn('no luggage:', e));
  // what they've to say about it goes in with everything else they say
  const taught = new Set();
  function teach(id) {
    const p = person(id), D = data[id]; if (!p || !D || taught.has(id)) return; const L = p.lines; if (!L) return; taught.add(id);
    for (const t of D.topics) L.topic.push({ kind: 'topic', id: `${id}_case_t_${t.id}`, ask: t.ask, when: { ...(t.when || {}), seen: [...t.needs.map((n) => `${id}_case_${n}`), ...[(t.when && t.when.seen) || []].flat()] }, prio: 7, close: t.close, once: true, reply: t.reply, choices: t.choices });
    D.after.forEach((s, i) => L.greet.push({ kind: 'greet', id: `${id}_case_after_${i}`, when: { later: `${id}_case_caught`, unseen: `${id}_case_after_${i}` }, boost: 6, say: s }));
  }

  // ---------- whose room it is, and who's in it ----------
  const inRoom = (p, h) => !!(p && p.me && h.room && p.person.group.visible && p.me.x > XK - 0.1 && (() => { const u = carFront(h.k) - p.me.z; return u > h.room[0] - 0.05 && u < h.room[1] + 0.05; })());
  const asleep = (p) => p.me.pose === 'lie' && (p.me.asleep || p.id === 'june');
  const others = (id) => Object.keys(HOME).filter((o) => o !== id && HOME[o].k === HOME[id].k && HOME[o].room && HOME[id].room && HOME[o].room[0] === HOME[id].room[0]);
  const speak = (p, say, node) => p.address(Array.isArray(say) ? say : [say], node);
  const marks = (p) => (p ? p.mem.seen : null), mark = (p, key) => { const s = marks(p); if (s && s[key] === undefined) { s[key] = p.id === 'june' ? p.mem.day : [A.day(), A.day()]; return true; } return false; };
  function tryIt(id) {
    if (open || !data) return; const D = data[id]; if (id !== 'you') teach(id); const h = HOME[id], p = person(id); if (A.talking()) return;
    if (id !== 'you' && p && inRoom(p, h) && !asleep(p) && D.no.length) { speak(p, D.no[(blocked++) % D.no.length]); return; }
    begin(id);
  }

  // ---------- opening it ----------
  const root = new THREE.Group(), base = new THREE.Group(), lidG = new THREE.Group(), glassM = kitGlass(); root.add(base, lidG); root.visible = false; A.scene.add(root);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ color: 0x050403, transparent: true, opacity: 0, depthWrite: false })); veil.position.z = -0.42; const rig = new THREE.Group(); rig.add(veil); rig.visible = false; A.scene.add(rig); setLayer(rig, L_HAND);
  function paper(i, P) {
    const c = document.createElement('canvas'), px = 760 / Math.max(P.w, P.h) * (P.open ? 1.4 : 1); c.width = Math.round(P.w * px); c.height = Math.round(P.h * px); const g = c.getContext('2d'), q = c.width / (P.open ? 1920 : 900); g.setTransform(q, 0, 0, q, 0, 0);
    P.draw(g, c.width / q, c.height / q, i.text ? [i.text].flat().join('\n').split('\n') : [], i); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (i.fill) i.fill().then((cv) => { if (!cv) return; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0, c.width, c.height); t.needsUpdate = true; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(P.w, P.h), new THREE.MeshStandardMaterial({ map: t, color: 0xc4bfb6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.15, roughness: P.gloss || 0.92 })), G = new THREE.Group(); m.rotation.x = -H; m.position.y = P.open ? 0.0075 : 0.0022; G.add(m);
    const b = new THREE.Mesh(box(P.w, P.open ? 0.007 : 0.0016, P.h), new THREE.MeshStandardMaterial({ color: P.open ? P.cover : 0xd8cdb2, roughness: 0.9 })); b.position.y = P.open ? 0.0035 : 0.001; G.add(b); return { g: G, w: P.w, d: P.h, h: P.open ? 0.009 : 0.003, flat: true, drop: () => { t.dispose(); m.geometry.dispose(); m.material.dispose(); b.geometry.dispose(); b.material.dispose(); } };
  }
  function solid(i) {
    const s = kitShape(pack(i.thing, i.color, i)); s.computeBoundingBox(); const b = s.boundingBox.clone(); if (s.clear) { s.clear.computeBoundingBox(); b.union(s.clear.boundingBox); } const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), G = new THREE.Group();
    for (const [q, m] of [[s, stuff], [s.clear, glassM]]) if (q) { const o = new THREE.Mesh(q, m); o.position.set(-c.x, -b.min.y, -c.z); o.receiveShadow = m === stuff; G.add(o); }
    return { g: G, w: z.x, d: z.z, h: z.y, flat: z.y < 0.012, drop: () => { s.dispose(); if (s.clear) s.clear.dispose(); } };
  }
  const halves = [];
  function begin(id) {
    const D = data[id], p = person(id), S = p ? p.snapshot() : { day: A.day(), seen: {}, flag: () => false }, here = [...(A.prints ? A.prints(id).map((q) => ({ id: 'print' + q.id, thing: 'print', name: 'The photograph you took', say: 'Laid flat, on top, where it won\u2019t bend.', fill: q.get })) : []), ...D.items.filter((i) => holds(i.when, S))]; clear();
    open = { id, D, p, h: HOME[id], things: here.map((i) => ({ ...i, ...(PAPERS[i.thing] ? paper(i, PAPERS[i.thing]) : solid(i)), aside: 0, up: 0, seen: false })), looked: 0 };
    settle(open.things);
    for (const [g, lid] of [[base, false], [lidG, true]]) { const s = kitShape(half(D.look, lid)), m = new THREE.Mesh(s, stuff); m.receiveShadow = true; if (lid) m.scale.x = -1; g.add(m); halves.push(s); }
    for (const t of open.things) { root.add(t.g); t.g.rotation.y = t.turned ? H : 0; t.g.traverse((o) => { if (o.isMesh) o.userData.thing = t; }); }
    setLayer(root, L_HAND); k = 0; spread = 0; held = hot = null; noise = 0; heard = 0; closing = false; count = 0; cur.x = innerWidth * 0.62; cur.y = innerHeight * 0.55; told = '';
    who = id === 'you' ? [] : [id, ...others(id)]; open.first = p ? mark(p, `${id}_case_open`) : false; A.use().fx.play('locker'); document.body.classList.add('searching'); A.help();
  }
  function clear() { for (const g of [base, lidG]) for (const m of [...g.children]) g.remove(m); for (const s of halves) s.dispose(); halves.length = 0; if (open) for (const t of open.things) { root.remove(t.g); t.drop(); } }
  function close() { if (!open || closing) return; closing = true; held = null; tell(''); hand.classList.remove('on'); A.use().fx.play('locker'); A.help(); }
  function gone() { clear(); open = null; root.visible = rig.visible = false; closing = false; document.body.classList.remove('searching'); for (const s in shutOf) shutOf[s].m.visible = true; A.help(); }

  // ---------- taking things out ----------
  function lift(t) {
    held = t; turn = [0, 0]; A.use().fx.play(PAPERS[t.thing] ? 'paper' : /tin|jar|bottle|coin|key|bell|spoon|mug|razor|clock|medal/i.test(t.thing) ? 'clink' : 'cloth'); tell(t.name, t.say); A.help();
    if (!t.seen) { t.seen = true; open.looked++; const { p, id } = open; if (p) { mark(p, `${id}_case_${t.id}`); p.address(null, t.tells ? { set: { [t.tells]: true } } : {}); } }
    if (t.loud) { ring1(t); noise += 1; } else noise += 0.07;
  }
  function ring1(t) { const s = A.snd(); if (!s) return; const c = s.a, o = c.currentTime, bell = /bell|clock|key|whistle|spoon/.test(t.thing); for (let i = 0; i < (bell ? 3 : 7); i++) for (const f of bell ? [2100, 3370, 5210] : [3100 + i * 170, 4700 - i * 120]) { const v = c.createOscillator(), g = c.createGain(), w = o + i * (bell ? 0.09 : 0.035) + 0.05; v.frequency.value = f; g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(bell ? 0.05 : 0.022, w + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, w + (bell ? 0.9 : 0.16)); v.connect(g).connect(s.master); v.start(w); v.stop(w + 1); } }
  function lay() { if (!held) return; held.aside = 1; held = null; tell(''); A.use().fx.play('cloth'); A.help(); if (open.looked === open.things.length && !open.all) { open.all = true; tell('', 'That\u2019s everything.', 'Q to pack it all away again'); } }
  // (nothing comes out from under what's still on top of it)
  const free = (t) => !t.aside && !(t.over && !t.over.aside);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); ray.layers.set(L_HAND);
  function point() { ndc.set(cur.x / innerWidth * 2 - 1, 1 - cur.y / innerHeight * 2); ray.setFromCamera(ndc, A.cam); const h = ray.intersectObjects(open.things.filter((t) => t !== held).map((t) => t.g), true)[0], t = h && h.object.userData.thing; return t && (free(t) || t.aside) ? t : t && t.over && !t.aside ? t.over : null; }
  function click() { if (!open || closing || spread < 0.95) return; if (held) { lay(); return; } const t = point(); if (t) lift(t); }
  addEventListener('mousedown', (e) => { if (open && !e.button && document.pointerLockElement && !A.talking()) click(); });
  function mouse(e) { if (!open) return false; if (A.talking()) return false; if (held) { turn[0] = clamp(turn[0] + e.movementX * 0.006 * settings.mouse, -1.9, 1.9); turn[1] = clamp(turn[1] + e.movementY * 0.006 * settings.mouse, -1.1, 1.1); } else { cur.x = clamp(cur.x + e.movementX * settings.mouse, 0, innerWidth); cur.y = clamp(cur.y + e.movementY * settings.mouse, 0, innerHeight); } return true; }
  function key(e) {
    if (!open) return false; if (e.code === 'Escape') return false; e.preventDefault(); if (e.repeat) return true; const c = e.code;
    if (c === 'KeyQ' || c === 'Backspace' || c === 'Tab') { if (held && c !== 'KeyQ') lay(); else close(); }
    else if (c === 'KeyE' || c === 'Enter' || c === 'Space') { if (held) lay(); else { const t = point(); if (t) lift(t); else close(); } }
    else if (/^Arrow|^Key[WASD]$/.test(c) && !held) { const list = open.things.filter(free); if (list.length) { const i = list.indexOf(hot); hot = list[(i + (/Left|Up|KeyA|KeyW/.test(c) ? -1 : 1) + list.length) % list.length]; const v = hot.g.getWorldPosition(new THREE.Vector3()).project(A.cam); cur.x = (v.x + 1) / 2 * innerWidth; cur.y = (1 - v.y) / 2 * innerHeight; } }
    return true;
  }
  const help = () => (!open ? null : closing ? '' : held ? '<b>mouse</b> turn it over &nbsp; <b>E</b> lay it aside &nbsp; <b>Q</b> put it all back' : '<b>mouse</b> or <b>arrows</b> point &nbsp; <b>E</b> or <b>click</b> take it out &nbsp; <b>Q</b> shut the case');

  // ---------- being found at it ----------
  function caught(p, mine) {
    const { id, D } = open, was = open.p && open.p.mem.seen[`${id}_case_caught`] !== undefined; close(); if (!p) return; p.me.asleep = false;
    if (mine) { mark(p, `${id}_case_caught`); speak(p, D.caught, { close: was ? -3 : -8 }); }
    else { const S = data[p.id] && data[p.id].sees; if (S) speak(p, S, { close: -2 }); if (open.p) mark(open.p, `${id}_case_caught`); }
  }
  function listen(dt) {
    if (!who.length || closing || spread < 0.6) return; const { h, D } = open;
    for (const id of who) {
      const p = person(id); if (!p || !p.person.group.visible) continue; const mine = id === open.id; if (!mine && !(data[id] && data[id].sees)) continue;
      if (inRoom(p, h)) { if (!asleep(p)) { caught(p, mine); return; } if (mine && noise >= 1) { close(); p.me.asleep = false; mark(p, `${id}_case_caught`); speak(p, D.woken[0] && D.woken, { close: -4 }); return; } if (mine && noise > 0.55 && heard < 1) { heard = 1; tell('', '', 'They turn over. The breathing stops, and then goes on.'); } }
      else if (p.me.mode === 'walk' && heard < 2 && h.room) { const u = carFront(h.k) - p.me.z, near = Math.min(Math.abs(u - h.room[0]), Math.abs(u - h.room[1])); if (near < 5) { heard = 2; steps(near); if (!held) tell('', '', 'Somebody\u2019s coming along the corridor.'); } }
    }
  }
  function steps(near) { const s = A.snd(); if (!s) return; const c = s.a; for (let i = 0; i < 7; i++) { const w = c.currentTime + 0.1 + i * 0.52, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; o.type = 'triangle'; o.frequency.setValueAtTime(105 + (i % 2) * 12, w); o.frequency.exponentialRampToValueAtTime(46, w + 0.09); g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(0.05 + i * 0.022, w + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, w + 0.13); o.connect(f).connect(g).connect(s.master); o.start(w); o.stop(w + 0.2); } }

  // ---------- each frame ----------
  const V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), TILT = 1.12, NEAR = 0.36 /* small and close, or the wall of a narrow cabin would come through it */, from = new THREE.Vector3(), rootQ = new THREE.Quaternion(), away = new THREE.Vector3(), tq = new THREE.Quaternion();
  function step(dt) {
    if (data && A.use() && !shutOf.enid) { for (const id in HOME) if (data[id]) stand(id, data[id], HOME[id]); own(); }
    if (data && A.cast() && (k0.v = (k0.v + dt) % 2) < dt) for (const id in HOME) teach(id);
    const at = A.train.car; for (const s in shutOf) { const o = shutOf[s]; o.m.visible = Math.abs(o.k - at) <= 1.01 && !(open && open.id === s && k > 0.05); }
    if (!open) return;
    k = clamp(k + (closing ? (spread > 0.15 ? 0 : -dt / 0.3) : dt / 0.45), 0, 1); spread = clamp(spread + (closing ? -dt / 0.4 : k > 0.75 ? dt / 0.55 : 0), 0, 1); if (closing && k <= 0) { gone(); return; }
    listen(dt); if (!open) return;
    const talking = A.talking(); hand.classList.toggle('on', spread > 0.9 && !held && !closing && !talking && !!document.pointerLockElement); hand.style.left = cur.x + 'px'; hand.style.top = cur.y + 'px';
    if (!held && !closing && spread > 0.95) {
      hot = point(); count += dt; if (hot) tell(hot.name, hot.aside ? hot.say : '', hot.aside ? '' : ''); else if (count < 4.5 && !open.looked) tell(open.id === 'you' ? '' : open.id === 'june' ? 'June\u2019s case' : open.D.look.tag || '', open.D.open.join(' ')); else if (heard && count < 9) { /* (let that be read) */ } else if (!open.all || told[0] !== '|') tell('');
    }
    for (const t of open.things) { t.up += ((t === held ? 1 : 0) - t.up) * Math.min(1, dt * 11); if (t.up < 0.001) t.up = 0; t.off = (t.off || 0) + (t.aside - (t.off || 0)) * Math.min(1, dt * 9); if (closing) t.aside = 0; }
  }
  // it comes up from where it stands to lie open before you
  function place(cam) {
    if (!open) return; root.visible = rig.visible = true; const e = soft(k), s = soft(spread), hy = Math.tan(cam.fov * PI / 360), d = Math.max((LONG + 0.2) / 2 / hy, (WIDE * 2 + 0.14) / 2 / (hy * cam.aspect)) * 0.98;
    cam.updateMatrixWorld(); const q = shutOf[open.id], h = open.h; if (q) from.copy(q.m.position); else from.set(h.x, h.y || 1, h.z);
    V.set(-WIDE / 2 * (1 - s), 0.035, -d).multiplyScalar(NEAR).applyMatrix4(cam.matrixWorld); root.position.lerpVectors(from, V, e); rootQ.copy(cam.quaternion).multiply(Q.setFromEuler(E.set(TILT, 0, 0))); root.quaternion.setFromAxisAngle(W.set(0, 1, 0), cam.rotation.y).slerp(rootQ, e); root.scale.setScalar(0.62 + (NEAR - 0.62) * e);
    rig.position.copy(cam.position); rig.quaternion.copy(cam.quaternion); veil.material.opacity = 0.72 * e;
    lidG.rotation.z = -PI * (1 - s); lidG.position.set(-0.022 * s, 0.09 * (1 - s), 0);
    root.updateMatrixWorld(true);
    for (const t of open.things) {
      const o = soft(clamp(t.off || 0, 0, 1)), x = t.at[0] + (-WIDE - 0.022 - t.at[0] + (WIDE - t.at[0])) * o, y = t.at[1] + 0.003 + Math.sin(o * PI) * 0.12; t.g.visible = spread > 0.02 || !t.off;
      V.set(x, y, t.at[2]); Q.setFromEuler(E.set(0, t.turned ? H : 0, 0));
      if (t.up) {                                    // held up before you, and yours to turn
        const u = soft(t.up), big = Math.max(t.w, t.d), dist = clamp(t.flat ? Math.max(t.d / (hy * 1.02), t.w / (hy * cam.aspect * 1.2)) * 0.76 : big * 0.92 / hy + 0.05, 0.16, d * 0.84); away.set(0, hy * dist * (t.flat ? 0.27 : 0.2), -dist - t.h * 0.5).multiplyScalar(NEAR).applyMatrix4(cam.matrixWorld); root.worldToLocal(away); V.lerp(away, u);
        tq.copy(cam.quaternion).multiply(Q.clone().setFromEuler(E.set((t.flat ? 1.42 : 0.95) + turn[1], 0, 0))).multiply(new THREE.Quaternion().setFromEuler(E.set(0, turn[0] + (t.flat ? 0 : 0.35), t.flat ? 0 : 0))); Q.premultiply(root.quaternion); Q.slerp(tq, u); Q.premultiply(root.quaternion.clone().invert());
      }
      t.g.position.copy(V); t.g.quaternion.copy(Q); const w = hot === t && !held && !closing ? 1.03 : 1; t.g.scale.setScalar(w);
    }
  }
  // your own trunk, in the rack below, and June's case, on the brass one above the window (they were there already)
  function own() {
    HOME.june = { k: 16, x: X1 - 0.18, y: 2.0, z: -1.2, u: carFront(16) + 1.2, r: H, room: [1.5, 11.5] }; HOME.you = { k: 2, x: -0.7, y: 0.75, u: 16, r: 0, room: null };
    const hit = A.use().hitBox(16, X1 - 0.2, 2.1, -1.2, 0.36, 0.24, 0.66); A.use().act(hit, () => (open ? null : nameOf('june')), () => tryIt('june'), 2.3);
  }
  function openOwn(z) { HOME.you.z = z; tryIt('you'); }
  return { step, place, key, mouse, help, openOwn, drop: () => open && gone(), homes: HOME, solids: () => (shutOf.enid ? solids : []), get on() { return !!open; }, get open() { return open; }, tryIt, teach, close, lift: (id) => lift(open.things.find((t) => t.id === id)), lay, get data() { return data; }, group };
}
