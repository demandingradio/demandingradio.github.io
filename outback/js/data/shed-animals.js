// Outback: the shed’s lists: what’s done to each kind of animal and what comes off, the machines, and everybody’s names and what they think of it.
// what's done to them, by what comes of it. tool: what you're holding. verb: what the button says, before the name
P.CARE = {
  fleece: { do: 'shear', tool: 'shear', verb: 'shear', one: 'fleece', many: 'fleeces', put: 'throw it on the table', done: 'All shorn. Now the press.' },
  docket: { do: 'brush', tool: 'brush', verb: 'brush', one: 'docket', many: 'dockets', put: 'sign her docket', done: 'All brushed, and all signed for.' },
  rosette: { do: 'brush', tool: 'brush', verb: 'brush', one: 'rosette', many: 'rosettes', put: 'pin up the rosette', done: 'They look better than you do.' },
  saddle: {
    do: 'brush',
    tool: 'brush',
    verb: 'brush',
    one: 'saddle',
    many: 'saddles',
    put: 'lay out the saddle',
    done: 'All brushed. One of them nearly smiled.',
  },
  feathers: { do: 'comb', tool: 'comb', verb: 'comb', one: 'bundle', many: 'bundles', put: 'bundle them up', done: 'That’s a lot of feathers.' },
  egg: { do: 'look', tool: 'hand', verb: 'look under', one: 'nest', many: 'nests', put: 'put them in the tray', done: 'Every nest looked in.' },
  pail: { do: 'milk', tool: 'hand', verb: 'milk', one: 'pail', many: 'pails', put: 'tip it in the can', done: 'Every pail full.' },
};

P.MACHINE = {
  press: { do: 'fill the press', pull: 'pull the lever', n: 4, end: 'A bale.', job: 'Press the wool' },
  loom: { do: 'thread the loom', pull: 'throw the shuttle', n: 7, end: 'A stack of blankets.', job: 'Weave the blankets' },
  churn: { do: 'fill the churn', pull: 'churn', n: 7, end: 'Butter.', job: 'Churn the butter' },
  kettle: { do: 'fill the kettle', pull: 'stir', n: 7, end: 'Soap.', job: 'Cook up the soap' },
  bench: { do: 'pack the crate', pull: 'hammer it shut', n: 3, end: 'A crate.', job: 'Pack them up' },
};

// everybody in the mob has a name. Nell wrote them on the wall, in pencil
P.EWES =
  'Barbara,Keith,Lorraine,Big Sue,Little Sue,Other Sue,Gravy,Marjorie,Colin,Pavlova,Denise,Trevor,Biscuit,Shirley,Gary,Muriel,Dumpling,Glenda,Wayne,Custard,Beryl,Neville,Fergus,Doris,Pudding,Jan,Kelvin,Sprout,Norma,Spud,Valerie,Cloud,Merle,Gumnut,Joyce,Bluey,Edna,Teapot,Yvonne,Lamington,Raelene,Bernard,Thursday,Maureen,Crumpet,Des,Winifred,Socks,Coral,Tuba,Hazel,Kipper,Noreen,Button,Pam,Moss,Elaine,Dusty,Fay,Vegemite'.split(
    ',',
  );

P.EWESAY = [
  'has been here before.',
  'would like it known she came willingly.',
  'thinks this tickles.',
  'is looking at the wall.',
  'has her eye on the door.',
  'fell asleep on you once.',
  'has opinions about the radio.',
  'is lighter than she looks.',
  'is heavier than she looks.',
  'has grass behind one ear.',
  'likes a chat.',
  'has gone all floppy.',
  'is pretending to be a rug.',
  'bit Ronnie. Ronnie had it coming.',
  'doesn’t care for Mondays.',
  'has been saving this up all year.',
  'would rather be last.',
  'leans on people.',
  'keeps looking at Midge.',
  'smells of rain, somehow.',
  'is Gravy’s sister, and won’t say so.',
  'got out in June, and came back in July.',
  'is thinking about lunch.',
  'hums. You have to be close.',
];

P.BEASTS = {
  1: ['Buttons', 'Duke', 'Mrs Hart', 'Rosie', 'Senator', 'Plum', 'Bronson', 'Clementine', 'Hoover', 'Dolly', 'Vicar', 'Pearl'],
  2: ['Number One', 'Legs', 'Audrey', 'The Colonel', 'Mop', 'Elbow', 'Diana', 'Whoops', 'Ferret', 'Lady Jane'],
  3: ['Old Bill', 'Sheba', 'Cedric', 'Humphrey', 'Matilda', 'Grumble', 'Ali', 'The Judge'],
};

P.BEASTSAY = {
  1: ['is standing on your foot.', 'breathed on you, warmly.', 'would like that bit again.', 'has shut her eyes.', 'is chewing. It’s your sleeve.'],
  2: ['is looking at your buttons.', 'made a noise like a drum.', 'hasn’t blinked yet.', 'has gone cross-eyed.', 'thinks you’re an emu.'],
  3: ['sighed, for a long time.', 'has seen better brushes.', 'is looking over your head.', 'is only here for the shade.', 'groaned, in a good way.'],
};
