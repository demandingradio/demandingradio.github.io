// Carriage: food and drink. The dining car's menu, the bar's cocktails, the lounge's cabinet, a decanter in
// each suite, tea in the crew mess. What you order is set down in front of you: eat it a forkful at a
// time, or pick a glass up, carry it about (F to sip) and put it down on any table. What a drink
// does to you is in you.js.
import * as THREE from '../vendor/three.module.js';
import { esc } from './use-ui.js';

// [name, line, dish, {col, abv, garnish}]
export const DINNER = [
  ['Soup', [
    ['Consommé', 'a clear beef broth, a splash of dry sherry', 'soup', { col: 0x8a5420 }],
    ['Cream of watercress', 'with a swirl of cream', 'soup', { col: 0x56782a }],
    ['Mulligatawny', 'gently spiced, with a spoon of rice', 'soup', { col: 0xa8682a }]]],
  ['Fish and meat', [
    ['Dover sole', 'grilled on the bone, brown butter, lemon', 'fish'],
    ['Saddle of lamb', 'roast pink, redcurrant, pommes Anna', 'meat'],
    ['Beef Wellington', 'for one, with a red wine jus', 'pie'],
    ['Wild mushroom pie', 'under a suet crust, with buttered greens', 'pie']]],
  ['Pudding', [
    ['Treacle tart', 'with clotted cream', 'tart'],
    ['Crème brûlée', 'vanilla; crack the top yourself', 'brulee'],
    ['Stilton', 'with oatcakes and celery', 'cheese']]],
  ['To drink', [
    ['A glass of claret', 'Bordeaux, 1961', 'wine', { col: 0x4a0812, abv: 1 }],
    ['A glass of Chablis', 'cold, from the cellar under the galley', 'wine', { col: 0xe6d690, abv: 1 }],
    ['A glass of port', 'with the cheese, or without', 'port', { col: 0x50081a, abv: 0.8 }],
    ['Coffee', 'black, strong', 'cup', { col: 0x1e1006 }],
    ['A pot of tea', 'Darjeeling, with milk', 'cup', { col: 0x8a5a2a }],
    ['Iced water', 'with a slice of lemon', 'tumbler', { col: 0xdce8f0, abv: -0.8 }]]],
];
export const BAR = [
  ['Cocktails', [
    ['Martini', 'gin, a whisper of dry vermouth, an olive', 'martini', { col: 0xe6eadc, abv: 1.3, g: 'olive' }],
    ['Negroni', 'gin, Campari, sweet vermouth', 'rocks', { col: 0xb82418, abv: 1.1, g: 'peel' }],
    ['Old Fashioned', 'bourbon, sugar, bitters, a twist of orange', 'rocks', { col: 0x9a5418, abv: 1.1, g: 'peel' }],
    ['Manhattan', 'rye, sweet vermouth, a cherry', 'coupe', { col: 0x6a2010, abv: 1.1, g: 'cherry' }],
    ['Sidecar', 'cognac, triple sec, lemon; a sugared rim', 'coupe', { col: 0xd0962e, abv: 1, g: 'sugar' }],
    ['French 75', 'gin and lemon, topped up with champagne', 'flute', { col: 0xf0e0a0, abv: 1, g: 'peel' }],
    ['Gimlet', 'gin and lime cordial, very cold', 'coupe', { col: 0xd6e6ae, abv: 1 }],
    ['Whisky Sour', 'whisky, lemon, a little egg white', 'rocks', { col: 0xe6c66a, abv: 1, g: 'foam' }]]],
  ['Long and short', [
    ['Gin and tonic', 'with a wheel of lime', 'highball', { col: 0xeaf2ee, abv: 0.9, g: 'lime' }],
    ['A pint of bitter', 'from the cask behind the bar', 'pint', { col: 0x8a4a12, abv: 1.2, g: 'head' }],
    ['A single malt', 'Islay, a drop of water', 'rocks', { col: 0xa8661c, abv: 1 }],
    ['Lime and soda', 'nothing in it but lime', 'highball', { col: 0xe2f0d8, abv: 0, g: 'lime' }],
    ['Hot chocolate', 'for a cold night', 'cup', { col: 0x4a2410 }]]],
];
export const CABINET = [
  ['The cabinet', [
    ['Whisky', 'a Speyside, two fingers', 'rocks', { col: 0xa8661c, abv: 1 }],
    ['Brandy', 'warmed in the hand', 'balloon', { col: 0x8a4a14, abv: 1 }],
    ['Port', 'tawny, twenty years', 'port', { col: 0x7a2a12, abv: 0.8 }],
    ['Sherry', 'a fino, chilled', 'port', { col: 0xd8b060, abv: 0.6 }]]],
];

// what it costs, in pounds (what isn't here is free: your own cabinet and decanter, the tea in the crew mess)
const PRICE = { 'Consommé': 9, 'Cream of watercress': 8, Mulligatawny: 9, 'Dover sole': 38, 'Saddle of lamb': 32, 'Beef Wellington': 36, 'Wild mushroom pie': 24, 
  'Treacle tart': 9, 'Crème brûlée': 10, Stilton: 11, 'A glass of claret': 14, 'A glass of Chablis': 12, 'A glass of port': 9, 
  Coffee: 3, 'A pot of tea': 4, 'Iced water': 0, Martini: 13, Negroni: 12, 'Old Fashioned': 13, Manhattan: 13, Sidecar: 14, 
  'French 75': 15, Gimlet: 12, 'Whisky Sour': 12, 'Gin and tonic': 9, 'A pint of bitter': 6, 'A single malt': 11, 'Lime and soda': 2, 
  'Hot chocolate': 4 };

// ctx: { scene, cam, ui, fx, A, seen(z): whether the car there is one you can see }
export function makeFood(ctx) {
  const { scene, cam, ui, fx, A, seen } = ctx;
  const group = new THREE.Group(); group.name = 'dishes'; scene.add(group);       // what's set down (you can use these)
  const handG = new THREE.Group(); scene.add(handG);                               // what's in your hand
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f8ff, roughness: 0.04, transparent: true, opacity: 0.24,
    side: THREE.DoubleSide, depthWrite: false });
  const porc = A.M.mPorcelain;
  // (each colour of food or drink is one material, made the first time it's wanted and kept: the menus aren't long)
  const mats = new Map();
  const once = (key, make) => {
    if (!mats.has(key)) mats.set(key, make());
    return mats.get(key);
  };
  const solid = (c, r = 0.6) => once(`solid ${c} ${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));
  const liquidMat = (c, o = 0.86) => once(`liquid ${c} ${o}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.12, transparent: true, opacity: o }));
  const iceMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.5 });
  const add = (p, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = false; p.add(m); return m; };
  const dishes = [];
  let held = null;

  // ---------- making the things ----------
  function stem(p, h, footR = 0.032) {
    add(p, new THREE.CylinderGeometry(footR, footR, 0.004, 20), glassMat, 0, 0.002, 0);
    add(p, new THREE.CylinderGeometry(0.0035, 0.0045, h, 8), glassMat, 0, h / 2, 0);
  }
  // a liquid whose base is at y0 and which shrinks (in height, or all over for a cone) as it's drunk
  function liquid(p, geo, col, y0, cone) {
    geo.translate(0, geo.parameters.height / 2, 0); const m = add(p, geo, liquidMat(col), 0, y0, 0); m.userData.cone = !!cone; m.renderOrder = 1; return m;
  }
  function glass(type, col, g) {
    const p = new THREE.Group(); let liq = null, top = 0.1;
    if (type === 'rocks' || type === 'tumbler') {
      const h = type === 'rocks' ? 0.085 : 0.12;
      add(p, new THREE.CylinderGeometry(0.042, 0.038, h, 24, 1, true), glassMat, 0, h / 2, 0);
      add(p, new THREE.CylinderGeometry(0.038, 0.038, 0.012, 24), glassMat, 0, 0.006, 0);
      liq = liquid(p, new THREE.CylinderGeometry(0.038, 0.035, h * 0.6, 24), col, 0.012); top = h;
      if (type === 'rocks') for (let i = 0; i < 2; i++) add(p, new THREE.BoxGeometry(0.028, 0.026, 0.028),
        iceMat, -0.008 + i * 0.016,
        0.03 + i * 0.012, 0.005 - i * 0.01).rotation.set(0.3 * i,
        0.5 + i, 0.2);
    }
    else if (type === 'highball' || type === 'pint') {
      const h = type === 'pint' ? 0.15 : 0.14, r = type === 'pint' ? 0.042 : 0.033;
      add(p, new THREE.CylinderGeometry(r, r * 0.86, h, 24, 1, true), glassMat, 0, h / 2, 0);
      add(p, new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.01, 24), glassMat, 0, 0.005, 0);
      liq = liquid(p, new THREE.CylinderGeometry(r * 0.94, r * 0.82, h * 0.85, 24), col, 0.01); top = h;
    }
    else if (type === 'martini') {
      stem(p, 0.09); add(p, new THREE.CylinderGeometry(0.058, 0.003, 0.065, 24, 1, true), glassMat, 0, 0.1225, 0);
      liq = liquid(p, new THREE.CylinderGeometry(0.05, 0.002, 0.056, 24), col, 0.09, true); top = 0.155;
    }
    else if (type === 'coupe') {
      stem(p, 0.085);
      add(p, new THREE.SphereGeometry(0.05, 24, 10, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), glassMat, 0, 0.13, 0);
      liq = liquid(p, new THREE.CylinderGeometry(0.046, 0.016, 0.03, 24), col, 0.085, true); top = 0.13;
    }
    else if (type === 'flute') {
      stem(p, 0.07, 0.03); add(p, new THREE.CylinderGeometry(0.025, 0.017, 0.14, 20, 1, true), glassMat, 0, 0.14, 0);
      liq = liquid(p, new THREE.CylinderGeometry(0.022, 0.015, 0.11, 20), col, 0.072); top = 0.21;
    }
    else if (type === 'wine' || type === 'balloon' || type === 'port') {
      const k = type === 'port' ? 0.7 : type === 'balloon' ? 1.2 : 1, sh = type === 'port' ? 0.06 : 0.085;
      stem(p, sh);
      const b = add(p, new THREE.SphereGeometry(0.045 * k, 24, 12, 0, Math.PI * 2, Math.PI * 0.22, Math.PI * 0.78), glassMat, 0, sh + 0.045 * k, 0);
      b.scale.y = 1.15;
      liq = liquid(p, new THREE.CylinderGeometry(0.04 * k, 0.022 * k, 0.04 * k, 24), col, sh + 0.006, true); top = sh + 0.1 * k; }
    else if (type === 'cup') {
      add(p, new THREE.CylinderGeometry(0.075, 0.065, 0.008, 28), porc, 0, 0.004, 0);
      add(p, new THREE.CylinderGeometry(0.042, 0.03, 0.06, 24), porc, 0, 0.038, 0);
      const hd = add(p, new THREE.TorusGeometry(0.018, 0.005, 6, 14, Math.PI * 1.3), porc, 0.044, 0.044, 0); hd.rotation.z = -Math.PI * 0.65;
      const s = add(p, new THREE.CircleGeometry(0.038, 24), liquidMat(col), 0, 0.0685, 0); s.rotation.x = -Math.PI / 2;
      s.userData.surface = [0.02, 0.0685]; liq = s; top = 0.07; }
    // garnishes
    const gm = { olive: 0x5a6a20, cherry: 0x8a0a12, peel: 0xe07a1a, lime: 0x7aa82a };
    if (g === 'olive') {
      add(p, new THREE.SphereGeometry(0.011, 10, 8), solid(gm.olive, 0.4), 0.008, 0.115, 0);
      add(p, new THREE.CylinderGeometry(0.0015, 0.0015, 0.08), solid(0xd8c8a0), 0.008, 0.13, 0).rotation.z = 0.5;
    }
    if (g === 'cherry') add(p, new THREE.SphereGeometry(0.01, 10, 8), solid(gm.cherry, 0.2), 0.005, 0.1, 0);
    if (g === 'peel') add(p, new THREE.BoxGeometry(0.035, 0.003, 0.012), solid(gm.peel, 0.5), 0.03, top + 0.002, 0).rotation.z = -0.4;
    if (g === 'lime') {
      const l = add(p, new THREE.CylinderGeometry(0.02, 0.02, 0.004, 16), solid(gm.lime, 0.5), 0.03, top - 0.012, 0); l.rotation.z = Math.PI / 2;
    }
    if (g === 'sugar') add(p, new THREE.TorusGeometry(0.049, 0.003, 4, 28), solid(0xf6f2ea, 0.9), 0, 0.13, 0).rotation.x = Math.PI / 2;
    if (g === 'foam' || g === 'head') {
      const f = add(p, new THREE.CylinderGeometry(type === 'pint' ? 0.04 : 0.037, 0.037, 0.012, 24), solid(0xf4ecd8, 0.9), 0, 0, 0); f.userData.foam = true;
    }
    p.userData.top = top; return { p, liq };
  }
  function plate(p) {
    add(p, new THREE.CylinderGeometry(0.125, 0.105, 0.014, 32), porc, 0, 0.007, 0);
    add(p, new THREE.TorusGeometry(0.118, 0.004, 4, 40), A.M.mBrass, 0, 0.014, 0).rotation.x = Math.PI / 2;
  }
  function food(type, col = 0x8a5420) {
    const p = new THREE.Group(), f = new THREE.Group(); f.position.y = 0.015; p.add(f);
    if (type === 'soup') {
      plate(p); add(p, new THREE.SphereGeometry(0.075, 24, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), porc, 0, 0.075 + 0.014, 0).material = porc;
      const s = add(p, new THREE.CircleGeometry(0.068, 28), liquidMat(col, 1), 0, 0.074, 0); s.rotation.x = -Math.PI / 2;
      s.userData.surface = [0.03, 0.074];
      return { p, f: null, liq: s }; }
    plate(p);
    if (type === 'fish') {
      const b = add(f, new THREE.SphereGeometry(0.05, 18, 10), solid(0xe6d6aa, 0.5), 0, 0.012, 0); b.scale.set(1.8, 0.35, 0.75);
      add(f, new THREE.SphereGeometry(0.018, 10, 8), solid(0xe8d040, 0.4), 0.075, 0.012, 0.03);
      add(f, new THREE.SphereGeometry(0.012, 8, 6), solid(0x3a6a2a), -0.06, 0.01, 0.045);
    }
    else if (type === 'meat') {
      for (let i = 0; i < 3; i++) {
        const s = add(f, new THREE.BoxGeometry(0.055, 0.012, 0.045), solid(0x9a4a3a, 0.7), -0.03 + i * 0.022, 0.008 + i * 0.004, -0.01);
        s.rotation.set(0.3, 0.2, -0.25);
      }
      add(f, new THREE.CylinderGeometry(0.03, 0.032, 0.022, 20), solid(0xd8a446, 0.5), 0.05, 0.011, 0.03);
      for (let i = 0; i < 5; i++) add(f, new THREE.SphereGeometry(0.005, 6, 4), solid(0x8a0a14, 0.3), -0.04 + i * 0.012, 0.004, 0.06); }
    else if (type === 'pie') {
      add(f, new THREE.BoxGeometry(0.085, 0.045, 0.06), solid(0xc48a3a, 0.75), -0.01, 0.022, 0);
      for (let i = 0; i < 6; i++) add(f, new THREE.SphereGeometry(0.012, 8, 6), solid(0x3a6a22), 0.055 + (i % 2) * 0.014, 0.01, -0.03 + i * 0.012);
    }
    else if (type === 'tart') {
      add(f, new THREE.CylinderGeometry(0.07, 0.07, 0.022, 16, 1, false, 0, 0.9), solid(0x8a4a10, 0.5), -0.02, 0.011, -0.02);
      add(f, new THREE.SphereGeometry(0.02, 12, 8), solid(0xf6eccc, 0.9), 0.045, 0.012, 0.03);
    }
    else if (type === 'brulee') {
      add(f, new THREE.CylinderGeometry(0.045, 0.04, 0.035, 24), porc, 0, 0.017, 0);
      add(f, new THREE.CylinderGeometry(0.041, 0.041, 0.003, 24), solid(0xb07424, 0.25), 0, 0.034, 0);
    }
    else if (type === 'cheese') {
      add(f, new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12, 1, false, 0, 0.8), solid(0xe6dcc0, 0.8), -0.03, 0.02, 0);
      for (let i = 0; i < 3; i++) add(f, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 16), solid(0xc8a060, 0.9), 0.04, 0.003 + i * 0.006, 0.02);
      add(f, new THREE.BoxGeometry(0.08, 0.008, 0.012), solid(0x9ab86a), 0.02, 0.006, -0.05);
    }
    else if (type === 'apple') {
      p.clear(); const a = add(p, new THREE.SphereGeometry(0.038, 18, 14), solid(0x9a1a14, 0.35), 0, 0.036, 0);
      a.scale.y = 0.92; add(p, new THREE.CylinderGeometry(0.002, 0.002, 0.018), solid(0x4a3018), 0, 0.075, 0);
      return { p, f: p, liq: null };
    }
    return { p, f, liq: null };
  }

  // ---------- setting things down, picking them up ----------
  function makeDish(it) {
    const [name, , type, o = {}] = it;
    const isDrink = !!(o.col !== undefined && type !== 'soup');
    const made = isDrink ? glass(type, o.col, o.g) : food(type, o.col);
    const d = { name, type, drink: isDrink, abv: o.abv || 0, left: 1, root: made.p, liq: made.liq, f: made.f, top: made.p.userData.top || 0.08, grow: 0 };
    made.p.traverse((m) => { m.userData.dish = d; });
    return d;
  }
  function setDown(d, pos, yaw = 0) {
    d.root.position.copy(pos); d.root.rotation.set(0, yaw, 0); d.root.scale.setScalar(1); group.add(d.root); if (!dishes.includes(d)) dishes.push(d);
  }
  function remove(d) { d.root.removeFromParent(); const i = dishes.indexOf(d); if (i >= 0) dishes.splice(i, 1); }
  // gone for good: its shapes go too (what they're made of is shared)
  function free(d) { d.root.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }
  // a free spot near p on the same surface (things don't stand inside each other)
  function freeSpot(p, right) {
    const q = p.clone();
    for (let i = 0; i < 6; i++) {
      if (!dishes.some((d) => d.root.parent && Math.hypot(d.root.position.x - q.x, d.root.position.z - q.z) < 0.12)) return q;
      q.x += right.x * 0.13; q.z += right.z * 0.13;
    }
    return q;
  }
  // order something: it comes a little later, to the place in front of you
  function serve(it, pos, right, said) {
    const d = makeDish(it);
    const spot = freeSpot(pos.clone().addScaledVector(right, d.drink ? 0.2 : 0), right);
    setTimeout(() => {
      setDown(d, spot, Math.random() * 6); d.grow = 0.001; fx.play('ding');
      A.toast(d.name, said || (d.drink ? 'set down in front of you' : 'with the chef\'s compliments'));
    }, 2600);
  }
  function take(d) { remove(d); held = d; d.root.visible = true; handG.add(d.root); d.root.rotation.set(0, 0, 0); fx.play('clink'); A.help(); }
  function putDown(pos) { if (!held) return; const d = held; held = null; handG.remove(d.root); setDown(d, pos, A.P.yaw); fx.play('clink'); A.help(); }
  function finished(d) { return d.left <= 0.001; }
  function consume(d) {
    if (finished(d)) return;
    d.left = Math.max(0, d.left - (d.drink ? 0.25 : 0.2));
    if (d.drink) { fx.play('sip'); A.you.sip(d.abv * 0.25); } else fx.play('chew');
    showLevel(d);
    if (finished(d)) A.toast(d.drink ? 'That\'s the last of it.' : 'Delicious.', d.drink ? null : 'The plate is clean.');
  }
  function showLevel(d) {
    const k = d.left;
    if (d.liq) {
      if (d.liq.userData.surface) {
        const [y0, y1] = d.liq.userData.surface; d.liq.position.y = y0 + (y1 - y0) * k; d.liq.scale.setScalar(0.8 + 0.2 * k); d.liq.visible = k > 0;
      }
      else if (d.liq.userData.cone) { d.liq.scale.setScalar(Math.cbrt(Math.max(k, 0.001))); d.liq.visible = k > 0; }
      else { d.liq.scale.y = Math.max(k, 0.001); d.liq.visible = k > 0; }
    }
    d.root.traverse((m) => {
      if (m.userData.foam) {
        m.visible = k > 0;
        if (d.liq && d.liq.geometry.parameters) m.position.y = d.liq.position.y + d.liq.geometry.parameters.height * Math.max(k, 0.001) + 0.002;
      }
    });
    if (d.f) { d.f.scale.setScalar(0.3 + 0.7 * k); d.f.visible = k > 0; }
  }
  // the menu: a card of sections and lines; taking a line orders it
  function menu(title, sub, sections, onPick, note) {
    const cost = (it) => PRICE[it[0]] ?? (it[3] && it[3].price), cash = A.purse.cash;
    let html = `<h2>${esc(title)}</h2><div class="sub">${esc(sub)}</div>`;
    sections.forEach(([h, items], si) => {
      html += `<h3>${esc(h)}</h3>`;
      items.forEach((it, ii) => {
        const c = cost(it); html += `<div class="it${c > cash ? ' dear' : ''}" data-act="${si}.${ii}"><span>${esc(it[0])}${it[1] ? `<small>${esc(it[1])}</small>` : ''}</span>${c === undefined ? '' : `<span class="r">${c ? A.purse.pounds(c) : 'free'}</span>`}</div>`;
      });
    });
    if (sections.some(([, items]) => items.some((it) => cost(it) !== undefined))) html += `<div class="note">You have ${A.purse.pounds(cash)}.</div>`;
    html += `<div class="btns"><span class="btn" data-act="close">Put the card down</span></div>`;
    if (note) html += `<div class="note">${esc(note)}</div>`;
    html += `<div class="keys">mouse or arrows to choose · click or Enter to order · Tab to put it down</div>`;
    ui.show({ html, onAct: (a) => {
      if (a === 'close') { ui.close(); return; } const [si, ii] = a.split('.').map(Number), it = sections[si][1][ii], c = cost(it) || 0;
      if (!A.purse.can(c)) { A.toast(`That’s ${A.purse.pounds(c)}, and you have ${A.purse.pounds(cash)}.`, 'Mina, the purser, cashes cheques'); return; } ui.close(); A.purse.pay(c); if (c) fx.play('till'); onPick(it);
    } });
  }

  // the hand: where a held thing sits in front of you, lifted to your mouth when you sip
  let sipT = 0, sipping = 0;
  const tmpM = new THREE.Matrix4(), tq = new THREE.Quaternion(), tv = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), eu = new THREE.Euler();
  function sip() {
    if (!held) return false;
    if (finished(held)) { A.toast('It\'s empty.', 'put it down on a table'); return true; }
    if (sipping) return true;
    sipping = 1; sipT = 0; setTimeout(() => consume(held || { left: 0 }), 450);
    return true;
  }
  function update(dt, t) {
    // things being brought: they appear with a little settle
    for (const d of dishes) {
      if (d.grow > 0 && d.grow < 1) { d.grow = Math.min(1, d.grow + dt * 4); d.root.scale.setScalar(0.6 + 0.4 * d.grow); }
      d.root.visible = seen(d.root.position.z);
    }
    if (held) {
      if (sipping) { sipT += dt; if (sipT > 1.3) { sipping = 0; sipT = 0; } }
      const k = sipping ? Math.sin(Math.min(1, sipT / 1.3) * Math.PI) : 0;
      tv.set(0.14 - k * 0.12, -0.17 + k * 0.1 - held.top * 0.4 * (1 - k), -0.34 + k * 0.2);
      eu.set(k * 0.9, 0, -k * 0.15); tq.setFromEuler(eu);
      tmpM.compose(tv, tq, one).premultiply(cam.matrixWorld); tmpM.decompose(held.root.position, held.root.quaternion, held.root.scale);
    }
  }
  function dishAt(obj) { for (let o = obj; o; o = o.parent) if (o.userData.dish) return o.userData.dish; return null; }

  // the act for everything set down: which one you're looking at comes from the hit
  let lookAt = null;
  const act = { obj: group, reach: 1.6, occl: true, pick: (h) => { lookAt = dishAt(h.object); },
    label: () => { const d = lookAt; if (!d) return null;
      if (held) return null;
      if (finished(d)) return d.drink ? `clear away the empty glass` : 'clear the plate away';
      if (d.drink) return d.type === 'cup' ? `drink the ${d.name.replace(/^A (pot of )?/i, '').toLowerCase()}` : `pick up the ${lower(d.name)}`;
      return `eat the ${lower(d.name)}`; },
    use: () => { const d = lookAt; if (!d) return;
      if (finished(d)) { remove(d); free(d); fx.play('clink'); return; }
      if (d.drink && d.type !== 'cup') take(d); else consume(d); } };
  const lower = (s) => s.replace(/^(A|An) (glass of |pint of |pot of )?/i, '').replace(/^./, (c) => c.toLowerCase());

  return {
    group, act, update, menu, serve, take, putDown, sip, makeDish, setDown,
    get held() { return held; }, dishes, lower,
    drop() { if (held) { held.root.removeFromParent(); free(held); held = null; A.help(); } },          // (let go of, and lost)
    give(it) { const d = makeDish(it); held = d; handG.add(d.root); fx.play('clink'); A.help(); return d; },
    heldName() { return held ? lower(held.name) : ''; },
  };
}
