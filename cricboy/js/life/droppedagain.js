/* Cricboy life events: droppedagain */
CB.addLife([
  { id: 'dr-parking', icon: '🅿️', title: 'Your parking space', who: 'any', need: 'dropped',
    text: "Your name's been painted out of the car park. It wasn't meant unkindly. The man had a tin of white to use up. You can still see it if it's wet.",
    options: [
      { t: 'Park there anyway', roll: [
        { p: 0.6, fx: { form: 1 }, out: 'Nobody says a word. The man with the tin gives you a nod, and goes round.' },
        { p: 0.4, fx: { bias: -0.3 }, out: "You're towed. The man with the tin helps to push." } ] },
      { t: 'Get the bus', fx: { attr: { MEN: 0.5 } }, out: "The bus driver has got a theory about your grip. It's not bad." },
    ] },
  { id: 'dr-supermarket', icon: '🛒', title: 'In aisle nine', who: 'any', need: 'dropped',
    text: "You're buying washing powder at eleven on a match day. A lady has looked at you, and looked at the time, and put her hand on your arm.",
    options: [
      { t: 'Let her be kind', fx: { attr: { MEN: 0.6 } }, out: 'She lost her job in March. You have a cup of tea in the café bit. You both feel better for it.' },
      { t: '"Day off"', fx: { attr: { MEN: 0.2, MAIN: -0.2 }, energy: 1 }, out: '"Of course it is, love," she says. She\'s put a packet of biscuits in your trolley.' },
    ] },
  { id: 'dr-listradio', icon: '📻', title: "They're all still playing", who: 'any', need: 'dropped',
    text: "First morning. They have it on the radio, and you're under the sink at your mum's. They've just said your replacement's name. They said it exactly how they used to say yours.",
    options: [
      { t: 'Turn it up', fx: { attr: { MEN: 0.5 } }, out: 'He gets out to one you\'d have left. You say "Leave it!" to a pipe.' },
      { t: 'Turn it off, and go for a hit', fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: "The sink's still leaking. Your front foot isn't." },
    ] },
  { id: 'dr-replacementcall', icon: '☎️', title: "He's rung you for advice", who: 'any', need: 'dropped',
    text: "{mate} has your spot. He's in a hotel corridor, whispering, and he'd like to know how you play their fast bowler, or what you'd bowl to their number three.",
    options: [
      { t: 'Tell him everything', fx: { attr: { MEN: 0.8 } }, out: "He makes runs, or he takes wickets. He says your name on television. You're watching, on your own, with your dinner on your knees." },
      { t: 'Tell him most of it', roll: [
        { p: 0.6, fx: { attr: { MEN: -0.2 }, form: 1 }, out: "You ring back at midnight with the other bit. He's still awake." },
        { p: 0.4, fx: { bias: -0.3 }, out: "He works out which bit you'd left out. So does the captain. It was the bit that got him out." } ] },
    ] },
  { id: 'dr-gardenshed', icon: '🪚', title: "The shed's never been tidier", who: 'any', need: 'dropped',
    text: 'First there was a shelf. Then a rack for the things on the floor, and labels for the jars. One jar is labelled "small jars". Your partner\'s sent for {mate2}.',
    options: [
      { t: 'Go with him to the nets', roll: [
        { p: 0.7, fx: { attr: { MAIN: 0.6 } }, out: "He doesn't mention cricket at all. He's just got his whites on." },
        { p: 0.3, fx: { form: -1 }, out: "You're all at sea. He bowls you nine times, and goes home, and builds a shelf." } ] },
      { t: 'One more shelf', fx: { energy: 1, attr: { MEN: 0.3 } }, out: "It's a lovely shelf. You put a ball on it. You look at the ball." },
    ] },
  { id: 'dr-selectorcafe', icon: '☕', title: "The selector's in your café", who: 'any', need: 'dropped',
    text: "He's at the corner table with a flat white. He's seen you. He's holding the menu up in front of his face, and it's a very small menu.",
    options: [
      { t: 'Sit down', roll: [
        { p: 0.6, fx: { bias: 0.3, attr: { MEN: 0.4 } }, out: "He puts down the menu. He tells you the truth, and it's one thing, and you can fix it. He gets the coffees." },
        { p: 0.4, fx: { bias: -0.1, attr: { MEN: 0.4 } }, out: '"I\'d rather not," he says. Neither of you had thought about what\'d come next. You talk about scones.' } ] },
      { t: 'Nod, and get yours to go', fx: { attr: { MEN: 0.4 }, bias: 0.1 }, out: "It's been paid for when you get to the till." },
    ] },
  { id: 'dr-youngbrother', icon: '👕', title: 'Back in your old shirt', who: 'any', need: 'dropped',
    text: 'Same number as two years ago, and the same hole in the elbow. You know exactly how you got that hole, because it was a wonderful catch.',
    options: [
      { t: 'Leave the hole in it', fx: { attr: { MEN: 0.5 }, form: 1, energy: -1 }, out: 'You keep putting your finger through it at slip. You take another.' },
      { t: 'Sew it up. New start', fx: { attr: { MEN: 0.4 }, bias: 0.1 }, out: "You're a very bad sewer. It looks like a bite." },
    ] },
  { id: 'dr-textfrom', icon: '💬', title: '"Unlucky mate"', who: 'any', need: 'dropped',
    text: 'Thirty-one messages say "Unlucky mate". One doesn\'t. It\'s from {rival}, and it says, "Good. Been sick of you. When are you back?"',
    options: [
      { t: 'Answer that one', fx: { attr: { MEN: 0.5 }, form: 1, energy: -1 }, out: '"Give me a month," you write. "Take two," he says. He\'s put a kiss on it, by mistake.' },
      { t: 'Answer all thirty-one', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'It takes until midnight. Twelve of them ring you up.' },
    ] },
  { id: 'dr-clubcricket', icon: '🍺', title: 'The thirds need one', who: 'any', need: 'dropped',
    text: "Your old club's third team has a man short. It's a park, with a road down one side. You could do with a hit. There's a boy of thirteen batting at the other end, and he's telling you where to run.",
    options: [
      { t: 'Do as the boy says', fx: { attr: { MEN: 0.6 }, form: 1 }, out: 'He knows every pebble. You put on 90. "You\'re all right, you are," he says. "Do you play anywhere?"' },
      { t: 'Bat properly, as though it mattered', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.5 } }, out: "It does, it turns out. They'd have gone down. There's a jug." },
        { p: 0.4, fx: { form: -1 }, out: "You're out for four, playing properly. The boy makes 60. He tells you what you did wrong." } ] },
    ] },
  { id: 'dr-coachsilence', icon: '🫥', title: "{coach} hasn't said why", who: 'any', need: 'dropped',
    text: 'Twelve days now. {coach} has said "morning" each day. This morning he said "Morning!", with a bit more on it, and you\'ve been thinking about that since breakfast.',
    options: [
      { t: 'Ask him', roll: [
        { p: 0.6, fx: { bias: 0.3, attr: { MEN: 0.3 } }, out: '"I thought someone had told you!" he says. He\'s mortified. He tells you, for an hour, with drawings.' },
        { p: 0.4, fx: { attr: { MEN: 0.4 } }, out: '"Numbers," he says. That\'s all. At least you know what you have to get more of.' } ] },
      { t: 'Write down what you think it is, and fix that', fx: { attr: { MAIN: 0.6 } }, out: "When he does tell you, it's something else. You've now fixed two things." },
    ] },
  { id: 'dr-boxkit', icon: '📦', title: 'Your locker in a box', who: 'any', need: 'dropped',
    text: "Your things have been sent on: a jumper, one glove, half a packet of mints, and somebody else's spoon. It's not a lot, for four years.",
    options: [
      { t: 'Take the spoon back in person', fx: { attr: { MEN: 0.5 }, bias: 0.1 }, out: "It's the physio's. She's been stirring with a thermometer. You stay for the afternoon." },
      { t: 'Leave it packed in the hall, for going back', fx: { form: 1, attr: { MEN: 0.2 }, energy: -1 }, out: "You fall over it every day. That's more or less the idea." },
    ] },
  { id: 'dr-wrongroom', icon: '🚪', title: 'You went to the wrong room', who: 'any', need: 'dropped',
    text: "You were on your own feet. They took you up the stairs, and left at the top, and into the first-team room, as they always have. They've all stopped talking. You've already sat down.",
    options: [
      { t: '"Just seeing if you\'d moved my peg"', fx: { attr: { MEN: 0.5 } }, out: "They throw things at you. It's the best that you've felt in a fortnight." },
      { t: "Get up and go, and don't say anything", fx: { form: 1, bias: 0.1, energy: -1 }, out: '"Oi," says {mate}, behind you. "That one\'s yours. We\'re only looking after it."' },
    ] },
  { id: 'dr-numbers', icon: '🧾', title: 'You do the sums', who: 'any', need: 'dropped',
    text: "A pencil, the back of an envelope, and everyone else who's after your spot. If he gets nought, and he gets injured, and he decides to take up the cello, then you're in on the 14th.",
    options: [
      { t: 'Put the pencil down, and go for a run', fx: { attr: { FIT: 0.6, MEN: 0.3 } }, out: 'At the third kilometre you stop doing it in your head as well.' },
      { t: 'See if he does like the cello', roll: [
        { p: 0.5, fx: { energy: 1 }, out: "He has a cello. You sit up in bed. It's his wife's." },
        { p: 0.5, fx: { bias: -0.2 }, out: "You ask him about the cello. He wants to know who's been talking." } ] },
    ] },
  { id: 'dr-fieldsub', icon: '🩳', title: 'Carrying the drinks', who: 'any', need: 'dropped', lv: ['shield', 'county'],
    text: 'The bib says "12". You\'re to run out with the drinks and a spare pair of gloves for the man who\'s got your place, and he\'s made 70, and he\'d like the ones with the blue thumb.',
    options: [
      { t: 'Fetch the ones with the blue thumb', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, bias: 0.2, energy: -1 }, out: 'He gets his hundred. He points the bat at the room, and then he turns it, and he points it at you.' },
      { t: 'Fetch them, slowly', roll: [
        { p: 0.6, fx: { bias: -0.1, energy: 1 }, out: '"Take your time," he says. "I\'m in all day."' },
        { p: 0.4, fx: { bias: -0.4 }, out: "He's hit on the thumb while he's waiting. Everybody looks at you, and at the gloves." } ] },
    ] },
  { id: 'dr-catchassub', icon: '🧲', title: 'On for ten minutes', who: 'any', need: 'dropped', lv: ['shield', 'county'],
    text: "You're only on because somebody's got a stone in his boot. You've been out there for four balls. It's come to you like a bullet, low, on the wrong side.",
    options: [
      { t: 'Go for it with everything', roll: [
        { p: 0.5, fx: { attr: { FLD: 0.4 }, bias: 0.4 }, out: "It stuck! You're off again two balls later, and the whole ground stands up for a man in a bib." },
        { p: 0.5, fx: { attr: { FLD: 0.4 }, bias: 0.1 }, out: 'You get fingers to it. "Nobody else would have got near it," the captain says. He says it to the selector.' } ] },
      { t: 'Stop it with your shins. Safe', fx: { attr: { FIT: 0.1, MEN: 0.3 }, energy: -1 }, out: "One saved. It's a very nice bruise. Four balls, and you have something to show for it." },
    ] },
  { id: 'dr-mate-dropped', icon: '🫂', title: 'Two of you', who: 'any', need: 'dropped',
    text: "{mate} has been dropped as well. You find him in the car park, sitting in his car, with the engine off and the wipers going. It isn't raining.",
    options: [
      { t: 'Get in', fx: { attr: { MEN: 0.7 } }, out: 'You don\'t say anything for a bit. Then he says, "Shall I turn those off?"' },
      { t: '"Nets. Eight o\'clock. Both of us"', fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: "He's there at ten to. You bowl to each other until your hands bleed, and it's a good winter." },
    ] },
  { id: 'dr-psalm', icon: '🕯️', title: '"Everything happens for a reason"', who: 'any', need: 'dropped',
    text: "Your aunt says that everything happens for a reason. You had a look at the reason on the video. You'd played round a straight one, or you'd bowled a full toss.",
    options: [
      { t: 'Fix the reason', fx: { attr: { MAIN: 0.7 } }, out: '"There," says your aunt. "I told you."' },
      { t: 'Let her have it', fx: { attr: { MEN: 0.5, MAIN: -0.2 }, energy: 1 }, out: "There's a cake as well. That happened for a reason." },
    ] },
  { id: 'dr-youth', icon: '🎓', title: 'Sent to help with the under-17s', who: 'any', need: 'dropped',
    text: '"While you\'ve got the time," they said. You\'ve got sixteen of them in a row, and one of them\'s got his hand up. "Is it true you got dropped?" The others all look at the ground.',
    options: [
      { t: '"Yes. Do you want to know what it\'s like?"', fx: { attr: { MEN: 0.8 } }, out: "They do. They all do. You're there for an hour after the lights go off." },
      { t: 'Twenty catches for asking', fx: { attr: { FLD: 0.4, MEN: 0.2 } }, out: "He takes all twenty. He's going to be a real nuisance to somebody." },
    ] },
  { id: 'dr-billposter', icon: '🖼️', title: "You're still on the poster", who: 'any', need: 'dropped',
    text: "The posters were done in August, so there you are on the bus shelter, four metres high, with your arms folded. Under it there's you, waiting for the 41 to a Second XI game.",
    options: [
      { t: 'Fold your arms', fx: { attr: { MEN: 0.5 }, fame: 1, energy: -1 }, out: 'A schoolgirl takes a picture. "Unlucky," she says. The bus is late, and you talk about her leg break.' },
      { t: 'Turn your collar up', fx: { form: 1 }, out: 'A pigeon gets the one on the poster. You feel a little bit better.' },
    ] },
  { id: 'dr-honestfriend', icon: '🪞', title: '{mate2} tells you', who: 'any', need: 'dropped',
    text: 'Everybody\'s told you that it was politics. You\'d been quite enjoying it. {mate2} puts down his fork. "It wasn\'t, though, was it?" he says. "You\'ve been rubbish since Christmas."',
    options: [
      { t: '"Go on"', fx: { attr: { MAIN: 0.6, MEN: 0.3 } }, out: "He does. It takes him the rest of the chicken. He's right about nearly all of it." },
      { t: 'Not speak to him until pudding', fx: { form: 1, energy: -1 }, out: "You're angry for a week. You're angry in the nets, for the most part. It does you no end of good." },
    ] },
  { id: 'dr-kidballs', icon: '🎈', title: 'A ball from the queue', who: 'any', need: 'dropped',
    text: 'Three people wanted autographs today. The last is a boy with a ball that you\'d already signed, two years ago. "Can you do it again?" he says. "It\'s nearly gone."',
    options: [
      { t: 'Go over the old one, very carefully', fx: { attr: { MEN: 0.7 } }, out: "It's a better signature than you do now. You used to take your time." },
      { t: 'Bowl him one with it', fx: { attr: { MEN: 0.6 }, fame: 1, energy: -1 }, out: "You're there until his dad's flashed the headlights four times." },
    ] },
  { id: 'dr-dinnerclash', icon: '🍽️', title: 'The awards night, table 38', who: 'any', need: 'dropped',
    text: "Last year you were on table four. Thirty-eight is behind a pillar, by the swing door, with the man who does the photocopying and his mother. She's eighty-six, and she wants to know what you do.",
    options: [
      { t: 'Tell her', fx: { attr: { MEN: 0.6 } }, out: '"And did you like it?" she says. You\'ve not been asked that since you were about twelve.' },
      { t: 'Enjoy the swing door', fx: { energy: 1, attr: { MEN: 0.3, MAIN: -0.2 } }, out: "You get everything first. You get two puddings. Table four's still on its soup." },
    ] },
  { id: 'dr-morningalarm', icon: '⏰', title: "There's nowhere to be", who: 'any', need: 'dropped',
    text: "The alarm went off at six, as it has for years. You were in the shower before you remembered. You're standing in the kitchen in your team polo with your keys in your hand.",
    options: [
      { t: 'Go anyway', roll: [
        { p: 0.65, fx: { attr: { MAIN: 0.6 }, bias: 0.2 }, out: "There's no one there, and the net's not even up. You put up the net." },
        { p: 0.35, fx: { energy: -2 }, out: "There's nobody there. It's the wrong day as well. It's Sunday." } ] },
      { t: 'Go back to bed with some toast', fx: { energy: 2, attr: { MEN: 0.2 } }, out: "You dream that you've overslept." },
    ] },
  { id: 'dr-messageboard', icon: '🧻', title: '"Finished"', who: 'any', need: 'dropped',
    text: 'Somewhere on the internet is a list of players who are "finished". You\'re on it between a man who\'s fifty-one and a man who died.',
    options: [
      { t: 'Print it out for the garage wall', fx: { form: 1, attr: { MEN: 0.3 } }, out: 'You train under it. You cross off the other two, out of respect.' },
      { t: "Write to them, very politely, to say you aren't", roll: [
        { p: 0.6, fx: { fame: 1, attr: { MEN: 0.4 } }, out: 'They\'ve moved you to "Unfinished". There\'s only you in it.' },
        { p: 0.4, fx: { fame: -1 }, out: 'They print your letter. The comments underneath are about your spelling.' } ] },
    ] },
  { id: 'dr-paceback', icon: '🐎', title: 'Bowl yourself back in', who: 'bowl', need: 'dropped',
    text: "The captain down here isn't silly. You're good, you're cross, and he's got you for two days. He gives you the ball at ten to eleven, and takes himself off to the far side of the ground.",
    options: [
      { t: 'Bowl till they take it off you', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 2 }, energy: -1 }, out: 'Nineteen overs, six wickets, one sentence. It was "Again".' },
        { p: 0.4, fx: { energy: -2, attr: { BOWL: 0.4 } }, out: 'Twenty-six overs. One for 80. The one was a beauty, and there was somebody there who saw it.' } ] },
      { t: "Bowl what they've asked you to work on", fx: { attr: { BOWL: 0.7 }, bias: 0.2, energy: -1 }, out: "You take two. The coach's written down a lot more than two." },
    ] },
  { id: 'dr-batback', icon: '🧱', title: 'A big one, on a small ground', who: 'bat', need: 'dropped',
    text: "You're on 114, in front of twenty people and a dog. One voice in your head says you've made your point. The other says that the last man they picked had made 150.",
    options: [
      { t: 'Go on', roll: [
        { p: 0.6, fx: { form: { bat: -0.05, n: 2 }, bias: 0.3, energy: -1 }, out: "203. You're so tired you run the last one with your eyes shut. The dog comes on." },
        { p: 0.4, fx: { form: { bat: -0.05, n: 1 } }, out: "You're out for 121, to a man with a beard who'll never stop talking about it." } ] },
      { t: 'Retire, and let the kids have a bat', fx: { attr: { MEN: 0.6 }, form: { bat: -0.05, n: 1 } }, out: 'One of them makes his first fifty. He runs straight past his parents to tell you.' },
    ] },
  { id: 'dr-keepback', icon: '🧤', title: "The other man's got the gloves", who: 'keep', need: 'dropped',
    text: "They want you to stay on as a batter. {mate}'s got the gloves. You're standing at first slip, right next to him, and you're going down when he goes down. You can't help it.",
    options: [
      { t: 'Tell him what you can see', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6, KEEP: 0.3 } }, out: '"You\'re coming up early," you say. He takes a blinder. So that\'s how it feels from here.' },
        { p: 0.4, fx: { bias: -0.2 }, out: '"You\'re coming up early," you say. He stays down for the next one. It was a bouncer.' } ] },
      { t: 'Keep on going down', fx: { attr: { KEEP: 0.5, FIT: 0.3 }, energy: -1 }, out: "You've done two days of squats with no gloves on. Second slip thinks you're praying." },
    ] },
  { id: 'dr-arback', icon: '🛠️', title: '"Which one shall I work on?"', who: 'ar', need: 'dropped',
    text: '"You\'ve got to be in the side for one or the other," {coach} tells you. "At the moment you\'re nearly in it for both." It\'s the sort of a thing that sounds nice until you\'re in the car.',
    options: [
      { t: 'The batting', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.8, BOWL: -0.2 } }, out: "You bowl one over a week, for the smell of it. You're batting at four by February." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "You hit thousands of them. You're out in the first over to a man who bowls like you used to." } ] },
      { t: 'The bowling', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.8, BAT: -0.2 } }, out: "You bat ten, down here. It nearly kills you. You're taking wickets in heaps, though." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 }, inj: 1 }, out: 'You bowl and bowl. Your back would like to be put down for the batting.' } ] },
    ] },
  { id: 'dr-spinback', icon: '🌀', title: "They've gone in without a spinner", who: 'spin', need: 'dropped',
    text: "You weren't dropped for being bad. You were dropped because of the grass. The coach was so nice about it that he'd brought you some of it to see.",
    options: [
      { t: 'Bowl on the greenest thing you can find', fx: { attr: { ACC: 0.6, CRA: 0.3 } }, out: "You get it to do something on a bowling green. The bowlers' committee has written to you." },
      { t: 'Pray for a hot fortnight', roll: [
        { p: 0.4, fx: { bias: 0.4, energy: 1 }, out: "It's thirty-eight, it's brown, and the phone's going." },
        { p: 0.6, fx: { energy: 1 }, out: 'It rains. You can hear the grass.' } ] },
    ] },
  { id: 'dr-callback', icon: '📲', title: 'The phone goes at 6.10', who: 'any', need: 'dropped',
    text: "The team manager's asking how quickly you can be at the airport. You've got one sock on. You've had one sock on since you heard it ring.",
    options: [
      { t: '"I\'m already in the car"', roll: [
        { p: 0.65, fx: { bias: 0.4, energy: -1 }, out: "You're on the plane with no toothbrush. You have both boots, though, and that's what he'll look at." },
        { p: 0.35, fx: { bias: -0.3 }, out: "You're at the airport in eleven minutes. Your boots are in the hall. So's your ticket." } ] },
      { t: '"Twenty minutes. Who\'s hurt?"', fx: { bias: 0.2, attr: { MEN: 0.5 } }, out: 'It\'s {mate}. You ring him from the gate. "Go well," he says. It costs him something, that.' },
    ] },
  { id: 'dr-ratherbe', icon: '🐟', title: 'A week with your uncle', who: 'any', need: 'dropped',
    text: 'Your uncle has got a tinny, a tent and no telephone. "Come up for a week," he says. "I shan\'t ask." He doesn\'t. You\'re out on the water on the fourth day before you say it yourself.',
    options: [
      { t: 'Say all of it', fx: { attr: { MEN: 0.8 }, energy: 1 }, out: '"Righto," he says, when you\'ve finished. He hands you a sandwich. "You\'ve got a bite."' },
      { t: 'Catch fish', fx: { energy: 2, attr: { MEN: 0.3 }, bias: -0.2 }, out: "You throw your bag in the car on the Sunday, and find you're looking forward to it." },
    ] },
  { id: 'dr-testdrop', icon: '🌏', title: 'Back where you started', who: 'any', need: 'capped', lv: ['shield'],
    text: "A year ago it was Tests. This is a wet Wednesday, ninety people in, and the catering's a machine. A boy's running in at you, or facing up, with his eyes like dinner plates.",
    options: [
      { t: 'Give him the Test match version', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.5 }, form: 1 }, out: "He'll be telling them about it at school. They'd wanted to know if you'd be trying. You were." },
        { p: 0.4, fx: { form: -1 }, out: 'He\'s not read the script. He hits you for four, or he knocks out your middle, and he says "Sorry."' } ] },
      { t: 'Tell him what you told yourself, first day', fx: { attr: { MEN: 0.7 } }, out: '"It\'s only a ball." He bowls you with it.' },
    ] },
  { id: 'dr-trialmatch', icon: '🧪', title: 'Possibles against Probables', who: 'any', need: 'dropped', lv: ['shield'],
    text: "One trial game before they pick the side, and you're in the Possibles. Your shirt says so, across the back, in quite big letters.",
    options: [
      { t: 'Play like a Probable', roll: [
        { p: 0.5, fx: { form: 2, bias: 0.3 }, out: 'They swap you over at lunch. {mate} is standing there in his socks, holding out his shirt.' },
        { p: 0.5, fx: { form: -1, attr: { MEN: 0.4 } }, out: 'You stay Possible.' } ] },
      { t: 'Make friends with the other ten', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: 0.1, energy: -1 }, out: 'You beat them. You beat them out of sight. They have to have a long meeting.' },
    ] },
  { id: 'dr-coldnet', icon: '🌙', title: 'Under the street light', who: 'any', need: 'dropped',
    text: "The nets are locked. There's a street light, though, and there's a wall, and you have a ball. An old man comes out in his slippers to see who's making that noise.",
    options: [
      { t: 'Say sorry, and stop', fx: { attr: { MEN: 0.4 } }, out: '"Don\'t stop," he says. "I was only going to tell you that you\'re falling over to the left."' },
      { t: 'Ten more minutes', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: "He has a chair. By Thursday there are four of them, and somebody's brought soup." },
        { p: 0.4, fx: { inj: 1 }, out: 'The street light goes out at eleven. You find the ball with your knee.' } ] },
    ] },
  { id: 'dr-oldreport', icon: '📃', title: "What they'd said about you at 15", who: 'any', need: 'dropped',
    text: 'Your mum was clearing out a drawer. It\'s a school report. "{first} must learn that he won\'t always be picked," it says. "He\'s a pleasure to have in the class."',
    options: [
      { t: 'Ring the teacher', fx: { attr: { MEN: 0.7 } }, out: 'He\'s eighty. "And have you?" he says. "Learnt it?" You tell him that you\'re just getting to that bit.' },
      { t: 'Put it in the kit bag', fx: { form: 1, attr: { MEN: 0.3 }, energy: -1 }, out: "It's still there. It has a bit of grass on it." },
    ] },
  { id: 'dr-jealous', icon: '🎯', title: 'You wanted him to get nought', who: 'any', need: 'dropped',
    text: "He's walked out to bat, or he has the ball in his hand, and it's in your place. You caught yourself just now, hoping. It wasn't a nice hope. You're quite ashamed of it, sitting there with your tea.",
    options: [
      { t: 'Tell someone', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: '"Oh, everybody does that," says {mate2}. "I once hoped that you\'d fall down a hole."' },
      { t: 'Clap, out loud, until you mean it', fx: { attr: { MEN: 0.6 }, bias: 0.1 }, out: "It takes till about four o'clock." },
    ] },
  { id: 'dr-returnnet', icon: '🔄', title: 'The first-team net needs a body', who: 'any', need: 'dropped',
    text: "It's an hour in the car, and you're not in the squad. They only want an arm, or a bat to bowl at. {coach} says there's no need if you're busy.",
    options: [
      { t: 'Be busy tomorrow', roll: [
        { p: 0.6, fx: { bias: 0.4, energy: -1 }, out: "You beat the captain twice, or he can't get you out. He's stopped, and he's having a word with {coach}." },
        { p: 0.4, fx: { form: -1 }, out: "You try to do it all in one hour. The captain tells you, kindly, that it's only a net." } ] },
      { t: "You're a bit busy", fx: { attr: { MAIN: 0.4 }, energy: -1 }, out: "You're in your own net, doing your own thing. It's a good hour. They got an arm from somewhere." },
    ] },
  { id: 'dr-thankyou', icon: '🌻', title: 'A bunch of flowers', who: 'any', need: 'dropped',
    text: 'There were flowers on the step. "Sorry for your loss," it says on the card. {mate} says he\'d just rung the shop, and told them, and they\'d got the wrong end of the stick.',
    options: [
      { t: 'Put them in water', fx: { attr: { MEN: 0.5, MAIN: -0.2 }, energy: 1 }, out: 'They last three weeks. So does being dropped.' },
      { t: "Send some back when he's out for a duck", fx: { attr: { MEN: 0.4 }, form: 1 }, out: "You've started something. The shop does a discount now for cricketers." },
    ] },
  { id: 'dr-highlights', icon: '📺', title: 'The montage without you', who: 'any', need: 'dropped',
    text: "They're showing the season's best moments on the big screen at a function. There's your best one. They've cut it just before you come into the shot. It's a lovely piece of grass.",
    options: [
      { t: 'Point yourself out to your table', fx: { attr: { MEN: 0.4 }, fame: 1, energy: -1 }, out: '"That\'s my elbow," you say. They stand up and clap the elbow.' },
      { t: 'Give them a better one next year', fx: { form: 1, attr: { MEN: 0.3 } }, out: 'You do go on about that elbow in the nets.' },
    ] }
]);
