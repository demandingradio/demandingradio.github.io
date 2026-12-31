/* Cricboy storylines, part 3 (see CB.addStories in life.js) */
CB.addStories([
  { id: 'st-boots', who: 'pace', age: [18, 30], cast: { cob: { from: 'new' } }, parts: {
    '1': { icon: '👞', title: 'The cobbler on Station Street',
      text: "Your left boot has blown out again, and there's a day's play tomorrow. The only light on in the street belongs to {cob}, who mends work boots and has never seen a bowling spike in his life.",
      options: [
        { t: 'Leave it with him overnight', roll: [
          { p: 0.7, fx: { energy: 1 }, out: "He has put a steel plate in the sole and polished the other one so that it didn't feel left out.", next: '2', wait: 8 },
          { p: 0.3, fx: { inj: 1 }, out: "He's put a steel plate in the sole. It's perfect, once you've learnt which foot to land on.", next: '2', wait: 8 } ] },
        { t: 'Stay and watch him do it', fx: { attr: { MEN: 0.2, BOWL: 0.2, STA: 0.4 } }, out: 'He asks where your weight goes when you land. Nobody has ever asked you that. You draw it on the bench.', next: '2', wait: 8 },
      ] },
    '2': { icon: '📐', title: '{cobFirst} has had an idea',
      text: "{cob} has been thinking about your left foot. He has made a boot out of a miner's boot, a ballet shoe and, he says, part of a saddle. It's very ugly. It weighs almost nothing.",
      options: [
        { t: 'Wear it in a match', roll: [
          { p: 0.7, fx: { attr: { STA: 0.8, ACC: 0.3 } }, out: 'You land as though somebody had put a rug down. By the evening your back has forgotten to hurt.', next: '3', wait: 14 },
          { p: 0.3, fx: { energy: -1, attr: { MEN: 0.3 } }, out: "The heel comes off in your second spell and is fielded by gully. {cobFirst} says that's very useful to know.", next: '3', wait: 14 } ] },
        { t: 'Try it in the nets for a month first', fx: { attr: { STA: 0.5 }, energy: -1 }, out: 'He takes notes. There are nine versions. The dog next door has eaten number six.', next: '3', wait: 14 },
      ] },
    '3': { icon: '📠', title: 'The boot people ring',
      text: 'A big shoe company has seen the photographs. They\'d like to "partner". They\'d also like to know if {cob} has signed anything. He\'s asked you to come to the meeting and sit beside him.',
      options: [
        { t: 'Go, and read every line aloud to him', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.7 }, energy: -1 }, out: 'He stops them at page four. "That\'s my saddle bit," he says, and folds his arms.', next: '4a', wait: 16 },
          { p: 0.4, fx: { energy: -1 }, out: 'They stop him at page four. He asks you to start again from page one, more slowly.', next: '4a', wait: 16 } ] },
        { t: 'Find him a proper lawyer', fx: { attr: { MEN: 0.5 } }, out: 'She is very small and very frightening. The company\'s three men start calling him "sir".', next: '4a', wait: 16 },
        { t: 'Tell him to take the first offer', fx: { energy: 1, bias: -0.2 }, out: 'He takes it. He trusts you. It buys him a van.', next: '4b', wait: 16 },
      ] },
    '5': { icon: '👟', title: 'Left foot, last',
      text: "You're retiring this pair. {cob} has asked if he can have the left one back, for the window. He's putting it next to the very first one, the one with a steel plate, which he had kept all along.",
      options: [
        { t: 'Sign it for him', fx: { attr: { MEN: 0.9 } }, out: '"What for?" he says. "I know whose it is."' },
        { t: 'Ask him to make you a pair of ordinary shoes', fx: { attr: { MEN: 0.8 }, energy: 1, bias: -0.2 }, out: "They're the most comfortable things you'll ever own. You get married in them, or buried, he says, whichever's first." },
      ] },
    '4a': { icon: '🏷️', title: 'On the shelf',
      text: 'There\'s a boot in the sports shop with a line of saddle stitching down the left side only. The box says "Station Street". The boy behind the counter is telling a customer that it\'s a Danish design.',
      options: [
        { t: 'Set him straight, at length', fx: { attr: { MEN: 0.4, BOWL: 0.3 }, energy: -1 }, out: "The customer is a fast bowler. He buys two pairs, and asks if your back's really that good.", next: '5', wait: 14 },
        { t: 'Buy a pair and take them round to {cobFirst}', fx: { attr: { MEN: 0.3, BOWL: 0.3 } }, out: 'He looks at the stitching with a glass. "Machine," he says, sadly, then "but good machine."', next: '5', wait: 14 },
      ] },
    '4b': { icon: '🚐', title: 'The van',
      text: "The boots are everywhere now, on every second bowler in the country, and {cob} got a van for them. It's quite a nice van. He waves to you from it. He isn't bitter, which you find hard to be around.",
      options: [
        { t: 'Get him that lawyer now', fx: { attr: { MEN: 0.4, BOWL: 0.3 }, energy: -1 }, out: 'It takes her two years and one very short letter. Then he has a van and a house.', next: '5', wait: 14 },
        { t: 'Tell the story in public', roll: [
          { p: 0.65, fx: { fame: 1, bias: -0.2 }, out: "It's an awkward week for the company. They discover that they had always meant to pay him more.", next: '5', wait: 14 },
          { p: 0.35, fx: { fame: -1 }, out: "It's an awkward week for the company, and then their lawyers have an awkward week for you.", next: '5', wait: 14 } ] },
      ] }
  } },
  { id: 'st-quickhit', who: 'bat', age: [19, 31], lv: ['seconds', 'shield', 'test'], cast: { quick: { from: 'rivals', role: 'pace' } }, parts: {
    '1': { icon: '🎯', title: 'The one that got you',
      text: 'You never picked it up. {quick} hit you under the helmet flap, and you went down like washing. You were up again in a minute. He was the first there, and he was whiter than you were.',
      options: [
        { t: '"Good ball. Get back to your mark"', fx: { attr: { MEN: 0.6 }, form: { bat: 0.06, n: 1 } }, out: "He laughs, sort of. He doesn't bowl another short one all day.", next: '2a', wait: 8 },
        { t: 'Go off, get checked, come back at six down', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.2, BAT: 0.2 }, energy: -1 }, out: 'You bat an hour with a head like a bell, and he gives you nothing, which is its own compliment.', next: '2a', wait: 8 },
          { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "You last four balls. Your head's still ringing, and he hasn't bowled you a bad one yet.", next: '2a', wait: 8 } ] },
        { t: "Tell him he'll get one back", roll: [
          { p: 0.6, fx: { form: { bat: -0.05, n: 1 }, attr: { MEN: -0.3 } }, out: "You won't be bowling it. Both of you know that.", next: '2b', wait: 8 },
          { p: 0.4, fx: { form: -1 }, out: "He'd been about to ask if you were all right. He goes back to a longer mark.", next: '2b', wait: 8 } ] },
      ] },
    '3': { icon: '🌩️', title: '{quickLast}, with the wind', is: { quick: ['away', 'test'] },
      text: "{quick} has the ball, the breeze, and a man back for the hook. You mark your guard. It's quite a long time until he gets to the top of his run, and he seems to be in no hurry either.",
      options: [
        { t: 'Stand still, whatever comes', roll: [
          { p: 0.6, fx: { attr: { PACE: 0.6, MEN: 0.6 } }, out: "It whistles past the badge. You haven't moved. You find you've been holding your breath since last season.", next: '4', wait: 12 },
          { p: 0.4, fx: { inj: 1 }, out: "You stand quite still. He'd learnt to bring it back.", next: '4', wait: 12 } ] },
        { t: 'Hook it', roll: [
          { p: 0.55, fx: { form: { bat: -0.05, n: 2 }, attr: { ATT: 0.4 } }, out: 'You see it early, size of a cricket ball. It lands in the third row. A small boy keeps it.', next: '4', wait: 12 },
          { p: 0.45, fx: { form: { bat: 0.06, n: 1 }, attr: { MEN: 0.5 } }, out: 'Caught at the rope. You walk off strangely cheerful. You saw it all the way.', next: '4', wait: 12 } ] },
      ] },
    '4': { icon: '⛑️', title: 'Something to put on the shelf',
      text: "A parcel has come from {quick}. It's your old helmet, the one with the dent, which you thought had been thrown out. He's had it all this time. He has put a small plant in it.",
      options: [
        { t: 'Water it', fx: { attr: { MEN: 1 } }, out: "It's a succulent. He writes that they're very hard to kill." },
        { t: 'Send him the ball', fx: { attr: { MEN: 0.3, BAT: 0.3 }, energy: 1, bias: -0.2 }, out: "He's got a bookend now, and you've a garden. Everybody else in cricket thinks that you two are odd." },
      ] },
    '2a': { icon: '🛏️', title: 'Three in the morning',
      text: "You keep waking up before it hits you. Every time the ball's the same size, about like a car. The strange thing is that you hear {quick} has been sleeping badly as well.",
      options: [
        { t: 'Ring him', fx: { attr: { MEN: 0.4, BAT: 0.3 } }, out: "It's three in the morning, and he answers on the first ring. It turns out that you're both frightened of the same ball.", next: ['3', '3g'], wait: 14 },
        { t: 'Face two hundred short ones tomorrow', roll: [
          { p: 0.65, fx: { attr: { PACE: 0.7 }, energy: -1 }, out: "The first ten are dreadful. After that they're only cricket balls.", next: ['3', '3g'], wait: 14 },
          { p: 0.35, fx: { inj: 1 }, out: "The first ten are dreadful. The eleventh's a good one.", next: ['3', '3g'], wait: 14 } ] },
      ] },
    '2b': { icon: '😬', title: 'Something you do now',
      text: "You've started to back away. It's only an inch. The coach has seen it, the analyst's seen it, and you may be sure {quick} has a copy.",
      options: [
        { t: 'Work on it in the open, with everybody watching', roll: [
          { p: 0.6, fx: { attr: { PACE: 0.8 }, energy: -1 }, out: 'It is humiliating for a day and a half. After that a couple of the others ask if they can have a go.', next: ['3', '3g'], wait: 14 },
          { p: 0.4, fx: { form: -1 }, out: "It's humiliating for a day and a half, and then it's lunchtime, and then it's humiliating again.", next: ['3', '3g'], wait: 14 } ] },
        { t: 'Attack anything short and hope', roll: [
          { p: 0.5, fx: { attr: { ATT: 0.7 }, form: { bat: -0.05, n: 1 } }, out: "Top edge, six. Top edge, four. It's a method, of a sort.", next: ['3', '3g'], wait: 14 },
          { p: 0.5, fx: { form: { bat: 0.06, n: 2 } }, out: 'Top edge, fine leg. He hardly had to move, and neither did you.', next: ['3', '3g'], wait: 14 } ] },
      ] },
    '3g': { icon: '🏖️', title: '{quickLast} has finished up',
      text: "You hear {quick} isn't playing any more. It's his back. There had been a plan, whenever you two met again, and you'd been getting ready for it. Now you've all this readiness and nowhere to put it.",
      options: [
        { t: 'Look him up', fx: { attr: { MEN: 0.4, BAT: 0.3 }, energy: -1 }, out: 'He bowls you six in his yard with a lemon, off two paces. You leave every one of them.', next: '4', wait: 12 },
        { t: 'Use it on the next fast bowler', fx: { attr: { PACE: 0.7 } }, out: "Some poor lad from Queensland wonders what on earth he's done.", next: '4', wait: 12 },
      ] }
  } },
  { id: 'st-lbw', who: 'bat', age: [20, 32], cast: { guru: { from: 'new' } }, parts: {
    '1': { icon: '📊', title: 'Eleven of the last fourteen',
      text: 'Out the same way again. An analyst has put the last fourteen on one screen, in little boxes, and in eleven of them you are doing the same daft thing with your front foot. It looks like a dance class.',
      options: [
        { t: 'Change the foot', roll: [
          { p: 0.55, fx: { attr: { BAT: 0.4 }, form: { bat: 0.06, n: 1 } }, out: 'It feels like signing your name with the other hand.', next: '2a', wait: 8 },
          { p: 0.45, fx: { form: { bat: 0.06, n: 1 } }, out: 'It feels like signing your name with the other hand. It says "lbw".', next: '2a', wait: 8 } ] },
        { t: 'Change nothing. It got you here', roll: [
          { p: 0.6, fx: { form: { bat: -0.05, n: 1 } }, out: 'You make a fifty. It ends in the usual way, in the usual spot. That makes twelve.', next: '2b', wait: 8 },
          { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: 'You get to one. Usual way, usual spot. That makes twelve.', next: '2b', wait: 8 } ] },
      ] },
    '3': { icon: '🤺', title: '{guruFirst} comes to the cricket',
      text: 'Your fencing master {guru} has never been to a match. He sits in the front row with an umbrella up in full sun, watching nobody but you, and nobody but your feet.',
      options: [
        { t: 'Look over at him before the first ball', roll: [
          { p: 0.6, fx: { attr: { DEF: 0.5 }, form: { bat: -0.05, n: 1 } }, out: 'He makes a tiny downward movement with one finger. Weight. Yes. You get forward and it hits the middle.', next: '4', wait: 14 },
          { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "You look over. He's looking at his crossword.", next: '4', wait: 14 } ] },
        { t: "Forget he's there and just bat", roll: [
          { p: 0.6, fx: { form: { bat: -0.05, n: 2 }, attr: { MEN: 0.4 } }, out: "You forget him, the foot, the boxes and lunch. It's what he had been after all along.", next: '4', wait: 14 },
          { p: 0.4, fx: { form: { bat: 0.06, n: 1 }, attr: { MEN: 0.4 } }, out: 'Same dismissal. You look up, and he is delighted. "Now you know!" he shouts. You do as well.', next: '4', wait: 14 } ] },
      ] },
    '4': { icon: '📊', title: 'One of the last fourteen',
      text: "The analyst's little boxes again. Fourteen of them, in a grid. In one you are doing the daft thing with the foot. In the other thirteen you're out all sorts of ways.",
      options: [
        { t: 'Print it out for {guruFirst}', fx: { attr: { MEN: 0.5, BAT: 0.4 } }, out: 'He hangs it in the squash court, next to his own worst defeat, which he says was a beauty.' },
        { t: 'Ask to see the one', fx: { attr: { DEF: 0.5, MEN: 0.4 }, energy: -1 }, out: "You had run away from a very ordinary left-armer. Nobody's cured. You are all just working on it." },
      ] },
    '2a': { icon: '🦶', title: 'The man in the squash court',
      text: 'Someone has given you a number for {guru}, who coaches fencing. He knows nothing about cricket. He watches the fourteen boxes, asks to see them again, and says, "Who are you running away from?"',
      options: [
        { t: 'Give him a month', fx: { attr: { DEF: 0.6, BAT: 0.3 }, energy: -1 }, out: "You're not allowed a bat for the first two weeks. You lunge at a wall. The wall wins on points.", next: '3', wait: 10 },
        { t: 'Thank him and leave', fx: { form: 1 }, out: "You think about the question on the stairs. You go back up. He hadn't even stood up.", next: '3', wait: 10 },
      ] },
    '2b': { icon: '📺', title: 'The boxes get out',
      text: "Those little boxes have found their way on to television. There's an arrow. Children in the park are doing it now, the foot thing, and falling over on purpose.",
      options: [
        { t: 'Laugh along, and do it for a camera', fx: { fame: 1, attr: { MEN: 0.4 }, energy: -1 }, out: 'A man called {guru} writes in. He teaches fencing, and says that he can fix that.', next: '3', wait: 10 },
        { t: 'Hide for a week, then get help', fx: { attr: { BAT: 0.5 } }, out: "The help is called {guru}. He teaches fencing in a squash court, and he's quite rude.", next: '3', wait: 10 },
      ] }
  } },
  { id: 'st-mystery', who: 'spin', age: [19, 30], cast: { pal: { from: 'new' } }, parts: {
    '1': { icon: '🧪', title: 'A ball without a name',
      text: 'Mucking about with a tennis ball in a hotel corridor, you\'ve made it do something. It goes the wrong way, and late. The only witness is {pal}, the night porter, who says, "Do that again." You can\'t.',
      options: [
        { t: 'Stay up until you can', roll: [
          { p: 0.6, fx: { attr: { STK: 0.6 }, energy: -2 }, out: 'Ten to four in the morning, outside room 214. There! {palFirst} puts his tray down and claps.', next: '2', wait: 8 },
          { p: 0.4, fx: { energy: -2 }, out: "Ten to four, and it's gone. {palFirst} is asleep in the corridor with his mouth open.", next: '2', wait: 8 } ] },
        { t: 'Go to bed. Try with a proper ball at training', fx: { attr: { STK: 0.4 } }, out: 'It takes three weeks to find again, and by then your finger has opinions.', next: '2', wait: 8 },
      ] },
    '2': { icon: '🤐', title: 'Who gets told?',
      text: 'You can land it now, about one time in five. The other four are a menace to people in the car park. Do you tell anyone, or just let it arrive?',
      options: [
        { t: 'Tell your keeper and nobody else', fx: { attr: { MEN: 0.4, STK: 0.3 } }, out: "He insists on a signal. You settle on a cough. Hay fever season's a shambles.", next: '3a', wait: 12 },
        { t: 'Bowl it tomorrow, unannounced', roll: [
          { p: 0.4, fx: { attr: { STK: 0.7 }, form: { bowl: 0.04, n: 2 } }, out: 'It bowls their number four round his legs. He looks at the pitch, then you, then the sky.', next: '3a', wait: 12 },
          { p: 0.6, fx: { form: { bowl: -0.05, n: 1 }, attr: { ACC: -0.3 } }, out: "It bounces twice and goes for four. The captain wants to know whether you're ill.", next: '3b', wait: 12 } ] },
        { t: 'Give it a silly name and tell the press', roll: [
          { p: 0.6, fx: { fame: 1 }, out: '"The Night Porter". It has its own graphic before you have even bowled it.', next: '3b', wait: 12 },
          { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: '"The Night Porter". It has its own graphic, and it goes for six on it.', next: '3b', wait: 12 } ] },
      ] },
    '4': { icon: '🛎️', title: 'Room 214',
      text: 'The same hotel, years on, and the same carpet. {pal} is the manager now. There\'s a small brass plate on the wall halfway down that corridor. All it says is "It turned."',
      options: [
        { t: 'Bowl one more down there, for him', fx: { attr: { MEN: 0.5, BOWL: 0.4, STK: 0.4 } }, out: "He's behind a cushion at the far end. He goes the wrong way for it. He always does." },
        { t: 'Teach it to him', fx: { attr: { MEN: 0.8 }, energy: 1, bias: -0.2 }, out: 'He gets it on the third go. The third! You ask him not to tell anybody.' },
      ] },
    '3a': { icon: '📹', title: 'Forty-one camera angles',
      text: "They've got it on film. Somewhere there's a room full of laptops slowing your wrist down to nothing. Before the next series the whole world will know which way it goes.",
      options: [
        { t: 'Work on hiding it better', roll: [
          { p: 0.6, fx: { attr: { CRA: 0.7 }, energy: -1 }, out: 'You practise in front of a mirror until you can fool yourself, and then you do.', next: '4', wait: 14 },
          { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "You practise in front of a mirror until the mirror can't pick it. The batters don't use a mirror.", next: '4', wait: 14 } ] },
        { t: 'Bowl it less. Let them wait for it', fx: { attr: { CRA: 0.5, MEN: 0.4 }, energy: -1 }, out: "You take four wickets with straight ones while everybody's watching your wrist.", next: '4', wait: 14 },
      ] },
    '3b': { icon: '😵', title: 'It eats the others',
      text: "You've been so busy with the new one that the old one has stopped working. Your stock ball, the ball that you're paid for, has gone somewhere without leaving a note.",
      options: [
        { t: 'Lock the new one in a drawer for a season', fx: { attr: { ACC: 0.8 }, energy: -1 }, out: 'It comes home after about a month, like a cat. Nothing is said.', next: '4', wait: 14 },
        { t: "Keep going. It'll be worth it", roll: [
          { p: 0.5, fx: { attr: { STK: 0.9 } }, out: "It is. One day in the nets they're both there, side by side, as if they'd always got on.", next: '4', wait: 14 },
          { p: 0.5, fx: { form: { bowl: -0.05, n: 2 }, attr: { STK: 0.4 } }, out: "Not this year. You've got half of two good balls.", next: '4', wait: 14 } ] },
      ] }
  } },
  { id: 'st-fingers', who: 'spin', age: [18, 29], cast: { master: { from: 'new' } }, parts: {
    '1': { icon: '🖐️', title: 'Hands like tree roots',
      text: "{master} took six hundred wickets for people who never picked him for anything bigger. He can't close his fingers round a cup now. He's watched you bowl for an hour, and he says you're strangling it.",
      options: [
        { t: 'Ask him to show you', fx: { attr: { ACC: 0.5 } }, out: 'He holds the ball out on his palm, open, like something he\'s feeding to a horse. "There," he says. "Now it wants to go."', next: '2', wait: 8 },
        { t: '"That\'s my best ball you\'re talking about"', roll: [
          { p: 0.7, fx: { form: 1 }, out: 'He just laughs, and writes his address on your sleeve. In pen.', next: '2', wait: 8 },
          { p: 0.3, fx: { form: { bowl: -0.05, n: 1 } }, out: "He shrugs. He tells you which one of them you'll be hit for six off, and when. It's Thursday.", next: '2', wait: 8 } ] },
      ] },
    '2': { icon: '🍵', title: "Tuesdays at {masterLast}'s",
      text: "Every Tuesday, in his kitchen, with an orange. He talks. You hold things. You've not been allowed to bowl one yet. It's been five weeks and you've started to dream about oranges.",
      options: [
        { t: 'Keep turning up', fx: { attr: { CRA: 0.6, MEN: 0.4 } }, out: 'In the sixth week he says, "Go on, then." The orange turns the corner by the fridge.', next: '3a', wait: 12 },
        { t: 'Tell him you need overs, not oranges', fx: { attr: { ACC: 0.4, MEN: -0.2 } }, out: '"Perhaps you do," he says. He finishes the orange himself.', next: '3b', wait: 12 },
      ] },
    '4': { icon: '🏏', title: 'Somebody watching you',
      text: "There's a child on the boundary at the open day, bowling at a rubbish bin. She's strangling it. {master} would have been so happy with that action. He died in the spring. You've an orange in your bag.",
      options: [
        { t: '"Can I show you something?"', fx: { attr: { MEN: 1.1 } }, out: 'You hold it out to her on an open palm. "Now it wants to go," you say.' },
        { t: 'Watch her a bit longer first', fx: { attr: { MEN: 0.8, CRA: 0.3 }, energy: -1 }, out: "An hour, as he'd have done. Then you go and find a pen, and she holds out her sleeve." },
      ] },
    '3a': { icon: '🎥', title: '{masterFirst} on film',
      text: "Someone's found an old reel. Forty seconds, no sound. A young man with straight fingers bowls two balls. {master} has never seen himself bowl. He has asked if you'd watch it with him.",
      options: [
        { t: 'Watch it with him', fx: { attr: { MEN: 0.9 }, energy: -1 }, out: 'He says nothing. He asks for it again. "I strangled that second one," he says.', next: '4', wait: 12 },
        { t: 'Watch it alone first, to learn the grip', fx: { attr: { CRA: 0.7 } }, out: "It's all there in the wrist. When you do show him, he looks at you instead of the film, and he knows.", next: '4', wait: 12 },
      ] },
    '3b': { icon: '🍊', title: 'An orange in the post',
      text: "You haven't been on a Tuesday for a while, and you aren't bowling well. An orange has come in the post, with no letter. Two fingers have pressed it, not hard, across a seam that isn't there.",
      options: [
        { t: "Go round. It's a Tuesday", fx: { attr: { CRA: 0.6, MEN: 0.2, BOWL: 0.2 }, energy: -1 }, out: "He's got the kettle on. He's had it on every Tuesday, it seems.", next: '4', wait: 12 },
        { t: 'Copy the grip and ring to thank him', fx: { attr: { ACC: 0.5 } }, out: '"What orange?" he says. He\'s a dreadful liar.', next: '4', wait: 12 },
      ] }
  } },
  { id: 'st-thumb', who: 'keep', age: [18, 31], cast: { doc: { from: 'new' } }, parts: {
    '1': { icon: '👍', title: 'The thumb goes sideways',
      text: "It is not meant to point that way. {doc} at the hospital has done forty cricketers' hands, and he says keepers are his favourites, because they always try to put it back themselves first. You had.",
      options: [
        { t: 'Let him set it and sit out', fx: { inj: 2, attr: { FIT: 0.4 } }, out: "He tells you his theory of gloves for the whole forty minutes. It's a better theory than most coaches have.", next: '2', wait: 10 },
        { t: 'Tape it and play', roll: [
          { p: 0.6, fx: { attr: { KEEP: -0.3, MEN: 0.6 } }, out: '"Of course you will," he says. He draws a small smiley face on the tape.', next: '2', wait: 10 },
          { p: 0.4, fx: { inj: 1 }, out: '"Of course you will," he says, and rings the hospital, so as to save you the time.', next: '2', wait: 10 } ] },
      ] },
    '2': { icon: '🧤', title: 'The theory of gloves',
      text: "{doc} has rung. He's cut up three pairs of gloves on his kitchen table and sewn them back together. He would like you to try them. He's a surgeon, he says, so the stitching's very good.",
      options: [
        { t: 'Wear them in the nets', roll: [
          { p: 0.6, fx: { attr: { KEEP: 0.7 } }, out: "It's like borrowing somebody else's hands. Younger ones.", next: '3', wait: 12 },
          { p: 0.4, fx: { form: -1 }, out: "It's like borrowing somebody else's hands. He'd like them back, by the look of it.", next: '3', wait: 12 } ] },
        { t: 'They look absurd. Say no nicely', fx: { attr: { KEEP: 0.2 }, energy: 1 }, out: "He's hurt. He sends you a diagram. Then he sends another, in colour.", next: '3', wait: 12 },
      ] },
    '3': { icon: '📏', title: 'Are they legal?',
      text: "An umpire wants a look at your gloves. There's a man from the board as well, with a ruler, and a very old copy of the laws. {doc} is on speakerphone from the middle of somebody's operation.",
      options: [
        { t: 'Hand them over. Let them measure', fx: { attr: { KEEP: 0.5, MEN: 0.4 } }, out: 'They\'re two millimetres inside. {docFirst} says "ha", and then "not you, sister, keep going."', next: '4', wait: 14 },
        { t: "Swap them for the old ones until it's settled", fx: { attr: { KEEP: -0.2 }, bias: 0.3 }, out: 'You drop one that morning. The ruling comes at tea. They were always fine.', next: '4', wait: 14 },
      ] },
    '4': { icon: '🖐️', title: 'Ten fingers',
      text: "{doc} has the X-ray of both your hands up on his light box. Every break's in there, every summer. He says it's like tree rings. He'd like it for his wall, with your name covered up, if you prefer.",
      options: [
        { t: '"Leave the name on"', fx: { attr: { MEN: 0.8 } }, out: 'He hangs it between a famous pianist and a man who catches crocodiles.' },
        { t: 'Ask him which one was the worst', fx: { attr: { MEN: 0.6, KEEP: 0.4 }, energy: -1 }, out: 'He points to it straight away. It\'s the thumb. "You put that back yourself," he says fondly.' },
      ] }
  } },
  { id: 'st-glovesoff', who: 'keep', age: [22, 33], cast: { boy: { from: 'mates', young: true } }, parts: {
    '1': { icon: '🪞', title: 'The other gloves',
      text: "There's a second pair of gloves drying next to yours. They belong to {boy}, who is quick, cheerful and nineteen or so, and who has asked if you'd mind if he stood behind you and did what you do.",
      options: [
        { t: '"Stand closer. You can\'t see from there"', fx: { attr: { KEEP: 0.4, MEN: 0.4 } }, out: "He copies everything, including a twitch that you didn't know you had.", next: '2', wait: 10 },
        { t: '"I would, actually"', fx: { form: 1 }, out: "He goes and does it at the other end, on his own, for two hours. He's rather good.", next: '2b', wait: 10 },
      ] },
    '2': { icon: '🎭', title: 'The twitch',
      text: "The twitch has gone from {boy}'s keeping. He tells you that he worked it out. You only do it to the seamers, just before they let go, and the slips have been using it to time their crouch.",
      options: [
        { t: 'Get rid of it', roll: [
          { p: 0.6, fx: { attr: { KEEP: 0.6 }, energy: -1 }, out: "It's like trying not to blink. First slip complains that he never knows when to start now.", next: ['3', '3g'], wait: 14 },
          { p: 0.4, fx: { form: -1 }, out: "It's like trying not to blink. You blink. It goes for four.", next: ['3', '3g'], wait: 14 } ] },
        { t: "Keep it. It's working", fx: { attr: { MEN: 0.2, KEEP: 0.2 }, energy: -1 }, out: 'The slips take a collection and give you a small trophy. It twitches.', next: ['3', '3g'], wait: 14 },
      ] },
    '3': { icon: '🪜', title: 'The coach has bought you a coffee', is: { boy: 'here' },
      text: 'It was a good coffee, so you knew. {boy} is ready. You could always play as a batter. "Nobody\'s forcing anything," he says, which is what people say with their hand on a lever.',
      options: [
        { t: '"Pick whoever catches better"', fx: { attr: { KEEP: 0.6 }, bias: 0.2 }, out: "They have you two catch in front of everyone. It's a very long afternoon and a very close thing.", next: '4', wait: 14 },
        { t: 'Keep the gloves and bat like a batter', roll: [
          { p: 0.6, fx: { attr: { BAT: 0.7 }, energy: -1 }, out: "You work until you're no trouble to anyone. The coach stops buying you coffee.", next: '4', wait: 14 },
          { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: 'You bat like a batter, for an hour and a half, and you keep like one after lunch.', next: '4', wait: 14 } ] },
      ] },
    '4': { icon: '🧤', title: 'Next to yours',
      text: "Three pairs of gloves are drying on the rail, and one's tiny. {boy} is here with his nephew, who has been told that he can stand behind you, as long as he doesn't ask if you mind.",
      options: [
        { t: '"Closer. You can\'t see from there"', fx: { attr: { MEN: 0.5, KEEP: 0.4 } }, out: "You catch {boyFirst}'s eye over the kid's head. You're both doing the twitch." },
        { t: 'Hand the nephew the golf ball', fx: { attr: { MEN: 0.7, KEEP: 0.3 }, energy: -1 }, out: "He drops it at once, down a grating. It's still down there. You can hear it when it rains." },
      ] },
    '2b': { icon: '🌧️', title: 'Rain, two keepers, one corridor',
      text: 'Washed out. The only space left is a corridor, and {boy} is already in it with a wall and a golf ball. He looks round. "I can go somewhere else," he says.',
      options: [
        { t: 'Take the other end', fx: { attr: { KEEP: 0.6, MEN: 0.4 } }, out: "A hundred and twelve without a drop between you. A cleaner refuses to come past until you've finished.", next: ['3', '3g'], wait: 14 },
        { t: '"No, you stay"', fx: { attr: { MEN: 0.3 }, energy: 1 }, out: "You sit on an upturned bin to watch, just until the kettle boils. It's dark by the time you go.", next: ['3', '3g'], wait: 14 },
      ] },
    '3g': { icon: '🧳', title: '{boyFirst} gets a job elsewhere',
      text: "There wasn't room for two. {boy} has cleared out his corner and gone where there's a gap behind the stumps. He's left you his golf ball. It has a smiley face on it and a great many dents.",
      options: [
        { t: 'Send him the trick with the leg-side take', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "You write it all down. It's four pages, with drawings. You hadn't known you knew that much.", next: '4', wait: 14 },
        { t: 'Put the ball back into the corridor', fx: { attr: { KEEP: 0.5 } }, out: "A hundred and thirteen. A record. There's nobody there to see it.", next: '4', wait: 14 },
      ] }
  } },
  { id: 'st-tworoads', who: 'ar', age: [18, 29], cast: { batc: { from: 'new' }, bowlc: { from: 'new' } }, parts: {
    '1': { icon: '🧭', title: 'Custody of the all-rounder',
      text: '{batc}, the batting coach, wants you at nine. So does {bowlc}, the bowling coach. Each has drawn up a five-year plan, and in both of them the other half of you is a hobby.',
      options: [
        { t: 'Nine till eleven, then eleven till one', fx: { attr: { BAT: 0.4, BOWL: 0.4 }, energy: -2 }, out: 'You fall asleep in the soup.', next: '2', wait: 8 },
        { t: "Bat at nine. You'd rather bat", roll: [
          { p: 0.7, fx: { attr: { BAT: 0.7 } }, out: '{bowlcFirst} sits alone in the far net with a bag of balls, looking like a man at a bus stop.', next: '2a', wait: 8 },
          { p: 0.3, fx: { bias: -0.2 }, out: "{bowlcFirst} doesn't sit alone. He's got the captain with him, and they're both looking at you.", next: '2a', wait: 8 } ] },
        { t: "Bowl at nine. You'd rather bowl", fx: { attr: { BOWL: 0.7 } }, out: '{batcFirst} feeds the machine by himself. You can hear it from there, thunk, thunk.', next: '2a', wait: 8 },
      ] },
    '2': { icon: '🥊', title: 'It comes to a whiteboard',
      text: "{batc} and {bowlc} have had words. Somebody has drawn a line down the middle of a whiteboard, and on it a picture of you, cut neatly in half at the waist. The question's who gets the legs.",
      options: [
        { t: 'Rub the line out and draw up your own week', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.8 }, energy: -1 }, out: "It isn't tidy. You're in the middle of it, though, with both your legs.", next: '3', wait: 12 },
          { p: 0.4, fx: { energy: -2 }, out: "It's got nine days in it. You find that out on the Thursday.", next: '3', wait: 12 } ] },
        { t: 'Get them to dinner and lock the door', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: 'It turns out they played together once. {bowlcFirst} ran {batcFirst} out. It was 1987.', next: '3', wait: 12 },
          { p: 0.4, fx: { bias: -0.2 }, out: "It turns out why they'd stopped playing together. You're there until two, and you've got the key.", next: '3', wait: 12 } ] },
      ] },
    '3': { icon: '📏', title: 'Which one are you?',
      text: 'A magazine is ranking the country\'s all-rounders, and it\'s sent a form with one box to tick. "Batting all-rounder" or "bowling all-rounder". {batc} and {bowlc} are both looking over your shoulder.',
      options: [
        { t: 'Tick both', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, form: 1, energy: -1 }, out: 'They send it back. You tick both again. It goes on for a month.', next: '4', wait: 14 },
        { t: 'Write "yes"', fx: { fame: 1, attr: { MEN: 0.4 } }, out: 'They print it on the cover. Both coaches buy six copies.', next: '4', wait: 14 },
      ] },
    '4': { icon: '⚖️', title: 'A hundred and five',
      text: "A hundred with the bat, and now you're walking off with five wickets as well. {batc} and {bowlc} are at the gate, each with a hand out, each trying not to look at the other.",
      options: [
        { t: 'Shake both at once', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: 'Three men, four arms, one gate. A photographer falls over laughing.' },
        { t: 'Give them the ball and bat, the wrong way round', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: 1, bias: -0.2 }, out: "{bowlcFirst} has the bat over his fireplace. He's told everybody that it was really the legs." },
      ] },
    '2a': { icon: '🎻', title: 'The half you left behind',
      text: "You did as you wanted, and it's going well, and now nobody will throw you the ball, or else send you in before eight. You've got a very good right hand and nothing to clap it with.",
      options: [
        { t: 'Go to the other coach, cap in hand', fx: { attr: { MEN: 0.5, BAT: 0.3, BOWL: 0.3 }, energy: -1 }, out: 'There\'s no "I told you so". He has the net ready. He\'d had it ready all along.', next: '3', wait: 12 },
        { t: 'Become the best in the state at one thing', fx: { attr: { MAIN: 0.5 } }, out: "It's a perfectly good plan. It makes you a little bit sad every time that they call for the other one.", next: '3', wait: 12 },
      ] }
  } },
  { id: 'st-double', who: 'ar', age: [20, 32], cast: { stat: { from: 'new' } }, parts: {
    '1': { icon: '🔢', title: 'A man with a ledger',
      text: "{stat} has kept the state's records by hand for thirty years. He has come down three flights of stairs to tell you that only four men have ever done the double you're heading for.",
      options: [
        { t: 'Ask who they were', fx: { attr: { MEN: 0.5 } }, out: 'He tells you, with their nicknames, their jobs, and what each of them died of.', next: '2', wait: 10 },
        { t: 'Ask not to be told again', fx: { form: 1, energy: -1 }, out: "He nods. He writes something down. You can tell he's written down that you asked.", next: '2', wait: 10 },
      ] },
    '2': { icon: '🕯️', title: 'The third man',
      text: "The third of the four is alive. He's ninety-three, and he's in a home by the sea. {stat} takes him the scorecards every month. He's been following you, {statFirst} says, and he's got a few notes.",
      options: [
        { t: 'Go and see him', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: 'He holds your wrist while he talks. "You\'re falling over on the off drive," he says. He\'s blind.', next: '3', wait: 12 },
          { p: 0.3, fx: { energy: -1 }, out: "He holds your wrist while he talks. He's got sixty years of it, and you're there for forty.", next: '3', wait: 12 } ] },
        { t: 'Write to him', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'The reply is one line. "Too many cutters." It\'s framed now, over the washing machine.', next: '3', wait: 12 },
      ] },
    '3': { icon: '🧮', title: 'Eleven short',
      text: "You're eleven runs and two wickets short, and it's raining. {stat} is at the window with the ledger open. He has filled the pen. You're not supposed to know that he's filled the pen.",
      options: [
        { t: 'Pray for a break in the cloud', roll: [
          { p: 0.5, fx: { attr: { MEN: 0.7 }, form: 1 }, out: 'Forty minutes of sunshine, straight from somewhere. You get the lot, and {statFirst} blots the page.', next: '4', wait: 14 },
          { p: 0.5, fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: 'It rains. "It\'ll keep," {statFirst} says, and puts the cap back on the pen, very carefully.', next: '4', wait: 14 } ] },
        { t: 'Play cards with him instead', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: 1 }, out: 'He cheats. In thirty years nobody had ever thought to ask him to play.', next: '4', wait: 14 },
          { p: 0.3, fx: { energy: -1 }, out: 'He cheats. You owe him eleven dollars and a watch.', next: '4', wait: 14 } ] },
      ] },
    '4': { icon: '📖', title: 'The fifth name',
      text: "{stat} is handing the ledger over to a computer. Before he does he'd like you to sit with him and look at one page. Five names, all in the same handwriting. He's left himself out. He always has.",
      options: [
        { t: 'Write his name at the bottom', fx: { attr: { MEN: 1 }, energy: -1 }, out: '"You can\'t do that," he says, "that\'s a record." He can\'t stop looking at it.' },
        { t: 'Ask him to read you the whole page', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'He does the voices. It takes until dark. The computer can wait.' },
      ] }
  } },
  { id: 'st-deputy', need: 'capt', age: [22, 32], lv: ['shield', 'test'], cast: { dep: { from: 'mates', peer: true } }, parts: {
    '1': { icon: '🅰️', title: 'Your vice-captain disagrees', need: 'capt',
      text: "{dep} thinks you had the wrong field all afternoon. He's told you so, quietly, in the car park, with a diagram on the back of a parking ticket. The trouble is that it's a good diagram.",
      options: [
        { t: '"Next time, tell me at the time"', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'He does. Every ball. You had not quite meant every ball.', next: ['2a', '2x'], wait: 6 },
        { t: '"When you\'re captain you can set it"', roll: [
          { p: 0.6, fx: { form: 1, attr: { MEN: -0.3 } }, out: '"Right you are," he says. He pays the parking fine.', next: ['2b', '2x'], wait: 6 },
          { p: 0.4, fx: { bias: -0.3 }, out: '"Right you are," he says. He doesn\'t say another word about it, or about anything else.', next: ['2b', '2x'], wait: 6 } ] },
      ] },
    '3': { icon: '🌙', title: 'Who should have it next?', need: 'capt',
      text: "You're on the balcony with {dep} when it's quiet. They've asked you to write down one name, in case you were ever hurt, or tired, or sacked. He knows they've asked you. He hasn't said a word about it.",
      options: [
        { t: 'Write his, and tell him', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, bias: 0.2, energy: -1 }, out: 'He goes quite pale. "I only ever wanted to be asked," he says.', next: '4', wait: 14 },
        { t: "Write someone else's, and tell him that too", fx: { attr: { MEN: 0.7 } }, out: 'He looks at the lights for a time. "That\'s who I\'d have put," he says.', next: '4', wait: 14 },
        { t: 'Leave it blank', fx: { energy: 1, attr: { MEN: -0.2 } }, out: 'They ring up to ask if it got lost in the post.', next: '4', wait: 14 },
      ] },
    '4': { icon: '🎟️', title: 'The parking ticket',
      text: "Clearing out a drawer, you find an old parking ticket. On the back are nine crosses and an arrow, in {dep}'s writing. You look at it for a while. He was right about the short leg.",
      options: [
        { t: 'Show it to whoever is in charge today', fx: { attr: { MEN: 0.8 }, form: 1, energy: -1 }, out: 'It works, years late. You send him a photograph of the scorecard, and of the ticket.' },
        { t: 'Add yours, and leave both for the next man', fx: { attr: { MEN: 1 } }, out: "You think he'll need the pair of them." },
      ] },
    '2a': { icon: '🤝', title: 'Two heads', need: 'capt',
      text: "It's the last hour, and {dep} wants the spinner. You want the quick. The bowler's already marking out his run, and eleven men are pretending to do up their laces.",
      options: [
        { t: 'Go with {depFirst}', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.7 }, bias: 0.3 }, out: "Third ball. He doesn't say anything. He just comes past and pulls your cap down over your eyes.", next: ['3', '3x'], wait: 10 },
          { p: 0.4, fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'Three fours in the over. "My fault," he tells the press, before you can get a word out.', next: ['3', '3x'], wait: 10 } ] },
        { t: 'Go with your gut', roll: [
          { p: 0.5, fx: { form: 1, attr: { MEN: 0.4 } }, out: 'It works. {depFirst} says that it was the wrong idea, beautifully executed.', next: ['3', '3x'], wait: 10 },
          { p: 0.5, fx: { form: -1 }, out: "It doesn't. He hands you your jumper without a word, and that's kind of him.", next: ['3', '3x'], wait: 10 } ] },
      ] },
    '2b': { icon: '🗣️', title: 'Meetings after the meeting', need: 'capt',
      text: "There's a second team meeting now. It takes place in {dep}'s room, with tea, and you haven't been asked. You found out about it because the whole corridor smelled of toast.",
      options: [
        { t: "Knock. Ask if there's a spare cup", fx: { attr: { MEN: 0.8 } }, out: "There's a dreadful silence. Then somebody budges up. It's the best meeting that you've been to all year.", next: ['3', '3x'], wait: 10 },
        { t: 'Have it out with him alone', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: '"I was trying to keep them on your side," he says. You believe him by about Wednesday.', next: ['3', '3x'], wait: 10 },
      ] },
    '2x': { icon: '🪙', title: "Somebody else's toss",
      text: 'You aren\'t captain today. Another man has the coin, and you and {dep} are up on the balcony, two retired generals. "He\'ll bat," says {depFirst}. "He shouldn\'t," you both say.',
      options: [
        { t: 'Write it on a ticket and keep it to yourselves', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "You're right by lunch. You eat the evidence.", next: '3x', wait: 10 },
        { t: 'Go down and tell the new man, once', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: 0.2 }, out: 'He listens, which is more than you two used to.', next: '3x', wait: 10 },
          { p: 0.4, fx: { bias: -0.3 }, out: "He listens. Then he tells you, very kindly, that it isn't your job now.", next: '3x', wait: 10 } ] },
      ] },
    '3x': { icon: '🧥', title: 'The jacket on the hook',
      text: 'The captain\'s jacket hangs in the rooms between matches. {dep} has caught you looking at it. "It never fitted either of us," he says. He\'s got a pen out, and the back of an envelope.',
      options: [
        { t: 'Draw up the perfect field with him', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: 1, bias: -0.2 }, out: 'It has thirteen men in it. You refuse to give any of them up.', next: '4', wait: 14 },
        { t: '"Would you have done it better?"', fx: { attr: { MEN: 0.8 } }, out: 'He gives it real thought. "Differently worse," he says.', next: '4', wait: 14 },
      ] }
  } }
]);
