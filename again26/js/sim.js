// Again '26: the simulation. Pure and deterministic: no three.js, no clock, no randomness.
// Every take replays from its recorded inputs, so the same inputs give the same world, every time.
// One cell = one unit. Y is up. Rows of the map run along +z (towards the camera).

export const FPS = 60;
export const R = 0.3;          // half-width of a body
export const H = 1.5;          // body height
export const RUN = 0.13;       // top speed, cells a frame
export const ACC_G = 0.0135, DEC_G = 0.021, ACC_A = 0.0115;
export const JUMPV = 0.273, G_HOLD = 0.0156, G_FALL = 0.0273, MAXFALL = 0.375;
export const COYOTE = 6, JBUF = 6;
export const CRUMT = 30;       // frames from the first foot to a crumbling floor gone
export const EPS = 1e-6;

// voxel kinds
export const V_AIR = 0, V_SOLID = 1, V_DOOR = 2, V_LOCK = 3, V_CRUMB = 4;

// ---------------------------------------------------------------- level text
// name / hint / tape (seconds) / par / max, then "map": a height grid and an object grid side by side.
// heights: 0 pit, 1 floor, 2.. raised (solid from 0 up to that height).  objects: S start, E exit,
// a b c plates, A B C doors, 1 2 3 levers (for doors A B C), ^ spikes, % crumbling slab (top block;
// underneath is hollow down to the floor), k key, K lock, . nothing.
// extra lines: mover x,z,y > x,z,y size w,d speed s   (a platform shuttling between two points)
export function parseLevel(text) {
  const lv = { name: '?', hint: '', tape: 8, par: 1, max: 1, rows: [], objs: [], movers: [], coach: false, intro: '' };
  const lines = text.split('\n');
  let inMap = false;
  for (let raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim() || line.trim().startsWith(';')) continue;
    if (inMap && /^[0-9_#]/.test(line.trim()[0]) && line.includes(' ') && !/^mover/.test(line.trim())) {
      const [h, o] = line.trim().split(/\s+/);
      lv.rows.push(h); lv.objs.push(o);
      continue;
    }
    const m = line.trim().match(/^(\w+)\s*(.*)$/);
    if (!m) continue;
    const [, key, val] = m;
    if (key === 'map') { inMap = true; continue; }
    if (key === 'name') lv.name = val;
    else if (key === 'hint') lv.hint = val;
    else if (key === 'intro') lv.intro = val;
    else if (key === 'tape') lv.tape = parseFloat(val);
    else if (key === 'par') lv.par = parseInt(val);
    else if (key === 'max') lv.max = parseInt(val);
    else if (key === 'coach') lv.coach = true;
    else if (key === 'plate') {   // a plate somewhere the object grid can't say (under a crumbling slab)
      const mm = val.match(/([abc])\s+([\d.]+),([\d.]+),([\d.]+)/);
      (lv.extra = lv.extra || []).push({ t: 'plate', kind: mm[1].charCodeAt(0) - 97, x: +mm[2], z: +mm[3], y: +mm[4] });
    }
    else if (key === 'mover') {
      const mm = val.match(/([\d.]+),([\d.]+),([\d.]+)\s*>\s*([\d.]+),([\d.]+),([\d.]+)\s+size\s+([\d.]+),([\d.]+)\s+speed\s+([\d.]+)(?:\s+wait\s+(\d+))?/);
      if (!mm) throw new Error('bad mover: ' + val);
      const n = mm.slice(1).map(Number);
      lv.movers.push({ a: [n[0], n[2], n[1]], b: [n[3], n[5], n[4]], w: n[6], d: n[7], speed: n[8], wait: n[9] || 0 });
    }
  }
  lv.W = lv.rows[0].length; lv.D = lv.rows.length;
  for (let z = 0; z < lv.D; z++) {
    if (lv.rows[z].length !== lv.W || lv.objs[z].length !== lv.W) throw new Error(lv.name + ': row ' + z + ' width');
  }
  lv.frames = Math.round(lv.tape * FPS);
  return lv;
}

const hv = (c) => c === '_' ? 0 : c === '#' ? 9 : parseInt(c, 36);

// ---------------------------------------------------------------- the world
export class World {
  constructor(lv) {
    this.lv = lv;
    const W = lv.W, D = lv.D;
    this.W = W; this.D = D;
    this.HT = 12;
    this.base = new Uint8Array(W * D);        // terrain height of each column (top of solid)
    this.vox = new Uint8Array(W * D * this.HT);
    this.voxId = new Int16Array(W * D * this.HT);
    this.plates = []; this.doors = [[], [], []]; this.levers = []; this.spikes = new Uint8Array(W * D);
    this.crumbs = []; this.lockCells = []; this.keyHome = null; this.exit = null; this.start = null;
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const h = hv(lv.rows[z][x]);
      const o = lv.objs[z][x];
      const ci = z * W + x;
      this.base[ci] = h;
      for (let y = 0; y < h; y++) this.setV(x, y, z, V_SOLID, 0);
      if (o === 'S') this.start = { x: x + 0.5, y: h, z: z + 0.5 };
      else if (o === 'E') this.exit = { x, z, y: h };
      else if (o >= 'a' && o <= 'c') this.plates.push({ x, z, y: h, kind: o.charCodeAt(0) - 97 });
      else if (o >= 'A' && o <= 'C') this.doors[o.charCodeAt(0) - 65].push({ x, z, y: h });
      else if (o >= '1' && o <= '3') this.levers.push({ x, z, y: h, kind: o.charCodeAt(0) - 49 });
      else if (o === '^') this.spikes[ci] = 1;
      else if (o === 'k') this.keyHome = { x: x + 0.5, y: h, z: z + 0.5 };
      else if (o === 'K') this.lockCells.push({ x, z, y: h });
      else if (o === '%') {
        const id = this.crumbs.length;
        this.crumbs.push({ x, z, y: h - 1 });
        for (let y = 1; y < h; y++) this.setV(x, y, z, V_AIR, 0);
        this.setV(x, h - 1, z, V_CRUMB, id);
      }
    }
    for (const e of lv.extra || []) if (e.t === 'plate') this.plates.push({ x: e.x, z: e.z, y: e.y, kind: e.kind });
    // doors and locks stand from their floor up to the tallest wall beside them (at least 4 high)
    const topBeside = (c) => {
      let t = c.y + 4;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = c.x + dx, nz = c.z + dz;
        if (nx >= 0 && nz >= 0 && nx < W && nz < D) t = Math.max(t, this.base[nz * W + nx]);
      }
      return Math.min(t, this.HT);
    };
    for (let k = 0; k < 3; k++) for (const d of this.doors[k]) d.top = topBeside(d);
    for (const c of this.lockCells) c.top = topBeside(c);
    this.plateN = [0, 0, 0];
    for (const p of this.plates) this.plateN[p.kind]++;
    this.movers = lv.movers.map((m) => {
      const dist = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1], m.b[2] - m.a[2]);
      const legF = Math.max(1, Math.round(dist / m.speed));
      return { ...m, legF, period: 2 * (legF + m.wait) };
    });
    if (!this.start || !this.exit) throw new Error(lv.name + ': needs S and E');
  }

  vi(x, y, z) { return (y * this.D + z) * this.W + x; }
  setV(x, y, z, k, id) { const i = this.vi(x, y, z); this.vox[i] = k; this.voxId[i] = id; }
  // solid for bodies right now?
  solid(x, y, z) {
    if (x < 0 || z < 0 || x >= this.W || z >= this.D) return y < this.HT + 20;
    if (y < 0) return false;
    if (y >= this.HT) return false;
    const i = this.vi(x, y, z);
    const k = this.vox[i];
    if (k === V_AIR) return this.doorOrLockAt(x, y, z);
    if (k === V_CRUMB) return this.crumbT[this.voxId[i]] < CRUMT;
    return true;
  }
  doorOrLockAt(x, y, z) {
    const g = this.doorGrid[z * this.W + x];
    if (g === 0) return false;
    if (g <= 3) { const k = g - 1; if (this.doorOpen[k]) return false; const d = this.doorCell[z * this.W + x]; return y >= d.y && y < d.top; }
    if (this.lockOpen) return false;
    const c = this.doorCell[z * this.W + x]; return y >= c.y && y < c.top;
  }

  // ---------------------------------------------------------------- a take begins
  reset(nBodies) {
    const W = this.W;
    this.t = 0;
    this.doorGrid = new Uint8Array(W * this.D);
    this.doorCell = [];
    for (let k = 0; k < 3; k++) for (const d of this.doors[k]) { this.doorGrid[d.z * W + d.x] = k + 1; this.doorCell[d.z * W + d.x] = d; }
    for (const c of this.lockCells) { this.doorGrid[c.z * W + c.x] = 4; this.doorCell[c.z * W + c.x] = c; }
    this.doorOpen = [false, false, false];
    this.held = [false, false, false];
    this.lever = [false, false, false];
    this.leverTouch = this.levers.map(() => 0);   // bit per body: touching it last frame
    this.crumbT = this.crumbs.map(() => -1);       // -1 untouched, else frames since first foot (>= CRUMT gone)
    this.crumbT = Int32Array.from(this.crumbT);
    this.crumbT.fill(-1);
    // (-1 < CRUMT so an untouched slab is solid)
    this.lockOpen = false;
    this.key = this.keyHome ? { state: 'lying', who: -1 } : null;   // lying | carried | used | lost
    this.bodies = [];
    for (let i = 0; i < nBodies; i++) this.bodies.push(this.newBody(i));
    this.win = false; this.liveDead = false; this.plateHeld = this.plates.map(() => false);
    this.events = [];
    this.moverState = this.movers.map((m) => ({ x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, vx: 0, vy: 0, vz: 0 }));
    this.placeMovers(true);
  }
  newBody(i) {
    const s = this.start;
    return { i, x: s.x, y: s.y, z: s.z, vx: 0, vy: 0, vz: 0, dx: 0, dy: 0, dz: 0, gnd: true, coy: COYOTE, jb: 0,
      jPrev: 0, on: -1, alive: true, yaw: 0, walk: 0, done: false, landed: false, hasKey: false };
  }

  moverPos(m, t) {
    let u = t % m.period;
    let f;
    if (u < m.wait) f = 0;
    else if (u < m.wait + m.legF) f = (u - m.wait) / m.legF;
    else if (u < 2 * m.wait + m.legF) f = 1;
    else f = 1 - (u - 2 * m.wait - m.legF) / m.legF;
    return [m.a[0] + (m.b[0] - m.a[0]) * f, m.a[1] + (m.b[1] - m.a[1]) * f, m.a[2] + (m.b[2] - m.a[2]) * f];
  }
  placeMovers(first) {
    for (let k = 0; k < this.movers.length; k++) {
      const m = this.movers[k], s = this.moverState[k];
      const [x, y, z] = this.moverPos(m, this.t);
      if (first) { s.dx = s.dy = s.dz = 0; }
      else { s.dx = x - s.x; s.dy = y - s.y; s.dz = z - s.z; }
      s.x = x; s.y = y; s.z = z;
    }
  }

  // ---------------------------------------------------------------- one frame
  // inputs[i] = { mx, mz, j } for each body; mx, mz in -127..127 (world axes), j 0/1 (jump held)
  step(inputs) {
    this.events.length = 0;
    this.t++;
    this.placeMovers(false);
    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i];
      if (!b.alive) continue;
      this.updateBody(b, inputs[i] || NOIN);
    }
    this.hazards();
    this.platesStep();
    this.leversStep();
    this.doorsStep();
    this.crumbleStep();
    this.keyStep();
    this.checkExit();
  }

  updateBody(b, inp) {
    const ox = b.x, oy = b.y, oz = b.z;
    // riding: whoever (or whatever) you stand on carries you
    if (b.on >= 0) {
      const c = b.on < 100 ? this.bodies[b.on] : this.moverState[b.on - 100];
      b.x += c.dx; b.y += c.dy; b.z += c.dz;
      this.pushOut(b);
    }
    const ride = b.on;
    b.on = -1;

    // run: approach the target velocity
    let ix = inp.mx / 127, iz = inp.mz / 127;
    let mag = Math.sqrt(ix * ix + iz * iz);
    if (mag > 1) { ix /= mag; iz /= mag; mag = 1; }
    if (mag < 0.2) { ix = 0; iz = 0; mag = 0; }
    let tx = ix * RUN, tz = iz * RUN;
    let acc;
    if (b.gnd) acc = mag > 0 ? ACC_G : DEC_G;
    else {
      acc = ACC_A;
      if (mag > 0) {
        // steering the way you're already going faster than a run: keep that speed (a ride's push carries you)
        const dx = ix / mag, dz = iz / mag;
        const par = b.vx * dx + b.vz * dz;
        if (par > RUN * mag) { tx = dx * par; tz = dz * par; }
      } else { tx = b.vx; tz = b.vz; }     // no input in the air: keep drifting
    }
    const ex = tx - b.vx, ez = tz - b.vz;
    const el = Math.sqrt(ex * ex + ez * ez);
    if (el <= acc) { b.vx = tx; b.vz = tz; } else { b.vx += ex / el * acc; b.vz += ez / el * acc; }

    // jump: a press is remembered for a few frames, and the ground for a few after leaving it
    const press = inp.j && !b.jPrev;
    b.jPrev = inp.j;
    if (press) b.jb = JBUF; else if (b.jb > 0) b.jb--;
    if (b.jb > 0 && b.coy > 0) {
      b.jb = 0; b.coy = 0;
      b.vy = JUMPV; b.gnd = false;
      if (ride >= 0) {   // jumping off someone moving: take their speed with you
        const c = ride < 100 ? this.bodies[ride] : this.moverState[ride - 100];
        b.vx += c.dx; b.vz += c.dz;
      }
      this.events.push({ e: 'jump', i: b.i });
    }
    // gravity: hold jump on the way up to go higher
    const g = (b.vy > 0 && inp.j) ? G_HOLD : G_FALL;
    b.vy -= g;
    if (b.vy < -MAXFALL) b.vy = -MAXFALL;

    // move across (x, then z), stopping at walls
    if (b.vx !== 0) { b.x += b.vx; if (this.hitsWorld(b)) { b.x = this.resolveAxis(b, 'x', b.vx); b.vx = 0; } }
    if (b.vz !== 0) { b.z += b.vz; if (this.hitsWorld(b)) { b.z = this.resolveAxis(b, 'z', b.vz); b.vz = 0; } }

    // move down or up
    const wasGnd = b.gnd;
    const prevFeet = b.y;
    b.y += b.vy;
    b.gnd = false;
    if (b.vy <= 0) {
      if (this.hitsWorld(b)) { b.y = Math.floor(b.y + 1 - EPS); b.vy = 0; b.gnd = true; while (this.hitsWorld(b)) b.y += 1; }
      // standing on older bodies and on moving platforms (from above only)
      let best = -Infinity, who = -1;
      for (let j = 0; j < b.i; j++) {
        const c = this.bodies[j];
        if (!c.alive) continue;
        if (Math.abs(c.x - b.x) >= 2 * R || Math.abs(c.z - b.z) >= 2 * R) continue;
        const top = c.y + H, prevTop = top - c.dy;
        if (prevFeet >= Math.min(top, prevTop) - 0.06 && b.y <= top + EPS && top > best) { best = top; who = j; }
      }
      for (let k = 0; k < this.movers.length; k++) {
        const m = this.movers[k], s = this.moverState[k];
        if (Math.abs(s.x - b.x) >= m.w / 2 + R || Math.abs(s.z - b.z) >= m.d / 2 + R) continue;
        const top = s.y, prevTop = top - s.dy;
        if (prevFeet >= Math.min(top, prevTop) - 0.06 && b.y <= top + EPS && top > best) { best = top; who = 100 + k; }
      }
      if (who >= 0 && best >= b.y - EPS) {
        b.y = best; b.vy = 0; b.gnd = true; b.on = who;
        if (this.hitsWorld(b)) { /* squeezed under a ceiling: stay put */ }
      }
    } else if (this.hitsWorld(b)) {
      // rising into a ceiling: bump it
      b.y = Math.ceil(b.y + H) - 1 - H; if (b.y < prevFeet) b.y = prevFeet;
      b.vy = 0;
    }
    if (b.gnd) { if (!wasGnd && prevFeet - b.y > -1) this.events.push({ e: 'land', i: b.i, v: -b.vy }); b.coy = COYOTE; }
    else if (b.coy > 0) b.coy--;

    b.dx = b.x - ox; b.dy = b.y - oy; b.dz = b.z - oz;
    const sp = Math.sqrt(b.vx * b.vx + b.vz * b.vz);
    if (sp > 0.01) b.yaw = Math.atan2(b.vx, b.vz);
    b.walk += b.gnd ? sp : 0;
    if (b.y < -3) this.kill(b, 'fall');
  }

  // body box overlaps solid voxels?
  hitsWorld(b) {
    const x0 = Math.floor(b.x - R + EPS), x1 = Math.floor(b.x + R - EPS);
    const z0 = Math.floor(b.z - R + EPS), z1 = Math.floor(b.z + R - EPS);
    const y0 = Math.floor(b.y + EPS), y1 = Math.floor(b.y + H - EPS);
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (this.solid(x, y, z)) return true;
    return false;
  }
  resolveAxis(b, ax, v) {
    const c = b[ax];
    if (v > 0) return Math.floor(c + R) - R - EPS * 10;
    return Math.ceil(c - R) + R + EPS * 10;
  }
  // after being carried into a wall: back out along the carry
  pushOut(b) {
    if (!this.hitsWorld(b)) return;
    for (const ax of ['x', 'z']) {
      const keep = b[ax];
      for (const s of [1, -1]) {
        b[ax] = s > 0 ? Math.floor(keep + R) - R - EPS * 10 : Math.ceil(keep - R) + R + EPS * 10;
        if (!this.hitsWorld(b)) return;
      }
      b[ax] = keep;
    }
  }

  kill(b, why) {
    if (!b.alive) return;
    b.alive = false;
    if (b.hasKey) { b.hasKey = false; this.key.state = 'lost'; this.events.push({ e: 'keylost', i: b.i }); }
    if (b.i === this.bodies.length - 1) { this.liveDead = why; this.events.push({ e: 'die', i: b.i, why }); }
    else this.events.push({ e: 'poof', i: b.i, why });
  }
  cellOf(b) { return [Math.floor(b.x), Math.floor(b.z)]; }
  // feet on a cell's top (a little inside it)
  onCell(b, x, z, y, inset) {
    if (Math.abs(b.y - y) > 0.08 || !b.gnd) return false;
    return b.x + R > x + inset && b.x - R < x + 1 - inset && b.z + R > z + inset && b.z - R < z + 1 - inset;
  }

  hazards() {
    for (const b of this.bodies) {
      if (!b.alive) continue;
      const x0 = Math.floor(b.x - R + 0.15), x1 = Math.floor(b.x + R - 0.15);
      const z0 = Math.floor(b.z - R + 0.15), z1 = Math.floor(b.z + R - 0.15);
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        if (x < 0 || z < 0 || x >= this.W || z >= this.D) continue;
        const ci = z * this.W + x;
        // the points are low: brushing past above them is safe
        if (this.spikes[ci] && b.y < this.base[ci] + 0.35) { this.kill(b, 'spikes'); }
      }
    }
  }

  platesStep() {
    const cnt = [0, 0, 0];
    this.plateHeld = this.plateHeld || [];
    for (let p = 0; p < this.plates.length; p++) {
      const pl = this.plates[p];
      let held = false;
      for (const b of this.bodies) if (b.alive && this.onCell(b, pl.x, pl.z, pl.y, 0.12)) { held = true; break; }
      if (held && !this.plateHeld[p]) this.events.push({ e: 'plate', p, on: true });
      if (!held && this.plateHeld[p]) this.events.push({ e: 'plate', p, on: false });
      this.plateHeld[p] = held;
      if (held) cnt[pl.kind]++;
    }
    for (let k = 0; k < 3; k++) this.held[k] = this.plateN[k] > 0 && cnt[k] === this.plateN[k];
  }

  leversStep() {
    for (let l = 0; l < this.levers.length; l++) {
      const lv = this.levers[l];
      let mask = 0;
      for (const b of this.bodies) {
        if (!b.alive) continue;
        const touch = b.x + R > lv.x + 0.3 && b.x - R < lv.x + 0.7 && b.z + R > lv.z + 0.3 && b.z - R < lv.z + 0.7 && b.y < lv.y + 1.1 && b.y + H > lv.y;
        if (touch) {
          mask |= 1 << b.i;
          if (!(this.leverTouch[l] & (1 << b.i))) {   // a new touch flips it, once
            this.lever[lv.kind] = !this.lever[lv.kind];
            this.events.push({ e: 'lever', l, kind: lv.kind, i: b.i });
          }
        }
      }
      this.leverTouch[l] = mask;
    }
  }

  doorsStep() {
    for (let k = 0; k < 3; k++) {
      if (!this.doors[k].length) continue;
      const want = this.held[k] !== this.lever[k];   // a flipped lever turns it the other way
      if (want === this.doorOpen[k]) continue;
      if (!want && this.doorBusy(this.doors[k])) continue;   // closing: not while someone stands in the doorway
      this.doorOpen[k] = want;
      this.events.push({ e: 'door', k, open: want });
    }
  }
  doorBusy(cells) {
    for (const b of this.bodies) {
      if (!b.alive) continue;
      for (const c of cells) {
        if (b.x + R > c.x && b.x - R < c.x + 1 && b.z + R > c.z && b.z - R < c.z + 1 && b.y < c.top && b.y + H > c.y) return true;
      }
    }
    return false;
  }

  crumbleStep() {
    for (let c = 0; c < this.crumbs.length; c++) {
      const cr = this.crumbs[c];
      if (this.crumbT[c] >= 0) {
        if (this.crumbT[c] < CRUMT) { this.crumbT[c]++; if (this.crumbT[c] === CRUMT) this.events.push({ e: 'crumble', c }); }
        continue;
      }
      for (const b of this.bodies) {
        if (b.alive && this.onCell(b, cr.x, cr.z, cr.y + 1, 0.02)) { this.crumbT[c] = 0; this.events.push({ e: 'crack', c }); break; }
      }
    }
    // standing on a slab that just went: fall
    for (const b of this.bodies) if (b.alive && b.gnd && b.on < 0 && !this.hitsWorldBelow(b)) { b.gnd = false; }
  }
  hitsWorldBelow(b) {
    b.y -= 0.02; const r = this.hitsWorld(b); b.y += 0.02; return r;
  }

  keyStep() {
    const k = this.key;
    if (!k) return;
    if (k.state === 'lying') {
      const h = this.keyHome;
      for (const b of this.bodies) {
        if (!b.alive) continue;
        if (Math.abs(b.x - h.x) < R + 0.25 && Math.abs(b.z - h.z) < R + 0.25 && b.y < h.y + 1 && b.y + H > h.y) {
          k.state = 'carried'; k.who = b.i; b.hasKey = true; this.events.push({ e: 'key', i: b.i }); break;
        }
      }
    } else if (k.state === 'carried') {
      const b = this.bodies[k.who];
      for (const c of this.lockCells) {
        if (b.x + R + 0.12 > c.x && b.x - R - 0.12 < c.x + 1 && b.z + R + 0.12 > c.z && b.z - R - 0.12 < c.z + 1 && b.y < c.top && b.y + H + 0.1 > c.y) {
          this.lockOpen = true; k.state = 'used'; b.hasKey = false; this.events.push({ e: 'lock', i: b.i }); break;
        }
      }
    }
  }

  checkExit() {
    const b = this.bodies[this.bodies.length - 1];
    if (!b || !b.alive) return;
    const e = this.exit;
    if (b.x > e.x + 0.15 && b.x < e.x + 0.85 && b.z > e.z + 0.15 && b.z < e.z + 0.85 && b.y < e.y + 0.6 && b.y >= e.y - 0.05) {
      if (!this.win) this.events.push({ e: 'win' });
      this.win = true;
    }
  }

  // what the renderer needs to draw this frame (also kept per frame for the visible rewind)
  snap() {
    return {
      t: this.t,
      b: this.bodies.map((b) => [b.x, b.y, b.z, b.yaw, b.alive ? 1 : 0, b.walk, b.gnd ? 1 : 0, b.hasKey ? 1 : 0, b.vy]),
      d: this.doorOpen.slice(), l: this.lever.slice(), lk: this.lockOpen,
      c: Array.from(this.crumbT), k: this.key ? this.key.state : null, m: this.moverState.map((s) => [s.x, s.y, s.z]),
      p: (this.plateHeld || []).slice(),
    };
  }
}

export const NOIN = { mx: 0, mz: 0, j: 0 };

// ---------------------------------------------------------------- tapes
// A take is three byte lanes (mx, mz, jump), one entry a frame, up to the frame it was kept.
export class Take {
  constructor(frames) { this.mx = new Int8Array(frames); this.mz = new Int8Array(frames); this.j = new Uint8Array(frames); this.len = 0; }
  push(inp) { const n = this.len++; this.mx[n] = inp.mx; this.mz[n] = inp.mz; this.j[n] = inp.j; }
  at(t) { if (t >= this.len) return NOIN; return { mx: this.mx[t], mz: this.mz[t], j: this.j[t] }; }
  // run-length text, for sharing a solution as a link
  encode() {
    let out = [];
    let i = 0;
    while (i < this.len) {
      let n = 1;
      while (i + n < this.len && this.mx[i + n] === this.mx[i] && this.mz[i + n] === this.mz[i] && this.j[i + n] === this.j[i] && n < 4095) n++;
      out.push(n, this.mx[i] & 255, this.mz[i] & 255, this.j[i]);
      i += n;
    }
    return out;
  }
  static decode(arr, frames) {
    const t = new Take(frames);
    for (let i = 0; i + 3 < arr.length; i += 4) {
      const n = arr[i], mx = (arr[i + 1] << 24) >> 24, mz = (arr[i + 2] << 24) >> 24, j = arr[i + 3];
      for (let k = 0; k < n && t.len < frames; k++) t.push({ mx, mz, j });
    }
    return t;
  }
}
