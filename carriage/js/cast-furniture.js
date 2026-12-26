// Carriage: the things the cast need on the train: the post counter in the writing room, the notice board in
// the lounge, Nico's cushion in the dining car and his berth, let down; the pot sink in the galley, Tomás's
// blackboard, Ferenc's backgammon, Sunniva's horn, Perry's port. What comes and goes is cast-story.js.
// buildTrain (train.js) calls this before it joins each car's still things together, so anything here that will move, change or
// come and go needs userData.keep.
import * as THREE from '../vendor/three.module.js';
import { pin, shoesOut, wednesdayTable } from './cast-story.js';
import { painted } from './util.js';

export function castFurniture(train) {
  const M = train.M, car = (k) => train.cars.find((c) => c.k === k);
  // a box in car c, u metres back from its front
  const add = (c, w, h, d, mat, x, y, u) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, c.Z(u)); m.castShadow = m.receiveShadow = true; c.g.add(m); return m;
  };
  postCounter(car(13), add, M);
  noticeBoard(train, car(11), M);
  add(car(9), 0.38, 0.08, 0.38, M.velvet, -1.48, 0.56, 3.07);                    // the cushion the dining car keeps for Nico
  upperBerth(car(4), add, M, 12.0); upperBerth(car(6), add, M, 4.5);          // Nico's, and Maud's over Edith
  potSink(car(9), add, M);
  squadBoard(car(14), M); barre(car(14), M);
  { const b = add(car(11), 0.42, 0.02, 0.32, M.backgammon, -0.42, 0.432, 17.45); b.rotation.y = Math.PI / 2; }        // Ferenc's board
  // Sunniva's horn, by the oil
  {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.011, 0.17, 20, 1, true), M.oak);
    m.material.side = THREE.DoubleSide; m.position.set(1.02, 0.885, car(15).Z(8.2)); car(15).g.add(m);
  }
  magnum(car(10), M); train.wednesday = wednesdayTable(car(9), M);
  train.shoes = [6, 8].map((k) => { const s = shoesOut(car(k), add, M); s.userData.keep = true; return s; });
}

// Perry Lisle's magnum of port, behind the bar with a luggage label round its neck, waiting for the terminus
function magnum(c, M) {
  const g = new THREE.Group(), dark = new THREE.MeshPhysicalMaterial({ color: 0x0c1208, roughness: 0.12, clearcoat: 1 }),
    put = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const line = [[0, 0], [0.058, 0], [0.06, 0.01], [0.06, 0.2], [0.05, 0.235], [0.026, 0.262], [0.02, 0.29], [0.019, 0.37],
    [0.022, 0.372], [0.022, 0.385], [0, 0.385]].map(([x, y]) => new THREE.Vector2(x, y));
  put(new THREE.LatheGeometry(line, 28), dark, 0, 0, 0).castShadow = true;
  put(new THREE.CylinderGeometry(0.0228, 0.0215, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0x5a1410, roughness: 0.4 }), 0, 0.362, 0);
  const own = painted(256, 256, (x) => {
    x.fillStyle = '#e6d9b4'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#4a2a1a'; x.lineWidth = 4;
    x.strokeRect(12, 12, 232, 232); x.fillStyle = '#2a1a10'; x.textAlign = 'center'; x.font = '46px Georgia';
    x.fillText('PORT', 128, 96); x.font = 'bold 74px Georgia'; x.fillText('1927', 128, 184);
  });
  put(new THREE.CylinderGeometry(0.0606, 0.0606, 0.1, 20, 1, true, -Math.PI / 2 - 0.85, 1.7),
    new THREE.MeshStandardMaterial({ map: own, roughness: 0.8 }), 0, 0.12, 0);
  const tag = painted(256, 128, (x) => {
    x.fillStyle = '#c9a468'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#7a2a1a'; x.beginPath(); x.arc(24, 64, 13, 0, 7);
    x.fill(); x.fillStyle = '#1c1c34'; x.textAlign = 'center'; x.font = 'italic 40px Georgia'; x.fillText('to the', 146, 52);
    x.fillText('Terminus', 146, 96);
  });
  const t = put(new THREE.PlaneGeometry(0.11, 0.055),
    new THREE.MeshStandardMaterial({ map: tag, roughness: 0.9, side: THREE.DoubleSide }), -0.064, 0.232, 0.012);
  t.rotation.set(0, -Math.PI / 2, -0.35, 'YXZ');
  const string = put(new THREE.TorusGeometry(0.0225, 0.0016, 6, 24), M.white, 0, 0.292, 0); string.rotation.x = Math.PI / 2 - 0.25;
  g.position.set(1.035, 0.81, c.Z(8.2)); c.g.add(g);
}

// at the back of the galley's counter: two steel sinks full of suds, a tap, and what's waiting to be washed
function potSink(c, add, M) {
  const x = -0.98, u = 20.75;
  for (const s of [-1, 1]) {
    add(c, 0.44, 0.012, 0.4, M.rubber, x, 0.943, u + s * 0.23); add(c, 0.38, 0.02, 0.34, M.white, x, 0.946, u + s * 0.23);
    for (const q of [-1, 1]) {
      add(c, 0.44, 0.03, 0.02, M.steel, x, 0.95, u + s * 0.23 + q * 0.2); add(c, 0.02, 0.03, 0.42, M.steel, x + q * 0.22, 0.95, u + s * 0.23);
    }
  }
  add(c, 0.03, 0.3, 0.03, M.mChrome, x - 0.27, 1.09, u); add(c, 0.2, 0.03, 0.03, M.mChrome, x - 0.18, 1.24, u);
  add(c, 0.03, 0.06, 0.03, M.mChrome, x - 0.09, 1.21, u);
}

// the rail Jules practises at, on three brackets under the windows
function barre(c, M) {
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.9, 16), M.oak);
  rail.rotation.x = Math.PI / 2;
  rail.position.set(1.14, 1.0, c.Z(7.6));
  rail.castShadow = true;
  c.g.add(rail);
  for (const u of [6.4, 7.6, 8.8]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.03), M.mBrass); b.position.set(1.195, 0.975, c.Z(u)); c.g.add(b); }
}

// Tomás's squad, chalked on a board by the lockers' door
function squadBoard(c, M) {
  const map = painted(640, 460, (g, W, H) => {
    g.fillStyle = '#26332d'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(220,230,220,.022)'; g.fillRect(Math.random() * W - 60, Math.random() * H, 220, 26); }
    g.fillStyle = 'rgba(240,240,228,.9)'; g.strokeStyle = 'rgba(240,240,228,.55)'; g.lineWidth = 3; g.textAlign = 'left';
    g.font = 'bold 34px "Segoe Print", "Comic Sans MS", cursive'; g.fillText('ROWING  2,000 m', 30, 52); g.fillText('SUNDAY', 390, 52);
    g.font = '27px "Segoe Print", "Comic Sans MS", cursive';
    ['1  Sabine', '2  Ruth', '3  Mina', '4  Halina (bike)', '5  A. Reid'].forEach((t, i) => g.fillText(t, 40, 104 + i * 42));
    ['13:15', 'corridor, car 14', 'first to four', 'socks on'].forEach((t, i) => g.fillText(t, 390, 104 + i * 42));
    g.beginPath(); g.moveTo(365, 24); g.lineTo(365, 300); g.moveTo(24, 316); g.lineTo(616, 316); g.stroke();
    g.font = 'bold 30px "Segoe Print", "Comic Sans MS", cursive'; g.fillText('RESULTS', 30, 362);
  });
  const z = c.Z(15.3) + 0.075, part = (geo, mat, x, y, dz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z + dz); c.g.add(m); return m; };
  part(new THREE.PlaneGeometry(0.92, 0.66), new THREE.MeshStandardMaterial({ map, roughness: 0.95 }), -0.35, 1.5);
  for (const s of [-1, 1]) {
    part(new THREE.BoxGeometry(0.98, 0.035, 0.03), M.oak, -0.35, 1.5 + s * 0.345);
    part(new THREE.BoxGeometry(0.035, 0.72, 0.03), M.oak, -0.35 + s * 0.475, 1.5);
  }
  part(new THREE.BoxGeometry(0.5, 0.012, 0.05), M.oak, -0.35, 1.135, 0.02); part(new THREE.BoxGeometry(0.07, 0.014, 0.014), M.white, -0.25, 1.148, 0.025);
}

function postCounter(c, add, M) {
  const x = -1.02, u = 20.0;
  add(c, 0.32, 0.96, 1.3, M.mWalnut, x, 0.48, u); add(c, 0.42, 0.04, 1.4, M.mWalnutDark, x, 0.98, u); add(c, 0.012, 0.6, 1.1, M.mWalnutDark, x + 0.163, 0.5, u);
  c.solids.push([x - 0.18, c.Z(u + 0.68), x + 0.19, c.Z(u - 0.68)]);
  // the post box
  const label = painted(256, 90, (g, w, h) => {
    g.fillStyle = '#e9d9a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a08'; g.font = 'bold 50px Georgia';
    g.textAlign = 'center'; g.fillText('POST', w / 2, 62);
  });
  add(c, 0.24, 0.3, 0.3, M.flower, x + 0.02, 1.15, u + 0.45); add(c, 0.004, 0.02, 0.18, M.rubber, x + 0.142, 1.22, u + 0.45);
  add(c, 0.003, 0.07, 0.2, new THREE.MeshStandardMaterial({ map: label, roughness: 0.8 }), x + 0.143, 1.12, u + 0.45);
  // sheets of stamps, the pad, the hand stamp
  add(c, 0.2, 0.012, 0.28, M.paper, x, 1.007, u - 0.1); add(c, 0.13, 0.03, 0.18, M.velvet, x - 0.03, 1.015, u - 0.42);
  add(c, 0.045, 0.08, 0.045, M.mBrass, x + 0.05, 1.04, u - 0.42);
}

const NOTICES = [        // x, y, w, h, how crooked, the paper, its heading, its lines
  [26, 24, 300, 300, -0.012, '#efe6cc', 'MEALS & HOURS',
    ['Breakfast  07:00 to 09:30', 'Luncheon  12:00 and 13:15', 'Tea in the lounge  16:30', 'Dinner  18:30 and 20:15',
      'The bar  from 11:00', 'Post counter  09:30 and 16:00', '', 'O. Maréchal, train manager']],
  [370, 34, 310, 236, 0.018, '#e6ddc6', 'THIS WEEK',
    ['Tuesday  the jigsaw', 'Wednesday  recital, 21:00', 'Thursday  shuffleboard, 15:00', 'Friday  the long table, 19:30',
      'Saturday  dancing, from 21:00', 'Sunday  a quiet bar']],
  [60, 350, 250, 130, 0.02, '#f2edda', 'FOUND', ['one grey glove, left', 'enquire at the counter']],
  [400, 306, 260, 170, -0.02, '#dfe6e4', 'NOTICE', ['The next station', 'is as advised.']],
];
function noticeBoard(train, c, M) {
  const x = 0.62, z = c.Z(1.5) - 0.02;
  const map = painted(720, 520, (g, W, H) => {
    g.fillStyle = '#8a6440'; g.fillRect(0, 0, W, H);        // cork
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '50,30,15' : '200,160,110'},.18)`; g.fillRect(Math.random() * W, Math.random() * H, 3, 3);
    }
    for (const [x0, y0, w, h, crooked, tone, head, lines] of NOTICES) {
      g.save(); g.translate(x0 + w / 2, y0 + h / 2); g.rotate(crooked);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-w / 2 + 4, -h / 2 + 5, w, h); g.fillStyle = tone; g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = '#2a2018'; g.textAlign = 'center'; g.font = 'bold 22px Georgia'; g.fillText(head, 0, -h / 2 + 32);
      g.font = '17px Georgia'; lines.forEach((l, i) => g.fillText(l, 0, -h / 2 + 62 + i * 25));
      pin(g, 0, -h / 2 + 9, 6); g.restore();
    }
  });
  const part = (geo, mat, px, py) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, z - 0.05); c.g.add(m); return m; };
  part(new THREE.PlaneGeometry(0.9, 0.65), new THREE.MeshStandardMaterial({ map, roughness: 0.8 }), x, 1.45).rotation.y = Math.PI;
  for (const s of [-1, 1]) {
    part(new THREE.BoxGeometry(0.98, 0.04, 0.03), M.mWalnutDark, x, 1.45 + s * 0.345);
    part(new THREE.BoxGeometry(0.04, 0.73, 0.03), M.mWalnutDark, x + s * 0.47, 1.45);
  }
  train.clueCard = { x, y: 1.925, z: z - 0.045, g: c.g };        // where Enid pins the day's clue, over the board
}

// a boarded tray on two straps, a mattress, a pillow, and a ladder up to it
function upperBerth(c, add, M, u) {
  const x = -0.33, y = 1.42;
  add(c, 1.9, 0.045, 0.72, M.mWalnut, x, y - 0.1, u); add(c, 1.9, 0.12, 0.025, M.mWalnutDark, x, y - 0.05, u + 0.36);
  add(c, 1.84, 0.09, 0.66, M.white, x, y - 0.035, u);
  add(c, 0.34, 0.08, 0.5, M.white, -1.0, y + 0.055, u).rotation.z = -0.1;
  for (const s of [-1, 1]) add(c, 0.03, 0.55, 0.008, M.mHide, x + s * 0.88, y + 0.2, u + 0.35);
  for (const s of [-1, 1]) add(c, 0.025, 1.42, 0.025, M.mBrass, 0.42 + s * 0.14, 0.71, u + 0.41);
  for (let i = 1; i < 5; i++) add(c, 0.28, 0.02, 0.03, M.mBrass, 0.42, i * 0.29, u + 0.41);
}
