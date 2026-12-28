// Sleepers: every card there is. One line each: name | cost | power/health (- for a noise) | what it is | what it does | picture | a word about it
// What it is: quick, guard, flit, heavy, thorn n, mend n, twice, veil, lull, dread, restless. What it does: when: what whom how much; ... (rules.js does it,
// words() below says it in English). They're in order of how often you'll find one: ordinary, vivid, recurring, and the ones you never told anybody.
const E = `Struck Match|1|2/1|quick||match|Over before you know it.
Kettle Imp|1|1/2||arrive:wake 1|kettle|It has been about to boil since Tuesday.
Coal Cat|2|2/2||gone:hurt facing 2|cat|Leaves prints on everything you own.
Cinder Fox|2|2/2|quick||fox|You saw it from the window. It saw you.
Stoker’s Boy|2|2/3|||shovel|He says he is nearly finished.
Hot Rivet|2|2/2|thorn 1||gear|Do not pick it up to see.
Red Lamp|2|0/3||aura:1 0|lantern|Everyone looks braver under it.
Runaway Barrow|3|3/2|quick||wheel|Whose is it? No time.
Pepper Merchant|3|2/4||arrive:hurt facing 1|sack|One sneeze and the shop is gone.
Chestnut Seller|3|2/3||arrive:hurt weak 1|fire|Hot, hot, and slightly too hot.
Bonfire Crowd|3|1/4||friend:grow self 1 0|crowd|Nobody can remember who started it.
Firework Dog|4|4/3||gone:wake 2|dog|He is frightened of nothing else.
Boiler Ox|4|4/4|||ox|It breathes out about once an hour.
Flare|1|-||cast:hurt pick 2|star|Somebody wants to be seen.
Stoke|3|-||cast:grow mine 1 0|shovel|More.
Chimney Fire|4|-||cast:hurt pick 4|chimney|A roaring, and the wall is warm.
Burning Letter|2|2/1||arrive:draw 1; gone:wake 1|letter|You can read all of it except the name.
Matchstick Soldier|2|1/1|quick|arrive:call Matchstick 1|soldier|Forty-eight brothers, one box.
Brass Salamander|3|2/3||hit:grow self 1 1|lizard|It has never once been cold.
Smoke Juggler|3|2/3||noise:wake 1|juggler|He drops them. They do not land.
Overheated Signalman|3|5/3||dawn:hurt self 1|signal|Both arms up, and nobody coming.
Lantern Runner|4|3/2|quick, restless||lantern|Always one carriage ahead of you.
Tin Dragon|5|4/4||arrive:hurt facing 2|dragon|Wound up by somebody in another dream.
Backdraught|3|-||cast:hurt theirs 1|door|You should not have opened it.
Hurry Up|1|-||cast:give pal quick; grow pal 1 0|clock|You have the wrong shoes on and the wrong platform.
Hot Coals|3|-||cast:hurt pick 2; wake 2|fire|Walk across. Everybody else has.
Phoenix in a Hatbox|4|3/2|flit|gone:recall|bird|Return to sender.
The Cook Who Threw Knives|5|3/5||ring:hurt any 2|knife|He was aiming for the soup.
Gunpowder Aunt|4|3/3||gone:hurt theirs 2|bomb|She only came to say goodnight.
Sunset, Continually|5|2/6||dawn:wake 2|sun|It has been going down for years.
Engine With No Driver|6|4/5|quick, heavy||train|You are in the cab. You are not driving.
Everything at Once|6|-||cast:hurt theirs 2; wake 3|star|Exams, teeth, a horse, the sea.
Second Wind|3|-||cast:give pal twice|bellows|You had been running for so long.
The Last Match|3|2/1|quick, twice||match|You were saving it.
A Fox Who Knows Your Name|5|4/3|quick, restless|kill:draw 1|fox|It says it wrong, but you answer.
The House, on Fire, and Nobody Minding|7|4/6||arrive:hurt theirs 2; dawn:wake 1|house|They are having dinner. They have kept you a place.
Midsummer Engine|8|6/5|heavy|arrive:grow mine 2 0|train|All the windows lit, and everyone you know aboard.`;
const T = `Puddle|1|0/5|guard||wave|Deeper than it looks. They all are.
Paper Boat|1|1/2|restless||boat|Made out of a letter you meant to answer.
Lost Glove|1|1/1||gone:draw 1|glove|It is always the left.
Bath Toy|2|2/2||arrive:rest 2|duck|It has seen everything. It says nothing.
Heron on One Leg|2|3/3|||heron|It has forgotten the other.
Rock-Pool Clerk|2|1/4||arrive:rest 1|crab|Forms in triplicate, mostly wet.
Little Ferry|3|2/3|restless|moved:rest 1|boat|There and back. There and back.
Seal in the Corridor|3|3/4|||seal|Excuse me. Excuse me.
Tide Clock|3|2/4||dawn:rest 1|clock|It is always ten past something wet.
Umbrella Man|3|2/5|guard||umbrella|It is not raining. He is only sure.
Swimming Teacher|3|3/3||arrive:heal mine 2|bather|Kick! Kick! You are on dry land.
Otter With a Suitcase|4|3/4||arrive:draw 1|suitcase|He has packed only stones. Good ones.
Slow Whale|5|5/7|||whale|It passes the window for most of the night.
Back to Bed|2|-||cast:send pick|bed|And stay there.
Hot Water Bottle|1|-||cast:rest 4|bottle|Somebody has thought of you.
Deep Breath|2|-||cast:draw 2|wave|In through the nose.
Fishwife|2|2/3||arrive:shove facing|fish|Move along, my love.
The Drip|2|2/3||dawn:hurt facing 1|tap|You could get up and see to it.
Lifeguard|3|1/5|guard|dawn:heal beside 1|ladder|Nobody has ever needed her. She is ready.
Message in a Bottle|2|1/3||hit:draw 1|bottle|It is from you.
Mermaid, Off Duty|4|3/5|lull||fish|Reading a magazine. Feet up, in a sense.
Laundry Tide|4|2/6||friend:rest 1|sack|It comes in twice a day and nothing matches.
Harbour Bell|4|2/5||arrive:send weak|bell|Everyone home.
Undertow|3|-||cast:hurt pick 2; shove pick|spiral|Something has you by the ankle.
Warm Milk|3|-||cast:rest 4; draw 1|cup|With the skin on. You are seven.
Rain on the Roof|3|-||cast:heal mine 3; rest 2|cloud|The best noise there is.
Ferryman’s Dog|4|3/4|restless|moved:grow self 1 0|dog|He knows the way. Do not ask how.
Octopus at the Piano|5|3/5|twice||octopus|All eight, and still no left hand.
Drowned Ballroom|6|3/8|guard|dawn:rest 2|chandelier|The band has not noticed.
The Lighthouse Keeper’s Wife|5|3/6||arrive:send strong|lighthouse|She turns the lamp, and you are elsewhere.
Glass Eel|3|3/2|veil, restless||eel|You only see it because you are asleep.
Flood in the Library|7|-||cast:send theirs|book|The books float. The people swim.
High Water|4|-||cast:rest 5; draw 2|wave|Up to the windows, and warm.
The Sea, Politely, at the Door|7|5/8||arrive:send weak; dawn:rest 1|door|It says it can come back later.
Grandmother’s Lake|6|3/9|guard, mend 3||moon|You could always see the bottom.
The Whale Who Swallowed the Timetable|8|7/9|lull|arrive:draw 2|whale|No trains until it has finished.
Moonlit Swimmer|4|3/3|veil, lull||bather|It is you, from a long way up.`;
const M = `Small Moth|1|1/1|flit||moth|Every one of them has a reason.
Candle End|1|1/2||gone:draw 1|candle|Good for one more page.
Night Porter’s Moth|2|2/3|flit||moth|It carries nothing. It would like to.
Nightlight|2|1/3||dawn:grow any2 1 0|lantern|Left on for whoever needs it.
Feather Pillow|1|0/3||gone:call Moth 1|pillow|It was never feathers.
Dust Choir|2|1/2||arrive:call Moth 1|note|They only know the one hymn.
Bat at the Window|2|3/1|flit||bat|Wants to come in. Wants to go out.
Curtain Twitcher|2|2/3|||curtain|Only the wind. The wind, with eyebrows.
Paper Lantern|2|1/3||aura:1 0|lantern|Somebody has written a wish on the inside.
Owl With a Ticket|3|3/2|flit||owl|Single. It does not say where to.
Lace Maker|3|3/3||arrive:call Moth 1|spool|She makes the holes and leaves the rest.
Moth-Eaten Bishop|3|3/3|||bishop|Mostly holes. The faith is fine.
Wind in the Wardrobe|4|2/4||arrive:call Moth 2|wardrobe|Every coat with its arms out.
Flicker|1|-||cast:hurt pick 1; draw 1|candle|It did that before.
Swarm|3|-||cast:call Moth 3|moth|All at once, round one lamp.
Turn the Lamp Up|2|-||cast:grow mine 1 0; draw 1|lantern|There. See?
Silk Thief|2|2/2|flit|hit:draw 1|scissors|You will miss it in the morning.
Lamplighter|3|2/3||friend:grow it 1 0|ladder|He has done the whole street and half the sky.
Sleepwalker|3|3/2|restless|moved:draw 1|walker|Do not wake her. Do not follow her.
Cocoon|2|0/4||dawn:grow self 1 0|leaf|Something is being decided.
Nightjar|3|2/2|flit|arrive:hurt weak 1|bird|It churrs. That is the word for it.
Puppet Without Strings|3|2/4||loss:grow self 1 0|puppet|He was fine until he looked up.
Kite, Still Flying|4|3/4|flit||kite|The boy let go in 1931.
Dusting|3|-||cast:hurt theirs 1; draw 1|bellows|Look what was under there.
Eyes on Its Wings|1|-||cast:give pal veil; grow pal 0 2|eye|It is only pretending to be looking.
Counting Sheep|3|-||cast:call Sheep 3|sheep|Ninety-eight. Ninety-nine. One of them looked back.
The Moon’s Understudy|5|3/5|flit|dawn:draw 1|moon|She has known the part for years.
Hawk Moth|4|4/3|flit, quick||moth|You heard it before you dreamed it.
A Hundred Small Lamps|5|1/6||aura:2 0|star|You could read by it, if the words kept still.
Queen of the Cupboard|5|3/5||dawn:call Moth 1|crown|Her court is mostly jumpers.
The Tailor of Holes|4|3/4||loss:draw 1|scissors|Measured twice. Cut out altogether.
Lights Out|5|-||cast:gone strong; call Moth 1|switch|Click.
Up, and Away Over the Rooftops|4|-||cast:give mine flit|roofs|You always knew that you could do this.
Great Pale Moth|7|6/6|flit|arrive:call Moth 2|moth|It has your bedroom curtains on its wings.
The Snow Queen’s Night Train|7|4/6||arrive:give mine flit; grow mine 1 1|train|It does not use the rails.
Flying, Without Anybody Noticing|6|5/4|flit, twice||walker|Just above the hedges. You wave.
Every Light in the City|8|4/8||arrive:grow mine 2 2|city|Each one is somebody who cannot sleep either.`;
const I = `Doorstop|1|0/5|guard||wedge|It has one job.
Spare Rivet|1|1/3|||gear|They always have one left over.
Tin Sentry|2|1/4|guard||soldier|Halt, and so on.
Luggage Trolley|2|2/3|||suitcase|One wheel has opinions.
Hedgehog in a Bucket|2|1/3|thorn 2||hedgehog|Picked up once. Once.
Iron Bedstead|2|2/4||arrive:hurt self 1|bed|The bump in the night. That was your shin.
Ticket Inspector|3|3/4|||ticket|You have it. You had it a second ago.
Points Lever|3|1/5||arrive:shove facing|lever|You were going to the sea. You were.
Buffer Stop|3|1/7|guard||buffer|This is as far as it goes.
Shunting Horse|3|3/3|heavy||horse|Leans, and the world goes along with it.
Blacksmith’s Bride|4|3/5||arrive:grow beside 0 2|anvil|She made the ring herself. And the tongs.
Goods Wagon|4|4/6|||wagon|Contents: various. Do not hump.
Railway Bull|5|5/6|||ox|Timetabled, as far as anybody can tell.
Bolt the Door|1|-||cast:grow pal 0 4|lock|And check it. And check it again.
Clang|2|-||cast:hurt pick 3|anvil|In the next room. There is no next room.
Reinforce|3|-||cast:grow mine 0 2; draw 1|girder|Better than it was. Better than it need be.
Clockwork Tortoise|3|2/5|mend 1||tortoise|Wind once per century.
Suit of Armour, Occupied|4|3/5|thorn 1||armour|You lift the visor. You put it down again.
Station Clock|3|0/5||dawn:grow beside 1 0|clock|Everyone under it is about to leave.
Crane Driver|4|2/5||arrive:hurt strong 2|crane|From up there we are all parcels.
Bridge Troll, Salaried|5|4/6|guard||troll|He has a pension now. He misses the goats.
Safe With Something in It|4|1/7|guard|gone:draw 2|lock|It knocks back.
Snowplough|5|5/5|heavy||plough|A white wall, and then a door in it.
Weld|2|-||cast:give pal thorn 2; grow pal 1 1|star|Do not look straight at it.
Scrap|3|-||cast:hurt pick 4|gear|It was a good bicycle.
Emergency Brake|4|-||cast:hurt theirs 2|lever|Penalty for improper use: you wake up.
Twin Locomotives|6|5/6|twice||train|They have never been introduced.
The Weight on Your Chest|6|4/8|dread||wedge|Three in the morning. You know the one.
Cathedral of Girders|6|2/9|guard|aura:1 1|girder|The pigeons have a bishop.
Foundry Mother|5|3/6||friend:grow it 0 2|anvil|Eat. Stand up straight. Eat.
Drawbridge Up|4|-||cast:give mine guard; grow mine 0 3|castle|Let them shout.
Wrecking Ball|6|-||cast:gone pick; wake 2|bomb|It was coming for the piano.
Armoured Pram|4|2/6|guard, mend 2||pram|Nothing will ever happen to this child.
The Colossus of Platform Nine|8|8/10|heavy||colossus|He is waiting for somebody. He has dressed up.
Thirty Tons of Your Father’s Voice|7|6/8||arrive:shove theirs; hurt theirs 1|horn|And what time do you call this?
The Bridge That Held|6|3/10|guard, mend 2|dawn:rest 1|bridge|You ran back over it, all night, for the others.
Iron Moon|7|5/7|heavy, veil||moon|It came up over the works, with rivets.`;
const H = `Empty Coat|1|2/1||arrive:wake self 1|coat|It is standing up.
Hollow Tooth|1|1/1|dread||tooth|They all come out at once, into your hand.
Tenant of the Attic|2|2/2||gone:call Shade 1|house|He pays in footsteps.
Mirror, Late|2|1/4||kill:grow self 1 1|mirror|You moved first. You are nearly sure.
Borrowed Face|2|3/3||arrive:wake self 2|mask|It is due back in the morning.
Bone Dice|2|2/2||gone:toss 1|dice|You win. You have to keep playing.
Fog Child|2|2/2|veil||child|Holds your hand. Does not say whose it is.
Undertaker’s Apprentice|3|2/3||loss:rest 1|spade|Very sorry for your loss. Next.
Crow With a Key|3|2/3|flit|gone:draw 1|crow|It fits something of yours.
Spider in the Bell|3|1/4|dread||spider|It has never once rung.
Long-Legged Neighbour|3|4/3||arrive:wake self 1|walker|He is only looking for his hat.
Empty Pram|3|3/4|||pram|Rolls a little, on the flat.
Well|4|2/5|lull||well|You called down it once. It is calling back.
Cold Spot|1|-||cast:grow pick -2 0|snow|Just there, on the third stair.
Snuff|2|-||cast:hurt pick 3; wake self 1|candle|A hand you did not see.
Someone at the Door|2|-||cast:fetch 1; draw 1|door|They have been knocking since you were nine.
Bailiff of Small Hours|3|4/3||hit:toss 1|hat|He has a list, and it is your handwriting.
Mourning Party|3|1/3||loss:grow self 1 1|crowd|They came for the sandwiches.
Wax Twin|3|3/3||gone:call Shade 1|candle|Do not stand it near the fire.
Whispering Radiator|2|1/4||dawn:wake 1; hurt self 1|pipe|It has your mother’s cadence.
Teeth in a Glass|3|2/3|thorn 1|gone:hurt facing 2|cup|Smiling. Not at you.
Widow’s Wolf|4|4/4||kill:rest 2|wolf|It walks her home.
Lost Property Clerk|4|2/5||arrive:fetch 1|umbrella|Umbrellas. Umbrellas. Ah. You.
Forget|3|-||cast:hush pick; hurt pick 1|spiral|What were we |
Trapdoor|4|-||cast:gone pick; wake self 3|trapdoor|It was there the whole time.
Grief, With Hat|4|3/5||loss:wake 1|hat|He asks after everybody by name.
The Stairs Went Down|5|3/4|dread, restless||stairs|One more than there was yesterday.
Marionette Judge|5|4/5||arrive:toss 1; kill:draw 1|gavel|Guilty, he says, in your voice.
Gravedigger’s Holiday|4|-||cast:fetch 2; rest 2|spade|He has gone to the seaside. He took the spade.
Nobody|4|5/5|veil|arrive:wake self 3|mask|Nobody is standing behind you.
Bad Milk Moon|5|-||cast:hurt all 3|moon|Everything it shines on turns.
Whoever Was Here Before|5|2/5||pow:lost|chair|The chair is still warm.
Black Swan, Backwards|5|4/4|flit, dread||swan|It lands before it has arrived.
The Understudy for Death|8|6/6|dread, flit|kill:rest 2|scythe|He knows the lines. He has never been asked.
House With One More Room|7|4/7||dawn:call Shade 1; loss:rest 1|house|You always forget it in the daytime.
The Dream You Have Told Nobody|7|7/7|veil|arrive:toss 2|eye|Not even now.
What the Dark Is Holding|6|3/8|guard, dread||hand|It is only holding it for you.`;
// one for each of the people aboard: you win it from them. line name | who | as above
const P = `T|june|June, Halfway Through a Story|5|4/6||dawn:draw 1; arrive:rest 3|She will finish it. She always finishes it.
I|odile|Odile, on Time|5|4/5|quick|arrive:depth 1|The minute hand waits for her.
H|anselm|Anselm, Walking the Dark Cars|4|3/5|restless|moved:heal mine 1|He tries each door, and each of them is shut.
E|desmond|Desmond, One for the Road|4|3/4||arrive:grow mine 1 0; gone:rest 2|Nobody has ever been asked to leave.
M|felix|Felix, Fourth Encore|5|3/4||friend:wake 1|He takes requests. He has never played one.
I|mina|Mina, Sorting|4|2/6||noise:draw 1|Each to its own pigeonhole. You also.
T|hartwell|Hartwell, With a Tray|4|3/5|guard|arrive:rest 3|One hears nothing. One saw nothing.
E|nico|Nico, Running in the Corridor|3|2/3|quick, restless|moved:grow self 1 0|He has been told.
I|munro|Munro, Timing It|5|4/6||arrive:depth 2|Two seconds down. He will be up all night.
M|enid|Enid, Seventeen Down|4|3/4||arrive:draw 2|It has an anagram in it. So has everything.
H|finch|Finch, Behind a Newspaper|4|3/4|veil|hit:toss 1|There are two holes in the crossword.
M|tamsin|Tamsin, Six Plates and a Degree|3|2/4|restless|friend:grow it 0 1|She is only doing this until.
T|bridie|Bridie, Turning Down the Beds|4|3/4||arrive:send weak|There, now. You were never up.
H|pym|Pym, With the Briefcase|5|2/7|guard|gone:draw 3|He would rather you did not ask.
T|greta|Greta, at the Wheel|5|4/6||arrive:shove facing; dawn:heal beside 1|Sixty years, and only aground the once.
E|rosalba|Rosalba, Feeding You|4|2/5||dawn:grow any2 1 1|You are not leaving the table like that.
T|miriam|Miriam, Off Duty at Last|4|3/5||dawn:heal mine 2|Nobody is bleeding. She keeps checking.
M|estelle|Estelle, in the Pearls|5|4/6|lull|arrive:rest 2|She was going to be somebody. She was.
I|conrad|Conrad, Summing Up|6|4/7||arrive:hush strong|He has the verdict. He has mislaid the case.
I|lev|Lev, Eleven Moves Ahead|6|5/6||arrive:hurt strong 3; draw 1|You resigned some time ago. You will notice soon.
I|tad|Tad, Listening to the Board|5|4/6|mend 2|arrive:grow kin 0 2|He can hear you thinking. It is all right.
M|halina|Halina, Drawing the Sleepers|4|3/5||friend:draw 1|Mouth open, all of them. Kings, too.
I|emil|Emil, on a Point of Order|4|3/5|guard|arrive:grow beside 1 1|All in favour? He counts his own hand.
I|ruth|Ruth, Ear to the Wheel|5|4/5||dawn:heal mine 1; arrive:hurt facing 2|There. Third axle. Hear it?
E|gaspard|Gaspard, Shouting|5|5/4||ring:hurt any 1; dawn:hurt self 1|It is soup. It is only soup.
E|wen|Wen, Four in the Morning|4|2/5||dawn:grow self 1 1|It has to be left alone to rise. So has she.
E|teo|Teo, Off His Shift|3|3/3|quick||All that steam, and one good song.
T|ferenc|Ferenc, Seating Everybody|5|4/6||arrive:shove theirs; grow beside 1 0|Not there, madam. There, madam.
T|sunniva|Sunniva, Hands Warm|4|3/6||dawn:rest 1; friend:heal it 1|You did not know you were holding that.
E|tomas|Tomas, One More Set|4|3/4||hurt:grow self 2 0|Pain is only the body, clapping.
M|kenji|Kenji, Waiting for the Bridge|4|2/4|flit|hit:draw 1; friend:rest 1|Fourteen hours for a five-hundredth of a second.
T|benedict|Benedict, Blessing the Buffet|4|3/5||arrive:rest 4|And for the pudding, also, make us thankful.
H|lavinia|Lavinia, Nothing Up Her Sleeve|5|4/4|veil|kill:draw 2|You did count the cards? So did she.
I|edith|Edith, Asking You to Repeat That|4|3/5||arrive:hush facing|Louder. To the back of the room.
M|maud|Maud, Humming|3|2/4||dawn:grow beside 1 0|Edith has asked her not to.
E|cordelia|Cordelia, Telling It Again|4|3/4||noise:hurt any 1|There were only two dukes in it, last time.
H|milo|Milo, Sawn in Half|5|3/3||gone:call Shade 2; arrive:call Shade 1|The trick is that it hurts.
I|bert|Bert, Right Away|5|4/6|heavy|arrive:grow kin 1 0|He heard the whistle. He always hears the whistle.
E|achille|Achille, Not Impressed|4|3/4||arrive:grow facing -2 0|He puts down his fork. Everyone can hear it.
H|valentina|Valentina, as Everybody|6|5/5|lull|friend:grow self 1 1|She is waiting for you to say who she was.
T|aubrey|Aubrey, Owing|4|5/6||dawn:wake self 1|It will all be settled at the end of the line.
H|jocelyn|Jocelyn, Going, Gone|5|3/5||kill:rest 3; arrive:hurt weak 2|He looks at your watch and knows what you need.
E|reggie|Reggie, Chapter Thirty|6|5/5||arrive:wake 2; draw 1|He lashed the tiller, reader, and so should you.
H|ignace|Ignace, As It Was|5|2/6||arrive:fetch 1; pow:lost|It was colder. And the coffee was better. No?
I|yusuf|Yusuf, Mending Time|4|2/5|mend 2|dawn:grow beside 0 1; arrive:depth 1|Eleven of them, and they do not agree.
T|pemba|Pemba, on the Fixed Rope|5|3/7|guard|arrive:grow mine 0 2|He has turned back nearer than you have been.
H|thea|Thea, Awake for Thirty Hours|4|3/4||loss:grow self 1 1; dawn:heal beside 1|She can tell you what it is called. That is all.
M|seun|Seun, Recording the Silence|4|2/5||noise:grow mine 1 0|There is a hum in it. There is always a hum.
H|sabine|Sabine, Between Two Languages|4|3/4||arrive:hush facing; draw 1|She heard what they really said.
T|priya|Priya, Misting the Orchids|4|1/6||dawn:grow self 1 0; friend:rest 1|Do not speak. They are nearly speaking.
M|amara|Amara, Pinning the Hem|4|2/5||arrive:give beside flit|Stand still. You are about to be marvellous.
E|gordon|Gordon, Four Hundred Pens|3|2/3||arrive:toss 1; draw 1|He could sell you one. He only wants the chat.
H|aurelio|Aurelio, Not Opening It|5|3/7|guard|dawn:draw 1; wake self 1|It weighs less than it did at the border.
I|daniel|Daniel, Standing Down|4|4/5|guard|gone:grow mine 1 1|Somebody has the next watch. He asks who.
H|callum|Callum, Double or Quits|3|6/3||dawn:wake self 1|It turns. You have to be there when it turns.
M|yasmin|Yasmin, Drawing the Stairs|4|2/5||arrive:grow mine 0 1; draw 1|There is a room behind this one. She has allowed for it.
T|ana|Ana, for Two|5|3/5||arrive:call Little One 1; dawn:grow any2 1 0|It kicks in the tunnels.
H|eamon|Eamon, Chapter One|5|4/5||noise:hurt any 2|He has written the first line again. It is still raining.
E|trixie|Trixie, Leaving the Church|4|4/2|quick, flit||She has never run so well. In those shoes!
T|otto|Otto, Breathing In First|5|4/6|lull|arrive:rest 2|A dry year. Somebody had been unhappy near the barrels.
M|jules|Jules, on One Foot|4|4/4|flit, veil||She has not come down yet. Do not say anything.
M|imogen|Imogen, Running Out of Blue|5|2/6||aura:1 1; arrive:draw 1|The sky joins up, if you turn it round.
E|chidi|Chidi, Off the Last Bend|5|3/3|quick, twice||He was told not to. Look at him.
I|margaret|Margaret, Closing|5|4/5||arrive:gone weak|Sign here. It will not hurt. It will not anything.`;
// what other cards make
const X = `E|Matchstick|0|1/1|||match|
M|Moth|0|1/1|flit||moth|
M|Sheep|0|1/2|||sheep|
H|Shade|0|1/1||gone:wake 1|walker|
T|Little One|0|1/3|mend 1||child|`;

export const LINES = { E: 'Embers', T: 'Tide', M: 'Moth', I: 'Iron', H: 'Hollow' }, RARE = ['ordinary', 'vivid', 'recurring', 'secret', 'own'];
export const KEYS = {
  quick: 'can strike on the turn it arrives', guard: 'takes any blow aimed at an empty berth beside it', flit: 'strikes over a dream that can’t flit, straight at the sleeper', heavy: 'what’s left over from a blow goes on to the sleeper',
  thorn: 'whoever strikes it is hurt back by this much', mend: 'gets this much health back as your turn begins', twice: 'strikes two times', veil: 'the first blow it takes does nothing', lull: 'you get back whatever sleep it takes', dread: 'any dream it hurts is gone', restless: 'can change berths every turn, for nothing',
};
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), CARDS = {}; let count = 0;
function one(line, rare, [name, cost, stats, kw, does, art, note], who) {
  const kws = {}; for (const k of (kw || '').split(',').map((s) => s.trim()).filter(Boolean)) { const [a, n] = k.split(' '); kws[a] = n ? +n : 1; }
  const on = {}; let aura = null, pow = null;
  for (const bit of (does || '').split(/; (?=[a-z]+:)/).filter(Boolean)) { const i = bit.indexOf(':'), when = bit.slice(0, i), all = bit.slice(i + 1).split(';').map((s) => s.trim().split(' ')); if (when === 'aura') aura = all[0].map(Number); else if (when === 'pow') pow = all[0][0]; else on[when] = all; }
  const noise = stats === '-', [p, h] = noise ? [0, 0] : stats.split('/').map(Number), id = who || slug(name);
  if (CARDS[id]) throw new Error('two of ' + id); CARDS[id] = { id, name, line, cost: +cost, noise, p, h, kw: kws, on, aura, pow, art, note, rare, who: who || null, n: count++ }; return CARDS[id];
}
// how many of each sort there are: the first sixteen lines are ordinary, and so on
for (const [line, text] of Object.entries({ E, T, M, I, H })) text.split('\n').forEach((l, i, L) => one(line, i < 16 ? 0 : i < 26 ? 1 : i < L.length - 4 ? 2 : 3, l.split('|')));
for (const l of P.split('\n')) { const [line, who, name, cost, stats, kw, does, note] = l.split('|'); one(line, 4, [name, cost, stats, kw, does, 'face', note], who); }
for (const l of X.split('\n')) { const [line, ...r] = l.split('|'); one(line, 5, r); }
export { CARDS };
export const ALL = Object.values(CARDS).filter((c) => c.rare < 5), card = (id) => CARDS[id];

// ---------- in English ----------
const WHOM = { self: 'itself', facing: 'the dream facing it', beside: 'your dreams beside it', mine: 'your other dreams', theirs: 'every opposing dream', all: 'every dream', weak: 'the weakest opposing dream', strong: 'the strongest opposing dream', any: 'a random opposing dream', any2: 'another of your dreams, at random', pick: 'an opposing dream', pal: 'one of your dreams', it: 'it', kin: 'your other dreams of its line' };
const many = new Set(['beside', 'mine', 'theirs', 'all', 'kin']), sgn = (n) => (n < 0 ? '−' + -n : '+' + n), num = ['no', 'a', 'two', 'three', 'four'];
const WHEN = { arrive: 'When it arrives', dawn: 'As your turn begins', ring: 'When it strikes', hit: 'When it strikes the sleeper', kill: 'When it ends a dream', gone: 'When it’s gone', friend: 'When another of your dreams arrives', loss: 'When another of your dreams is gone', noise: 'When you play a noise', moved: 'When it changes berth', hurt: 'When it’s hurt' };
const GIVES = { quick: ['is Quick now', 'are Quick now'], guard: ['stands Guard now', 'stand Guard now'], flit: ['can Flit now', 'can Flit now'], twice: ['strikes Twice now', 'strike Twice now'], veil: ['has a Veil now', 'have a Veil now'], thorn: ['has Thorn', 'have Thorn'] };
const IN = { fetch: (n) => `take back ${n > 1 ? num[n] + ' lost dreams' : 'a lost dream'} at random` };
function phrase([op, a, b, c], noise, seen) {
  let w = WHOM[a]; if (a === 'self') { if (op === 'hurt') return `it’s hurt for ${b}`; w = 'it'; } if (a === 'any2' && op !== 'hurt') w = 'another of your dreams (at random)'; if (noise && a === 'mine') w = 'your dreams'; if (seen && a === seen) w = 'it';
  switch (op) {
    case 'hurt': return `hurt ${w} for ${b}`; case 'heal': return `heal ${w} by ${b}`;
    case 'wake': return a === 'self' ? `you lose ${b} sleep` : `they lose ${a} sleep`; case 'rest': return `you get back ${a} sleep`;
    case 'draw': return a === '1' ? 'draw a card' : `draw ${num[a]} cards`; case 'depth': return `you have ${a} more depth this turn`; case 'toss': return `they lose ${a === '1' ? 'a card' : num[a] + ' cards'} from their hand, at random`;
    case 'fetch': return IN.fetch(+a); case 'recall': return 'it goes back to your hand';
    case 'grow': { const P = +b, Hh = +c, s = [P && `${sgn(P)} power`, Hh && `${sgn(Hh)} health`].filter(Boolean).join(' and '); return `${w} ${many.has(a) && w !== 'it' && a !== 'theirs' && a !== 'all' ? 'get' : 'gets'} ${s}`; }
    case 'give': return `${w} ${GIVES[b][many.has(a) && w !== 'it' ? 1 : 0]}${c ? ' ' + c : ''}`;
    case 'send': return `send ${w} back to their hand`; case 'shove': return `${w} ${'is pushed one berth along'}`;
    case 'gone': return `${w} is gone`; case 'hush': return `${w} forgets everything it does`;
    case 'call': { const n = +a[a.length - 1] || 1; return n; }
  }
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
// a card's words, a line for each thing: [[a bold word, the rest]]
export function words(c) {
  const out = []; for (const k in c.kw) out.push([cap(k) + (['thorn', 'mend'].includes(k) ? ' ' + c.kw[k] : ''), '']);
  if (c.pow === 'lost') out.push(['', 'It has 1 more power for every two of your dreams that have been lost.']);
  if (c.aura) out.push(['', `Your dreams beside it have ${[c.aura[0] && sgn(c.aura[0]) + ' power', c.aura[1] && sgn(c.aura[1]) + ' health'].filter(Boolean).join(' and ')}.`]);
  for (const when in c.on) {
    const L = []; let seen = null; for (const a of c.on[when]) { if (a[0] === 'call') { const n = +a[a.length - 1], nm = a.slice(1, -1).join(' '), t = CARDS[slug(nm)]; L.push(`${num[n]} ${nm}${n > 1 && nm !== 'Sheep' ? 's' : ''} (${t.p}/${t.h}${Object.keys(t.kw).length ? ', ' + Object.keys(t.kw)[0] : ''}) ${n > 1 ? 'come' : 'comes'}`); } else L.push(phrase(a, c.noise, seen)); if (['pick', 'pal', 'facing', 'strong'].includes(a[1])) seen = a[1]; }
    const s = L.length > 1 ? L.slice(0, -1).join(', ') + ', and ' + L[L.length - 1] : L[0]; out.push(['', c.noise ? cap(s) + '.' : `${WHEN[when]}, ${s}.`]);
  }
  return out;
}
export const callOf = (a) => slug(a.slice(1, -1).join(' '));
