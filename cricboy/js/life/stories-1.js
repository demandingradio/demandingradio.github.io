/* Cricboy storylines, part 1 (see CB.addStories in life.js) */
CB.addStories([
  { id: 'st-rival', lv: ['seconds', 'shield'], age: [17, 22], cast: { foe: { from: 'rivals' } }, parts: {
    '1': { icon: '👀', title: 'The other seventeen-year-old', lv: ['seconds', 'shield'],
      text: 'Everyone at the carnival is talking about {foe}, not you. He is your age, he has your job in the side, and he has just asked if this seat is taken.',
      options: [
        { t: 'Move your bag. Have a proper chat', fx: { attr: { MEN: 0.6 } }, out: 'You swap numbers and the names of every selector you have ever seen with a clipboard.', next: '2a', wait: 14 },
        { t: 'Tell him it is taken', fx: { form: 1, energy: -1 }, out: 'The chair stays empty for an hour. You both notice, and you play like it.', next: '2b', wait: 14 },
        { t: 'Ask how he does it, note everything', fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: 'He answers every question. Halfway through he works out what you are doing, and grins.', next: '2a', wait: 14 },
      ] },
    '3': { icon: '⏳', title: 'Same age, same queue',
      text: 'Someone has printed a list of "ten to watch" from the year you and {foe} came through. Seven of the ten now have ordinary jobs. You two are side by side at the bottom.',
      options: [
        { t: 'Send it to him', fx: { attr: { MEN: 0.5 } }, out: 'He sends back a photo of the clipping on his fridge. He had it already.', next: '4a', wait: 24 },
        { t: 'Pin it inside your locker', fx: { form: 1, attr: { MEN: 0.2 }, energy: -1 }, out: "You look at the seven more than the three. It does what it's there to do.", next: '4b', wait: 24 },
      ] },
    '2a': { icon: '📱', title: 'A message from {foeFirst}',
      text: '{foe} again. He has had a rotten month and wants to know, quite casually, whether you ever think about giving it away.',
      options: [
        { t: 'Ring him instead of typing', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "An hour and ten. Mostly about his nan's caravan. He says he will give it till Christmas.", next: ['3both', '3test', '3'], wait: 26 },
        { t: 'Send the pep talk you were once sent', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.3 } }, out: 'It gets a thumbs up. You hope it was a real one.', next: ['3both', '3test', '3'], wait: 26 },
          { p: 0.4, fx: { attr: { MEN: -0.3 } }, out: "It gets no reply at all. You find out later that he'd had it from nine other people that week.", next: ['3both', '3test', '3'], wait: 26 } ] },
        { t: 'Admit you think about it too', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, form: -1 }, out: "Neither of you had said it out loud. It costs you a night's sleep and is worth it.", next: ['3both', '3test', '3'], wait: 26 },
      ] },
    '2b': { icon: '🔥', title: '{foeLast} remembers the chair',
      text: 'You pass {foe} in the tunnel. "Seat taken?" he says, nodding at the whole empty stand. He has clearly been saving that one for months.',
      options: [
        { t: 'Laugh. It was a good line', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'He was braced for a fight and gets a handshake instead. It visibly spoils his morning.', next: ['3both', '3test', '3'], wait: 26 },
        { t: 'Tell him you will see him out there', roll: [
          { p: 0.55, fx: { form: 1, energy: -1 }, out: 'You do. It is the best contest of the season and nobody else at the ground knows why.', next: ['3both', '3test', '3'], wait: 26 },
          { p: 0.45, fx: { form: -1 }, out: "You do. He gets the better of it, and he's polite about it, which is the worst bit.", next: ['3both', '3test', '3'], wait: 26 } ] },
      ] },
    '3both': { icon: '🧢', title: 'Lockers side by side', is: { foe: 'test' }, lv: ['test'],
      text: 'The Test dressing room has a list of who sits where, and somebody has put you beside {foe}. He is already there, with his bag on your chair. He looks at it, then at you.',
      options: [
        { t: '"Is this seat taken?"', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: 'He laughs so hard that the physio looks in. The bag moves.', next: '4a', wait: 24 },
        { t: 'Move it yourself and unpack', fx: { form: 1, energy: -1 }, out: 'You both unpack in silence, the way you both do everything, very neatly and much too fast.', next: '4b', wait: 24 },
      ] },
    '3test': { icon: '📺', title: '{foeLast} gets there', is: { foe: 'test' },
      text: 'There he is on the television, {foe}, a Test cricketer, chewing his lip exactly as he did at that carnival. The commentators say he came from nowhere. You know the seat number.',
      options: [
        { t: 'Text him before anyone else does', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: '"Told you. Christmas," you write. He replies from the dressing room with one word you can\'t repeat.', next: '4a', wait: 24 },
        { t: 'Turn it off and go to the nets', roll: [
          { p: 0.6, fx: { attr: { MAIN: 0.9 }, energy: -2 }, out: 'You have the indoor centre to yourself. The machine gets everything you had planned to say.', next: '4b', wait: 24 },
          { p: 0.4, fx: { energy: -1, form: -1 }, out: 'You have the indoor centre to yourself, and you can hear the cheering through the wall.', next: '4b', wait: 24 } ] },
        { t: 'Watch every ball and take notes', fx: { attr: { MAIN: 0.4, MEN: 0.3 }, energy: -1 }, out: 'He plays it the way you used to argue about. Annoyingly, he was right.', next: '4a', wait: 24 },
      ] },
    '4a': { icon: '🍻', title: 'The seat, again',
      text: 'Awards night. A crowded table, one chair, and {foe} standing beside it with two drinks. "Is this one taken?" he asks. It has only been most of your lives.',
      options: [
        { t: '"I was keeping it for you"', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, fame: 1 }, out: 'You talk until they stack the chairs. Someone takes a photo, and it ends up on both your walls.' },
        { t: '"Depends. What do you want for that drink?"', roll: [
          { p: 0.65, fx: { attr: { MEN: 0.6 }, form: 1 }, out: 'He wants to know how you got him out that time in the rain. You tell him. You will need a new plan.' },
          { p: 0.35, fx: { energy: -1 }, out: "He names it. It's a bottle nobody has ever finished. You both have a go." } ] },
      ] },
    '4b': { icon: '🧊', title: 'One empty chair',
      text: 'Airport lounge, delayed flight, one chair left, and it is beside {foe}. You have shared a trade for years and hardly ten sentences. He lifts his bag off it before you ask.',
      options: [
        { t: 'Sit down and say sorry about the first one', fx: { attr: { MEN: 1.1 }, energy: -1 }, out: '"I was seventeen," you say. "So was I," he says. The delay turns out to be too short.' },
        { t: 'Sit. Talk about the weather. Get up', fx: { form: 1 }, out: 'It is perfectly civil. Some people you are only ever meant to play against.' },
      ] }
  } },
  { id: 'st-kid', age: [21, 32], lv: ['shield', 'test'], cast: { kid: { from: 'mates', young: true } }, parts: {
    '1': { icon: '🧤', title: 'The kid at the end of the bench', lv: ['shield', 'test'],
      text: "{kid} is new and has not spoken since Tuesday. At lunch you find him in the car park, eating a sandwich in his mum's hatchback with the seat reclined.",
      options: [
        { t: 'Knock on the window with your own lunch', fx: { attr: { MEN: 0.6 } }, out: 'Not a word about cricket. He is very funny, it turns out, once the doors are shut.', next: '2a', wait: 12, set: 'helped' },
        { t: 'Leave him be. Everyone copes somehow', fx: { energy: 1, bias: -0.2 }, out: 'You ate lunch in a toilet cubicle for most of your first season. You turned out all right, more or less.', next: '2b', wait: 12 },
        { t: 'Mention it to the coach', roll: [
          { p: 0.6, fx: { bias: 0.3 }, out: 'There is a "wellbeing chat". The kid now eats in a different car park.', next: '2b', wait: 12 },
          { p: 0.4, fx: { bias: 0.3 }, out: "The coach has a quiet word, and does it well. The kid still won't look at you, though.", next: '2b', wait: 12 } ] },
      ] },
    '3': { icon: '⚖️', title: 'On the edge',
      text: 'Contracts are being settled, and {kid} is the last name on the list or the first one off it. A selector asks you, off the record, what you make of him.',
      options: [
        { t: 'Back him, and mean it', fx: { bias: -0.3, attr: { MEN: 0.3, MAIN: 0.3 } }, out: '"You\'d stake your name on him?" he asks. You just did.', next: ['4has', '4', '4z'], wait: 20, set: 'helped' },
        { t: 'Give a fair answer, warts and all', fx: { bias: 0.3 }, out: 'It is all true. You go over it in the car, and it is still all true.', next: ['4', '4z'], wait: 20 },
      ] },
    '4': { icon: '🪑', title: 'Across the room', is: { kid: 'here' },
      text: 'You have shared a dressing room with {kid} for a fair while now, and he is polite to you, always. He has other people he goes to when things are bad.',
      options: [
        { t: 'Ask him about it', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: '"You never seemed to want company," he says, without any heat. It stays with you longer than a sledge.' },
        { t: 'Do better by the next one', fx: { attr: { MEN: 0.6, MAIN: 0.3 } }, out: 'There is a new boy in the car park this morning. You pick up your sandwich.' },
      ] },
    '2a': { icon: '📓', title: '{kidFirst} has a question',
      text: '{kid} wants to know if you would look at something. It is a notebook. He has written down everything you have said to him, with dates, including the jokes.',
      options: [
        { t: 'Go through it with him, page by page', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: 'About a third of it is good advice. You decide to start taking it yourself.', next: ['3up', '3gone', '3'], wait: 22 },
        { t: 'Tell him to burn it and trust himself', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.7 } }, out: 'He does, in the car park bin, with some ceremony. He makes runs that weekend.', next: ['3up', '3gone', '3'], wait: 22 },
          { p: 0.4, fx: { attr: { MEN: 0.3 }, form: -1 }, out: 'He nods. A week later he is lost, and quietly starts a second notebook.', next: ['3up', '3gone', '3'], wait: 22 } ] },
      ] },
    '2b': { icon: '🌧️', title: '{kidLast} is struggling',
      text: 'Four failures in a row for {kid}, and the whispering has begun. He is on the balcony after stumps, taking the tape off his bats and putting it back on again.',
      options: [
        { t: 'Take him for a walk round the boundary', fx: { attr: { MEN: 0.6 } }, out: "Two laps before he says anything. By the fourth you can't stop him.", next: ['3up', '3gone', '3'], wait: 22, set: 'helped' },
        { t: 'Offer an hour in the nets, now', roll: [
          { p: 0.65, fx: { attr: { MAIN: 0.3 }, energy: -1 }, out: 'The light goes before either of you wants to stop.', next: ['3up', '3gone', '3'], wait: 22, set: 'helped' },
          { p: 0.35, fx: { energy: -1 }, out: "You go until you can't see. He'd have said if his hand hurt, he says, but he hadn't liked to.", next: ['3up', '3gone', '3'], wait: 22, set: 'helped' } ] },
        { t: "Say nothing. It isn't your business", fx: { form: 1, energy: -1 }, out: "True enough. You sleep fine, and he doesn't.", next: ['3up', '3gone', '3'], wait: 22 },
      ] },
    '3up': { icon: '🌱', title: "He isn't a kid any more", is: { kid: ['test', 'team'] },
      text: '{kid} has worked himself into a cricketer. Today he told a nervous newcomer to bring his lunch upstairs, and then looked across the room to see whether you had noticed.',
      options: [
        { t: 'Give him the smallest nod you have', fx: { attr: { MEN: 0.8 } }, out: 'He goes pink. The newcomer is already telling him about his dog.', next: ['4has', '4', '4z'], wait: 20 },
        { t: 'Tease him. Old man {kidLast}!', roll: [
          { p: 0.7, fx: { energy: 1, attr: { MEN: 0.3 } }, out: 'He throws a sock at your head. It is accurate, too.', next: ['4has', '4', '4z'], wait: 20 },
          { p: 0.3, fx: { attr: { MEN: -0.2 } }, out: "He laughs a second late. You'd forgotten how it felt to be the new one, and you'd only just got there.", next: ['4has', '4', '4z'], wait: 20 } ] },
      ] },
    '3gone': { icon: '📦', title: 'An empty locker', is: { kid: 'gone' },
      text: '{kid} is out of the game. No fuss, just a cleared locker with one thing left on the hook, a spare key to the car park gate with your name on a bit of tape.',
      options: [
        { t: 'Ring him tonight', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'He is selling irrigation pumps and says he sleeps like a dog. He asks what you had for lunch.', next: '4out', wait: 16 },
        { t: 'Keep the key. Leave it there', fx: { form: -1, attr: { MEN: 0.4 } }, out: 'You drive out through his gate for a month before you work out why it bothers you.', next: '4out', wait: 16 },
      ] },
    '4has': { icon: '📓', title: 'The notebook, volume six', has: 'helped', is: { kid: 'playing' },
      text: '{kid} gives a talk at the academy. You slip in at the back. He opens a very old notebook and reads out a joke you told him in a hatchback. It gets a bigger laugh than you did.',
      options: [
        { t: 'Heckle him about the timing', fx: { attr: { MEN: 1 }, fame: 1, energy: -1 }, out: 'He introduces you. Twelve teenagers write that down as well.' },
        { t: 'Leave before he sees you', fx: { attr: { MEN: 0.6, MAIN: 0.4 } }, out: 'Best thing you ever heard about yourself, and you had to stand behind a door to hear it.' },
      ] },
    '4z': { icon: '🗞️', title: 'A line in the paper',
      text: 'There is an interview with {kid}. Asked who helped him when he was starting out, he thinks about it and names a bus driver. The bus driver was very good, in fairness.',
      options: [
        { t: 'Ask around about who is lonely now', fx: { attr: { MEN: 0.8 } }, out: 'Two names, straight away. Both eat in their cars. You start with the nearer one.' },
        { t: 'Send him a note. The driver earned it', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1, energy: -1 }, out: '"You weren\'t so bad," he writes back. That\'s about a six out of ten.' },
      ] },
    '4out': { icon: '📞', title: '{kidFirst} from irrigation',
      text: '{kid} turns up at the ground in a company polo shirt, with tickets he paid for himself. He has brought his boss and has clearly been telling stories.',
      options: [
        { t: 'Take them both into the rooms', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: 'His boss sits in a real dressing room, speechless. {kidFirst} shows him where the good biscuits are.' },
        { t: 'Hand him a bat. Throwdowns, now', roll: [
          { p: 0.65, fx: { attr: { MEN: 0.5 }, energy: 1 }, out: 'He still has lovely hands. Neither of you says so.' },
          { p: 0.35, fx: { energy: -1 }, out: "He still has lovely hands. You don't, by the fortieth. He has to drive you home." } ] },
      ] }
  } },
  { id: 'st-oldhand', age: [18, 27], lv: ['shield', 'seconds'], cast: { vet: { from: 'mates', old: true } }, parts: {
    '1': { icon: '🧓', title: 'The seat by the window', lv: ['shield', 'seconds'],
      text: '{vet} has had the window seat on the bus since before you could shave. Today he pats the one beside it. "Sit," he says. "You talk too much to those boys at the back."',
      options: [
        { t: 'Sit, and shut up for three hundred kilometres', fx: { attr: { MAIN: 0.7 } }, out: 'He names every bowler who ever worked him out, and how long each took. It is a long list, and he is proud of it.', next: '2', wait: 12 },
        { t: "Back row. It's trivia night", roll: [
          { p: 0.6, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: 1 }, out: "You win trivia. He looks out of the window the whole way, which is what it's for.", next: '2x', wait: 12 },
          { p: 0.4, fx: { energy: -1 }, out: 'You come last at trivia. The last question had been about him.', next: '2x', wait: 12 } ] },
      ] },
    '2': { icon: '🩹', title: 'What the strapping hides',
      text: 'You catch {vet} in the medical room before anyone is in, taping a shoulder that is plainly finished. He puts a finger to his lips. The coach will be here in ten minutes.',
      options: [
        { t: 'Hold the end of the tape', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: 'He gets through the day. You field two metres closer to him, for the throws.', next: ['3', '3g'], wait: 12 },
        { t: 'Tell him he has to say something', fx: { attr: { MEN: 0.6 } }, out: '"Next week," he says. It takes him three. He thanks you for it, stiffly.', next: ['3', '3g'], wait: 12 },
        { t: 'Tell the coach yourself', roll: [
          { p: 0.6, fx: { bias: 0.5, attr: { MEN: -0.3 } }, out: 'You were right, medically. The seat on the bus has his bag on it.', next: ['3x', '3g'], wait: 12 },
          { p: 0.4, fx: { bias: 0.3, attr: { MEN: -0.3 } }, out: "The coach says he'd known for weeks. So it was only you who'd told on anybody.", next: ['3x', '3g'], wait: 12 } ] },
      ] },
    '3': { icon: '🌇', title: 'His last summer', is: { vet: 'playing' },
      text: "It hasn't been announced, but {vet} is giving things away. A cap to the masseur, his pads to a net bowler. He stops at your locker holding a very old bat.",
      options: [
        { t: '"I can\'t take that"', fx: { attr: { MEN: 0.7 } }, out: '"You can carry it, then," he says, and you carry it to the car. He forgets to take it back.', next: '4', wait: 18 },
        { t: 'Take it, and ask him who made it', fx: { attr: { MEN: 0.4, MAIN: 0.4 }, energy: -1 }, out: "There's a forty-minute story in that bat. The bus waits, for once.", next: '4', wait: 18 },
      ] },
    '4': { icon: '🎓', title: 'Someone sits down',
      text: 'A teenager gets on the bus with his headphones round his neck and looks for a seat. He looks at the one beside you. You can hear {vet} as plain as if he were on board.',
      options: [
        { t: '"Sit. You talk too much."', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: 'You do three hundred kilometres on the bowlers who worked you out. It is a long list. You are proud of it.' },
        { t: 'Offer him the window', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: 1 }, out: "He is asleep before the ring road. Not everyone wants it on the first day. You didn't." },
          { p: 0.3, fx: { attr: { MEN: 0.3 }, energy: -1 }, out: "He'd like to know what every hill's called. You're up till Goulburn." } ] },
        { t: 'Send {vetFirst} a photo of the empty seat', fx: { attr: { MEN: 0.6 }, fame: 1, energy: -1 }, out: 'He posts it with one word, "Vacant". By stumps, four old teammates have applied for it.' },
      ] },
    '2x': { icon: '🚌', title: 'The bag on the seat',
      text: 'A newer boy sits beside {vet} now and gets off the bus each time looking as if he has been let in on something. You did have first refusal.',
      options: [
        { t: 'Ask {vetFirst} for an hour anyway', fx: { attr: { MAIN: 0.5 }, energy: -1 }, out: '"Trivia finished, has it?" he says. Then he gives you two.', next: ['3', '3g'], wait: 12 },
        { t: 'Pump the new boy for the good bits', fx: { attr: { MAIN: 0.3 } }, out: 'You get it second-hand and slightly wrong, like most cricket wisdom.', next: ['3x', '3g'], wait: 12 },
      ] },
    '3x': { icon: '🪟', title: 'The window seat is free', is: { vet: 'playing' },
      text: '{vet} has moved up to the front with the coaches, for the legroom, he says. Nobody has taken his seat. The whole bus is pretending not to look at it.',
      options: [
        { t: 'Take it', fx: { form: 1, attr: { MEN: 0.3 }, energy: -1 }, out: 'The view is of the freight line and the backs of houses. He could have mentioned that.', next: '4', wait: 18 },
        { t: 'Leave it one more trip', fx: { attr: { MEN: 0.6 } }, out: '{vetFirst} turns round once, sees it empty, and turns back. That was worth a stiff neck.', next: '4', wait: 18 },
      ] },
    '3g': { icon: '🌇', title: 'The window seat',
      text: '{vet} has retired, and he did it by text message. The bus is loading and his seat is empty. The boys have gone unusually quiet around it.',
      options: [
        { t: 'Take it', fx: { form: 1, attr: { MEN: 0.3 }, energy: -1 }, out: 'The view is of the freight line and the backs of houses. He could have mentioned that.', next: '4', wait: 18 },
        { t: 'Ring him from the bus', fx: { attr: { MEN: 0.8 } }, out: 'He is mowing. He turns the mower off for you, which you gather is a big thing.', next: '4', wait: 18 },
      ] }
  } },
  { id: 'st-house', age: [18, 24], lv: ['seconds', 'shield'], cast: { pal: { from: 'mates', peer: true } }, parts: {
    '1': { icon: '🏚️', title: 'Two bedrooms, one fridge', lv: ['seconds', 'shield'],
      text: '{pal} has found a flat. It has a view of a wall, a smell nobody can explain, and rent you can just afford between you. He already has a couch in the back of a ute.',
      options: [
        { t: 'Sign. How bad can he be?', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'He labels his eggs, individually. You find this out on the first morning.', next: '2', wait: 10 },
          { p: 0.3, fx: { energy: -1 }, out: "He sings. He does it at half past five, and it's the same three lines.", next: '2', wait: 10 } ] },
        { t: 'Sign, but write house rules first', fx: { attr: { MEN: 0.3 }, energy: -1 }, out: 'Rule four covers bats in the shower. It is broken by the Wednesday.', next: '2', wait: 10 },
      ] },
    '2': { icon: '🧾', title: 'The electricity bill',
      text: 'The bill is enormous. {pal} has been running a heater in the wardrobe to dry his gloves, since June, and has only now thought to mention it.',
      options: [
        { t: 'Pay half and laugh about it', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: 'He buys you a pot plant by way of apology. It is dead inside a week. You keep the pot.', next: ['3a', '3t'], wait: 14 },
        { t: 'Make him pay the lot', roll: [
          { p: 0.5, fx: { energy: 1 }, out: 'He pays, in coins, over eleven weeks. It becomes a sort of ceremony.', next: ['3a', '3t'], wait: 14 },
          { p: 0.5, fx: { form: -1 }, out: 'He goes silent and labels the milk as well. The flat gets very small.', next: '3b', wait: 14 } ] },
      ] },
    '4': { icon: '🤵', title: 'Something to ask you',
      text: '{pal} rings at a strange hour. He is getting married, and he wants you up the front. "You know the worst of me," he says. "I dried gloves in a wardrobe."',
      options: [
        { t: 'Say yes. Start on the speech', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: 'The eggs get the biggest laugh. His mother-in-law asks for the story twice more.' },
        { t: 'Yes, on condition there is no speech', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'You stand there like a sightscreen and hand over the ring on cue. He says it was perfect.' },
          { p: 0.3, fx: { fame: 1, energy: -1 }, out: '"No speech," he agrees. Then he hands you the microphone.' } ] },
      ] },
    '3a': { icon: '🎲', title: 'One spot, two tenants', lv: ['seconds', 'shield'], is: { pal: 'here' },
      text: "There is one place left in Saturday's side. It is yours or {pal}'s, and you are both at the kitchen table at 7 pm pretending to read. Both phones are face up next to the sauce.",
      options: [
        { t: 'Turn both phones off till morning', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.8 } }, out: 'You cook something ambitious and burn it. Whoever got it, you were both all right by dessert.', next: '4', wait: 26 },
          { p: 0.4, fx: { energy: -1 }, out: "You cook something ambitious. The fire brigade are very decent about it, and one of them's read the team out.", next: '4', wait: 26 } ] },
        { t: 'Read yours the second it lights up', fx: { form: 1, energy: -1 }, out: '"Well?" he says. You tell him. He gets up and does your washing-up, which nearly finishes you.', next: '4', wait: 26 },
      ] },
    '3t': { icon: '🔑', title: 'Home, more or less',
      text: "You let yourself in after a month on the road. {pal} has hung your washing out, fed something that isn't your cat, and gone to bed with the television on. The smell is still there.",
      options: [
        { t: 'Cook a proper breakfast for two', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "He talks until eleven. You hadn't noticed how quiet hotels are.", next: '4', wait: 26 },
        { t: 'Find out, finally, what the smell is', roll: [
          { p: 0.4, fx: { attr: { MEN: 0.8 } }, out: 'Behind the oven is a sock, holding half a barramundi. It was there before either of you. You burn it with honours.', next: '4', wait: 26 },
          { p: 0.6, fx: { energy: -1, attr: { MEN: 0.3 } }, out: 'You take up the carpet, two skirting boards and a cupboard. Nothing. {palFirst} calls it the third flatmate.', next: '4', wait: 26 } ] },
      ] },
    '3b': { icon: '📦', title: '{palFirst} moves out',
      text: 'A note under your door. {pal} has gone to live with his cousin, has taken the couch, and has left you the smell. "Nothing personal," it says, which it wouldn\'t need to if it were true.',
      options: [
        { t: 'Drive round with the pot plant', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: 'He opens the door holding a fork. "I was a shocker," he says. "The eggs," you agree.', next: '4', wait: 26 },
        { t: 'Get a new flatmate and a new couch', fx: { form: 1 }, out: "He's an accountant. He is so quiet that you ring the bell to check he's home.", next: '4x', wait: 26 },
      ] },
    '4x': { icon: '🧾', title: 'A bill in the post',
      text: 'An envelope from {pal}, whom you haven\'t really spoken to for years. In it are a photocopy of that old power bill, a cheque for your half and the words "with interest".',
      options: [
        { t: 'Bank it and write back', fx: { attr: { MEN: 0.9 } }, out: 'You send him a pot plant. A photo of it, already dying, comes by return.' },
        { t: 'Frame the cheque', fx: { attr: { MEN: 0.5 }, energy: 1, bias: -0.2 }, out: "It hangs in the hall. Visitors think it's match fees. In a way it is." },
      ] }
  } },
  { id: 'st-runout', who: 'bat', lv: ['shield', 'seconds', 'test'], age: [19, 27], cast: { pard: { from: 'mates', peer: true } }, parts: {
    '1': { icon: '🏃', title: 'Yes. No. Sorry',
      text: '{pard} was on 91. You said yes, and he trusted you, and there was never a run in it. He goes past you without slowing down. You still have most of a session to bat.',
      options: [
        { t: 'Bat like you owe him nine', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.2, BAT: 0.2 }, form: { bat: -0.05, n: 1 } }, out: 'You add forty before you play a shot for pleasure.', next: '2a', wait: 6 },
          { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: 'You bat like you owe him nine. You get him seven.', next: '2a', wait: 6 } ] },
        { t: "Give yours away as well. Fair's fair", fx: { attr: { MEN: -0.4 }, form: { bat: 0.06, n: 1 } }, out: 'You sit there with your pads on. "So now we\'ve lost two," he says at last.', next: '2b', wait: 6 },
      ] },
    '4': { icon: '🔢', title: 'The number nine',
      text: 'A parcel arrives from {pard}. It is an old bat handle, sawn off, with nine little marks cut into the rubber and a line drawn through every one.',
      options: [
        { t: "Put it where you'll see it", fx: { attr: { MEN: 1 } }, out: 'People ask. You tell it against yourself, and each year he is on a slightly bigger score.' },
        { t: 'Send it back with a tenth', fx: { attr: { MEN: 0.6 }, form: { bat: -0.05, n: 1 }, energy: -1 }, out: '"Interest," you write. It comes and goes between you for years, getting shorter.' },
      ] },
    '2a': { icon: '🍺', title: 'Nine runs',
      text: '{pard} hasn\'t mentioned it. Everybody else has. Someone has written "9" on your locker in shaving foam, and he is standing beside you while you both look at it.',
      options: [
        { t: '"I\'ll get them back for you"', fx: { attr: { MEN: 0.6 } }, out: '"You will too," he says. He starts keeping the count on his bat handle.', next: ['3a', '3b'], wait: 10 },
        { t: 'Wipe it off and say nothing', fx: { form: -1 }, out: 'It comes off, mostly. In certain light you can still read it.', next: '3b', wait: 10 },
      ] },
    '2b': { icon: '🧾', title: 'A long drive home',
      text: "You and {pard} are the last two at the ground, and his car won't start. It is ninety minutes to his place. The radio is broken in yours.",
      options: [
        { t: 'Offer the lift', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: 'Seventy minutes of nothing. Then he says, "It was my call." It wasn\'t. You let him have it.', next: ['3a', '3b'], wait: 10 },
        { t: 'Ring him a tow truck', fx: { energy: 1, bias: -0.2 }, out: 'He waves you off politely from the gutter. You see him in the mirror for a long time.', next: '3b', wait: 10 },
      ] },
    '3a': { icon: '🏏', title: 'In together again', is: { pard: 'playing' },
      text: "Of course it's {pard} at the other end. Of course he is on 91. He pushes one into the covers, looks up, and there is a run in it for one of you, if you are quick.",
      options: [
        { t: 'Go. Run to the danger end', roll: [
          { p: 0.75, fx: { attr: { MEN: 0.5, BAT: 0.4 }, form: { bat: -0.05, n: 1 } }, out: 'You dive and eat a lot of turf. He gets his hundred and comes looking for you before he takes his helmet off.', next: '4', wait: 12 },
          { p: 0.25, fx: { form: { bat: 0.06, n: 1 }, attr: { MEN: 0.3, BAT: 0.2 } }, out: 'You are out by a foot, on your face. He is laughing too much to face the next ball.', next: '4', wait: 12 } ] },
        { t: 'Send him back. Not again', fx: { attr: { MEN: 0.3 } }, out: '"Good call," he says, and means it. He\'s bowled next over for 91. Neither of you speaks at tea.', next: '4', wait: 12 },
      ] },
    '3b': { icon: '🌡️', title: 'A second man involved',
      text: "The team has quietly stopped putting you and {pard} in the same warm-up group. A young batter has asked if it's safe to run with you. He was not being rude. He wanted to know.",
      options: [
        { t: 'Do a running clinic. Use yourself as the warning', fx: { attr: { BAT: 0.5, MEN: 0.4 } }, out: 'You show them the footage, three times, slowly. {pardLast} watches from the back with his arms folded.', next: '4', wait: 12 },
        { t: 'Call louder, sooner and simpler', roll: [
          { p: 0.6, fx: { attr: { BAT: 0.7 }, energy: -1 }, out: 'Yes. No. Wait. You practise on your poor partner in the supermarket.', next: '4', wait: 12 },
          { p: 0.4, fx: { form: -1 }, out: '"Yes. No. Wait," you say. It\'s in that order, and all in one go.', next: '4', wait: 12 } ] },
      ] }
  } },
  { id: 'st-sledge', lv: ['shield', 'test'], age: [20, 27], cast: { mouth: { from: 'rivals' } }, parts: {
    '1': { icon: '🗯️', title: 'What {mouthLast} said', lv: ['shield', 'test'],
      text: "In among the usual rubbish, {mouth} says something about your family. He can't have known what sort of week they have had. He sees your face and stops, a second too late.",
      options: [
        { t: 'Tell the umpire exactly what was said', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: -0.3 }, out: 'There is a hearing, in a room with a jug of water. He gets a fine. You get some looks.', next: '2a', wait: 14 },
        { t: 'Say nothing. Remember it', roll: [
          { p: 0.6, fx: { form: 1, attr: { MEN: -0.3 } }, out: 'You play with a cold clear head for two days, and grind your teeth for a fortnight.', next: '2b', wait: 14 },
          { p: 0.4, fx: { form: -1, energy: -1 }, out: "It goes round and round. You're out to a half-volley, thinking of a very good reply.", next: '2b', wait: 14 } ] },
        { t: 'Tell him, quietly, at drinks', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: 'He goes grey. "Mate," he says. He doesn\'t open his mouth again until stumps.', next: '2b', wait: 14 },
      ] },
    '3': { icon: '🚑', title: '{mouthLast} goes down',
      text: "He hits the fence chasing one and doesn't get up. For a while nobody can see much. You are the closest person to {mouth}, by some way.",
      options: [
        { t: 'Run', fx: { attr: { MEN: 0.8 } }, out: 'He is winded and swearing, which is wonderful to hear. You hold his hand up for the stretcher that he then refuses.', next: '4', wait: 16 },
        { t: 'Wave the medics on and give him air', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: 1, bias: -0.2 }, out: "It's the right thing. He says later that yours were the boots he could see.", next: '4', wait: 16 },
      ] },
    '4': { icon: '🥃', title: 'After stumps',
      text: '{mouth} is in your doorway with two cans. "My old man heard that thing I said, on the stump mic," he says. "He didn\'t speak to me for a month. I never told you that."',
      options: [
        { t: 'Pull up a bag for him', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: 'It turns out both your families had a hard year. You end up on the subject of dogs.' },
        { t: 'Take the can. Leave it there', fx: { attr: { MEN: 0.6 }, form: 1, energy: -1 }, out: 'You chink them, once. Some things end with a chink.' },
      ] },
    '2a': { icon: '✉️', title: 'A letter through the board',
      text: 'The letter {mouth} was ordered to write has arrived. It is four lines long and has plainly been through a lawyer. Underneath, in biro, somebody has added, "I am, though."',
      options: [
        { t: 'Write back in biro', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: 'You keep it to a line. He keeps it too, as you find out later.', next: '3', wait: 16 },
        { t: 'File it and forget it', fx: { attr: { MEN: 0.3 } }, out: 'Filed, at any rate.', next: '3x', wait: 16 },
      ] },
    '2b': { icon: '🥶', title: 'The handshake line',
      text: 'Next meeting. {mouth} is third in the handshake line, and each of you has worked out where the other one is standing. There are about four seconds left.',
      options: [
        { t: 'Shake it. Look at him', fx: { attr: { MEN: 0.7 } }, out: 'He holds on a beat longer than he needs to. Nothing is said, which from him is a speech.', next: '3', wait: 16 },
        { t: 'Do your bootlace up', roll: [
          { p: 0.7, fx: { form: 1 }, out: 'It is a very thorough knot. The cameras have it from two angles.', next: '3x', wait: 16 },
          { p: 0.3, fx: { bias: -0.2 }, out: "It's a very thorough knot. You've tied both of them together.", next: '3x', wait: 16 } ] },
      ] },
    '3x': { icon: '🎙️', title: '"Bad blood", they are calling it',
      text: 'The broadcaster has made a little film about you and {mouth}. It has thunder in it. They would love a line from you to finish on.',
      options: [
        { t: 'Give them a good one', roll: [
          { p: 0.6, fx: { fame: 1, form: 1 }, out: 'It goes everywhere. His reply is better, which is irritating.', next: '4x', wait: 16 },
          { p: 0.4, fx: { fame: -1 }, out: "It goes everywhere. It's your mum who rings.", next: '4x', wait: 16 } ] },
        { t: '"He\'s a good cricketer. That\'s it"', fx: { attr: { MEN: 0.6 } }, out: 'They use the thunder again instead.', next: '4', wait: 16 },
      ] },
    '4x': { icon: '⛈️', title: 'Thunder, part two',
      text: 'Years on, a stranger at a barbecue wants to know if you and {mouthLast} really hate each other. His eyes are shining. He can do the voice-over.',
      options: [
        { t: 'Tell him the dull truth', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: '"He said a rotten thing and I never let it go," you say. It sounds small out loud. You ring him that night.' },
        { t: '"Worse than you\'ve heard"', fx: { fame: 1, attr: { MEN: -0.3 } }, out: 'You make his weekend. On the drive home you try to recall what was said, and can only get most of it.' },
      ] }
  } },
  { id: 'st-job', lv: ['seconds', 'shield'], age: [19, 31], cast: { twin: { from: 'mates', peer: true } }, parts: {
    '1': { icon: '♟️', title: 'Two men, one job', lv: ['seconds', 'shield'],
      text: 'The coach thinks there is room for you or {twin} in the long run, and not for both. He has told each of you separately. You were next to each other in the queue for his office.',
      options: [
        { t: 'Compare notes with {twinFirst} at once', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: 'Same speech, word for word, down to the pat on the shoulder. You are almost offended.', next: '2', wait: 10 },
        { t: 'Keep it to yourself and train harder', roll: [
          { p: 0.7, fx: { attr: { MAIN: 0.7 }, energy: -1 }, out: 'So does he. You keep meeting at the gym at five in the morning and saying you were just passing.', next: '2b', wait: 10 },
          { p: 0.3, fx: { inj: 1 }, out: 'So does he. You meet at the gym at five, on the same machine, and neither of you will get off.', next: '2b', wait: 10 } ] },
      ] },
    '2': { icon: '🤝', title: 'The pact',
      text: '{twin} has a plan. Each of you will tell the other everything the coaches say, and train together, so that whoever wins it was at least pushed by someone decent.',
      options: [
        { t: 'Shake on it', fx: { attr: { MAIN: 0.6, MEN: 0.3 }, energy: -1 }, out: 'You have never worked harder or laughed as much doing it.', next: ['3w', '3'], wait: 14 },
        { t: 'Agree, but hold a few things back', fx: { attr: { MAIN: 0.4, MEN: -0.3 } }, out: 'It turns out he was doing the same. You both held back the same thing.', next: ['3w', '3'], wait: 14 },
      ] },
    '3': { icon: '📋', title: "It's him, for now",
      text: 'The job has gone to {twin}. You heard it from the coach, then from him, then from your mum. He is standing there with your spare gloves in his hand, wanting to know if he can borrow them.',
      options: [
        { t: 'Lend him the good pair', fx: { attr: { MEN: 0.9 } }, out: '"I\'ll give them back when you take it off me," he says. He sounds as though he expects it.', next: '4', wait: 16 },
        { t: 'Lend him the other pair', roll: [
          { p: 0.7, fx: { form: 1 }, out: 'They have a hole. He plays in them all summer and never mentions it.', next: '4', wait: 16 },
          { p: 0.3, fx: { bias: -0.2 }, out: 'He makes a hundred in them, or he gets six wickets. "Nice and airy," he tells the paper.', next: '4', wait: 16 } ] },
      ] },
    '4': { icon: '☎️', title: "Coach's office, again",
      text: 'A new coach, the same office, and two nervous young men in the queue outside who both want your ear. The coach asks how you and {twinLast} ever managed it.',
      options: [
        { t: 'Tell them all about the rower', fx: { attr: { MEN: 0.8 } }, out: 'At five the next morning there are three of you at the gym. You are easily the slowest.' },
        { t: 'Ring {twinFirst} and put him on speaker', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, fame: 1, energy: -1 }, out: 'He tells them you snore. Then he tells them the rest of it, and nobody in there is laughing.' },
      ] },
    '2b': { icon: '🕔', title: 'Five in the morning',
      text: "The gym again. {twin} is already on the rower. He looks at the clock, then at you, and says that this is stupid and he hasn't slept properly since March.",
      options: [
        { t: '"Same time tomorrow, but we do it together"', fx: { attr: { MAIN: 0.5, MEN: 0.4 } }, out: 'The rowing gets faster, and there is now breakfast afterwards.', next: ['3w', '3'], wait: 14 },
        { t: 'Get on the next rower and say nothing', roll: [
          { p: 0.6, fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: 'Forty silent minutes. He beats you by six metres, and you dream about it.', next: ['3w', '3'], wait: 14 },
          { p: 0.4, fx: { energy: -2 }, out: "Forty minutes become ninety. You're carried out by the same two people.", next: ['3w', '3'], wait: 14 } ] },
      ] },
    '3w': { icon: '📋', title: "It's you", lv: ['shield', 'test'],
      text: "You have made the job yours, and {twin} knows it. He is the first one across the room. He has his good face on, and it's holding up pretty well.",
      options: [
        { t: 'Say what he did to get you here', fx: { attr: { MEN: 0.9 } }, out: 'You say it to the whole room, by accident, because it has gone quiet.', next: '4', wait: 16 },
        { t: "Keep it light. He'll hate a fuss", fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: 1, bias: -0.2 }, out: 'He gives you a dead arm by way of thanks.', next: '4', wait: 16 },
      ] }
  } },
  { id: 'st-brother', age: [18, 27], cast: { bro: { from: 'kin' } }, parts: {
    '1': { icon: '👦', title: '{broFirst} wants to bowl',
      text: 'Your little brother {broFirst} is fifteen, all elbows, and quicker than he has any right to be. He has asked you to be honest. Your parents, behind him, are shaking their heads at you.',
      options: [
        { t: '"You\'re good. Get a coach, and it won\'t be me"', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'He sulks for a day and gets a coach. He tells the coach everything you do wrong.', next: '2a', wait: 18 },
        { t: 'Coach him yourself', roll: [
          { p: 0.6, fx: { attr: { MAIN: 0.4 }, energy: -1 }, out: 'Every Sunday, in the driveway. The letterbox is off its post by the end of the month.', next: '2a', wait: 18 },
          { p: 0.4, fx: { energy: -1 }, out: 'Every Sunday, in the driveway. By the third one, neither of you is speaking to the other or the letterbox.', next: '2a', wait: 18 } ] },
        { t: 'Tell him to finish school first', fx: { energy: 1, bias: -0.2 }, out: 'He says he can do both. You said the same to your own father, using the same words.', next: '2b', wait: 18 },
      ] },
    '2a': { icon: '📏', title: 'A selector asks about {broFirst}',
      text: 'The under-19s want {bro}. The man on the phone wonders, just between you, if he is "as good as the name". He is after something you have never had to give before.',
      options: [
        { t: '"Better. Watch him, not me"', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: 'Your brother finds out you said so, and is unbearable about it.', next: '3a', wait: 22 },
          { p: 0.4, fx: { bias: -0.3 }, out: '"We will," says the selector, "but we\'d also been watching you."', next: '3a', wait: 22 } ] },
        { t: '"Judge him on his figures"', fx: { attr: { MEN: 0.3 }, bias: 0.2 }, out: "They do. The figures are good. He had hoped that you'd said more.", next: '3a', wait: 22 },
      ] },
    '2b': { icon: '🧱', title: '{broFirst} is working',
      text: "He took your advice. {bro} is a second-year bricklayer who bowls for the local club on Saturdays, off eleven paces, and hits people's gloves. He says he is happy. He might even be.",
      options: [
        { t: 'Turn up on Saturday to watch', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: "He takes four, and pretends that he hadn't seen your car.", next: '3b', wait: 22 },
        { t: 'Get him a trial with the state', fx: { bias: -0.2, attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'He goes, he bowls well, and he is back on site on the Monday. "Nice lunch," he reports.', next: '3b', wait: 22 },
      ] },
    '3a': { icon: '🩻', title: 'Bad news from the scan',
      text: "{broFirst} has a stress fracture, a bad one, and he is staring at the ceiling of his old bedroom. He would like to hear from you that it will be all right. You aren't a doctor.",
      options: [
        { t: 'Tell him about your worst year', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'You had never told him the half of it. He asks for the bit about the car park again.', next: '4a', wait: 24 },
        { t: 'Find him the best specialist in the country', fx: { energy: -1, attr: { MEN: 0.4 } }, out: 'A long drive with a pillow under him. The specialist says eleven months and no arguing.', next: '4a', wait: 24 },
        { t: '"Maybe it\'s time to think about uni"', fx: { attr: { MEN: -0.2 }, form: -1 }, out: 'It was meant kindly. He turns to the wall.', next: '4c', wait: 24 },
      ] },
    '3b': { icon: '🏆', title: 'Local grand final',
      text: '{bro} is bowling the last over of the grand final on a paddock with a drain across it. You are on the bank with your parents. Nine to win, and he has just looked over at you.',
      options: [
        { t: 'Hold up one finger. One ball at a time', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'He hits the stumps with the fifth. Two hundred people run over you to get to him.', next: '4b', wait: 24 },
        { t: "Look away. You can't bear it", fx: { energy: -1, attr: { MEN: 0.4 } }, out: "You hear it instead. It's a very good noise.", next: '4b', wait: 24 },
      ] },
    '4a': { icon: '🧢', title: '{broFirst} gets a game',
      text: "The phone goes at breakfast. {bro} has been picked to make his first-class debut, for another state, and he would like to know what time you'll be there to carry his bag.",
      options: [
        { t: 'Carry it', fx: { attr: { MEN: 1.1 }, fame: 1, energy: -1 }, out: 'You carry it from the car to the rope. He takes it off you there, very gently.' },
        { t: 'Send him the old letterbox', fx: { attr: { MEN: 0.8 } }, out: 'It stands in his locker all week with the dents facing out. He writes your address on it.' },
      ] },
    '4b': { icon: '🧱', title: 'The wall',
      text: "{broFirst} has built your parents a front wall. It is dead straight, and there's a single red brick in it at the height of a good length ball. He wants to know if you can still hit it.",
      options: [
        { t: 'Six balls each, loser cooks', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: 1 }, out: 'He gets four out of six. You get a burn from the barbecue.' },
          { p: 0.4, fx: { inj: 1 }, out: 'He gets four out of six. The fifth gets you.' } ] },
        { t: "Tell him it's the best thing you two have made", fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: 'He scratches at the mortar for a bit. "Yeah," he says. "It\'s not bad, eh?"' },
      ] },
    '4c': { icon: '🎓', title: '{broFirst} in a gown',
      text: 'Your brother is graduating, and he finished top. At the lunch he raises a glass to you. "He told me to give up," he says to everybody. He is smiling, more or less.',
      options: [
        { t: 'Say sorry, properly, by the car', fx: { attr: { MEN: 0.9 } }, out: '"I was good, though," he says. "You were better than me," you tell him. You both have a bit of a moment.' },
        { t: 'Raise yours back. It worked out', fx: { attr: { MEN: 0.2 }, energy: 1, bias: -0.2 }, out: 'It did work out. You go home the long way.' },
      ] }
  } },
  { id: 'st-farm', age: [18, 30], cast: { neigh: { from: 'new' } }, parts: {
    '1': { icon: '🌾', title: 'The dry year',
      text: "Your uncle's place hasn't had proper rain since you last had a haircut that suited you. He hasn't asked for help. His neighbour, {neigh}, has rung you to say that he won't ask.",
      options: [
        { t: 'Go up for four days and cart feed', roll: [
          { p: 0.65, fx: { attr: { FIT: 0.6 }, energy: -2 }, out: "You come back with a farmer's tan and a new respect for gates.", next: '2a', wait: 12 },
          { p: 0.35, fx: { inj: 1 }, out: "You come back with a farmer's tan, and a finger that had been in the wrong part of a gate.", next: '2a', wait: 12 } ] },
        { t: 'Send money and call every Sunday', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'He sends it back. He keeps answering on Sundays, though.', next: '2b', wait: 12 },
      ] },
    '3': { icon: '🌧️', title: 'Eleven at night',
      text: "It is {neigh}, holding the phone out of a window. You can't make out a word. Then you understand what the noise is. It's hammering on an iron roof.",
      options: [
        { t: 'Listen to all of it', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'Neither of you says anything for about six minutes. It is the best call you have had this year.', next: '4', wait: 16 },
        { t: 'Put it on speaker for the whole room', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1, energy: -1 }, out: 'A dressing room full of men goes completely quiet, for rain.', next: '4', wait: 16 },
      ] },
    '4': { icon: '🌾', title: 'The harvest match',
      text: 'The district is playing its first match in three years, on an oval that has actual grass. {neigh} is captain. Your uncle is umpiring. They have you down to bat nine.',
      options: [
        { t: "Bat nine. Do as you're told", roll: [
          { p: 0.6, fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: 'Your uncle gives you out lbw, first ball, with enormous dignity.' },
          { p: 0.4, fx: { form: 1 }, out: "He doesn't give you out. He looks very hard at the sky, and lets you have one more." } ] },
        { t: 'Offer to do the covers and the scones', fx: { attr: { MEN: 0.7 }, energy: 1 }, out: 'It hails on the scones. Nobody minds. They stand out in it with their hats off.' },
      ] },
    '2a': { icon: '🐑', title: 'The one that got away',
      text: '{neigh} is on the phone. The bank wants a meeting, and your uncle has "lost" the letter, twice. It\'s on the same day as an optional training session you had promised to go to.',
      options: [
        { t: 'Go to the bank with him', fx: { attr: { MEN: 0.7 }, bias: -0.3 }, out: 'He wears a tie. You do the talking. He gets one more season.', next: '3', wait: 14 },
        { t: 'Find him someone who knows this stuff', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'A rural counsellor called at his gate before the week was out. He has made her a chutney.', next: '3', wait: 14 },
      ] },
    '2b': { icon: '📞', title: 'Sunday, no answer',
      text: 'He always picks up at six on a Sunday. It is twenty past. You try {neigh}, who is already driving over there with a torch and the good first-aid kit.',
      options: [
        { t: 'Get in the car', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'He had fallen asleep in the machinery shed with the dog on him. You drive four hours to call him an idiot.', next: '3', wait: 14 },
          { p: 0.4, fx: { energy: -2 }, out: "He'd fallen asleep in the shed with the dog on him. So would you, by the time you get there.", next: '3', wait: 14 } ] },
        { t: 'Wait by the phone', fx: { form: -1, attr: { MEN: 0.3 } }, out: "Forty minutes. He's fine. He had been moving a pump. You sit on the kitchen floor for a bit.", next: '3', wait: 14 },
      ] }
  } }
]);
