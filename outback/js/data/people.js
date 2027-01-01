// Outback: the people of Mullock and everything they say. One new thing from each of them each time you turn up; the sixth comes with something for the shelf.
// chats: what they tell you, in order. s: not before this step (1 to 20). d: not before this day of the first year. r: not before the first rain.
P.FOLK = [
  {
    id: 'bev',
    name: 'Bev',
    job: 'runs the Mullock Arms',
    gift: ['lamp', 'Bev’s lamp', 'It was left on so that somebody could see to tune a piano.'],
    chats: [
      { t: ['You’re the one who got Percy. Nell’s place.', 'First lemonade’s free. Second one’s four dollars. That’s how I got the pub.'] },
      { t: ['See the piano? Hasn’t been tuned since 1974. A fella came out from the coast to do it, heard it, and went home.'] },
      {
        r: 1,
        t: [
          'When it hit the roof, nobody in here said a word for ten minutes. Eleven people. One of them was Doug.',
          'I gave everyone a free one. Don’t spread that round.',
        ],
      },
      {
        t: [
          'Somebody’s been getting in at night and tuning the piano. One string at a time. They’re up to middle C.',
          'I haven’t changed the locks. I’ve left a lamp on.',
        ],
      },
      {
        t: [
          'They did the top end last night. I came down in my slippers to catch them, and then I just sat on the stairs and listened.',
          'I’ll not say who. They’d stop.',
        ],
      },
      {
        s: 12,
        t: [
          'It’s finished. Every note. I played it this morning with the doors shut.',
          'I used to play, you know. That’s why it never got tuned. It’s easier not to play a thing that’s broken.',
          'Here. This was the lamp.',
        ],
      },
    ],
    small: [
      'Kitchen’s shut. It’s always shut. I just like having one.',
      'If you see Merv, tell him his tea’s been on the bar since Thursday.',
      'You look like you’ve had a day. Good. That’s what they’re for.',
    ],
    ev: {
      bee: 'I’ve shifted four barrow loads and a frog. The frog’s staying.',
      gym: 'I had a horse in this once. It did the egg and spoon.',
      show: 'I judged the scones. I’ve made two enemies and I regret nothing.',
      dance: 'That’s my piano. I had them carry it over. Hear that? In tune.',
      races: 'Hats are compulsory. Sense isn’t.',
      xmas: 'Everyone who’s got nowhere to be has to be here. That’s the only rule.',
    },
  },
  {
    id: 'doug',
    name: 'Doug',
    job: 'stock and station agent',
    gift: ['poem', 'The Chair, by D. Pascoe', '“It held my father up. It holds up me. The floor’s gone, mostly. Not the chair.”'],
    chats: [
      { t: ['Doug Pascoe, stock and station. I’ll sell your wool for you. It won’t go well.', 'That’s not you. That’s wool.'] },
      { t: ['Prices are up. That’s bad. There’s only one way to go from up.'] },
      {
        t: [
          'Nell used to come in every Friday and tell me I was wrong. Thirty-one years of it. I kept a list.',
          'She was right four hundred and six times. I was right in 1983.',
        ],
      },
      { t: ['You didn’t hear this from me. I write a bit. Poems. The show’s got a section.', 'It’s mostly about drought. There’s one about a chair.'] },
      { t: ['I’ve put the chair one in for the show. It’s too late to get it back. I’ve asked.'] },
      {
        d: 25,
        t: [
          'Highly Commended. The chair. The judge wrote, “I could see the chair.”',
          'I’ve thought about it, and I believe things might go reasonably well from here. Don’t hold me to it.',
        ],
      },
    ],
    small: ['Could be worse. Give it time.', 'I’d sell now. Or not. You’ll be wrong either way, that’s the market.', 'Nice evening. We’ll pay for that.'],
    ev: {
      bee: 'I said it’d flood. Nobody’s thanked me.',
      gym: 'Somebody will fall off. Not badly. But they will.',
      show: 'It’s on the wall behind the jams. Don’t read it while I’m standing here.',
      dance: 'I don’t dance. That’s not dancing, that’s me being moved.',
      races: 'I’ve picked the slow one. That way it’s no surprise.',
      xmas: 'I got a new hat. It fits. I’m waiting to find out what’s wrong with it.',
    },
  },
  {
    id: 'nance',
    name: 'Nance',
    job: 'general store and post office',
    gift: ['camelbell', 'A camel bell', 'For the lead camel. Not the loudest camel. The lead camel.'],
    chats: [
      {
        t: [
          'Nance Khan. Store’s on the left, post office is on the right. It’s the same counter. Stand where you like.',
          'If you want anything done to that homestead, I’ve got a catalogue and a brother-in-law.',
        ],
      },
      {
        t: [
          'My great-grandfather walked a string of camels into this town before there was a town.',
          'Every old fence post you’ve got came up on a camel. So did Bev’s piano. In two halves, on two camels who didn’t get on.',
        ],
      },
      { s: 4, t: ['So you’ve got camels now. Good. Talk to them politely.', 'He always said a camel remembers a rude word for nine years.'] },
      {
        t: [
          'There’s a date palm behind the store. He spat out the stone in 1888, sat down, and waited to see.',
          'That’s the whole story of my family, really.',
        ],
      },
      { t: ['I found his bells under the stairs. Every camel had its own. You’d hear them coming a day before you saw them.'] },
      { s: 12, t: ['I’ve polished one up for you. It goes on the lead camel, not the loudest camel.', 'You’ll know which is which. It took him three years.'] },
    ],
    small: [
      'We’ve got string, or we’ve got rope. Between those two you can do most things.',
      'There’s a parcel here for someone called Occupier. Is that you?',
      'The bread comes Tuesdays and Fridays. The good bread comes Fridays.',
    ],
    ev: {
      bee: 'Eleven bags of flour, wet. I’ve made the biggest damper in the state.',
      gym: 'I’m on the raffle. It’s a ham. It’s the same ham.',
      show: 'First for dates. There was only me. There’s only ever me.',
      dance: 'My shoes are from the catalogue. So is my brother-in-law.',
      races: 'In my great-grandfather’s day it was camels. Slower, but more argument.',
      xmas: 'I’ve done the dates in the pudding this year. Don’t tell Dot. Tell her after.',
    },
  },
  {
    id: 'stav',
    name: 'Stav',
    job: 'the garage',
    gift: ['oar', 'One oar', 'She only needs the one, for going round and round.'],
    chats: [
      { t: ['Stav. I fix utes, pumps, toasters. Not the telly at the pub. There’s nothing wrong with it. That’s just how the cricket’s going.'] },
      { t: ['Don’t go round the back. It’s private. It’s only a frame.', '…It’s a boat.'] },
      { r: 1, t: ['Everybody laughs, but did you see the creek? It ran! And me with no rudder.'] },
      {
        t: [
          'My father had a boat, back on the island. Blue. He sold it for the ticket here, and then he picked a town four hundred miles from the water.',
          'He said he and the sea weren’t speaking.',
        ],
      },
      { t: ['She’s painted. Blue. Merv says to me, where’s the sea? I said, Merv, you own a raincoat.'] },
      {
        d: 20,
        t: [
          'I put her in your dam. I should have asked. She floats! There’s nowhere to go, so she goes round and round. It’s marvellous.',
          'Take this. It’s the other oar. She only needs the one.',
        ],
      },
    ],
    small: [
      'That noise your ute makes? That’s the good noise. Come back when it stops.',
      'I can fix it, or I can explain it. Not both, I close at six.',
      'Everything’s a boat if you’re patient.',
    ],
    ev: {
      bee: 'You see? You see? If the boat was ready I’d have been a hero.',
      gym: 'I timed it with the good stopwatch. It’s off by a bit. Everybody wins.',
      show: 'I entered a carburettor in Handicrafts. They’re still talking about it.',
      dance: 'My yiayia danced till she was ninety. I’ve got till then to learn.',
      races: 'Number three needs its timing looked at.',
      xmas: 'I fixed the lights. If they go green, stand back.',
    },
  },
  {
    id: 'ferris',
    name: 'Miss Ferris',
    job: 'School of the Air',
    gift: ['drawings', 'Fourteen drawings', 'Fourteen kitchens, fourteen children, one dog.'],
    chats: [
      { t: ['I teach fourteen children spread over an area the size of Belgium. By radio. I’ve met nine of them.'] },
      { t: ['There’s a boy out past the range who does his sums with the dog barking. I’ve started marking the dog.', 'He’s stronger on division.'] },
      { t: ['We’re doing a play. Over the radio, so nobody has to dress up. Somebody has to be the wind. They all want to be the wind.'] },
      { t: ['The wind has stage fright. We’ve agreed that she can be a light breeze.'] },
      {
        t: [
          'It went out on Thursday. The whole district had it on.',
          'At the end there was a bit of static, and then fourteen children said goodnight, one after another, from fourteen different kitchens.',
        ],
      },
      {
        s: 10,
        t: [
          'They’ve asked what a station looks like. I said they could draw what they thought, and you could tell them if they’re right.',
          'They’ve all drawn Midge. Put them up somewhere.',
        ],
      },
    ],
    small: [
      'I’d ask you to put your hand up, but I’m off duty.',
      'Eleven of them had the same excuse today. It was a very good dust storm.',
      'You may call me Imelda. Nobody does. But you may.',
    ],
    ev: {
      bee: 'I’m supervising. It’s the same as teaching, but the children are taller.',
      gym: 'Kit and Posy have entered as one rider. I’ve decided not to look it up.',
      show: 'The children’s section is over there. I cried at a papier-mache emu.',
      dance: 'I know every step. I’m counting them out loud, that’s all.',
      races: 'Statistically it’s the brown one. They’re all the brown one.',
      xmas: 'All fourteen are on the radio at six to sing. There’s a delay. It’ll be a round whether they like it or not.',
    },
  },
  {
    id: 'kids',
    name: 'Kit and Posy',
    job: 'live at the pub, mostly',
    gift: ['collar', 'Kevin’s old collar', 'He’s outgrown it. He lives at your place now. In the day.'],
    chats: [
      { t: ['KIT: This is Kevin.', 'POSY: He’s a lamb.', 'KIT: Anyone can see that, Posy.'] },
      { t: ['KIT: Kevin ate Dad’s hat.', 'POSY: Some of it.', 'KIT: The good bit.'] },
      { t: ['POSY: We’re putting Kevin in the show. Best Lamb.', 'KIT: He’s not really a lamb any more.', 'POSY: Nobody tell him.'] },
      { t: ['KIT: He won’t walk on a lead.', 'POSY: He’ll walk if I walk.', 'KIT: So we put the lead on Posy.'] },
      { d: 25, t: ['POSY: He didn’t win.', 'KIT: He ate the ribbon.', 'POSY: So he sort of did.'] },
      {
        s: 13,
        t: [
          'KIT: Mum says Kevin’s too big for the kitchen.',
          'POSY: So we thought he could live at yours. Just in the day.',
          'KIT: He likes it if you say his name.',
        ],
      },
    ],
    small: [
      'POSY: What’s your best dog? KIT: You can’t ask that. POSY: Is it Midge?',
      'KIT: We’re not allowed on the roof. POSY: Again.',
      'KIT: Do emus have knees? POSY: They’ve got too many.',
    ],
    ev: {
      bee: 'KIT: This is the best day of my life. POSY: He fell in it.',
      gym: 'POSY: I’m the front. KIT: I’m the brakes.',
      show: 'KIT: Don’t look at the ribbon table. POSY: Kevin looked at it.',
      dance: 'POSY: We’re allowed to stay up. KIT: Till we fall over.',
      races: 'KIT: Kevin’s not allowed to enter. POSY: He’s not allowed NEAR it.',
      xmas: 'POSY: We got you a rock. KIT: It’s a really good one, though.',
    },
  },
  {
    id: 'clarrie',
    name: 'Clarrie',
    job: 'drover, retired',
    gift: ['bonewhistle', 'Clarrie’s whistle', 'It only does the one note. The dogs know what you mean.'],
    chats: [
      { t: ['Sit down if you like. Forty-four years I was droving, and I’ve been sitting for eleven. Sitting’s harder.'] },
      { t: ['My mob’s been walking this country a fair bit longer than anyone’s been fencing it. You learn where to put your feet.'] },
      { t: ['That Midge of yours is my old Bluey’s granddaughter. Watch her ears, not her feet.', 'The feet only do what the ears already decided.'] },
      { t: ['Last big drive was ’58. Twelve hundred head, five months. Nell rode at the back of it. Nobody asked her to. She just turned up with a swag.'] },
      { t: ['She talked the whole way. Five months. I never caught most of it, the wind was wrong.', 'I’ve been sorry about that.'] },
      {
        s: 14,
        t: [
          'I haven’t the puff for whistling now. This was the one I used. It only does the one note.',
          'I had a look at your mob from the road the other day. They’re walking quiet. She’d have had something to say about it. Something good, but you’d have to work it out.',
        ],
      },
    ],
    small: [
      'Wind’s gone round. You’ll notice it tomorrow.',
      'I like this bench. You can see both ends of the town without moving your head much.',
      'That’s a good hat. It’ll be a better one in ten years.',
    ],
    ev: {
      bee: 'I told them where the water’d go. It’s been going there since before there was a hall in the way.',
      gym: 'You don’t hurry a horse. You let it think it was late already.',
      show: 'I just come for the dogs.',
      dance: 'I’ll watch from here. I’m dancing. You just can’t see it.',
      races: 'Watch the one that’s watching the others.',
      xmas: 'I’ve had Christmas in forty-four different creek beds. This is better. The pudding’s hotter.',
    },
  },
  {
    id: 'tess',
    name: 'Tess',
    job: 'Flying Doctor nurse',
    gift: ['photo', 'Perseverance from the air', 'Taken out the window of the plane. The dot is probably Duchess. It’d make a good jigsaw.'],
    chats: [
      { t: ['I’m Tess. The plane’s in every other week, and I’m the one who gets out of it.', 'Any snakebites? Sore teeth? Opinions?'] },
      { t: ['Someone told me the airstrip was clear. It was clear of cows. Nobody mentioned the emus.'] },
      { t: ['Doug came in to say he’d been feeling well lately, and could I find out why.'] },
      {
        r: 1,
        t: [
          'You should see it from up there. After rain it goes green in lines, all along the old creeks, like handwriting.',
          'Then it dries off and you can’t read it any more.',
        ],
      },
      { t: ['I was only going to do the one year. That was six Christmases back. I keep not filling in the form to leave.'] },
      {
        s: 15,
        t: [
          'I filled in a form. It’s a different form. It says “permanent” on it. It took eleven seconds.',
          'I took this out the window for you. That’s your place. The dot’s Duchess, I think.',
        ],
      },
    ],
    small: [
      'Drink some water. That’s not chat, that’s medical.',
      'I’ve got a bag full of jellybeans and nobody to be brave.',
      'If you hear an engine, move your sheep off my runway. Thanks.',
    ],
    ev: {
      bee: 'Two splinters and one leech. The leech was fine.',
      gym: 'I’ve brought the big bandages. Just to put them on the table where people can see them.',
      show: 'I’ve been asked to judge Best Baby. I’ve said they’re all the best baby. I value my life.',
      dance: 'I’ve treated half these feet. I’m seeing the other half tomorrow.',
      races: 'If you fall off, fall off near me.',
      xmas: 'I’m on call. The plane’s got tinsel on it.',
    },
  },
  {
    id: 'vern',
    name: 'Vern',
    job: 'the mail run',
    gift: ['shoebox', 'The shoebox', 'Empty now. It says “Not yet, Vern” inside the lid as well.'],
    chats: [
      {
        t: [
          'Still here, then! Good. I had ten dollars on it. I’m not supposed to say which way.',
          'This is the job. Mail, bread, gossip, and a fan belt if I’ve got one. Six hundred kilometres, Tuesdays and Fridays.',
        ],
      },
      {
        t: [
          'It’s a boot box, really, the shoebox. She had big feet. I’m to hand the letters over one at a time. She was very clear about it, and she’d paid the postage.',
        ],
      },
      { t: ['I haven’t read them. I’ve read the outsides. She’s put “Not yet, Vern” on some of them.'] },
      { t: ['Nell used to leave me a slice of cake in the mailbox. I’d leave her back the tin. Nineteen years, and I never once saw her do it.'] },
      { t: ['That box is getting light. I’ve been driving a bit slower.'] },
      { s: 17, t: ['There’s the one left. It says “After Duchess” on it. I’ll know when, and so will you.', 'You can have the shoebox. I’d only look at it.'] },
    ],
    small: [
      'Road’s good. Well. Road’s there.',
      'I’ve got a letter here for a fella who’s been dead since 1951. I keep it in case.',
      'I waved to your emus. They didn’t care for it.',
    ],
    ev: {
      bee: 'Road was out, so I came the other way. There isn’t another way. I came anyway.',
      gym: 'I had a go. I got lost. It’s a circle.',
      show: 'I drove everybody’s sponge cakes in. Four hundred kilometres at walking pace.',
      dance: 'I’m good for two dances, then I’ve got to be up at four.',
      races: 'If the third one were any slower I’d put a stamp on it.',
      xmas: 'All delivered. First time in eleven years. I don’t know what to do with my hands.',
    },
  },
  {
    id: 'dot',
    name: 'Dot',
    job: 'next door, forty kilometres',
    gift: ['recipe', 'A fruitcake recipe', 'In Nell’s handwriting. It needs a slow oven and somebody to eat it with.'],
    chats: [
      { t: ['Dot Kinsella, next door. Next door’s forty kilometres. Merv’s in the car. Merv’s always in the car.'] },
      { t: ['Nell and I didn’t speak. Since 1961. There was a fruitcake.'] },
      { t: ['She put my recipe in the show. With her name on it. And it won, which is the part I never got past.'] },
      { t: ['There’s a gate in the fence between your place and ours. I wired it shut in 1961. It’s very good wire.'] },
      { t: ['Merv says the wire’s off that gate. I said the wind must have done it. He said, with pliers? I said it was a strong wind.'] },
      {
        s: 16,
        t: [
          'I found the recipe. In my own tin. It’s in her handwriting. It was hers. It was always hers.',
          'I’ve had thirty years to look in that tin.',
          'You’d better have it. It needs a slow oven. And you leave that gate open, please. I’ve got used to it.',
        ],
      },
    ],
    small: [
      'Merv says hello. He didn’t, but he would have.',
      'You’ve lost weight. Or that’s a bigger hat.',
      'I could see your lights from ours last night. It was nice. I didn’t mind it.',
    ],
    ev: {
      bee: 'Merv got out of the car. Take a photo.',
      gym: 'I won this in 1949. The horse has passed on. I’ve still got the hat.',
      show: 'My fruitcake came second. To nobody. They didn’t award a first. I respect that.',
      dance: 'Merv’s dancing. In the car. You can see it rocking.',
      races: 'I don’t hold with it. Which one’s winning?',
      xmas: 'I’ve made two fruitcakes. One’s hers. Have a bit of hers.',
    },
  },
  {
    id: 'lou',
    name: 'Lou',
    job: 'opal miner, passing through',
    gift: ['potch', 'A bit of potch', 'No colour in it, and worth nothing. It sat beside the good one for a hundred million years.'],
    chats: [
      { t: ['Lou. I’m only passing through. I’ve been passing through since 1979.'] },
      { t: ['People think it’s digging. It’s mostly putting it back.'] },
      { t: ['You want the colour that moves when you don’t. I’ve been after the one stone. Just the one.'] },
      { t: ['Had an offer on the claim. City people. Lovely shoes. I said I couldn’t possibly, I’m nearly there.'] },
      { t: ['Can you keep a thing to yourself? I found it. In ’84. It was a Wednesday.', 'If I’d told anybody, I’d have had to stop.'] },
      {
        s: 15,
        t: [
          'Here, hold it up and walk a bit. See it go? …Right. Give it back.',
          'This one’s for you. It’s potch. No colour, worth nothing. But it was sitting right beside the good one for a hundred million years. I reckon that counts.',
        ],
      },
    ],
    small: [
      'Eighteen degrees down my hole, all year round. You lot are mad.',
      'I’m off tomorrow. Probably.',
      'If I go quiet, I’m listening for the roof. Or I’ve nodded off.',
    ],
    ev: {
      bee: 'I know about mud. This is quite good mud.',
      gym: 'I don’t trust anything with that many legs and no brakes.',
      show: 'They wanted a rock for the rock table. I brought a rock. I didn’t bring THE rock.',
      dance: 'It’s bright up here, isn’t it? Lovely, though. Very tall.',
      races: 'I like how they all stop at the end. Very sensible.',
      xmas: 'I nearly passed through in October. I thought, no, stay for the pudding.',
    },
  },
  {
    id: 'gaz',
    name: 'Gaz',
    job: 'the roo man',
    from: 4,
    after: 'torch',
    gift: ['sketch', 'The Old Man, in pencil', 'Gaz has had the light on him eleven times.'],
    chats: [
      { t: ['Your place is under my licence, so it’s three tags a night. Nobody needs four.', 'The big ones pull the light about. Don’t rush them.'] },
      { t: ['Steady hand. That’s all it is. Don’t chase the light about. Let it settle.'] },
      { t: ['I’m a vegetarian. People find that funny. I’ve just thought about it more than most.'] },
      { t: ['I count them as well, for the parks people. How many, what sort, how they’re travelling. You get fond of a number.'] },
      {
        s: 9,
        t: [
          'I don’t sleep much, so I find things to do of a night. Quiet things.',
          'Did you know piano wire’s not that different to fencing wire? …Forget I said that.',
        ],
      },
      {
        s: 13,
        t: [
          'There’s an old fella out past your dam. Big as a door. I’ve had the light on him eleven times, and never had a tag on me.',
          '…I’ve always had a tag on me.',
          'I draw them. This is him.',
        ],
      },
    ],
    small: [
      'Quiet out there tonight. The good sort.',
      'You’re walking too loud. It’s all right, everybody does. Heels.',
      'Western greys smell like curry. That’s not a joke, that’s just true.',
    ],
    ev: {
      bee: 'I did the night shift. Nobody else had a torch that works.',
      gym: 'There’s a roo watching from the road. He’s been here since the barrels.',
      show: 'I’ve got a bird in the painting section. It’s under another name.',
      dance: 'I’ll stay near the piano, if it’s all the same. Just listening to how it’s holding.',
      races: 'A roo’d leave the lot of them. Wouldn’t turn up, though. Not organised.',
      xmas: 'Bev made me a nut loaf. She pretended it was a mistake.',
    },
  },
  {
    id: 'ronnie',
    name: 'Ronnie',
    job: 'the shearing contractor',
    from: 14,
    gift: ['blades', 'Tiny’s old blades', '“No good now,” he says. That’s how you know they’re good.'],
    chats: [
      { t: ['Ronnie Slack. Nine shearers, two rousies, and a cook who can’t. We’ll be doing your shed.'] },
      { t: ['See Tiny over there? Two hundred and four in a day, once. He’s never mentioned it. I mention it.'] },
      { t: ['My grandmother ran the cookhouse. My mother ran the board. I run the lot. My daughter’s an accountant. You can’t win them all.'] },
      {
        t: [
          'Nobody’s ever shorn your Duchess. Did Nell tell you? Every year we’d get to the end, and there’d be the one left standing there.',
          'And Nell would say, oh, leave her.',
        ],
      },
      { t: ['Tiny’s knees are gone. He’s doing one more season. He’s been doing one more season since I was at school.'] },
      {
        s: 18,
        t: [
          'When it’s time for Duchess, Tiny wants to do it himself. First thing he’s asked me for in nineteen years.',
          'He says you’re to have his old blades. He says they’re no good now.',
        ],
      },
    ],
    small: [
      'The cook’s done a stew. Pray for us.',
      'Good shed, yours. Good floor. You can tell a lot about people from a floor.',
      'If the wool’s dry we shear. If it’s wet we argue about whether it’s wet.',
    ],
    ev: {
      bee: 'Nine shearers with shovels. It’s the quickest hall in the west.',
      gym: 'Tiny’s on the pony. It’s not a big pony. Don’t say anything.',
      show: 'Best Fleece was yours to lose. You came third. For a first year, that’s cheeky.',
      dance: 'That’s cut-out! Last sheep’s done. Nobody’s back hurts till tomorrow.',
      races: 'I’ve seen Tiny run faster than that. There was a snake.',
      xmas: 'The cook did the potatoes. We’ve all agreed to say they’re lovely.',
    },
  },
];
