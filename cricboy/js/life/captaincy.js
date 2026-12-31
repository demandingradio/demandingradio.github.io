/* Cricboy life events: captaincy */
CB.addLife([
  { id: 'cp-shy', icon: '🤐', title: 'The one who never says anything', who: 'any', need: 'capt',
    text: 'In nine weeks {mate} has said "yep" four times and "ta" once. This morning he stopped by your chair, and stood there, and said, "Can I bowl at the other end?"',
    options: [
      { t: '"Yep"', roll: [
        { p: 0.6, fx: { bias: 0.4 }, out: 'He takes four for eleven. "Ta," he says.' },
        { p: 0.4, fx: { bias: -0.3 }, out: 'He goes for thirty in two overs. "Nope," he says, and gives you back the ball.' } ] },
      { t: 'Ask him why', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "He tells you. It takes twenty minutes. He's noticed absolutely everything." },
    ] },
  { id: 'cp-clock', icon: '⏳', title: 'Six overs behind', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "You're six overs behind the rate, and there's a fine in it for all of you, and a ban in it for you. Your quick's gone off to change his socks.",
    options: [
      { t: 'Two spinners and everybody at a run', fx: { bias: 0.2, energy: -1 }, out: 'You get through nine overs in twenty-five minutes. The umpire has to ask you to let him sit down.' },
      { t: 'Win the match, and hang the rate', roll: [
        { p: 0.5, fx: { form: 1, bias: 0.3 }, out: "You win it and you're fined. {mate} pays yours. He'd had it ready since lunch." },
        { p: 0.5, fx: { bias: -0.4 }, out: "You don't, and you're fined." } ] },
    ] },
  { id: 'cp-twosubs', icon: '🧊', title: 'Two of them want first slip', who: 'any', need: 'capt',
    text: "{mate} says he's a first slip. {mate2} says he's a first slip. They've both gone there. They're standing very close together, not talking, with their hands ready.",
    options: [
      { t: 'Third man, the pair of them', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 } }, out: 'They have the whole boundary to sort it out in. They come back at tea as friends, with a complaint about you.' },
        { p: 0.4, fx: { bias: -0.3 }, out: 'They have the whole boundary to sort it out in, and they do, and it goes for four.' } ] },
      { t: 'A catch-off, forty balls each', fx: { attr: { FLD: 0.5 } }, out: "It goes to sudden death. You take one yourself at the end, and now you're first slip." },
    ] },
  { id: 'cp-press', icon: '🎤', title: 'The question behind the question', who: 'any', need: 'capt', lv: ['test', 'shield'],
    text: '"Are you happy with the team you were given?" says the man from the paper, with his pen up. There\'s only one good answer, and it\'s a very dull one.',
    options: [
      { t: 'The dull one', fx: { bias: 0.3, energy: -1 }, out: "He puts the lid on his pen. You've never been so proud of being boring." },
      { t: '"Ask me on Tuesday"', fx: { fame: 1, bias: -0.3 }, out: "It's the headline on Monday." },
    ] },
  { id: 'cp-dadsadvice', icon: '📞', title: 'Every captain gets the phone calls', who: 'any', need: 'capt',
    text: "There are eighteen messages. Your old coach thinks you ought to have bowled {mate} earlier. So does your dentist. So does a plumber, and you don't know how he got the number.",
    options: [
      { t: 'Ring the plumber', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 } }, out: "He captained a pub side for forty years. He's right about {mate}. You keep the number." },
        { p: 0.4, fx: { bias: -0.3 }, out: 'You try what the plumber said. He sends round a bill.' } ] },
      { t: "Turn it off till the game's done", fx: { form: 1, energy: 1 }, out: "Forty-one messages. The plumber's got a bit short with you." },
    ] },
  { id: 'cp-lastover', icon: '🎲', title: 'Who bowls the last one?', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "One over, one wicket, and your two best have nothing left in their legs. The new boy's looking at his feet. He's looking at his feet so hard you know he wants it.",
    options: [
      { t: '"It\'s yours, mate"', roll: [
        { p: 0.5, fx: { bias: 0.4, attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'Fourth ball. He runs right past you all and off the ground, and has to be fetched back.' },
        { p: 0.5, fx: { bias: -0.2, attr: { MEN: 0.6 } }, out: "They block it out. You put your arm round him. He'll have the ball in his hand for the next ten years." } ] },
      { t: 'The old hand, one more time', fx: { attr: { MEN: 0.3 }, bias: 0.1 }, out: "He bowls six on a length. It's a draw. He can't take his boots off by himself." },
    ] },
  { id: 'cp-toss-lie', icon: '🌫️', title: 'What would you do?', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "Four times you've looked at the pitch. The bowlers want to bowl on it. The batters want to bat on it. The old groundsman, when you'd asked him, just laughed for a while.",
    options: [
      { t: 'Bat. If in doubt, bat', fx: { bias: 0.1, attr: { MAIN: 0.3 } }, out: "It's fine. It's always fine. It's 18 for 3, and then it's fine." },
      { t: 'Bowl', roll: [
        { p: 0.5, fx: { bias: 0.4 }, out: "Five down by lunch. You're a genius until about twenty past two." },
        { p: 0.5, fx: { bias: -0.3 }, out: 'None down by lunch. The batters are being extremely nice about it.' } ] },
    ] },
  { id: 'cp-fightnight', icon: '🥊', title: "Two of yours aren't speaking", who: 'any', need: 'capt',
    text: "{mate} ran out {mate2} a month ago. They've not spoken since. They talk through the twelfth man. He's asked you if there's extra money in it.",
    options: [
      { t: 'Put them in to bat together', roll: [
        { p: 0.6, fx: { bias: 0.4, attr: { MEN: 0.3 } }, out: 'They put on 160. They have to call. It starts out as "Yes" and it ends up as "Good shot, you old goat."' },
        { p: 0.4, fx: { bias: -0.3 }, out: "Run out. Both of them are at the same end, and they're pointing." } ] },
      { t: 'Same car, five hours, no radio', fx: { attr: { MEN: 0.6 } }, out: "They get out laughing. It's at you, you think." },
    ] },
  { id: 'cp-dressingroomclean', icon: '🧹', title: "The room's a tip", who: 'any', need: 'capt',
    text: "You lost, and the room's a tip, and everyone wants to go home. There's a cleaner in the doorway, looking at it. She has a bus at seven.",
    options: [
      { t: 'Pick up a broom and say nothing', fx: { attr: { MEN: 0.5 }, bias: 0.2, energy: -1 }, out: "There's just you for a bit. Then there's another one. By ten to seven you could eat off it." },
      { t: '"All of you. Now"', roll: [
        { p: 0.6, fx: { bias: 0.1, form: 1 }, out: "It's done in four minutes, in total silence. She says it's the first time in thirty years." },
        { p: 0.4, fx: { bias: -0.3 }, out: "It's done in four minutes, in total silence. The silence is still there on Thursday." } ] },
    ] },
  { id: 'cp-injuryhide', icon: '🩼', title: "He says he's fine", who: 'any', need: 'capt',
    text: "Your best player says he's fine. He's said it sitting down. He got up on the way to the nets like a man getting out of a very small boat.",
    options: [
      { t: '"Show me ten sprints"', fx: { attr: { MEN: 0.4 }, bias: 0.1 }, out: "He does two. He can't look at you. He's back in three weeks, and it would have been twenty." },
      { t: 'Take his word', roll: [
        { p: 0.4, fx: { bias: 0.4 }, out: "He makes 90 on one leg. You have to carry him to the car, and he's telling you about each one." },
        { p: 0.6, fx: { bias: -0.4 }, out: 'Twenty-two minutes. You were a player short for four days.' } ] },
    ] },
  { id: 'cp-newboycap', icon: '🧢', title: 'What do you say to him?', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "A boy's making his debut and you've got to hand him his cap. Everybody's in a circle. His mum's got a tissue out. You had a speech, and you've just seen his face, and it's gone.",
    options: [
      { t: '"You\'re here because you\'re good enough"', fx: { attr: { MEN: 0.6 }, bias: 0.1 }, out: "That's it. That's all you said. He tells it to a room full of people, forty years on." },
      { t: 'Tell him about your own first day', fx: { attr: { MEN: 0.5 } }, out: '"I was sick in a bin," you say. "It\'s that bin." He laughs so much he forgets to be.' },
    ] },
  { id: 'cp-fieldplacings', icon: '🧭', title: 'Move him a yard', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "You had a feeling. You moved gully a yard to his left. He's looked at you, and shrugged, and gone.",
    options: [
      { t: 'Leave him there, whatever happens', roll: [
        { p: 0.4, fx: { bias: 0.5, fame: 1 }, out: "Next ball. Straight in. The whole team thinks you're a wizard." },
        { p: 0.6, fx: { attr: { MEN: 0.3 } }, out: 'It goes exactly where he had been. "Good feeling," says gully, fetching it.' } ] },
      { t: "Move him back. It's only a feeling", fx: { attr: { MAIN: 0.2 } }, out: "Nothing goes there for the rest of the day. You'll never know, and it'll bother you a good deal." },
    ] },
  { id: 'cp-statsman', icon: '💻', title: 'The laptop says no', who: 'any', need: 'capt',
    text: "The analyst has forty pages which say you ought to open with the spinner. Your fast bowler's reading them over your shoulder. He's breathing.",
    options: [
      { t: 'Follow the forty pages', roll: [
        { p: 0.5, fx: { bias: 0.4 }, out: 'Two in his first over. The analyst has to go outside for a moment.' },
        { p: 0.5, fx: { bias: -0.2 }, out: "Nought for sixty. The analyst also has to go outside, but he's gone faster." } ] },
      { t: "The fast bowler. He's right behind you", fx: { attr: { MEN: 0.4 }, bias: 0.1, energy: -1 }, out: "He bowls like the wind. He's folded the forty pages into a hat." },
    ] },
  { id: 'cp-oldcaptain', icon: '🪑', title: "The old captain's at mid-off", who: 'any', need: 'capt', age: [22, 36],
    text: "{mate} had your job until last year. He's at mid-off. He has his arms folded. When you moved cover, the bowler looked at him first.",
    options: [
      { t: 'Ask him, out loud, so that they all hear', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.6 }, bias: 0.2 }, out: '"Your team, skip," he says, just as loud. Nobody looks at mid-off again.' },
        { p: 0.35, fx: { bias: -0.4 }, out: 'He thinks about it. "Cover was all right where he was," he says, just as loud.' } ] },
      { t: 'Put him out at long leg for a while', fx: { bias: -0.2, form: 1 }, out: "You do it for an hour, and it's a mistake, and you go down and get him. You both laugh. More or less." },
    ] },
  { id: 'cp-lunchspeech', icon: '🍽️', title: '280 behind at lunch', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "Nobody's eating. You have to say something, you think, and you've stood up. They've all looked up from their plates. Behind you, the tea lady's stopped as well.",
    options: [
      { t: '"Who\'s got a joke?"', roll: [
        { p: 0.6, fx: { bias: 0.3, attr: { MEN: 0.4 } }, out: "{mate} has. It's terrible. You go out there giggling, and you bat until Sunday." },
        { p: 0.4, fx: { bias: -0.1, attr: { MEN: 0.3 } }, out: "Nobody has. The tea lady does one. It's not suitable." } ] },
      { t: "One session. That's all you ask", fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: 0.2 }, out: 'They bat one session. "Same again?" you say at tea.' },
    ] },
  { id: 'cp-armband', icon: '📝', title: 'Twelve names, eleven places', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "You have twelve names down, and there's a line for eleven. You've written it out nine times. Each time you leave out somebody you'd have round for dinner.",
    options: [
      { t: "Leave out the one who'll take it best", fx: { attr: { MEN: 0.3 }, bias: -0.1 }, out: 'He takes it so well. You feel worse than you ever have, and you lie awake with it.' },
      { t: 'Leave out the right one', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: 0.3 }, out: 'He won\'t look at you. He takes round the drinks. On Sunday he says, "I\'d have done the same."' },
    ] },
  { id: 'cp-coachclash', icon: '♟️', title: "The coach's plan and yours", who: 'any', need: 'capt',
    text: '{coach} is waving something at you from the balcony. It might be "spread the field". It might be a wasp. You\'re four overs into a plan of your own, and you have a good feeling about it.',
    options: [
      { t: 'Your plan', roll: [
        { p: 0.55, fx: { bias: 0.4 }, out: 'It works. It was a wasp.' },
        { p: 0.45, fx: { bias: -0.4 }, out: "It doesn't, and it wasn't." } ] },
      { t: 'Spread the field', fx: { bias: 0.2, energy: -1 }, out: '"What are you doing?" he says at lunch. "I was being stung!"' },
    ] },
  { id: 'cp-charitycap', icon: '🏥', title: 'The ward round', who: 'any', need: 'capt',
    text: "The hospital asks for the captain, each year, for an hour. There's a boy in the end bed with your number on his pyjamas. He'd like to know why you didn't have a third slip on Sunday.",
    options: [
      { t: 'Sit down, and talk third slips', fx: { attr: { MEN: 0.8 } }, out: "It's a good hour. He's right about the slip. You have one on Friday, and you look up at the camera." },
      { t: 'Bring the whole team next time', fx: { attr: { MEN: 0.5 }, bias: 0.1, energy: -1 }, out: "The nurses have to put the crutches away. {mate} is in a wheelchair race, and he's losing." },
    ] },
  { id: 'cp-declareown', icon: '🔢', title: "You're on 180", who: 'bat', need: 'capt', lv: ['shield', 'test'],
    text: "You're captain, you're 180 not out, and you know perfectly well that you ought to declare. You have a speech ready about the needs of the team. The captain wrote it. The batter isn't listening.",
    options: [
      { t: 'Declare', fx: { bias: 0.4, attr: { MEN: 0.4 } }, out: "They're three down by stumps. Nobody says a thing about the twenty. You think about it on Christmas Day." },
      { t: 'Six more overs', roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 2 }, fame: 1 }, out: 'Two hundred! You declare with your bat in the air.' },
        { p: 0.5, fx: { form: { bat: -0.05, n: 1 }, bias: -0.3 }, out: "You're out for 191. It took nine overs, and it rains on the last day." } ] },
    ] },
  { id: 'cp-keeperear', icon: '🧤', title: 'Your keeper sees it all', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "Your keeper has the best seat in the house, and he's told you three times that number five can't play the short one. You have a reason for not doing it yet. You can't now remember what it is.",
    options: [
      { t: 'Two back and a short leg', roll: [
        { p: 0.6, fx: { bias: 0.3 }, out: "He's gone in four balls. The keeper runs all the way to you, to say nothing at all." },
        { p: 0.4, fx: { bias: -0.3 }, out: "Number five has been waiting for the short one since he was a boy. It's gone into the lake." } ] },
      { t: 'Wait for the new ball', fx: { attr: { MEN: 0.2 }, bias: 0.1 }, out: 'He\'s gone in six. "I\'d have had him an hour ago," the keeper tells his gloves.' },
    ] },
  { id: 'cp-seniorspro', icon: '👴', title: "The senior players' meeting", who: 'any', need: 'capt', age: [21, 29],
    text: "Senior players' meeting, room 114, and it's about you. You know because you're the captain, and you were meant to have booked the room.",
    options: [
      { t: 'Go in and sit down', roll: [
        { p: 0.6, fx: { bias: 0.3, attr: { MEN: 0.5 } }, out: "It's about your birthday. You eat the cake in a corner and have a think about yourself." },
        { p: 0.4, fx: { bias: -0.1, attr: { MEN: 0.3, MAIN: 0.2 } }, out: "They'd like shorter meetings. This one goes for two hours." } ] },
      { t: 'Send in sandwiches', fx: { attr: { MEN: 0.4 }, bias: 0.2 }, out: 'You hear them through the wall. "That\'s quite good, that is," somebody says. "He\'d never have thought of that."' },
    ] },
  { id: 'cp-sledgerule', icon: '🤫', title: 'No talking to their number eleven', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "Their number eleven's shaking. He's eighteen. Your slips have got some material ready. They're looking at you, like dogs at a gate.",
    options: [
      { t: '"Leave him be"', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'He blocks twenty balls and gets a hand from everyone. The slips do their material at dinner, to you.' },
      { t: 'Say nothing, and let it happen', roll: [
        { p: 0.6, fx: { bias: -0.1, form: 1 }, out: "He makes 31. He'd like to thank them, he says afterwards, for taking his mind off it." },
        { p: 0.4, fx: { bias: -0.4 }, out: "He cries. It's on the big screen, and so are you, with your hands on your hips." } ] },
    ] },
  { id: 'cp-nightmare', icon: '😱', title: 'Two men in one crease', who: 'any', need: 'capt',
    text: "You put up a chart with the batting order on it. You'd written {mate} down twice. He has his pads on, twice as keen as usual, and nobody's been able to tell him.",
    options: [
      { t: 'Own up to it in front of them all', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: 0.1, energy: -1 }, out: "They've had it laminated. It comes out when you do anything too clever." },
      { t: '"It\'s to keep the opposition guessing"', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2 }, energy: 1 }, out: "It keeps them guessing. It keeps {mate2} guessing, too, since he isn't on it." },
        { p: 0.4, fx: { bias: -0.3 }, out: "It keeps nobody guessing. Two men go out to bat, and one's called back." } ] },
    ] },
  { id: 'cp-handshakes', icon: '🤝', title: 'The losing captain goes first', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "You lost by one wicket. It's hot in your ears. There's a line of them coming with their hands out, and it's the captain who's first. {rival} is at the front, and he's trying hard not to smile.",
    options: [
      { t: 'Look him in the eye and mean it', fx: { attr: { MEN: 0.7 } }, out: '"Best game I\'ve ever played in," he says. It\'s yours as well. It takes you about a month to say it.' },
      { t: 'Quick, and get off', fx: { form: 1, energy: 1, attr: { MAIN: -0.2 } }, out: "You kick a bin. It's screwed to the floor." },
    ] },
  { id: 'cp-letterkid', icon: '✏️', title: 'Team selected by a boy of seven', who: 'any', need: 'capt',
    text: 'A boy of seven has sent you his eleven. He\'s got you down at number one, his dog at first slip and his sister as twelfth man. "She can bring the drinks," he\'s written, "but she\'s NOT ALOWED TO BAT."',
    options: [
      { t: 'Write back as the captain', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "You keep the dog. You put the sister in at three. There's a short sharp letter from him, and a lovely one from his sister." },
      { t: 'Pin it up in the rooms', fx: { bias: 0.1, attr: { MEN: 0.4 } }, out: "{mate} isn't in it. He's really quite upset. He's read it several times." },
    ] },
  { id: 'cp-voice', icon: '🔇', title: "You've lost your voice", who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "You opened your mouth to move mid-on, and nothing came out. There's a squeak. It's the first morning. You have two arms, a hat and ten men who've been waiting years for this.",
    options: [
      { t: 'Do it all with the hat', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, bias: 0.2 }, out: "It's never been so well-organised. {mate} wonders if you'd think about making it permanent." },
        { p: 0.4, fx: { bias: -0.3 }, out: 'You take the hat off to scratch your head, and all ten of them move to the leg side.' } ] },
      { t: 'Whisper to the keeper and let him shout', fx: { attr: { MEN: 0.4 } }, out: "He's adding things. You're almost sure he's adding things." },
    ] },
  { id: 'cp-gardener', icon: '🌿', title: 'Ask the quiet bowler what he wants', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "Every field {mate} has ever bowled to, you've set. It occurs to you at drinks that you've never asked him.",
    options: [
      { t: '"Set it yourself, this over"', roll: [
        { p: 0.65, fx: { bias: 0.3, attr: { MEN: 0.4 } }, out: "He moves one man, four feet. He's been wanting to for a year. It's a wicket in nine balls." },
        { p: 0.35, fx: { bias: -0.3 }, out: "He moves nine men. There's nobody at all in front of the wicket, and he's nodding at you." } ] },
      { t: 'Ask him at stumps, over a cup of tea', fx: { attr: { MEN: 0.5 } }, out: "He has a drawing. He's had it in his wallet since March." },
    ] },
  { id: 'cp-secondxicapt', icon: '🌾', title: 'Captain, coach and bus driver', who: 'any', need: 'capt', lv: ['seconds'],
    text: "The coach's wife has gone into labour. He's thrown you the keys, the first-aid kit and a clipboard as he ran, and there are eleven boys looking at you to see what's for lunch.",
    options: [
      { t: 'Do it all', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "You win, you stop for chips, and you count them twice. He rings at nine. It's a girl. They're calling her after the bus." },
        { p: 0.4, fx: { energy: -2, bias: -0.1 }, out: "You count them twice at the chip shop. It's twelve. One of them's not yours." } ] },
      { t: 'Give everybody a job', fx: { bias: 0.4, attr: { MEN: 0.3 }, energy: -1 }, out: "{mate} does the scoring, {mate2} drives. All you have to do is captain. It's quite nice." },
    ] },
  { id: 'cp-reviewpanel', icon: '🧾', title: 'The review signal', who: 'any', need: 'capt', lv: ['test'],
    text: "One review left. Your bowler's on his knees, your keeper's looking at a bird, and point, who couldn't possibly have seen it, says it's plumb.",
    options: [
      { t: 'Review it', roll: [
        { p: 0.4, fx: { bias: 0.4, fame: 1 }, out: "Three reds! You've never loved point so much, and he's never been so surprised." },
        { p: 0.6, fx: { bias: -0.2 }, out: "It's missing by a foot and a half. The bird knew." } ] },
      { t: 'Keep it', fx: { attr: { MEN: 0.4 } }, out: 'It was out. They show it at tea, and at stumps, and on the plane.' },
    ] },
  { id: 'cp-stepdown', icon: '🚪', title: '"Would you give it up?"', who: 'any', need: 'capt', age: [30, 42],
    text: "The selector's stirring his tea. They've got a younger man in mind for the captaincy, and he'd learn a lot, he says, with you at slip.",
    options: [
      { t: 'Say yes, and say it first in the room', fx: { cap: { MEN: 0.6 }, bias: 0.4 }, out: 'You tell them yourself. {mate} starts to clap, very slowly, and it goes on for a good while.' },
      { t: '"Not yet"', roll: [
        { p: 0.5, fx: { form: 1, bias: -0.2 }, out: 'He stirs it some more. "No," he says. "I don\'t suppose I\'d have, either."' },
        { p: 0.5, fx: { bias: -0.5 }, out: 'He puts down the spoon. "No," he says, "I\'m afraid it wasn\'t a question."' } ] },
    ] }
]);
