/* Cricboy life events: roomlife */
CB.addLife([
  { id: 'rm-napper', icon: '😴', title: 'Asleep with his pads on', who: 'any',
    text: '{mate2} is due in next. He is also fast asleep, sitting bolt upright, with a sandwich halfway to his mouth. A wicket could go down at any moment.',
    options: [
      { t: 'Wake him gently', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "He finishes the mouthful first. Then he goes out and makes 60, and says he's had better sandwiches." },
        { p: 0.35, fx: { energy: -1 }, out: 'He finishes his mouthful, gets up, and goes out to bat with your sandwich. You were next.' } ] },
      { t: 'Photograph him first', fx: { energy: 1, bias: -0.1 }, out: 'The wicket falls during the photograph. He walks out with lettuce on his chin strap.' },
    ] },
  { id: 'rm-silentweek', icon: '🤐', title: '{mate} has given up complaining', who: 'any',
    text: "For a month, he says. Any complaint and it's five dollars in the jar. By Wednesday he's gone a strange shade of red and the jar's got forty dollars in it.",
    options: [
      { t: 'Join him', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "Harder than it sounds. You'd no idea you had so much to say about buses." },
        { p: 0.4, fx: { energy: -1 }, out: "You're forty dollars down by the Wednesday, and you've begun on the buses again." } ] },
      { t: 'Stand near him and mention the food', fx: { energy: 1, attr: { MEN: 0.2 } }, out: "Sixty-five dollars. It goes to the children's hospital, with a very long breath." },
    ] },
  { id: 'rm-newphysio', icon: '💆', title: 'The new physio has cold hands', who: 'any',
    text: 'Word has gone round. Men who were limping on Monday are walking beautifully. {mate2} would rather play with a broken toe than get up on that table.',
    options: [
      { t: 'Buy him a pair of mittens', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 } }, out: "He wears them. He's a very good physio. The queue's out of the door again by the weekend." },
        { p: 0.4, fx: { energy: -1 }, out: "He's touched. He gives you an extra twenty minutes, without them." } ] },
      { t: 'Grit your teeth', roll: [
        { p: 0.65, fx: { attr: { FIT: 0.6 } }, out: "It's like being mended by a fish. You've never moved better." },
        { p: 0.35, fx: { energy: -1, form: -1 }, out: "You grit them so hard that you've got to see the dentist." } ] },
    ] },
  { id: 'rm-nicknamevote', icon: '🗳️', title: 'A vote on the team mascot', who: 'any',
    text: "Three candidates: a goat, a man in a goat suit, and {mate2}. The secret ballot's been counted twice, and there's a call for a recount from the goat's people.",
    options: [
      { t: 'The goat', roll: [
        { p: 0.6, fx: { energy: 1, attr: { MEN: 0.4 } }, out: "It eats the drinks trolley. Best decision this team's ever made." },
        { p: 0.4, fx: { bias: -0.3 }, out: "It eats the drinks trolley, and {coach}'s hat, and the plans for Thursday." } ] },
      { t: '{mate2}', fx: { attr: { MEN: 0.4 } }, out: 'He gets nineteen votes. His own was for the goat.' },
    ] },
  { id: 'rm-physiotape', icon: '📐', title: 'A very long meeting about towels', who: 'any',
    text: "Fifteen went missing last month. The manager has a chart. Nobody's accusing anyone, he says, looking for some reason at your bag.",
    options: [
      { t: 'Open the bag', fx: { attr: { MEN: 0.4 }, energy: -1 }, out: 'Nine. You honestly had no idea. You have to stand up and say so.' },
      { t: '"It\'s {mate}"', fx: { bias: -0.1, energy: 1 }, out: 'It is, as it happens. He has a towel for each day, and names for them.' },
    ] },
  { id: 'rm-prank-war', icon: '🎭', title: 'It started with a whoopee cushion', who: 'any',
    text: "Now there's cling film on doors, and somebody's car is on the roof of the pavilion. No one will say how. {coach} would like it down by four o'clock, and he'd rather not be told.",
    options: [
      { t: 'Broker a peace', fx: { attr: { MEN: 0.6 }, bias: 0.2 }, out: 'Signed at the kitchen table, on a napkin, by both sides. Clause three concerns the jelly.' },
      { t: 'One last strike', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.4 }, energy: 1 }, out: "{coach} opens his locker, and four hundred ping-pong balls come out. He's laughing. You think he's laughing." },
        { p: 0.5, fx: { bias: -0.3, attr: { MEN: 0.2 } }, out: '{coach} opens his locker. It was the wrong day for it.' } ] },
    ] },
  { id: 'rm-quietkid', icon: '🎨', title: 'The one who draws', who: 'any',
    text: "{mate} sits in the corner with a sketchbook, and shuts it when anybody comes past. He left it on the bench today, open. It's all of you. It's every one of you, exactly.",
    options: [
      { t: "Tell him they're wonderful", fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "He goes scarlet. By the end of the year they're up along the corridor, and people come in off the street to look." },
      { t: 'Close it, and say nothing', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "He knows. He's drawn you closing it." },
    ] },
  { id: 'rm-lift-stuck', icon: '🛗', title: 'Stuck in the lift with them', who: 'any', lv: ['shield', 'test', 'county'],
    text: "Six of you, six of them, and a sign that says it takes eight. It stopped between floors twenty minutes ago. {rival} has a packet of mints, and he's thinking about whether to say so.",
    options: [
      { t: 'Suggest a song', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 } }, out: "You're on the ninth verse when the doors open. The fire brigade waits for the end." },
        { p: 0.4, fx: { energy: -1 }, out: "You've got two verses. {rival} knows eleven more, and he isn't tired." } ] },
      { t: "Discuss tomorrow's pitch, loudly, and all wrong", fx: { bias: 0.2, energy: 1 }, out: "They pick two spinners. It's as green as a frog." },
    ] },
  { id: 'rm-dietfad', icon: '🥬', title: "The whole team's gone off bread", who: 'any',
    text: "{mate2} read an article. Now it's everybody, and there's a man in the corner of the dining room with a roll under his napkin, breathing through his nose.",
    options: [
      { t: 'Give it a month', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.5 }, energy: -1 }, out: 'You feel wonderful. You dream about toast, and in the dream it loves you.' },
        { p: 0.4, fx: { energy: -2 }, out: 'You last nineteen days. They find you behind the hotel with a baguette.' } ] },
      { t: 'Sit down next to him and ask for half', fx: { attr: { MEN: 0.4 }, energy: 1 }, out: "You're found out by the butter." },
    ] },
  { id: 'rm-dadjoke', icon: '🥁', title: 'The joke-of-the-day board', who: 'any',
    text: "Whoever comes in first writes the joke. {mate} has been first for ninety-one days. They're not getting better. People have begun setting alarms.",
    options: [
      { t: 'Beat him to it', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "You're there at five. So's he. You write it up together, and it's the worst one yet." },
        { p: 0.4, fx: { energy: -2 }, out: "You're there at five. He's been there since four. He's done a drawing as well." } ] },
      { t: 'Laugh, just once, out loud', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'He has to go outside. "Ninety-one days," he keeps saying.' },
    ] },
  { id: 'rm-bus-driver-lost', icon: '🗺️', title: 'The short cut', who: 'any', lv: ['shield', 'seconds', 'county'],
    text: "The driver knew a short cut. That was at two o'clock. Now it's dusk, the road's become a track, and a horse is looking in at the front.",
    options: [
      { t: "Get out and ask the horse's owner", roll: [
        { p: 0.7, fx: { attr: { MEN: 0.5 } }, out: "He draws it on the back of {mate}'s hand. You've to follow the hand. You're there by nine." },
        { p: 0.3, fx: { energy: -1 }, out: "He draws it on the back of {mate}'s hand, and then {mate} goes and washes." } ] },
      { t: "Trust the driver. He's proud", roll: [
        { p: 0.5, fx: { attr: { MEN: 0.4 } }, out: "Over one more hill, and there's the town, all lit up. He's never let you forget it." },
        { p: 0.5, fx: { energy: -2, attr: { MEN: 0.3 } }, out: "Over one more hill, and there's the horse." } ] },
    ] },
  { id: 'rm-whoseshoes', icon: '👟', title: 'Forty-four boots in a heap', who: 'any', lv: ['shield', 'seconds'],
    text: "Someone's idea of tidying up. Play starts in six minutes. {mate}'s already out there in two left ones, going round in a slow circle.",
    options: [
      { t: 'Any two that fit', roll: [
        { p: 0.6, fx: { form: 1 }, out: "One's {mate2}'s, and one's a size up. You've never felt so light." },
        { p: 0.4, fx: { energy: -1, attr: { MEN: 0.3 } }, out: "One of them's got something in it. It was alive." } ] },
      { t: 'Sort them, all of them, and go out late', fx: { attr: { MEN: 0.4 }, bias: 0.1, energy: -1 }, out: '"Where\'ve you been?" says the captain. He looks down, and his boots are right, and he doesn\'t ask again.' },
    ] },
  { id: 'rm-lonely-coach', icon: '🍲', title: '{coach} eats by himself', who: 'any',
    text: "Every night, same table, with a newspaper that you've noticed he doesn't turn over. The rest of you are twelve to a table for eight, making a row.",
    options: [
      { t: 'Take your plate over', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.6 }, bias: 0.2 }, out: "You don't talk shop. He has a boat. He draws you the boat. There are three of you there on the next night." },
        { p: 0.3, fx: { bias: -0.2 }, out: 'He puts his hand on the paper. "It\'s the only hour I get," he says, nicely enough.' } ] },
      { t: 'Send {mate} over with the pepper', roll: [
        { p: 0.6, fx: { energy: 1, attr: { MEN: 0.3 } }, out: "He's there for two hours. He comes back knowing how to tie a bowline." },
        { p: 0.4, fx: { bias: -0.3 }, out: "{mate} sits down, spills it, and tells him what you'd all been saying." } ] },
    ] },
  { id: 'rm-trivia-host', icon: '🧩', title: 'The puzzle on the whiteboard', who: 'any',
    text: "A farmer, a fox, a chicken and a bag of corn. Someone wrote it up on Monday, and since then nobody's spoken about anything else. {coach}'s bowling plans are under there somewhere.",
    options: [
      { t: 'Solve it', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: 'You take the chicken back! You shout it out in the shower. Men run in with nothing on.' },
        { p: 0.4, fx: { energy: -1 }, out: "You've been up all night. The fox has eaten the farmer." } ] },
      { t: "Rub it out. There's a match on", fx: { bias: 0.1, form: 1, energy: -1 }, out: "{mate2} looks at you as though you'd run over the chicken." },
    ] },
  { id: 'rm-hugger', icon: '🤗', title: 'The hugger', who: 'any',
    text: '{mate} hugs. He does it before play, after play, and at breakfast. He hugged a fourth umpire. One or two of the older ones have begun to come in by the back.',
    options: [
      { t: 'Let him', fx: { attr: { MEN: 0.6 } }, out: "It was a rotten week, and nobody else had noticed. He hadn't either. He just hugs people. It helps." },
      { t: 'Teach him the nod', fx: { attr: { MEN: 0.3 } }, out: 'He does the nod. He follows it up with a hug.' },
    ] },
  { id: 'rm-paint-job', icon: '🎨', title: "They've painted the rooms yellow", who: 'any', lv: ['shield', 'seconds'],
    text: "A lady came in with a book about colour. Yellow's meant to be for energy. {mate2} has his sunglasses on, and he's been sick twice.",
    options: [
      { t: 'Bring in your own lamp', fx: { attr: { MEN: 0.4 }, energy: 1, bias: -0.2 }, out: "Your corner's the only one that anybody can sit in. There's a waiting list." },
      { t: 'Try and feel the energy', roll: [
        { p: 0.4, fx: { form: 2 }, out: 'You feel it! You go out there like a wasp.' },
        { p: 0.6, fx: { energy: -1, attr: { MEN: 0.3 } }, out: 'You feel like the inside of a lemon.' } ] },
    ] },
  { id: 'rm-old-kitbag', icon: '🎒', title: "Your bag's as old as {mate}", who: 'any', age: [24, 45],
    text: "It has one wheel. The zip's a bit of string. {mate} was offered it for a photograph, and he handled it with gloves on.",
    options: [
      { t: 'Keep it going', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.5 } }, out: 'You put on a new wheel. It goes round to the left now, like an old dog that knows the way home.' },
        { p: 0.35, fx: { energy: -1 }, out: "The string goes, in the middle of an airport. You're on your knees after your box, and it's rolling." } ] },
      { t: 'Clear it out, right to the bottom', fx: { attr: { MEN: 0.6 } }, out: 'Nine years of sand, a boarding pass, a tooth, and a note from your mum that says "Have a banana."' },
    ] },
  { id: 'rm-language-day', icon: '🧏', title: 'The new man signs', who: 'any', lv: ['shield', 'seconds'],
    text: "A lad's joined the squad who's been deaf since he was born. He bowls a very decent outswinger. {mate} tried shouting at him for most of Monday.",
    options: [
      { t: 'Learn to sign, all of you', fx: { attr: { MEN: 0.8 }, bias: 0.2, energy: -1 }, out: "By spring you're running a whole field setting without a word. The batters have no idea what's going on." },
      { t: 'Learn "well bowled" and "pub" to begin with', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "He teaches you a third one. It's for the umpires." },
    ] },
  { id: 'rm-moustache', icon: '👨', title: 'Moustaches for the month', who: 'any',
    text: "It's for a good cause, and there's no way out of it. {mate}'s came in overnight. You're on day nineteen, and somebody's asked if you've been drinking cocoa.",
    options: [
      { t: 'See it through', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1, energy: -1 }, out: "It joins up on the last day. For about four hours you're a handsome man." },
      { t: 'Pencil', fx: { energy: 1, attr: { MEN: 0.3 } }, out: 'You sweat. It moves.' },
    ] },
  { id: 'rm-newbat-day', icon: '📦', title: 'Kit day', who: 'any', age: [17, 26],
    text: "New gear, all of it, in plastic, in heaps. It's better than Christmas. {mate2} is thirty-six, he's done this for eighteen years, and he's sitting on the floor smelling a pad.",
    options: [
      { t: 'Get down there with him', fx: { attr: { MEN: 0.6 } }, out: '"Never get used to it," he says. You\'ve each got a pad on your head.' },
      { t: 'Get it all on and have a net', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.5 } }, out: "You squeak. You can't bend your knees. You feel like a knight." },
        { p: 0.4, fx: { form: -1 }, out: "It's all lovely, and none of it bends. You're out twice, stiff as a door." } ] },
    ] },
  { id: 'rm-meetingghost', icon: '🕰️', title: 'The man nobody can place', who: 'any', lv: ['shield', 'test'],
    text: "He's been to every team meeting for a fortnight. He takes notes, he has a lanyard, and he nods. It's come up at dinner. Not one of you knows who he is.",
    options: [
      { t: 'Ask him', fx: { attr: { MEN: 0.5 } }, out: "He'd come to mend the projector. He has some very good ideas about the middle overs." },
      { t: 'Keep on not asking', fx: { bias: 0.2, energy: 1, attr: { MAIN: -0.2 } }, out: "You win four in a row. He's in the team photo." },
    ] },
  { id: 'rm-fieldingmusic', icon: '🧤', title: 'The drop', who: 'any', lv: ['shield', 'seconds', 'county'],
    text: "Straight in, chest height, no spin on it. It went through your hands like soap. The bowler's {mate}, and it was his first over back after eleven months.",
    options: [
      { t: 'Go to him, now, in front of everyone', fx: { attr: { MEN: 0.6 } }, out: '"Mate," he says, "I\'m just so happy to be out here." Now you feel twice as bad, and a good bit better.' },
      { t: 'Two hundred of them after stumps', roll: [
        { p: 0.7, fx: { attr: { FLD: 0.7 }, energy: -1 }, out: "He's the one who's hitting them to you. He'd stayed behind without being asked." },
        { p: 0.3, fx: { inj: 1 }, out: "It's the hundred and sixtieth, and the light's gone, and it's the end of your finger." } ] },
    ] },
  { id: 'rm-thumbs', icon: '👍', title: 'The dangerous thumbs-up', who: 'any', lv: ['shield', 'seconds', 'test'],
    text: "You gave a thumbs-up to a mate in the crowd. The captain's taken it as a yes. You're not sure what the question was, but there's a helmet coming on, and it's coming to you.",
    options: [
      { t: 'Silly mid-on it is', roll: [
        { p: 0.5, fx: { attr: { FLD: 0.5 }, fame: 1 }, out: "It hits you, and it stays there. You've got a catch in your armpit." },
        { p: 0.5, fx: { attr: { FLD: 0.4 }, energy: -1 }, out: "You're hit on every part of you that they make a pad for, and on two that they don't." } ] },
      { t: 'Explain', fx: { attr: { MEN: 0.3 }, energy: 1 }, out: "He gives the helmet to {mate}, who'd only been scratching his ear." },
    ] },
  { id: 'rm-apprentice-chef', icon: '🍳', title: 'Cook for the squad', who: 'any',
    text: "They're doing a rota. Twenty-four men, one oven, one of you. Last week {mate} made something that's still being talked about by the plumber.",
    options: [
      { t: "Your mum's recipe, times six", roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.2 }, bias: 0.1 }, out: 'Silence. Forks. {mate2} is running his finger round the dish. You ring your mum so that she can hear it.' },
        { p: 0.4, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'The salt was times six as well.' } ] },
      { t: 'Order in, and hide the boxes', roll: [
        { p: 0.6, fx: { energy: 1 }, out: '"What did you put in this?" they\'re asking. You have no idea at all.' },
        { p: 0.4, fx: { bias: -0.2 }, out: 'The delivery man comes back with the change. He asks for you by name.' } ] },
    ] },
  { id: 'rm-bald', icon: '🪒', title: "They're all shaving their heads", who: 'any',
    text: "{mate2}'s little girl's lost her hair, in hospital. He went and shaved his off this morning so she'd have company. There's a chair in the middle of the room, and a pair of clippers.",
    options: [
      { t: 'Sit down in the chair', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: 'Nineteen of you go to see her. She laughs till a nurse comes. You have a very odd-shaped head, she says.' },
      { t: 'Do the shaving', fx: { attr: { MEN: 0.7 } }, out: "Your hands aren't very steady. You don't think it's the clippers." },
    ] },
  { id: 'rm-chess', icon: '🚨', title: 'False alarm', who: 'any', lv: ['shield', 'test', 'county'],
    text: 'Three in the morning. Both teams are out in the hotel car park in whatever they sleep in. {rival} has a nightshirt on, with a cap, like somebody out of a story.',
    options: [
      { t: 'Compliment the cap', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: '"It was my grandfather\'s," he says, with a lot of dignity. Nobody can sledge him ever again.' },
      { t: 'Remember it, for the morning', fx: { form: 1, bias: 0.1, energy: -1 }, out: '"Where\'s your candle?" says gully, as he takes guard. He\'s out, for four.' },
    ] },
  { id: 'rm-spelling', icon: '🧷', title: 'Your name on the back is wrong', who: 'any', lv: ['shield', 'seconds'],
    text: 'One letter too many. It\'s on the shirt, the bag, the locker and the honours cake. The kit man says it\'s in the system now. "You could always change it," he says. He means your name.',
    options: [
      { t: 'Answer to it for a season', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, energy: 1 }, out: "You go rather well, as him. You're sorry to see him go." },
        { p: 0.4, fx: { energy: -1 }, out: "He's got two parking fines and a dentist's appointment. They're yours now." } ] },
      { t: 'Unpick it, with a pin, on the bus', fx: { attr: { MEN: 0.4 } }, out: 'You take one off too many. {mate} still calls you that.' },
    ] },
  { id: 'rm-bigbreakfast', icon: '🥞', title: 'The pancake record', who: 'any', lv: ['shield', 'seconds', 'county'],
    text: "The hotel has a board: most pancakes at a sitting, 31. {mate} has eaten 24 and stopped talking. He's looking across the table at you, and it isn't hunger. It's a plea.",
    options: [
      { t: 'Finish the job for him', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "The chef rules that it's a team record. Both names go up. Neither of you can bend down for the toss." },
        { p: 0.4, fx: { energy: -2 }, out: "You get to 29. There's a rule about the bucket." } ] },
      { t: 'Cut him off, for his own good', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: 0.1 }, out: "He thanks you at about four o'clock, from slip, very quietly." },
    ] },
  { id: 'rm-letterhome', icon: '✍️', title: "{mate2} can't read it", who: 'any',
    text: 'He\'s handed you the contract and said, "What do you reckon?" He handed you the menu last night as well. It\'s taken you two years to notice that he always does.',
    options: [
      { t: 'Read it out, and say nothing else', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: 'He asks you, a month on, if you know anybody who teaches it. You do. He sends you a postcard, and it has ten words on it.' },
      { t: "Tell him you've noticed", fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'He\'s quiet all the way to the ground. "Tuesdays," he says, getting out. "If you\'ve time."' },
    ] }
]);
