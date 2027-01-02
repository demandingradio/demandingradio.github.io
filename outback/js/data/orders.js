// Outback: who wants each thing you make, and who’s got the next lot of animals.
// one for each step. load: what goes on the ute. to: who takes it off you. thanks: what they say. from: who has the next thing, and how they put it to you before you've bought it
P.ORDERS = [
  {
    load: 'the wool',
    to: 'doug',
    thanks: [
      'Wool. Well, there it is. I’ve seen worse. I’ve seen better, too, but not from there, not for a while.',
      'Here’s your money. Don’t spend it all on wool.',
    ],
  },
  {
    load: 'the calves',
    to: 'doug',
    from: 'dot',
    offer: [
      'We’ve got twenty cows too many, and Merv can’t look them in the eye. You’d be doing him a kindness.',
      'They don’t follow. You get in behind and push. Like Merv.',
    ],
    thanks: ['Good calves. That one’s looking at me. They always look at me.', 'There you are. I’d have paid more yesterday.'],
  },
  {
    load: 'the emu eggs',
    to: 'bev',
    from: 'stav',
    offer: [
      'You want emus? A fella paid me in emus. For a gearbox! Twelve of them. They’ve eaten my radio.',
      'Don’t walk at them. Stand back, send the dog. Please. Take them.',
    ],
    thanks: ['One of these does nine breakfasts. I’ll need a drill to get in.', 'It’s green! Kit, come and look at this. Don’t touch it. Put it down.'],
  },
  {
    load: 'the riding saddles',
    to: 'ferris',
    from: 'nance',
    offer: [
      'My cousin’s got three camels on loan to nobody. They could be on loan to you.',
      'You can’t push a camel. Walk with it. Talk about something nice.',
    ],
    thanks: [
      'The children have never met a camel. They’ve asked it four hundred questions.',
      'It answered one. We’re all still thinking about it. Here’s for the rides.',
    ],
  },
  {
    load: 'the sorted wool',
    to: 'doug',
    from: 'stav',
    offer: [
      'You throw all your wool in together? Good with bad? My friend. I’ll build you a sorting table.',
      'Fine on this side, rough on that side. Doug will have nothing to complain about. It’ll kill him.',
    ],
    thanks: ['It’s been sorted. By somebody who can tell. I can’t find anything wrong with it.', 'Give me a minute. I’ll find something.'],
  },
  {
    load: 'the cattle papers',
    to: 'doug',
    from: 'nance',
    offer: [
      'Everybody sells their calves too soon. Buy the feed, wait, and let them grow up.',
      'That’s forty bags. My brother-in-law will bring them out. He won’t like it.',
    ],
    thanks: ['Full-grown, and quiet with it. The truck’s been. They got on by themselves, he said.', 'Prices are up. I don’t trust it. Take the money, quick.'],
  },
  {
    load: 'the feathers',
    to: 'ferris',
    from: 'nance',
    offer: ['Your emus drop feathers all over that paddock, and you’re leaving them there?', 'I’ve got sacks. People pay for feathers. I don’t ask what for.'],
    thanks: [
      'For the play. It’s on the radio, so nobody will see them. But the wind will know she’s wearing them.',
      'That’s the whole costume budget. It was worth it.',
    ],
  },
  {
    load: 'the carting money',
    to: 'nance',
    from: 'stav',
    offer: [
      'I found your camels a cart. It was under my boat. I mean it was behind a thing. There’s no boat.',
      'New wheels, old brakes. With a camel you don’t need brakes. You need patience.',
    ],
    thanks: [
      'A whole week’s freight, and nothing broken but one plate. My great-grandfather would have found something to say about the plate.',
      'Here’s your share. And a date, for the lead camel.',
    ],
  },
  {
    load: 'the blankets',
    to: 'tess',
    from: 'ferris',
    offer: [
      'There’s a loom in the hall. The craft circle had a falling out in 1971, and nobody’s been brave enough to touch it since.',
      'I’ll tell them it was stolen. They’ll be so relieved.',
    ],
    thanks: [
      'Real ones! The plane’s only got the scratchy sort. Half my patients are better by the time they’ve finished complaining about the blanket.',
      'There’s one here I’m not putting on the plane. Don’t tell anyone.',
    ],
  },
  {
    load: 'the butter and cheese',
    to: 'bev',
    from: 'dot',
    offer: ['I’ve a churn you can have. It was my mother’s. It wants a strong arm, and somebody who doesn’t mind being bored.', 'I hear you’ve got both.'],
    thanks: ['Butter! From a cow I could drive to. Merv’s crying. It’s the good sort of crying, I think.', 'I’ll put it on the board. “Butter. Actual.”'],
  },
  {
    load: 'the feather dusters',
    to: 'nance',
    from: 'gaz',
    offer: [
      'I’ve got a workbench I don’t use. Good for small jobs. Fiddly things. Feathers, say.',
      'I’d sooner it went to somebody who’ll put the tools back.',
    ],
    thanks: [
      'In this town? With this dust? I could sell these for ever.',
      'I’ve done the whole shop with one. You could see the shelf. I’d forgotten it was blue.',
    ],
  },
  {
    load: 'the camel milk soap',
    to: 'stav',
    from: 'nance',
    offer: [
      'There’s a soap kettle out the back, been there since the war. Camel milk makes the best soap there is.',
      'You’ll need three camels in a good mood. So, a while.',
    ],
    thanks: ['Look at my hands! My own mother wouldn’t know them. Twenty years of grease!', 'I shook hands with Doug. He asked who I was.'],
  },
  {
    load: 'the young rams’ papers',
    to: 'dot',
    from: 'doug',
    offer: [
      'There’s a prize ram going. I know him. He’s got a face like a bishop, and he knows he’s good.',
      'He’s a lot of money. He’ll probably be worth it. I hate saying that.',
    ],
    thanks: ['Those are Nell’s lines, those rams. You can see it in the shoulder.', 'I’ll have the lot. Merv needs something to look at. Besides me.'],
  },
  {
    load: 'the ribbons',
    to: 'doug',
    from: 'doug',
    offer: [
      'Put your cattle in the big show. Go on. I’ve filled in the form. I’ve filled in who to ring if it goes wrong.',
      'You’ve got to pay to enter. You’ve got to pay to do anything.',
    ],
    thanks: [
      'First. First! There must be some mistake. I’ve rung them. There isn’t.',
      'I had a buyer before you’d found the gate. Here. I’m going to go and sit down.',
    ],
  },
  {
    load: 'the emu chicks',
    to: 'ferris',
    from: 'tess',
    offer: [
      'The hospital’s sent me an incubator with a dodgy lid. No good for babies.',
      'Emus aren’t fussy about lids. Make the hospital an offer. They want a new kettle.',
    ],
    thanks: ['Fourteen chicks, one for each kitchen. They’ve all named them already. There are nine Midges.', 'I’m told one of them does division.'],
  },
  {
    load: 'the winner’s photo',
    to: 'bev',
    from: 'nance',
    offer: [
      'The Mullock Camel Cup. My family won it from 1890 until they stopped having it. I’m starting it again.',
      'Enter your lead camel. Not the loudest camel.',
    ],
    thanks: [
      'That’s going over the bar. Look at that face. That’s a face that knows it won.',
      'Everyone who’s ever going to come in here is going to hear about this. You included.',
    ],
  },
  {
    load: 'the trek tickets',
    to: 'vern',
    from: 'clarrie',
    offer: [
      'I could show you the old road. The one we took in ’58. A person could take people along it, on camels, if they went slow.',
      'You’d want water, and somebody who knows when to say nothing. The maps cost a bit. I drew them.',
    ],
    thanks: [
      'People on the coast want to ride a camel to a place with nothing in it? I’ve posted forty of these.',
      'I told them there’s not nothing in it. I told them they’d have to come and see.',
    ],
  },
  {
    load: 'the ticket money',
    to: 'kids',
    from: 'stav',
    offer: [
      'Listen. I’ve been thinking. An emu. But BIG. As big as a house. By the road!',
      'I have drawings. I’ve had them since 1979. Nobody has ever asked me. Ask me!',
    ],
    thanks: [
      'KIT: We sold three hundred tickets. POSY: To the same nine people. KIT: They kept going round again.',
      'POSY: Kevin’s frightened of it. KIT: He’s not. He’s being polite.',
    ],
  },
  {
    load: 'the bull’s calves',
    to: 'doug',
    from: 'dot',
    offer: [
      'We’re selling the bull. Merv’s bull. He’s won everything, and he’s too big for the gate.',
      'You’re the only one I’d let have him. You leave the light on.',
    ],
    thanks: [
      'I’ve been thirty-four years in this job, and that’s the best line of calves I’ve ever sold.',
      'I wrote that down before I said it, so I couldn’t change my mind.',
    ],
  },
  {
    load: 'Duchess’s fleece',
    to: 'doug',
    from: 'ronnie',
    offer: [
      'There’s a thing called Finest Fleece in the Country. You send one in. One fleece, from one sheep.',
      'You know which one. You’ve known all year. Tiny’s sharpened the blades. He did it twice.',
    ],
    thanks: [
      'Give it here. Careful. Put it on the table. Everybody stand back, you’re breathing on it.',
      '…I can’t find anything wrong with it.',
      'I’ve looked. I’ve had my glasses on and off. There’s nothing wrong with it at all.',
    ],
  },
];
P.STEPS.forEach((s, i) => {
  s.o = P.ORDERS[i];
});
P.STEPS[3].sells = 'rides for the school';
P.STEPS[4].buy = 'Buy a sorting table';
P.STEPS[5].buy = 'Buy a season’s feed';
P.STEPS[6].buy = 'Buy feather sacks';
P.STEPS[7].buy = 'Buy the camels a cart';
P.STEPS[14].buy = 'Buy an emu hatcher';
P.STEPS[16].buy = 'Buy Clarrie’s maps';
P.STEPS[19].buy = 'Enter Duchess for Finest Fleece';
// and what they say, straight off, as the money goes across
P.SOLD = {
  doug: ['Done. Count it if you like.', 'Beauty. Here you are.', 'Sold. Don’t spend it at the pub.'],
  bev: ['Lovely. Here you are.', 'Done, and worth every cent.', 'Sold. You’ll have a drink?'],
  lou: ['Oh, that’s a good one. Done.', 'Sold. Mind the tea.', 'Here. Before I change my mind.'],
  nance: ['Sold. I’ll write it down.', 'Done. To the cent.'],
  kids: ['POSY: It’s all in ten cents!', 'KIT: Sold! Can we say sold?'],
  any: ['Done. Here you are.', 'Sold. Pleasure.', 'That’ll do nicely.'],
};
// what they say when you walk up with something they’d pay for. (Anybody not here says one of the last lot.)
P.GREET = {
  doug: ['What have you got for me? Put it up here. Not on the ledger.', 'Righto. Let’s have a look at it.', 'I’ve got the chequebook out. Don’t rush me.'],
  bev: ['Come in, come in. What’ve you brought me?', 'Is that for me? Put it on the bar.', 'I was hoping you’d turn up. What’s in the bag?'],
  lou: ['Tip your pockets out. Go on, I like this bit.', 'What did the ground give you?', 'Let’s see. Mind the tea.'],
  nance: ['The counter’s clear. What have you got?', 'I’ve a pencil and a cash tin. Show me.'],
  kids: ['KIT: What have you got? Is it for us? POSY: We’ve got money. It’s real.'],
  vern: ['Well, go on. Show us.'],
  any: ['What have you got there?', 'Is that what I think it is? Show me.'],
};
