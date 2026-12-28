// Carriage: how anybody on the train gets about, June and the cast alike: along a path, through the doors on
// it, round to face something, into and out of a seat, and onto their back in bed. `me` is a person's own
// state: where they are (x, y, z, yaw), and the path they're on (path, seg, s along it, len).
import * as THREE from '../vendor/three.module.js';
import { STANDING, FINGERS } from './people.js';
import { carFront } from './train.js';
import { crossT } from './walkmap.js';
import { wrap } from './util.js';

// start along a path: how far along it each piece begins, and how long it is
export function layPath(me, pts) {
  me.path = pts; me.s = 0; me.len = 0; me.seg = [];
  for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); me.seg.push([me.len, l]); me.len += l; }
}
// the point s metres along it
export function pointAt(me, s) {
  let i = 0; while (i < me.seg.length - 1 && s > me.seg[i][0] + me.seg[i][1]) i++;
  const [from, l] = me.seg[i], k = l > 0 ? Math.min(1, Math.max(0, (s - from) / l)) : 1, a = me.path[i], b = me.path[i + 1];
  return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k];
}
// the doors it goes through, each with how far along the path it is
export function doorsAlong(me, use, room) {
  const out = [], pts = me.path;
  for (const D of [...use.doors.map((d) => ({ d, box: d.box, isRoom: false })), { d: room.door, box: room.door.box, isRoom: true }]) {
    for (let i = 1; i < pts.length; i++) {
      const k = crossT(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, D.box);
      if (k >= 0) { out.push({ ...D, at: me.seg[i - 1][0] + k * me.seg[i - 1][1] }); break; }
    }
  }
  return out;
}
// step along it, looking a little ahead
export function stepAlong(me, dist, dt) {
  me.s = Math.min(me.len, me.s + dist);
  const [x, z] = pointAt(me, me.s), [lx, lz] = pointAt(me, Math.min(me.len, me.s + 0.45));
  me.x = x; me.z = z;
  if (Math.hypot(lx - x, lz - z) > 0.05) me.yaw += wrap(Math.atan2(lx - x, lz - z) - me.yaw) * Math.min(1, dt * 6);
}
// go on by another way, from where they are; the doors they'd opened and not yet shut are still theirs to shut
export function goRound(me, pts, use, room) {
  const old = me.doors.filter((D) => D.done && !D.shut); layPath(me, pts);
  me.doors = doorsAlong(me, use, room).map((D) => { const o = old.find((q) => q.d === D.d); return o ? { ...D, done: true } : D; });
  for (const o of old) if (o.d.owed && !me.doors.some((D) => D.d === o.d)) o.d.open = o.d.owed = false;
}
// shut a door they've come through, if one of them opened it and nobody else is in the doorway
export function shutBehind(D, body, crowd) {
  const b = D.box; if (D.d.owed && !crowd.taken((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, body, 0.7)) D.d.open = D.d.owed = false;
}
// turn toward a heading by at most `most`; says how far off it they were
export function turnTo(me, yaw, most) {
  const a = wrap(yaw - me.yaw); me.yaw += Math.sign(a) * Math.min(Math.abs(a), most); return Math.abs(a);
}

// ---------- seats and beds ----------
// the seat of that kind nearest to a place (car k, x across it, u metres back from its front wall), if there's one within so many metres
export function nearestSeat(train, [k, kind, x, u], within) {
  const car = train.cars.find((c) => c.k === k); let nearest = null, bd = within;
  for (const s of car ? car.seats : []) {
    if (s.kind !== kind) continue; const d = Math.hypot(s.near.x - x, s.near.z - (carFront(k) - u)); if (d < bd) { bd = d; nearest = s; }
  }
  return nearest;
}
// the clips that take someone into a seat and out of it, for an easy chair and for a chair at a table
export const SEAT_CLIPS = { chair: ['sit_down_chair_01', 'sit_stand_up_chair_01'], table: ['sit_down_table_right', 'sit_stand_up_table_right'] };
const hips = (clip) => clip.clip.tracks.find((t) => t.name === 'Pelvis.position').values;
// where to stand to begin sitting down, so that the clip ends in the seat (seat: { x, z, yaw, how }; sc: their size)
export function standBefore(p, seat, sc = [1, 1, 1]) {
  const c = p.clipInfo(SEAT_CLIPS[seat.how][0]), v = hips(c), cs = Math.cos(seat.yaw), sn = Math.sin(seat.yaw), px = v[0] * sc[0], pz = v[2] * sc[2];
  return { x: seat.x + px * cs + pz * sn, z: seat.z - px * sn + pz * cs, yaw: seat.yaw - (c.turn || 0) * Math.PI / 180 };
}
// where the clip for getting up from it will leave them
export function standAfter(p, seat, sc = [1, 1, 1]) {
  const c = p.clipInfo(SEAT_CLIPS[seat.how][1]), v = hips(c), yaw = seat.yaw + (c.turn || 0) * Math.PI / 180;
  const cs = Math.cos(yaw), sn = Math.sin(yaw), px = v[0] * sc[0], pz = v[2] * sc[2];
  return { x: seat.x - (px * cs + pz * sn), z: seat.z - (-px * sn + pz * cs), yaw };
}
// in bed: on their back, across the train
const lieQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1),
  new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
const UP = new THREE.Vector3(0, 1, 0);
// turn their body the way they face, or lay it down
export function turnBody(p, me) { if (me.pose === 'lie') p.group.quaternion.copy(lieQ); else p.group.quaternion.setFromAxisAngle(UP, me.yaw); }
export const LYING = [
  ...STANDING.filter(([b]) => !/Thigh|Calf|Foot|Pelvis/.test(b)),
  ['L_UpperArm', [0, 0, 1], 12], ['R_UpperArm', [0, 0, 1], -12], ['Head', [0, 0, 1], 5],
  ['L_Thigh', [1, 0, 0], -6], ['R_Thigh', [1, 0, 0], -4], ['L_Calf', [1, 0, 0], 9], ['R_Calf', [1, 0, 0], 6],
  ...FINGERS(14),
];
