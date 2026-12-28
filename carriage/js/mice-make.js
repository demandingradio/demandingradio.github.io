// Carriage, the mice: fetching and making a tunnel. Making one takes the best part of a second, so it's done a few milliseconds at a time,
// between pictures. Only one is kept: the one for the vent you're near. makeTunnels is called once, by mice.js, with:
//   A       what main.js gave mice.js (scene, renderer, post, snd() are used here)
//   Y       where you've got to (mice.js): it hurries if you're already on your way in
//   cam     the small camera the tunnels are drawn with
//   people()   everybody aboard, for the leap
// It gives back one object, made, which is kept up to date here and read live by everybody else (so ask it each time: don't keep a copy):
//   kit     everything the fetched files export, or null until they've come
//   ride    the tunnel that's ready: { k: its car, track, surf, theme, draw, trail }, or null
//   making  the one being made: { k, p: its promise }, or null; blocked: { k, until }, one that couldn't be made
//   music   the tunnel's tune, if it has one (mice-music.js)
//   snd     the sounds (enter, in mice-ride.js, makes them if they haven't come by then); leap: the leap through a car
//   self    your own whiskers and paws; guide: the mouse that shows you the way
//   make(k), getSound()   ask for a tunnel, and for the sounds
import { bitByBit } from './mice-path.js';
import { yourself } from './mice-self.js';
import { RideMusic } from './mice-music.js';

export function makeTunnels({ A, Y, cam, people }) {
  const { scene, renderer, post } = A;
  // blocked: one that couldn't be made, and when it's worth trying again without being asked
  const made = { kit: null, ride: null, making: null, snd: null, music: new RideMusic(), leap: null, self: null, guide: null, blocked: { k: 0, until: 0 }, make, getSound };
  const breathe = () => new Promise((r) => setTimeout(r, 4));
  // (a long sum, a little at a time; quicker if you're already on your way in and waiting for it)
  const slowly = (job) => bitByBit(job, breathe, () => (Y.state === 'suck' ? 40 : 7));
  // (one fetch, however many ask; if it fails, the next to ask starts another)
  let asked = null; const getKit = () => (asked ||= fetchKit().catch((e) => { asked = null; throw e; }));
  async function fetchKit() {
    const [lines, track, surf, themes, draw, mouse, sound, leaps, sums] = await Promise.all(['lines', 'track', 'surf', 'themes', 'draw', 'mouse', 'sound',
      'leap', 'path'].map((n) => import(`./mice-${n}.js`)));
    const all = { ...lines, ...track, ...surf, ...themes, ...draw, ...mouse, ...sound, ...leaps, ...sums }; await slowly(all.shapesInSteps());
    made.self = yourself(all); await breathe(); made.guide = all.makeMouse({ size: 0.95, board: true }); await breathe();
    made.leap = all.makeLeap({ scene, people }); return made.kit = all;
  }
  // every surface's program, asked for one at a time; all: what comes back when each is ready
  function* programs(s, all) {
    const l = new Map();
    s.traverse((o) => {
      if (o.material) l.set([[].concat(o.material).map((m) => m.uuid), o.type, o.isInstancedMesh, !!o.instanceColor, Object.keys(o.geometry.attributes)].join(), o);
    });
    for (const o of l.values()) {
      const was = renderer.getRenderTarget(); renderer.setRenderTarget(post.rtMain);
      all.push(renderer.compileAsync({ traverse: (f) => f(o), traverseVisible() {} }, cam, s)); renderer.setRenderTarget(was); yield;
    }
  }
  // (one at a time: the one you're near)
  function make(k) {
    if (made.ride && made.ride.k === k) return Promise.resolve(made.ride); if (made.making && made.making.k === k) return made.making.p;
    const before = made.making && made.making.p, p = (async () => {
      if (before) await before; await getKit(); made.music.load(k);
      if (made.ride) { made.ride.draw.scene.remove(made.guide.root); made.ride.draw.dispose(); made.ride = null; }
      await breathe();
      const theme = made.kit.THEMES[k], track = await slowly(made.kit.trackInSteps(made.kit.LINES[k])), surf = await slowly(made.kit.surfInSteps(track)),
        trail = await slowly(surf.recordInSteps());
      await breathe();
      const draw = await made.kit.drawTunnel(track, theme, k, breathe, slowly); draw.scene.add(made.guide.root);
      if (track.leaps.length) made.leap.warm(); await breathe();
      const ready = [];
      await slowly(programs(draw.scene, ready));
      await slowly(programs(made.self.scene, ready));
      await Promise.race([Promise.all(ready), new Promise((r) => setTimeout(r, 4000))]);
      for (const m of Object.values(draw.mats)) { renderer.initTexture(m.map); await breathe(); }
      if (made.making && made.making.p === p) made.making = null; return made.ride = { k, track, surf, theme, draw, trail };
    })().catch((e) => {
      console.warn('that tunnel is blocked:', e);
      made.blocked = { k, until: performance.now() + 30000 };
      if (made.making && made.making.p === p) made.making = null;
      return null;
    });
    made.making = { k, p }; return p;
  }
  let hearing = false;                                               // (being fetched; or it couldn't be, and is left alone for half a minute)
  async function getSound() {
    if (hearing) return; hearing = true;
    try { await getKit(); if (!made.snd && A.snd()) made.snd = new made.kit.MiceSound(A.snd()); hearing = false; }
    catch (e) { setTimeout(() => { hearing = false; }, 30000); }
  }
  return made;
}
