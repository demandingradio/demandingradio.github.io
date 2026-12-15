// The hand-made sheets. build.js finds the targets.
// spec.front rows: colour chars, '.' = no paper. spec.back: one char, or rows (same coords as front);
// leave back out and each cell's back matches its front.
// depth = how many folds the target should take at best. pick = which ranked candidate to use.
// note = a line said when the sheet is first laid down.
// opaque: c cream · w white · i indigo · v vermilion · o ochre · s sage · p plum · k ink · r rose · t teal
// vellum (see-through, mixes): R red · Y yellow · B blue
exports.chapters = [
  {
    name: 'Folding',
    blurb: 'Every sheet has a back.',
    levels: [
      { id: '1-1', name: 'Half', depth: 1, spec: { front: ['cccc', 'cccc'], back: 'i' }, target: ['ii', 'ii'] },
      { id: '1-2', name: 'A strip', depth: 1, spec: { front: ['cccc', 'cccc'], back: 'i' }, target: ['cci', 'cci'],
        note: 'The crease can go anywhere. Drag a shorter way.' },
      { id: '1-3', name: 'Overhang', depth: 2, spec: { front: ['ccccc', 'ccccc'], back: 'o' },
        note: 'A flap can be bigger than what it lands on.' },
      { id: '1-4', name: 'Corner', depth: 2, spec: { front: ['ccc', 'ccc', 'ccc'], back: 'v' } },
      { id: '1-5', name: 'Envelope', depth: 2, spec: { front: ['cccc', 'cccc', 'cccc', 'cccc'], back: 'i' },
        note: 'Folds go up and down, too.' },
      { id: '1-6', name: 'Three', depth: 3, spec: { front: ['cccc', 'cccc', 'cccc'], back: 'v' } },
    ],
  },
  {
    name: 'Prints',
    blurb: 'Colour on both sides.',
    levels: [
      { id: '2-1', name: 'Flag', depth: 2, spec: { front: ['vvcc', 'vvcc', 'vvcc'], back: 'i' } },
      { id: '2-2', name: 'Stripes', depth: 2, spec: { front: ['ocoo', 'ocoo', 'ocoo'], back: 's' } },
      { id: '2-3', name: 'Sunrise', depth: 3, spec: { front: ['oooo', 'cccc', 'vvvv'], back: 'i' } },
      { id: '2-4', name: 'Hem', depth: 3, spec: { front: ['ccccc', 'cvvvc', 'ccccc'], back: 't' } },
      { id: '2-5', name: 'Checks', depth: 3, spec: { front: ['icic', 'cici', 'icic'], back: 'o' } },
      { id: '2-6', name: 'Quarters', depth: 3, spec: { front: ['vvcc', 'vvcc', 'ssii', 'ssii'], back: 'k' } },
    ],
  },
  {
    name: 'Windows',
    blurb: 'Where the paper is missing, you see what lies beneath.',
    levels: [
      { id: '3-1', name: 'Porthole', depth: 2, spec: { front: ['ccc', 'c.c', 'ccc', 'ccc'], back: 'v' } },
      { id: '3-2', name: 'Keyhole', depth: 2, spec: { front: ['cccc', 'c..c', 'cccc'], back: 'i' } },
      { id: '3-3', name: 'Ladder', depth: 3, spec: { front: ['ccc', 'c.c', 'ccc', 'c.c', 'ccc'], back: 'o' } },
      { id: '3-4', name: 'Bite', depth: 3, spec: { front: ['cccc', 'ccc.', 'cccc', 'cccc'], back: 'p' } },
      { id: '3-5', name: 'Cross', depth: 3, spec: { front: ['.cc.', 'cccc', 'cccc', '.cc.'], back: 's' } },
      { id: '3-6', name: 'Lantern', depth: 3, spec: { front: ['.ooo.', 'o.o.o', 'ooooo'], back: 'v' } },
    ],
  },
  {
    name: 'Vellum',
    blurb: 'Thin coloured paper. Light comes through, and colours mix where it overlaps.',
    levels: [
      { id: '4-1', name: 'Tint', depth: 1, spec: { front: ['YYBB', 'YYBB'] }, target: ['gg', 'gg'],
        note: 'Yellow over blue.' },
      { id: '4-2', name: 'Dusk', depth: 2, spec: { front: ['RRYY', 'RRYY', 'BBBB'] } },
      { id: '4-3', name: 'Prism', depth: 2, spec: { front: ['RYB', 'RYB', 'RYB'] } },
      { id: '4-4', name: 'Stained glass', depth: 3, spec: { front: ['RRYY', 'RRYY', 'BBcc', 'BBcc'] },
        note: 'The cream paper is not see-through.' },
      { id: '4-5', name: 'Window seat', depth: 3, spec: { front: ['YYY', 'Y.Y', 'BBB', 'RRR'] } },
      { id: '4-6', name: 'Rose window', depth: 3, spec: { front: ['.RR.', 'YRRB', 'YYBB', '.cc.'] } },
    ],
  },
  {
    name: 'Long folds',
    blurb: 'Patience. Some shapes need everything.',
    levels: [
      { id: '5-1', name: 'Kite', depth: 4, spec: { front: ['ccccc', 'ccccc', 'ccccc', 'ccccc', 'ccccc'], back: 'v' } },
      { id: '5-2', name: 'Harbour', depth: 4, spec: { front: ['iiiiii', 'cccccc', 'cccccc', 'oooooo'], back: 't' } },
      { id: '5-3', name: 'Moth', depth: 4, spec: { front: ['p.pp.p', 'pccccp', 'pccccp', 'pppppp'], back: 'o' } },
      { id: '5-4', name: 'Quilt', depth: 4, minSize: 5, spec: { front: ['vcscv', 'cicoc', 'scvcs', 'cocic', 'vcscv'], back: 'k' } },
      { id: '5-5', name: 'Tower', depth: 4, spec: { front: ['ccc', 'vvv', 'ccc', 'iii', 'ccc', 'ooo', 'ccc'], back: 'k' } },
      { id: '5-6', name: 'Crane', depth: 5, minSize: 6, spec: { front: ['YYYccc', 'YYYccc', 'YYYccc', 'cccBBB', 'cccBBB', 'RRRRRR'], back: ['YYYiii', 'YYYiii', 'YYYiii', 'oooBBB', 'oooBBB', 'RRRRRR'] } },
    ],
  },
];
