/* Cricboy storylines, part 5 (see CB.addStories in life.js) */
CB.addStories([
  { id: 'st-flying', age: [18, 30], cast: { pilot: { from: 'new' } }, parts: {
    '1': { icon: '✈️', title: 'Seat 14A',
      text: "Two metres of fast bowler you can manage. Planes, no. You've driven to three away games and blamed your back, but this time there's a sea in the way. {pilot}, in the next seat, says he flies them.",
      options: [
        { t: 'Tell him', fx: { attr: { MEN: 0.6 } }, out: 'He explains every noise before it happens, for two hours, in a voice like a warm bath.', next: '2', wait: 10 },
        { t: 'Grip the armrest and pretend to sleep', roll: [
          { p: 0.6, fx: { energy: -1 }, out: "It's his arm. He lets you have it as far as the coast.", next: '2', wait: 10 },
          { p: 0.4, fx: { energy: -1 }, out: "It's his arm. He needs it, he says, at some point, to land.", next: '2', wait: 10 } ] },
      ] },
    '2': { icon: '🛫', title: 'The simulator',
      text: "{pilot} teaches at a place with a big white box on legs. He says you can come and crash as often as you'd like. People feel better, he says, when they've seen how hard it is to do.",
      options: [
        { t: 'Go and have a crash', fx: { attr: { MEN: 0.8 } }, out: "You can't. You try for an hour, and it keeps on flying. You go home nearly angry.", next: '3', wait: 12 },
        { t: "Say you're busy", roll: [
          { p: 0.6, fx: { energy: 1 }, out: 'Eleven hours in the car, with a flask. You see a very nice sunset, and miss training.', next: '3b', wait: 12 },
          { p: 0.4, fx: { energy: -2 }, out: "Fourteen hours in the car. There was a sign that you'd not wanted to believe.", next: '3b', wait: 12 } ] },
      ] },
    '3': { icon: '🌤️', title: 'Window or aisle?',
      text: "You're at the desk with the whole team behind you and she's asked you the question. You've always had the aisle, and shut your eyes. There's a window left. It's 14A.",
      options: [
        { t: 'Window', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: "Somewhere over the desert a voice comes on to say that there's a cricketer on board he once lost an arm to." },
        { t: 'Aisle. Eyes open, though', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: 1, bias: -0.2 }, out: "It's mostly heads. You count them. You're over the city before you've finished." },
      ] },
    '3b': { icon: '🚗', title: 'The long way round',
      text: 'You\'ve now driven round the country the equivalent of twice. The team have given you a road atlas with your name on it. {pilot} has sent you a card. "The box is still here," it says.',
      options: [
        { t: 'Fine. The box', fx: { attr: { MEN: 0.9 }, energy: -1 }, out: "You go straight from the box to the airport before you can think. The car's still in the short-term. It's cost you a fortune." },
        { t: 'Make your peace with driving', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "You know every bakery on the Hay Plain. Somebody's asked you to write the guide." },
      ] }
  } },
  { id: 'st-selector', lv: ['seconds', 'shield'], age: [20, 33], cast: { sel: { from: 'new' } }, parts: {
    '1': { icon: '📓', title: 'The man who dropped you', lv: ['seconds', 'shield'],
      text: 'It was {sel} who rang. He was the only selector who\'d do it himself. He said, "It was four to one, and I was the one, but I\'m not supposed to tell you that. Goodnight." He\'s hung up.',
      options: [
        { t: 'Ring back to thank him', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: '"Thank me with runs," he says, "or wickets, or whatever it is that you do." He can be a bit vague.', next: '2', wait: 8 },
        { t: 'Ask around about who the four were', fx: { form: 1, attr: { MEN: -0.3 } }, out: "You find out. It's no use at all to know it, and you've got to have breakfast with one of them.", next: '2', wait: 8 },
      ] },
    '2': { icon: '🅿️', title: 'Behind the sightscreen',
      text: "A freezing afternoon, three men and a dog. One of the men is {sel}, in his car, with the heater going and field glasses on the wheel. He has driven two hundred kilometres. He's asleep.",
      options: [
        { t: 'Knock and give him a coffee', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: 0.2 }, out: '"I saw the good bits," he says. You don\'t ask him which.', next: '3', wait: 12 },
        { t: "Play as if he's awake", fx: { attr: { MAIN: 0.7 }, energy: -1 }, out: 'You go past at the end, and he\'s writing. He puts down the window an inch. "Better," he says, and winds it up.', next: '3', wait: 12 },
      ] },
    '3': { icon: '⚖️', title: 'Four to one, again',
      text: "{sel} is outside your door. This time it was four to one the other way, he tells you, and he was the one again. He thinks that they've picked you too soon. He wanted to say it to your face.",
      options: [
        { t: "Ask him what he'd want to see", fx: { attr: { MAIN: 0.7, MEN: 0.3 } }, out: "He tells you. It takes three minutes and he's right about every bit of it.", next: '4', wait: 14 },
        { t: '"I\'ll prove you wrong"', fx: { form: 1, bias: 0.2 }, out: '"I do hope so," he says, and he means it more than anyone in the building.', next: '4', wait: 14 },
      ] },
    '4': { icon: '🕰️', title: 'Five to nil',
      text: '{sel} has given it up for his roses, and somebody has sent you his notebook by mistake. You find the freezing afternoon. "Asleep," he has put. "Missed the lot. Voted for him anyway."',
      options: [
        { t: 'Take it round to him', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: '"I dreamt it," he says, clipping something. "You were very good."' },
        { t: 'Keep the page and return the rest', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'You\'d sort of like him to know. You send him a rose bush and sign it "The one".' },
      ] }
  } },
  { id: 'st-band', age: [18, 28], cast: { drum: { from: 'mates', peer: true }, bass: { from: 'mates', peer: true } }, parts: {
    '1': { icon: '🎸', title: 'Three chords and a rain delay',
      text: "It's been raining for two days. {drum} has found a guitar in a cupboard with four strings on it, {bass} is hitting an esky with a pair of stumps, and you, it seems, are the singer.",
      options: [
        { t: 'Sing', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: 1, bias: -0.2 }, out: "It isn't good. There's a definite silence after it, though, as if the room had been surprised.", next: '2', wait: 10 },
        { t: 'Manage them instead', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'You give them a name. They\'re "Bad Light". You take ten per cent of nothing.', next: '2', wait: 10 },
      ] },
    '2': { icon: '🎤', title: 'Bad Light play the bowls club',
      text: "You've got a booking. It's a seventieth birthday, there are four songs in the set, and one of them's a hymn. {drum} has bought a waistcoat. The coach has heard there's a gig the night before training.",
      options: [
        { t: 'Play. Home by ten', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: "You're home at ten, just not the ten that you'd meant. You did the hymn three times. They wept.", next: '3', wait: 12 },
        { t: 'Send a tape and rest up', fx: { attr: { FIT: 0.3 }, energy: 1, bias: -0.2 }, out: "They mime to it. The birthday girl's furious.", next: '3', wait: 12 },
      ] },
    '3': { icon: '📻', title: "Someone's played it on the radio",
      text: 'It was only once, at 4 a.m., by a man who thought that it was a different band. But it was on the radio. {bass} heard it in a taxi and got out without paying.',
      options: [
        { t: 'Make a proper record of it', fx: { fame: 1, energy: -1, attr: { MEN: 0.2, MAIN: 0.2 } }, out: "It sells nine hundred copies, six hundred of them to {drumFirst}'s mum. It's all for the children's ward.", next: '4', wait: 16 },
        { t: "Quit while you're ahead", fx: { attr: { MEN: 0.5 }, energy: -1 }, out: 'You retire, at the very top, at breakfast. Nobody can hurt you now.', next: '4', wait: 16 },
      ] },
    '4': { icon: '🌧️', title: 'One night only',
      text: "Rain. Proper rain, day three, forty years of records gone, the crowd still in. Somebody's plugged something in, on the balcony. {drum} is pointing at you with a stump. It has been years.",
      options: [
        { t: 'Three chords and the hymn', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, fame: 1, energy: -1 }, out: 'Six thousand people in wet coats. They know the words. How do they all know the words?' },
        { t: 'Hand the microphone to the youngest in the side', fx: { attr: { MEN: 0.8 } }, out: "He's awful. There's a definite silence after it. You start clapping." },
      ] }
  } },
  { id: 'st-chess', age: [20, 34], lv: ['shield', 'test'], cast: { foe: { from: 'new', nat: 'PAK' } }, parts: {
    '1': { icon: '♞', title: 'Pawn to king four',
      text: "The hotel lift broke down with you and a Pakistani off-spinner in it. {foe} had a travelling chess set. By the time they got you out he'd beaten you twice. He has asked for your address.",
      options: [
        { t: 'Play on by post', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'A card comes, with one move and a drawing of a lift.', next: '2', wait: 12 },
        { t: 'Say goodbye, but look up a few openings', fx: { attr: { MAIN: 0.3 } }, out: "A card comes anyway. He'd asked at the desk.", next: '2', wait: 12 },
      ] },
    '2': { icon: '📬', title: 'Move eleven',
      text: "It takes about three weeks for a move to go there and back. You've had his latest on the fridge since Tuesday. You think that he's left his bishop hanging. You also think he'd want you to think that.",
      options: [
        { t: 'Take the bishop', roll: [
          { p: 0.4, fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: 'He had left it hanging. "I was thinking about my daughter\'s wedding," he writes.', next: '3', wait: 14 },
          { p: 0.6, fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'You see it at the exact moment that the card drops into the box.', next: '3', wait: 14 } ] },
        { t: 'Leave it, and ask him how he is', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "Four pages, and somewhere at the bottom, a move. It's his knee. He's done as well.", next: '3', wait: 14 },
      ] },
    '3': { icon: '🌊', title: 'No card',
      text: "There have been floods over there. You've seen the pictures. It was his move, five weeks ago. The card with the lift on it is still on your fridge, and you keep looking at the bishop.",
      options: [
        { t: "Ring everybody you've ever toured with", fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "It goes round eleven countries in a day. Someone's cousin's driver has seen {foeFirst}. He's on a roof. He's fine.", next: '4', wait: 12 },
        { t: 'Get up a match to raise some money', fx: { fame: 1, attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: "It buys two trucks. He's in the first one. He's driving it.", next: '4', wait: 12 },
      ] },
    '4': { icon: '♚', title: 'Mate in three',
      text: 'A knock at your front door. {foe} has a grey beard now and a folding chessboard under his arm. "It was quicker to come," he says. It\'s his move. It has been for a very long time.',
      options: [
        { t: 'Put the kettle on and get the board out', fx: { attr: { MEN: 1.1 } }, out: "He's got you in three. He'd had it the whole time. He'd only been waiting to see your face." },
        { t: 'Take him out for a drive, and get lost', fx: { attr: { MEN: 0.9 }, energy: 1, bias: -0.2 }, out: 'You play it in your heads, out loud, in a lay-by. You resign at about the forty-kilometre post.' },
      ] }
  } },
  { id: 'st-degree', age: [18, 27], cast: { prof: { from: 'new' } }, parts: {
    '1': { icon: '📚', title: 'Unit 101',
      text: 'You\'ve signed up for a degree, one subject at a time. You ticked the wrong box and it\'s soil science. {prof}, who runs it, writes that he\'s "thrilled to have a cricketer", with two exclamation marks.',
      options: [
        { t: 'Stay in it. How hard can soil be?', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "It's very hard. It says so in week two. It's also rather soft. There's a triangle.", next: '2', wait: 12 },
        { t: 'Ask to swap to business', fx: { attr: { MEN: 0.2 } }, out: "He signs the form. He's put a small jar of loam in with it, to say no hard feelings. You swap back.", next: '2', wait: 12 },
      ] },
    '2': { icon: '🧪', title: 'Due on Friday, midnight',
      text: "Two thousand words on clay. It's nine at night, you've been in the field for a day and a half, and there's a function you have to be at. {prof} doesn't give extensions. He grew up on a wheat farm.",
      options: [
        { t: 'Write it in the toilets at the function', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: 'It comes back marked in green. "Smells of canapés," {profFirst} has written, "but a very sound paragraph on drainage."', next: '3', wait: 14 },
        { t: 'Fail this one and do it again next year', fx: { energy: 1, bias: -0.2 }, out: '"The clay will wait," he writes. He\'d know.', next: '3', wait: 14 },
      ] },
    '3': { icon: '🏜️', title: 'The field trip',
      text: "{prof} would like you to come and look at a hole for a week. It's a very big hole. There are eleven other students, who all know who you are, and none of them cares. It's wonderful.",
      options: [
        { t: 'Go down the hole', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: 1, bias: -0.2 }, out: "There are two million years of it, in stripes. You think about your last nought, and you can't quite find it in there.", next: '4', wait: 16 },
        { t: 'Take them all for a game after tea', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1 }, out: "You bat on the clay. It holds together, just as you'd said it would, on page four.", next: '4', wait: 16 },
      ] },
    '4': { icon: '🎓', title: 'Bachelor of Dirt',
      text: 'It took you nine years. {prof} is on the stage in a silly hat. He has a scroll in one hand and a jar in the other. Your coach is in the crowd, and your mum, and both the groundsmen.',
      options: [
        { t: 'Take the jar first', fx: { attr: { MEN: 0.6, MAIN: 0.4 } }, out: "It's loam. It's from the hole. It gets to every dressing room you'll ever sit in." },
        { t: "Throw the hat, as you're supposed to", fx: { attr: { MEN: 0.8 }, fame: 1, energy: -1 }, out: "A groundsman catches it, one-handed. There's applause. Then there's a short discussion about the lawn." },
      ] }
  } },
  { id: 'st-van', age: [22, 32], cast: { pard: { from: 'mates', peer: true } }, parts: {
    '1': { icon: '🚐', title: 'A business opportunity',
      text: "{pard} has seen a coffee van for sale, and he's worked it out on a beer mat. If you each put in what you've got, and sell four hundred cups a day, you'll be retired by thirty-one. It's a small van.",
      options: [
        { t: 'Halves', fx: { energy: -1, attr: { MEN: 0.3 } }, out: 'It\'s called "Full Toss". It smells a bit of fish, and always will.', next: '2', wait: 8 },
        { t: "A quarter, and you'll help on Sundays", fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "You're the worst barista in the city. People ask for you by name.", next: '2', wait: 8 },
      ] },
    '2': { icon: '☕', title: 'Four hundred cups',
      text: "You've sold thirty-one. It's raining, the council has moved you next to another coffee van, and {pard} hasn't told his wife. A man here would take it off your hands tonight, for half.",
      options: [
        { t: 'Sell. Take the loss', fx: { energy: 1 }, out: "You drive home on the bus. It's restful, being broke.", next: '3b', wait: 10 },
        { t: 'Move it to the ground on match days', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: 'Four hundred and six cups. {pardFirst} runs out of milk, lids and words.', next: '3a', wait: 10 },
          { p: 0.4, fx: { attr: { MEN: 0.4 }, energy: -1 }, out: "The van won't start, so you sell it from the car park where it stopped. Sixty-two cups. It's a record.", next: '3a', wait: 10 } ] },
      ] },
    '4': { icon: '☕', title: 'On the house',
      text: 'It\'s six in the morning and you\'re outside a hospital, for reasons of your own, and all of them good. Three and a half kilos. There\'s a van. The cup has "Full Toss" on it still. You ring {pard}.',
      options: [
        { t: '"It\'s a girl"', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: "He's there inside twenty minutes. He hasn't worked any of it out on anything." },
        { t: '"It\'s a boy, and he can\'t bat"', fx: { attr: { MEN: 1 }, energy: -1 }, out: '"What\'s he like in the field?" says {pardFirst}, and then he can\'t speak.' },
      ] },
    '3a': { icon: '👩‍🍳', title: 'Somebody who can actually do it',
      text: "There's an old teammate who's done it hard since he finished. He's a much better cook than either of you ever was a cricketer. {pard} says, what if we just gave him the keys?",
      options: [
        { t: 'Give him the keys', fx: { attr: { MEN: 0.9 }, energy: -1 }, out: "He throws out the fish smell in a morning. It'd been a fish.", next: '4', wait: 14 },
        { t: 'Take him on, on wages', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "He's worth twice that by the winter, and he's too polite to say it. {pardFirst} does.", next: '4', wait: 14 },
      ] },
    '3b': { icon: '🅿️', title: 'You see it about',
      text: "You see the van sometimes. It's outside the hospital and there's always a queue. The man who bought it waves to you. {pard} can't look. He's worked out what half of that would be, on another beer mat.",
      options: [
        { t: 'Buy a coffee off him and shut up', fx: { attr: { MEN: 0.7 } }, out: "It's excellent. That's the worst of it. You leave a very big tip.", next: '4', wait: 14 },
        { t: 'Ask him how he did it', fx: { attr: { MEN: 0.5, MAIN: 0.2 }, energy: -1 }, out: '"I turned it round," he says, "so that the hatch faces the people."', next: '4', wait: 14 },
      ] }
  } },
  { id: 'st-record', who: 'bat', age: [26, 34], lv: ['shield', 'test'], cast: { holder: { from: 'new' } }, parts: {
    '1': { icon: '🏛️', title: "The man you're chasing", lv: ['shield', 'test'],
      text: "There's a photo in the members' bar of {holder}, who made more runs for this state than anyone. You'll pass him, if you keep going. He comes in on Thursdays. He's got a stool. It's under the photo.",
      options: [
        { t: 'Buy him a drink', fx: { attr: { MEN: 0.3, BAT: 0.2 } }, out: '"You\'ll be the one, then," he says. He looks you up and down as if you\'d come about the piano.', next: '2', wait: 12 },
        { t: 'Leave him in peace on a Thursday', fx: { form: 1, energy: -1 }, out: "The barman tells you later that he'd asked after you.", next: '2', wait: 12 },
      ] },
    '2': { icon: '📻', title: 'What {holderLast} thinks',
      text: 'They\'ve asked {holder} on the radio, and he\'s said it. You wouldn\'t have made half of them on uncovered pitches. There\'s a pause. "Nor did I," he says. "I made most of mine at home, in the sun."',
      options: [
        { t: 'Ring in', fx: { attr: { MEN: 0.3, BAT: 0.3 }, fame: 1, energy: -1 }, out: "You're on for an hour. The two of you use up all of the traffic report.", next: '3', wait: 14 },
        { t: 'Ask to see his bat', fx: { attr: { BAT: 0.5, MEN: 0.4 } }, out: "It weighs about as much as a chair leg. You can't believe what he did with it.", next: '3', wait: 14 },
      ] },
    '3': { icon: '🎯', title: 'One to get',
      text: "You've drawn level. The whole ground is up. {holder} isn't on his stool. He is standing at the sightscreen, where he's not supposed to be, right behind the bowler's arm, with his hat off.",
      options: [
        { t: 'Stop the game and get him moved, gently', fx: { attr: { MEN: 0.6 }, fame: 1 }, out: 'You walk him to the rope yourself. "Get on with it," he says. You do.', next: '4', wait: 12 },
        { t: 'Look straight at him, and play it past him', fx: { form: { bat: -0.05, n: 1 }, attr: { MEN: 0.3, BAT: 0.3 }, energy: -1 }, out: 'It goes by him about a yard to the left. He watches it all the way to the fence.', next: '4', wait: 12 },
      ] },
    '4': { icon: '🍺', title: 'Thursday',
      text: "There's a photo of you in the members' bar now, and a second stool. They say a boy at one of the clubs, seventeen, has never been out hooking. {holder} raises his glass towards the door.",
      options: [
        { t: 'Sit', fx: { attr: { MEN: 1.1 } }, out: '"He\'ll be the one, then," says {holderFirst}. You both look at the door for a long time.' },
        { t: 'Swap the photos round for a joke', fx: { attr: { MEN: 0.8 }, energy: 1, bias: -0.2 }, out: "It's three weeks until anybody notices. He says that you've got better looking." },
      ] }
  } },
  { id: 'st-capback', need: 'capped', age: [22, 34], lv: ['shield', 'test', 'seconds'], cast: { finder: { from: 'new' } }, parts: {
    '1': { icon: '🧳', title: "The bag didn't come", need: 'capped',
      text: "It's gone round and round, that belt, and it's empty. Your bag's in Darwin, or it's in Dublin. The bats don't matter. The cap was in it, though. You only get given the one.",
      options: [
        { t: 'Tell everybody, straight away', fx: { fame: 1, attr: { MEN: 0.3 }, energy: -1 }, out: "It's on the news by six. Forty people ring to say they've seen it. One of them's in Peru.", next: '2', wait: 8 },
        { t: 'Keep it quiet and go looking', fx: { energy: -1, attr: { MEN: 0.4 } }, out: 'You get to know a man in lost luggage called Clive. He keeps an umbrella for you.', next: '2', wait: 8 },
      ] },
    '2': { icon: '📦', title: '{finderFirst} has something',
      text: "{finder} has rung. He cleans planes at night. He's got the cap, he found it down behind a seat, and he's sorry he took so long. He hadn't known who to give it to. He says he's been keeping it warm.",
      options: [
        { t: 'Go and get it, now', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "He's wearing gloves to hold it. He'd ironed a tea towel and wrapped it up in that.", next: '3a', wait: 14 },
        { t: 'Ask him to bring it to the ground, as your guest', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: "He's got his good shirt on. He puts it on your head himself, in front of everybody, and gets it the right way round.", next: '3a', wait: 14 },
      ] },
    '4': { icon: '🧢', title: 'The other cap',
      text: "{finder} has a cap of his own now. Club number 611, in a fairly revolting maroon. He's left it on a plane. He is calling from lost luggage and laughing so much that you can hardly make him out.",
      options: [
        { t: 'Ring Clive', fx: { attr: { MEN: 0.9 }, energy: 1, bias: -0.2 }, out: "Clive's got it. It's been to Dublin. He'd been keeping it warm." },
        { t: 'Drive round with an ironed tea towel', fx: { attr: { MEN: 1 } }, out: 'You find it under seat 22C. You put it on his head yourself, and get it the right way round.' },
      ] },
    '3a': { icon: '🌙', title: 'The night shift',
      text: "There's a gap in {finder}'s teeth and a hole in his Saturdays. He used to bowl a bit, he says, back home, before he came out here. He looks at the nets as people look at a cake shop.",
      options: [
        { t: 'Get him a game with your old club', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'Forty-six years of age, off nine paces, and nobody can lay a bat on him.', next: '4', wait: 16 },
        { t: 'Bowl a few together, just you two', fx: { attr: { MAIN: 0.5, MEN: 0.4 }, energy: -1 }, out: "You're there until the lights go. He's got an outswinger he won't discuss.", next: '4', wait: 16 },
      ] }
  } },
  { id: 'st-lastlegs', age: [33, 37], cast: { kid: { from: 'mates', young: true } }, parts: {
    '1': { icon: '📆', title: "They'd like you to think about it",
      text: 'It\'s a one-year deal. It\'s always a one-year deal now. There\'s a sentence in there about "supporting the transition". {kid} is the transition. He\'s just come in to ask if you\'ve got any tape.',
      options: [
        { t: 'Sign, and go and find him some tape', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "You do his ankles as well, while you're down there. You're a long time getting up.", next: '2', wait: 8 },
        { t: 'Sign, and make them all earn it', fx: { form: 1, attr: { FIT: 0.5 }, energy: -1 }, out: 'You win the beep test. You then lie down in the car park where nobody can see.', next: '2', wait: 8 },
      ] },
    '2': { icon: '🐢', title: 'The stairs at the ground',
      text: "You go down them sideways in the mornings, and you thought you'd hidden it. Today {kid} and three of the others are going down them sideways too, one after another, with straight faces.",
      options: [
        { t: 'Conduct them', fx: { attr: { MEN: 0.8 }, energy: 1, bias: -0.2 }, out: "It's a tradition now. The visiting team are told that it's good for the hips.", next: '3', wait: 10 },
        { t: 'Do a week with the physio, on the quiet', fx: { attr: { FIT: 0.8 } }, out: "You come down forwards on the Monday. There's a round of applause.", next: '3', wait: 10 },
      ] },
    '3': { icon: '🌅', title: 'One more?',
      text: "Last day of the season, and the light is going gold on the seats. {kid} asks, hands in his pockets, if you'll be here in October. You've been asking the same thing in the mirror.",
      options: [
        { t: '"Try and stop me"', fx: { form: 1, attr: { MEN: 0.3, MAIN: 0.2 } }, out: '"Good," he says, very quickly. "Good. I\'ve no idea where anything is."', next: '4', wait: 10 },
        { t: '"I don\'t know, mate. Ask me tomorrow"', fx: { attr: { MEN: 0.9 } }, out: "He asks you tomorrow. He asks you every day until you've got an answer.", next: '4', wait: 10 },
      ] },
    '4': { icon: '🧦', title: 'Tape',
      text: "Someone's come to the door for some tape. He's eighteen and he can't look at you. Your hand is in the bag before you see that {kidFirst} already has his out. It's the good stuff. It's yours.",
      options: [
        { t: 'Let him do it', fx: { attr: { MEN: 1.1 }, energy: -1 }, out: "He does the boy's ankles too, while he's down there. He gets up a good deal faster than you did." },
        { t: "Show them both how it's supposed to go", fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: "They let you. They're very kind about it. You realise that this is what it was, the transition." },
      ] }
  } },
  { id: 'st-secondwind', lv: ['seconds'], need: 'dropped', age: [22, 33], cast: { lad: { from: 'mates', young: true } }, parts: {
    '1': { icon: '🚌', title: 'Back on the little bus',
      text: 'You\'re back in the Second XI. It\'s the little bus, the one with the heater that\'s either on or on. {lad} has moved his bag for you, and said "sir". You think that he meant it nicely.',
      options: [
        { t: '"It\'s not sir. Have you got any chips?"', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "He has. By the first toll, they've all told you what's wrong with the first team.", next: '2', wait: 5 },
        { t: 'Sit up front and look out of the window', fx: { form: 1, energy: -1 }, out: "You do some arithmetic. It's nine games since you were last sure of anything.", next: '2', wait: 5 },
      ] },
    '2': { icon: '🏚️', title: 'The changing shed',
      text: 'One hook between two, and a tap that shouts. You\'d forgotten how much you laughed in here. {lad} has a plan to get you back up. It\'s on the wall, in crayon. Step one is "runs or wickets".',
      options: [
        { t: 'Follow the plan', fx: { attr: { MAIN: 0.7, MEN: 0.3 }, energy: -1 }, out: 'Step two\'s "more of them". Step three\'s a drawing of a bus, with a cross through it.', next: ['3up', '3'], wait: 8 },
        { t: 'Help them with theirs', fx: { attr: { MEN: 0.7 } }, out: "You're up till eleven at night in a motel doorway, holding court about late swing. You've not thought about yourself for a week.", next: ['3up', '3'], wait: 8 },
      ] },
    '3': { icon: '🌧️', title: 'Step one, again',
      text: "The third washout in a row, and the crayon has started to run. {lad} got a letter from the office this morning. He went outside to open it, and he's come back in and hasn't said anything.",
      options: [
        { t: 'Go and sit with him', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: '"It\'s good," he says. "It\'s good news. I didn\'t know how to tell you." You could hug him. You do.', next: '4', wait: 14 },
        { t: 'Tell the coach to look at him, not you', fx: { attr: { MEN: 0.7 }, bias: 0.3, energy: -1 }, out: '"We are," he says. "He asked us to look at you."', next: '4', wait: 14 },
      ] },
    '4': { icon: '🖍️', title: 'In crayon',
      text: "There's a man on the little bus, sent down last week, looking out of the window as if it owed him money. You're only here for the day, to give a talk. You have crayons in your bag.",
      options: [
        { t: 'Move your bag for him', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: '"Have you got any chips?" he says, in the end. You\'ve come prepared.' },
        { t: 'Put the plan up and say nothing', fx: { attr: { MEN: 0.8, MAIN: 0.2 }, energy: -1 }, out: "By the second day someone's coloured in the bus." },
      ] },
    '3up': { icon: '☎️', title: 'Step three', lv: ['shield', 'test'],
      text: "You're up again. It's the big bus, with the reading lights. There's something in the side pocket of your bag. It's the plan, crayon and all, and on the back everybody's signed it.",
      options: [
        { t: 'Put it up on the wall of the big room', fx: { attr: { MEN: 0.8 }, fame: 1, energy: -1 }, out: "The captain asks who drew the bus. He says that it's the soundest thing that he's read all year.", next: '4', wait: 14 },
        { t: 'Ring {ladFirst} from the back seat', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: "They've got you on speaker. The tap's shouting. You wish, for about a minute, that you were there.", next: '4', wait: 14 },
      ] }
  } },
  { id: 'st-quit', age: [20, 28], cast: { old2: { from: 'new' } }, parts: {
    '1': { icon: '🚪', title: 'You wrote the letter',
      text: 'It\'s two lines long. You\'ve had enough. You got as far as the front desk, where {old2} has been since before the lifts. "He\'s at lunch," he says. "You could give me a hand with these."',
      options: [
        { t: 'Give him a hand', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "It's four hundred envelopes. You lick, he stamps. He tells you about each of the names.", next: '2', wait: 6 },
        { t: 'Give him the letter', fx: { form: 1, attr: { MEN: 0.3 }, energy: -1 }, out: '"I\'ll see he gets it," says {old2First}. He puts it in a drawer. There are others in there.', next: '2', wait: 6 },
      ] },
    '2': { icon: '🗄️', title: 'The drawer',
      text: '{old2} has shown you a drawer. It holds every letter like yours that he was given and never passed on. There must be thirty. You know some of the names from the honour boards.',
      options: [
        { t: 'Read none of them. Shut the drawer', fx: { attr: { MEN: 1 }, energy: -1 }, out: '"That\'s the right answer," he says. "Tea?"', next: '3', wait: 16 },
        { t: 'Ask how many came back for theirs', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: '"Two," he says. "One of them was right, too. He\'s got a lovely nursery."', next: '3', wait: 16 },
      ] },
    '3': { icon: '✉️', title: 'Two lines',
      text: "{old2} is finishing up, and everybody can have their letter back. There's a queue, with some very famous men in it, not looking at each other. Yours is thin. He never opened it, he says.",
      options: [
        { t: 'Burn it with the rest, in a bin, on the outfield', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: "The groundsman watches with a hose. No one says a word. It's one of the best nights you've ever had at a cricket ground." },
        { t: 'Keep it', fx: { attr: { MEN: 0.8 } }, out: "You put it in a drawer that doesn't lock." },
        { t: 'Take over the drawer', fx: { attr: { MEN: 0.6 }, bias: 0.3, energy: -1 }, out: 'He gives you a stamp, and shows you how you\'re supposed to say "He\'s at lunch".' },
      ] }
  } },
  { id: 'st-twelfth', lv: ['shield', 'seconds'], age: [18, 28], cast: { tour: { from: 'new', nat: 'NZ' } }, parts: {
    '1': { icon: '🧃', title: 'Drinks, and a long talk', lv: ['shield', 'seconds'],
      text: "You're twelfth man, and so is {tour}, on the other side, a Kiwi here on a swap. You've been on the same bench for four days. You've done sport, films, women, God and the best way to peel an orange.",
      options: [
        { t: "Promise you'll both be playing next time", fx: { attr: { MEN: 0.3, MAIN: 0.2 }, form: 1, energy: -1 }, out: 'You shake on it, with sticky hands.', next: '2', wait: 14 },
        { t: 'Teach each other your jobs', fx: { attr: { MAIN: 0.6 } }, out: "He can't do yours and you can't do his. You both get slightly worse. It's worth it.", next: '2', wait: 14 },
      ] },
    '2': { icon: '🧺', title: 'Next time',
      text: "It's a second bench, in a second city, and there's {tour}, with a tray. Neither of you says anything. He gives you an orange. You peel it the right way, all in one piece.",
      options: [
        { t: '"This is the last time. I mean it"', fx: { form: 1, attr: { MAIN: 0.4 } }, out: '"Same here," he says. You run out together with the gloves like two men in a relay.', next: '3', wait: 16 },
        { t: '"It\'s a good bench, this one"', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "It is, too. It's got a bit of a view. You've never been so relaxed about being so annoyed.", next: '3', wait: 16 },
      ] },
    '3': { icon: '🍊', title: 'The middle',
      text: "You're out in the middle. You look up at the bench, as you always do now, to see who's on it. Then somebody at the other end coughs. It's {tour}, in his whites, with an orange.",
      options: [
        { t: 'Stop everything and shake his hand', fx: { attr: { MEN: 1 } }, out: 'The umpire wants to know what\'s going on. "Four days," you tell him. "And then another four."' },
        { t: 'Say nothing. Compete', fx: { form: 1, attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: "It's hard, and it's even, and at the drinks break you go and carry the tray out yourselves." },
      ] }
  } }
]);
