// Outback: the first day, word by word: the letter, the ride in, Vern showing you round. And what’s said when Duchess wins.
// ---------- the first day ----------
// a letter to read first, and then everything on the drive is Vern, talking
P.LETTER0 = [
  'Harkness and Daughter, Solicitors',
  'Your great-aunt Nell has died, and has left you her sheep station. It is called Perseverance. It is two days from here, and forty kilometres from anything.',
  'There is one condition. You are to live there for a year. After that it is yours, to keep or to sell.',
  'You will be met off the bus by a Vernon Pike, who delivers the mail. I am told he talks.',
  'P.S. I am sorry about the sheep. I am told there are two hundred.',
];
P.ARRIVE_RIDE = [
  { t: 1.4, id: 'vern', s: 'You’ll be Nell’s, then. I’m Vern. I do the mail. Hang on to the door, it likes to come open.' },
  { t: 9, id: 'vern', s: 'She never said she had family. Mind you, she never said she had sheep. You had to work it out.' },
  { t: 16.8, id: 'vern', s: 'You done much with sheep? …No. That’s all right. They haven’t done much with you.' },
  { t: 24.4, id: 'vern', s: 'That’s Percy, up ahead. Perseverance, on the maps. Nobody’s got the time.' },
];
P.TOUR = {
  arrive: [
    'Well. Here we are. That’s Perseverance.',
    'Paddock that side, paddock that side, and a yard in the middle to keep them from arguing.',
    'Come on in. It isn’t locked. Nobody’s ever found the key.',
  ],
  hello: ['Mind the step. There isn’t one.', 'It’s been shut up since the winter, so everything’s got a sheet on it. Pull them off. Go on, it’s your house.'],
  sheets: {
    stove: [
      'That’s the stove. It’s a camp stove. It does cold, and it does burnt.',
      'Nance has got a proper one in her catalogue. All sorts in there. She’ll fix this whole place up for you, a bit at a time.',
    ],
    wireless: ['The wireless. Give the dial a turn of an evening.', 'It only gets the twelve tunes. Nell liked all of them, so it never came up.'],
    photos: ['One photo, and nineteen nails. She put the nails in herself, the week before.', 'She said the rest was for whoever came next.'],
    book: [
      'And that’s the diary. Everybody’s in there, and what’s on, and where you’re up to.',
      'You can open it any time. You don’t have to be in here. {diary}',
    ],
    bed: [
      'That’s your bed, and that’s… hang on. There’s somebody in it.',
      'That’s Midge. She’ll have been there the whole time. She wasn’t going to make a fuss.',
      'She’s the dog. She’s also in charge. You’ll get along.',
    ],
  },
  done: [
    'So. That’s inside. Nell’s only rule was that you stay a year. After that it’s yours, to keep or to sell.',
    'I’m not to say what I think you’ll do. She was very clear.',
    'Come and meet the sheep.',
  ],
  yard: [
    'Righto. Two paddocks, with your yard in the middle. The Windmill Paddock’s been eaten down to the dirt. The Dam Paddock’s had a rest.',
    'So every day, you walk them from the tired one to the rested one. The shed’s on the way. Any that are carrying too much wool go up the ramp, and you take it off them.',
    'The wool goes in the ute, and the ute goes to town. That’s it. That’s the job. People have written books about it.',
    'They’ll follow you, if you whistle. Go and find a bunch, and give them a whistle.',
  ],
  during: {
    first: 'There you go. That’s ten of them. Only a hundred and ninety to go.',
    some: 'Don’t look back. They don’t like it when you look back. …That’s not true, I made it up.',
    all: 'That’s the lot. Now walk through the yard, in one gate and out the other. They’ll come.',
    dark: 'The dark one’s Duchess. She goes last. She’s always gone last. Nobody’s ever asked her why.',
    through: 'Now shut the gates. That’s the whole of the law, out here. Leave a gate how you found it, or better.',
  },
  shed: {
    in: 'This is the shed. Ten woolly sheep, one of you. Go in amongst them and pick one. She won’t mind. She’ll say she does.',
    cut: 'Belly first, and don’t stop. It’s like peeling an orange that’s looking at you.',
    one: 'There. She’s gone and got herself two kilos lighter. That’s her fleece on the table.',
    table: 'See that pile? That’s the wool. That’s what pays for everything.',
    half: 'You’re getting the hang of that. I’d help, but I’d be in the way. I’ve been told.',
    pack: 'That’s the lot. Pull the lever down till it won’t go, and she’ll spit out a bale.',
  },
  load: ['Look at that. That’s a bale of wool, and you made it. Carry it out to the ute. Bend your knees.'],
  bye: [
    'Doug’ll buy that wool off you, in Mullock. There’s one road. You can’t get lost. I have, but you can’t.',
    'I’ve got a run to finish. There’s a letter for you in the mailbox. It’s from her.',
    'I’ve got a whole shoebox of them. I’m to hand them out one at a time.',
    '…I hope you stay. I’m not supposed to say that.',
  ],
};
P.FINALE = [
  ['bev', 'Shh. Shh, he’s going to say it.'],
  ['doug', 'Finest fleece in the country. It says so here. It’s got a stamp on it.'],
  ['kids', 'KIT: WE KNEW IT. POSY: We told everyone.'],
  ['clarrie', 'She’d have had something to say about that. Something good. You wouldn’t have to work it out.'],
  ['ronnie', 'Tiny wants to say something.'],
  ['tiny', '…She’s a good sheep.'],
  ['ferris', 'I’d like it noted that he said four words.'],
  ['vern', 'There’s one letter left in the box. I’ve put it in your mailbox. I wasn’t going to give it to you in front of people.'],
];
