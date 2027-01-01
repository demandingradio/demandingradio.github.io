// Outback: the forty days: seasons, what’s on, odd jobs, when it rains and when the creek’s up.
P.YEAR = 40;
P.SEASONS = [
  [1, 'Autumn'],
  [11, 'Winter'],
  [21, 'Spring'],
  [31, 'Summer'],
];
P.TURNS = [
  'It’s autumn again. The mornings have an edge on them.',
  'It’s winter. Frost in the mornings, and stars you could trip over.',
  'It’s spring. There’s green in it, and the birds won’t shut up.',
  'It’s summer. The heat gets up before you do.',
];
P.seasonAt = (d) => {
  let n = 0;
  P.SEASONS.forEach(([a], i) => {
    if (d >= a) n = i;
  });
  return n;
};
// the date, as everybody sees it: “Winter 9”
P.dateOf = (days) => {
  const n = (days - 1) % P.YEAR;
  return `${P.SEASONS[(n / 10) | 0][1]} ${(n % 10) + 1}`;
};
P.EVENTS = {
  10: {
    k: 'bee',
    name: 'The working bee',
    call: 'The creek’s been through the hall. Everyone’s going in to dig it out.',
    job: 'Shovel out the mud',
    verb: 'shovel',
    n: 6,
    end: 'That’s the hall clean. Somebody’s put the urn on.',
    music: 'town',
  },
  16: {
    k: 'gym',
    name: 'The gymkhana',
    call: 'It’s the gymkhana in Mullock tonight. They need someone with a dog.',
    job: 'Take Midge round the pegs',
    verb: 'send Midge round',
    n: 6,
    end: 'Midge has a ribbon. She’s let you hold it.',
    music: 'dance',
  },
  24: {
    k: 'show',
    name: 'The Mullock Show',
    call: 'It’s the Mullock Show today. The whole district’s in.',
    job: 'Look round the show',
    verb: 'have a look',
    n: 6,
    end: 'You’ve seen the lot. Kevin’s seen the ribbon table.',
    music: 'town',
  },
  27: {
    k: 'dance',
    name: 'The cut-out dance',
    call: 'Shearing’s done. There’s a dance tonight outside the hall, and Bev’s bringing the piano.',
    job: 'Dance with somebody',
    verb: 'dance',
    n: 5,
    end: 'That’s the last dance. It wasn’t anybody’s hip.',
    music: 'dance',
  },
  31: {
    k: 'races',
    name: 'The picnic races',
    call: 'It’s the picnic races in Mullock. Wear a hat.',
    job: 'Pull a name from the hat',
    verb: 'pull a name out',
    n: 1,
    end: '',
    music: 'dance',
  },
  37: {
    k: 'xmas',
    name: 'Christmas in Mullock',
    call: 'It’s Christmas. There’s a long table outside the pub, and a place laid for you.',
    job: 'Pull a cracker with everyone',
    verb: 'pull a cracker',
    n: 6,
    end: 'That’s Christmas. Nobody’s in a hurry to get up.',
    music: 'christmas',
  },
};
P.SHOWS = [
  'Best Fleece. Yours came third. “Good colour. Some personality.”',
  'Giant vegetables. It’s one pumpkin. It has a chair.',
  'Poetry. “The Chair”, by D. Pascoe. Highly Commended.',
  'Fruitcakes. Second place, D. Kinsella. No first was awarded.',
  'Best Lamb. Kevin is eating the table it’s written on.',
  'Handicrafts. A carburettor, polished. Nobody knew what to say, so they gave it a ribbon.',
];
P.CRACKERS = [
  'You won. It’s a paper hat. It’s your colour.',
  'A tiny pack of cards with no sevens.',
  'The joke says, what do you call a sheep with no legs? A cloud.',
  'A plastic whistle. Midge has asked you to put it away.',
  'It didn’t go bang, so you both said bang.',
  'A small green frog. It’s not from the cracker.',
];
P.HORSES = [
  ['Bore Water', '#6b3f2a'],
  ['Tuesday Week', '#8d6a4c'],
  ['Flat Tyre', '#3c3034'],
  ['Merv’s Idea', '#a5694a'],
  ['Reasonable Doubt', '#c9b79a'],
];
// the odd jobs. n places, the button at each. where: how the places are picked; do: what the button says
P.CHORES = {
  mill: { job: 'The windmill’s stopped', do: 'kick it', n: 1, end: 'It creaked, and it thought about it, and it went.', snd: 'mend' },
  pipe: { job: 'The pipe to the yard’s sprung leaks', do: 'patch it', n: 4, end: 'That’s holding. The galahs were enjoying it.', snd: 'mend' },
  fence: { job: 'There’s wire down on the fence', do: 'strain the wire', n: 5, end: 'Tight as a banjo.', snd: 'wire' },
  goats: { job: 'Wild goats have got in', do: 'shoo', n: 5, end: 'They’ve gone next door. You’ll hear about it.', snd: 'shoo' },
  burrow: { job: 'Rabbits have been digging', do: 'fill it in', n: 5, end: 'All filled in. They’ll have moved by Thursday.', snd: 'dig' },
  bog: { job: 'There’s sheep stuck in the mud at the dam', do: 'pull her out', n: 4, end: 'All out. Not one of them said thank you.', snd: 'mud' },
  sand: {
    job: 'The dust’s blown up against the gates',
    do: 'dig it out',
    n: 4,
    end: 'You can see the gates again. It’s mostly in your boots now.',
    snd: 'dig',
  },
  drift: { job: 'The flood’s left rubbish on the fences', do: 'clear it off', n: 5, end: 'All clear. One of them was somebody’s good chair.', snd: 'dig' },
  lambs: { job: 'There are lambs lost in the saltbush', do: 'pick it up', n: 6, end: 'Every one of them’s back with its mum, complaining.', snd: 'baa' },
  lantern: {
    job: 'There’s a fox about. Hang lanterns for the lambs',
    do: 'hang a lantern',
    n: 6,
    end: 'Lights all along the paddock. The fox can see you’re home.',
    snd: 'mend',
  },
  smoko: {
    job: 'The shearers are here. Take them their tea',
    do: 'hand over tea and a scone',
    n: 4,
    end: 'Quiet in the shed for a minute. That’s how you know the scones are good.',
    snd: 'cup',
  },
  bales: { job: 'Brand the bales', do: 'stencil PERCY on it', n: 5, end: 'PERCY, five times. One’s a bit crooked. You can’t unsee it.', snd: 'stamp' },
  shade: { job: 'It’s forty-three. Fill the shade buckets', do: 'fill it', n: 5, end: 'All full. There was a queue.', snd: 'mud' },
  smoulder: {
    job: 'Lightning’s left the grass smoking',
    do: 'beat it out',
    n: 5,
    end: 'All out. You smell like a barbecue, and not in a bad way.',
    snd: 'dig',
  },
};
P.PLAN = {
  2: 'mill',
  4: 'fence',
  6: 'sand',
  8: 'bog',
  11: 'drift',
  12: 'burrow',
  14: 'lambs',
  15: 'lantern',
  18: 'lambs',
  20: 'goats',
  21: 'smoko',
  23: 'bales',
  25: 'smoko',
  28: 'pipe',
  30: 'goats',
  32: 'smoulder',
  34: 'shade',
  35: 'sand',
  38: 'mill',
  39: 'shade',
};
P.WET = { 6: [15, 24], 7: [0, 24], 8: [0, 24], 9: [0, 11], 19: [17.2, 24], 29: [17.2, 24], 38: [17.2, 24] };
P.DUST = [5, 34]; // when it rains: the day, and from what hour to what hour. The mornings the dust's up
// the creek is counted in days of rain. It comes up about one for every day it rains, and goes down faster than that when it stops. At FLOOD it's over the road, and nobody's crossing
P.FLOOD = 2.6;
P.CREEK = { up: 0.62, over: 0.4, down: 0.7, away: 0.55 }; // while you're up, and overnight: rising, then falling
P.MORNINGS = {
  // the first thing you notice, every day of the year
  1: 'The Windmill Paddock’s eaten down. Time they were moved.',
  2: 'The windmill’s squeaking. It does that instead of working.',
  3: 'Not a cloud. Midge has dug herself a hole to lie in.',
  4: 'A roo’s been through the fence in the night. The fence came off worse.',
  5: 'The sky’s gone brown over to the west.',
  6: 'Yesterday’s dust is in the teapot. The ants are moving house.',
  7: 'It started yesterday, and it hasn’t stopped. Midge won’t come off the verandah.',
  8: 'You could hear it running off the roof all night. The creek’s nearly up to the road.',
  9: 'Three days of it. The creek’s over the road, and nobody’s going anywhere. The frogs have a lot to say about it.',
  10: 'The water’s gone down, and left things wherever it liked.',
  11: 'It’s come up green. Actually green.',
  12: 'Rabbits. There are never two rabbits.',
  13: 'Frost on the trough this morning. Midge walked on it.',
  14: 'The noise has changed. There are lambs.',
  15: 'It’s dark until seven now. Midge thinks that’s a mistake.',
  16: 'Cold enough to see what Midge is thinking.',
  17: 'There are lambs on top of other lambs.',
  18: 'Mist in the yard this morning. It had sheep in it.',
  19: 'Red sky, and the ants are packing again.',
  20: 'It rained itself out about four. The gutters are still going.',
  21: 'Dust on the road at dawn, and two trucks. The shearing team’s here.',
  22: 'The shed starts at half past seven. So does the shed’s radio.',
  23: 'You can smell the wool from the verandah.',
  24: 'Midge has been washed, and won’t look at you.',
  25: 'The wattle’s out. So are the flies.',
  26: 'The shed’s gone quiet. Nearly done.',
  27: 'Nobody’s in the shed. It still smells like a crowd.',
  28: 'A snake went across the yard, in no hurry.',
  29: 'Clouds, all day. Doug says it won’t.',
  30: 'Doug was wrong. It did.',
  31: 'Every hat in the district’s being brushed this morning.',
  32: 'There’s smoke, out past the trees. Not much. Enough.',
  33: 'It’s warming up. The galahs have stopped arguing.',
  34: 'Hot wind from the north, and half of somebody else’s farm in it.',
  35: 'The dust’s settled. Mostly on you.',
  36: 'Forty-one. The thermometer’s in the shade, and it’s complaining.',
  37: 'Thirty degrees by breakfast. Somebody’s tied tinsel to the mailbox.',
  38: 'Too hot for the flies. There’s something building, out west.',
  39: 'The rain’s been and gone. You can hear the paddocks drinking.',
  40: 'A year. The mailbox is still leaning. So’s everything.',
};
