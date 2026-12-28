// Carriage: the disks in the box beside the old computer. Each is a whole program in Shunt (../js/shunt.js), there to
// be run, read and changed. "sky" is what the computer is doing when you first walk in.
// (Yappy Pete is eight thousand lines, so he has a file to himself)
import { PETE } from './pete-disk.js';
export const DISKS = [
{ name: 'sky', note: 'what is up tonight', text: `# what's up tonight. Press a key to get to the prompt

line row with a, b
  own dots
  put a in dots
  while length(dots) < 14
    put dots & "." in dots
  end
  say "  " & dots, b
end

forever
  clear
  ink 3
  say ""
  say "  " & upper(date), " ", clock
  say ""
  for each p in planets
    put up(p) in high
    if high > 0
      ink 2
      run row upper(p), high & " degrees up"
    else
      ink 1
      run row upper(p), "not up"
    end
  end
  put pointing in aim
  if aim is not nothing
    ink 3
    say ""
    say "  pointing at"
    say "  " & round(aim[1], 2), "hours across,", round(aim[2], 1), "up"
  end
  ink 2
  say ""
  say "  press a key"
  repeat 20
    wait 0.1
    if key is not nothing
      clear
      stop
    end
  end
end` },
{ name: 'parcels', note: 'a game: catch them (left and right)', text: `# parcels. Left and right move the tray
put 160 in x
put 0 in caught
put 3 in lives
put random(10, 300) in px
put 0 in py

while lives > 0
  if held("left")
    put most(0, x - 6) in x
  end
  if held("right")
    put least(290, x + 6) in x
  end
  add 2 + caught / 4 to py
  if py > 215
    if px > x - 10 and px < x + 30
      add 1 to caught
      beep 900, 0.08
    else
      take 1 from lives
      beep 150, 0.3
    end
    put random(10, 300) in px
    put 0 in py
  end
  clear
  letters "caught " & caught at 4, 4
  letters "lives " & lives at 260, 4
  block x, 225, 30, 6
  box px, py, 10, 10
  wait 0.03
end

if caught > kept("parcels", 0)
  keep "parcels", caught
end
clear
letters "THE END" at 98, 90, 3
letters "you caught " & caught at 118, 130
letters "the best is " & kept("parcels") at 118, 145
cursor 1, 22` },
{ name: 'snake', note: 'a game: the train that eats (arrows)', text: `# snake: a train that couples on a wagon for everything it eats
put 12 in size          # how big a square is
put 26 in wide
put 18 in high

line square with x, y
  block 4 + x * size, 20 + y * size, size - 1, size - 1
end

line free with x, y
  for each w in snake
    if w[1] = x and w[2] = y
      send back no
    end
  end
  send back yes
end

line newfood
  forever
    put random(0, wide - 1) in fx
    put random(0, high - 1) in fy
    if free(fx, fy)
      leave
    end
  end
end

put [[10, 9], [11, 9], [12, 9]] in snake
put 1 in dx
put 0 in dy
put 0 in eaten
put 0.14 in pace
run newfood

forever
  # every key pressed since last time, but never straight back
  put key in k
  if k = "left" and dx = 0
    put -1 in dx
    put 0 in dy
  else if k = "right" and dx = 0
    put 1 in dx
    put 0 in dy
  else if k = "up" and dy = 0
    put 0 in dx
    put -1 in dy
  else if k = "down" and dy = 0
    put 0 in dx
    put 1 in dy
  end

  put snake[length(snake)] in front
  put front[1] + dx in x
  put front[2] + dy in y
  if x < 0 or y < 0 or x >= wide or y >= high or not free(x, y)
    leave
  end
  couple [x, y] to snake
  if x = fx and y = fy
    add 1 to eaten
    beep 700 + eaten * 20, 0.07
    put most(0.05, pace * 0.97) in pace
    run newfood
  else
    uncouple snake[1]
  end

  clear
  ink 2
  letters "wagons " & length(snake) at 4, 5
  box 2, 18, wide * size + 3, high * size + 3
  for each w in snake
    run square w[1], w[2]
  end
  ink 3
  run square x, y
  disc 9 + fx * size, 25 + fy * size, 4
  wait pace
end

play "e4 d# d c#:3" at 400
if eaten > kept("snake", 0)
  keep "snake", eaten
end
ink 3
block 70, 95, 180, 50
ink 0
letters "OFF THE RAILS" at 82, 102, 2
letters "ate " & eaten & "   best " & kept("snake") at 110, 128
ink 3
cursor 1, 1
pause` },
{ name: 'fortune', note: 'it knows', text: `# fortune: ask it anything
put ["Yes.", "No.", "Not on this train.", "Ask the barman.", "Only if you're running late.", "It already has.", "Twice, and you'll enjoy the second one.", "Yes, but not for you.", "The answer is in the luggage.", "Sleep on it."] in answers
put ["a tall person", "somebody with cold hands", "a person who hums", "an enemy", "the cook", "somebody you've met already"] in whom
put ["will give you a boiled egg", "knows what you did", "is about to ask you for money", "thinks you're somebody else", "would like to be asked to dance", "has been saying nice things about you"] in what

clear
say "THE MACHINE KNOWS"
say ""
ask "Your name, please?" in name
if name = ""
  put "whoever you are" in name
end

forever
  say ""
  ask "Ask me something, " & name & ":" in q
  if q = "" or q = "bye"
    leave
  end
  write "Thinking"
  repeat random(3, 7)
    write "."
    beep random(200, 900), 0.05
    wait 0.3
  end
  say ""
  if random(1, 3) = 1
    say "Before that:", pick(whom), pick(what) & "."
  end
  say pick(answers)
end
say "It is " & clock & ". You will leave this computer now."` },
{ name: 'corridor', note: 'an adventure, in words', text: `# corridor: a small adventure. Read this and you'll spoil it
put ["a corridor", "a sleeping compartment", "the luggage van", "the guard's seat"] in rooms
put ["It runs both ways. All the lamps are out.", "The bed is warm. There's nobody in it.", "Trunks to the ceiling. One of them is ticking.", "A folding seat, a flask, a hook with nothing on it."] in looks
# where each way leads: north, south, east, west. 0 is nowhere
put [[3, 4, 2, 0], [0, 0, 0, 1], [0, 1, 0, 0], [1, 0, 0, 0]] in ways
put ["north", "south", "east", "west"] in names
put [0, 2, 0, 4] in thing        # what's lying in each room
put ["", "a key", "", "a lamp"] in things
put [] in pockets
put 1 in at_
put 0 in goes
put no in opened

line has with what
  send back find(what, pockets) > 0
end

line describe
  say ""
  if at_ = 3 and not has("a lamp")
    say "It's too dark to see anything. Something is ticking."
    send back
  end
  say "You're in", rooms[at_] & ".", looks[at_]
  if thing[at_] > 0
    say "There's", things[thing[at_]], "here."
  end
  for n from 1 to 4
    if ways[at_][n] > 0
      write "You can go " & names[n] & ". "
    end
  end
  say ""
end

clear
say "THE CORRIDOR"
say ""
say "You wake up standing. The train is moving. It is twenty past three, and it has been for a while."
say "(Try: north, south, east, west, take, open, look, pockets.)"
run describe

while not opened
  say ""
  ask ">" in said
  add 1 to goes
  put split(said, " ")[1] in w
  put find(w, names) in n
  if n = 0 and length(w) = 1
    for q from 1 to 4
      if part(names[q], 1, 1) = w
        put q in n
      end
    end
  end
  if n > 0
    if ways[at_][n] = 0
      say "There's only wall there."
    else
      put ways[at_][n] in at_
      run describe
    end
  else if w = "look"
    run describe
  else if w = "take" or w = "get"
    if thing[at_] > 0
      say "You have", things[thing[at_]] & "."
      couple things[thing[at_]] to pockets
      put 0 in thing[at_]
    else
      say "There's nothing here you'd want."
    end
  else if w = "pockets"
    if length(pockets) = 0
      say "Fluff."
    else
      say "You have", join(pockets, " and ") & "."
    end
  else if w = "open"
    if at_ <> 3
      say "There's nothing here to open."
    else if not has("a lamp")
      say "You feel about in the dark. It ticks louder."
    else if not has("a key")
      say "The ticking trunk is locked."
    else
      put yes in opened
    end
  else
    say "You think about that, and don't."
  end
end

say ""
say "The key turns. Inside is a clock, and somebody has stopped it with a folded ticket. You take the ticket out."
wait 2
beep 1200, 0.05
wait 1
beep 1200, 0.05
wait 1
say ""
say "It's twenty-one minutes past three."
say ""
say "You did it in", goes, "goes."` },
{ name: 'chess', note: 'play it, and find out about the club', text: `# chess: against the computer, as good or as bad as you like.
# Arrows and space. The club's book is in here somewhere
put 24 in size
put 6 in left
put 30 in top
put "abcdefgh" in files

# the men, a dot at a time. The black ones are the same, hollowed out
put ["p", "n", "b", "r", "q", "k"] in kinds
put [] in solid
couple ["...###...", "..#####..", "..#####..", "...###...", "...###...", "..#####..", ".#######.", ".#######."] to solid
couple ["...##.#..", "..######.", ".########", ".####.###", "...####..", "..####...", ".#######.", ".#######."] to solid
couple ["....#....", "...###...", "..##.##..", "..#...#..", "..##.##..", "...###...", ".#######.", ".#######."] to solid
couple [".##.#.##.", ".#######.", "..#####..", "..#####..", "..#####..", "..#####..", ".#######.", ".#######."] to solid
couple ["#...#...#", "##.###.##", "#########", ".#######.", "..#####..", "..#####..", ".#######.", ".#######."] to solid
couple ["....#....", "...###...", "....#....", ".###.###.", "#########", ".#######.", "..#####..", ".#######."] to solid

line hollow with a
  own out, row, r, c, d
  put [] in out
  for r from 1 to length(a)
    put "" in row
    for c from 1 to 9
      put part(a[r], c, 1) in d
      if d = "#" and r > 1 and r < length(a) and c > 1 and c < 9
        if part(a[r], c - 1, 1) = "#" and part(a[r], c + 1, 1) = "#" and part(a[r - 1], c, 1) = "#" and part(a[r + 1], c, 1) = "#"
          put "." in d
        end
      end
      put row & d in row
    end
    couple row to out
  end
  send back out
end
put [] in empty
for each a in solid
  couple hollow(a) to empty
end

line name with x, y
  send back part(files, x, 1) & (9 - y)
end
line man with g, x, y
  send back part(g, (y - 1) * 8 + x, 1)
end
line white with p
  send back code(p) < 97 and p <> "."
end

line board
  own x, y, p, k, sx, sy
  clear
  ink 3
  letters "THE LONG LINE CHESS CLUB" at left, 8
  ink 1
  box left - 2, top - 2, size * 8 + 3, size * 8 + 3
  for y from 1 to 8
    for x from 1 to 8
      put left + (x - 1) * size in sx
      put top + (y - 1) * size in sy
      if (x + y) mod 2 = 0
        ink 1
        block sx, sy, size - 1, size - 1
      end
      put man(game, x, y) in p
      if p <> "."
        put find(lower(p), kinds) in k
        if white(p)
          ink 0
          block sx + 2, sy + 2, 20, 19
          ink 3
          shape solid[k] at sx + 3, sy + 3, 2
        else
          ink 0
          block sx + 2, sy + 2, 20, 19
          ink 2
          shape empty[k] at sx + 3, sy + 3, 2
        end
      end
      if name(x, y) = held_
        ink 3
        box sx, sy, size - 1, size - 1
        box sx + 1, sy + 1, size - 3, size - 3
      end
      if held_ <> "" and find(held_ & name(x, y), can) > 0
        ink 3
        disc sx + 11, sy + 11, 2
      end
    end
  end
  ink 3
  box left + (cx - 1) * size - 1, top + (cy - 1) * size - 1, size + 1, size + 1
  ink 2
  letters "you are white" at 212, 34
  letters "strength " & strong at 212, 48
  put 70 in sy
  for each p in part(told, most(1, length(told) - 11), 12)
    letters p at 212, sy
    add 10 to sy
  end
  ink 3
  letters news at 212, 200
  ink 1
  letters "q gives up" at 212, 214
end

line play_it
  own k, mv, n, says
  put chessmen in game
  put 5 in cx
  put 7 in cy
  put "" in held_
  put [] in told
  put 0 in n
  forever
    # you
    put chessmoves(game) in can
    put chesssays(game) in says
    if says = "mate" or says = "stalemate"
      put says in news
      if says = "mate"
        put "It wins." in news
      end
      leave
    end
    put "your move" in news
    if says = "check"
      put "check" in news
    end
    put "" in mv
    run board
    while mv = ""
      put key in k
      if k is not nothing
        if k = "left"
          put most(1, cx - 1) in cx
        else if k = "right"
          put least(8, cx + 1) in cx
        else if k = "up"
          put most(1, cy - 1) in cy
        else if k = "down"
          put least(8, cy + 1) in cy
        else if k = "q"
          put "you gave up" in news
          put "gone" in mv
        else if k = "space" or k = "enter"
          if held_ <> "" and find(held_ & name(cx, cy), can) > 0
            put held_ & name(cx, cy) in mv
            put "" in held_
          else if white(man(game, cx, cy))
            put name(cx, cy) in held_
          else
            put "" in held_
          end
        end
        if mv = ""
          run board
        end
      end
      wait 0.02
    end
    if mv = "gone"
      leave
    end
    put chessafter(game, mv) in game
    add 1 to n
    couple n & " " & mv to told
    beep 620, 0.04
    # the computer
    put chesssays(game) in says
    if says = "mate" or says = "stalemate"
      put says in news
      if says = "mate"
        put "You win!" in news
      end
      leave
    end
    put "thinking" in news
    run board
    wait 0.4
    put nothing in mv
    while mv is nothing
      put chessthink(game, strong) in mv
      wait 0.1
    end
    put chessafter(game, mv) in game
    put told[length(told)] & " " & mv in told[length(told)]
    beep 420, 0.04
  end
  run board
  wait 0.5
  pause
end

line book
  own all, from_, n, k, r
  put standings("chess") in all
  put 1 in from_
  forever
    clear
    ink 3
    say " THE MEMBERS' BOOK. Not to be left lying about."
    ink 1
    say ""
    for n from 0 to 17
      put from_ + n in r
      if r <= length(all)
        ink 2
        if all[r][1] = "you"
          ink 3
        end
        cursor 2, 3 + n
        write part("  " & r, length("  " & r) - 1, 2) & "  " & part(all[r][1], 1, 9)
        cursor 16, 3 + n
        write all[r][2]
        ink 1
        cursor 22, 3 + n
        write part(all[r][3], 1, 31)
      end
    end
    cursor 2, 23
    ink 1
    write "down and up turn the page. q shuts it"
    put nothing in k
    while k is nothing
      wait 0.05
      put key in k
    end
    if k = "down" and from_ + 18 <= length(all)
      add 18 to from_
    else if k = "up"
      put most(1, from_ - 18) in from_
    else if k = "q" or k = "enter" or k = "space"
      leave
    end
  end
end

line club
  own k
  clear
  ink 3
  say " ABOUT THE CLUB"
  ink 2
  say ""
  say " The Long Line Chess Club meets in the games car,"
  say " mornings, at the board by the window. Anybody"
  say " aboard may be asked for a game, and nobody has"
  say " ever been known to refuse one."
  say ""
  say " A good win counts for more than an easy one, and"
  say " losing to somebody better than you costs very"
  say " little. The secretary writes it all down."
  say ""
  say " Members are asked not to look in the book."
  say ""
  ink 1
  say " It is under B."
  forever
    put key in k
    if k = "b"
      run book
      leave
    else if k is not nothing
      leave
    end
    wait 0.05
  end
end

put kept("chess strength", 1000) in strong
put "" in news
forever
  clear
  ink 3
  letters "CHESS" at 100, 28, 4
  shape solid[6] at 40, 24, 4
  shape empty[6] at 240, 24, 4
  ink 2
  letters "1   play" at 100, 100
  letters "2   about the club" at 100, 118
  letters "q   leave" at 100, 136
  ink 3
  letters "how strong:  < " & strong & " >" at 100, 166
  ink 1
  letters "left and right change it. 400 is easy" at 46, 196
  wait 0.05
  put key in k
  if k = "left"
    put most(400, strong - 100) in strong
    keep "chess strength", strong
  else if k = "right"
    put least(2200, strong + 100) in strong
    keep "chess strength", strong
  else if k = "1" or k = "enter" or k = "space"
    run play_it
  else if k = "2"
    run club
  else if k = "q"
    clear
    ink 3
    stop
  end
end` },
{ name: 'endgame', note: 'how long the journey is', text: `# endgame: how long the journey is. It has one setting
line days_ with n
  if n = 0
    send back "TODAY"
  else if n = 1
    send back "TOMORROW"
  end
  send back n & " DAYS"
end

put enddays in n
put "" in typed
put no in changed
forever
  clear
  ink 1
  box 20, 20, 280, 200
  ink 3
  letters "ENDGAME" at 107, 34, 3 - 1
  ink 2
  letters "this journey ends in" at 100, 76
  ink 3
  if typed <> ""
    put typed & "_" in t
  else
    put days_(n) in t
  end
  letters t at 160 - length(t) * 9, 98, 3
  ink 1
  letters "at some hour of that day, and no telling when" at 28, 140
  letters "left and right, or type it. Enter sets it" at 40, 178
  letters "q leaves it as it was" at 98, 192
  if changed
    ink 2
    letters "not set yet" at 128, 156
  end
  wait 0.05
  put key in k
  if k is not nothing
    if k = "left"
      put most(0, n - 1) in n
      put "" in typed
      put yes in changed
    else if k = "right"
      put least(9999, n + 1) in n
      put "" in typed
      put yes in changed
    else if k = "backspace"
      put part(typed, 1, most(0, length(typed) - 1)) in typed
    else if find(k, "0123456789") > 0 and length(k) = 1 and length(typed) < 4
      put typed & k in typed
      put yes in changed
    else if k = "enter"
      if typed <> ""
        put number(typed) in n
      end
      endin n
      beep 220, 0.4
      clear
      ink 3
      letters "SET." at 124, 90, 3
      ink 2
      put "The journey ends " & lower(days_(n)) & "." in t
      if n > 1
        put "The journey ends in " & n & " days." in t
      end
      letters t at 160 - length(t) * 3, 130
      wait 2
      clear
      ink 3
      stop
    else if k = "q"
      clear
      ink 3
      stop
    end
  end
end` },
{ name: 'pete', note: 'he knows everything. Ask him', text: PETE },
{ name: 'barbell', note: 'rings when somebody goes in the bar', text: `# barbell: leave this running, and go for a walk
clear
say "Watching the bar. Get up if you like: I'll ring."
say ""
put who("bar") in before
forever
  put who("bar") in now_
  for each p in now_
    if find(p, before) = 0
      bell
      say clock & "  in:  " & p
    end
  end
  for each p in before
    if find(p, now_) = 0
      say clock & "  out: " & p
    end
  end
  put now_ in before
  wait 0.5
end` },
{ name: 'whereabouts', note: 'where everybody is', text: `# whereabouts: the whole train, and who's in each car
forever
  clear
  ink 3
  say clock & "   " & length(people), "aboard, and you"
  put 1 in n
  for each c in cars
    add 1 to n
    ink 1
    if c = here
      ink 3
    end
    cursor 1, n + 1
    write part(n & "   ", 1, 3) & part(c & "                 ", 1, 18)
    ink 2
    put who(n) in w
    if length(w) > 3
      write length(w), "people"
    else
      write part(join(w, ", "), 1, 30)
    end
  end
  ink 1
  cursor 1, 23
  write "press a key to stop"
  repeat 20
    wait 0.1
    if key is not nothing
      clear
      ink 3
      stop
    end
  end
end` },
{ name: 'disco', note: 'goes in the lounge. Sorry', text: `# disco: the lounge car, for about half a minute. Go and look
clear
say "It's on, in the lounge."
announce "There is dancing in the lounge car."
blinds "lounge", yes
put "c3 c4 c3 c4 f3 f4 f3 f4 g3 g4 g3 g4 c3 c4 g3 b3" in bass
repeat 6
  play bass at 480
  while playing
    lights "lounge", random(0, 10) / 10
    wait 0.12
  end
end
lights "lounge", yes
blinds "lounge", no
say "That's enough of that."` },
{ name: 'piano', note: 'play it on the middle row of keys', text: `# piano: the keys a to k are the notes c to c
put ["a", "w", "s", "e", "d", "f", "t", "g", "y", "h", "u", "j", "k"] in keys
put ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a4", "a#4", "b4", "c5"] in notes
clear
letters "play me: a s d f g h j k" at 80, 40
letters "(w e t y u are the black ones, space stops)" at 32, 56
for n from 0 to 7
  box 60 + n * 25, 90, 24, 80
end
for each n in [1, 2, 4, 5, 6]
  block 52 + n * 25, 90, 15, 48
end
cursor 1, 21
forever
  put key in k
  if k = "space"
    leave
  end
  put find(k & "", keys) in n
  if n > 0
    beep notes[n], 0.25
    write notes[n], ""
  end
  wait 0.01
end` },
{ name: 'stars', note: 'the view ahead', text: `# stars: coming towards you
put [] in stars
repeat 90
  couple [random(-160, 160), random(-120, 120), random(1, 100)] to stars
end
forever
  clear
  for each s in stars
    take 1.5 from s[3]
    if s[3] < 2
      put random(-160, 160) in s[1]
      put random(-120, 120) in s[2]
      put 100 in s[3]
    end
    put 160 + s[1] * 30 / s[3] in x
    put 120 + s[2] * 30 / s[3] in y
    if s[3] > 60
      ink 1
      dot x, y
    else if s[3] > 25
      ink 2
      dot x, y
    else
      ink 3
      block x, y, 2, 2
    end
  end
  wait 0.03
  if key is not nothing
    clear
    stop
  end
end` },
{ name: 'echo', note: 'a dark cave. Call, and listen', text: `# echo: you are a bat in a cave with no light.
# SPACE calls. You see rock only when your call gets
# to it. The way out is under the stars.
#   arrows look     w s fly     a d sidestep
# (Echo began as a page at mondayjeffrey.com/echo)

line rock with x, y, z
  # the whole cave. Less than 0 is inside the rock
  own a, b, c, s
  put x + sin(y * 7.45) * 3 in a
  put y + sin(z * 7.45) * 3 in b
  put z + sin(x * 7.45) * 3 in c
  put sin(a * 17.19) * cos(c * 17.19) in s
  add sin(b * 17.19) * cos(a * 17.19) to s
  add sin(c * 17.19) * cos(b * 17.19) to s
  # past z 150 there is no rock at all: the mouth
  send back most((abs(s) - 0.3) * 1.2, c - 150)
end

line face
  # which way is ahead, right and over your head
  put sin(yaw) * cos(pitch) in fx
  put sin(pitch) in fy
  put cos(yaw) * cos(pitch) in fz
  put cos(yaw) in rx
  put 0 - sin(yaw) in rz
  put 0 - sin(pitch) * sin(yaw) in ux
  put cos(pitch) in uy
  put 0 - sin(pitch) * cos(yaw) in uz
end

line far with dx, dy, dz
  # how far it is to rock, that way
  own t, h
  put 0.3 in t
  while t < 99
    put rock(x + dx * t, y + dy * t, z + dz * t) in h
    if h < 0.03
      leave
    end
    add most(h, 0.3) to t
  end
  send back t
end

line shade with a, b, c, dx, dy, dz, t
  # one place the call reached: how much comes back
  own h, nx, ny, nz, n, open, v, ink_, worm
  put rock(a, b, c) in h
  put rock(a + 0.2, b, c) - h in nx
  put rock(a, b + 0.2, c) - h in ny
  put rock(a, b, c + 0.2) - h in nz
  put sqrt(nx*nx + ny*ny + nz*nz) + 0.00001 in n
  put nx / n in nx
  put ny / n in ny
  put nz / n in nz
  # crevices get less of everything
  put rock(a + nx/2, b + ny/2, c + nz/2) * 2 in open
  put least(1, most(0.1, open)) in open
  put most(0, 0 - nx*dx - ny*dy - nz*dz) in v
  put open * (0.1 + 0.9 * v^2) / (1 + t*t*0.003) in v
  # moonlight, near the mouth
  if c > 110
    add (c - 110) / 130 to v
  end
  put 1 in ink_
  if v > 0.2
    put 2 in ink_
  end
  if v > 0.45
    put 3 in ink_
  end
  # glow-worms live on some ceilings, always the same
  put floor(a*2)*71 + floor(b*2)*113 + floor(c*2)*197 in n
  put ny < -0.6 and n mod 29 = 0 in worm
  send back [a, b, c, ink_, worm]
end

line spot with p, bright
  # put one dot of the cave where it is from here
  own a, b, c, d, sx, sy, s
  put p[1] - x in a
  put p[2] - y in b
  put p[3] - z in c
  put a*fx + b*fy + c*fz in d
  if d < 0.4
    send back
  end
  put 160 + (a*rx + c*rz) * 156 / d in sx
  put 105 - (a*ux + b*uy + c*uz) * 156 / d in sy
  if sx < 0 or sx > 317 or sy < 10 or sy > 196
    send back
  end
  put 1 in s
  if d < 16
    put 2 in s
  end
  if d < 7
    put 3 in s
  end
  ink bright
  block sx, sy, s, s
end

line signs
  # the mark at the top is the way to the mouth
  own off
  put (yaw + 180) mod 360 - 180 in off
  ink 3
  if abs(off) < 150
    block 159 - off, 2, 3, 6
  else
    letters "behind you" at 130, 0
  end
  ink 2
  for n from 1 to 3
    letters said[n] at 1, 200 + n * 10
  end
end

line paint
  # everything you still remember, from where you are
  own i
  run face
  clear
  for each p in cloud
    put p[4] - faded in i
    if p[5]
      put 3 in i
    end
    if i > 0
      run spot p, i
    end
  end
  run signs
end

line listen with name_, n, d, hz
  # an echo comes back after sound goes there and back
  if d < 98
    put 2 * d / 34.3 in s
    put name_ & ": echo after " & round(s, 2) & " s, " in m
    put m & "wall " & round(d, 1) & " m away" in m
    couple [called + s, n, m, hz, d] to coming
  end
end

line hearing
  put [] in later
  for each e in coming
    if timer >= e[1]
      put e[3] in said[e[2]]
      beep e[4], most(0.02, 0.09 - e[5] / 600)
      ink 2
      letters said[e[2]] at 1, 200 + e[2] * 10
    else
      couple e to later
    end
  end
  put later in coming
end

line call
  run face
  add 1 to calls
  play "a7 e7 c7 a6" at 2000
  put timer in called
  put ["", "", ""] in said
  put [] in coming
  run listen "ahead", 1, far(fx, fy, fz), 1760
  run listen "left", 2, far(0 - rx, 0, 0 - rz), 880
  run listen "right", 3, far(rx, 0, rz), 1175

  # the call goes out as lots of little rays
  put [] in rays
  for sy from 13 to 193 step 5
    for sx from 2 to 317 step 5
      put sx + random(-2, 2) in px_
      put sy + random(-2, 2) in py_
      put (px_ - 160) / 156 in a
      put (105 - py_) / 156 in b
      put fx + rx*a + ux*b in dx
      put fy + uy*b in dy
      put fz + rz*a + uz*b in dz
      put sqrt(dx*dx + dy*dy + dz*dz) in n
      couple [dx/n, dy/n, dz/n, 0.3, px_, py_] to rays
    end
  end

  clear
  put 0 in faded
  run signs
  put [] in cloud
  put [] in front
  put 0 in wave
  while length(rays) > 0 and wave < 42
    add 2 to wave
    while timer - called < wave / 34.3
      wait 0.01
    end
    put [] in going
    put [] in new_
    for each q in rays
      put q[4] in t
      while t < wave
        put rock(x+q[1]*t, y+q[2]*t, z+q[3]*t) in h
        if h < 0.03
          leave
        end
        add most(h, 0.3) to t
      end
      if t < wave
        put x + q[1]*t in a
        put y + q[2]*t in b
        put z + q[3]*t in c
        put shade(a, b, c, q[1], q[2], q[3], t) in p
        couple p to cloud
        # the front of the wave is the brightest thing
        ink 3
        block q[5], q[6], 2, 2
        couple [p, q[5], q[6], t] to new_
      else
        put t in q[4]
        couple q to going
      end
    end
    put going in rays
    # behind the front, each dot settles to its own shade
    for each f in front
      ink 0
      block f[2], f[3], 3, 3
      put f[1] in p
      ink p[4]
      put 1 in s
      if f[4] < 16
        put 2 in s
      end
      if f[4] < 7
        put 3 in s
      end
      block f[2], f[3], s, s
    end
    put new_ in front
    run hearing
  end
  # rays that got out of the mouth find the stars
  for each q in rays
    if z + q[3] * wave > 150 and random(1, 2) = 1
      put [x + q[1]*900, y + q[2]*900] in p
      couple z + q[3]*900 to p
      couple 3 to p
      couple yes to p
      couple p to cloud
    end
  end
  wait 0.05
  run paint
  put timer in heard
end

line stars
  clear
  for n from 1 to 260
    ink random(1, 3)
    dot random(0, 319), random(0, 190)
  end
  ink 3
  disc 232, 52, 13
  ink 0
  disc 238, 48, 12
  ink 3
  put floor((timer) / 60) in mins
  put floor(timer mod 60) in secs
  letters "Out, under the stars," at 97, 200
  put "after " & mins & " min " & secs & " s and " in m
  put " calls." in s
  if calls = 1
    put " call." in s
  end
  letters m & calls & s at 76, 212
end

put -9.5 in x
put -7.5 in y
put 0 in z
put 0 in yaw
put 0 in pitch
put [] in cloud
put [] in coming
put ["", "", ""] in said
put 0 in calls
put 0 in faded
put 0 in heard

clear
ink 3
letters "ECHO" at 112, 24, 4
ink 2
letters "You are a bat in a dark cave." at 73, 80
letters "SPACE  call, and watch the sound go out" at 43, 104
letters "ARROWS look about" at 43, 118
letters "W S    fly      A D  step sideways" at 43, 132
letters "Sound is slowed ten times." at 82, 160
letters "The way out is ahead, at the mark." at 58, 172

put timer in last
forever
  put least(0.4, timer - last) in dt
  put timer in last
  put no in moved

  put key in k
  if k = "space"
    run call
    put timer in last
  end

  # looking
  put 80 * dt in turn
  if held("left")
    take turn from yaw
    put yes in moved
  end
  if held("right")
    add turn to yaw
    put yes in moved
  end
  if held("up")
    put least(75, pitch + turn) in pitch
    put yes in moved
  end
  if held("down")
    put most(-75, pitch - turn) in pitch
    put yes in moved
  end

  # flying
  put 0 in go
  put 0 in side
  if held("w")
    add 1 to go
  end
  if held("s")
    take 1 from go
  end
  if held("d")
    add 1 to side
  end
  if held("a")
    take 1 from side
  end
  if go <> 0 or side <> 0
    run face
    add (fx*go + rx*side) * 5 * dt to x
    add fy*go * 5 * dt to y
    add (fz*go + rz*side) * 5 * dt to z
    put yes in moved
    # keep out of the rock
    put rock(x, y, z) in h
    if h < 0.6
      put rock(x + 0.2, y, z) - h in nx
      put rock(x, y + 0.2, z) - h in ny
      put rock(x, y, z + 0.2) - h in nz
      put sqrt(nx*nx + ny*ny + nz*nz) + 0.00001 in n
      add nx / n * (0.6 - h) to x
      add ny / n * (0.6 - h) to y
      add nz / n * (0.6 - h) to z
    end
    if z > 152
      leave
    end
  end

  # the memory of a call fades, faintest dots first
  put faded in was
  if length(cloud) > 0
    put least(3, floor((timer - heard) / 7)) in faded
  end
  run hearing
  if moved or faded <> was
    run paint
  end
  wait 0.02
end

run stars
beep 880, 0.2
wait 0.25
beep 1320, 0.5
wait 0.6
put key in k
pause` },
{ name: 'coast', note: 'a map with no end. Slow. Worth it', text: `# coast: the edge of a very old shape. Change these three to go closer
put -0.6 in middlex
put 0 in middley
put 2.6 in across

clear
for y from 0 to 239 step 2
  for x from 0 to 319 step 2
    put middlex + (x - 160) / 320 * across in a
    put middley + (y - 120) / 320 * across in b
    put 0 in p
    put 0 in q
    put 0 in n
    while n < 40 and p * p + q * q < 4
      put p * p - q * q + a in t
      put 2 * p * q + b in q
      put t in p
      add 1 to n
    end
    if n < 40
      ink n mod 4
      block x, y, 2, 2
    end
  end
end
ink 3
pause` },
];
