// Carriage: people walking round each other. Everybody on their feet is in here (enrol), you too. step() moves somebody along the path they're on,
// and if anybody's near it picks the best way to go just now: on, or a bit to one side, or slower, or wait. Meeting, both keep to their right.
// Nobody takes a step that would put them inside somebody else. Held up, they look for another way round, and whoever stands in the way moves on if
// they're only on a round; it's when nothing has worked for a whole minute (STUCK) that they squeeze through. moving.js has the path itself.
import { pointAt, stepAlong } from './moving.js';
import { wrap, clamp } from './util.js';

const LOOK = 2.6, SOON = 2.2, STUCK = 60, YOU = 0.18, SPARE = 0.13;      // metres; seconds; seconds; your half-width; the room people like to leave
const TURNS = [0, -0.2, 0.2, -0.4, 0.4, -0.65, 0.65, -0.95, 0.95, -1.3, 1.3, -1.75, 1.75, -2.4, 2.4, Math.PI];

// the train's one crowd, made the first time it's wanted
const made = new WeakMap();
export function crowdOf(train, grid, you) { if (!made.has(train)) made.set(train, makeCrowd(grid, you)); return made.get(train); }
function makeCrowd(grid, you) {
  const all = [], near = [], me0 = { me: you, r: YOU, on: () => you.mode === 'walk', vx: 0, vz: 0, you: true };
  const free = (x, z) => { const [i, j] = grid.cell(x, z); return i >= 0 && j >= 0 && i < grid.W && j < grid.Hn && !grid.g[j * grid.W + i]; };
  const clear = (ax, az, bx, bz) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.05); for (let i = 1; i <= n; i++) if (!free(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true;
  };
  // o: { me, r (half their width), on(): on their feet, and to be seen; moveOn(): off to the next place, if they're free to; again(others): find another way }
  function enrol(o) { const b = { ...o, on: o.on, vx: 0, vz: 0, held: 0, mark: 0, turn: 0, lookAgain: 0, n: all.length, by: null }; all.push(b); return b; }
  // once a frame: how fast everybody's going
  const track = (b, dt) => {
    const x = b.me.x, z = b.me.z, d = b.lx === undefined ? 9 : Math.hypot(x - b.lx, z - b.lz), k = Math.min(1, dt * 10);
    if (d > 0.5) b.vx = b.vz = 0; else { b.vx += ((x - b.lx) / dt - b.vx) * k; b.vz += ((z - b.lz) / dt - b.vz) * k; } b.lx = x; b.lz = z;
  };
  function look(dt) { track(me0, dt); for (const b of all) track(b, dt); }
  // is anybody on their feet at this spot?
  function taken(x, z, b, r = b.r) {
    for (const o of all) if (o !== b && o.on() && !(o.me.ghost > 0) && Math.hypot(o.me.x - x, o.me.z - z) < r + o.r) return o;
    return me0.on() && Math.hypot(you.x - x, you.z - z) < r + YOU ? me0 : null;
  }

  // on along their path by v metres a second; says how fast they really went. nearly: they'll stop beside the place they're going to, if it's taken
  function step(b, v, dt, nearly) {
    const me = b.me; near.length = 0; b.by = null; if (me.path !== b.path) { b.path = me.path; b.mark = 0; b.turn = 0; }
    if (!(me.ghost > 0)) {
      for (const o of all) if (o !== b && Math.abs(o.me.z - me.z) < LOOK && o.on() && !(o.me.ghost > 0) && Math.hypot(o.me.x - me.x, o.me.z - me.z) < LOOK) near.push(o);
      if (me0.on() && Math.hypot(you.x - me.x, you.z - me.z) < LOOK) near.push(me0);
    }
    const [hx, hz] = pointAt(me, me.s), off = Math.hypot(me.x - hx, me.z - hz);
    if (v <= 0) return 0;                                                              // (a door's opening)
    if (!near.length && off < 0.03) { stepAlong(me, v * dt, dt); b.held = 0; b.mark = me.s; b.sx = b.sz = undefined; return v; }

    // where they're making for: as far along the path as they can go straight to
    const end = me.path[me.path.length - 1], toEnd = Math.hypot(end.x - me.x, end.y - me.z); let tx = hx, tz = hz, far = 0;
    for (const L of [1.1, 0.8, 0.5, 0.25, 0.1]) { const [x, z] = pointAt(me, Math.min(me.len, me.s + L)); if (L === 0.1 || clear(me.x, me.z, x, z)) { tx = x; tz = z; far = L; break; } }
    const last = me.s > me.len - 1.2 && toEnd < 1.2;
    if (last && toEnd < 0.8 && nearly) { const o = taken(end.x, end.y, b); if (o && Math.hypot(o.vx, o.vz) < 0.2) { me.s = me.len; b.held = 0; return 0; } }
    if (Math.hypot(tx - me.x, tz - me.z) < 1e-3) { tx = end.x; tz = end.y; }
    const hd = Math.atan2(tx - me.x, tz - me.z), inFree = free(me.x, me.z), dist = Math.min(v * dt, Math.max(0.0005, Math.hypot(tx - me.x, tz - me.z)));

    // what each way of going would cost: turning aside, slowing down, and how close it soon brings them to somebody
    let best = 1e9, bx = 0, bz = 0, bt = 0;
    const weigh = (a, k) => {
      const x = Math.sin(hd + a), z = Math.cos(hd + a), vx = x * v * k, vz = z * v * k;
      if (a !== 0 && k && inFree && !(free(me.x + x * 0.12, me.z + z * 0.12) && free(me.x + x * 0.26, me.z + z * 0.26))) return;
      if (a !== 0 && !inFree && !free(me.x + x * 0.2, me.z + z * 0.2)) return;
      let c = Math.abs(a) * 0.5 + (1 - k) * (1.3 + b.held * 0.5) + (k ? Math.abs(wrap(a - b.turn)) * 0.12 : 0);
      if (Math.abs(a) > 2 && b.held < 3) c += 3;
      for (const o of near) {
        const px = o.me.x - me.x, pz = o.me.z - me.z, d = Math.hypot(px, pz), R = b.r + o.r, like = R + SPARE, wx = vx - o.vx, wz = vz - o.vz, w2 = wx * wx + wz * wz;
        if (k && d < R + 0.06 && Math.hypot(px - x * dist * k, pz - z * dist * k) < Math.min(d, R)) return;      // into them: no
        const t = w2 > 1e-4 ? clamp((px * wx + pz * wz) / w2, 0, SOON) : 0, gap = Math.hypot(px - wx * t, pz - wz * t);
        if (gap < like) c += (1.2 + 2.6 * (like - gap) / like) * (1 - t / SOON * 0.75);
        if (a > 0 && t > 0 && o.vx * vx + o.vz * vz < -0.05 && gap < like + 0.5) c += 0.45;                            // meeting: to the right
      }
      if (c < best) { best = c; bx = vx; bz = vz; bt = a; }
    };
    for (const a of TURNS) { weigh(a, 1); weigh(a, 0.5); } weigh(0, 0);

    // smoothly, but never into anybody
    const k = Math.min(1, dt * 9), was = b.sx === undefined; let sx = (was ? b.vx : b.sx) + (bx - (was ? b.vx : b.sx)) * k, sz = (was ? b.vz : b.sz) + (bz - (was ? b.vz : b.sz)) * k;
    const ok = (sx, sz) => { const x = me.x + sx * dt, z = me.z + sz * dt; if (inFree && bt !== 0 && !free(x, z)) return false;
      for (const o of near) { const d = Math.hypot(o.me.x - me.x, o.me.z - me.z); if (Math.hypot(o.me.x - x, o.me.z - z) < Math.min(d - 1e-5, b.r + o.r)) return false; } return true; };
    if (!ok(sx, sz)) { sx = bx; sz = bz; if (!ok(sx, sz)) sx = sz = 0; }
    if (last && Math.hypot(sx, sz) * dt > toEnd) { sx = (end.x - me.x) / dt; sz = (end.y - me.z) / dt; if (!ok(sx, sz)) sx = sz = 0; }
    b.sx = sx; b.sz = sz; b.turn = bt; me.x += sx * dt; me.z += sz * dt; const went = Math.hypot(sx, sz);
    if (went > 0.15) me.yaw += wrap(Math.atan2(sx, sz) - me.yaw) * Math.min(1, dt * 6);

    // how far along the path that is
    let bs = me.s, bd = 1e9; for (let s = me.s; s <= Math.min(me.len, me.s + Math.max(0.12, went * dt * 3)) + 1e-6; s += 0.02) { const [x, z] = pointAt(me, Math.min(me.len, s)), d = Math.hypot(x - me.x, z - me.z); if (d < bd - 1e-6) { bd = d; bs = s; } }
    if (far > 0.4 && bd > 0.5) bs = Math.max(bs, me.s + went * dt * 0.8);                                            // (round the outside of a bend)
    me.s = Math.min(bs, me.len - 0.02);
    if (last && Math.hypot(end.x - me.x, end.y - me.z) < 0.04) me.s = me.len;

    // held up?
    if (me.s > b.mark + 0.3) { b.mark = me.s; b.held = 0; } else b.held += dt;
    if (b.held > 1) {
      let bd = 9; for (const o of near) { const d = Math.hypot(o.me.x - me.x, o.me.z - me.z) - (Math.cos(Math.atan2(o.me.x - me.x, o.me.z - me.z) - hd) > 0 ? 0.6 : 0); if (d < bd) { bd = d; b.by = o; } }
      if (b.by && b.by.moveOn) b.by.moveOn();
      if (b.held > 2.2 + b.n % 5 * 0.5 && (b.lookAgain -= dt) <= 0) { b.lookAgain = 5; if (b.again) b.again(near.map((o) => [o.me.x, o.me.z, o.r + 0.24])); }
      if (b.held > STUCK) { me.ghost = 4; b.held = 0; crowd.through++; }
    }
    return went;
  }
  // (squeezing by lasts until they're out of each other)
  const clearOf = (b) => !taken(b.me.x, b.me.z, b);
  const crowd = { enrol, look, step, taken, clearOf, all, you: me0, through: 0 }; return crowd;
}
