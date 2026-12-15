/* Glass — the plates. Each is a lamp (or two), some things to light, maybe some walls and
 * clamped-down glass, and a tray of pieces. Every plate here has been solved by tools/solve.js.
 * want: any | red | green | blue | white (all three) | dark (must stay unlit)
 * need: the share of a full beam it must receive (for colours, of that colour's light). */
(function () {
  'use strict';
  const D = Math.PI / 180;
  window.PLATES = [
    {
      id: 'first', name: 'First light',
      note: 'A lamp, and somewhere for its light to go. Drag the mirror onto the table and turn it with the scroll wheel.',
      after: 'Light leaves a mirror at the angle it arrived.',
      sources: [{ x: 90, y: 520, a: 0, w: 10 }],
      targets: [{ x: 1000, y: 170, r: 18, want: 'any', need: 0.6 }],
      tray: { mirror: 1 },
    },
    {
      id: 'around', name: 'Around',
      note: 'Light only goes in straight lines. That has never stopped anyone.',
      after: 'Two mirrors, and the wall might as well not be there.',
      sources: [{ x: 90, y: 170, a: 0, w: 10 }],
      walls: [{ x: 620, y: 0, w: 36, h: 470 }],
      targets: [{ x: 1120, y: 170, r: 18, want: 'any', need: 0.6 }],
      tray: { mirror: 3 },
    },
    {
      id: 'half', name: 'Half',
      note: 'A half-silvered mirror keeps half of what reaches it and lets the rest through.',
      after: 'One beam, two places at once.',
      sources: [{ x: 90, y: 380, a: 0, w: 10 }],
      walls: [{ x: 300, y: 120, w: 36, h: 160 }],
      targets: [{ x: 1150, y: 380, r: 18, want: 'any', need: 0.4 }, { x: 640, y: 90, r: 18, want: 'any', need: 0.4 }],
      tray: { splitter: 1 },
    },
    {
      id: 'bend', name: 'Slant',
      note: 'Glass slows light down. Arrive at a slant and the slowing turns you.',
      after: 'It leaves parallel to how it went in, only moved over.',
      sources: [{ x: 90, y: 330, a: 0, w: 12 }],
      walls: [{ x: 900, y: 0, w: 30, h: 352 }, { x: 900, y: 390, w: 30, h: 330 }],
      targets: [{ x: 1150, y: 371, r: 16, want: 'any', need: 0.6 }],
      tray: { block: 1 },
    },
    {
      id: 'inside', name: 'Inside',
      note: 'Inside glass, light that meets the surface too steeply cannot get out. It turns back, losing nothing.',
      after: 'No silver at all. Only the glass refusing to let go.',
      sources: [{ x: 90, y: 200, a: 0, w: 10 }],
      walls: [{ x: 40, y: 250, w: 330, h: 24 }],
      targets: [{ x: 200, y: 330, r: 18, want: 'any', need: 0.55 }],
      tray: { corner: 1 },
    },
    {
      id: 'rainbow', name: 'White, undone',
      note: 'White light is every colour at once. Glass bends each of them by a slightly different amount.',
      after: 'Newton did this in a dark room in 1666, with a hole in the shutter.',
      sources: [{ x: 90, y: 150, a: 0, w: 8 }],
      targets: [{ x: 518, y: 668, r: 10, want: 'blue', need: 0.08 }, { x: 554, y: 668, r: 10, want: 'green', need: 0.2, labelUp: true }, { x: 588, y: 668, r: 10, want: 'red', need: 0.3 }],
      tray: { prism: 1 },
    },
    {
      id: 'gather', name: 'Gather',
      note: 'A lens is glass curved so that every part of a wide beam bends toward the same place.',
      after: 'All of it, in one small bright point.',
      sources: [{ x: 90, y: 360, a: 0, w: 80 }],
      walls: [{ x: 1100, y: 0, w: 30, h: 345 }, { x: 1100, y: 375, w: 30, h: 345 }],
      targets: [{ x: 1190, y: 360, r: 10, want: 'any', need: 0.7 }],
      tray: { lens: 1, mirror: 2 },
    },
    {
      id: 'only', name: 'Only red',
      note: 'A colour on its own is harder to find than white.',
      after: 'Everything else went somewhere else.',
      sources: [{ x: 90, y: 140, a: 0, w: 8 }],
      targets: [{ x: 1180, y: 560, r: 12, want: 'red', need: 0.3 }],
      tray: { prism: 1, mirror: 2 },
    },
    {
      id: 'newton', name: 'Done again',
      note: 'Someone has split this beam already. Put it back together.',
      after: 'Newton’s next experiment: the colours were in the light all along, not added by the glass.',
      sources: [{ x: 90, y: 200, a: 0, w: 8 }],
      fixed: [{ kind: 'prism', x: 190, y: 200, a: 2.5566 }],
      targets: [{ x: 1100, y: 316, r: 14, want: 'white', need: 0.22 }],
      tray: { prism: 1, lens: 1, mirror: 1 },
    },
    {
      id: 'fan', name: 'Fan',
      note: 'A lens can scatter light as easily as gather it.',
      after: 'A lens curved inward pushes every ray away from the middle. Spread light is thinner light.',
      sources: [{ x: 90, y: 360, a: 0, w: 60 }],
      walls: [{ x: 1000, y: 0, w: 26, h: 200 }, { x: 1000, y: 240, w: 26, h: 100 }, { x: 1000, y: 380, w: 26, h: 100 }, { x: 1000, y: 520, w: 26, h: 200 }],
      targets: [{ x: 1150, y: 220, r: 15, want: 'any', need: 0.05 }, { x: 1150, y: 360, r: 15, want: 'any', need: 0.05 }, { x: 1150, y: 500, r: 15, want: 'any', need: 0.05 }],
      tray: { spread: 1 },
    },
    {
      id: 'sort', name: 'Sorting',
      note: 'Red one way, blue the other.',
      after: 'A prism is a sorting machine for colours.',
      sources: [{ x: 90, y: 140, a: 0, w: 8 }],
      walls: [{ x: 760, y: 350, w: 520, h: 22 }],
      targets: [{ x: 1180, y: 290, r: 12, want: 'blue', need: 0.06, labelUp: true }, { x: 1180, y: 412, r: 12, want: 'red', need: 0.25 }],
      tray: { prism: 1, mirror: 3 },
    },
    {
      id: 'window', name: 'Window',
      note: 'Everything at once. Take your time.',
      after: 'That’s every plate. The bench is yours.',
      sources: [{ x: 90, y: 140, a: 0, w: 8 }],
      targets: [
        { x: 1180, y: 140, r: 12, want: 'dark', need: 0.02 },
        { x: 1180, y: 290, r: 12, want: 'blue', need: 0.025, labelUp: true },
        { x: 1180, y: 360, r: 12, want: 'green', need: 0.06 },
        { x: 1180, y: 418, r: 12, want: 'red', need: 0.1 },
        { x: 1180, y: 640, r: 12, want: 'white', need: 0.3 },
      ],
      tray: { splitter: 1, prism: 1, mirror: 3 },
    },
    {
      id: 'bench', name: 'The bench', free: true,
      note: 'No plate. Two lamps (drag them, turn them) and as much glass as you like.',
      sources: [{ x: 110, y: 260, a: 0, w: 10 }, { x: 110, y: 470, a: 0, w: 40 }],
      targets: [],
      tray: { mirror: 'inf', splitter: 'inf', block: 'inf', prism: 'inf', corner: 'inf', lens: 'inf', spread: 'inf' },
    },
  ];
  void D;
})();
