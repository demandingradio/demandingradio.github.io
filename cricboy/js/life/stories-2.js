/* Cricboy storylines, part 2 (see CB.addStories in life.js) */
CB.addStories([
  { id: 'st-knee', age: [20, 31], cast: { phys: { from: 'new' } }, parts: {
    '1': { icon: '🦵', title: 'The knee makes a noise',
      text: "It isn't pain, exactly. When you go downstairs your knee now makes a sound like someone folding a deckchair. {phys}, the physio, can hear it from the next table.",
      options: [
        { t: "Scan it. Know what you're dealing with", fx: { energy: -1, attr: { MEN: 0.4 } }, out: 'A flap of something, not where it should be. "It will keep," says {physFirst}, "if you\'re nice to it."', next: '2a', wait: 12 },
        { t: 'Strap it and say no more about it', roll: [
          { p: 0.6, fx: { form: 1 }, out: 'You learn to use the lift, and to cough on stairs.', next: '2b', wait: 12 },
          { p: 0.4, fx: { inj: 1 }, out: "You learn to use the lift. The lift's out on the Thursday.", next: '2b', wait: 12 } ] },
      ] },
    '2a': { icon: '🔪', title: "The surgeon's diary",
      text: "There's a gap in the surgeon's list next week. {phys} thinks you should take it. You feel fine today, which {physFirst} says is precisely when people make this mistake.",
      options: [
        { t: 'Have it done', fx: { inj: 2, attr: { FIT: 0.8 } }, out: 'You wake up asking for the score. They show you a photo of the inside of your own knee. It looks like a prawn.', next: '3a', wait: 14 },
        { t: 'Rehab only. Every day, no excuses', roll: [
          { p: 0.65, fx: { attr: { FIT: 0.6 }, energy: -1 }, out: 'Wall sits at the bus stop. An old woman joins in, and has better form than you.', next: '3a', wait: 14 },
          { p: 0.35, fx: { energy: -1 }, out: "Wall sits at the bus stop. You miss the bus, and you can't stand up to flag down the next one.", next: '3a', wait: 14 } ] },
      ] },
    '2b': { icon: '🧊', title: 'Three bags of peas',
      text: 'You now go through three bags of frozen peas a week. A teammate has asked if you are all right, in a voice from a funeral parlour. {phys} is leaving brochures in your shoes.',
      options: [
        { t: 'Read the brochure', fx: { attr: { MEN: 0.2, MAIN: 0.2, FIT: 0.4 } }, out: 'It is called "Your Knee and You". It\'s dreadful, and largely about you.', next: '3a', wait: 14 },
        { t: 'More peas', roll: [
          { p: 0.6, fx: { form: 1 }, out: 'You get away with it. The man at the supermarket thinks you have a large family.', next: '3b', wait: 14 },
          { p: 0.4, fx: { inj: 2, attr: { MEN: 0.3 } }, out: 'It goes on the stairs at the ground, in front of a school group. Several of them clap.', next: '3b', wait: 14 } ] },
      ] },
    '3a': { icon: '📉', title: 'What the knee knows',
      text: 'It can tell the weather now. You have been right about rain five times running, and the groundsman has started asking you before he puts the covers on.',
      options: [
        { t: 'Accept it. Change how you train', fx: { attr: { FIT: 0.7 } }, out: 'More pool, less pavement. You come to know every tile in that pool.', next: '4a', wait: 18 },
        { t: 'Push through one more hard summer', fx: { attr: { FIT: -0.4, MAIN: 0.7 } }, out: 'You get a good deal done. The knee takes its share off the top.', next: '4b', wait: 18 },
      ] },
    '3b': { icon: '🩼', title: '{physFirst} loses patience',
      text: '{phys} sits on the table next to yours and gives it to you straight. You can do this the easy way, starting now, or play every game wondering which one it will be.',
      options: [
        { t: "Do as you're told, for once", fx: { attr: { FIT: 0.7 }, energy: -1 }, out: '{physFirst} writes the date on the wall, in marker. The date is still there years later.', next: '4a', wait: 18 },
        { t: '"I\'ll take the wondering"', roll: [
          { p: 0.6, fx: { form: 1, attr: { MEN: 0.2 } }, out: '{physFirst} nods, and packs you a bag of tape as though you were off to sea.', next: '4b', wait: 18 },
          { p: 0.4, fx: { inj: 1 }, out: "{physFirst} nods, and packs you a bag of tape. You've used it all by the Friday.", next: '4b', wait: 18 } ] },
      ] },
    '4a': { icon: '🪜', title: 'The knee and the lighthouse',
      text: 'On a day off you find yourself at the bottom of a lighthouse. Two hundred and six steps, says the sign. The knee folds its deckchair. {phys} is on the phone and can hear it too.',
      options: [
        { t: 'Go up, slowly', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: 'It talks the whole way. The view is enormous. You ring {physFirst} back from the top just to breathe at him.' },
        { t: 'Buy the postcard', fx: { attr: { MEN: 0.4 }, rest: 1 }, out: 'You post it to the clinic. "Good boy," comes the reply.' },
      ] },
    '4b': { icon: '🧾', title: 'The bill arrives',
      text: "It is the morning after a long day in the field, and you're lying on the bathroom floor waiting for the knee to join you. You had a good run for your money. You knew that there'd be this.",
      options: [
        { t: 'Laugh, and ring {physFirst}', fx: { attr: { MEN: 0.3, MAIN: 0.3, FIT: 0.4 }, energy: -1 }, out: 'He is there in twenty minutes with peas. You had never given him your address.' },
        { t: "Get up. There's a game on", roll: [
          { p: 0.6, fx: { form: 1, attr: { FIT: -0.3 } }, out: 'You get up. It takes three goes and a towel rail. Nobody at the ground will ever know.' },
          { p: 0.4, fx: { inj: 1 }, out: 'You get up. The towel rail comes with you.' } ] },
      ] }
  } },
  { id: 'st-dog', age: [19, 33], cast: { vet2: { from: 'new' } }, parts: {
    '1': { icon: '🐕', title: 'A dog behind the sightscreen',
      text: "There's a dog living behind the sightscreen at {ground}. It's brown, mostly, and one ear works. It has no collar and has just carried off somebody's inner glove.",
      options: [
        { t: 'Take it to the vet to be scanned', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: 'No chip, no owner. "Congratulations," says {vet2}, the vet, handing you the lead.', next: '2', wait: 10 },
        { t: 'Feed it and leave it be', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.3 } }, out: 'By Thursday it is meeting your car.', next: '2w', wait: 10 },
          { p: 0.3, fx: { energy: -1 }, out: "By Thursday it's meeting your car. By Friday it's in it, with your lunch.", next: '2w', wait: 10 } ] },
      ] },
    '2': { icon: '🛋️', title: 'Mostly brown',
      text: "The dog has a name now, Sightscreen, and has eaten a couch arm, a skipping rope and one of your better thigh pads. {vet2} has asked if you've thought about who has him when you're away.",
      options: [
        { t: 'Train him. Properly', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'He learns "sit", "stay", and to bring back exactly half of anything.', next: '3', wait: 16 },
          { p: 0.4, fx: { energy: -1 }, out: 'He learns "sit". You learn to go and get it yourself.', next: '3', wait: 16 } ] },
        { t: 'Share him with the neighbours', fx: { attr: { MEN: 0.4 }, energy: -1 }, out: 'He now has three dinners a night and a schedule more complicated than yours.', next: '3', wait: 16 },
      ] },
    '3': { icon: '🏟️', title: 'Sightscreen stops play',
      text: 'Someone left a gate open. Your dog is on the field at {ground}, during play, with the ball, and is doing the lap of honour that dogs do. Four thousand people are on his side.',
      options: [
        { t: 'Whistle him in', roll: [
          { p: 0.5, fx: { fame: 1, attr: { MEN: 0.4 } }, out: 'He drops it at your feet, wet. The umpires have a long talk about whether it can be dried.', next: '4', wait: 24 },
          { p: 0.5, fx: { fame: 1, energy: -1 }, out: 'He looks right at you and speeds up. It takes nine minutes and a sausage roll.', next: '4', wait: 24 } ] },
        { t: "Pretend that he isn't yours", fx: { attr: { MEN: 0.2 }, energy: 1 }, out: 'He runs straight to you and sits on your foot. It is on the news in three states.', next: '4', wait: 24 },
      ] },
    '4': { icon: '🦴', title: 'Grey round the muzzle',
      text: "Sightscreen sleeps most of the day now. {vet2} says he is not in pain, he is just old, and that he'd probably like to see the sea again, if you happened to be going that way.",
      options: [
        { t: 'Go today', fx: { attr: { MEN: 1.1 }, energy: -1 }, out: 'He stands in it up to the elbows and barks at it for coming in. It is about the best afternoon you can remember.' },
        { t: 'Take him to the ground, one more lap', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: "The groundsman opens the gate himself. It's a slow lap. He brings back exactly half a glove." },
      ] },
    '2w': { icon: '🌧️', title: 'The night of the storm',
      text: 'Hail, wind, half a tree across the outer. At ten at night it comes to you that there is a dog behind the sightscreen at {ground}, and that nobody else is thinking about it.',
      options: [
        { t: 'Go and get him', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: "He is under the roller with somebody's inner glove. He gets into the car as if he had booked it.", next: '3', wait: 16 },
        { t: 'Ring the ground and ask', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.4 } }, out: "The night watchman has him by the heater. They're watching a film. You collect him in the morning.", next: '3', wait: 16 },
          { p: 0.3, fx: { attr: { MEN: 0.3 }, energy: -1 }, out: 'No answer. You drive there anyway, in pyjama trousers, and are met by both of them.', next: '3', wait: 16 } ] },
      ] }
  } },
  { id: 'st-reno', age: [23, 34], cast: { builder: { from: 'new' } }, parts: {
    '1': { icon: '🔨', title: "It'll be six weeks",
      text: '{builder} has looked at your kitchen, sucked his teeth and said six weeks. He said it standing beside a skip that has been outside the house next door since Easter.',
      options: [
        { t: 'Sign. He has an honest face', roll: [
          { p: 0.6, fx: { energy: -1 }, out: "He starts on the Monday. By the Tuesday there isn't a kitchen.", next: '2', wait: 8 },
          { p: 0.4, fx: { energy: -1 }, out: 'He starts on the Monday. You find out on the Tuesday which wall was holding up the others.', next: '2', wait: 8 } ] },
        { t: 'Get it all in writing first', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'He reads the contract with real interest, like a man reading about another country.', next: '2', wait: 8 },
      ] },
    '2': { icon: '🚿', title: 'Washing up in the shower',
      text: 'Month four. You cook on a camp stove in the hallway. {builder} has found "something" behind a wall and would like you to come and have a look, and to bring your wallet.',
      options: [
        { t: 'Pay it and get it finished', fx: { energy: -1, attr: { MEN: 0.2 } }, out: 'The something was a pipe. The next something is a beam.', next: '3a', wait: 12 },
        { t: 'Learn to do some of it yourself', roll: [
          { p: 0.65, fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "{builderFirst} hands you a crowbar. You haven't been so happy since you were seven.", next: '3a', wait: 12 },
          { p: 0.35, fx: { inj: 1 }, out: "{builderFirst} hands you a crowbar. He'd meant for you to pass it to somebody.", next: '3a', wait: 12 } ] },
        { t: 'Sack him', fx: { form: 1, energy: -1 }, out: 'Glorious, for an afternoon. Then you go and stand in the hole.', next: '3b', wait: 12 },
      ] },
    '4': { icon: '🍳', title: 'The first breakfast',
      text: "There's a kitchen. The drawers close by themselves. {builder} stands in the doorway with his boots off for the first time since you met, and won't come in till he's been asked.",
      options: [
        { t: '"Sit down. How do you like your eggs?"', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: 1 }, out: "He eats four, runs his hand along the bench, and tells you that it's a good kitchen. It is." },
        { t: 'Ask him to quote for the bathroom', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'He sucks his teeth. "Six weeks," he says, and the two of you laugh until it hurts.' },
      ] },
    '3a': { icon: '🪟', title: '{builderFirst} has a boy',
      text: "{builder} has brought his boy, who is ten and holds your spare bat as if it might go off. {builderFirst} says the lad doesn't say much these days. He looks at the floor to say it.",
      options: [
        { t: 'Half an hour in the yard with a tennis ball', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: 'By the end the kid is commentating. You see {builderFirst} at the window hole, not working.', next: '4', wait: 14 },
        { t: 'Give the kid the bat to take home', fx: { attr: { MEN: 0.5 } }, out: '{builderFirst} tries to knock it off the invoice. You tell him where to put his invoice.', next: '4', wait: 14 },
      ] },
    '3b': { icon: '🕳️', title: 'Living with the hole',
      text: 'Five other builders have looked at your hole. Every one of them has asked who did it, and every one has gone quiet at the name. {builder}, they tell you, had been doing it at cost.',
      options: [
        { t: 'Ring him. Eat the humble pie', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: '"Wondered when you\'d call," he says. He\'s there at seven, with pies.', next: '4', wait: 14 },
        { t: 'Finish it yourself off the internet', roll: [
          { p: 0.5, fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: 'It takes you a winter. Nothing is level, and you love it like a child.', next: '4', wait: 14 },
          { p: 0.5, fx: { inj: 1, attr: { MEN: 0.3 } }, out: 'The shelf holds for a day. It gets you on the way down.', next: '4', wait: 14 } ] },
      ] }
  } },
  { id: 'st-partner', age: [22, 32], parts: {
    '1': { icon: '🚉', title: 'The other end of the train line',
      text: 'You have been seeing someone. It is going well, which is new. The trouble is the job offer in another city, a very good one, and it isn\'t yours. "Say what you think," you\'re told.',
      options: [
        { t: '"Take it. We\'ll work it out"', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "You own a train timetable now, and it's going soft at the folds.", next: '2a', wait: 10 },
        { t: '"I\'d rather you stayed, if you\'re asking"', fx: { attr: { MEN: 0.4 }, form: -1 }, out: 'You are both glad that you said it. The job is taken anyway, and the timetable bought.', next: '2a', wait: 10 },
        { t: '"It\'s up to you"', fx: { energy: 1 }, out: 'You had thought that was the kind answer. The silence tells you otherwise.', next: '2b', wait: 10 },
      ] },
    '3': { icon: '📅', title: 'Two dates in one square',
      text: "There's a wedding date in the calendar. It is yours. The new fixture list has come out this morning, and there is something else written in the same square, in the same week, in red.",
      options: [
        { t: 'Ask for the time off, straight out', fx: { bias: -0.4, attr: { MEN: 0.8 } }, out: '"Obviously," says the coach, who has been married three times.', next: '4', wait: 20 },
        { t: 'Move the wedding to a Tuesday', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: 'A Tuesday! The caterer is thrilled. Your side of the church is largely wicketkeepers.', next: '4', wait: 20 },
      ] },
    '4': { icon: '🌙', title: "Ten o'clock, still",
      text: 'You are in a hotel, the far side of the country, and it\'s ten. You have been married a while now. The phone rings out twice and then a very small voice says, "Dad, I\'m not asleep."',
      options: [
        { t: 'Tell the one about the possum', fx: { attr: { MEN: 0.6, MAIN: 0.4 } }, out: 'You do all the voices. A teammate in the corridor stops to hear how it ends.' },
        { t: '"That\'s a phone, mate, not a torch"', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.7 }, energy: 1 }, out: "There's giggling, then running, and then a grown-up voice you'd know anywhere, laughing." },
          { p: 0.3, fx: { energy: -1 }, out: '"It\'s a torch," you\'re told, and you\'re shown, right in the eyes, for some time.' } ] },
      ] },
    '2a': { icon: '🕙', title: "Ten o'clock, every night",
      text: "You ring at ten, wherever you are. Tonight there is a team dinner in full swing, it's five past, and a man is setting fire to a dessert. Everyone's saying to stay for one more course.",
      options: [
        { t: 'Step outside and make the call', fx: { attr: { MEN: 0.7 } }, out: "You describe the dessert. You can hear smiling, which you hadn't known was possible.", next: '3', wait: 14 },
        { t: "Text that you'll ring in the morning", roll: [
          { p: 0.7, fx: { energy: 1, attr: { MEN: -0.2 } }, out: 'You ring in the morning. It goes to voicemail, cheerfully. That is worse.', next: '3', wait: 14 },
          { p: 0.3, fx: { form: -1 }, out: "You sleep through the morning as well. There's a message, and it's very short, and it's from the train.", next: '3', wait: 14 } ] },
      ] },
    '2b': { icon: '📦', title: 'A box by the door',
      text: 'A box with your things in it, on your own front step, packed with great care. Your good jumper has been washed. There is a note, and it isn\'t angry. It just says, "You never said."',
      options: [
        { t: 'Get on the train and say it', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: 'You practise for five hours and get it wrong on the platform. It turns out to be good enough.', next: '3', wait: 14 },
          { p: 0.4, fx: { attr: { MEN: 0.3, MAIN: 0.3 }, form: -1 }, out: 'You are too late, by about a fortnight. You are glad you went. You wear the jumper home.', next: '3z', wait: 14 } ] },
        { t: 'Let it go. It was kind of them', fx: { form: -1, attr: { MEN: 0.3 } }, out: 'You unpack the box a thing at a time, over about a month.', next: '3z', wait: 14 },
      ] },
    '3z': { icon: '☕', title: 'Somebody in a queue',
      text: "You are in the queue for coffee behind someone with a bandaged thumb who is explaining to the barista how you'd get a possum out of a piano. You realise that you've been listening for some time.",
      options: [
        { t: '"Sorry. How did it get in?"', fx: { attr: { MEN: 0.8 } }, out: 'Three hours. The answer involves a ladder and a christening. You are late for everything.', next: '4z', wait: 20 },
        { t: 'Get your coffee and go', fx: { energy: 1, attr: { MEN: 0.1 }, bias: -0.2 }, out: 'You think about that possum all week.', next: '4z', wait: 20 },
      ] },
    '4z': { icon: '🎹', title: "The possum's piano",
      text: "There's a piano in your front room, formerly the home of a possum. It plays every note but one. Friends come round to be told why. The photo on it is of the two of you and a ladder.",
      options: [
        { t: 'Learn to play it, round the missing note', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: 'You manage one song. Everybody in the street now sings it without the G.' },
        { t: 'Get it fixed as a surprise', fx: { attr: { MEN: 0.7 } }, out: 'The tuner finds a christening spoon in it. You put the spoon in a frame and leave the G as it was.' },
      ] }
  } },
  { id: 'st-garden', age: [21, 36], cast: { nbr: { from: 'new' } }, parts: {
    '1': { icon: '🥬', title: 'Over the fence',
      text: "Your neighbour {nbr} is eighty-one and grows tomatoes the size of a cricket ball. He has asked why you'd leave the house with a bag that size if you're coming back. He doesn't follow the cricket.",
      options: [
        { t: 'Explain the cricket', fx: { attr: { MEN: 0.4 } }, out: 'It takes an hour. "And nobody wins?" he says. "Sometimes nobody wins," you say. He shakes his head and gives you a cucumber.', next: '2', wait: 10 },
        { t: 'Ask about the tomatoes', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "It's all in the watering. He'll show you, he says, if you ever get up early enough.", next: '2', wait: 10 },
      ] },
    '2': { icon: '📻', title: 'The radio in the beans',
      text: "You're home two days early, and there's a radio going in {nbr}'s bean rows. It's you they are talking about. He turns it off when he sees you, and pretends he was after the weather.",
      options: [
        { t: 'Pretend to believe him', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: '"Rain later," he says. There is not a cloud anywhere. You both look up for a while.', next: '3', wait: 14 },
          { p: 0.4, fx: { energy: -1 }, out: '"Rain later," he says. You\'ve left your whites on the line. He\'d told you.', next: '3', wait: 14 } ] },
        { t: '"So, how am I going?"', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, form: 1 }, out: '"Too much hurry," says a man who told you last year that he didn\'t see the point of it. He\'s quite right.', next: '3', wait: 14 },
      ] },
    '3': { icon: '🪴', title: 'The bed goes to weeds',
      text: "There is long grass in {nbr}'s rows. He has had a fall. He is sitting in a chair at the window, looking at it, and he won't hear of anybody being paid to come.",
      options: [
        { t: 'Get up at five and do it yourself', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: "He shouts instructions through the glass. You can't hear them. You nod.", next: '4a', wait: 14 },
        { t: 'Send four teammates round, unpaid', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1 }, out: 'They plant everything too close together. He tells the window about it for a week.', next: '4a', wait: 14 },
          { p: 0.4, fx: { energy: -1 }, out: 'They plant everything, and water everything, and one of them waters the inside of the house.', next: '4a', wait: 14 } ] },
        { t: 'Leave a card through the door', fx: { attr: { MEN: 0.2 }, energy: -1 }, out: "It's a nice card. You can see it on his sill, next to the grass.", next: '4b', wait: 14 },
      ] },
    '4a': { icon: '🍅', title: 'First of the season',
      text: "There's a paper bag on your step, warm from the sun. Six tomatoes. On the bag, in capitals, is your batting average. It is correct to two places.",
      options: [
        { t: 'Eat one there and then, over the step', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: 'It runs down your arm. {nbr} is watching from the beans, not smiling, extremely pleased.' },
        { t: 'Take them to the ground, one each', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: 1, bias: -0.2 }, out: 'A fast bowler goes quiet and asks for his address. He has a waiting list by the weekend.' },
      ] },
    '4b': { icon: '🏡', title: 'New people next door',
      text: "A young family has moved in at {nbr}'s. He went to his daughter's in the winter. They want to know if you've any idea why there would be a radio, still in its plastic bag, among the beans.",
      options: [
        { t: 'Tell them about him', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: "You tell them it's all in the watering. Then you go and find his daughter's number." },
        { t: 'Ask if you can have it', fx: { attr: { MEN: 0.7 } }, out: "It still works. It's tuned to the cricket." },
      ] }
  } },
  { id: 'st-school', age: [20, 34], cast: { teach: { from: 'new' } }, parts: {
    '1': { icon: '🎒', title: 'The oval behind the school',
      text: '{teach} taught you maths, badly, and cricket, well. He writes that the council wants a car park where the school oval is. "I thought you\'d want to know," he says. He\'s asking.',
      options: [
        { t: 'Go to the council meeting', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'There are nine people there, and one of them is asleep. {teach} has brought a slide projector.', next: '2a', wait: 10 },
        { t: 'Lend your name to the petition', fx: { fame: 1 }, out: 'It has four thousand names by the Friday. Twelve of them appear to be yours.', next: '2a', wait: 10 },
        { t: "Send a kind reply. You're flat out", fx: { energy: 1, bias: -0.2 }, out: 'He writes back to thank you for replying.', next: '2b', wait: 10 },
      ] },
    '3': { icon: '🏫', title: 'One more Friday',
      text: "{teach} is retiring. The oval is safe until somebody has another idea. The school wants to name the scoreboard after somebody, and they've asked you who.",
      options: [
        { t: '"Him, obviously"', fx: { attr: { MEN: 0.8 } }, out: "He says he won't come. He's there an hour early, in a tie, checking the spelling.", next: '4', wait: 14 },
        { t: '"The kids who saved it"', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1 }, out: "It has eighty-one names on it. He's number fourteen, alphabetically, and he likes that best.", next: '4', wait: 14 },
      ] },
    '4': { icon: '📐', title: 'Maths, badly',
      text: "There's an old man at the nets with a clipboard. {teach} has added up every run and every run-up. You've done 1,140 kilometres, he says, on twenty-two yards. He'd like to show you his working.",
      options: [
        { t: 'Go through every page of it', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: "There's an error on page two. You don't mention it." },
        { t: 'Tell him about the error on page two', fx: { attr: { MEN: 0.7 }, energy: 1, bias: -0.2 }, out: 'He\'s delighted. "You were listening," he says.' },
      ] },
    '2a': { icon: '🏗️', title: 'An offer from the council',
      text: "The council will save half the oval. Half! The mayor holds up a drawing with a straight line through the middle of your old pitch. {teach} is looking at you, and for once he hasn't anything to say.",
      options: [
        { t: '"You can\'t bat on half a pitch"', roll: [
          { p: 0.65, fx: { attr: { MEN: 0.6 }, bias: -0.2 }, out: "It gets a laugh, then a cheer, then a headline. The mayor hasn't got another drawing.", next: '3', wait: 12 },
          { p: 0.35, fx: { fame: -1 }, out: "It gets a laugh. The mayor's drawing has a very good cricket pitch on it, and he'd been about to show them.", next: '3', wait: 12 } ] },
        { t: 'Offer to play a fundraiser there', roll: [
          { p: 0.65, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'Six hundred people, a sausage sizzle, and a mayor who edges his first ball to slip.', next: '3', wait: 12 },
          { p: 0.35, fx: { form: -1 }, out: 'Six hundred people. The mayor bowls you first ball, and he brings it up at the opening.', next: '3', wait: 12 } ] },
      ] },
    '2b': { icon: '🚧', title: 'The fence goes up',
      text: 'You drive past, by accident more or less. There is a wire fence round the oval. On the other side of it is {teach}, with a line-marking trolley, putting in the crease the same as he does every Friday.',
      options: [
        { t: 'Climb over and hold the string', roll: [
          { p: 0.65, fx: { attr: { MEN: 0.9 } }, out: "Neither of you is quite sure if you're trespassing. It is the straightest line you've ever seen.", next: '3', wait: 12 },
          { p: 0.35, fx: { bias: -0.2, energy: -1 }, out: 'You were trespassing. The sergeant had been in his class, though, so he holds the other end of the string.', next: '3', wait: 12 } ] },
        { t: 'Sit in the car and ring the paper', fx: { fame: 1, attr: { MEN: 0.3 } }, out: 'The photo of him and his trolley goes all over the state. He is furious. It works.', next: '3', wait: 12 },
      ] }
  } },
  { id: 'st-grandcap', age: [19, 30], cast: { old: { from: 'new' } }, parts: {
    '1': { icon: '🧢', title: 'Something in the hatbox',
      text: "You are helping to clear your grandfather's shed, and there's a cap in a hatbox. It isn't his. It is an old touring cap, very old, and the name inked in the band is {old}.",
      options: [
        { t: "Ask the family what it's doing there", fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'Your aunt says "Oh," and puts the kettle on. That is always how the long ones start.', next: '2', wait: 8 },
        { t: 'Look {oldLast} up in the records', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'One tour, no games, sent home sick. He does not appear again anywhere.', next: '2', wait: 8 },
      ] },
    '2': { icon: '📜', title: 'What {oldLast} left behind',
      text: "{old} and your grandfather were friends, it turns out, and then for forty years they weren't. Nobody knows what about. There is a town on the back of an envelope, six hours west of here.",
      options: [
        { t: 'Drive out there on your day off', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'The pub has a photo of him behind the bar, holding a bat like a man who could.', next: '3', wait: 10 },
        { t: 'Write to every {oldLast} in the district', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.4 } }, out: 'There are four. The third one writes back, in fountain pen.', next: '3', wait: 10 },
          { p: 0.4, fx: { energy: -1 }, out: 'There are thirty-one. They all write back, and they all want to know who else has.', next: '3', wait: 10 } ] },
      ] },
    '3': { icon: '👵', title: 'His daughter',
      text: '{old} died some years ago. His daughter is seventy-six and has your grandfather\'s wrist-watch in a drawer. "They swapped," she says. "Then each of them was too proud to swap back."',
      options: [
        { t: 'Give her the cap', fx: { attr: { MEN: 0.9 }, energy: -1 }, out: 'She holds it for a while, then puts it on, and looks exactly like the photo in the pub. She gives you the watch.', next: '4a', wait: 12 },
        { t: "Ask if you can both keep what you've got", fx: { attr: { MEN: 0.7 } }, out: '"Then I\'d have to keep on being cross with him," she says. She laughs. She keeps it, though, and so do you.', next: '4b', wait: 12 },
      ] },
    '4a': { icon: '⌚', title: 'Ten past four',
      text: "The watch stopped years ago at ten past four. A jeweller has offered to get it going. You've been wearing it to the ground as it is, and it's right twice a day, which is better than some.",
      options: [
        { t: 'Get it going', fx: { attr: { MEN: 0.8 }, energy: 1, bias: -0.2 }, out: 'It loses a minute a week. You set it by the lunch bell.' },
        { t: 'Leave it at ten past four', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'You look at it on bad days. It is still ten past four. It passes.' },
      ] },
    '4b': { icon: '🖼️', title: 'On loan',
      text: "A museum has rung. They'd like the cap and the watch side by side in a case, with a card to explain. They want you and {old}'s daughter to write the card together, in forty words.",
      options: [
        { t: 'Write it with her over the phone', fx: { attr: { MEN: 0.9 } }, out: 'It takes all winter. In the end it says, "They were friends. Then they were stupid. They were still friends."' },
        { t: 'Let her write it on her own', fx: { attr: { MEN: 0.6 }, fame: 1, energy: -1 }, out: 'It arrives in fountain pen, with one word underlined twice. The word is "stupid".' },
      ] }
  } },
  { id: 'st-batmaker', who: 'bat', age: [18, 29], cast: { maker: { from: 'new' } }, parts: {
    '1': { icon: '🪵', title: 'A shed at the end of a lane',
      text: '{maker} makes about forty bats a year in a shed with a dog in it. He doesn\'t advertise. He looks at your hands for a good while, and then he looks at your bat and says, "Oh dear."',
      options: [
        { t: 'Order one, whatever it costs', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.3 }, energy: -1 }, out: "He says it'll take as long as it takes. You go home and feel you've been to see a doctor.", next: '2', wait: 8 },
          { p: 0.4, fx: { energy: -1 }, out: "He says it'll take as long as it takes. It takes until you've forgotten that you'd asked.", next: '2', wait: 8 } ] },
        { t: "Ask what's wrong with this one", fx: { attr: { BAT: 0.4 } }, out: "He taps it from toe to splice. One dull note, about where you'd been hitting it.", next: '2', wait: 8 },
      ] },
    '2': { icon: '🏏', title: 'The bat with no stickers',
      text: "It has no name on it, only a pencil number, 31. It sounds like a door closing in an expensive house. You've also got an email from a company that'll pay you to use one of theirs.",
      options: [
        { t: 'Use number 31. No stickers', roll: [
          { p: 0.6, fx: { attr: { BAT: 0.7 } }, out: "The commentators spend a session trying to work out who makes it. {maker} doesn't own a television.", next: '3a', wait: 14 },
          { p: 0.4, fx: { fame: -1 }, out: "The company sees it. They don't ring you. They've got a man who does that.", next: '3a', wait: 14 } ] },
        { t: "Put the company's stickers on it", roll: [
          { p: 0.6, fx: { energy: 1, attr: { BAT: 0.4, MEN: -0.2 } }, out: "It's done all the time. Nobody would ever know, except you and one man with a dog.", next: '3b', wait: 14 },
          { p: 0.4, fx: { fame: -1, attr: { MEN: -0.2 } }, out: "One of the stickers comes off in the wet, live, in close-up. There's a small 31 under it.", next: '3b', wait: 14 } ] },
        { t: 'Take the money and use theirs', fx: { fame: 1, form: -1 }, out: "It's a perfectly good bat. It has a barcode.", next: '3b', wait: 14 },
      ] },
    '3a': { icon: '🏭', title: 'Someone wants to buy the shed',
      text: "A big firm has offered {maker} a lot of money for his name, and to put it on bats made somewhere else by the thousand. He asks what you'd do. He has planed the same bit of handle for ten minutes.",
      options: [
        { t: '"Sell it. You\'ve earned the rest"', fx: { attr: { MEN: 0.5 } }, out: 'He nods slowly. "I\'d get bored," he says, and blows the shavings off the bench.', next: '4a', wait: 18 },
        { t: '"Don\'t you dare"', fx: { attr: { MEN: 0.6 }, form: { bat: -0.05, n: 1 } }, out: "He grins for the first time since you've known him. There's a tooth missing.", next: '4a', wait: 18 },
        { t: 'Offer to pay for an apprentice', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: 'A girl from the next farm starts on the Monday. She can hear the dull note as well.', next: '4c', wait: 18 },
      ] },
    '3b': { icon: '😐', title: 'Number 31 comes back',
      text: "You need it repaired. {maker} turns it over and reads the stickers, or the space where it hasn't been used, and says nothing at all. The dog won't look at you either.",
      options: [
        { t: "Say you're sorry", fx: { attr: { MEN: 0.7 } }, out: '"You\'re young," he says. He peels, sands, oils and binds. It takes all afternoon, and he makes you hold the lamp.', next: '4a', wait: 18 },
        { t: '"It\'s just business"', fx: { attr: { MEN: -0.3 } }, out: '"Aye," he says. He mends it beautifully. He doesn\'t write a new number on it.', next: '4b', wait: 18 },
      ] },
    '4a': { icon: '🪚', title: 'The last bat',
      text: "{maker} is packing up. His hands have gone. He has one cleft left, one that he put by years ago and never showed to anybody, and he's made it up himself, over most of a year. There's no number on it.",
      options: [
        { t: 'Use it until it breaks', fx: { attr: { BAT: 0.8, MEN: 0.4 }, energy: -1 }, out: "He'd have hated you to do anything else. It doesn't break." },
        { t: 'Hang it on the wall', fx: { attr: { MEN: 0.4, BAT: 0.3 } }, out: "He comes round to look, and tells you it's upside down. Then he takes it off the wall and puts it in your hands." },
      ] },
    '4b': { icon: '🏷️', title: 'Barcodes',
      text: 'The shed\'s shut. You hear it from a bloke at the airport. {maker} made forty bats a year for fifty years, and somebody has put yours up at an auction as "the last known 31". It has stickers on it.',
      options: [
        { t: 'Buy it back', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.3, BAT: 0.2 }, energy: -1 }, out: 'It costs you a fortune. You get the stickers off with a hairdryer and write him a letter.' },
          { p: 0.4, fx: { energy: -1 }, out: "You're outbid by a man in a hat. He sells it to you afterwards, for rather more." } ] },
        { t: 'Let it go', fx: { energy: 1 }, out: "It goes to a man who'll never hit a ball with it. That's two of you, then." },
      ] },
    '4c': { icon: '👩‍🔧', title: 'Number 1',
      text: "The apprentice has made her first bat alone. {maker} has brought her to the ground himself, in a suit, with the dog. There's a pencil number on it. Number 1. She can't quite look at you.",
      options: [
        { t: 'Walk out with it today', roll: [
          { p: 0.7, fx: { attr: { BAT: 0.7, MEN: 0.5 } }, out: 'It sounds like a door closing in an expensive house. You can see {maker} hear it from the other side of the ground.' },
          { p: 0.3, fx: { attr: { MEN: 0.4, BAT: 0.3 } }, out: "You nick off for six. She's mortified. {maker} tells her that it was a lovely nick, right off the middle of the edge." } ] },
        { t: "Say you'd like number 2 as well", fx: { attr: { MEN: 0.7 } }, out: "She laughs, and then she cries a bit. {maker} gives her a rag that's covered in linseed oil." },
      ] }
  } }
]);
