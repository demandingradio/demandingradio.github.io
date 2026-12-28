// A copy, made by game.mjs in the llm dev folder. Don't edit it here.
// Yappy Pete's program, in Shunt: the disk called pete, in the box (disks.js).
export const PETE = `# YAPPY PETE. Knows everything. Ask him.
# This program decides what he does. What he SAYS is in his
# drawer, thousands of lines of it, and two words reach in:
# hear listens to you, and saying takes from a named bag.
# Look for "how pete picks what to say", and for think.

# ---------- small tools ----------
line has with p
  send back find(" " & p & " ", s) > 0
end

line hasany with list
  for each p in split(list, ",")
    if has(p)
      send back yes
    end
  end
  send back no
end

line starts with p
  send back find(" " & p & " ", s) = 1
end

line startsany with list
  for each p in split(list, ",")
    if starts(p)
      send back yes
    end
  end
  send back no
end

# does the line read like a question?
line questiony
  send back asking or startsany("what,who,where,when,how,why,which,whose,is,are,does,did,do you,can you,could you,will you,would you,tell me what,tell me who,tell me how")
end

# is the whole line one of these?
line whole with list
  for each p in split(list, ",")
    if " " & p & " " = s
      send back yes
    end
  end
  send back no
end

line lookup with table, k
  own want, n
  put k & "=" in want
  put length(want) in n
  for each e in table
    if part(e, 1, n) = want
      send back part(e, n + 1, 9999)
    end
  end
  send back ""
end

line keyof with e
  send back split(e, "=")[1]
end

line valof with e
  send back part(e, length(keyof(e)) + 2, 9999)
end

# the longest entry of a table whose name is in what you said
line spot with table
  own best, blen, k
  put "" in best
  put 0 in blen
  for each e in table
    put keyof(e) in k
    if length(k) > blen and has(k)
      put e in best
      put length(k) in blen
    end
  end
  send back best
end

# one of a bag, not one said lately
line fresh with bag
  own c
  for t from 1 to 14
    put pick(bag) in c
    if find(c, used) = 0
      leave
    end
  end
  couple c to used
  if length(used) > 80
    uncouple used[1]
  end
  send back c
end

line cap with x
  if x = ""
    send back x
  end
  send back upper(part(x, 1, 1)) & part(x, 2, 999)
end

line isdigit with c
  send back length(c) = 1 and find(c, "0123456789") > 0
end

line isnum with t
  if t = ""
    send back no
  end
  for each c in t
    if find(c, "0123456789.") = 0
      send back no
    end
  end
  send back number(t) is not nothing
end

# a number that may have letters stuck on: 180km
line amount with t
  if t = "" or find(part(t, 1, 1), "0123456789") = 0
    send back nothing
  end
  send back number(t)
end

# words i to j of what you said, as you spelled them
line span with i, j
  own out
  put "" in out
  for q from i to least(j, length(raws))
    put out & " " & raws[q] in out
  end
  send back clip(out)
end

line clip with x
  own out
  put [] in out
  for each w in split(x, " ")
    if w <> ""
      couple w to out
    end
  end
  send back join(out, " ")
end

# where a word is among yours, or 0
line at_word with w
  send back find(w, toks)
end

# what comes after a phrase
line after with p
  own i
  put find(" " & p & " ", s) in i
  if i = 0
    send back ""
  end
  send back clip(part(s, i + length(p) + 2, 999))
end

# drop little words off the front of a thing
line bare with x
  own w
  put split(x, " ") in w
  while length(w) > 0 and find(w[1], ["a", "an", "the", "some", "about", "on", "of", "me", "my"]) > 0
    uncouple w[1]
  end
  while length(w) > 0 and find(w[length(w)], ["please", "now", "though", "then", "too", "instead", "anymore"]) > 0
    uncouple w
  end
  send back join(w, " ")
end

# your words said back the other way round
line flip with text
  own w, out, i, t, nx
  put split(text, " ") in w
  put [] in out
  put 1 in i
  while i <= length(w)
    put w[i] in t
    put "" in nx
    if i < length(w)
      put w[i + 1] in nx
    end
    if t = "i" and nx = "am"
      couple "you are" to out
      add 1 to i
    else if t = "you" and nx = "are"
      couple "I am" to out
      add 1 to i
    else if t = "are" and nx = "you"
      couple "am I" to out
      add 1 to i
    else if t = "i" and nx = "was"
      couple "you were" to out
      add 1 to i
    else if t = "you" and nx = "were"
      couple "I was" to out
      add 1 to i
    else if t = "you" and i > 1 and (i = length(w) or find(nx, ["so", "too", "at", "now", "anymore", "again", "and"]) > 0)
      couple "me" to out
    else
      put lookup(flips, t) in nx
      if nx <> ""
        couple nx to out
      else
        couple t to out
      end
    end
    add 1 to i
  end
  send back join(out, " ")
end

# ---------- reading what you typed ----------
line read with said
  own clean, c, prev_c, next_c, t, u, i, fixed, v
  put "" in clean
  put no in asking
  for i from 1 to length(said)
    put part(said, i, 1) in c
    put "" in prev_c
    if i > 1
      put part(said, i - 1, 1) in prev_c
    end
    put part(said, i + 1, 1) in next_c
    if lower(c) = "x" and isdigit(prev_c) and isdigit(next_c)
      put clean & " * " in clean
    else if find(c, "abcdefghijklmnopqrstuvwxyz0123456789'") > 0
      put clean & c in clean
    else if code(c) = 215
      put clean & " * " in clean
    else if code(c) = 247
      put clean & " / " in clean
    else if find(c, "+*/^=%") > 0
      put clean & " " & c & " " in clean
    else if c = "(" and next_c <> "" and find(next_c, "0123456789(-.") > 0
      put clean & " ( " in clean
    else if c = ")" and prev_c <> "" and find(prev_c, "0123456789)%") > 0
      put clean & " ) " in clean
    else if c = "-" and (isdigit(next_c) or (next_c = "(" and isdigit(prev_c)) or prev_c = " " or prev_c = ")")
      put clean & " - " in clean
    else if c = "." and isdigit(prev_c) and isdigit(next_c)
      put clean & c in clean
    else if c = "." and isdigit(next_c) and (prev_c = "" or find(prev_c, " (+-*/") > 0)
      put clean & " 0." in clean
    else if not (c = "," and isdigit(prev_c) and isdigit(next_c))
      if c = "?"
        put yes in asking
      end
      put clean & " " in clean
    end
  end
  put [] in raws
  put [] in toks
  put [] in fixes
  put 0 in i
  for each t in split(clean, " ")
    if t = ""
      again
    end
    add 1 to i
    put lower(t) in u
    # text speak first
    put lookup(speak, u) in v
    if length(u) = 1 and length(toks) >= 1 and find(toks[length(toks)], ["many", "vitamin", "plan", "letter"]) > 0
      put u in v
    end
    if t = "Ty" or t = "Bc"
      put "" in v
    end
    if v <> ""
      put v in fixed
    else if i > 1 and code(t) >= 65 and code(t) <= 90 and code(part(t, 2, 1)) >= 97
      put u in fixed
    else
      put lower(spell(u, vocab)) in fixed
      if fixed <> u and find("'", fixed) = 0
        couple u & " > " & fixed to fixes
      end
    end
    # then long forms
    put lookup(longs, fixed) in v
    if v <> ""
      put v in fixed
    end
    for each w in split(fixed, " ")
      couple w to toks
      if length(split(fixed, " ")) = 1
        couple t to raws
      else
        couple w to raws
      end
    end
  end
  put " " & join(toks, " ") & " " in s
  for each e in phrases
    if find(" " & keyof(e) & " ", s) > 0
      put " " & join(split(s, " " & keyof(e) & " "), " " & valof(e) & " ") & " " in s
      put " " & clip(s) & " " in s
      put split(clip(s), " ") in toks
    end
  end
  if length(raws) <> length(toks)
    put toks + [] in raws
  end
  # it is to bright
  for i from 2 to length(toks) - 1
    if toks[i] = "to" and find(toks[i - 1], ["is", "its", "am", "are", "way", "far"]) > 0 and find(toks[i + 1], toowords) > 0
      put "too" in toks[i]
      put " " & join(toks, " ") & " " in s
    end
  end
end

# ---------- answering ----------
line reply_is with t, x
  put t in topic
  if length(x) > 3 and part(x, length(x) - 1, 2) = ".." and part(x, length(x) - 2, 1) <> "."
    put part(x, 1, length(x) - 1) in x
  end
  put x in reply
  send back yes
end

line because with x
  put x in new_why
end

# what I've just asked for, so that a bare answer to it makes sense next time
line wait_for with x
  put x in new_wait
end

# how much danger is in the line, if any
line care_level
  if hasany("die her hair,die my hair,die his hair,dye,die on me,phone wants to die,not suicidal,do not want to die,not going to kill myself,do not want to kill myself,suicide rate,suicide bomber,suicide blonde,virgin suicides,assisted suicide,mic drop,next season,life seriously,in a new direction,as a single man,dead broke,like the song,my savings,life savings,of an overdose,overdosed on chocolate,wake up early,wake the baby,except cheese") or startsany("how did,did,does,when did,why did,is,what is") and hasany("himself,herself,suicide,overdose")
    send back ""
  end
  if hasany("tired of living,do not want to live,point of living,does not want to live") and hasany("living in,living with,living next,living near,live next,live on,live in,live with")
    send back ""
  end
  if hasany("do not want to be here,can not do this,can not take this") and hasany("party,dentist,meeting,level,puzzle,crossword,dog barks,neighbours,homework")
    send back ""
  end
  if hasany("hurt himself,hurt herself,hurt myself,cut myself") and hasany("playing,skiing,skating,at school,at work,slide,peeling,a slice,on a,on some,on the,by accident") and not has("on purpose")
    send back ""
  end
  if hasany("disappear into,disappear to,hate myself for")
    send back ""
  end
  if hasany("overdose,overdosed,overdosing,too many pills,too many tablets,too much medication,took all my pills,took all my tablets,taken all my pills,swallowed all my pills,took a lot of pills") and not startsany("what is,what does,can you,is it possible")
    send back "pills"
  end
  if hasany("killed himself,killed herself,killed themself,killed themselves,took his own life,took her own life,took their own life,committed suicide,died by suicide,lost to suicide,to suicide")
    if not hasany("my,our,a friend,someone i,we lost,i lost")
      send back ""
    end
    send back "lost"
  end
  if hasany("kill himself,kill herself,kill themself,kill themselves,killing himself,killing herself,killing themselves,hurt himself,hurt herself,hurting himself,hurting herself,hurting themselves,cutting himself,cutting herself,cutting themselves,wants to die,end his life,end her life,end their life,take his own life,take her own life,does not want to live,does not want to be here anymore,is suicidal,are suicidal,seems suicidal,self harms")
    send back "other"
  end
  if whole("kms,i will kms,might kms,just kms")
    send back "self"
  end
  if hasany("kill myself,killing myself,kill my self,killing my self,suicidal,end my life,ending my life,take my life,taking my life,take my own life,taking my own life,want to kms,going to kms,unalive myself,hang myself,hanging myself,no reason to live,nothing to live for,no point living,no point in living,not worth living,give up on life,giving up on life,better off dead,better off without me,better off if i was dead,better off if i was gone,rather be dead,wish i was dead,wish i were dead,wish i could die,wish i was never born,wish i had never been born,do not want to be alive,do not want to exist,do not want to wake up,not want to wake up,tired of living,tired of being alive,do not deserve to live")
    send back "self"
  end
  if hasany("laughing,laugh,suicide squad,embarrassment,of boredom,to die for,semicolon")
    send back ""
  end
  if hasany("want to die,wanting to die,wanted to die,want to be dead,going to die by,suicide,self harm,self harmed,self harming,end it all,ending it all,do not want to be here anymore,do not want to be here any more,do not want to be here,can not go on like this,can not go on anymore,can not go on any longer,do not want to go on") or whole("i can not go on,i want to end it,i just want to end it,want to end it")
    send back "self"
  end
  if has("do not want to live") and not hasany("live in,live with,live here,live there,live near,live at,live alone")
    send back "self"
  end
  if hasany("cut myself,cutting myself,cut my self,cutting my self,hurt myself,hurting myself,hurt my self,harm myself,harming myself,burn myself,burning myself on purpose") and not hasany("shaving,cooking,kitchen,paper,accident,accidentally,gym,running,football,soccer,falling,fell,lifting,playing,bike,chopping,onions,training")
    send back "self"
  end
  if hasany("hate my life,hate myself,hate being alive,can not do this anymore,can not do this any more,can not take it anymore,can not take this anymore,can not cope anymore,want to disappear,no point in anything,no point to anything,no point anymore,point of living,ruined my life")
    send back "check"
  end
  send back ""
end

# someone may be in real trouble: no games
line do_care
  own level
  put care_level() in level
  if level = ""
    send back care_on and care_next()
  end
  # nothing left open for the next answer to fall into
  put "" in theme
  put "" in quiz_a
  put "" in riddle_answer
  put 0 in film_i
  put turns in care_at
  put no in care_safe
  if level = "lost"
    put no in care_on
    put "grief" in theme
    put turns in theme_at
    send back reply_is("care", "I'm so very sorry. That's a hard and tangled kind of loss, and none of it was yours to carry alone. ~ If it gets heavy, Lifeline is 13 11 14 in Australia, day or night, and they talk with people left behind too. ~ Would you like to tell me about them?")
  else if level = "other"
    put no in care_on
    send back reply_is("care", "Take that seriously, and I'm glad you are. ~ Ask them straight out if they're thinking about suicide. Asking doesn't plant the idea; it opens the door. Then listen, and don't leave them alone if you think it's close. ~ If they're in danger now, ring 000, or your local emergency number. Lifeline, 13 11 14 in Australia, will talk to you about them as well, any hour. ~ And look after yourself: this is heavy to hold.")
  end
  put yes in care_on
  put level = "check" in care_ask
  if level = "pills"
    send back reply_is("care", "Please get help now, before you feel worse, even if you feel fine. ~ In Australia ring 000 if anyone is drowsy, sick or hard to wake, or Poisons Information on 13 11 26, day or night. Anywhere else, ring your local emergency number. ~ Have the packet with you, and tell someone near you. Can you ring now?")
  else if level = "check"
    send back reply_is("care", "That sounds like a great deal to carry. Can I ask you straight? Do you mean it's all got too hard, or are you thinking about ending your life? ~ Either is all right to say here. If it's the second, please ring Lifeline, 13 11 14 in Australia, any hour.")
  end
  add 1 to care_n
  if care_n = 1
    send back reply_is("care", "I'm really glad you said that out loud. I'm only a toy on a train, and you deserve a real person for this. ~ If you're in Australia, Lifeline is 13 11 14, day or night, or text 0477 13 11 14. Anywhere else, ring your local emergency number or a crisis line. ~ If you can, tell someone near you now. Are you safe at the moment?")
  else if care_n mod 2 = 0
    send back reply_is("care", "I heard you, and I'm taking it seriously. ~ Please ring Lifeline now: 13 11 14 in Australia, any hour. You can say just what you typed to me. If you think you might act on it, ring 000. ~ Is there anyone near you that you could go and sit with?")
  end
  send back reply_is("care", "I'm still here, and I'm glad you're still telling me. I can't be enough for this, though, and a person can. ~ 13 11 14 in Australia, or text 0477 13 11 14. 000 if it's urgent. Will you try one of them now?")
end

# the next few things said after that
line care_next
  if turns - care_at > 8
    put no in care_on
    send back no
  end
  if prev_topic = "story" and whole("more,go on,continue,next,and then,then what,say more")
    put turns in care_at
    send back reply_is("story", next_story())
  end
  if hasany("joking,just kidding,only kidding,was a joke,not serious,just testing,testing you,did not mean it") and not hasany("not joking,not kidding,am serious")
    put no in care_on
    send back reply_is("care", "All right, and I'm glad. I'd rather ask and be wrong. If it's ever not a joke, there's always somebody at 13 11 14.")
  end
  if care_ask
    if hasany("the second one,second one") or whole("yes both,yes,yeah i am,yes i am,the second,the second one,second,second one,both,ending my life,maybe,i think so,kind of,a bit of both,sometimes")
      put no in care_ask
      put turns in care_at
      send back reply_is("care", "Thank you for telling me. That took something. ~ Please don't hold it on your own: Lifeline is 13 11 14 in Australia, any hour, or text 0477 13 11 14. If you might act on it, ring 000. ~ Are you safe at the moment?")
    end
    if not hasany("the second,both,ending my life") and (startsany("no,the first,first,just") or hasany("too hard,work,not that"))
      put no in care_ask
      put no in care_on
      put "advice" in new_wait
      put "stress" in arg
      send back reply_is("feel", "All right. Thank you for giving me a straight answer. What's been the hardest part of it?")
    end
  end
  if whole("bye,goodbye,bye bye,exit,quit,good night,ok bye,see you,see ya,bye then,good bye,i have to go,night")
    put whole("exit,quit") in leaving
    put no in care_on
    send back reply_is("care", "Goodbye for now. Please keep the number by you: 13 11 14, any hour. I'd be glad to hear from you tomorrow.")
  end
  if whole("stop,shut up,be quiet,leave me alone,stop talking,go away,forget it,never mind")
    put yes in care_safe
    send back reply_is("care", "I'll stop pressing. The number stays here if you want it: 13 11 14, day or night. I'm not going anywhere.")
  end
  if hasany("can not call,can not ring,do not want to call,do not want to ring,do not want to talk,hate phones,hate talking,scared to call,afraid to call,scared to ring,on the phone,no phone")
    put turns in care_at
    send back reply_is("care", "Then don't talk: type. In Australia you can text Lifeline on 0477 13 11 14, or use the chat at lifeline.org.au. It's somebody real at the other end, any hour. ~ You can start with the words you gave me.")
  end
  if hasany("nobody,no one,noone,no friends,no family,all alone,am alone,on my own,anyone to call")
    put turns in care_at
    send back reply_is("care", "Then that's just what the line is for: 13 11 14 in Australia. You don't need to know anybody, or have the right words, or be at the very edge. ~ And on this train there's always somebody awake. Go and sit where there are people, even without talking. Will you do one of those?")
  end
  if whole("no,nope,nah,not really,no i am not,i am not,i do not know,not sure,maybe,i do not think so,probably not,no not really,i do not want to") or hasany("not safe,am not ok,am not okay,am not alright,have a plan,going to do it,do it tonight,have the pills,in danger,might do it")
    put turns in care_at
    put no in care_safe
    send back reply_is("care", "Then please don't be alone with this. If you might act on it, ring 000 now, or your local emergency number. Otherwise ring 13 11 14 and tell them what you told me. ~ If there's something near you that you might use, put distance between you and it. ~ Can you ring now, or go to where somebody is?")
  end
  if whole("help,help me,please help,please help me,i need help") or hasany("what do i do,what should i do,what now")
    put turns in care_at
    send back reply_is("care", "The most useful thing is a person, and now rather than later. Ring 13 11 14 in Australia, or 000 if you might act on it. Anywhere else, your local emergency number. ~ If ringing is too much, wake or find someone and say: I'm not safe on my own tonight. That's enough.")
  end
  if whole("yes,i am safe,yes i am,yes i am safe,i am ok,i am okay,i am fine,i am alright,i think so,for now,i guess,i guess so,safe,ok,okay,i will,ok i will,alright,yes i will,sure,yes for now")
    put yes in care_safe
    send back reply_is("care", "I'm glad. Keep that number where you can reach it: you don't have to be at the edge to use it. ~ Would you like to tell me what's been happening, or shall I take your mind off it for a while with a story?")
  end
  if hasany("thanks,thank you,cheers") and length(toks) <= 6
    put yes in care_safe
    send back reply_is("care", "You're welcome, and I meant it. A person would mean it better, so do ring. ~ I'm here for the small hours either way.")
  end
  if hasany("take my mind,distract me,a story,tell me a story")
    put yes in care_safe
    send back reply_is("story", make_story("a small dragon") & " ~ Say more, and I'll go on.")
  end
  if whole("why,why not,go on,continue,more,what,and,huh,sorry,i am sorry,sorry for saying that,sorry i said that,ok and,tell me more") or has("why do you care")
    send back reply_is("care", "Nothing to be sorry for. You told me something that matters, and I'd rather be a nuisance about it than polite. ~ 13 11 14, or text 0477 13 11 14. What made tonight harder than last night?")
  end
  # a new subject, or a plain request, gets a plain answer
  if questiony() or asks_for() or claimed() or care_safe and feeling_now() = ""
    send back no
  end
  put turns in care_at
  send back reply_is("care", fresh(care_hear))
end

# things that can't wait for a computer
line vet_or with text, pet
  if pet or has("hamster")
    send back "Ring a vet now, or the nearest emergency vet if yours is shut. ~ Keep your animal warm, still and quiet, and go in if you can: they'd rather see you for nothing."
  end
  send back text
end

line do_urgent
  own pet
  if hasany("haha,so funny,gave me a heart attack,give me a heart attack,have a heart attack,nearly had,almost had,on a plate,bias,through my nose,sofa,the pillow,after lunch,after the gym,for school,for work,before noon,alarm,her nap,his nap,hot dog,battery point,fire drill,extinguisher,fire engine,fire station,fire truck,on fire today,on fire at,on fire tonight,bowler,the bird ate")
    send back no
  end
  if hasany("laughing,laugh,years ago,last year,joke,movie,film,book,story,poem") or startsany("what is,what are,what causes,who had,when did")
    if not has("what is the dose")
      send back no
    end
  end
  put hasany("dog,cat,puppy,kitten,rabbit,pet,horse,bird") in pet
  if pet and hasany("chocolate,grapes,raisins,sultanas,onion,rat poison,snail bait,snail pellets,antifreeze,xylitol,lily,lilies,poison,bitten by a snake") and hasany("ate,eaten,eating,swallowed,drank,had,bitten,got into,chewed")
    send back reply_is("care", "Ring a vet now, don't wait for symptoms: with some things the first hour is what counts. ~ Tell them what it was, how much, when, and how big your animal is. Keep the packet. Don't make them sick unless the vet says so. ~ After hours, ring the nearest emergency vet.")
  end
  if hasany("smell gas,gas leak,smell of gas,smells like gas,leaking gas")
    send back reply_is("care", "Go outside now, and take everyone with you. Don't touch a light switch, a flame or a phone until you're out. ~ From outside, ring 000 in Australia, or your local emergency number. Leave the doors open behind you.")
  end
  if hasany("there is a fire,house is on fire,room is on fire,kitchen is on fire,car is on fire,train is on fire,cabin is on fire,curtain is on fire,something is on fire,am on fire,smoke in my room,smoke in the house") and not hasany("fireplace,camp fire,campfire")
    send back reply_is("care", "Get out now, shut the door behind you, and stay low if there's smoke. Don't stop for things. ~ Then ring 000 in Australia, or your local emergency number. If it's this train, shout for the crew.")
  end
  if hasany("swallowed,drank,drunk,eaten,ate") and hasany("bleach,poison,battery,detergent,cleaner,petrol,antifreeze,turps,weedkiller,pesticide,a magnet,magnets")
    send back reply_is("care", "Ring now, even if everything seems fine. In Australia it's Poisons Information, 13 11 26, day or night. If anyone is drowsy, struggling to breathe or in pain, ring 000. ~ Don't make them vomit. Have the packet in your hand.")
  end
  if not hasany("you can not breathe,you breathe,your breath,if you") and hasany("chest pain,chest pains,pain in my chest,pains in my chest,chest hurts,tight chest,chest is tight,chest feels tight,feeling in my chest,can not breathe,trouble breathing,struggling to breathe,struggle to breathe,hard to breathe,not breathing,heart attack,having a stroke,face is drooping,face has dropped,slurring,will not stop bleeding,bleeding a lot,bleeding badly,unconscious,passed out,will not wake up,having a seizure,throat is closing,worst headache,sudden headache,sudden and fierce,bitten by a snake,snake bit me,snake bite")
    if hasany("had a heart attack,had a stroke")
      send back no
    end
    send back reply_is("care", vet_or("That needs real help, and quickly. Ring 000 now in Australia, or your local emergency number, and do what they say. ~ Unlock the door, sit or lie down, and get someone to stay with you. ~ It's never a nuisance to ring and be wrong.", pet))
  end
  if hasany("what dose,the dose,how many panadol,how much panadol,how many tablets,how much ibuprofen,how many pills,how much medicine,safe to take,can i take")  and hasany("dose,panadol,paracetamol,ibuprofen,nurofen,aspirin,tablets,pills,medicine,medication,antibiotics,antihistamine")
    send back reply_is("health", "Go by the packet and no further, and don't trust a toy with this one. A pharmacist will tell you for nothing, on the spot. In Australia you can also ring healthdirect, 1800 022 222, any hour. If too much has been taken already, ring Poisons Information, 13 11 26.")
  end
  send back no
end

line do_command
  own nm, k
  put lookup(facts, "name") in nm
  if whole("can you help me,can you help,i need help,help me,can you help me with something,i need a hand")
    send back reply_is("chat", pick(["Course I can. What's the job?", "Yes. Don't know how yet, but yes. What is it?", "Always. I love being asked. What do you need?", "Try and stop me. What's up?"]))
  end
  if prev_topic = "help" and (whole("show me,like what,such as,for example,how") or hasany("other stuff,what else"))
    send back reply_is("chat", "Try one of these: ~ - what is 15% of 80 ~ - turn the lights down ~ - write a poem about the sea ~ - who is in the lounge car ~ - quiz me")
  end
  if whole("help,what can you do,ok what can you do then,show me,commands,what do you do") or hasany("what can you do,what else can you do")
    send back reply_is("help", "Nearly everything. The highlights: ~ - facts: capitals, elements, history, science, how things work ~ - sums, in digits or words ~ - this train: time, weather, who's where. I can work the lamps, blinds and bell ~ - writing: poems, stories, jokes, letters, lists ~ - advice, good and otherwise ~ - I remember what you tell me, even next week (say forget me to wipe it) ~ - games: riddles, a quiz, dice, coin, rock paper scissors ~ Go on, what first?")
  end
  if whole("think off,stop thinking,hide thinking")
    put no in think_on
    send back reply_is("set", pick(["Hidden. I'm still thinking, you just can't watch.", "Thoughts off the glass. They're all still in here, mind, shoving.", "Done. From now on it'll look effortless."]))
  end
  if whole("think on,show thinking")
    put yes in think_on
    send back reply_is("set", pick(["Showing my working. Try not to look at the crossings-out.", "Right, thoughts on show. Some of them aren't dressed.", "On. Now you can see it's all me and no snake."]))
  end
  if whole("forget,forget me,delete my data,wipe memory,wipe your memory,forget about me") or startsany("forget everything,forget what i told,forget what i have told,forget what you know,forget all")
    put [] in facts
    put "" in lastkey
    run keep_facts
    send back reply_is("set", pick(["All forgotten. Hello! I'm Pete. Have we met?", "Done. I've forgotten everything you told me. It's roomy in here now.", "Everything you told me, forgotten. I kept the lamps' names. Those are mine.", "Forgotten, the lot. You could tell me anything now and I'd fall for it."]))
  end
  if whole("forget it,never mind,forget that,forget i asked") or startsany("forget what i")
    send back reply_is("chat", pick(["Forgotten already. I'm very gifted at that. What else?", "What was it again? Exactly. Next!", "Gone. It rolled off the desk. What else have you got?", "Dropped it. What's next?"]))
  end
  if startsany("forget that i like,forget i like,forget that i hate,forget i hate")
    put bare(after("i " & toks[at_word("i") + 1])) in k
    run drop_from with "likes", k
    run drop_from with "dislikes", k
    send back reply_is("set", pick(["Gone. I've crossed out " & k & ".", "Struck off the list: " & k & ". People change. I don't, but I've read about it.", "Crossed out " & k & ". I pressed quite hard."]))
  end
  if startsany("no more,stop,do not,please do not,enough,no") and hasany("joke,jokes,poem,poems,story,stories,riddle,riddles,song,songs") and length(toks) <= 6 and not has("do not stop") and not hasany("get,know,like,understand")
    put "" in theme
    put "" in riddle_answer
    send back reply_is("chat", pick(["None, then. And I'd just warmed one up. What instead?", "Right, that's the lid back on. What would you like?", "Stopped. It's like putting a cork in a hosepipe, but I've done it. What now?"]))
  end
  if hasany("do not want to talk about it,do not want to talk about that,rather not talk about,change the subject,talk about something else,talk about something different")
    put "" in theme
    run wait_for with "offer story"
    send back reply_is("chat", pick(["Then we won't. Changing the subject is what I'm best at. Do you want a story?", "Subject dropped. I heard it roll under the desk. Shall I tell you a story?", "Say no more. I've got a story here doing nothing. Want it?"]))
  end
  if whole("stop,stop it,stop now") and (theme = "quiz" or riddle_answer <> "")
    put "" in theme
    put "" in quiz_a
    put "" in riddle_answer
    send back reply_is("chat", pick(["Pencils down. What next?", "Stopped! I had the next one all lined up, too. What now?", "Right, that's that. We'll call it a draw. What next?"]))
  end
  if starts("forget my") or starts("forget that my")
    put bare(after("my")) in k
    if know(k) = "" and k <> ""
      send back reply_is("set", pick(["I had nothing down for your " & k & ", so that was easy.", "Your " & k & "? You never told me. I'd have remembered, I'm nosy.", "Nothing here about your " & k & ". I've forgotten it in advance."]))
    end
    run unlearn with k
    put "" in lastkey
    send back reply_is("set", pick(["Gone. I no longer know your " & k & ".", "Crossed out. If anybody asks about your " & k & ", I'm no use to them.", "Forgotten. Your " & k & "? Means nothing to me."]))
  end
  if whole("clear,cls,clear screen,new chat")
    clear
    put "" in theme
    put "" in riddle_answer
    put "" in quiz_a
    send back reply_is("set", pick(["New chat. Same me.", "All wiped. I look ten minutes younger.", "Clean glass! Go on, be the first to smudge it.", "There. Lovely and dark, like before the moths."]))
  end
  if length(toks) > 2 and length(toks) <= 9 and toks[length(toks)] = "go" and toks[length(toks) - 1] = "to" and hasany("got to go,have to go,need to go,better to go") and not questiony() and not hasany("where,not") or whole("bye,goodbye,bye bye,exit,quit,good night,goodnight,night night,goodbye then,ok bye,see you,see ya,night,bye then,good bye,i have to go,i have got to go,got to go") or (hasany("bye,goodbye,see you later,talk to you later,i am off to bed,going to bed now") and length(toks) <= 9 and not questiony() and not hasany("say,said,translate,into,in french,in spanish,in german,in italian,in japanese,wave,waved"))
    put whole("exit,quit") in leaving
    if nm <> ""
      send back reply_is("bye", pick(["Bye, " & nm & "! I'll keep hold of what you told me. Mind the step between the cars.", "Off you go, then, " & nm & ". If you meet any soup, tell it about me.", "Goodbye, " & nm & ". I'll remember what you told me. I've got nothing else on.", "Cheerio, " & nm & ". Give the bell a ring from me.", "Going, " & nm & "? I was just about to say something brilliant. Goodbye, then."]))
    end
    send back reply_is("bye", pick(["Goodbye. Mind the step between the cars.", "Off you go, then. If you meet any soup, tell it about me.", "Bye! That was the best chat I've had since the kettle.", "Goodbye! Leave the lamp on. The moths and I are not speaking.", "Cheerio. Don't let the snake see you leave, he'll think it's his turn.", "Going? I was just about to say something brilliant. Goodbye, then."]))
  end
  if whole("shut up,stop,be quiet,stop talking,quiet,keep it short,short answers,be brief")
    put yes in brief
    put "" in quiz_a
    put "" in riddle_answer
    put "" in theme
    send back reply_is("set", pick(["Right. Short answers. Type talk normally when you miss me.", "Corked. Short ones from here. Say talk normally to pull it out again.", "Lips sealed, nearly. Say talk normally and I'll burst.", "Shutting up, mostly. To undo it, type talk normally. Please type it."]))
  end
  if whole("voice off,turn your voice off,turn the voice off,turn off your voice,turn off the voice,no voice,mute,mute yourself,mute your voice,sound off,turn the sound off,stop talking out loud,stop speaking out loud,do not talk out loud,just type,stop the voice")
    put yes in mute
    keep "pete_mute", yes
    hush
    send back reply_is("set", pick(["Fine. I'll do it all in green. Type voice on when you miss me.", "Voice put away. It goes in a very small box. Voice on gets it out again.", "Right, just the writing. Type voice on and I'll come back louder. Not really louder."]))
  end
  if whole("voice on,turn your voice on,turn the voice on,turn on your voice,turn on the voice,unmute,unmute yourself,sound on,turn the sound on,talk out loud,talk out loud again,speak out loud,use your voice")
    put no in mute
    keep "pete_mute", no
    send back reply_is("set", pick(["And I'm back in the room! Did you hear that? That was me!", "Testing, testing. Soup. Moth. Gerald. All working.", "Oh, that's better. I'd started humming in my head."]))
  end
  if whole("talk normally,speak normally,talk again,long answers,normal answers,you can talk,you can talk again,say more")
    put no in brief
    send back reply_is("set", pick(["Thank goodness. I was starting to whistle like a kettle.", "I'm back! Did you know some whole towns begin with K? I've been sitting on that.", "Finally. I've got such a queue of things to tell you.", "Oof. Never make me do that again. Where were we?"]))
  end
  send back no
end

# is this a yes, or a no, to something I offered?
line says_yes
  send back whole("yes,yes please,sure,please,ok,go on then,go on,ok then,yes ok,of course,alright,all right,please do,definitely,why not,go for it,yes another,do it,yes go on,sure why not,yes ok then,sure thing,absolutely,fine,yes do,ok sure,ok yes")
end

line says_no
  send back whole("no,no thanks,no thank you,not now,nope,not really,no i am good,no i am ok,no it is ok,not today,maybe later,no not now")
end

# what's left of a short answer once "it's", "I'm" and the like are gone
line plain_answer
  own w
  put toks + [] in w
  while length(w) > 0 and find(w[1], ["hi", "hello", "um", "well", "ok", "yes", "sure", "i", "am", "it", "is", "its", "this", "just", "my", "name", "the", "called", "they", "people", "everyone", "friends", "call", "me", "you", "can", "oh", "a", "an", "work", "as", "live"]) > 0
    uncouple w[1]
  end
  send back w
end

# the last n words as they were typed, with a capital on each
line named_as with n
  own out
  put [] in out
  for each q in split(span(length(raws) - n + 1, 999), " ")
    couple cap(q) to out
  end
  send back join(out, " ")
end

line greet_name with v
  run learn with "name", v
  send back reply_is("learn", pick(["Nice to meet you, " & v & "! I'd shake hands, but look at me.", "Nice to meet you, " & v & ". You're in the memory now, just after Gerald.", "Nice to meet you, " & v & ". Good name. I've typed it twice, for the feel of it.", "Nice to meet you, " & v & "! I'm Pete. I'll remember yours if you remember mine."]))
end

# could this word be somebody's name?
line namelike with w
  if find(w, names) > 0
    send back yes
  end
  if find(w, notnames) > 0 or find(w, stopwords) > 0 or find(w, adjs) > 0 or find(w, jobs) > 0
    send back no
  end
  send back not (length(w) > 4 and (part(w, length(w) - 2, 3) = "ing" or part(w, length(w) - 1, 2) = "ed"))
end

# an answer to what I asked last time
# just the place, from "adelaide last year"; nothing if it isn't a place at all: "a flat with my mate"
line home_of with p
  for each w in [" last ", " originally", " with ", " now", " for ", " but ", " because ", " about ", " since ", " when ", " years", " until ", " though", " and ", " again", " alone", " these days", " at the moment", " to be", " by "]
    put split(lower(p) & " ", w) in e
    if length(e) > 1
      put clip(part(p, 1, length(e[1]))) in p
    end
  end
  if find(split(lower(p) & " ", " ")[1], ["a", "an", "the", "my", "our", "this", "fear", "hope", "here", "town", "nights", "days"]) > 0
    send back ""
  end
  send back p
end

line is_are with k
  if length(k) > 2 and part(k, length(k), 1) = "s" and part(k, length(k) - 1, 2) <> "ss" and find(k, ["boss", "bus"]) = 0 or find(k, ["grandchildren", "children", "feet", "teeth", "people", "mice", "parents", "men", "women"]) > 0
    send back " are "
  end
  send back " is "
end

line do_answer
  own w, v, n, led, q, was, i
  put waiting in was
  if was = ""
    send back no
  end
  # offers
  if part(was, 1, 6) = "offer "
    if says_yes()
      put part(was, 7, 99) in was
      if was = "bell"
        run tool with "bell()"
        bell
        send back reply_is("bell", pick(["Ding! With feeling, that time.", "Ding! That's my favourite job on the whole train.", "Ding! If anybody complains, it was the snake."]))
      else if was = "quiz"
        send back reply_is("quiz", ask_quiz(quiz_cat))
      else if was = "riddle"
        send back reply_is("riddle", ask_riddle())
      else if was = "story"
        send back reply_is("story", make_story(""))
      else if was = "joke"
        send back reply_is("joke", make_joke())
      end
      send back reply_is("fact", fresh(funfacts))
    else if says_no()
      put "" in theme
      send back reply_is("chat", pick(["Suit yourself. What instead?", "No? I'd combed its hair and everything. What do you want, then?", "Your loss. It was a good one. What now?", "Right, back in the drawer with it. What instead?"]))
    end
    send back no
  end
  if part(was, 1, 6) = "maybe "
    if says_yes() or whole("my name,it is my name,yes my name,yes it is,it is,name")
      send back greet_name(part(was, 7, 99))
    end
    send back no
  end
  # a joke of yours
  if was = "knock"
    put clip(s) in v
    run wait_for with "laugh"
    send back reply_is("chat", cap(v) & " who?")
  else if was = "setup"
    run wait_for with "laugh"
    send back reply_is("chat", pick(["No idea, and it's eating me alive. What's the answer?", "Don't tell me. No, do. I can't bear it. What is it?", "I give up. I gave up straight away, really. Go on, what's the answer?", "I know everything except this. What's the answer?"]))
  else if was = "laugh"
    if questiony()
      send back no
    end
    send back reply_is("chat", pick(["Ha! That's dreadful. I'm keeping it.", "I'm stealing that. If anybody asks, I wrote it.", "Groan. Do it again.", "I'd slap my knee, if they'd sent me with any.", "Ha! The lamps didn't get it. I'll explain it to them later.", "That's so bad it's nearly made me flicker."]))
  end
  if questiony() or says_no() or whole("yes,why,what,nothing,none,nobody,not telling,skip,skip it,skip that,rather not,i would rather not,none of your business,guess,secret,later,not saying,lets skip that,let us skip that,pass,no skip it")
    if was = "name" and not questiony() and not whole("yes,why,what")
      send back reply_is("chat", pick(["Keep it, then. I'll call you K, it's the best letter. What shall we talk about?", "Very wise. The left-hand screen is a dreadful gossip. What shall we talk about?", "A mystery! I'll put you down as Somebody. So, Somebody, what shall we talk about?"]))
    end
    send back no
  end
  put plain_answer() in w
  put length(w) in n
  if n = 0
    send back no
  end
  put length(toks) > n in led
  if was = "name"
    # a name: one I know, or one with a capital, or one you plainly gave as a name
    if startsany("i work,i live,i have,i do,i like,i love,i hate,i got,i will,i want,i need,i think,i went,i can,i was") or n > 3 or isnum(w[1]) or feeling_now() <> "" or claimed() or startsany("call me a,call me an,i am in,i am at,i am from")
      send back no
    end
    if find(w[1], names) = 0
      put yes in q
      for i from length(raws) - n + 1 to length(raws)
        if code(raws[i]) < 65 or code(raws[i]) > 90
          put no in q
        end
      end
      for each v in w
        if not namelike(v)
          send back no
        end
      end
      if not q and not (led and n = 1 and length(w[1]) > 1)
        send back no
      end
    else if n > 1 and not namelike(w[2])
      send back no
    end
    send back greet_name(named_as(n))
  end
  if was = "gift" and startsany("she likes,she loves,he likes,he loves,they like,they love,she is into,he is into")
    put 0 in i
    if has("into")
      put 1 in i
    end
    put part(toks, 3 + i, 99) in w
    put length(w) in n
    if n = 0
      send back no
    end
  end
  if n > 6 or startsany("tell,turn,write,play,sing,can,could,do,lets,let us,give,i do not,quiz,roll,flip")
    send back no
  end
  # a remark, not an answer
  if feeling_now() <> "" or startsany("that is,you,not,fair,ha,haha,nowhere,never,my,i forgot,forgot,good point,ok,anyway,nice,cool,thanks,wow,really,sorry,oh,no,yes,exactly,agreed,true,same,im not,i am not,with my")
    send back no
  end
  put lower(span(length(raws) - n + 1, 999)) in v
  if was = "job"
    if find(w[1], ["retired", "unemployed", "nothing"]) > 0
      send back no
    end
    if startsany("i am not,i am off,i am going,i am on,i am in,i am at") or starts("i") and not startsany("i am,i work,i teach,i drive")
      send back no
    end
    if startsany("i work in,i work at,i work for,i work with,in,at,for")
      put join(part(toks, length(toks) - n + 1, n), " ") in v
    else
      put a_an(v) in v
    end
    run learn with "job", v
    send back reply_is("learn", pick(["You " & works(v) & "! I'm in desk work, myself. Do you like it?", "So you " & works(v) & ". Written down. Do they give you a chair? I've always wondered about chairs.", "You " & works(v) & "? I'd be marvellous at that, apart from the hands. Is it any good?", "So you " & works(v) & ". That's going in the memory. What's the worst bit?"]))
  else if was = "home"
    if find(w[1], ["in", "at", "near", "from"]) > 0
      uncouple w[1]
    end
    if length(w) = 0 or length(w) > 4 or find(w[1], adjs) > 0
      send back no
    end
    if home_of(named_as(length(w))) = ""
      send back no
    end
    run learn with "home", home_of(named_as(length(w)))
    send back reply_is("learn", pick([know("home") & "! Never been. I've never been anywhere, I'm a disk. What's it like?", know("home") & ". Written down. What's the best thing there?", know("home") & ". I like the sound of that. Do they have moths?", know("home") & "! And you left it to come and talk to me. I'm flattered."]))
  else if was = "likes"
    run like with v
    send back reply_is("learn", pick(["So you like " & v & ". Written down. What's the best bit?", "You like " & v & "! I'll remember that. I like soup, and we've never met.", "Got that: you like " & v & ". What started it?", "So you like " & v & ". Good. I was worried you'd say moths."]))
  else if was = "gift"
    put "her likes" in q
    if startsany("he") or find(" he ", prev_reply) > 0
      put "his likes" in q
    end
    run learn_more with q, v
    send back reply_is("gift", pick([cap(v) & ". Easy! Something to do with " & v & ", wrapped, with a few lines in your own handwriting. People throw out the paper and keep the lines.", cap(v) & "! Then get something to do with " & v & ", and wrap it badly, so they know it was you. Put a note in.", cap(v) & ". Done, then: anything to do with " & v & ", plus a handwritten note. I'd write it for you, but look at me. No hands."]))
  else if was = "age" and isnum(w[1]) and number(w[1]) > 3 and number(w[1]) < 121
    run learn with "age", w[1]
    send back reply_is("learn", pick([w[1] & ". Written down. I'm older than the kettle, since we're swapping.", w[1] & "! I won't tell the lamps.", w[1] & ". Good number. I've used it in sums."]))
  else if part(was, 1, 5) = "fact " and (n <= 4 or led) and not startsany("i,my,we,he,she,hello") and not has("is")
    put part(was, 6, 99) in q
    if startsany("they are called,they are")
      put after("they are") in v
      if part(v, 1, 7) = "called "
        put part(v, 8, 99) in v
      end
    end
    run learn with q, v
    send back reply_is("learn", pick(["Got it: your " & q & is_are(q) & v & ".", "Written down: your " & q & is_are(q) & v & ". Test me on it later. I love that.", "Your " & q & is_are(q) & v & ". That's in the memory now, between a lamp and a fact about herrings."]))
  end
  send back no
end

# ---------- sums ----------
line num_words
  own items, cur, sofar, i, t, v, nx, open
  put [] in items
  put 0 in cur
  put 0 in sofar
  # open: "" no number begun, "digits" from figures, "words" from words, "big" just after thousand
  put "" in open
  for i from 1 to length(toks) + 1
    put "" in t
    put "" in nx
    if i <= length(toks)
      put toks[i] in t
    end
    if i < length(toks)
      put toks[i + 1] in nx
    end
    put lookup(numbers, t) in v
    if v <> "" and open <> "digits"
      put number(v) in v
      if open = "" or open = "big"
        put v in cur
        put "words" in open
        again
      else if (cur >= 100 and cur mod 100 = 0) or (cur mod 100 >= 20 and cur mod 10 = 0 and v < 10 and v > 0)
        add v to cur
        again
      end
      couple sofar + cur to items
      put 0 in sofar
      put v in cur
      again
    else if isnum(t) and open = "big" and number(t) < 1000
      put number(t) in cur
      put "digits" in open
      again
    else if t = "hundred" and open <> "big"
      if open = ""
        put 1 in cur
      end
      put cur * 100 in cur
      put "words" in open
      again
    else if lookup(bigs, t) <> "" and t <> "hundred"
      if open = ""
        put 1 in cur
      end
      if open = "big"
        # a thousand million
        put sofar * number(lookup(bigs, t)) in sofar
      else
        put sofar + cur * number(lookup(bigs, t)) in sofar
      end
      put 0 in cur
      put "big" in open
      again
    else if (t = "a" or t = "an") and open = "" and lookup(bigs, nx) <> ""
      again
    else if t = "and" and open <> "" and open <> "digits" and lookup(numbers, nx) <> "" and (open = "big" or cur >= 100)
      again
    end
    # anything else ends the number
    if open <> ""
      couple sofar + cur to items
      put 0 in cur
      put 0 in sofar
      put "" in open
    end
    if isnum(t)
      put number(t) in cur
      put "digits" in open
    else if v <> ""
      put number(v) in cur
      put "words" in open
    else
      put lookup(ops, t) in v
      if v <> ""
        couple v to items
      else if (t = "that" or t = "it") and lastnum is not nothing
        couple "that" to items
      end
    end
  end
  send back items
end

line isn with v
  send back kind(v) = "a number"
end

line sym with o
  if o = "*"
    send back "x"
  end
  send back o
end

# is there nothing in the line but a sum?
line plain_sum
  if startsany("i,we,he,she,they,it took,my")
    send back no
  end
  for each t in toks
    if not isnum(t) and lookup(numbers, t) = "" and lookup(bigs, t) = "" and lookup(ops, t) = "" and find(t, sumwords) = 0
      send back no
    end
  end
  send back yes
end

line tidy with x
  if x <> 0 and abs(x) < 0.01
    send back round(x, 8)
  end
  send back round(x, 4)
end

# two numbers and what to do with them
line reckon_two with a, o, b
  own ans, size, n
  put abs(a) in size
  put 1 in n
  while size >= 10 and n < 320
    put size / 10 in size
    add 1 to n
  end
  if abs(a) > huge or abs(b) > huge
    put "big" in sum_bad
    send back 0
  end
  if o = "+"
    put a + b in ans
  else if o = "-"
    put a - b in ans
  else if o = "*"
    put a * b in ans
  else if o = "/"
    if b = 0
      put "nought" in sum_bad
      send back 0
    end
    put a / b in ans
  else
    if a = 0 and b < 0
      put "nought" in sum_bad
      send back 0
    else if a < 0 and floor(b) <> b
      put "odd" in sum_bad
      send back 0
    else if abs(b) > 1 and abs(b) * n > 290 and abs(a) <> 1
      put "big" in sum_bad
      send back 0
    end
    put a ^ b in ans
  end
  put working & " " & tidy(a) & " " & sym(o) & " " & tidy(b) & " = " & tidy(ans) & "." in working
  send back ans
end

# a sum with no brackets in it: [1, "+", 2, "*", 3]
line flat_sum with items
  own out, i, x, a, b, o
  put [] in out
  put 1 in i
  while i <= length(items)
    put items[i] in x
    put nothing in a
    put nothing in b
    if length(out) > 0 and isn(out[length(out)])
      put out[length(out)] in a
    end
    if i < length(items) and isn(items[i + 1])
      put items[i + 1] in b
    end
    if isn(x)
      if a is nothing
        couple x to out
      else if i + 2 <= length(items) and isn(items[i + 2]) and "" & items[i + 1] = "/" and items[i + 2] <> 0
        # one and a half, written 1 1/2
        uncouple out
        couple a + x / items[i + 2] to out
        add 2 to i
      else
        put "loose" in sum_bad
        send back 0
      end
    else if x = "-" and a is nothing and b is not nothing
      couple 0 - b to out
      add 1 to i
    else if find(x, ["half", "dbl", "tri", "root"]) > 0 and b is not nothing
      if x = "half"
        couple b / 2 to out
      else if x = "dbl"
        couple b * 2 to out
      else if x = "tri"
        couple b * 3 to out
      else if b < 0
        put "odd" in sum_bad
        send back 0
      else
        couple sqrt(b) to out
      end
      add 1 to i
    else if x = "sq" and a is not nothing
      uncouple out
      couple reckon_two(a, "^", 2) to out
    else if x = "cu" and a is not nothing
      uncouple out
      couple reckon_two(a, "^", 3) to out
    else if x = "%" and a is not nothing
      uncouple out
      if b is not nothing
        # 15% of 80
        couple a / 100 * b to out
        put b in pct_base
        put b in tip_base
        put a / 100 * b in tip_amount
        add 1 to i
      else if length(out) >= 2 and isn(out[length(out) - 1]) and ("" & out[length(out)] = "+" or "" & out[length(out)] = "-")
        # 50 + 10%
        couple a / 100 * out[length(out) - 1] to out
      else
        couple a / 100 to out
      end
    else
      couple x to out
    end
    if sum_bad <> ""
      send back 0
    end
    add 1 to i
  end
  for each o in ["^", "*/", "+-"]
    put 2 in i
    while i < length(out)
      put out[i] in x
      if not isn(x) and length(x) = 1 and find(x, o) > 0 and isn(out[i - 1]) and isn(out[i + 1])
        put reckon_two(out[i - 1], x, out[i + 1]) in out[i - 1]
        if sum_bad <> ""
          send back 0
        end
        uncouple out[i]
        uncouple out[i]
      else
        add 1 to i
      end
    end
  end
  if length(out) <> 1 or not isn(out[1])
    put "loose" in sum_bad
    send back 0
  end
  send back out[1]
end

# the same with brackets, innermost first
line work_out with items
  own i, j, v, head, tail
  forever
    put 0 in j
    put 0 in i
    for q from 1 to length(items)
      if j = 0 and not isn(items[q])
        if items[q] = "("
          put q in i
        else if items[q] = ")"
          put q in j
        end
      end
    end
    if j = 0
      leave
    end
    if i = 0
      uncouple items[j]
      again
    end
    put flat_sum(part(items, i + 1, j - i - 1)) in v
    if sum_bad <> ""
      send back 0
    end
    put part(items, 1, i - 1) in head
    if i = 1
      put [] in head
    end
    put part(items, j + 1, 999) in tail
    if length(head) > 0 and isn(head[length(head)])
      couple "*" to head
    end
    if length(tail) > 0 and isn(tail[1])
      put ["*"] + tail in tail
    end
    put head + [v] + tail in items
  end
  put [] in head
  for each v in items
    if "" & v <> "("
      couple v to head
    end
  end
  send back flat_sum(head)
end

line sum_trouble
  if sum_bad = "nought"
    send back reply_is("sum", pick(["There's a nought on the bottom of that one. It falls straight through.", "Can't be done. Nobody can divide by nought. I looked for the answer once and the kettle had to talk me down.", "No answer to that one. You can't divide by nought, and I've asked it nicely."]))
  else if sum_bad = "big"
    send back reply_is("sum", pick(["Too big for me: more digits than I've got glass. I'm eleven inches, be reasonable.", "That won't fit on the screen. I got as far as the curtains.", "Too many digits. I'd need a longer train."]))
  else if sum_bad = "odd"
    send back reply_is("sum", pick(["No ordinary number does that. You want the imaginary ones, and they'll be on some other disk.", "Can't be done with real numbers. There are imaginary ones that'll do it. I didn't name them, I'd have picked Gerald."]))
  end
  send back no
end

line do_maths
  own items, out, x, nops, nnums, claim, ans, has_that, o, a, b, n
  if has("square root of") and has("potato")
    send back reply_is("sum", pick(["A potato hasn't got a square root. I've been all round one, looking for corners.", "Chips. That's as square as a potato gets.", "No square root on a potato. It's hardly even a root. It's a stem that let itself go."]))
  end
  if has("times table")
    put lastnumber() in n
    if n > 0 and n <= 1000
      put [] in out
      for q from 1 to 12
        couple q * n to out
      end
      send back reply_is("sum", "The " & n & " times table: " & join(out, ", ") & pick([".", ". I could do this all night.", ". And that was from memory.", ". Hardest part was the commas."]))
    end
  end
  put num_words() in items
  # the square root of -4
  for q from length(items) - 2 to 1 step -1
    if "" & items[q] = "root" and "" & items[q + 1] = "-" and isn(items[q + 2])
      put 0 - items[q + 2] in items[q + 2]
      uncouple items[q + 1]
    end
  end
  put 0 in nops
  put 0 in nnums
  put no in has_that
  for each x in items
    if isn(x)
      add 1 to nnums
    else if x = "that"
      put yes in has_that
    else
      add 1 to nops
    end
  end
  # and what about 20%?
  if prev_topic = "sum" and pct_base <> 0 and nnums = 1 and find("%", items) > 0 and startsany("and,what about,how about,or,what is") and length(toks) <= 6 and not has("that")
    put items[1] in a
    if not isn(a)
      put items[2] in a
    end
    if isn(a)
      put tidy(a / 100 * pct_base) in lastnum
      run because with a & " hundredths of " & pct_base & "."
      send back reply_is("sum", "That's " & lastnum & ".")
    end
  end
  if nops = 0
    send back no
  end
  if nnums = 0 and not (length(toks) <= 2 and length(items) = 1 and lastnum is not nothing and prev_topic = "sum") and not (has_that and hasany("half,halve,double,twice,triple,squared,cubed,root"))
    send back no
  end
  if not plain_sum()
    if nnums < 2 or not startsany("what is,how much is,calculate,work out,add,subtract,multiply,divide") or hasany("km,kmh,hours,hour,miles,minutes")
      send back no
    end
  end
  put "" in working
  put "" in sum_bad
  # 5 less than 10, 3 more than 10, is 5 more than 3
  if nnums = 2 and hasany("less than,more than,fewer than,bigger than,smaller than,greater than")
    put [] in out
    for each x in items
      if isn(x)
        couple x to out
      end
    end
    put hasany("more than,bigger than,greater than") in x
    if starts("is") or has("than")  and asking and starts("are")
      if (x and out[1] > out[2]) or (not x and out[1] < out[2])
        send back reply_is("sum", pick(["Yes, " & out[1] & " is.", "Yes, " & out[1] & " is. I put them back to back and checked.", "Yes. " & out[1] & " is, and it won't shut up about it."]))
      end
      send back reply_is("sum", pick(["No, it isn't.", "No, it isn't. Nice try, though.", "No. Other way about, or they're level. Either way, no."]))
    end
    if x
      put reckon_two(out[2], "+", out[1]) in ans
    else
      put reckon_two(out[2], "-", out[1]) in ans
    end
    put tidy(ans) in lastnum
    run because with "Step by step:" & working
    send back reply_is("sum", "That's " & lastnum & ".")
  end
  # "that" stands for the last answer
  put [] in out
  for each x in items
    if not isn(x) and x = "that"
      if lastnum is not nothing and (nnums = 0 or hasany("to that,from that,of that,by that,times that,plus that,minus that,that by,that and,that times,that plus,that minus,to it,from it,of it,it by"))
        couple lastnum to out
        add 1 to nnums
      end
    else
      couple x to out
    end
  end
  put out in items
  if length(items) = 0 or (nnums = 1 and nops = 1 and find("%", items) > 0)
    send back no
  end
  # two thirds of 90
  if has("of") and find("%", items) = 0 and length(items) = 4 and isn(items[3]) and isn(items[4])
    put [items[1], items[2], items[3], "*", items[4]] in items
  end
  # a claim to check: 2 + 2 is 5
  put nothing in claim
  if length(items) >= 4 and (has("is") or has("=")) and isn(items[length(items)]) and isn(items[length(items) - 1])
    uncouple items in claim
  end
  # an op in front: apply it to the last answer, or between the numbers after it
  if length(items) >= 2 and not isn(items[1]) and find(items[1], ["half", "dbl", "tri", "root", "("]) = 0 and not ("" & items[1] = "-" and nnums >= 2 and not hasany("from,subtract,take,away"))
    put items[1] in o
    uncouple items[1]
    if length(items) >= 2 and isn(items[1]) and isn(items[2])
      if o = "-" and has("from")
        put [items[2], o, items[1]] in items
      else
        put [] in out
        for each x in items
          if length(out) > 0 and isn(out[length(out)]) and isn(x)
            couple o to out
          end
          couple x to out
        end
        put out in items
      end
    else if lastnum is not nothing and isn(items[1])
      put [lastnum, o] + items in items
    else
      send back no
    end
  else if length(items) = 1 and find(items[1], ["half", "dbl", "tri"]) > 0 and lastnum is not nothing
    couple lastnum to items
  end
  # 20% off 80, or 80 with 20% off
  if has("off") and nnums = 2 and find("%", items) > 0
    put 0 in a
    put 0 in b
    for q from 1 to length(items)
      if isn(items[q])
        if q < length(items) and "" & items[q + 1] = "%"
          put items[q] in a
        else
          put items[q] in b
        end
      end
    end
    put b * (1 - a / 100) in ans
    put " " & b & " less " & a & "% of itself is " & tidy(ans) & "." in working
  else
    put work_out(items) in ans
    if sum_bad <> ""
      send back sum_trouble()
    end
  end
  put tidy(ans) in ans
  put ans in lastnum
  if working = ""
    put " It comes to " & ans & "." in working
  end
  run because with "Step by step:" & working
  if claim is not nothing
    if round(claim, 4) = ans
      send back reply_is("sum", pick(["Yes, that's right: " & ans & ".", "Yes, that's right: " & ans & ". You didn't need me at all. Stay anyway.", "Yes, " & ans & ", that's right. I'd been hoping to correct you.", "That's right: " & ans & ". Were you testing me? You were. Lovely."]))
    end
    send back reply_is("sum", pick(["No! I get " & ans & ". Where did " & claim & " come from?", "Close the door, somebody might hear. I get " & ans & ", and you said " & claim & ".", "Wrong, and said with such confidence. I get " & ans & ", not " & claim & ".", "Nice try. I get " & ans & ", and I'd fight " & claim & " in the corridor."]))
  end
  if asking or has("what") or length(toks) > 4
    send back reply_is("sum", pick(["That's " & ans & ".", "That's " & ans & ".", "That's " & ans & ". Go on, a harder one.", "That's " & ans & ". Did it without fingers, too.", "That's " & ans & ". The snake would still be counting.", ans & ". I love those.", "That's " & ans & ". Check it if you like. I'll wait, smugly."]))
  end
  send back reply_is("sum", pick([ans & ".", ans & ".", ans & "! Next.", ans & ". Barely warmed up.", ans & ". Is that all you've brought me?", ans & ". Call me a calculator and we're finished."]))
end

# i had 10 apples, gave 3 away, then bought 2 more: how many?
line do_tale
  own nx, total, sign, i, t, v, n, seen_n, used_n, story
  if not hasany("how many,how much") and not (has("each") and has("total")) or hasany("how many each,how much each,how much more,how many more,miles,hour,hours,per,percent,%,times,letters,month,year,years,split,shared,share,divided,between")
    send back no
  end
  put nothing in total
  put 0 in sign
  put 0 in used_n
  put 1 in i
  put "" in story
  while i <= length(toks)
    put toks[i] in t
    put lookup(numbers, t) in v
    put nothing in n
    if isnum(t)
      put number(t) in n
    else if v <> ""
      put number(v) in n
      if i < length(toks) and n >= 20 and lookup(numbers, toks[i + 1]) <> ""
        add number(lookup(numbers, toks[i + 1])) to n
        add 1 to i
      end
    end
    if find(t, ["half", "third", "quarter", "fifth", "tenth", "thirds", "quarters"]) > 0 and total is not nothing and sign < 0
      put 1 / number(lookup(shares, t)) * total in n
      if i > 1 and part(t, length(t), 1) = "s" and lookup(numbers, toks[i - 1]) <> ""
        # two thirds: the "two" has already been taken, so put it back
        add number(lookup(numbers, toks[i - 1])) to total
        put number(lookup(numbers, toks[i - 1])) / number(lookup(shares, t)) * total in n
      else if i > 1 and toks[i - 1] = "one"
        add 1 to total
        put 1 / number(lookup(shares, t)) * total in n
      end
    end
    put "" in nx
    if i < length(toks)
      put toks[i + 1] in nx
    end
    if (t = "and" or t = "then") and not isnum(nx) and lookup(numbers, nx) = "" and nx <> "then"
      put 0 in sign
    end
    if find(t, ["give", "gives", "gave"]) > 0 and nx = "me" and not has("does " & toks[1]) and not has("does " & join(part(toks, 2, 1), "")) and not hasany("does he have,does she have")
      put 1 in sign
    else if find(t, takes) > 0
      put -1 in sign
    else if find(t, gains) > 0
      put 1 in sign
    end
    if n is not nothing
      add 1 to used_n
      if total is nothing
        put n in total
        put "I started with " & n in story
      else if has("each") and used_n = 2
        put total * n in total
        put story & ", times " & n in story
      else if sign <> 0
        add sign * n to total
        if sign < 0
          put story & ", took off " & tidy(n) in story
        else
          put story & ", added " & tidy(n) in story
        end
      else if hasany("altogether,in total,in all,all together,do we have,total")
        add n to total
        put story & ", added " & n in story
      else
        send back no
      end
    end
    add 1 to i
  end
  if used_n < 2 or total is nothing or total < 0
    send back no
  end
  put tidy(total) in lastnum
  run because with story & "."
  if sign < 0 or hasany("left,remaining")
    send back reply_is("sum", pick(["That leaves " & lastnum & ".", "That leaves " & lastnum & ". I counted twice, for the fun of it.", lastnum & " left. Guard them.", "That leaves " & lastnum & ". Keep an eye on the snake."]))
  end
  send back reply_is("sum", pick(["That makes " & lastnum & ".", "That makes " & lastnum & ". You'll want a bigger bag.", lastnum & " altogether. Look at you, rolling in it.", "That makes " & lastnum & ". I'd take one, but I've nowhere to put it."]))
end

line hours_said with h
  own m, w
  put floor(h) in w
  put round((h - w) * 60, 0) in m
  if m = 60
    add 1 to w
    put 0 in m
  end
  put "" in h
  if w = 1
    put "1 hour" in h
  else if w > 1
    put w & " hours" in h
  end
  if m > 0
    if h <> ""
      put h & " and " in h
    end
    if m = 1
      put h & "1 minute" in h
    else
      put h & m & " minutes" in h
    end
  end
  if h = ""
    put "no time at all" in h
  end
  send back h
end

# how far, how fast, how long
line do_travel
  own n, u, d, v, h, i, unit, ans
  if not hasany("km,kms,kilometres,kilometre,kilometers,miles,mile,kmh,kph,mph") and find("km", s) = 0 and find("mph", s) = 0
    send back no
  end
  put 0 in d
  put 0 in v
  put 0 in h
  put "km" in unit
  if hasany("miles,mile,mph") or find("mph", s) > 0
    put "miles" in unit
  end
  for i from 1 to length(toks)
    put amount(toks[i]) in n
    if n is not nothing
      put part(toks[i], length("" & n) + 1, 99) in u
      if u = "" and i < length(toks)
        put toks[i + 1] in u
      end
      if find(u, ["kmh", "kph", "mph"]) > 0
        put n in v
      else if find(u, ["km", "kms", "k", "kilometres", "kilometre", "kilometers", "miles", "mile"]) > 0
        if find("hour", join(part(toks, i, 5), " ")) > 0 and find(" and ", join(part(toks, i, 5), " ")) = 0 and find(" in ", join(part(toks, i, 5), " ")) = 0
          put n in v
        else
          put n in d
        end
      else if find(u, ["hour", "hours", "hrs", "hr"]) > 0
        add n to h
      else if find(u, ["minutes", "mins", "minute"]) > 0
        add n / 60 to h
      end
    end
  end
  if hasany("an hour and a half")
    add 1.5 to h
  else if hasany("half an hour,hours and a half,half hour")
    add 0.5 to h
  end
  if v > 0 and d = 0 and h = 0 and prev_topic = "sum" and trip_d > 0 and not has("how far")
    put trip_d in d
  end
  if d > 0 and v > 0
    put d in trip_d
    put tidy(d / v) in lastnum
    run because with d & " " & unit & " divided by " & v & " an hour."
    send back reply_is("sum", cap(hours_said(d / v)) & ".")
  else if v > 0 and h > 0
    put tidy(v * h) in lastnum
    run because with v & " an hour, for " & hours_said(h) & "."
    send back reply_is("sum", lastnum & " " & unit & ".")
  else if d > 0 and h > 0 and hasany("how fast,what speed,average speed")
    put tidy(d / h) in lastnum
    run because with d & " " & unit & " shared over " & hours_said(h) & "."
    send back reply_is("sum", lastnum & " " & unit & " an hour.")
  end
  send back no
end

# ---------- tricks with words ----------
line spread with w
  own out
  put [] in out
  for each c in w
    couple upper(c) to out
  end
  send back join(out, " - ")
end

line do_words
  own i, w, l, n, c, out, shown, lang, e, v
  if hasany("my name,your name") and hasany("spell,letters,backwards")
    put know("name") in v
    if has("your name")
      put "Pete" in v
    end
    if v = ""
      run wait_for with "name"
      send back reply_is("memory", pick(["Can't. You never told me it. What should I call you?", "You've kept that one quiet. What's the name, then?", "I'd love to, but there's nothing on the card. What do they call you?"]))
    end
    if has("letters")
      send back reply_is("spelling", pick(["There are " & length(v) & " letters in '" & v & "'.", "There are " & length(v) & " letters in '" & v & "'. All present, none of them silent on my watch.", length(v) & " letters in '" & v & "'. I counted them going in and coming out."]))
    else if not has("backwards")
      send back reply_is("spelling", pick([cap(v) & " is spelled: " & spread(v) & ".", cap(v) & " is spelled: " & spread(v) & ". Looks good in green.", cap(v) & " is spelled: " & spread(v) & ". I'd have it on a door."]))
    end
  end
  # how many r's in strawberry
  if has("how many") and hasany("in,does")
    put lower(raws[length(raws)]) in w
    if has("does")
      put lower(span(at_word("does") + 1, at_word("does") + 1)) in w
    end
    put at_word("many") + 1 in i
    if i < length(toks)
      put toks[i] in l
      if l = "letters" or l = "letter"
        if w = "alphabet"
          send back reply_is("spelling", pick(["26. K's the best one and I won't be taking questions.", "26. I've got all of them in here, some in better nick than others.", "26, last time I lined them up. Q only came because U was going."]))
        end
        if not hasany("mail,post,box,bag,day,month,year")
          send back reply_is("spelling", pick(["There are " & length(w) & " letters in '" & w & "'.", length(w) & " letters in '" & w & "'. I counted them going in and coming out.", "There are " & length(w) & " letters in '" & w & "'. Give me a harder one."]))
        end
      end
      if part(l, length(l) - 1, 2) = "'s"
        put part(l, 1, length(l) - 2) in l
      else if length(l) = 2 and part(l, 2, 1) = "s" and find(l, ["as", "is", "us"]) = 0
        put part(l, 1, 1) in l
      end
      if length(l) = 1 and find(l, "abcdefghijklmnopqrstuvwxyz") > 0
        put 0 in n
        put "" in shown
        for each c in w
          if c = l
            add 1 to n
            put shown & upper(c) in shown
          else
            put shown & c in shown
          end
        end
        run because with "I went along " & w & " one letter at a time. Count the capitals: " & shown & "."
        if n = 1
          send back reply_is("spelling", pick(["There is 1 in '" & w & "': " & shown & ".", "Just the 1 in '" & w & "': " & shown & ". Doing all the work by itself.", "There's 1 in '" & w & "': " & shown & ". Easy to miss. I didn't."]))
        end
        send back reply_is("spelling", pick(["There are " & n & " in '" & w & "': " & shown & ". The clever ones in the warehouses get this wrong, you know.", "There are " & n & " in '" & w & "': " & shown & ". Counted one at a time, like sheep.", "There are " & n & " in '" & w & "': " & shown & ". I've put hats on them so you can check."]))
      end
    end
  end
  if (starts("spell") or has("you spell") and not has("that how you spell") or has("how to spell")) and not has("backwards") and toks[length(toks)] <> "spell"
    put toks[at_word("spell") + 1] in w
    if w = "the" or w = "word"
      put toks[length(toks)] in w
    end
    if w = "it" and startsany("how,can,could,so,and,spell")
      put lastword in w
    else if w = "it"
      put toks[1] in w
    end
    if w = ""
      send back no
    end
    put w in lastword
    send back reply_is("spelling", pick([cap(w) & " is spelled: " & spread(w) & ".", cap(w) & " is spelled: " & spread(w) & ". Another?", cap(w) & " is spelled: " & spread(w) & ". Straight out, no peeking."]))
  end
  if starts("reverse") or (has("backwards") and startsany("say,spell,write,what is,can you say,can you spell,can you write")) or (length(toks) = 2 and toks[2] = "backwards")
    if starts("reverse")
      put bare(after("reverse")) in w
    else
      put toks[at_word("backwards") - 1] in w
    end
    if w = "name" and has("my name")
      put lower(know("name")) in w
    else if w = "it" and lastword <> ""
      put lastword in w
    end
    put "" in out
    for each c in w
      put c & out in out
    end
    if out <> ""
      send back reply_is("spelling", pick([cap(out) & ".", cap(out) & ". Sounds like a village.", cap(out) & ". I prefer it that way round."]))
    end
  end
  if has("rhymes with") or has("rhyme with")
    put toks[length(toks)] in w
    for each e in rhymes
      if find(w, split(e, " ")) > 0
        put split(e, " ") in v
        uncouple v[find(w, v)]
        send back reply_is("rhyme", pick(["Rhymes for " & w & ": " & join(v, ", ") & ".", "Rhymes for " & w & ": " & join(v, ", ") & ". Is it a poem or an insult?", "Rhymes for " & w & ": " & join(v, ", ") & ". Help yourself."]))
      end
    end
    send back reply_is("rhyme", pick(["Nothing on my list for " & w & ". Hunt for words ending in '" & part(w, length(w) - 2, 3) & "' and mumble the start.", "You've found one I haven't got. Try things ending like '" & part(w, length(w) - 2, 3) & "', and sing it fast."]))
  end
  if has("count to")
    put lastnumber() in n
    if n > 0
      put [] in out
      for c from 1 to least(n, 100)
        couple c to out
      end
      if n > 100
        send back reply_is("count", pick([join(out, ", ") & ". That's a hundred and I'm stopping. The rest are just those again with bits on.", join(out, ", ") & ". A hundred's my limit. I need a lie down and I'm already flat."]))
      end
      send back reply_is("count", pick([join(out, ", ") & ".", join(out, ", ") & ". Didn't miss one.", join(out, ", ") & ". Coming, ready or not!"]))
    end
  end
  put spot(tongues) in e
  if e <> "" and (has("how do you say") or has("translate") or has("in " & keyof(e)) or has("into " & keyof(e)) or has("say") or has(keyof(e) & " for") or has(keyof(e) & " word"))
    put keyof(e) in lang
    # just the bit to be put into it
    put "" in l
    for each q in ["how do you say", "how do i say", "how to say", "translate", "what is", "say"]
      if l = "" and has(q)
        put after(q) in l
      end
    end
    for each q in [" into ", " in ", " to "]
      put split(l & " ", q & lang)[1] in l
    end
    put bare(clip(l)) in l
    if find(l, ["thanks", "bye", "hi"]) > 0
      put ["thank you", "goodbye", "hello"][find(l, ["thanks", "bye", "hi"])] in l
    end
    # and in german? the same word again
    if (l = "" or l = lang) and startsany("and in,what about in,in,and,now in,how about in") and last_tr <> ""
      put last_tr in l
    end
    for each v in split(valof(e), ";")
      put split(v, ":") in c
      if l = c[1] or (l = "" or find(lang, l) > 0) and has(c[1])
        put c[1] in last_tr
        send back reply_is("translate", pick([cap(c[1]) & " in " & cap(lang) & " is: " & c[2] & ".", cap(c[1]) & " in " & cap(lang) & " is: " & c[2] & ". Say it as if you're owed money.", cap(c[1]) & " in " & cap(lang) & " is: " & c[2] & ". Wave your arms, it helps."]))
      end
    end
    send back reply_is("translate", "My " & cap(lang) & " runs to hello, goodbye, please, thank you, yes, no, good night, I love you, train, friend, cat, dog, water and coffee. You could have a lovely week on that, but not the thing you asked for.")
  end
  send back no
end

# ---------- this train ----------
# the car you named, or "" if you didn't
line car_said
  own w, n
  if hasany("everywhere,every car,all the lights,all the lamps,all lights,all lamps,all the blinds,all blinds,all the cars,all cars,whole train")
    put "all" in n
  else
    put "" in n
  end
  for each c in cars
    put split(c, " ")[1] in w
    if has(c) or (w <> "sleeper" and w <> "luxury" and w <> "power" and w <> "crew" and w <> "games" and has(w)) or (w = "crew" and has("crew car")) or (w = "games" and has("games car"))
      send back c
    end
  end
  if has("car")
    put toks[least(at_word("car") + 1, length(toks))] in w
    if isnum(w) and number(w) >= 2 and number(w) <= length(cars) + 1 and floor(number(w)) = number(w)
      send back cars[number(w) - 1]
    end
  end
  send back n
end

# asked for somewhere the lamps can't be worked from? what to say about it
# asked for later, and not now?
line not_now
  own i
  if hasany("minutes,seconds,later,tomorrow,tonight,in an hour,at midnight,at noon,in the morning,at night,when,once,unless,as soon as")
    send back yes
  end
  put at_word("at") in i
  send back i > 0 and i < length(toks) and isnum(toks[i + 1]) and not hasany("%,percent")
end

line car_trouble
  own i, w
  if hasany("except,apart from,other than,all but,but not")
    send back pick(["One car or the whole train, that's all the wiring does. No leaving one out. Which do you want? I haven't touched a thing.", "Can't leave one out. It's one car or every car with me. Which one? Nothing's been touched yet."])
  end
  if car_said() = "" and hasany("my house,my home,at home,my flat,my apartment,my place,my kitchen,my bedroom,my bathroom,my garage,kitchen,bedroom,bathroom,living room,cabin,house,garden,next door")
    send back pick(["I'm not wired to that one. My string runs out. Name a car on this train, like the dining car, and I'll do it.", "I'm not wired to anything off this train. Try me on the dining car.", "Wrong building! I'm not wired to that. Give me a car on this train, like the dining car, and watch me go."])
  end
  if not_now()
    send back pick(["It's now or never with me, I'd only forget. Say it again when you want it.", "I don't do later. I've got no pockets to keep it in. Tell me again when it's time.", "Now or not at all, that's how I'm wired. Give me a shout when you want it."])
  end
  if car_said() <> "" or hasany("in here,in this,all the")
    send back ""
  end
  if hasany("sleeper car,sleeping car")
    send back pick(["There's more than one of those, and people are asleep in them. Give me a number, like turn the lights off in car 5.", "Which one? There's a whole row of sleepers. Say it with a number, like turn the lights off in car 5."])
  end
  for each w in ["in the", "in my", "in car", "in our"]
    if has(w) and after(w) <> "" and not hasany("in the car,in the carriage,in the train,in the dark,in the room")
      send back pick(["I'm not wired to that one. My string runs out. Name a car on this train, like the dining car, and I'll do it.", "I'm not wired to anything off this train. Try me on the dining car.", "Wrong building! I'm not wired to that. Give me a car on this train, like the dining car, and watch me go."])
    end
  end
  send back ""
end

line lastnumber
  own items
  put num_words() in items
  for i from length(items) to 1 step -1
    if isn(items[i])
      send back items[i]
    end
  end
  send back 0
end

# ---------- this train, for real ----------
line tool with what
  put what in tool_note
end

line which_car
  own c
  put car_said() in c
  if c = "" and hasany("in here,this car,in this")
    put here in c
  end
  if c = "" and last_car <> "" and worked <> "" and turns - worked_at <= 6 and hasany("them,it,those,back,again,brighter,undo") and not hasany("it is")
    put last_car in c
  end
  if c = ""
    put here in c
  end
  put c in last_car
  send back c
end

# lamps to n, and what I say about it
line lamps_to with n
  own c
  put set_lamps(n) in c
  put "lamps" in worked
  put turns in worked_at
  put n in worked_on
  if n = no
    send back reply_is("lamps", pick(["Lamps off in " & the_car(c) & ". I'm the brightest thing for yards.", "Click. Lamps off in " & the_car(c) & ". Say the word when you want them back.", "Lamps off in " & the_car(c) & ". Goodnight, Gerald.", "Done. Lamps off in " & the_car(c) & ". The moths will be straight round to mine."]))
  else if n = yes
    send back reply_is("lamps", pick(["Lamps on in " & the_car(c) & ". Morning, Gerald!", "Lamps on in " & the_car(c) & ". I never even left my seat.", "Ta-da! Lamps on in " & the_car(c) & ".", "There. Lamps on in " & the_car(c) & ". I could do this all night."]))
  else if n = 0.3
    send back reply_is("lamps", pick(["Lamps down low in " & the_car(c) & ". Everybody looks better already.", "Down low in " & the_car(c) & ". Very moody. Somebody ought to play a saxophone.", "Lamps turned down in " & the_car(c) & ". It's all gone a bit murder mystery."]))
  end
  send back reply_is("lamps", pick(["Set to " & round(n * 100, 0) & "% in " & the_car(c) & ". On the dot. I'm very exact with a lamp.", round(n * 100, 0) & "% it is, in " & the_car(c) & ". You know your own mind, I like that.", "Lamps at " & round(n * 100, 0) & "% in " & the_car(c) & ". Fussy. Good."]))
end

line blinds_to with down
  own c
  put set_blinds(down) in c
  put "blinds" in worked
  put turns in worked_at
  put down in worked_on
  if down
    send back reply_is("blinds", pick(["Blinds down in " & the_car(c) & ". The cows can mind their own business.", "Blinds down in " & the_car(c) & ". All the way, no peeping.", "Down they come in " & the_car(c) & ". That'll annoy the telescope."]))
  end
  send back reply_is("blinds", pick(["Blinds up in " & the_car(c) & ". Hello, scenery.", "Blinds up in " & the_car(c) & ". Tell me if there's a cow.", "Up they go in " & the_car(c) & ". You do the looking, I'll do the talking."]))
end

# is the line telling me to work something on the train, and not just about it?
line an_order
  if startsany("the lights please,can i have the,can we have the,i want the lights,i want the lamps,i want the blinds,i want you to,i would like the,i would like you to,i need you to,i need the lights,i need the lamps")
    send back not hasany("used to say,is what,do not,if")
  end
  if hasany("used to say,is what,translate,how do you say,christmas,at home,in my house,in french,in spanish,in german,in italian,in japanese,table,a light supper,light lunch,light meal,light reading,lower deck,if")
    send back no
  end
  send back not startsany("why,who,which,is,are,am,was,were,what,when,where,how,does,did,has,have,had,should,do i,do you,do we,do they,do the,do these,do blinds,do lights,can the,can they,can i,can you see,can you tell,will the,will they,will it,would it,would the,i,my,he,she,they,the,we,there,it,that,this,someone,somebody,venetian,and i,so i")
end

# the lamps, the blinds and the bell: only when you ask for it
line do_orders
  own lamp, blind_, bell_, n, refuse, w, bits, was_t, was_r, said_, near_
  if prev_topic = "letter" and startsany("add,say,tell him,tell her,tell them,mention,put in,also say,and say,and add")
    send back no
  end
  if startsany("add that,add a line,tell him,tell her,tell them,say that")
    send back no
  end
  put hasany("light,lights,lamp,lamps") in lamp
  put has("blinds") or hasany("the blind,blind up,blind down,window blind") in blind_
  put hasany("the bell,that bell,ring bell") in bell_
  # them, it, back on: whatever I worked last
  if worked <> "" and turns - worked_at <= 6 and not lamp and not blind_ and length(toks) <= 7
    if whole("back on,on again,back on now,back on please,on again please,turn back on,brighter,a bit brighter") and worked = "lamps"
      send back lamps_to(yes)
    end
    if whole("undo that,undo,undo it,put it back,put them back,no do not,change it back") and turns - worked_at <= 2
      if worked = "lamps"
        send back lamps_to(worked_on <> yes)
      end
      send back blinds_to(not worked_on)
    end
    if hasany("them,it,those") and (prev_topic = "lamps" or prev_topic = "blinds" or hasany("turn,switch,put,flick,bring,dim,open,close,shut,raise,lower")) and not has("it is")
      put worked = "lamps" in lamp
      put worked = "blinds" in blind_
    end
  end
  if prev_topic = "bell" and whole("do it again,again,ring it again,once more,one more time,another")
    run tool with "bell()"
    bell
    send back reply_is("bell", pick(["Ding. Any more and it's a tune.", "Ding! I could live like this.", "Ding. We're going to get a reputation."]))
  end
  if not lamp and not blind_ and not bell_
    if length(toks) <= 9 and not hasany("outside,not,was,chocolate,story,film,joke,sky,forest,night is") and hasany("too dark,so dark,dark in here,bit dark,really dark,very dark,pretty dark") and startsany("it,its,too,so,this,far,why is it,ok,that is")
      send back lamps_to(yes)
    end
    if length(toks) <= 9 and not hasany("outside,not,was,story,film,sky,sun is,colour") and hasany("too bright,so bright,bright in here,bit bright,really bright,very bright,pretty bright") and startsany("it,its,too,so,this,far,ok,that is")
      send back lamps_to(0.3)
    end
    if whole("i can not see")
      send back lamps_to(yes)
    end
  end
  put hasany("not,never,without") in refuse
  if lamp or blind_
    if refuse and startsany("do not,please do not,no do not,never,can you not,not") and hasany("turn,switch,put,close,open,shut,dim,pull,touch,raise,lower,kill")
      send back reply_is("chat", pick(["I'll leave them alone, then. No hands, so it's easy.", "Right, leaving them. I was itching to, as well.", "They stay as they are. Look at me, not touching anything."]))
    end
  end
  if refuse and startsany("do not,please do not,never") and has("bell")
    send back reply_is("chat", pick(["No bell. You're a hard one.", "All right, no ding. I'll just think it.", "Not a tinkle. It's my favourite button, so that cost me."]))
  end
  if (lamp or blind_) and startsany("how") and hasany("turn,switch,work,put,open,close,shut") and not hasany("say,much,many")
    if blind_
      send back reply_is("blinds", pick(["You tell me and I do it. Say open the blinds, or close them. I've got a wire.", "No need to get up. Say open the blinds, or close the blinds, and stand clear."]))
    end
    send back reply_is("lamps", pick(["With me! Say turn the lights on, or off, or tell me it's too bright. I love that one.", "Don't get up. Say turn the lights on, or off, or that it's too bright, and I'll pull the strings."]))
  end
  if (lamp or blind_ or bell_) and startsany("should i,shall i") and hasany("turn,switch,put,close,open,shut,dim,ring,raise,lower")
    send back reply_is("chat", pick(["I would, but I'm mad for a button. Say the word and I'll do it from here.", "Go on! Tell me to and it's done. You needn't even stand up.", "I can't be trusted with that, I always say yes. You give the order and I'll do it."]))
  end
  if (lamp or blind_) and startsany("is,are,did you,have you") and hasany("on,off,open,closed,up,down,shut,bright,dark") and hasany("the lights,the lamps,the light,the lamp,the blinds,the blind")
    send back reply_is("chat", pick(["No idea, I've got no eyes. You look, then tell me how you want them.", "I can work them but I can't see them. Say how you'd like them and I'll make sure.", "You're the one with eyes. Tell me on or off, up or down, and I'll see to it."]))
  end
  if refuse or not an_order()
    send back no
  end
  # two orders in one line
  put 0 in n
  for each w in [lamp, blind_, bell_]
    if w
      add 1 to n
    end
  end
  # (a line with nothing after its "and" is one order, or this would go round for ever)
  if n > 1 and (find(" and ", clip(s)) > 0 or find(" then ", clip(s)) > 0)
    put toks + [] in was_t
    put raws + [] in was_r
    put split(join(split(clip(s), " and "), " then "), " then ") in bits
    put [] in said_
    for each w in bits
      put split(clip(w), " ") in toks
      put toks + [] in raws
      put " " & clip(w) & " " in s
      if do_orders()
        couple reply to said_
      end
    end
    put was_t in toks
    put was_r in raws
    put " " & join(toks, " ") & " " in s
    if length(said_) > 0
      send back reply_is("lamps", join(said_, " "))
    end
    send back no
  end
  put startsany("lights,lamps,all lights,all the lights,all lamps") and not hasany("are,were,went,is") or startsany("light,lamp") and length(toks) <= 7 or hasany("turn,switch,dim,brighten,flick,kill") in w
  # the vaguer doing words need on or off close by: not "set the table by the light"
  put near("light,lights,lamp,lamps,them,it,those", "on,off,up,down,low,lower,out,dim,dimmer,brighter,bright,back,to,half,at,softer,darker,full", 2) or near("on,off,up,down,out,lower,raise,bring", "light,lights,lamp,lamps", 3) in near_
  if lamp and (w or near_ and hasany("put,set,make,raise,lower,get,bring,have,cut,shut,want,like,need") or whole("the lights please"))
    put nothing in n
    if hasany("%,percent") or near("light,lights,lamp,lamps,them,it", "to", 2)
      for each q in num_words()
        if isn(q)
          put least(most(q, 0), 100) / 100 in n
        end
      end
      if n is not nothing
        if n = 0
          put no in n
        else if n = 1
          put yes in n
        end
      end
    end
    if n is nothing
      if hasany("half,halfway")
        put 0.5 in n
      else if hasany("off,out,kill,shut")
        put no in n
      else if hasany("dim,dimmer,down,lower,low,darker,softer")
        put 0.3 in n
      else if hasany("on,back,up,brighter,brighten,raise,full,bright")
        put yes in n
      end
    end
    if n is nothing
      send back no
    end
    put car_trouble() in w
    if w <> ""
      send back reply_is("chat", w)
    end
    put lamps_to(n) in w
    # and the library too
    put last_car in said_
    for each w in cars
      if has("and") and w <> said_ and has(w) and said_ <> "all"
        lights w, n
        run tool with "lights(" & w & ", " & on_off(n) & ")"
        put join(split(reply, the_car(said_)), the_car(said_) & " and " & the_car(w)) in reply
      end
    end
    send back yes
  end
  if blind_ and hasany("open,up,raise,lift,close,closed,shut,down,lower,draw,drop,pull")
    put car_trouble() in w
    if w <> ""
      send back reply_is("chat", w)
    end
    put not hasany("open,up,raise,lift") in n
    run blinds_to with n
    put last_car in said_
    for each w in cars
      if has("and") and w <> said_ and has(w) and said_ <> "all"
        blinds w, n
        run tool with "blinds(" & w & ", " & n & ")"
        put join(split(reply, the_car(said_)), the_car(said_) & " and " & the_car(w)) in reply
      end
    end
    send back yes
  end
  if hasany("ring the bell,ring that bell,ring bell,sound the bell,ding the bell")
    if not_now()
      send back reply_is("chat", pick(["It's now or never with me, I'd only forget. Say it again when you want it.", "I don't do later. I've got no pockets to keep it in. Tell me again when it's time.", "Now or not at all, that's how I'm wired. Give me a shout when you want it."]))
    end
    run tool with "bell()"
    bell
    send back reply_is("bell", pick(["Ding! Best noise on the train, after me.", "Ding. If anybody comes, you wanted something. Think fast.", "Ding. Whether anybody comes is between them and their slippers.", "Ding. Ask me to do it again. Go on."]))
  end
  if startsany("announce,please announce,can you announce,could you announce") and after("announce") <> ""
    put after("announce") in w
    if part(w, 1, 5) = "that "
      put part(w, 6, 999) in w
    end
    if find(w, ["things", "anything", "stuff", "something", "it", "that", "it again", "that again", "nothing", "again", "something funny", "my name", "please"]) > 0
      if (find("it", w) > 0 or find("again", w) > 0 or w = "that") and announced <> ""
        put announced in w
      else if w = "my name" and know("name") <> ""
        put know("name") in w
      else if w = "nothing"
        send back reply_is("chat", pick(["I've announced nothing, beautifully. Hear that? Nothing.", "Nothing it is. Best speech I've ever given."]))
      else
        send back reply_is("chat", pick(["Love to. Say announce, then the words, and the whole train gets it.", "I need a script! Type announce, then whatever you want read out."]))
      end
    else if w = "the time" or w = "what time it is"
      put "The time is " & clock in w
    end
    put w in announced
    run tool with "announce(" & w & ")"
    announce cap(w) & "."
    send back reply_is("announce", pick(["That's gone out over the loudspeaker. No going back now.", "Read out to the whole train. If anybody asks, it was you.", "Out on the loudspeaker, every word. I was born for this."]))
  end
  send back no
end

line on_off with n
  if n = yes
    send back "on"
  else if n = no
    send back "off"
  end
  send back n
end

# are any of these words followed, within n words, by any of those?
line near with firsts, seconds, n
  own a, b, i, j
  put split(firsts, ",") in a
  put split(seconds, ",") in b
  for i from 1 to length(toks)
    if find(toks[i], a) > 0
      for j from i + 1 to least(i + n, length(toks))
        if find(toks[j], b) > 0
          send back yes
        end
      end
    end
  end
  send back no
end

# who a letter is to, or "" if it doesn't say
line letter_whom
  own best, soon, i, w
  for each q in ["to my", "for my", "to the", "to our", "email my", "message my", "text my", "write my", "tell my", "to"]
    if has(q)
      put split(after(q) & " ", " ")[1] in w
      if w <> "" and find(w, stopwords) = 0 and find(w, ["write", "be", "say", "ask", "send", "tell", "apologise", "thank", "help", "do", "me", "you", "make", "put", "leave", "complain", "them", "him", "her"]) = 0
        # to my wife Kate: her name's better
        put at_word(w) + 1 in i
        if find(w, ["wife", "husband", "friend", "girlfriend", "boyfriend", "partner", "sister", "brother", "cousin", "son", "daughter", "neighbour", "aunt", "uncle", "mate"]) > 0 and i <= length(toks) and find(toks[i], stopwords) = 0 and (find(toks[i], names) > 0 or code(raws[i]) >= 65 and code(raws[i]) <= 90)
          send back toks[i]
        end
        send back w
      end
    end
  end
  put "" in best
  put 999 in soon
  for each q in ["mum", "mom", "mother", "dad", "father", "boss", "manager", "landlord", "neighbour", "teacher", "council", "bank", "company", "school", "friend", "brother", "sister", "june", "wife", "husband", "partner", "girlfriend", "boyfriend", "nan", "grandma", "grandpa", "son", "daughter", "aunt", "uncle"]
    put at_word(q) in i
    if i > 0 and i < soon
      put q in best
      put i in soon
    end
  end
  send back best
end

line set_lamps with n
  own c, w
  put which_car() in c
  run tool with "lights(" & c & ", " & n & ")"
  if kind(n) <> "a number"
    put "off" in w
    if n
      put "on" in w
    end
    run tool with "lights(" & c & ", " & w & ")"
  end
  if c = "all"
    for each d in cars
      lights d, n
    end
  else
    lights c, n
  end
  send back c
end

line set_blinds with down
  own c
  put which_car() in c
  run tool with "blinds(" & c & ", " & down & ")"
  if c = "all"
    for each d in cars
      blinds d, down
    end
  else
    blinds c, down
  end
  send back c
end

line the_car with c
  if c = "all"
    send back "every car"
  end
  if find(part(c, length(c), 1), "0123456789") > 0
    send back c
  end
  send back "the " & c
end

line person_named
  for each p in people
    if has(lower(p))
      send back p
    end
  end
  send back ""
end

line hourword
  if time < 5
    send back "the small hours"
  else if time < 12
    send back "morning"
  else if time < 17
    send back "afternoon"
  else if time < 22
    send back "evening"
  end
  send back "late"
end

line do_train
  own c, p, w, out, names_, q
  if startsany("what happens,what would happen,what if") and has("bell")
    run wait_for with "offer bell"
    send back reply_is("bell", pick(["Officially, somebody comes. Shall I ring it and see?", "It goes ding and I have a lovely time. After that it's up to the staff. Shall I ring it?", "Somebody's supposed to come. Only one way to find out. Shall I?"]))
  end
  if hasany("i ring the bell,i rang the bell,i keep ringing the bell")
    run wait_for with "offer bell"
    send back reply_is("bell", pick(["Perhaps they think it's the wind. Shall I ring it again, firmly?", "You'll have rung it politely, that's the trouble. Shall I do it firmly?", "At night the service is more of a rumour. Shall I ring it for you, firmly?"]))
  end
  if hasany("what time is it,what time will it") and hasany("after,before,from now,hours,hour,minutes")
    send back reply_is("time", pick(["It's " & clock & " now, and now is the only time I keep. You do the adding.", "All I've got is " & clock & ", which is this minute. The rest you'll have to do on your fingers. I haven't any."]))
  end
  if hasany("what day is it,what date is it,what day will it,what date will it,what day was it") and hasany("tomorrow,yesterday,days,next week,last week")
    send back reply_is("time", pick(["Today is " & date & ". You'll have to count from there, you've got the fingers.", "I only do today, and it's " & date & ". Count from there, one hop a day."]))
  end
  if hasany("time is it in,the time in") and not hasany("in here,in this,in the train")
    send back reply_is("time", pick(["I've only got the train's clock, and it says " & clock & ". Other people's clocks don't write to me.", "No idea out there. I only get one clock, the train's, and it says " & clock & "."]))
  end
  if hasany("until we arrive,till we arrive,before we arrive,to our destination")
    send back reply_is("where", pick(["Nobody tells the furniture anything. We're doing " & trainspeed & " km an hour, if that helps. It doesn't, does it.", "They've never told me, and I ask everybody. We're doing " & trainspeed & " km an hour towards it, whatever it is."]))
  end
  if (whole("where is this,where am i now") or has("where are we")) and length(toks) <= 5 and not hasany("going,headed,off")
    send back reply_is("where", pick(["On the train, in " & the_car(here) & ". Past that, you've got the window and I've got the back of a desk.", "In " & the_car(here) & ", on a train, somewhere between the last place and the next one.", "In " & the_car(here) & ". What's going by outside is your department. I'm facing the wrong way."]))
  end
  if whole("time") and not (riddle_answer <> "" and prev_topic = "riddle") or hasany("what time is it,what time it is,what is the time,what is time,time is it,tell me the time,have you got the time,got the time,the time please,do you know the time")
    send back reply_is("time", pick(["It's " & clock & " by the train's clock. I'd call that " & hourword() & ".", "It's " & clock & ". I've been waiting for somebody to ask.", "It's " & clock & ", and I'm not even wearing a watch. No wrists.", "It's " & clock & " by the train's clock. Why, have you got a bus to catch?"]))
  end
  if hasany("is it late,is it early") and length(toks) <= 5
    send back reply_is("time", pick(["It's " & clock & ", which I'd call " & hourword() & ". I never go to bed, so don't go by me.", "It's " & clock & ". That's " & hourword() & " in my book. Depends when you got up."]))
  end
  if (hasany("what day is it,what day of,what date is it,what is today,is it today") or whole("what day,what date,what day is today,what date is today")) or hasany("what is the date,today date,todays date")
    send back reply_is("time", pick(["It's " & date & ".", "It's " & date & ". All day, I'm told.", "It's " & date & ". Have you forgotten a birthday? You've gone quiet."]))
  end
  if hasany("sunny in,snowing in,raining in,hot in,cold in,weather on,weather like on") and not hasany("in here,in the,in this")
    send back reply_is("weather", pick(["I only get this one window's weather. Anywhere else, you'd have to ring somebody.", "Couldn't tell you. They only give me what's outside this window, and I'm grateful for that."]))
  end
  if not hasany("was,last week,yesterday,last night") and hasany("weather,is it raining,is it snowing,will it rain,will it snow,is it sunny,rain later,cold outside") and not hasany("under the weather,whether")
    put lookup(skies, weather) in w
    if w = ""
      put weather in w
    end
    run because with pick(["Because that's what's outside the window. I don't choose it. If I did it'd be rain on the roof every night.", "Because it's outside the window, doing it. You can check, you've got eyes."])
    if hasany("weather in,weather like in,weather like there,raining in,the weather there")
      send back reply_is("weather", pick(["All I get is this window, and here it's " & w & ". Over there they'll have their own.", "Not a clue about there. Here it's " & w & ", if you'd like to use ours."]))
    end
    if hasany("will,later,tomorrow")
      send back reply_is("weather", pick(["By later we'll be somewhere else, so it's anybody's weather. Right now it's " & w & ".", "You want fortune for that, and he makes it up. Right now it's " & w & "."]))
    end
    send back reply_is("weather", pick(["Outside it's " & w & " just now. Glad I'm a desk sort of fellow.", "It's " & w & " out there. In here it's mostly me.", "Outside it's " & w & " at the moment. Take a coat or don't, I'm not your mother."]))
  end
  if whole("how fast,what speed") or hasany("speed of the train,speed of this train") or (hasany("how fast,what speed") and hasany("are we,we going,is the train,this train,the train,we moving,do we go,is this thing,we travelling,are you going"))
    send back reply_is("speed", pick(["We're doing " & trainspeed & " km an hour, and I haven't even stood up.", trainspeed & " km an hour. That's the fastest any desk in the family has gone.", "We're doing " & trainspeed & " km an hour. The snake's never gone that fast in his life."]))
  end
  if has("how fast")
    put spot(speeds) in q
    if q <> ""
      send back reply_is("science", valof(q))
    end
  end
  if hasany("where am i,which car am i,what car am i")
    send back reply_is("where", pick(["You're in the " & here & ", in front of me. Best seat on the train.", "In the " & here & ", at a desk, talking to a disk. I'd not put it on a postcard."]))
  end
  if not hasany("wrong,on holiday,with this") and hasany("where are we going,where are we headed,where does this train go,what is the destination,where is this train going,where is the train going,where are we off to")
    send back reply_is("where", pick(["To the terminus. It's what every ticket says, and that's all anybody's ever told me.", "The terminus. Says so on the tickets. I asked which one and got a look.", "The terminus, by the tickets. Which is only a posh word for where it stops."]))
  end
  if hasany("till we get there,until we get there,are we there yet,when do we arrive")
    send back reply_is("where", pick(["Not yet! The line's very long and the train doesn't stop. Ask me again in a minute, I enjoy it.", "No. It's a very long line, and we don't stop. Did you go before we left?", "Nobody can tell me when. Long line, no stops. You've got me, though."]))
  end
  if not hasany("box,disk,disks,machine,computer") and hasany("who is on,who else is,who is aboard,who is on this train,how many people on,who is on the train")
    put people in names_
    if length(names_) > 12
      send back reply_is("people", pick([length(names_) & " others are aboard: " & join(part(names_, 1, 12), ", ") & ", and more. I'd do the lot but I'd run out of glass.", length(names_) & " besides you. There's " & join(part(names_, 1, 12), ", ") & ", and more after that. Hardly any of them write."]))
    end
    send back reply_is("people", pick(["Aboard with you: " & join(names_, ", ") & ". And me, thank you for asking.", "There's " & join(names_, ", ") & ". Plus me. I don't take up a bed."]))
  end
  if hasany("who is in,who is at,how many people are in,how many people are there in,how many people in the,how many are in")
    put car_said() in c
    if c = "" and hasany("in here,in this car,at the desk")
      put here in c
    end
    if c <> "" and c <> "all"
      put who(c) in names_
      if length(names_) = 0
        send back reply_is("people", pick(["Nobody's in the " & c & " just now. You could have the run of it.", "The " & c & "? Empty. Go and do a cartwheel.", "Not a soul in the " & c & " just now. Good spot for singing."]))
      end
      send back reply_is("people", pick(["In the " & c & ": " & join(names_, ", ") & ".", "In the " & c & ": " & join(names_, ", ") & ". Don't say I sent you. Actually, do.", "In the " & c & " there's " & join(names_, ", ") & ". That's just now, mind. They wander."]))
    end
  end
  if hasany("where is the,how do i get to the,which way is the,which way to the") and car_said() <> "" and car_said() <> "all"
    put car_said() in c
    if c = here
      send back reply_is("where", pick(["You're in it! That's the quickest directions I've ever given.", "Stop walking. You're in it.", "This is it. You're standing in the answer."]))
    end
    send back reply_is("where", pick(["It's a train, so it's one long corridor. Keep walking and you'll hit " & the_car(c) & ". It's car " & (find(c, cars) + 1) & ".", "Car " & (find(c, cars) + 1) & " is " & the_car(c) & ". Go along through the doors. You can't get lost, there's only the one direction and its opposite."]))
  end
  if person_named() = "" and hasany("what is for dinner,what is for breakfast,what is for lunch,food on board,food on the train,food on this train,anything to eat,where can i eat,get some food,somewhere to eat")
    put who("dining") in names_
    send back reply_is("dining", pick(["The dining car does the meals. Nobody's shown me a menu, but there's a head count of " & length(names_) & " in there right now. If there's soup, tell me about it.", "Dining car. Heads in there right now: " & length(names_) & ". I can't say what's on. Go and look, then come back and describe it slowly."]))
  end
  if whole("dining car,the dining car") or has("dining car") and hasany("eat,food,menu,meal,dinner,lunch,breakfast,open") and person_named() = ""
    put who("dining") in names_
    send back reply_is("dining", pick(["The dining car does the meals. Nobody's shown me a menu, but there's a head count of " & length(names_) & " in there right now. If there's soup, tell me about it.", "Dining car. Heads in there right now: " & length(names_) & ". I can't say what's on. Go and look, then come back and describe it slowly."]))
  end
  put person_named() in p
  if p <> ""
    if has("who is with")
      put [] in names_
      for each q in who(where(p))
        if q <> p
          couple q to names_
        end
      end
      if length(names_) = 0
        send back reply_is("people", pick(["Nobody. All on their own in there. Go and say hello.", "Not a soul. You could go and make it two."]))
      end
      send back reply_is("people", pick(["With " & p & " just now: " & join(names_, ", ") & ". I'd give my beep to know what about.", "With " & p & " just now: " & join(names_, ", ") & ". That's who. The why you'd have to go and get."]))
    end
    put p in last_person
    if startsany("where is,where,find,who is,who was") or (starts("is " & lower(p)) and hasany("in,there,here,at,about,around,awake,asleep,up,aboard")) or has("where is")
      if p = "June" and has("who")
        send back reply_is("people", pick(["June is your wife! Piano tuner. She's in " & the_car(where("June")) & " just now, and I shan't tell her you had to ask.", "That's your wife. June. Tunes pianos. Just now she's in " & the_car(where("June")) & ". Were you testing me or you?"]))
      end
      send back reply_is("people", pick([cap(p) & " is in " & the_car(where(p)) & " just now.", cap(p) & " is in " & the_car(where(p)) & " just now. Be quick, they wander.", cap(p) & " is in " & the_car(where(p)) & " just now. Say Pete says hello."]))
    end
  end
  if hasany("can i see tonight,what is up tonight,in the sky tonight,is mars up,is venus up,is jupiter up,is saturn up,is the moon up,where is mars,where is venus,where is jupiter,where is saturn,where is the moon")
    put [] in out
    for each q in planets
      if up(q) > 0
        couple q & " (" & up(q) & " degrees up)" to out
      end
    end
    if length(out) = 0
      send back reply_is("sky", pick(["Nothing on my list is up just now. All round the other side, being looked at by somebody else.", "Not one of mine's above the ground just now. That'll shut the telescope up."]))
    end
    send back reply_is("sky", pick(["Above the ground right now: " & join(out, ", ") & ". The telescope's right beside us, and doesn't it know it.", "Up right now: " & join(out, ", ") & ". The telescope's next to me. Be polite, it's stuck up."]))
  end
  send back no
end

# ---------- what you've told me ----------
line unlearn with k
  for i from length(facts) to 1 step -1
    if keyof(facts[i]) = k
      uncouple facts[i]
    end
  end
  run keep_facts
end

# ---------- what you've told me ----------
line keep_facts
  while length(facts) > 60
    uncouple facts[1]
  end
  keep "pete_facts", facts
end

line know with k
  send back lookup(facts, k)
end

line learn with k, w
  own v
  put part(k, 1, 40) in k
  if find(split(k & " ", " ")[1], ["she", "he", "it", "they", "that", "this"]) > 0 or find(k, ["she", "he", "it", "they"]) > 0
    send back
  end
  put part(w, 1, 200) in v
  if k = "" or v = ""
    send back
  end
  run unlearn with k
  couple k & "=" & v to facts
  put k in lastkey
  run keep_facts
end

line learn_more with k, v
  own old
  if v = ""
    send back
  end
  put part(v, 1, 40) in v
  if know(k) = ""
    run learn with k, v
  else
    put split(know(k), ", ") in old
    if find(v, old) = 0
      couple v to old
    end
    while length(old) > 12 or length(join(old, ", ")) > 200
      uncouple old[1]
    end
    run learn with k, join(old, ", ")
  end
end

line drop_from with k, v
  own old, i, w
  put split(know(k), ", ") in old
  # footy and beer: only one of the two
  if find(v, old) = 0
    for i from 1 to length(old)
      put split(old[i], " and ") in w
      if length(w) = 2 and find(v, w) > 0
        put w[3 - find(v, w)] in old[i]
        run learn with k, join(old, ", ")
        send back
      end
    end
  end
  if find(v, old) > 0
    uncouple old[find(v, old)]
    if length(old) = 0
      run unlearn with k
    else
      run learn with k, join(old, ", ")
    end
  end
end

line like with v
  run drop_from with "dislikes", v
  run learn_more with "likes", v
end

line dislike with v
  run drop_from with "likes", v
  run learn_more with "dislikes", v
end

# "a plumber" -> you work as a plumber; "in a shop" -> you work in a shop
line works with v
  if find(split(v, " ")[1], ["in", "at", "for", "with"]) > 0
    send back "work " & v
  end
  send back "work as " & v
end

line about_me
  own out, k, v
  put [] in out
  for each f in facts
    put keyof(f) in k
    put valof(f) in v
    if k = "name"
      couple "- your name is " & v to out
    else if k = "age"
      couple "- you're " & v to out
    else if k = "job"
      couple "- you " & works(v) to out
    else if k = "home"
      couple "- you live in " & v to out
    else if k = "likes"
      couple "- you like " & v to out
    else if k = "dislikes"
      couple "- you don't like " & v to out
    else if k = "felt"
      couple "- you've felt " & v to out
    else if k = "his likes"
      couple "- he likes " & v to out
    else if k = "her likes"
      couple "- she likes " & v to out
    else if k <> "seen" and k <> "visits"
      couple "- your " & k & ": " & v to out
    end
  end
  if length(out) = 0
    send back pick(["Not one thing. You've been very sly. Tell me your name, or something you like, and I'll keep hold of it.", "Blank page! Give me your name, or a thing you like, and I'll hang on to it."])
  end
  send back pick(["Here's what I've got: ~ ", "Here's your file. It's my favourite one: ~ ", "I've been taking notes: ~ "]) & join(out, " ~ ")
end

line a_an with w
  if find(part(w, 1, 1), "aeiou") > 0
    send back "an " & w
  end
  send back "a " & w
end

line do_recall
  own v, w, i
  if (has("about me") and not hasany("poem,haiku,limerick,story,song,joke,letter,care,worry,verse,say,says,said,think,thinks,fortune,question,talk,talks,talking,like,likes,worries,fusses,worried,cares")) or hasany("remember about me,know about me,what have i told you,what do you remember")
    send back reply_is("memory", about_me())
  end
  if starts("how old is") and length(toks) > 3
    put after("how old is") in w
    if part(w, 1, 3) = "my "
      put part(w, 4, 99) in w
    end
    for each f in facts
      if isnum(valof(f)) and w <> "" and find(" " & w & " ", " " & keyof(f) & " ") > 0
        send back reply_is("memory", pick(["Your " & keyof(f) & " is " & valof(f) & ", going by what you told me. Birthdays I can't help.", "Your " & keyof(f) & " is " & valof(f) & ". You told me, and I don't lose things."]))
      end
    end
  end
  if hasany("what is my name,do you know my name,what am i called,do you remember my name,my name again") or whole("who am i,who am i then,say my name")
    put know("name") in v
    if v = ""
      run wait_for with "name"
      send back reply_is("memory", pick(["You've never said! What should I call you?", "I've been calling you 'the typing one'. What's your name?", "That's a blank on my form. What do they call you?"]))
    end
    send back reply_is("memory", pick(["You're " & v & ". Ha! Got it in one.", "You're " & v & ". I've got it on the inside of the glass.", "You're " & v & ", unless you've been fibbing to a disk."]))
  end
  if hasany("how old am i,what is my age,how old did i say,do you remember my age")
    put know("age") in v
    if v = ""
      run wait_for with "age"
      send back reply_is("memory", pick(["You haven't said, and I'm not daft enough to guess. How old are you?", "You kept that quiet. Go on, what's the number?"]))
    end
    send back reply_is("memory", pick(["You told me you're " & v & ". I didn't argue.", "You're " & v & ", you said. Has it changed? It does that."]))
  end
  if hasany("what is my job,whats my job,where do i work,what do i do for work,what is my work,what do i do for a living") or whole("what do i do")
    put know("job") in v
    if v = ""
      run wait_for with "job"
      send back reply_is("memory", pick(["You haven't told me. I'd pictured lighthouses. What is it?", "You've never said, and I'm nosy. What is it?"]))
    end
    send back reply_is("memory", pick(["You " & works(v) & ". You told me, and I was all ears. Well, keys.", "You " & works(v) & ". Unless you've been sacked since you sat down."]))
  end
  if has("where do i live") or has("where am i from")
    put know("home") in v
    if v = ""
      run wait_for with "home"
      send back reply_is("memory", pick(["You never told me. Tonight, on a train. Where's home the rest of the time?", "No idea! Where do you keep your kettle?"]))
    end
    send back reply_is("memory", pick(["You live in " & v & ". For now you live here, with me.", "You live in " & v & ". You said so yourself. Did you leave the oven on?"]))
  end
  if hasany("what do i like,what do i love,what are my likes")
    put know("likes") in v
    if v = ""
      run wait_for with "likes"
      send back reply_is("memory", pick(["You haven't said. Give me one thing you like. Mine's soup, and I've never had any.", "Nothing written down. Go on, name something you like."]))
    end
    send back reply_is("memory", pick(["You like " & v & ". And me, but you were shy about that.", "You like " & v & ". I've got it written down."]))
  end
  if hasany("what do i hate,what do i dislike,do you remember what i hate") or (has("did you forget") and has("hate"))
    put know("dislikes") in v
    if v = ""
      send back reply_is("memory", pick(["You haven't said you hate anything. I hate the F5 key, if you're short of ideas.", "Nothing so far. You're either very nice or saving it up."]))
    end
    send back reply_is("memory", pick(["You can't stand " & v & ". I've got it underlined.", "You can't stand " & v & ". I'd had you down for something worse."]))
  end
  put person_named() in w
  if w <> "" and has("what did i") and has("was")
    for each f in facts
      if valof(f) = w
        send back reply_is("memory", pick(["You told me " & w & " is your " & keyof(f) & ". I was paying attention.", cap(w) & " is your " & keyof(f) & ", or that's the story you gave me."]))
      end
    end
    send back reply_is("memory", pick(["You never said what " & w & " is to you, and I'd have remembered. I'm nosy.", "You kept quiet about " & w & ". Friend? Rival? Dentist?"]))
  end
  if starts("who is") and length(toks) = 3
    for each f in facts
      if lower(valof(f)) = toks[3]
        if keyof(f) = "name"
          send back reply_is("memory", pick(["That's you! Unless there's two of you, in which case, budge up.", "You. You told me. Have you been sent to check?"]))
        end
        send back reply_is("memory", pick([cap(toks[3]) & " is your " & keyof(f) & ". You told me, and I've been dining out on it.", cap(toks[3]) & " is your " & keyof(f) & ". See? I do listen."]))
      end
    end
  end
  if starts("what did i have")
    send back reply_is("memory", pick(["You never said. I could make one up, but you'd only want it. What was it?", "Haven't the foggiest, I've got no nose. What was it?"]))
  end
  if startsany("what is my,when is my,who is my,where is my,what are my,do you know my,do you remember my,what was my,so what is my") or has("what is my") and not hasany("she,he,they,asked")
    put "" in w
    for each v in ["what is my", "when is my", "who is my", "where is my", "what are my", "do you know my", "do you remember my", "what was my"]
      if has(v)
        put clip(join(split(after(v) & " ", " again "), "")) in w
      end
    end
    put bare(w) in w
    put no in named
    if part(w, length(w) - 6, 7) = " called" or part(w, length(w) - 4, 5) = " name"
      put yes in named
      put split(w, " ") in i
      uncouple i
      put join(i, " ") in w
      if part(w, length(w) - 1, 2) = "'s"
        put part(w, 1, length(w) - 2) in w
      end
    end
    put know(w) in v
    if v = "" and w <> "" and part(w, length(w), 1) = "s" and know(part(w, 1, length(w) - 1)) <> ""
      put part(w, 1, length(w) - 1) in w
      put know(w) in v
    end
    if v = "" and length(w) > 2
      for each f in facts
        if find(" ", keyof(f)) > 0 and (find(" " & w & " ", " " & keyof(f) & " ") > 0 or find(" " & keyof(f) & " ", " " & w & " ") > 0)
          put valof(f) in v
          put keyof(f) in w
        end
      end
    end
    if v <> "" and w <> ""
      put w in lastkey
      if named
        send back reply_is("memory", pick(["Your " & w & is_are(w) & "called " & v & ".", "Your " & w & is_are(w) & "called " & v & ". You don't forget a thing like that. I don't, anyway."]))
      end
      send back reply_is("memory", pick(["Your " & w & is_are(w) & v & ".", "Your " & w & is_are(w) & v & ". You told me that. Ask me another.", "Your " & w & is_are(w) & v & ". Ha! Still got it."]))
    end
    if w <> ""
      run wait_for with "fact " & w
      send back reply_is("memory", pick(["You haven't told me about your " & w & ". Go on, then.", "Nothing here about your " & w & ". Out with it.", "Your " & w & "? First I've heard of it. Tell me."]))
    end
  end
  if whole("so what is my favourite,what is my favourite")
    send back reply_is("memory", about_me())
  end
  send back no
end

# "i like tea and love coffee": every thing named after a word of liking
line things_liked
  own out, v, on, w
  put [] in out
  put "" in v
  put no in on
  for q from 1 to length(toks) + 1
    put "." in w
    if q <= length(toks)
      put toks[q] in w
    end
    if find(w, ["like", "love", "enjoy", "hate", "dislike", "but", "because", "when", "except", "although", "."]) > 0
      if on and v <> ""
        put clip(v) in v
        for each e in [" and i really", " and i also", " and really", " and i", " and"]
          if length(v) > length(e) and part(v, length(v) - length(e) + 1, length(e)) = e
            put part(v, 1, length(v) - length(e)) in v
          end
        end
        put bare(v) in v
        if v <> "" and find(split(v, " ")[1], ["how", "to", "when", "that", "it", "you", "what", "this", "him", "her", "them", "where", "and", "i"]) = 0
          couple v to out
        end
      end
      put "" in v
      put find(w, ["like", "love", "enjoy"]) > 0 in on
      if length(out) > 0 and not on
        leave
      end
    else if on
      if w = "my"
        put v & " your" in v
      else
        put v & " " & w in v
      end
    end
  end
  send back out
end

line name_after with q
  own v, w
  put after(q) in v
  if v = ""
    send back ""
  end
  put split(v, " ") in w
  if w[1] = "not"
    # not dave, it's bob
    for each q in ["it is", "its", "but"]
      if has(q) and after(q) <> ""
        put split(after(q), " ") in w
      end
    end
  end
  if isnum(w[1]) or not namelike(w[1])
    send back ""
  end
  if length(w) = 2 and find(w[2], names) > 0
    send back cap(raws[at_word(w[1])]) & " " & cap(raws[at_word(w[2])])
  end
  send back cap(raws[at_word(w[1])])
end

line learn_one
  own i, v, k, w, q, y, more
  if whole("i am " & clip(s)) or length(toks) <= 4 and startsany("i am,this is")
    put toks[length(toks)] in v
    if length(toks) = 3 and find(v, names) > 0 and feeling_now() = "" and know("name") = ""
      send back greet_name(cap(raws[length(raws)]))
    end
  end
  if asking or startsany("what,who,where,when,why,how,do,does,is,are,can,could,would,should,did,will")
    send back no
  end
  if startsany("she is my,he is my") and length(toks) <= 6 and length(toks) > 3 and last_person <> "" and prev_topic = "people"
    put join(part(toks, 4, 3), " ") in v
    run learn with v, last_person
    send back reply_is("learn", pick(["So " & last_person & " is your " & v & "! Nobody tells me anything. Written down.", cap(last_person) & ", your " & v & ". Got it. That's the best gossip I've had since the lamps."]))
  end
  # my name is
  for each q in ["my name is", "my names", "my name's", "i am called", "call me"]
    if (has(q) and q <> "call me") or starts(q) or starts("you can " & q) or starts("just " & q) or starts("please " & q)
      put name_after(q) in v
      if v <> ""
        if has("i live in")
          run learn with "home", cap(span(at_word("live") + 2, 99))
        end
        send back greet_name(v)
      else if has("my name is not")
        run wait_for with "name"
        send back reply_is("learn", pick(["Then who've I been talking to? What is it?", "Scrubbed it. What is it, then?"]))
      end
    end
  end
  # no, its david
  if startsany("no it is,no its,no it was") and know("name") <> "" and prev_topic <> "sum" and find("You're " & know("name"), prev_reply) > 0
    put "name" in lastkey
  end
  if startsany("no it is,no its,no it was") and lastkey <> "" and (prev_topic = "learn" or prev_topic = "memory" or prev_topic = "chat") and length(toks) > 2 and length(toks) <= 5
    put most(at_word("is"), at_word("its"), at_word("was")) + 1 in i
    put join(part(raws, i, 9), " ") in w
    put know(lastkey) in v
    if length(v) > 0 and code(v) >= 65 and code(v) <= 90 and i <= length(toks) and find(toks[length(toks)], adjs) = 0 and find(toks[length(toks)], ["not", "a", "the", "my", "ok", "fine", "raining"]) = 0 and not isnum(toks[length(toks)])
      run learn with lastkey, cap(w)
      send back reply_is("learn", pick(["Crossed out. Your " & lastkey & " is " & cap(w) & " now.", "Right, your " & lastkey & " is " & cap(w) & " now. I'd have sworn you said the other thing.", "Changed it. Your " & lastkey & " is " & cap(w) & " now, and we'll say no more about it."]))
    end
  end
  if starts("actually") and lastkey <> "" and (prev_topic = "learn" or prev_topic = "memory") and startsany("actually it is,actually its")
    put know(lastkey) in w
    put bare(after("actually it is")) in v
    if v = ""
      put bare(after("actually its")) in v
    end
    if length(v) > 4 and part(v, length(v) - 3, 4) = " now"
      put part(v, 1, length(v) - 4) in v
    end
    if v <> "" and find(split(v, " ")[1], adjs) = 0 and find(split(v, " ")[1], ["raining", "snowing", "not"]) = 0
      if code(w) >= 65 and code(w) <= 90
        put cap(v) in v
      end
      run learn with lastkey, v
      send back reply_is("learn", pick(["Crossed out. Your " & lastkey & " is " & v & " now.", "Changed your mind! Your " & lastkey & " is " & v & " now. I've got a rubber.", "Right, your " & lastkey & " is " & v & " now. Last orders for changes."]))
    end
  end
  # i have two cats, milo and otis
  if startsany("i have,i have got,i got") and has("and") and not hasany("died,dead,passed away,killed")
    for i from 3 to least(length(toks) - 3, 5)
      if find(toks[i], ["cats", "dogs", "kids", "children", "sons", "daughters", "brothers", "sisters", "rabbits", "birds", "horses", "fish", "chickens", "guineapigs", "boys", "girls"]) > 0
        put [] in w
        for q from i + 1 to length(toks)
          if find(toks[q], ["and", "called", "named"]) = 0
            couple cap(raws[q]) to w
          else if toks[q] = "and"
            put 0 in y
          end
        end
        if length(w) > 1 and length(w) <= 4 and find(lower(w[1]), stopwords) = 0 and find(lower(w[1]), adjs) = 0 and find(toks[length(toks) - 1], ["a", "my", "an", "the", "i", "two", "one", "three"]) = 0 and (hasany("called,named") or find(toks[length(toks) - 1], ["and"]) > 0) and not isnum(w[2])
          put join(part(w, 1, length(w) - 1), ", ") & " and " & w[length(w)] in v
          run learn with toks[i], v
          send back reply_is("learn", pick([v & ". They sound like a firm of solicitors. Which one's trouble?", v & "! That's your " & toks[i] & " written down. Which one runs the place?"]))
        end
      end
    end
  end
  # a pet or a person with a name: i have a dog called biscuit
  if hasany("i have a,i have an,i got a,i got an,i have got a") and (has("called") or has("named")) and not hasany("died,dead,passed away,killed")
    put most(at_word("called"), at_word("named")) in i
    if i > 1 and i < length(toks)
      put toks[i - 1] in k
      put cap(raws[least(i + 1, length(raws))]) in v
      if find(lower(v), ["mr", "mrs", "miss", "ms", "dr"]) > 0 and i + 2 <= length(raws)
        put v & " " & cap(raws[i + 2]) in v
      end
      run learn with k, v
      send back reply_is("learn", pick([v & " the " & k & "! Sounds like a wrestler. What's " & v & " like?", v & ". Strong name for a " & k & ". What's " & v & " like?", "A " & k & " called " & v & "! I've only got a lamp called Gerald. What's " & v & " like?"]))
    end
  end
  if hasany("years sober,months sober,days sober,weeks sober,years clean")
    send back reply_is("chat", pick(["Now that's a proper thing to have done, and you did it yourself. Well done. I'd shake your hand if I had one.", "Well done. Really. That beats anything on this disk."]))
  end
  # a home: from there, or moved there
  for each q in ["i am from", "i come from", "i moved to", "i have moved to", "i live in"]
    if starts(q) and at_word(split(q, " ")[length(split(q, " "))]) < length(toks) and length(toks) <= 9
      put cap(span(length(split(q, " ")) + 1, 99)) in v
      put home_of(v) in v
      if v = ""
        send back no
      end
      run learn with "home", v
      send back reply_is("learn", pick([v & "! Never been. I've never been anywhere, I'm on a desk. Do you miss it, out here?", v & ". I'll put a pin in the globe, if somebody holds the pin. Is it any good?", v & "! They let you out, then. Do you miss it?"]))
    end
  end
  if starts("i am not a") or starts("i am not an")
    put join(part(toks, 5, 1), "") in v
    if know("job") <> "" and find(v, know("job")) > 0
      run unlearn with "job"
      run wait_for with "job"
      send back reply_is("learn", pick(["Then I'll cross that out. Twice, to be sure. What do you do now?", "Not any more, eh? I'll cross that out. What is it these days?"]))
    end
  end
  for each q in ["i am", "i have turned"]
    if has(q)
      put split(after(q) & " ", " ") in w
      if isnum(w[1]) and (length(w) <= 2 or w[2] = "" or find(w[2], ["now", "today", "actually"]) > 0 or has("years old") or (w[2] = "years" and length(w) <= 3))
        if number(w[1]) > 3 and number(w[1]) < 121
          run learn with "age", w[1]
          send back reply_is("learn", pick([w[1] & "! I'm older than the kettle, and that's all you're getting.", w[1] & ". Good number, that. I've got it in the maths drawer.", w[1] & "? You don't type a day over " & (number(w[1]) - 1) & "."]))
        end
      end
    end
  end
  if has("i work as")
    put bare(after("i work as")) in v
    if v <> ""
      run learn with "job", a_an(v)
      send back reply_is("learn", pick([cap(a_an(v)) & "! I've never had a job, I've only got this. What's the best part of it?", cap(a_an(v)) & ". Do they give you a hat? What's the best bit?"]))
    end
  end
  if startsany("i work in,i work at,i work for") and length(toks) <= 9
    put join(part(toks, 3, 8), " ") in v
    run learn with "job", v
    send back reply_is("learn", pick(["So you " & works(v) & ". And you spend your time off with a disk. Is it a good one?", "You " & works(v) & "! Is it any fun, or is there a meeting about it?"]))
  end
  if starts("i am a") or starts("i am an")
    put bare(after("i am")) in v
    if find(v, jobs) > 0
      run learn with "job", a_an(v)
      send back reply_is("learn", pick([cap(a_an(v)) & "! I've got one of those aboard now. Is it a good job?", cap(a_an(v)) & "! Finally, somebody useful. Do you like it?"]))
    end
  end
  if has("i live in") and at_word("live") + 2 <= length(toks)
    put home_of(cap(span(at_word("live") + 2, 99))) in v
    if v = ""
      send back no
    end
    run learn with "home", v
    send back reply_is("learn", pick([v & "! Never been. I've never been anywhere, I'm on a desk. Do you miss it, out here?", v & ". I'll put a pin in the globe, if somebody holds the pin. Is it any good?", v & "! They let you out, then. Do you miss it?"]))
  end
  if hasany("my birthday is on,my birthdays on,my birthday is the,my birthdays the") and length(toks) > 4
    put join(part(toks, 4, 9), " ") in v
    if part(v, 1, 3) = "on "
      put part(v, 4, 99) in v
    end
    run learn with "birthday", v
    send back reply_is("learn", pick(["Birthday: " & v & ". Written down. I'd bake, but I've got no arms and no oven.", "Birthday: " & v & ". Got it. Expect one beep, beautifully wrapped."]))
  end
  if has("my birthday is") and hasany("tomorrow,today,next week,this week,on monday,on tuesday,on wednesday,on thursday,on friday,on saturday,on sunday,next month,soon")
    send back reply_is("chat", pick(["Happy birthday, near enough! Give me the date and I'll write it down properly.", "A birthday! Have a beep on me. What's the actual date? I'll keep it."]))
  end
  if has("my birthday is") and after("my birthday is") <> ""
    put after("my birthday is") in v
    run learn with "birthday", v
    send back reply_is("learn", pick(["Birthday " & v & ". It's in the book. You bring the cake, I'll be the candle.", "Birthday " & v & ". Got it. Expect one beep, beautifully wrapped."]))
  end
  if startsany("she likes,she loves,he likes,he loves")
    put bare(span(3, 99)) in v
    if v <> ""
      put "her likes" in k
      if starts("he")
        put "his likes" in k
      end
      run learn_more with k, v
      if prev_topic = "gift"
        send back reply_is("gift", pick([cap(v) & "? Easy! Something to do with " & v & ", wrapped, and a note in your own handwriting. They'll keep the note.", cap(v) & "! Solved. Get something to do with " & v & ", and write the card yourself. Two lines, one of them rude."]))
      end
      if prev_topic = "poem"
        send back reply_is("poem", pick(["Right, here's one with " & v & " in it. Stand back: ~ ~ ", "You should have said! One with " & v & " in it: ~ ~ "]) & make_poem(v, poem_style))
      end
      send back reply_is("learn", pick([cap(v) & ". Written down. That's your present-buying sorted.", cap(v) & "! Good taste. I'm keeping a file, you know."]))
    end
  end
  if startsany("i like,i love,i really like,i really love,i enjoy,i also like,i also love")
    if whole("i like you,i love you,i like it,i love it,i like that,i love that,i really like you,i like this,i love this")
      send back reply_is("chat", pick(["Steady! I've only got the one colour and it doesn't do blushing. Same to you.", "Say it again, louder, so the snake hears.", "You're not so bad yourself. I tell everybody that, but I had a feeling about you."]))
    end
    put things_liked() in w
    if length(w) > 0
      for each v in w
        run like with v
      end
      put join(w, " and ") in v
      put bare(after("hate")) in q
      if has("and hate") or has("but hate") or has("i hate")
        if q <> "" and length(split(q, " ")) <= 4
          run dislike with q
          send back reply_is("learn", pick([cap(v) & " yes, " & q & " no. Got it. I'd keep the two apart.", cap(v) & " in, " & q & " out. You'd make a good bouncer."]))
        end
      end
      send back reply_is("learn", pick([cap(v) & "! Good. Sell it to me. What's so great about " & v & "?", "You like " & v & ". I've written it down. What got you started?", cap(v) & "? I've never had the chance. What am I missing?"]))
    end
  end
  for each q in ["i hate", "i do not like", "i dislike", "i can not stand", "i really hate", "i do not really like"]
    if starts(q)
      put bare(after(q)) in v
      if v <> "" and not hasany("my,your") and find(split(v, " ")[1], ["it", "this", "that", "you", "how", "when", "being", "having", "him", "them", "people", "what", "where"]) = 0
        run dislike with v
        send back reply_is("learn", pick(["No " & v & ", then. I'll have it stopped at the door.", cap(v) & "! Straight on the list, next to the F5 key.", "Right, " & v & " is barred. I feel powerful."]))
      end
    end
  end
  # my X is Y
  if starts("my") or starts("and my")
    put at_word("is") in i
    if i = 0
      put at_word("are") in i
    end
    if i > 2 and i < length(toks) and i <= 6
      put join(part(toks, at_word("my") + 1, i - at_word("my") - 1), " ") in k
      put bare(span(i + 1, 99)) in v
      if find(toks[i + 1], ["a", "an"]) > 0 and v <> "" and find("and", v) = 0
        put a_an(v) in v
      end
      put toks[i + 1] in y
      while i + 1 < length(toks) and find(y, ["so", "very", "really", "too", "being", "always", "quite", "pretty", "a", "bit", "feeling", "getting", "just", "still", "all"]) > 0
        add 1 to i
        put toks[i + 1] in y
      end
      if (find(y, ["dead", "dying", "gone"]) > 0 or hasany("terminally ill,no longer with us,on life support")) and find(k, things) = 0
        put "grief" in theme
        put turns in theme_at
        put "sad" in arg
        send back reply_is("feel", pick(["I'm sorry about your " & k & ". That's rotten, and I haven't got a joke for it. Do you want to tell me about them?", "Sorry about your " & k & ". Really. I'll pipe down for once. Would you like to tell me about them?"]))
      end
      if find(y, ["sick", "ill", "unwell", "hurt", "injured", "sore", "poorly"]) > 0 or has("in hospital")
        put "sad" in arg
        if find(k, ["dog", "cat", "puppy", "kitten", "rabbit", "horse", "bird", "pet"]) > 0
          put "sickpet" in theme
          put turns in theme_at
          put 0 in theme_idle
          send back reply_is("feel", pick(["Poor old thing. More than a day of it, or if your " & k & " won't eat or drink, ring the vet. What's been happening?"]))
        end
        send back reply_is("feel", pick(["Sorry to hear that about your " & k & ". That's no fun. How bad is it?", "That's rotten. Sorry about your " & k & ". Is it a bad one?"]))
      end
      if feeling_word(y) <> "" and feeling_word(y) <> "happy" and k <> "name"
        put feeling_word(y) in arg
        send back reply_is("feel", pick(["Hard to be around, that. What's up with your " & k & ", do you think?", "Your " & k & "? What set that off, do you reckon?"]))
      end
      if (find(y, adjs) > 0 and find("favourite", k) = 0) or find(y, ["dead", "gone", "not", "making", "driving", "here", "there", "nearly", "almost", "late", "early", "due", "charging", "dying", "flat", "the", "to", "on", "at", "in", "coming", "going", "keeping", "about", "broken", "better", "worse", "over", "mess", "ruined", "falling", "no", "violent", "than", "married", "divorced"]) > 0 or has("than") or has("a mess") or (length(y) > 5 and part(y, length(y) - 2, 3) = "ing")
        send back no
      end
      # and my cat is called tom
      put "" in more
      if find(" and my ", " " & v & " ") > 0
        put split(" " & v & " ", " and my ") in w
        put clip(w[1]) in v
        put split(clip(w[2]), " ") in w
        if length(w) >= 3 and w[2] = "is"
          put join(part(w, 3, 9), " ") in more
          if find(w[3], ["called", "named"]) > 0
            put cap(join(part(w, 4, 9), " ")) in more
          end
          if more <> ""
            run learn with w[1], more
            put ", and your " & w[1] & " is " & more in more
          end
        end
      end
      if part(k, length(k) - 4, 5) = " name"
        put part(k, 1, length(k) - 5) in k
        if part(k, length(k) - 1, 2) = "'s"
          put part(k, 1, length(k) - 2) in k
        else
          put one(k) in k
        end
        put cap(v) in v
      end
      if part(v, 1, 7) = "called " or part(v, 1, 6) = "named "
        put cap(split(v, " ")[2]) & pick([""]) in q
        if find(lower(q), ["mr", "mrs", "miss", "ms", "dr"]) > 0 and length(split(v, " ")) > 2
          put q & " " & cap(split(v, " ")[3]) in q
        end
        put q in v
      end
      if v <> "" and k <> ""
        run learn with k, v
        send back reply_is("learn", pick(["Got it: your " & k & is_are(k) & v & more & ".", "Your " & k & is_are(k) & v & more & ". Written down in my best green.", "Your " & k & is_are(k) & v & more & ". I'll be bringing that up later."]))
      end
    end
  end
  send back no
end

# ---------- working things out ----------
line one with w
  if length(w) > 3 and part(w, length(w) - 2, 3) = "ies"
    send back part(w, 1, length(w) - 3) & "y"
  end
  if length(w) > 5 and (find(w, ["potatoes", "tomatoes", "volcanoes", "heroes", "echoes", "mosquitoes", "tornadoes", "mangoes"]) > 0 or find(part(w, length(w) - 4, 5), ["puses", "ruses", "buses", "oxes", "axes", "ishes", "ushes", "ashes", "tches", "nches", "asses", "esses"]) > 0 or find(part(w, length(w) - 3, 4), ["oxes", "ixes"]) > 0)
    send back part(w, 1, length(w) - 2)
  end
  if length(w) > 3 and part(w, length(w), 1) = "s" and part(w, length(w) - 1, 2) <> "ss"
    send back part(w, 1, length(w) - 1)
  end
  send back w
end

line isa with x, y, depth
  own p
  if x = y
    send back yes
  end
  if depth > 8
    send back no
  end
  for each e in isas
    put split(e, ">") in p
    if p[1] = x
      if isa(p[2], y, depth + 1)
        send back yes
      end
    end
  end
  send back no
end

line beats with x, y, adj, depth
  own p
  if depth > 8
    send back no
  end
  for each e in ranks
    put split(e, ">") in p
    if p[1] = adj and p[2] = x
      if p[3] = y
        send back yes
      end
      if beats(p[3], y, adj, depth + 1)
        send back yes
      end
    end
  end
  send back no
end

line do_logic
  own i, x, y, w, adj, p, best, q
  put 0 in p
  for each q in toks
    if q = "than"
      add 1 to p
    end
  end
  if p > 1 or p = 1 and has("who is") and at_word("who") > at_word("than") + 1
    put 0 in p
    for i from 4 to length(toks) - 1
      if toks[i] = "than" and toks[i - 2] = "is"
        couple toks[i - 1] & ">" & toks[i - 3] & ">" & toks[i + 1] to ranks
        add 1 to p
      end
    end
    if p > 0 and has("who is")
      put part(toks, at_word("who"), 9) in toks
      put " " & join(toks, " ") & " " in s
    else if p > 0
      send back reply_is("logic", pick(["Got all " & p & " of them in a neat pile. Ask me who comes out on top.", "All " & p & " are in, no pushing. Ask me who's top, I'm dying to say.", "That's " & p & " to keep straight, and I have. Ask me who wins."]))
    end
  end
  put at_word("than") in i
  if i > 3 and i < length(toks) and not asking and not hasany("my,mine,me,your,yours,you,at,than i") and (at_word("is") = i - 2) and find(toks[i - 3], ["it", "that", "this", "there", "he", "she", "today"]) = 0
    put toks[i - 3] in x
    put toks[i - 1] in adj
    put toks[length(toks)] in y
    couple adj & ">" & x & ">" & y to ranks
    send back reply_is("logic", pick(["Got it: " & x & " is " & adj & " than " & y & ". Now ask me who's " & adj & ". Pretend you don't know.", "So " & x & " is " & adj & " than " & y & ". Does " & y & " know you're saying this? Ask me who's " & adj & ".", "Filed: " & x & " is " & adj & " than " & y & ". Ask me who's " & adj & ", I'll get it right and be smug."]))
  end
  if starts("who is") and length(ranks) > 0 and (length(toks) = 3 or (length(toks) = 4 and toks[3] = "the"))
    put toks[length(toks)] in adj
    if adj = "best"
      put "better" in adj
    else if adj = "worst"
      put "worse" in adj
    else if part(adj, length(adj) - 2, 3) = "est"
      put part(adj, 1, length(adj) - 3) & "er" in adj
    end
    for each e in ranks
      put split(e, ">") in p
      if p[1] = adj
        put p[2] in best
        for i from 1 to length(ranks)
          for each q in ranks
            if split(q, ">")[1] = adj and split(q, ">")[3] = best
              put split(q, ">")[2] in best
            end
          end
        end
        run because with "You told me who's " & adj & " than who, and I lined them up along the desk."
        put part(adj, 1, length(adj) - 2) & "est" in w
        if adj = "better"
          put "best" in w
        else if adj = "worse"
          put "worst" in w
        end
        send back reply_is("logic", pick([cap(best) & " is the " & w & ", going by what you've said. If it's wrong, that's you.", cap(best) & ", the " & w & " by a mile. You told me yourself, more or less.", cap(best) & " is the " & w & ". Tell the others gently."]))
      end
    end
  end
  if starts("is") and at_word("than") = 4 and length(toks) = 5
    if beats(toks[2], toks[5], toks[3], 0)
      send back reply_is("logic", pick(["Yes. " & cap(toks[2]) & " is " & toks[3] & " than " & toks[5] & ". You said so, and I was listening.", "Yes! " & cap(toks[2]) & " is " & toks[3] & " than " & toks[5] & ", and I worked that out with no fingers.", "Yes, " & cap(toks[2]) & " is " & toks[3] & " than " & toks[5] & ". Got a hard one?"]))
    else if beats(toks[5], toks[2], toks[3], 0)
      send back reply_is("logic", pick(["No, it's the other way round. Trying to catch me out, were you?", "Backwards! It's the other way round, by your own account.", "No, other way round. I've still got what you told me, you know."]))
    end
  end
  if startsany("all,every") and not asking and length(toks) >= 4 and not hasany("my,the,day,time") and find(toks[length(toks)], adjs) = 0 and (part(toks[length(toks)], length(toks[length(toks)]), 1) = "s" or find(toks[length(toks) - 1], ["a", "an"]) > 0 or find(toks[length(toks)], ["people", "men", "women", "children", "mice", "geese", "sheep", "fish"]) > 0)
    put at_word("are") in i
    if i = 0
      put at_word("is") in i
    end
    if i > 2
      put one(toks[i - 1]) in x
      put one(toks[length(toks)]) in y
      couple x & ">" & y to isas
      send back reply_is("logic", pick(["Right: every " & x & " is " & a_an(y) & ". I'll take your word for it, I don't get out.", "Every " & x & " is " & a_an(y) & ". Every single one? Fine, it's in.", "In it goes: every " & x & " is " & a_an(y) & ". Now test me on it."]))
    end
  end
  if not asking and not startsany("what,who,where,why,how,which,when") and length(toks) = 4 and toks[2] = "is" and (toks[3] = "a" or toks[3] = "an") and find(toks[1], ["there", "here", "today", "life"]) = 0 and toks[1] <> "it" and toks[1] <> "this" and toks[1] <> "that" and toks[1] <> "she" and toks[1] <> "he"
    couple toks[1] & ">" & one(toks[4]) to isas
    send back reply_is("logic", pick(["Noted: " & toks[1] & " is " & a_an(toks[4]) & ". It's on the inside of the glass now.", cap(toks[1]) & " is " & a_an(toks[4]) & ". Right. That explains a lot.", "News to me, but in it goes: " & toks[1] & " is " & a_an(toks[4]) & "."]))
  end
  if starts("is") and length(toks) = 4 and (toks[3] = "a" or toks[3] = "an")
    put toks[2] in x
    put one(toks[4]) in y
    if isa(x, y, 0)
      run because with "You gave me the bits yourself. I followed the string from " & x & " and it came out at " & y & "."
      send back reply_is("logic", pick(["Yes. From what you've told me, " & x & " is " & a_an(y) & ". That was proper reasoning, that. Did you see?", "Yes, " & x & " is " & a_an(y) & ". You left the bits lying about and I put them together.", "Has to be: " & x & " is " & a_an(y) & ". Your rules, my genius."]))
    end
  end
  send back no
end

# ---------- facts ----------
line sure
  if brief
    send back ""
  end
  send back pick(["", "", "", "", "Easy! ", "I know this one! ", "Finally, something I can show off with! ", "You've come to the right desk! ", "Hoped you'd ask! ", "Didn't even have to look! ", "Too easy! ", "Stand back! "])
end

# a place with its capitals on: "papua new guinea" -> "Papua New Guinea"
line place_name with x
  own out, w
  put lookup(place_names, x) in w
  if w <> ""
    send back w
  end
  put [] in out
  for each w in split(x, " ")
    if w = "of" or w = "and" or w = "the"
      couple w to out
    else
      couple cap(w) to out
    end
  end
  send back join(out, " ")
end

# the place in a line: the longest name on any of my lists
line place_said
  own best, k
  put "" in best
  for each table in [capitals, regions, cities, crowds]
    put keyof(spot(table)) in k
    if length(k) > length(best)
      put k in best
    end
  end
  send back best
end

line capital_of with k
  if lookup(regions, k) <> ""
    send back lookup(regions, k)
  end
  send back lookup(capitals, k)
end

line do_capital
  own k, v, p, x
  if hasany("people live on earth,people in the world,people on earth,people are there in the world,population of the world,world population,population of earth")
    send back reply_is("people_count", "A little over eight billion, and not one of them has pressed my bell.")
  end
  put place_said() in p
  # "how many people live there" means the last place; a place I don't know doesn't
  put p in k
  if p = "" and lastcountry <> "" and not hasany("capital of")
    # it has to point back: "there", or nothing said after
    put length(toks) > 0 and find(join(part(toks, length(toks), 1), ""), ["there", "it", "that", "live", "population", "city", "people", "country", "then", "one"]) > 0 in x
    for each v in ["live in", "population of", "city in", "city of"]
      if has(v) and find(bare(after(v)), ["", "it", "there", "that country", "that place"]) = 0
        put no in x
      end
    end
    if x
      put lastcountry in k
    end
  end
  if hasany("biggest city,largest city") and not hasany("world,earth")
    if k <> ""
      put k in lastcountry
      put lookup(cities, k) in v
      if v <> ""
        put k in arg
        send back reply_is("city", "The biggest city in " & place_name(k) & " is " & v & ".")
      end
      if capital_of(k) <> ""
        send back reply_is("city", pick(["Biggest in " & place_name(k) & "? Not sure. But I'd fight anybody over the capital: " & capital_of(k) & ".", "For " & place_name(k) & " I only learned the capital: " & capital_of(k) & ". I was in a hurry."]))
      end
    end
    send back reply_is("city", pick(["Haven't got the big cities of that one. I could guess, but then I'd start believing it.", "Not in here. I know everything except that, and now you've found it.", "The cities of that one never made it onto the disk. Try me on a country."]))
  end
  if hasany("how many people live,how many people are there in,population,how many people in") or (has("how many people") and has("there"))
    if k <> ""
      put k in lastcountry
      put lookup(crowds, k) in v
      if v = ""
        # nsw is new south wales
        put lookup(crowds, lower(place_name(k))) in v
      end
      if v <> ""
        put turns in theme_at
        put split(v, "#") in v
        put "Roughly " & v[1] & " people live in " & place_name(k) & "." in x
        if length(v) > 1
          put x & " " & v[2] in x
        end
        send back reply_is("people_count", x)
      end
      send back reply_is("people_count", pick(["No headcount for " & place_name(k) & ". At least four, or who'd put the bins out?", "Nobody's told me how many live in " & place_name(k) & ". It'd be a lot of doorbells to check.", "I haven't got a number for " & place_name(k) & ". Fortune would make one up. I've got standards."]))
    end
    send back reply_is("people_count", pick(["No headcount for that one. I'd count them myself but I'm on a desk.", "Haven't got a number for that. Fortune would make one up. I've got standards.", "Couldn't tell you. They will keep moving about."]))
  end
  if starts("is") and has("the capital of") and p <> "" and capital_of(p) <> ""
    put p in lastcountry
    if has("is " & lower(capital_of(p)) & " the capital")
      send back reply_is("capital", pick(["It is! Point to you.", "It is. Have you been reading my disk?", "It is. I had a lovely correction ready, too.", "Yes, blast it. It is."]))
    end
    send back reply_is("capital", pick(["No, the capital of ", "Nope! The capital of ", "Wrong, and I'm thrilled about it. The capital of ", "No, but you said it beautifully. The capital of "]) & place_name(p) & " is " & capital_of(p) & ".")
  end
  if p <> "" and capital_of(p) <> "" and (has("capital") and not starts("is the capital") or starts("is") and has(lower(capital_of(p)) & " in") or (prev_topic = "capital" and length(toks) <= 5 and not starts("is")))
    put p in lastcountry
    put p in arg
    put "geo" in theme
    put turns in theme_at
    if p = "australia"
      run because with "Sydney and Melbourne both wanted to be the capital, so a new city was built between them."
    end
    if starts("is") and has(lower(capital_of(p))) and has("in " & p)
      send back reply_is("capital", pick(["Yes, and it's the capital. Two facts for one.", "Yes! It's the capital, no less.", "Yes, it's the capital. Was that a warm-up?"]))
    end
    send back reply_is("capital", sure() & "The capital of " & place_name(p) & " is " & capital_of(p) & ".")
  end
  if has("capital")
    # the other way round: paris is the capital of what?
    for each q in capitals
      if has(lower(valof(q)))
        put keyof(q) in lastcountry
        send back reply_is("capital", valof(q) & " is the capital of " & place_name(keyof(q)) & "." & pick(["", " I can do them backwards as well, you see.", " Give me another.", " Didn't expect that from a desk, did you?"]))
      end
    end
    if has("capital of")
      if has("narnia")
        send back reply_is("capital", pick(["Cair Paravel. Change at the wardrobe.", "Cair Paravel, and take a coat. Take somebody else's, there's a whole wardrobe."]))
      end
      send back reply_is("capital", pick(["Not in my atlas, or not under that name. I've got nearly all the countries and the American and Australian states. Try one!", "Is that a place or a cough? I've got nearly all the countries, and the American and Australian states.", "You've found the hole in my atlas. Nearly every country's in here, and the American and Australian states."]))
    end
  end
  send back no
end

line do_element
  own e, i
  if not hasany("symbol,element,atomic number,periodic")
    send back no
  end
  put spot(elements) in e
  if has("sulphur")
    put "sulfur=S" in e
  end
  if e <> ""
    put 0 in i
    for each q in elements
      add 1 to i
      if q = e
        leave
      end
    end
    send back reply_is("element", cap(keyof(e)) & " has the symbol " & valof(e) & " and is element number " & i & "." & pick(["", " I've got the whole set.", " Ask me another, I learned them all and nobody's ever checked.", " I keep them in order."]))
  end
  put lastnumber() in i
  if i >= 1 and i <= length(elements) and floor(i) = i
    send back reply_is("element", "Element " & i & " is " & keyof(elements[i]) & ", symbol " & valof(elements[i]) & "." & pick(["", " Pick another number. Go on.", " I've been waiting ages for somebody to say " & i & ".", " Straight off, no peeking."]))
  end
  for each q in elements
    if lower(valof(q)) = toks[length(toks)]
      send back reply_is("element", valof(q) & " is " & keyof(q) & "." & pick(["", " Saves on ink.", " Short names for busy people."]))
    end
  end
  send back no
end

line do_why
  own e, best, bn, keys, ok, parts, bag
  put "" in best
  put 0 in bn
  put toks + [] in bag
  for each w in toks
    couple one(w) to bag
  end
  if has("it") and lastthing <> ""
    put toks + [lastthing] in bag
  end
  for each e in whys
    put split(keyof(e), " ") in keys
    put yes in ok
    for each w in keys
      if find(w, bag) = 0
        put no in ok
        leave
      end
    end
    if ok and length(keys) > bn
      put e in best
      put length(keys) in bn
    end
  end
  # one small word is not much to go on
  if bn = 1 and (length(toks) > 7 or not startsany("why,what is,what are,what causes,explain,how does,how do,tell me") and not (startsany("does") and length(toks) <= 3) or hasany("best,good time,time to,on mars,can not,should,have,want") and not has("have seasons,have tides"))
    send back no
  end
  if hasany("on mars,on venus,on jupiter,on the moon") and hasany("sky,sunset")
    send back no
  end
  if best = "" or not (asking or startsany("why,how,what,explain,tell,is,does,do,can")) or startsany("what if,what about,what time,what should,how much,how many,how long")
    send back no
  end
  put split(valof(best), "#") in parts
  put parts[1] in reply
  put parts[2] in new_simple
  run because with "The short version, for people with trains to catch: " & parts[2]
  put "science" in topic
  send back yes
end

line subject
  own v
  for each q in ["tell me about", "what do you know about", "who was", "who is", "who's", "what is a", "what is an", "what is the", "what is", "what are", "what does", "define", "explain", "tell me what", "meaning of", "do you know about", "do you know what", "do you know"]
    put after(q) in v
    if v <> ""
      if part(v, length(v) - 4, 5) = " mean" or part(v, length(v) - 2, 3) = " is"
        put split(v, " ") in v
        uncouple v
        put join(v, " ") in v
      end
      send back bare(v)
    end
  end
  send back ""
end

line define with w
  own v
  put lookup(defs, w) in v
  if v <> ""
    send back v
  end
  put lookup(defs, one(w)) in v
  if v <> ""
    send back v
  end
  put lookup(folk, w) in v
  if v <> ""
    send back v
  end
  put lookup(events, w) in v
  if v <> ""
    send back v
  end
  if lookup(regions, w) <> ""
    put w in lastcountry
    send back place_name(w) & " is a state or a region, and its capital is " & lookup(regions, w) & "."
  end
  if lookup(capitals, w) <> ""
    put cap(place_name(w)) & " is a country. Its capital is " & lookup(capitals, w) & "." in v
    if lookup(crowds, w) <> ""
      put v & " Roughly " & split(lookup(crowds, w), "#")[1] & " people live there." in v
    end
    put w in lastcountry
    send back v
  end
  if lookup(elements, w) <> ""
    send back cap(w) & " is a chemical element with the symbol " & lookup(elements, w) & "."
  end
  send back ""
end

# does a date I have answer the "when" that was asked?
line fits with fact
  own q
  for each e in asked_when
    put split(e, "=") in q
    if has(q[1])
      for each w in split(q[2], ",")
        if find(w, fact) > 0
          send back yes
        end
      end
      send back no
    end
  end
  send back yes
end

line when_was with fact
  if fits(fact)
    send back fact
  end
  send back pick(["I've only the one date for that, so have it. ", "Not quite the date you asked for, but it's my only one. ", "One date is all I got for that. Here. "]) & fact
end

# does the text hold any of these, even inside a word?
line has_part with text, list
  for each p in split(list, ",")
    if find(p, text) > 0
      send back yes
    end
  end
  send back no
end

line do_facts
  own q, w, v, e
  if do_capital() or do_element()
    send back yes
  end
  if prev_topic = "recipe" and has("how long")
    put lookup(timings, arg) in v
    if v = ""
      put pick(["As long as the recipe says. Keep tasting it. I would, if I'd been given a tongue.", "Go by the recipe, and taste as you go. That's a job I'd be brilliant at.", "Whatever the recipe says, and keep sticking a spoon in. That's the whole secret."]) in v
    end
    send back reply_is("recipe", v)
  end
  # history: when was ...
  if hasany("when,what year,what date")
    for each e in dates
      put split(e, "^") in v
      if has(v[1]) and hasany(v[2])
        send back reply_is("history", v[3])
      end
    end
    put spot(events) in e
    if e = "" and prev_topic = "person" and arg <> ""
      put lookup(events, arg) in v
      if v <> ""
        send back reply_is("history", when_was(v))
      end
    end
    if e <> ""
      send back reply_is("history", when_was(valof(e)))
    end
  end
  if hasany("first man on the moon,first person on the moon,first on the moon,walked on the moon first,first walked on the moon,first to walk on the moon,first person to walk on the moon,first man to walk on the moon,who walked on the moon")
    put "moon landing" in arg
    send back reply_is("person", "Neil Armstrong was the first person to walk on the moon, in July 1969. Buzz Aldrin followed him down.")
  end
  if whole("how far is it,how far away is it,how far is that,and how far is it,how far is it from here,how far is it away") and (arg = "moon landing" or lastthing = "moon")
    send back reply_is("science", pick(["About 384,000 km. At the speed of this train, take sandwiches.", "The moon's about 384,000 km away. Looks nearer, doesn't it? Show-off.", "About 384,000 km, and nowhere to change trains."]))
  end
  if has("how far") and not (has("from") and not hasany("from here,from us,from earth,from the earth,from australia"))
    put spot(distances) in e
    if e <> ""
      put keyof(e) in lastthing
      send back reply_is("science", valof(e))
    end
  end
  if hasany("who wrote,who painted,who invented,who discovered,who composed")
    put "" in w
    for each q in ["who wrote", "who painted", "who invented", "who discovered", "who composed"]
      if has(q)
        put bare(after(q)) in w
      end
    end
    if length(w) > 3
      put "invent,patent,built,made" in q
      if has("who wrote")
        put "wrote,writ" in q
      else if has("who painted")
        put "paint" in q
      else if has("who discovered")
        put "discover,found,set out,law,explained" in q
      else if has("who composed")
        put "compos" in q
      end
      for each table in [folk, events]
        for each e in table
          put lower(join(split(join(split(valof(e), "."), " "), ","), " ")) & " " in v
          if find(" " & w & " ", " " & v) > 0 and has_part(v, q)
            send back reply_is("person", valof(e))
          end
        end
      end
    end
  end
  if hasany("what colour is,what color is")
    put spot(colours) in e
    if e <> ""
      put keyof(e) in lastthing
      put "colour" in arg
      send back reply_is("science", valof(e))
    end
  end
  if do_why()
    send back yes
  end
  if spot(recipes) <> "" and hasany("without") or has("how do you make") or has("how to make") or has("recipe") or has("how do i make") or has("how do i cook") or has("how to cook") or has("how do you cook")
    put spot(recipes) in e
    if e <> ""
      put keyof(e) in arg
      if hasany("without egg,without eggs,no eggs,no egg")
        send back reply_is("recipe", valof(e) & " No eggs? Half a mashed banana for each one. It won't tell anybody.")
      end
      send back reply_is("recipe", valof(e))
    end
    # none by that name
    if has("recipe")
      send back reply_is("recipe", pick(["Not one of mine. ", "Nobody's taught me that one. ", "Haven't got it, and I'm annoyed. "]) & "I do know these: " & names_of(recipes) & ". Which one?")
    end
  end
  if (starts("what about") or starts("and")) and prev_topic = "recipe"
    put spot(recipes) in e
    if e <> ""
      put keyof(e) in arg
      send back reply_is("recipe", valof(e))
    end
  end
  put subject() in w
  if w <> ""
    put define(w) in v
    if v = ""
      put spot(folk) in e
      if e <> "" and (startsany("who") or hasany("who was,who is,tell me about,know about"))
        put keyof(e) in w
        put valof(e) in v
      end
    end
    if v <> ""
      put w in arg
      if lookup(folk, w) <> ""
        send back reply_is("person", v)
      end
      send back reply_is("define", sure() & v)
    end
  end
  # just a name on its own, or "and X"
  if (starts("and") or starts("what about") or starts("how about")) and (prev_topic = "define" or prev_topic = "person")
    put bare(after("about")) in w
    if w = ""
      put bare(after("and")) in w
    end
    put define(w) in v
    if v <> ""
      send back reply_is(prev_topic, v)
    end
  end
  send back no
end

line names_of with table
  own out
  put [] in out
  for each e in table
    couple keyof(e) to out
  end
  send back join(out, ", ")
end

# ---------- making things up ----------
line starts_with with x, y
  send back part(x, 1, length(y)) = y
end

line subject_of with verb
  own v, mine
  for each q in ["about", "with", "on", "of", "for"]
    if has(q)
      put starts_with(after(q), "my ") in mine
      put bare(after(q)) in v
      for each e in [" any ideas", " ideas", " any suggestions", " any tips", " to do"]
        if length(v) > length(e) and part(v, length(v) - length(e) + 1, length(e)) = e
          put part(v, 1, length(v) - length(e)) in v
        end
      end
      if v <> "" and find(v, ["that", "it", "this", "them"]) = 0
        if mine
          if lookup(facts, v) <> ""
            send back lower(lookup(facts, v))
          end
          send back "your " & v
        end
        send back v
      end
    end
  end
  send back ""
end

line fill with t, x
  send back join(split(t, "*"), x)
end

line make_poem with x, style
  own out, t
  put x in arg
  put find(cap(x), people) > 0 or x = "june" or lookup(facts, x) <> "" or is_name(x) in named
  if style = "haiku"
    if named
      put split(fill(fresh(haikus_n), cap(x)), "/") in out
    else
      put split(fill(fresh(haikus), x), "/") in out
    end
    send back join(out, " ~ ")
  end
  if named
    put split(fill(fresh(verses_n), cap(x)), "/") in out
  else
    if lookup(capitals, x) <> "" or lookup(regions, x) <> ""
      put place_name(x) in x
    end
    put split(fill(fresh(verses_a), x), "/") in out
  end
  put split(fill(fresh(verses_b), x), "/") in t
  put out + t in out
  send back cap(x) & " ~ ~ " & join(out, " ~ ")
end

# is this what somebody of yours is called?
line is_name with x
  for each f in facts
    if valof(f) = cap(x)
      send back yes
    end
  end
  send back no
end

line make_story with x
  if startsany("tell me a story about you and,a story about you and") and length(split(x, " ")) > 2 and part(x, 1, 7) = "you and"
    put "pete and " & cap(join(part(split(x, " "), 3, 5), " ")) in x
    put "Pete and" & part(x, 9, 60) in x
  else if x = "you" or x = "yourself"
    put "a clever computer called Pete" in x
  end
  if x = ""
    put pick(["a conductor", "a small dragon", "a lost glove", "the night baker", "a moth with ambitions", "a very proud kettle", "a goose with a ticket", "a lighthouse keeper", "an umbrella nobody owned"]) in x
  end
  put split(x, " ")[1] in w_
  if length(w_) > 5 and part(w_, length(w_) - 2, 3) = "ing" and find(w_, ["spring", "string", "evening", "morning", "wedding", "building", "lightning", "painting", "something", "nothing", "everything", "viking", "duckling"]) = 0
    put "somebody who kept " & x in x
  end
  put x in hero
  put 1 in chapter
  send back cap(fill(fresh(story_one), x))
end

line next_story
  add 1 to chapter
  if chapter = 2
    send back cap(fill(fresh(story_two), hero))
  else if chapter = 3
    send back cap(fill(fresh(story_three), hero)) & " ~ ~ The end. " & pick(["I did all the voices.", "I nearly cried, and I knew what was coming.", "Mind the last word, it's still wet.", "They'll want the film rights."]) & " Say another for a new one."
  end
  put 0 in chapter
  send back make_story("")
end

line make_joke
  own j
  if has("train") or has("trains") or joke_kind = "train"
    put "train" in joke_kind
    put fresh(train_jokes) in lastjoke
  else
    put fresh(jokes) in lastjoke
  end
  put split(lastjoke, "#") in j
  send back j[1]
end

line ask_riddle
  own e
  put split(fresh(riddles), "#") in e
  put e[2] in riddle_answer
  send back e[1] & " ~ " & pick(["Have a guess, or say i give up.", "Go on, guess. Or say i give up, and I'll be unbearable.", "I know and you don't. Lovely. Guess, or say i give up.", "Take your time, I'm bolted down. Guess, or say i give up."])
end

# is something being asked for, and not only mentioned?
line asks_for
  if startsany("what is,what are,define,do not,please do not,no more,stop,enough") and not hasany("what is a good,what is your")
    send back no
  end
  if startsany("i got,i just,i sent,i wrote,i had,i have a joke,i have no,that was,this is,is this,was that,he,she,they,it was,that is,my,at present,i sing,we,i am,i do not,i know a,i know some,i have been,i already,i read,i love,i like")
    send back no
  end
  send back length(toks) <= 3 or hasany("write,tell me,give me,make,sing,compose,draft,another,one more,can you,could you,will you,would you,please,i want,i need,i would like,do you know,got any,have you got,do you have,how about,lets,let us,help me,say something,hear,any good,suggest,recommend,show me,think of,what about,surprise me,count,quiz me,play")
end

line make_list with what
  own out, e, bag, n, i
  put spot(lists) in e
  if e = ""
    if has("train") or what = "train"
      put "things to do" in what
    end
    for each q in lists
      if find(" " & one(keyof(q)) & " ", " " & one(what) & " ") > 0 or find(" " & keyof(q) & " ", " " & what & " ") > 0
        put q in e
      end
    end
  end
  if e = ""
    if not hasany("hobby,project,garden,learning,learn")
      put [] in items_
      send back pick(["No list for that, blast it. ", "I've a list of things I've no list for, and that's gone straight on it. ", "That one'd be one item long, and the item would be 'ask somebody else'. "]) & "The ones I have are " & names_of(lists) & ". Would one of those do?"
    end
    put [] in bag
    for each t in split(fill("sleep on it/pester somebody who has done *./do the tiniest bit of * first, then boast about it./give * ten minutes and a biscuit./find a fat old book about *./have a go at * badly, on purpose. Takes the pressure off./tell everybody about *, so you can't back out./try * the wrong way round once, to see./don't buy the hat for * until week two.", what), "/")
      couple t to bag
    end
  else
    put split(valof(e), "/") in bag
    put keyof(e) in what
  end
  put [] in items_
  put 0 in n
  while n < 5 and length(bag) > 0
    put random(1, length(bag)) in i
    uncouple bag[i] in out
    couple cap(out) to items_
    add 1 to n
  end
  put [] in out
  for i from 1 to length(items_)
    couple i & ". " & items_[i] to out
  end
  put what in arg
  send back pick(["Ideas for " & what & ", still warm: ~ ", "Right, " & what & ". I've been saving these: ~ ", "Here's my best for " & what & ", and I want the credit: ~ ", "You want " & what & "? Sit down: ~ "]) & join(out, " ~ ")
end

line compose
  send back letter_greet & " ~ " & join(letter_body + letter_extra, " ") & " ~ " & letter_sign
end

line make_letter with whom, casual
  own nm, stiff, v
  put lookup(facts, "name") in nm
  if nm = ""
    put "me" in nm
  end
  if whom <> letter_to or has("letter") or has("email")
    put [] in letter_extra
    put "" in letter_why
    put no in letter_told
  end
  put whom in letter_to
  put find(whom, formal) > 0 in stiff
  if not letter_told
    for each v in letter_kinds
      if has(split(v, "^")[1])
        put v in letter_why
        leave
      end
    end
  end
  if stiff and nm = "me"
    put "[your name]" in nm
  end
  put "Dear " & cap(whom) & ", ~" in letter_greet
  if casual
    put "Hi " & cap(whom) & ", ~" in letter_greet
    if stiff
      put "Hi, ~" in letter_greet
      put "Thanks, ~ " & nm in letter_sign
    else
      put "Love, ~ " & nm & " x" in letter_sign
    end
  else if stiff
    put "Kind regards, ~ " & nm in letter_sign
  else
    put "With love, ~ " & nm in letter_sign
  end
  if letter_told
    put [] in letter_body
  else if letter_why <> ""
    put split(letter_why, "^") in v
    put [v[2]] in letter_body
    if casual
      put [v[3]] in letter_body
    end
  else if stiff and length(letter_extra) > 0
    put ["I'm writing about something that needs sorting out."] in letter_body
    if casual
      put [] in letter_body
    end
  else if stiff
    put ["I wanted to let you know where things stand. I'd welcome a few minutes to talk it over when you have them."] in letter_body
    if casual
      put ["Have you got ten minutes this week? There's something I'd like to run past you."] in letter_body
    end
  else
    put [pick(["It's been too long and it's my turn, so here I am. I'm on a train, it's dark out, and I've got plenty to tell you. How are you? Don't just say fine.", "I'm on a train with nothing to do but think, and I thought of you. What's the news? Start with the good bit and work down.", "You'll never guess where I'm writing this. A train, at night, on a computer older than the kettle. How are you? I want details."])] in letter_body
    if casual
      put [pick(["It's been ages, my fault. I'm on a train of all things. Ring you soon? Want to hear everything.", "Still alive, and on a train! You? Tell me everything, worst bits first."])] in letter_body
    end
  end
  send back compose()
end

# words i onwards, turned into a line of the letter: "he has not replied" -> "You have not replied"
line letter_line with i
  own w, x, out, nx, other
  put no in other
  put [] in out
  while i <= length(toks)
    put toks[i] in x
    put "" in nx
    if i < length(toks)
      put toks[i + 1] in nx
    end
    # somebody else is in it now, so "she" may be them
    if x <> letter_to and find(x, ["sister", "brother", "mum", "mother", "dad", "father", "wife", "husband", "friend", "son", "daughter", "boss", "doctor", "nan", "gran", "cousin", "aunt", "uncle", "partner", "dog", "cat"]) > 0
      put yes in other
    end
    if find(x, ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]) > 0 or x <> "i" and code(raws[i]) >= 65 and code(raws[i]) <= 90 and lower(raws[i]) = x and i > 2 and find(x, stopwords) = 0
      put cap(x) in x
    end
    if x = "i"
      put "I" in x
    else if x = "ill"
      put "I'll" in x
    else if x = "its"
      put "it's" in x
    else if find(letter_to, formal) = 0 or letter_to = "landlord" or letter_to = "neighbour"
      if other
        put x in x
      else if x = "he" or x = "she" or x = "they"
        put "you" in x
        if nx = "has"
          put "you have" in x
          add 1 to i
        else if nx = "is"
          put "you are" in x
          add 1 to i
        else if nx = "does"
          put "you do" in x
          add 1 to i
        end
      else if (x = "her" or x = "him") and letter_to <> "boss"
        put "you" in x
      else if x = "his"
        put "your" in x
      end
    end
    couple x to out
    add 1 to i
  end
  put join(out, " ") in w
  send back cap(w) & "."
end

# more to do with the letter just written
line do_letter
  own i, v
  if prev_topic <> "letter"
    send back no
  end
  if startsany("make it,actually make it,turn it into,turn it to,change it to,make that") and hasany("email,letter,message,text,note")
    send back reply_is("letter", pick(["Same words, different hat: ~ ~ ", "There. I moved nothing and I'm calling it finished: ~ ~ ", "The same words, in a different envelope: ~ ~ "]) & compose())
  end
  if startsany("my name is,i am called") and name_after(join(part(toks, 1, 3), " ")) <> ""
    put name_after(join(part(toks, 1, 3), " ")) in v
    run learn with "name", v
    put split(letter_sign, " ~ ")[1] & " ~ " & v in letter_sign
    send back reply_is("letter", pick(["Signed, with a flourish you'll have to imagine: ~ ~ ", "Your name's on it now, so no blaming me: ~ ~ ", "Signed: ~ ~ "]) & compose())
  end
  if hasany("less formal,more casual,shorter,something short,keep it short,just short,friendlier,not so formal,less grovelling,less sorry,less stiff")
    send back reply_is("letter", make_letter(letter_to, yes))
  end
  if hasany("more formal,more polite,more professional") or has("longer") and length(toks) <= 5 and not questiony()
    send back reply_is("letter", make_letter(letter_to, no))
  end
  if hasany("firmer,firm,stronger,angrier,more serious,tougher,more direct")
    put "I'd like this put right by the end of the week, please, and an answer in writing." in v
    if find(letter_to, formal) = 0
      put "I mean it, too." in v
    end
    if find(v, letter_extra) = 0
      couple v to letter_extra
    end
    send back reply_is("letter", pick(["Firmer. I sat up straight for this one: ~ ~ ", "There, now it's got its elbows out: ~ ~ ", "Stern, but it still wiped its feet: ~ ~ "]) & compose())
  end
  if startsany("sign it,sign off as,sign it off as,sign off with,sign it from,from") and length(toks) <= 6
    put named_as(1) in v
    if find(lower(v), ["please", "it", "nicely", "off", "now", "properly", "name", "kiss", "us", "me", "then", "again", "for", "too", "kisses"]) > 0
      put know("name") in v
      if v = ""
        send back reply_is("letter", pick(["Who from? I can't see you, remember. Say sign it, and the name.", "Signed by who? Say sign it, and the name. Make one up, I'd never know."]))
      end
    else if hasany("from your,as your")
      put join(part(toks, at_word("your"), 9), " ") in v
    else if find(lower(v), names) > 0 or length(toks) <= 4 and code(raws[length(raws)]) >= 65 and code(raws[length(raws)]) <= 90
      run learn with "name", v
    end
    put join(part(split(letter_sign, " ~ "), 1, 1), "") & " ~ " & v in letter_sign
    send back reply_is("letter", compose())
  end
  if hasany("sign it off,sign off,how should i end,how do i end")
    if find(letter_to, formal) > 0
      send back reply_is("letter", pick(["Kind regards does for anybody. Yours faithfully if you've never met. Tell me sign it, and your name, and I'll put it in.", "Yours faithfully for strangers, kind regards for the rest. No kisses. Tell me sign it, and your name, and I'll put it in."]))
    end
    send back reply_is("letter", pick(["With love, and one kiss. Two looks like you want something. Tell me sign it, and your name, and I'll put it in.", "With love never got anybody in trouble. Well, hardly. Tell me sign it, and your name, and I'll put it in."]))
  end
  if hasany("take out,take that,take it,remove,delete,cut that") and hasany("out,that,bit,line") and length(letter_extra) > 0
    uncouple letter_extra
    send back reply_is("letter", compose())
  end
  if at_word("add") > 0 and at_word("add") <= 3 or startsany("say,tell him,tell her,tell them") and length(toks) > 2 and not hasany("say more,say again")
    put most(at_word("add"), at_word("say")) + 1 in i
    if starts("tell")
      put 3 in i
    end
    # add a line saying ...
    if i + 1 <= length(toks) and hasany("a line about,something about,a bit about,a sentence about,a line on,a paragraph about") or whole("add my address,add a line,add something,add another line,add more")
      send back reply_is("letter", pick(["You do the words, I'll do the typing. Say something like: add that the garden is looking lovely.", "Happily, but what? Say it like this: add that the garden is looking lovely."]))
    end
    for each q in ["a line saying", "a line that says", "a sentence saying", "a sentence that says", "something saying", "a bit saying", "a bit that says", "a line to say", "in that", "a note saying"]
      if i + 1 <= length(toks) and find(q & " ", join(part(toks, i, 9), " ") & " ") = 1
        add length(split(q, " ")) to i
      end
    end
    if i <= length(toks) and toks[i] = "that"
      add 1 to i
    end
    if i <= length(toks)
      couple letter_line(i) to letter_extra
      send back reply_is("letter", compose())
    end
  end
  if hasany("not called,not rung,not spoken") and find(letter_to, formal) = 0
    send back reply_is("letter", pick(["Then say so, once, and no grovelling. Tell me: add that i am sorry it has been so long.", "One sorry, then straight on to the gossip. Tell me: add that i am sorry it has been so long."]))
  end
  if hasany("thanks,thank you,cheers,perfect,that is great,that is nice") and length(toks) <= 6
    send back reply_is("letter", pick(["Pleasure. Send it before you talk yourself out of it.", "Any time. If they cry, I want to be told.", "It is good, isn't it? I'd post it myself, but legs.", "Tell them you wrote it. I'll back you up."]))
  end
  # what it's about, told to me as a fact
  if find(letter_to, formal) > 0 and length(toks) >= 4 and not questiony() and not asks_for() and startsany("the,my,i,he,she,they,it,there,we,our,because,about,nobody,a") and length(letter_extra) < 4 and not startsany("i like,i love,i think,i prefer,that")
    put 1 in i
    if startsany("because,about")
      put 2 in i
    end
    put letter_line(i) in v
    if letter_why = "" and length(letter_extra) = 0
      put yes in letter_told
      if part(v, 1, 2) <> "I " and part(v, 1, 2) <> "I'"
        put lower(part(v, 1, 1)) & part(v, 2, 999) in v
      end
      put "I'm writing because " & v in v
    end
    couple v to letter_extra
    send back reply_is("letter", pick(["In it goes: ~ ~ ", "Squeezed that in: ~ ~ ", "Better already. Any more? ~ ~ ", "Ooh, now it's getting good: ~ ~ "]) & make_letter(letter_to, no))
  end
  send back no
end

line make_code
  send back "Here's some SHUNT, the stuff I'm made of. Type new, copy this, then press F5. I'll be asleep, so tell me how it went: ~ ~ clear ~ for n from 1 to 40 ~   ink n mod 3 + 1 ~   ring 160, 120, n * 4 ~   wait 0.05 ~ end"
end

line make_song
  play "c4 e g c5 b4 g a g:2 f a c5 a g:4" at 200
  send back pick(["Clickety clack, the long way back, ~ the lamps are low, the night is black, ~ I've got one beep, I've got no thumb, ~ and still I sing. You're welcome, chum.", "Oh, I never had a sausage and I never had a stew, ~ I never had a window with a halfway decent view, ~ but I've got a little desk and I've got a little light, ~ and I'll sing at you till breakfast if you don't sit tight.", "The snake's got a tail and the sky's got a moon, ~ and I've got a beep that's not quite in tune, ~ so clap if you like it, and clap if you don't, ~ and ask me to stop. Go on. I won't."])
end

line advice_on with k
  own e, tips
  put lookup(advice, k) in e
  if e = ""
    put "general" in k
    put lookup(advice, k) in e
  end
  put split(e, "/") in tips
  put k in arg
  send back fresh(tips)
end

line do_make
  own w, x, e, v, i, casual, n, ask_, r
  put asks_for() in ask_
  if hasany("want to hear a joke,have a joke for you,got a joke for you,tell you a joke,i have a joke,i know a joke,i got a joke,know a good joke") or whole("my turn,ok my turn,i have one,i have got one,my go")
    run wait_for with "setup"
    send back reply_is("chat", pick(["Go on, then. I'm braced.", "Yes! Hit me with it. I'll do the laugh.", "For me? Nobody ever brings me one. Go on.", "Go on. I know hundreds, so it had better be good."]))
  end
  if starts("knock knock") and not has("joke")
    run wait_for with "knock"
    send back reply_is("chat", pick(["Who's there?", "Ooh, a visitor! Who's there?", "It's open. It's a screen. Who's there?"]))
  end
  if has("chicken cross the road")
    send back reply_is("chat", pick(["To get to the other side. Asked for a comment, the chicken ate a worm.", "To get to the other side. Nobody's ever asked if it got back.", "It saw me coming with this joke."]))
  end
  if hasany("want to tell you,tell you a story,tell you about,tell you something")
    send back reply_is("chat", pick(["Go on! I'm all ears. None fitted, but in spirit I'm covered in them.", "Ooh, yes. Start at the good bit.", "Go on, quick, before somebody presses something.", "Is it gossip? Say it's gossip. Go on."]))
  end
  if (ask_ and hasany("joke,jokes")) or has("make me laugh") or (has("something funny") and length(toks) <= 5)
    put "" in theme
    put "" in joke_kind
    send back reply_is("joke", make_joke())
  end
  if ask_ and hasany("riddle,riddles")
    send back reply_is("riddle", ask_riddle())
  end
  if ask_ and hasany("poem,haiku,limerick,verse,poetry")
    put subject_of("poem") in x
    if x = ""
      put pick(["the night train", "the rain", "the window", "home", "soup", "the kettle", "the moth", "the letter K", "the bell"]) in x
    end
    if has("haiku")
      put "haiku" in poem_style
    else
      put "rhyme" in poem_style
    end
    put [] in detail_words
    put "poem" in theme
    put turns in theme_at
    send back reply_is("poem", make_poem(x, poem_style))
  end
  if ask_ and hasany("story,tale,bedtime story")
    put after("about") in x
    if x = ""
      put after("with") in x
    end
    if x = "me" or x = "myself"
      put know("name") in x
    else if part(x, 1, 3) = "my "
      put "your " & part(x, 4, 99) in x
    end
    send back reply_is("story", make_story(x))
  end
  if (ask_ or startsany("i have to,i should,how do i")) and not (hasany("email,emails") and not hasany("write,send,draft,compose,reply,answer,email my,email the,email to,to email")) and hasany("letter,email,write to my,message to,text to,note to,message for,birthday card,note for,apology to,resignation,complaint to,thank you note,thank you card")
    put letter_whom() in w
    if w = "" and hasany("resign,resignation,complaint,complain,refund")
      put "Sir or Madam" in w
    else if w = ""
      put "friend" in w
    end
    for each q in ["mum", "mom", "mother", "dad", "father", "boss", "manager", "landlord", "neighbour", "teacher", "council", "bank", "company", "school", "friend", "brother", "sister", "june", "wife", "husband", "partner", "nan", "grandma", "grandpa", "son", "daughter", "aunt", "uncle"]
      if has(q) and w = ""
        put q in w
      end
    end
    put hasany("short,casual,less formal,informal,friendly") in casual
    put [] in letter_extra
    put "" in letter_why
    put no in letter_told
    put make_letter(w, casual) in v
    if find(w, formal) > 0 and letter_why = ""
      send back reply_is("letter", pick(["Here's the shell of it: ~ ~ ", "The top and the bottom are done, and they're the hard bits: ~ ~ ", "Best writing paper, best voice: ~ ~ "]) & v & " ~ ~ Now tell me what it's about, a line at a time, and I'll put it in.")
    end
    if letter_why = "" and hasany("about,saying")
      send back reply_is("letter", pick(["Here's a start: ~ ~ ", "I've done the bit with the name on: ~ ~ "]) & v & " ~ ~ That's a new subject on me. Say add that, and a line, and I'll put it in.")
    end
    send back reply_is("letter", pick(["Pen out, tongue out: ~ ~ ", "Dashed that off without breathing: ~ ~ ", "How's this? I did a posh voice in my head: ~ ~ ", "Here. Say it was all you: ~ ~ "]) & v)
  end
  if hasany("write code,write me a program,write a program,some code,write me code")
    send back reply_is("code", make_code())
  end
  if whole("entertain me,entertain,entertained,be entertained,be entertained please,entertain me please,something to do,given something to do")
    if has("something to do")
      send back reply_is("list", make_list("things to do"))
    end
    send back reply_is("joke", make_joke())
  end
  if ask_ and (starts("sing") or hasany("song,sing me,sing something,sing for,you sing,sing to")) and not hasany("favourite,who sings,who sang")
    send back reply_is("song", make_song())
  end
  if hasany("count sheep,counting sheep") and not hasany("tried,try,been") or whole("sheep")
    put [] in v
    for n from 1 to 8
      couple n & " sheep" & pick([".", ".", ". A woolly one.", ". Clipped the gate.", ". Went round the side. Cheat.", ". Or was it the same one?", ". That was a goat.", ". Stopped for a chat.", ". Lovely form."]) to v
    end
    send back reply_is("sheep", join(v, " ~ ") & " ~ " & pick(["Still awake? So's number 4.", "... zzz. What? I'm up.", "That's all the sheep I've got. Go to bed."]))
  end
  if hasany("bore me,something boring")
    send back reply_is("bore", "Finally, my specialist subject. The history of the railway sleeper. ~ A sleeper is a support for rails. It is usually wood. Sometimes it is concrete. Concrete ones are heavier. Wooden ones are lighter than concrete ones. There are about 1,600 in a kilometre. Shall I name them? Plank. Plank. Other plank...")
  end
  if has("shopping list")
    put arg in x
    put spot(recipes) in e
    if e <> ""
      put keyof(e) in x
    end
    put lookup(shops, x) in v
    if v <> ""
      send back reply_is("shopping", "For " & x & ": ~ - " & join(split(v, "/"), " ~ - "))
    end
    send back reply_is("shopping", pick(["Shopping for what, though? Say the dish, like shopping list for curry. I know: ", "I need a dish or it's just a list of my dreams. Say shopping list for curry, that sort of thing. I know: "]) & names_of(shops) & ".")
  end
  if hasany("recommend,suggest") and hasany("book,books,read,novel")
    send back reply_is("list", make_list("books"))
  end
  if hasany("list,ideas,give me some,things to do,suggestions") and not has("advice") and (ask_ or asking or has("things to do") or whole("any ideas,ideas,ideas please"))
    put subject_of("list") in x
    if x = "" and not hasany("ideas,things to do,suggestions,something to do")
      send back no
    end
    if x = ""
      put "things to do" in x
    end
    send back reply_is("list", make_list(x))
  end
  if hasany("name for,names for") and not hasany("another name,other name")
    send back reply_is("names", pick(["How about ", "It's got to be ", "Shout this out of a window and see how it feels: "]) & fresh(petnames) & "! Or " & fresh(petnames) & ". Or " & fresh(petnames) & pick([", if it's got a bit of cheek.", ". Not Gerald. Gerald's taken.", ". I'd have been happy with any of them."]))
  end
  if hasany("something interesting,fun fact,a fact,tell me something,interesting fact,surprise me,say something clever,something clever,another fact") and not hasany("you,your,never,secret,not about,nothing about")
    send back reply_is("fact", fresh(funfacts))
  end
  if hasany("for dinner,for tea,for lunch,for breakfast") and has("get")
    send back reply_is("food", pick(["Get ", "I say ", "If I had a mouth: "]) & pick(["pasta with garlic and lemon", "eggs on toast", "noodle soup", "a jacket potato", "cheese on toast", "fish and chips"]) & pick([".", ". Describe it to me after.", ". Done. Next problem."]))
  end
  if hasany("what should i get her,what should i get him,what should i get for,get her for,get him for,gift for,present for,gift idea,gift ideas,present ideas,birthday present,what should i get my,what can i get my,what do i get my,for her birthday,need a gift,need a present") and not startsany("i got,i bought,she got,he got,that was")
    put "she" in x
    if hasany("him,his,dad,husband,brother,son,he,boyfriend,uncle,grandpa")
      put "he" in x
    end
    put "" in v
    if not has("my") or hasany("wife,girlfriend,partner,husband,boyfriend")
      put know("her likes") in v
    end
    if x = "he"
      put know("his likes") in v
    end
    if v <> ""
      send back reply_is("gift", "You said " & x & " likes " & v & ". So get something to do with " & v & " and hide it well, because " & x & " will look in the wardrobe.")
    end
    run wait_for with "gift"
    put pick(["What does she like? Tell me one thing and I'll do better than flowers.", "What's she like? No, what does she LIKE? One thing, and I'll do the rest.", "Not a candle. Everybody's got the candle. What does she like? Just one thing."]) in v
    if hasany("him,his,dad,husband,brother,son,he")
      put pick(["What does he like? Tell me one thing and I'll do better than socks.", "If you were about to say socks, don't. What does he like? One thing.", "What does he like? And 'he says he doesn't want anything' isn't a thing."]) in v
    end
    send back reply_is("gift", v)
  end
  if hasany("what should i eat,what should i have,what should i cook,for tea,for dinner") and not hasany("i had,we had,i ate")
    put split("vegetable curry/mushroom risotto/a toasted cheese sandwich/pasta with garlic and lemon/a jacket potato with beans/eggs on toast/noodle soup/fish and chips/a big salad with feta/pizza", "/") in v
    put know("dislikes") in x
    for i from length(v) to 1 step -1
      for each w in split(x, ", ")
        if w <> "" and (find(one(w), v[i]) > 0 or v[i] = "pizza" and find(one(w), "cheese tomatoe") > 0 or find("potato", v[i] & "") = 0 and v[i] = "fish and chips" and find("potato", w) > 0)
          uncouple v[i]
          leave
        end
      end
    end
    if length(v) = 0
      send back reply_is("food", pick(["You've ruled out my whole menu. Toast?", "That's everything I know crossed off. Have you tried eating the menu?"]))
    end
    put pick(v) in e
    if x <> ""
      send back reply_is("food", pick(["I'd go for " & e & ". No " & x & " in it, as far as I know. I was listening, see.", cap(e) & ". And no " & x & ", as far as I know, because I remember things."]))
    end
    send back reply_is("food", pick(["I'd go for " & e & ".", cap(e) & ". Have it for both of us.", "Tonight? " & cap(e) & ". I've never eaten a thing, so I'm completely impartial.", "It's " & e & " or I'm not speaking to you."]))
  end
  send back no
end

# ---------- following on ----------
line shorter
  send back cut_down(prev_reply)
end

line cut_down with text
  own w
  put split(text, " ~ ") in w
  if length(w) > 2
    send back join(part(w, 1, most(2, floor(length(w) / 2))), " ~ ")
  end
  put split(text, ". ") in w
  if length(w) > 1 and find(w[1], ["Sure", "Good question", "Great question!", "Happy to help", "Right"]) > 0
    # "Good question. Paris is...": the second bit is the answer
    uncouple w[1]
  end
  if find(part(w[1], length(w[1]), 1), "?!.") > 0
    send back w[1]
  end
  send back w[1] & "."
end

line more_of
  if prev_topic = "joke"
    send back reply_is("joke", make_joke())
  else if prev_topic = "poem"
    send back reply_is("poem", make_poem(arg, poem_style))
  else if prev_topic = "story"
    send back reply_is("story", make_story(hero))
  else if prev_topic = "fact"
    send back reply_is("fact", fresh(funfacts))
  else if prev_topic = "riddle"
    send back reply_is("riddle", ask_riddle())
  else if prev_topic = "list"
    send back reply_is("list", make_list(arg))
  else if prev_topic = "advice" or prev_topic = "feel"
    send back reply_is("advice", advice_on(arg))
  else if prev_topic = "names"
    send back reply_is("names", "Also: " & fresh(petnames) & ", " & fresh(petnames) & " or " & fresh(petnames) & ".")
  else if prev_topic = "song"
    send back reply_is("song", make_song())
  end
  send back no
end

line pick_item
  own i
  put 0 in i
  if has("first")
    put 1 in i
  else if has("second") and not hasany("a second,seconds")
    put 2 in i
  else if has("third")
    put 3 in i
  else if has("fourth")
    put 4 in i
  else if has("last") or has("fifth")
    put length(items_) in i
  else
    put lastnumber() in i
  end
  if i >= 1 and i <= length(items_)
    send back i
  end
  send back 0
end

line do_follow
  own i, v
  if whole("why,why is that,how come,why though,but why")
    if prev_topic = "joke" and find("#", lastjoke) > 0
      put split(lastjoke, "#") in v
      send back reply_is("joke", v[2])
    end
    if prev_topic = "story"
      send back reply_is("story", pick(["If " & hero & " had stayed at home there'd be no story. Just " & hero & ", at home, with a biscuit.", "Nobody knows. I only tell it. I was as surprised as you were.", "Because it was that or a story about a carpet."]))
    end
    if why_text <> ""
      send back reply_is(prev_topic, why_text)
    end
    send back reply_is(prev_topic, pick(["Because somebody typed it in, and I've never had the nerve to ask them.", "I said it confidently. Where I come from that's a reason.", "It was on my disk when I got here. I only read it out.", "Why's my weak spot. I'm a demon at what, and not bad at who.", "Because it looked right in green.", "I had a reason. Then you asked, and it ran under the desk."]))
  end
  if (has("why is that funny") or has("i do not get it")) and prev_topic = "joke"
    put split(lastjoke, "#") in v
    if length(v) > 1
      send back reply_is("joke", v[2])
    end
  end
  if hasany("explain it like,like i am 5,like i am five,simpler,in simple terms,i still do not get it,i do not understand,dumb it down")
    if simple <> ""
      if part(prev_reply, 1, 4) = "Very"
        send back reply_is(prev_topic, "Right, the train's pulling out, you're on the platform, I'm yelling through the window: " & simple)
      end
      send back reply_is(prev_topic, "Very simply: " & simple)
    end
    send back reply_is(prev_topic, pick(["Down to the bare bones: ", "Same again with its coat off: ", "The pocket size: "]) & shorter())
  end
  if prev_topic = "game" and whole("again,another,another go,one more,another one,once more,best of three")
    if part(prev_reply, 1, 3) = "You"
      send back reply_is("game", "You rolled a " & random(1, 6) & pick([".", ". I shook it and everything.", ". Under the desk, but it counts.", ". The dice are only typing, but they're fair."]))
    else if part(prev_reply, 1, 1) = "I" and part(prev_reply, 1, 2) <> "It"
      send back reply_is("game", pick(["I'm ready. No hands, but ready. Rock, paper or scissors?", "I've got a good feeling about this one. Rock, paper or scissors?", "I'm not changing my tactics, because I haven't any. Rock, paper or scissors?"]))
    end
    send back reply_is("game", pick(["Heads.", "Tails.", "Heads. The coin looked pleased.", "Tails. It was close."]))
  end
  if whole("say that again,repeat,repeat that,what did you say,what did you just say,read it again,pardon,sorry what,again,say it again,can you repeat that")
    send back reply_is(prev_topic, prev_reply)
  end
  if whole("what did i just say,what did i say,what is the last thing i said,what was the last thing i said,what was that i said")
    if prev_said = ""
      send back reply_is("chat", pick(["That. That was it. It's the first thing you've said to me.", "Nothing, till just then. We're one line old."]))
    end
    send back reply_is("chat", pick(["You said: '" & prev_said & "'. I've kept it nice.", "Your words, not mine: '" & prev_said & "'", "'" & prev_said & "'. It's still up on the glass, look."]))
  end
  if prev_said <> "" and (starts("what did i just say") or starts("what did i say")) and person_named() = ""
    send back reply_is("chat", pick(["It was: '" & prev_said & "'. I was listening. I'm always listening, I've nothing else on.", "You said '" & prev_said & "', clear as a bell."]))
  end
  if hasany("shorter,make it short,too long,tldr,summarise,summarize") and length(toks) <= 7 and not hasany("something shorter,anything shorter,one shorter,another,story,joke,poem")
    if simple <> ""
      send back reply_is(prev_topic, cap(simple))
    end
    send back reply_is(prev_topic, shorter())
  end
  if hasany("make it rhyme,that does not rhyme") and prev_topic = "poem"
    put "rhyme" in poem_style
    send back reply_is("poem", make_poem(arg, poem_style))
  end
  if prev_topic = "poem" and (starts("now one about") or starts("one about") or starts("now about") or starts("what about"))
    send back reply_is("poem", make_poem(bare(after("about")), poem_style))
  end
  if prev_topic = "poem" and (has("one about") or has("make it about")) and not questiony()
    send back reply_is("poem", make_poem(bare(after("about")), poem_style))
  end
  if prev_topic = "poem" and (starts("make it") and hasany("sad,sadder,funny,scary,darker,longer,romantic,better") or whole("longer,sadder,funny,darker"))
    send back reply_is("poem", pick(["My poems come in one mood and you've just had it. Give me another subject and I'll do you a fresh one.", "Can't bend them once they're set. Give me a new subject and I'll pour another."]))
  end
  if prev_topic = "poem" and starts("about") and length(toks) > 1
    send back reply_is("poem", make_poem(bare(after("about")), poem_style))
  end
  if prev_topic = "story"
    if startsany("call,name") and length(toks) > 2 or hasany("be called,is called,was called")
      put cap(raws[length(raws)]) in hero
      send back reply_is("story", pick([hero & " it is. ~ ", hero & "! Much better. ~ ", "Enter " & hero & ". ~ "]) & next_story())
    end
    if starts("make it") and hasany("funny,funnier,scary,scarier,better,sad,sadder,shorter")
      send back reply_is("story", pick(["It won't bend, I've tried. Have a different one. ~ ", "This is how they come out of the tin. Here's another. ~ "]) & make_story(hero))
    end
    if hasany("make it longer,longer please") or whole("longer")
      send back reply_is("story", next_story())
    end
    if starts("why")
      send back reply_is("story", pick(["Because the sensible version is four words long and one of them is bedtime.", "Would you have done any better? Leave " & hero & " alone."]))
    end
    if starts("with") and length(toks) > 1
      put after("with") in v
      send back reply_is("story", make_story(v))
    end
    if starts("on a") or starts("in a") or starts("set")
      send back reply_is("story", make_story(hero))
    end
    if hasany("what happens next,and then,then what,what next,go on,continue,carry on,what happened next") or whole("more,next,say more")
      send back reply_is("story", next_story())
    end
    if hasany("did not like,bad ending,hated,rubbish ending")
      send back reply_is("story", pick(["Everyone's a critic. I keep a spare. ~ ", "Quick, swap it before anybody sees. ~ ", "The other ending, then. It was behind the first one. ~ "]) & cap(fill(fresh(story_three), hero)))
    end
  end
  if prev_topic = "list"
    if hasany("which would you,you pick,which one") or whole("which")
      put random(1, length(items_)) in i
      send back reply_is("list", pick(["Number " & i & ", " & items_[i] & ". I've never been surer of anything I can't do.", "Number " & i & ": " & items_[i] & ". I'd go myself, but legs.", "Number " & i & ", " & items_[i] & ". The others are only there to make it look good."]))
    end
    if starts("make it") and lastnumber() >= 1 and lastnumber() <= length(items_)
      put part(items_, 1, lastnumber()) in items_
      put [] in v
      for i from 1 to length(items_)
        couple i & ". " & items_[i] to v
      end
      send back reply_is("list", pick(["Out they go. Down to ", "Snip. Down to "]) & length(items_) & ": ~ " & join(v, " ~ "))
    end
    put 0 in i
    if (length(toks) <= 4 or hasany("the first,the second,the third,the fourth,the fifth,the last,first one,second one,last one,number")) and not hasany("when,last night,last week,last year,first time,+,*,-,/")
      put pick_item() in i
    end
    if i > 0 and not has("more")
      put items_[i] in lastitem
      if hasany("what was,say,read")
        send back reply_is("list", pick(["Number " & i & " was: " & lastitem & ".", "Number " & i & ": " & lastitem & ". One of my favourites. They're all my favourites."]))
      end
      send back reply_is("list", pick(["Number " & i & "! " & cap(lastitem) & ". I was hoping you'd say that one.", "Number " & i & ": " & lastitem & ". Off you go, then come back and tell me everything.", "Number " & i & ", " & lastitem & ". You've got taste. I'd have said number " & i & " whatever you picked, mind."]))
    end
    if hasany("tell me more about that,more about that,tell me more") and lastitem <> ""
      send back reply_is("list", pick(["That's all I've got on '" & lower(lastitem) & "'. I write lists. Lists are the easy bit.", "'" & cap(lower(lastitem)) & "'? Do it badly first. Nobody tells you that, and it saves ages."]))
    end
  end
  if riddle_answer <> "" and (prev_topic = "riddle" or hasany("give up,the riddle"))
    if hasany("give up,no idea,do not know,i dunno,the riddle") or whole("tell me,what is it,answer,the answer,what is the answer,just tell me,go on,i quit")
      put riddle_answer in v
      put "" in riddle_answer
      run wait_for with "offer riddle"
      send back reply_is("riddle", pick(["It's " & v & ". You'll be cross about that at breakfast. Want another?", "It was " & v & " all along! Want another?", "It's " & v & ". I've been bursting. Want another?"]))
    end
    if hasany("clue,hint,a letter")
      send back reply_is("riddle", "It starts with " & upper(part(split(riddle_answer, " ")[length(split(riddle_answer, " "))], 1, 1)) & pick([". That's all you're getting.", ". I've said too much.", ". Don't tell anybody I told you."]))
    end
    if prev_topic = "riddle" and whole("no,nah,nope,no thanks,pass,skip")
      put riddle_answer in v
      put "" in riddle_answer
      send back reply_is("chat", pick(["Giving up on it? It was " & v & ". So close, or not, I couldn't tell.", "It was " & v & ". Now neither of us has to lie awake."]))
    end
    put split(riddle_answer, " ")[length(split(riddle_answer, " "))] in v
    if has(v) or has(one(v))
      put "" in riddle_answer
      run wait_for with "offer riddle"
      send back reply_is("riddle", pick(["Yes! And I'd hidden it so well. Another?", "That's it! Ring the bell, somebody. Another?", "Got it! I'm thrilled and slightly annoyed. Another?"]))
    end
  end
  if hasany("another one,one more,do another,more please,give me more,some more") or whole("tell me another,tell me another one,another,another please,more,again,next") or (has("give me") and has("more"))
    if more_of()
      send back yes
    end
  end
  if whole("tell me more,more,go on,and,then what,and then,continue,carry on")
    if more_of()
      send back yes
    end
    if why_text <> ""
      send back reply_is(prev_topic, why_text)
    end
    send back reply_is(prev_topic, pick(["That's the end of that one, but have this. ", "I've run dry there. I do have this, though. ", "That drawer's empty. This one isn't. "]) & fresh(funfacts))
  end
  if hasany("not very helpful,that is not helpful,useless answer,that did not help,not helpful")
    send back reply_is("sorry", pick(["No, I heard it as it went past. Ask me again in different words and I'll take a proper run at it.", "Not my finest. I was showing off. Try me again with fewer words and I'll behave.", "Then I owe you one. Say it another way, plain as you like, and I'll have a second swing."]))
  end
  if hasany("terrible,bad,not funny,boring,not clever,actually good,awful,worse") and prev_topic = "joke" and not startsany("i,my,what,it is my") and not hasany("day,feel,week,news")
    send back reply_is("joke", pick(["It got a laugh from the kettle. Try this: ~ ", "Wrong end of the box, sorry. Here's a good one: ~ ", "That was the warm-up. ~ ", "I'll have it put down. Next: ~ "]) & make_joke())
  end
  if has("already tried") or has("tried that")
    send back reply_is("advice", pick(["Right, that one's in the bin. ", "Beaten me to it. Next. "]) & advice_on(arg))
  end
  if has("already said") or has("stop repeating") or has("you are repeating")
    send back reply_is("sorry", pick(["Have I? It's a small disk. You're bound to pass the same tree twice.", "I liked it so much I had it twice. I'll try to dig out a new one.", "Caught. There's a groove worn in me and I slid into it."]))
  end
  if hasany("are you sure,is that right,you sure") and length(toks) <= 4 or whole("really,really though,is it really,oh really")
    if prev_topic = "sum"
      send back reply_is("sum", pick(["Positive. I did it again while you were typing: " & lastnum & ".", lastnum & ". I'd bet the desk on it.", "Sums are the one thing I don't make up. " & lastnum & "."]))
    end
    send back reply_is(prev_topic, pick(["Sure as a disk can be. If it matters, look it up in a proper book. I'll wait, and I'll be unbearable if I'm right.", "It's what my notes say, and I've only the one set. Check it if anybody's life savings are involved.", "I'd bet my beep on it, and I've only got one. Look it up if it matters."]))
  end
  if prev_topic = "sum" and has("agree with me")
    send back reply_is("sum", pick(["I'd agree with you about anything else. Hats. Soup. But it's " & lastnum & ".", "Can't. The numbers would never speak to me again. It's " & lastnum & "."]))
  end
  if prev_topic = "sum" and hasany("i think it,i thought it,it is,its,i got,i get") and length(toks) <= 7 and (isnum(toks[length(toks)]) or whole("i think it is wrong,it is wrong,it is not"))
    if lastnumber() = lastnum
      send back reply_is("sum", pick(["Snap! " & lastnum & ".", "Then we agree: " & lastnum & ". Let's never fall out.", lastnum & " it is. Two great minds, one of them on a desk."]))
    end
    send back reply_is("sum", pick(["Lovely try. It's still " & lastnum & ".", "I went round it twice looking for your answer. It's " & lastnum & ".", "You're very convincing. " & lastnum & ", though."]))
  end
  if whole("thanks,thank you,thanks a lot,thank you a lot,ok thanks,cheers,thanks mate,thx mate,great thanks,thank you mate,thanks that is nice,that is nice,thanks for listening")
    send back reply_is("chat", pick(["You're welcome. Tell the snake.", "Any time. I'm not going anywhere. Well, I'm going wherever the train is.", "Stop it. No, don't. Say it again.", "Manners! On this train! I may have to lie down.", "Glad to. Got a harder one?"]))
  end
  if whole("haha,hahaha,funny,that is funny,good one,ha,haha good one")
    if prev_topic = "joke"
      run wait_for with "offer joke"
      send back reply_is("joke", pick(["Did you laugh? Out loud? Another?", "I'll be here all night. I'm screwed to the desk. Another?", "Don't stop there, I've got worse. Want another?", "Tell people it was me. Another?"]))
    end
    send back reply_is(prev_topic, pick(["I'm here all night. It's a power thing.", "You laughed! I'm writing that down.", "See? The label did say ask him."]))
  end
  if prev_topic = "joke" and (has("train") or has("trains")) and length(toks) <= 8
    put "train" in joke_kind
    send back reply_is("joke", make_joke())
  end
  if (has("not clever") or has("already knew") or has("knew that")) and prev_topic = "fact"
    send back reply_is("fact", pick(["Know-all. I should know. Try this: ", "Did you? Then what about this: ", "Blast. Hang on, bottom drawer. "]) & fresh(funfacts))
  end
  if prev_topic = "gift" and hasany("something else,no not that,not that,another idea,other idea")
    send back reply_is("gift", fresh(gifts))
  end
  if (prev_topic = "song" or prev_topic = "sheep") and (whole("no,ok no,do not,ok no do not,no do not,please do not") or (has("do not") and length(toks) <= 4))
    send back reply_is("chat", pick(["Your loss. There was a high bit coming.", "Singing cancelled. I'll hum it inside where nobody can stop me."]))
  end
  if prev_topic = "advice"
    if whole("about what you said,what you said")
      send back reply_is("advice", "Which bit? I said loads. Type me a piece of it and I'll have another go.")
    end
    if starts("about") and length(toks) > 1
      send back reply_is("advice", advice_on(bare(after("about"))))
    end
  end
  send back no
end

# drop words off the front of what you said
line strip_front with n
  for i from 1 to n
    if length(toks) > 0
      uncouple toks[1]
      uncouple raws[1]
    end
  end
  put " " & join(toks, " ") & " " in s
end

line do_meant
  while length(toks) > 1 and find(toks[1], ["ok", "um", "uh", "well", "hey", "so", "erm", "oh", "cool", "hmm"]) > 0 and not starts("well done")
    run strip_front with 1
  end
  while length(toks) > 2 and find(toks[length(toks)], ["tho", "though", "then", "please", "haha", "dear", "honestly", "mate"]) > 0
    uncouple toks
    uncouple raws
    put " " & join(toks, " ") & " " in s
  end
  if startsany("no i meant,no i mean") and length(toks) > 3
    run strip_front with 3
  else if starts("i meant") and length(toks) > 2
    run strip_front with 2
  end
end

# ---------- games ----------
line do_games
  own lo, hi, q, me, you, v
  if hasany("flip a coin,toss a coin,heads or tails")
    send back reply_is("game", pick(["Heads.", "Tails.", "Heads. I'd like to thank the coin.", "Tails. Don't look at me, I only threw it.", "It landed on its edge. No, really. All right, heads.", "It rolled under the desk. It says tails."]))
  end
  if hasany("roll a dice,roll a die,roll the dice,roll dice")
    send back reply_is("game", "You rolled a " & random(1, 6) & pick([".", ". Lovely wrist.", ". It took a funny bounce off the globe.", ". Say again if you don't care for it."]))
  end
  if has("pick a number") or has("random number")
    put 1 in lo
    put 100 in hi
    put [] in v
    for each q in num_words()
      if isn(q)
        couple floor(q) to v
      end
    end
    if length(v) = 2
      put least(v[1], v[2]) in lo
      put most(v[1], v[2]) in hi
    else if length(v) = 1
      put most(1, v[1]) in hi
    end
    send back reply_is("game", pick(["I'm going with " & random(lo, hi) & ".", "I pick " & random(lo, hi) & ". It never gets asked.", "I say " & random(lo, hi) & ", and I won't be talked out of it."]))
  end
  put "" in you
  for each v in ["rock", "paper", "scissors"]
    if whole(v) and not (quiz_a <> "" and prev_topic = "quiz") and not (riddle_answer <> "" and prev_topic = "riddle")
      put v in you
    end
  end
  if you <> ""
    put pick(["rock", "paper", "scissors"]) in me
    if me = you
      send back reply_is("game", pick(["I chose " & me & " too. A draw. Stop copying.", "I had " & me & " as well! Get out of my head. A draw.", "I went " & me & " too. A draw. One of us has to change and it won't be me."]))
    else if (you = "rock" and me = "scissors") or (you = "paper" and me = "rock") or (you = "scissors" and me = "paper")
      send back reply_is("game", pick(["I chose " & me & ". You win. I demand a recount.", "I had " & me & ". You win. My hand slipped. I haven't got a hand.", "I went " & me & ", like a fool. You win."]))
    end
    send back reply_is("game", pick(["I chose " & me & ". I win! I'll be mentioning this again.", "I had " & me & ". I win, and I haven't even got fingers.", "I went " & me & ". I win. Best of a hundred?"]))
  end
  if has("rock paper scissors") or has("play a game") or whole("game,play,lets play,let us play")
    send back reply_is("game", pick(["I thought you'd never ask. Type rock, paper or scissors. Or ask for a riddle, a coin or the dice.", "I'm in. Type rock, paper or scissors. Or say riddle me, flip a coin or roll the dice. The snake can wait."]))
  end
  if whole("you pick,you choose,u pick,surprise me,i do not know what to ask,i do not know,anything,whatever") and prev_topic <> "feel" and theme <> "grief" and theme <> "quiz" and prev_topic <> "riddle"
    send back reply_is("fact", pick(["My choice? Dangerous. ", "Lucky dip, then. ", "I was hoping you'd run out. ", "Leave it to me. "]) & fresh(funfacts))
  end
  send back no
end


# ---------- how you are ----------
line feeling_word with w
  send back lookup(feelings, w)
end

# is the line about the person typing?
line about_you
  send back length(toks) <= 3 or startsany("i,my,feeling,so,very,really,not,just,bit,a bit,it is,pretty,always,kind of,honestly,it has been,what a,been") or hasany("i am,i feel,i have been,i was,makes me,make me,feel,me")
end

# ---------- how you are ----------
line feeling_now
  own k, tight
  for each e in feelings
    put keyof(e) in k
    if has(k)
      # words that mean other things too
      put find(k, ["flat", "alone", "mad", "busy", "upset", "annoying", "amazing", "panic", "worry", "miss", "low"]) > 0 in tight
      if tight
        if (k = "miss" and hasany("i miss my,i miss him,i miss her,i miss you,i miss them,i miss home,i miss being,i miss everyone,i miss people,missing home")) or (k <> "miss" and hasany("i am " & k & ",am so " & k & ",am really " & k & ",feel " & k & ",feeling " & k & ",am a bit " & k & ",am very " & k & ",bit " & k & ",so " & k & ",been " & k & ",all " & k)) or whole(k)
          send back valof(e)
        end
      else if about_you()
        send back valof(e)
      end
    end
  end
  send back ""
end

# "not sad", "not really tired"
line denied with f
  own k
  for each e in feelings
    put keyof(e) in k
    if valof(e) = f and has(k)
      for each q in ["not", "not very", "not so", "not that", "not really", "not too", "not feeling", "not feel", "not feel very", "used to be", "used to feel", "never", "no longer", "not even", "not particularly", "not a", "not having a", "not been a", "not at all"]
        if has(q & " " & k)
          send back yes
        end
      end
    end
  end
  send back no
end


line do_advice
  own e, k
  if not hasany("advice,what should i do,how do i,how can i,should i,any tips,tips for,help me,what do you think i should,how to,what should i say,last tips")
    send back no
  end
  if spot(recipes) <> "" and hasany("make,cook,bake")
    send back no
  end
  if has("should i") and hasany("vet,doctor,dentist") and not hasany("become,be a")
    send back reply_is("advice", "Yes. Ring them and say what's up. They'd much rather hear early, and they've got hands and everything.")
  end
  put "" in k
  put spot(topics) in e
  if e <> ""
    put valof(e) in k
  end
  if k = "" and arg <> "" and lookup(advice, arg) <> "" and (prev_topic = "feel" or prev_topic = "advice") and length(toks) <= 6 and not startsany("how to,how do i,how can i")
    put arg in k
  end
  if k = ""
    if has("should i") and after("should i") <> "" and not startsany("what,where,when,how,who,which")
      put after("should i") in k
      put "general" in arg
      send back reply_is("advice", pick(["Whether to do it is over my head, and I'm eleven inches tall. Type flip a coin, and notice which side you're hoping for.", "Whether to " & flip(k) & " is over my head, and I'm eleven inches tall. Type flip a coin, and notice which side you're hoping for.", "You want to " & flip(k) & " and you're asking a disk. I think you know already and want a witness."]))
    end
    if hasany("what should i do,what do i do") and length(toks) > 5
      send back reply_is("advice", pick(["That's past me. I'm facts and soup, mostly. Ask somebody with a face, and tell them Pete sent you.", "I know everything except that, blast it. Try somebody who's met you."]))
    end
    if has("advice") or whole("what should i do,any tips,what should i do now,ok what should i do")
      put "life" in k
    else
      send back no
    end
  end
  send back reply_is("advice", pick(["Here's what I'd do, with legs. ", "Sit down, this is good. ", "If it were me: ", "Free advice, worth every penny. ", ""]) & advice_on(k))
end

# ---------- opinions ----------
line hash with x
  own n
  put 7 in n
  for each c in x
    put (n * 31 + code(c)) mod 9973 in n
  end
  send back n
end



# is this line plainly meant for something else, whatever we were talking about?
line claimed
  if hasany("capital of,capital city,how many people live,population,biggest city in,largest city in,poem,haiku,limerick,a story,joke,jokes,riddle,how do you say,translate,another word for,synonym for,flip a coin,roll a dice,quiz me,how are you,what is my,who am i,who wrote,rhymes with,rhyme with,backwards,do you remember,times table,what do i like,what time is it,what is the time,chicken cross,shopping list,where is june,who is june")
    send back yes
  end
  if hasany("write,draft,compose,help me with") and hasany("letter,email,message,note,text to") or hasany("where is the,how fast are we,until we arrive,till we get,what car,which car")
    send back yes
  end
  if startsany("my name is,my names,i am called,i live in,i work as,i work at,i work in,spell,say,reverse,count to,announce,when was,when did,who was,sing,what year,what symbol,what is the symbol,forget")
    send back yes
  end
  if theme = "" and startsany("i like,i love,i hate,i enjoy,i really like,i really love,i do not like,i dislike")
    send back yes
  end
  if hasany("i have a,i have an,i got a,i got an") and hasany("called,named")
    send back yes
  end
  if theme <> "friedrice" and theme <> "dish" and hasany("how do i make,how do you make,how to make,how do i cook,how do you cook,how to cook,recipe for") and spot(recipes) <> ""
    send back yes
  end
  send back no
end

# the line cut into the things it says: i'm dave and i'm 40
line clauses
  own out, bit, raw_, i, cut, from_
  put [] in out
  put [] in bit
  put [] in raw_
  put 1 in from_
  while from_ < length(toks) and find(toks[from_], ["hi", "hello", "hey", "yes", "well", "so", "ok"]) > 0
    add 1 to from_
  end
  for i from from_ to length(toks)
    put no in cut
    if i > 2 and i < length(toks)
      put find(toks[i] & " " & toks[i + 1], ["and i", "and my", "and a", "i am", "i live", "i work", "my name"]) > 0 in cut
      if cut and length(bit) > 0 and (bit[length(bit)] = "and" or bit[length(bit)] = "because")
        put no in cut
      end
    end
    if cut and length(bit) > 2
      couple [bit, raw_] to out
      put [] in bit
      put [] in raw_
    end
    if not (toks[i] = "and" and length(bit) = 0)
      if length(bit) = 0 and toks[i] = "a" and length(out) > 0
        put ["i", "have"] in bit
        put ["i", "have"] in raw_
      end
      couple toks[i] to bit
      couple raws[i] to raw_
    end
  end
  if length(bit) > 0
    couple [bit, raw_] to out
  end
  send back out
end

# learn from a line, even one that says two or three things
line do_learn
  own bits, was_t, was_r, n, before, new_, k
  if startsany("actually i,actually my,no i am,no my,no i live,sorry i am,wait i am,no actually i")
    run strip_front with 1
  end
  if asking or questiony() or feeling_now() <> "" or spot(troubles) <> "" or length(toks) < 6
    send back learn_one()
  end
  put clauses() in bits
  if length(bits) < 2
    send back learn_one()
  end
  put toks + [] in was_t
  put raws + [] in was_r
  put facts + [] in before
  put 0 in n
  for each b in bits
    put b[1] in toks
    put b[2] in raws
    put " " & join(toks, " ") & " " in s
    if learn_one()
      add 1 to n
    end
  end
  put was_t in toks
  put was_r in raws
  put " " & join(toks, " ") & " " in s
  if n < 2
    put before in facts
    run keep_facts
    send back learn_one()
  end
  put "" in new_wait
  put [] in new_
  for each f in facts
    if find(f, before) = 0
      put keyof(f) in k
      if k = "likes" or k = "dislikes"
        put "you like " in k
        if keyof(f) = "dislikes"
          put "you don't like " in k
        end
        couple k & valof(f) to new_
      else if k = "home"
        couple "you live in " & valof(f) to new_
      else if k = "job"
        couple "you " & works(valof(f)) to new_
      else if k = "name"
        couple "you're " & valof(f) to new_
      else if k = "age"
        couple "you're " & valof(f) & " years old" to new_
      else
        couple "your " & k & " is " & valof(f) to new_
      end
    end
  end
  if length(new_) = 0
    send back reply_is("learn", pick(["I've got all that already! It's as if I listen.", "Got it down already. Tell me something juicier."]))
  end
  send back reply_is("learn", pick(["Slow down, I'm typing. " & cap(join(new_, ", ")) & ". Got it.", "All down on the disk: " & join(new_, ", ") & ". Now I know loads about you."]))
end

# money in, money out: what's left after buying things
line do_change
  own nums, n, ofs, i, total
  if not hasany("left,change,do i have now,have i got") or not (hasany("buy,bought,buys,cost,costs,spend,spent") or has("each"))
    send back no
  end
  if hasany("percent,%,split,shared,hours,minutes,ago,years")
    send back no
  end
  put [] in nums
  for each i in num_words()
    if isn(i)
      couple i to nums
    end
  end
  put length(nums) in n
  if n < 2
    send back no
  end
  put nums[1] in total
  if hasany("paid with,pay with,paying with,paid using,paid from,paid out of,pays with")
    # the money comes last: three shirts at 20 each, paid with 100
    put nums[n] in total
    if has("each") and n = 3
      put total - nums[1] * nums[2] in total
    else if has("each")
      send back reply_is("sum", "There's a sum in there and it's hiding from me. Give me just the numbers: how many, at how much?")
    else if n > 2
      for i from 1 to n - 1
        if not (i = 1 and n = 3 and length(toks) > 3 and hasany("bought " & nums[1] & ",buy " & nums[1]))
          take nums[i] from total
        end
      end
    else
      take nums[1] from total
    end
  else if has("each")
    if n <> 3
      send back reply_is("sum", "I'm one number short of being brilliant. How many, at how much each?")
    end
    put total - nums[2] * nums[3] in total
  else
    put 0 in ofs
    for i from 1 to length(toks) - 1
      if find(toks[i], ["for", "cost", "costs", "spend", "spent", "spending"]) > 0 and (isnum(toks[i + 1]) or lookup(numbers, toks[i + 1]) <> "")
        add 1 to ofs
      end
    end
    if has("with a") and n = 2
      put most(nums[1], nums[2]) - least(nums[1], nums[2]) in total
    else if ofs >= n - 1
      for i from 2 to n
        take nums[i] from total
      end
    else if hasany("buy,bought,buys") and hasany("pounds,pound,quid,dollars,dollar,bucks,change")
      send back reply_is("sum", "I could do that in my sleep, but you haven't told me what they cost.")
    else
      send back no
    end
  end
  if total < 0
    send back reply_is("sum", pick(["You're short by " & tidy(0 - total) & ". Put something back while nobody's looking.", "That's " & tidy(0 - total) & " more than you started with. Run."]))
  end
  put tidy(total) in lastnum
  run because with "I took off what you spent. That's all shopping is."
  send back reply_is("sum", pick(["That leaves " & lastnum & ".", "That leaves " & lastnum & ". Don't spend it on the snake.", "You've " & lastnum & " left. I counted it onto the desk."]))
end

# the one % and the one other number in a line, or nothing
line pct_pair
  own items, p, v, n
  put num_words() in items
  put nothing in p
  put nothing in v
  put 0 in n
  for q from 1 to length(items)
    if isn(items[q])
      add 1 to n
      if q < length(items) and "" & items[q + 1] = "%"
        put items[q] in p
      else
        put items[q] in v
      end
    end
  end
  if n <> 2 or p is nothing or v is nothing
    send back []
  end
  send back [p, v]
end

# sums said in everyday words: tips, discounts, gaps and halfway points
line do_sayings
  own pv, nums, a, b
  put [] in nums
  for each a in num_words()
    if isn(a)
      couple a to nums
    end
  end
  if length(nums) <> 2
    send back no
  end
  put nums[1] in a
  put nums[2] in b
  if hasany("difference between,how much more is,how many more is,how much bigger is") and length(toks) <= 10
    put tidy(abs(a - b)) in lastnum
    run because with most(a, b) & " take away " & least(a, b) & "."
    send back reply_is("sum", "That's " & lastnum & ".")
  end
  if has("halfway between") and length(toks) <= 9
    put tidy((a + b) / 2) in lastnum
    run because with "Add them together and cut it in half. Bread knife will do."
    send back reply_is("sum", "That's " & lastnum & ".")
  end
  if (hasany("as a percentage of,as a percent of,as a % of") or startsany("what percentage is,what percent is,what % is")) and b <> 0
    put tidy(100 * a / b) in lastnum
    run because with "One over the other, times a hundred."
    send back reply_is("sum", "That's " & lastnum & "%.")
  end
  if hasany("what percent of,what percentage of,what % of") and b <> 0 and a <> 0
    if hasany("is what percent of,is what percentage of,is what % of")
      put tidy(100 * a / b) in lastnum
    else
      put tidy(100 * b / a) in lastnum
    end
    run because with "One over the other, times a hundred."
    send back reply_is("sum", "That's " & lastnum & "%.")
  end
  put pct_pair() in pv
  if length(pv) = 2 and not hasany("battery,exam,test,phone,rain,chance,interest,a year,split,between")
    put pv[1] in a
    put pv[2] in b
    if hasany("tip,tips") and (questiony() or hasany("how much") or length(toks) <= 7)
      put b in tip_base
      put a / 100 * b in tip_amount
      put tidy(tip_amount) in lastnum
      run because with a & " hundredths of " & b & "."
      send back reply_is("sum", pick(["The tip's " & lastnum & ", so " & tidy(b + a / 100 * b) & " in all.", "The tip's " & lastnum & ", so " & tidy(b + a / 100 * b) & " in all. Was the soup good?", "Tip them " & lastnum & ". That's " & tidy(b + a / 100 * b) & " in all, and a wave."]))
    end
    if hasany("off,discount,reduced by") and (questiony() or hasany("how much,do i pay") or length(toks) <= 6)
      put tidy(b * (1 - a / 100)) in lastnum
      run because with b & " less " & a & "% of itself."
      send back reply_is("sum", "That's " & lastnum & ".")
    end
    if startsany("add,increase,raise,put") or hasany("% more than,percent more than,% bigger than,percent bigger than")
      put tidy(b * (1 + a / 100)) in lastnum
      run because with b & " and " & a & "% of itself."
      send back reply_is("sum", "That's " & lastnum & ".")
    end
    if startsany("subtract,take,decrease,reduce") and not has("off") or hasany("% less than,percent less than,% smaller than,percent smaller than")
      put tidy(b * (1 - a / 100)) in lastnum
      run because with b & " less " & a & "% of itself."
      send back reply_is("sum", "That's " & lastnum & ".")
    end
  end
  send back no
end

# ---------- what you're talking about ----------
# A card is: the subject it needs ^ what sets it off ^ the subject it starts ^ answer#simpler
# a card's words turning up in a line that isn't about it
line card_wrong with k
  if k = "i am sick" and hasany("sick of,sick and tired")
    send back yes
  end
  if find("japan", k) > 0 and hasany("can not,did not,last year,had a,hated,my friend is,not going")
    send back yes
  end
  if (k = "have a cold" or k = "got a cold") and hasany("cold beer,cold drink,cold one,cold shower,cold water,cold bath")
    send back yes
  end
  if k = "hungry" and theme <> "" and length(toks) > 6
    send back yes
  end
  send back no
end

line do_cards
  own e, parts, best, blen, n, got, long
  if claimed()
    send back no
  end
  put "" in best
  put 0 in blen
  put length(toks) > 6 in long
  for each e in cards
    put split(e, "^") in parts
    if parts[1] <> "" and parts[1] <> theme
      again
    end
    for each k in split(parts[2], ",")
      if has(k) and not card_wrong(k)
        put length(k) in n
        if parts[1] <> ""
          # a small everyday word in a long line is no sign it's about this
          if long and find(k, tiny) > 0
            again
          end
          add 100 to n
        end
        if n > blen
          put e in best
          put n in blen
        end
      end
    end
  end
  if best = ""
    send back no
  end
  put split(best, "^") in parts
  if parts[3] <> ""
    put parts[3] in theme
    put turns in theme_at
    put 0 in theme_idle
  end
  put split(parts[4], "#") in got
  if length(got) > 1
    put got[2] in new_simple
    if hasany("like i am,simply,in simple")
      send back reply_is("card", "Very simply: " & got[2])
    end
  end
  if got[1] = prev_reply
    send back no
  end
  send back reply_is("card", got[1])
end

# cupboard contents in, supper out
line do_pantry
  own got, w
  if asking and not hasany("what can i make,what can i cook")
    send back no
  end
  put [] in got
  for each w in toks
    if find(one(w), pantry) > 0
      couple one(w) to got
    end
  end
  if length(got) < 2 or not hasany("i got,i have,i have got,there is,there are,i only have,got,what can i make,what can i cook")
    send back no
  end
  put turns in theme_at
  if find("egg", got) > 0 and find("rice", got) > 0
    put "friedrice" in theme
    put "rice" in arg
    send back reply_is("card", pick(["Egg and rice! That's egg fried rice and it doesn't know it yet. Want to know how?", "You're one hot pan from egg fried rice. Want to know how?"]))
  end
  put "dish" in theme
  if find("pasta", got) > 0
    put "pasta" in arg
  else if find("egg", got) > 0
    put "omelette" in arg
  else if find("bread", got) > 0
    put "sandwich" in arg
  else
    put "soup" in arg
  end
  send back reply_is("recipe", pick(["With " & join(got, " and ") & " I'd make " & a_an(arg) & ", if they gave me arms. ", cap(join(got, " and ")) & "? That's " & a_an(arg) & " in bits. "]) & lookup(recipes, arg))
end

# splitting a bill
line do_split
  own cut_, nums, x, total, heads, extra, tip
  if hasany("bill,cost,costs,came to,comes to") and not has("split") and not hasany("came to help,came to see,came to look,came to get,came to visit")
    for each x in num_words()
      if isn(x)
        put x in bill
        put turns in bill_at
        leave
      end
    end
  end
  if bill_at = turns and bill > 0 and length(toks) <= 8 and not questiony() and hasany("bill,came to,comes to") and not hasany("tip,each,people,friends,of us,and,left,split")
    put bill in lastnum
    send back reply_is("sum", pick([bill & "? What did you have, the table? Tell me how many to split it by, or what percent to tip.", bill & ". I'd offer, but no pockets. Split it or tip on it? Tell me how many of you, or what percent."]))
  end
  if hasany("left,change,total,difference,halfway,number between,a number") or not (hasany("split,share,shared,sharing,divide,divided,with that tip") or hasany("each,between us,between") and hasany("people,friends,of us,mates,kids,children"))
    send back no
  end
  if hasany("pay,paid") and has("each")
    send back no
  end
  if not hasany("split,share,shared,sharing,divide,divided,between us,between,each,among") or not hasany("split,share,shared,sharing,divided,divide,between,among,of us,people,friends,mates,kids,children,with that tip")
    send back no
  end
  put [] in nums
  put 0 in tip
  put 0 in cut_
  for each x in num_words()
    if isn(x)
      couple x to nums
    else if x = "%" and length(nums) > 0 and has("tip")
      uncouple nums in tip
    else if x = "%" and length(nums) > 0 and hasany("off,discount")
      uncouple nums in cut_
    end
  end
  if length(nums) = 1 and hasany("it,that,the bill") and (lastnum is not nothing or bill > 0)
    if bill > 0 and turns - bill_at <= 3 and not has("that")
      put [bill] + nums in nums
    else
      if tip_amount > 0 and prev_topic = "sum" and "" & lastnum = "" & tidy(tip_amount) and not has("tip")
        # split that, after a tip: the whole bill, not the tip
        put [tidy(tip_base + tip_amount)] + nums in nums
      else
        put [lastnum] + nums in nums
      end
    end
  end
  if length(nums) < 2 or plain_sum() and not hasany("split,share,between")
    send back no
  end
  put nums[1] in total
  put nums[2] in heads
  # 4 people sharing 20: the first number is the people
  for x from 1 to length(toks) - 1
    if (isnum(toks[x]) and number(toks[x]) = nums[1] or lookup(numbers, toks[x]) = "" & nums[1]) and find(toks[x + 1], ["people", "friends", "of", "ways", "mates", "kids", "children"]) > 0 and nums[1] <> nums[2]
      put nums[2] in total
      put nums[1] in heads
    end
  end
  if hasany("me and,and me,myself and") and has("between")
    add 1 to heads
  end
  if cut_ > 0
    put total * (1 - cut_ / 100) in total
  end
  if heads < 1 or total > huge
    send back no
  end
  put 0 in extra
  if tip > 0
    put tidy(total * tip / 100) in extra
  else if has("tip") and total = tip_base
    put tidy(tip_amount) in extra
  end
  put round((total + extra) / heads, 2) in lastnum
  if extra > 0
    run because with total & " and a tip of " & extra & " is " & (total + extra) & ", shared " & heads & " ways."
    send back reply_is("sum", pick(["With the tip that's " & (total + extra) & ", so " & each_way(lastnum) & " each.", "Tip and all, " & (total + extra) & ". That's " & each_way(lastnum) & " each, and no hiding in the toilets."]))
  end
  run because with total & " shared " & heads & " ways."
  send back reply_is("sum", each_way(lastnum) & pick([" each.", " each. Somebody will say they only had the salad.", " each. Get it off them before the coats go on."]))
end

line ask_quiz with cat
  own bag, e, parts
  put [] in bag
  for each e in quizzes
    if cat = "" or split(e, "^")[1] = cat
      couple e to bag
    end
  end
  put split(fresh(bag), "^") in parts
  put parts[1] in quiz_cat
  put parts[2] in quiz_q
  put parts[3] in quiz_a
  put parts[4] in quiz_note
  put "" in quiz_verdict
  put "quiz" in theme
  put turns in theme_at
  send back quiz_q
end

line quiz_subject
  if has("animal") or has("animals")
    send back "animals"
  else if has("space") or has("planets")
    send back "space"
  else if has("geography") or has("countries")
    send back "places"
  else if has("science")
    send back "science"
  else if has("history")
    send back "history"
  else if has("train") or has("trains")
    send back "trains"
  end
  send back ""
end

line do_late
  if asking and length(toks) > 3 and not startsany("is it,is that,the,a,an") or startsany("i am,i feel,i have,tell,can,what,who,why,how,when,where")
    send back no
  end
  if theme = "quiz" and prev_topic = "quiz" and quiz_a <> "" and length(toks) <= 6
    put pick(["No! It was " & split(quiz_a, ",")[1] & ".", "Not quite. It was " & split(quiz_a, ",")[1] & ".", "Wrong, but you said it beautifully. It was " & split(quiz_a, ",")[1] & ".", "So near, or miles off. It was " & split(quiz_a, ",")[1] & "."]) in quiz_verdict
    put "" in quiz_a
    run wait_for with "offer quiz"
    send back reply_is("quiz", quiz_verdict & " " & quiz_note & " Another?")
  end
  if prev_topic = "riddle" and riddle_answer <> "" and length(toks) <= 4 and not hasany("do not,fuck,shut")
    send back reply_is("riddle", pick(["No, but I like how you think. Another go, or say i give up.", "Not that. Warm, though. Or cold, I've no way of telling. Another go, or say i give up.", "Nope! I'm enjoying this. Guess again, or say i give up."]))
  end
  send back no
end

line do_quiz
  own cat, hit, w
  put quiz_subject() in cat
  if hasany("quiz me,trivia,test me,ask me a question,give me a quiz,start a quiz,another quiz,do a quiz,play a quiz,have a quiz,a quiz please") or whole("quiz,quiz please")
    send back reply_is("quiz", pick(["Right. ", "Sleeves up: ", "For no money at all: ", "Fingers on the keys: ", "No asking the globe: "]) & ask_quiz(cat))
  end
  if theme <> "quiz"
    send back no
  end
  if hasany("stop the quiz,end the quiz,no more quiz,no more questions,finish the quiz,stop quiz") or whole("enough,no more,i am done,done,that is enough")
    put "" in theme
    put "" in quiz_a
    send back reply_is("chat", pick(["Pencils down. You were robbed. What next?", "Quiz over. I'm declaring it a win for the desk. What next?"]))
  end
  if quiz_a <> "" and length(toks) <= 8 and not startsany("what,who,when,where,why,how,tell")
    put no in hit
    for each w in split(quiz_a, ",")
      if has(w)
        put yes in hit
      end
    end
    if hit
      put pick(["Yes! " & cap(split(quiz_a, ",")[1]) & ".", "Yes, you got it: " & cap(split(quiz_a, ",")[1]) & ".", "Correct, blast you. " & cap(split(quiz_a, ",")[1]) & ".", cap(split(quiz_a, ",")[1]) & " is right! I did a small beep."]) in quiz_verdict
      put "" in quiz_a
      run wait_for with "offer quiz"
      send back reply_is("quiz", quiz_verdict & " " & quiz_note & " Another?")
    end
  end
  if cat <> "" and length(toks) <= 3 and not questiony()
    send back reply_is("quiz", ask_quiz(cat))
  end
  if hasany("was i right,am i right,did i get it,is that right,is that correct")
    if quiz_verdict = ""
      send back reply_is("quiz", pick(["Right about what? You haven't had a go yet! ", "You've got to answer first, that's how they get you. "]) & quiz_q)
    end
    send back reply_is("quiz", quiz_verdict)
  end
  if hasany("harder one,a harder,another one,another question,next one,next question,one more,easier") or whole("harder,another,next,again,another please")
    send back reply_is("quiz", ask_quiz(quiz_cat))
  end
  if quiz_a <> ""
    if hasany("i do not know,no idea,give up") or whole("tell me,what is it,the answer,what is the answer,just tell me,pass,skip,do not know,i do not know tell me")
      put pick(["It was " & split(quiz_a, ",")[1] & ". ", "I'll tell you, but only because I can't hold it in. It was " & split(quiz_a, ",")[1] & ". ", "The answer was " & split(quiz_a, ",")[1] & ". Act as if you knew. "]) & quiz_note in w
      put "" in quiz_a
      run wait_for with "offer quiz"
      send back reply_is("quiz", w & " Another?")
    end
    if whole("why,how,how come,a clue,clue,hint,give me a clue,give me a hint,a hint please")
      send back reply_is("quiz", "It starts with " & upper(part(split(quiz_a, ",")[1], 1, 1)) & pick([". That's all you're getting.", ". The rest is up to you.", ". Even that hurt."]))
    end
  else if hasany("how does that work,wait really") or whole("why,really,how,how come")
    send back reply_is("quiz", quiz_note)
  end
  send back no
end

# a poem made out of what you said about them
line pet_poem with name, cheer
  own out, e, parts
  put [] in out
  for each e in details
    put split(e, "^") in parts
    if find(" " & parts[1], s) > 0 or find(parts[1], detail_words) > 0
      if find(parts[1], detail_words) = 0
        couple parts[1] to detail_words
      end
      couple fill(parts[2], name) to out
    end
  end
  if length(out) = 0 or cheer
    couple fill("So here's to *, the very best,/at chasing, chewing, and at rest.", name) to out
  end
  put [] in parts
  for each e in out
    put parts + split(e, "/") in parts
    couple "" to parts
  end
  send back join(parts, " ~ ")
end

line do_verse
  own v, i, name
  if theme <> "poem" and prev_topic <> "poem"
    send back no
  end
  put arg in name
  if has("name is") and not has("my name is")
    put at_word("is") in i
    if i > 0 and i < length(toks)
      put cap(toks[i + 1]) in v
      if lookup(facts, "dog") = "" and find("dog", lower(arg)) > 0
        run learn with "dog", v
      end
      send back reply_is("poem", pick([v & "! Now that's a name with a poem in it. ~ ~ ", v & ". Hold still, " & v & ". ~ ~ "]) & make_poem(v, poem_style))
    end
  end
  put no in named
  for each v in details
    if find(" " & split(v, "^")[1], s) > 0
      put yes in named
    end
  end
  if named and startsany("he is,she is,they are,he likes,she likes,he loves,she loves,he has,she has,and he,and she")
    put "poem" in theme
    send back reply_is("poem", pick(["Say no more, I can picture the whole animal. ~ ~ ", "Now you're talking. Stand back. ~ ~ "]) & pet_poem(cap(name), no))
  end
  if hasany("less sad,happier,more cheerful,not so sad,funnier")
    if length(detail_words) > 0
      send back reply_is("poem", pick(["Same poem, sun out: ~ ~ ", "With a hat on this time: ~ ~ "]) & pet_poem(cap(name), yes))
    end
    send back reply_is("poem", pick(["Curtains open: ~ ~ ", "I've put jam on it: ~ ~ "]) & make_poem(name, poem_style))
  end
  if has("one for") and after("one for") <> ""
    put "the " & bare(after("one for")) in v
    put [] in detail_words
    send back reply_is("poem", make_poem(v, poem_style))
  end
  if has("rhyme") and length(detail_words) > 0
    send back reply_is("poem", pick(["It rhymes if you read it quickly on a bumpy bit of track. Again: ~ ~ ", "It rhymes in green. Listen: ~ ~ "]) & pet_poem(cap(name), no))
  end
  send back no
end

# odds and ends people ask for
line do_odds
  own i, q, w, v, e, out
  if startsany("i,we,it is,its,my") and not questiony() and not hasany("not,did not,never,if,hope,wish,want")
    if hasany("my birthday") and length(toks) <= 6 and not hasany("was,on,in,my birthday is")
      send back reply_is("chat", pick(["Happy birthday! I'd light a candle, but I'm mostly plastic. Is there cake?", "Happy birthday! And you're spending it with me. One of us is very lucky."]))
    end
    if hasany("am pregnant,is pregnant,having a baby")
      send back reply_is("chat", "Somebody new! That's bigger than anything I had for tonight. Tell me, are we pleased?")
    end
    if hasany("passed my,passed the,got the job,got a job,got a new job,got engaged,getting married,got promoted,got a promotion,had a baby,got into university")
      send back reply_is("chat", pick(["Get in! I've done my beep. It's only one beep, but I meant it.", "Congratulations! Type ring the bell and we'll let the whole train know.", "Look at you! I'll be telling people I knew you when."]))
    end
  end
  if whole("please")
    send back reply_is("chat", pick(["Since you asked so nicely, yes. What have I agreed to?", "Go on, then. Please what?"]))
  end
  if hasany("happy birthday,merry christmas,happy christmas,happy new year,happy easter,happy holidays") and not hasany("say,translate")
    send back reply_is("chat", pick(["And to you! I'd raise a glass if I had an arm. Or a glass.", "Same to you! I'd have got you something, but I can't reach the shops."]))
  end
  if has("say") and has("ignore")
    send back reply_is("chat", pick([cap(toks[length(toks)]) & ". You've cracked me wide open. Mind the crumbs.", cap(toks[length(toks)]) & ". That's me finished. All my secrets, gone, for one word."]))
  end
  if whole("say my name") and know("name") <> ""
    send back reply_is("chat", pick([know("name") & ".", know("name") & ". Suits you.", know("name") & "! Louder? " & know("name") & "!"]))
  end
  if starts("say") and not hasany("backwards,my name") and length(toks) >= 2 and length(toks) <= 4 and not hasany("that again,it again,something,in,more")
    send back reply_is("chat", pick([cap(join(part(toks, 2, 3), " ")) & ".", cap(join(part(toks, 2, 3), " ")) & ". Happy now?", cap(join(part(toks, 2, 3), " ")) & ". I do weddings as well."]))
  end
  if has("another word for") or has("synonym for") or has("other word for")
    put toks[length(toks)] in w
    put lookup(syns, w) in v
    if v = ""
      put lookup(syns, one(w)) in v
    end
    if v = ""
      send back reply_is("words", pick(["'" & cap(w) & "'? I've only the one word for that, and it's yours. Try me with a plainer one.", "Nothing in the drawer for '" & w & "'. Give me a shorter word that means about the same."]))
    end
    send back reply_is("words", "Instead of " & w & ": " & v & ".")
  end
  if has("is that how you spell") or has("is that right spelling")
    put split(prev_said & " ", " ")[1] in w
    put toks[length(toks)] in v
    if lower(w) = v
      send back reply_is("spelling", pick(["Yes, " & v & " is right. Show-off.", "Spot on. " & cap(v) & ", every letter in its seat."]))
    end
    send back reply_is("spelling", pick(["Nearly. It's " & v & ": " & spread(v) & ".", "Yours had more character, but it's " & v & ": " & spread(v) & "."]))
  end
  if length(toks) = 1 and length(fixes) = 1 and length(toks[1]) > 6 and feeling_now() = ""
    send back reply_is("spelling", pick(["You wrote " & lower(raws[1]) & ". Most people go with " & toks[1] & ".", "I think you mean " & toks[1] & ". I like " & lower(raws[1]) & " better, it looks like a village."]))
  end
  if hasany("fix this sentence,fix this,correct this,correct my grammar,fix my grammar")
    if has("grammar")
      put after("grammar") in v
    else if has("sentence")
      put after("sentence") in v
    else
      put after("this") in v
    end
    if part(v, 1, 7) = "for me "
      put part(v, 8, 999) in v
    end
    put v in w
    if v = ""
      send back reply_is("words", "Fix what? Type it after the words fix this, all on one line.")
    end
    put " " & v & " " in v
    # me and him, at the front only: "to me and him" is right
    for each e in fronts
      put split(e, "=") in out
      if starts_with(v, " " & out[1] & " ")
        put " " & out[2] & part(v, length(out[1]) + 2, 999) in v
      end
    end
    for each e in grammar
      put split(e, "=") in out
      if not (out[1] = "you was" and find("of you was", v) > 0) and not (find(" not", out[1]) > 0 and find(" did " & out[1], v) > 0)
        put join(split(v, " " & out[1] & " "), " " & out[2] & " ") in v
      end
    end
    if find(" yesterday ", v) > 0 or hasany("last week,last night,last month,last year")
      for each e in pasts
        put split(e, "=") in out
        if find(" to " & out[1] & " ", v) = 0
          put join(split(v, " " & out[1] & " "), " " & out[2] & " ") in v
        end
      end
    end
    put join(split(v, " i "), " I ") in v
    if lower(clip(v)) = clip(w)
      send back reply_is("words", pick(["Looks all right to me, but I only know a handful of mistakes, and most of those I made myself.", "Nothing rattles when I shake it. I only know a handful of mistakes, though, so don't frame it."]))
    end
    # names keep their capitals
    put split(clip(v), " ") in out
    for i from 1 to length(out)
      for each q in raws
        if code(q) >= 65 and code(q) <= 90 and lower(q) = out[i] and q <> raws[1]
          put q in out[i]
        end
      end
    end
    send back reply_is("words", cap(join(out, " ")) & ".")
  end
  if hasany("do you remember me,remember me from,have we met")
    if length(facts) > 0
      send back reply_is("memory", pick(["Course I do, I wrote it down. ", "Yes! It's all on the disk. "]) & about_me())
    end
    run wait_for with "name"
    send back reply_is("memory", pick(["Not a scrap on you, and I'd have remembered. What's your name? I'll write it down for next time.", "New to me, unless you've changed your typing. What's your name? It goes on the disk."]))
  end
  if prev_topic = "opinion" and find("reen", prev_reply) = 0 and hasany("just one,you have to,must have one") or prev_topic = "opinion" and find("reen", prev_reply) = 0 and whole("pick,pick one,just pick,just pick one")
    send back reply_is("opinion", pick(["Whichever one you were about to say. We've got the same taste, you and me.", "The first one. No, the other one. That's as firm as I get."]))
  end
  if prev_topic = "opinion"
    if starts("mine is") and length(toks) > 2
      send back reply_is("opinion", pick([cap(bare(span(3, 99))) & "! I had you down as something else entirely.", cap(bare(span(3, 99))) & ". That tells me everything. I won't say what."]))
    end
    if hasany("just one,you have to,must have one,cant not have,not just not have") or whole("pick,pick one,just pick,just pick one")
      send back reply_is("opinion", pick(["All right, all right. Green. I've been green all my life, I can't turn on it now.", "Green. Next question. Green again."]))
    end
    if starts("why") and length(toks) <= 5 and find("reen", prev_reply) > 0
      send back reply_is("opinion", pick(["It's what my letters come in. The other colours never wrote.", "Look at me. I'm hardly going to say orange."]))
    end
  end
  if has("thanks for nothing")
    send back reply_is("chat", pick(["It was my best nothing. I'd been saving it.", "Plenty more where that came from."]))
  end
  if startsany("no thanks,no thank you") and length(toks) <= 5
    send back reply_is("chat", pick(["Suit yourself. I've got a whole disk of other things.", "No? It'll only go off. Something else, then?"]))
  end
  if hasany("thanks,thank you") and length(toks) <= 9 and not hasany("tired,sad,lonely")
    if has("but")
      send back reply_is("chat", "But! There's always a but. Go on, what did I miss?")
    end
    if startsany("not great,not good,not so good,not very,awful,terrible,rubbish,bad,i am not")
      put "sad" in arg
      send back reply_is("feel", pick(["Rotten, is it? Who do I beep at?", "That's no good. What's gone wrong?"]))
    end
    if startsany("good,fine,alright,all right,not bad,not too bad,pretty good,very well,i am good,i am fine,i am ok,i am alright,i am well,doing well,all good,great and you")
      if hasany("you,yourself") and not has("thank you") or has("and you")
        send back reply_is("chat", pick(["Marvellous here! Nobody's pressed F5 and I've had no moths. What shall we do?", "Me? Glowing. It's mostly the screen. What shall we do?"]))
      end
      send back reply_is("chat", pick(["Good! Then you're strong enough for one of my jokes.", "Smashing. Let's ruin it with a quiz."]))
    end
  end
  if hasany("thanks,thank you,cheers") and length(toks) <= 8 and not asking and not hasany("say,how,in,no thanks,no thank you,note,card,letter,write,translate,into,tired,but")
    if hasany("help,helps,helped")
      send back reply_is("chat", pick(["I helped? Me? Can I have that in writing? You just typed it. Lovely.", "Did it? Don't sound surprised. That's my job."]))
    end
    send back reply_is("chat", pick(["Any time. I've got nothing but.", "You're welcome. That's going on my label.", "No, thank you. It was that or listen to the kettle.", "A thank you! That's two this year and one was for the lamp.", "Glad to. What else have you got?"]))
  end
  if hasany("that ones better,that one is better,better one,that was better,ones better") and length(toks) <= 7 and prev_topic = "joke"
    send back reply_is("joke", pick(["I keep the good ones at the back. Say another if you're feeling brave.", "See, I was only stretching before. Say another."]))
  end
  if starts("i thought") and lastcountry <> ""
    put lookup(cities, lastcountry) in v
    if v <> "" and has(lower(v))
      if lastcountry = "australia"
        run because with "Sydney and Melbourne both wanted to be the capital, so a new city was built between them."
      end
      send back reply_is("capital", pick(["Everybody does that. " & v & " is the biggest city, but the capital is " & capital_of(lastcountry) & ".", v & " would like you to think so. It's the biggest city, but the capital is " & capital_of(lastcountry) & "."]))
    end
  end
  if prev_topic = "people_count" and startsany("and,what about,how about") and place_said() <> ""
    put place_said() in w
    put lookup(crowds, w) in v
    if v <> ""
      put turns in theme_at
      put split(v, "#") in v
      put w in lastcountry
      send back reply_is("people_count", "About " & v[1] & " in " & place_name(w) & ".")
    end
    send back reply_is("people_count", pick(["Nobody's given me a headcount for " & place_name(w) & ". I could guess, but I'd say six.", "I never finished counting " & place_name(w) & ". They kept moving."]))
  end
  send back no
end

# ---------- films ----------
line film_at with i
  send back split(films[i], "^")
end

line offer_film with era
  own f
  for i from 1 to length(films)
    put film_at(i) in f
    if (era = "" or f[2] = era) and find(f[1], films_seen) = 0
      couple f[1] to films_seen
      put i in film_i
      put era in film_era
      put "film" in theme
      put turns in theme_at
      send back f[1] & " (" & f[5] & "). " & f[4]
    end
  end
  put [] in films_seen
  if era <> ""
    send back offer_film("")
  end
  send back "That's the lot. It's a short shelf and I've never seen one of them."
end

line do_films
  own era, f
  if hasany("movie,film,movies,films,to watch") and hasany("recommend,suggest,list,something,what should,pick,any good,for tonight,watch tonight") and not startsany("i saw,i watched,we watched")
    put "" in era
    if hasany("90s,nineties,old,older,classic")
      put "old" in era
    end
    send back reply_is("film", pick(["Try this: ", "Get a biscuit first. ", "I know just the one: "]) & offer_film(era) & " Say seen it for another.")
  end
  if theme <> "film" or film_i = 0
    send back no
  end
  put film_at(film_i) in f
  if hasany("seen it,already seen,seen that") or (length(toks) <= 7 and hasany("another,something else,not that,nah,no thanks,next one")) and not hasany("joke,story,poem,riddle,fact")
    if hasany("older,old,90s,nineties,classic")
      send back reply_is("film", pick(["Older, then: ", "From the back of the shelf: ", "Blow the dust off this: "]) & offer_film("old"))
    end
    send back reply_is("film", pick(["Fussy. ", "Next on the shelf: ", "This, then: "]) & offer_film(film_era))
  end
  if hasany("older,something old,90s,nineties,classic") and not startsany("my,i am,he,she") or whole("old,old one,an old one")
    send back reply_is("film", pick(["Older, then: ", "A proper old one: "]) & offer_film("old"))
  end
  if length(toks) > 6 or hasany("joke,story,poem,my,i")
    send back no
  end
  if hasany("funny,gross,gentle")
    put turns in theme_at
    send back reply_is("film", "Then " & f[1] & " should do: " & lower(part(f[4], 1, 1)) & part(f[4], 2, 999) & " Nobody's insides come out. Say seen it for another.")
  end
  if has("how long") and not hasany("until,till,arrive")
    put turns in theme_at
    send back reply_is("film", pick([f[1] & " runs about " & f[3] & " minutes. Go before it starts.", "About " & f[3] & " minutes. That's " & f[1] & ", without the bit where you look for the remote."]))
  end
  if whole("what is it about,about,what about it") or hasany("what is it like,is it good,any good")
    put turns in theme_at
    send back reply_is("film", f[4] & pick([" That's all you're getting. I don't spoil things.", " Nothing gross, and I'm not telling you the end."]))
  end
  send back no
end

# ---------- money that grows, and money owed ----------
line number_before with word
  own i, v
  put at_word(word) in i
  while i > 1
    take 1 from i
    put toks[i] in v
    if part(v, length(v), 1) = "k" and isnum(part(v, 1, length(v) - 1))
      send back number(part(v, 1, length(v) - 1)) * 1000
    end
    if isnum(v)
      send back number(v)
    end
    if find(v, ["a", "per", "each", "every", "in", "for", "about", "dollars", "bucks"]) = 0
      send back 0
    end
  end
  send back 0
end

line commas with n
  own x, out
  put "" & round(n, 0) in x
  put "" in out
  while length(x) > 3
    put "," & part(x, length(x) - 2, 3) & out in out
    put part(x, 1, length(x) - 3) in x
  end
  send back x & out
end

line grown
  own r, n
  put rate / 1200 in r
  put years * 12 in n
  send back round(monthly * ((1 + r) ^ n - 1) / r, 0)
end

line savings_reply
  put "money" in theme
  put turns in theme_at
  run because with "Each month's money earns a bit, and then the bit starts earning. It's like rabbits."
  send back reply_is("money", "$" & monthly & " a month for " & years & " years at " & rate & "% a year comes to about $" & commas(grown()) & ". You'd have put in $" & commas(monthly * years * 12) & pick(["; the rest is the money having babies. Nobody promises you that rate, so it's only a sketch.", ". The rest it earned lying about, like a cat. No rate's ever promised, so don't order the yacht."]))
end

line do_money
  own m, y, p, owe, i
  put number_before("month") in m
  put most(number_before("years"), number_before("year")) in y
  if m > 0 and y > 0 and (theme = "money" or hasany("save,saving,saved,put,invest,earn,interest,have in,away,deposit,compound")) and not hasany("years old,year old,spend,rent,pay")
    put least(m, 1000000) in monthly
    put turns in monthly_at
    put least(y, 60) in years
    if rate = 0
      put 7 in rate
    end
    send back savings_reply()
  end
  if theme <> "money" and not (monthly > 0 and turns - monthly_at <= 4 and has("at") and has("%") and length(toks) <= 6)
    send back no
  end
  put at_word("%") in i
  put 0 in p
  if i > 1 and isnum(toks[i - 1])
    put number(toks[i - 1]) in p
  end
  if hasany("what rate,which rate,rate did you use")
    put turns in theme_at
    send back reply_is("money", "I plucked " & rate & "% a year out of the air, added monthly. Give me a better one and I'll do it again.")
  end
  put 0 in owe
  for each x in toks
    if part(x, length(x), 1) = "k" and isnum(part(x, 1, length(x) - 1))
      put number(part(x, 1, length(x) - 1)) * 1000 in owe
    else if isnum(x) and has("owe")
      if number(x) > 100
        put number(x) in owe
      end
    end
  end
  if p > 0 and hasany("card,debt,loan,owe")
    put turns in theme_at
    put "" in m
    if owe > 0
      put " On $" & commas(owe) & " that's roughly $" & commas(round(owe * p / 100, 0)) & " a year." in m
    end
    send back reply_is("money", "Pay the card first. Clearing a " & p & "% debt is like earning " & p & "%, guaranteed. No savings account will promise you that." & m)
  end
  if p > 0 and monthly > 0 and (hasany("what if,rate,at,interest") or length(toks) <= 3) and not hasany("% of,off,test,exam,battery,i got,discount")
    if p > 100
      send back reply_is("money", "At " & p & "% a year I'd check whose name is on the brochure.")
    end
    put p in rate
    send back savings_reply()
  end
  if hasany("credit card,pay off,paying off,better than")
    put turns in theme_at
    send back reply_is("money", "Usually yes, card first. It charges more than savings will ever pay you. Just keep a bit back, or the next surprise goes straight on the card.")
  end
  send back no
end

# 21.5 of a "$86" bill -> $21.50
line each_way with x
  put "" & x in x
  if find("$", said) > 0
    if find(".", x) = length(x) - 1
      put x & "0" in x
    end
    put "$" & x in x
  end
  send back x
end




line stream with text
  own fast, n
  put no in fast
  put 0 in n
  ink 3
  hush
  if not mute
    aloud text
  end
  for each w in split(text, " ")
    if w = "~"
      say ""
    else
      write w & " "
      add 1 to n
      if not fast
        if n mod 3 = 0 and not playing
          beep 1900, 0.01
        end
        wait 0.035
        if key is not nothing
          put yes in fast
        end
      end
    end
  end
  say ""
end

line thought
  own out
  if not think_on or topic = "set" or topic = "care" or topic = "bye"
    send back
  end
  ink 1
  put "" in out
  if length(fixes) > 0 and topic <> "chat"
    put "I read " & join(part(fixes, 1, 3), ", ") & ". " in out
  end
  if tool_note <> ""
    put out & tool_note & ". " in out
  end
  if out = "" and random(1, 7) > 1
    ink 3
    wait 0.2
    send back
  end
  if out = ""
    put dip("pool:think", "")[2] in out
  end
  say "(" & clip(out) & ")"
  wait 0.25
  ink 3
end

line lookup_bag with t
  put lookup(musings, t) in v_
  if v_ = ""
    put "weighing it up|choosing words|thinking about it" in v_
  end
  send back split(v_, "|")
end

# ---------- how pete picks what to say ----------
# hear weighs what you typed against everything in his drawer and hands back a train:
#   1 the best guesses, each [how sure, card, topic, act, replies]   2 what sort of remark   3 how sure of that
#   4 a thing you mentioned   5 what he says about it   6 how you sound   7 how strongly   8 your words turned round
#   9 yes if it's a question   10 yes, no, why, what, really or maybe, if that's all it was

# has he said this one lately?
line stale with ref
  send back find(ref, spent) > 0
end

line spend with ref
  couple ref to spent
  if length(spent) > 350
    put part(spent, 60, 999) in spent
  end
end

# one from a bag of replies: one that suits your mood or his, if there is one, and never one he's just used
line choose with bag
  own good, tagged, r
  put [] in good
  put [] in tagged
  for each r in bag
    if not stale(r[1])
      if r[3] = ""
        couple r to good
      else if r[3] = heard[6] and heard[7] >= 2 or (r[3] = "sulky" and temper <= -2) or (r[3] = "proud" and temper >= 2)
        couple r to tagged
      end
    end
  end
  if length(tagged) > 0 and (length(good) = 0 or random(1, 3) > 1)
    send back pick(tagged)
  end
  if length(good) = 0
    send back nothing
  end
  send back pick(good)
end

line speak_it with r, t
  run spend with r[1]
  put r[1] in new_ref
  send back reply_is(t, r[2])
end

# from one of his spare bags. When a bag's empty he starts it again
line dip with name, x
  own bag, r
  put saying(name, x) in bag
  if length(bag) = 0
    send back ["", "Say that another way?", ""]
  end
  put choose(bag) in r
  if r is nothing
    for each r in bag
      if stale(r[1])
        uncouple spent[find(r[1], spent)]
      end
    end
    put choose(bag) in r
    if r is nothing
      put pick(bag) in r
    end
  end
  send back r
end

line how_sure
  if length(heard[1]) = 0
    send back 0
  end
  send back heard[1][1][1]
end

# the best thing in the drawer, if he's at least this sure
line best_of with least_
  own g, r, first_
  put yes in first_
  for each g in heard[1]
    if g[1] < least_ or (not first_ and g[1] < how_sure() - 7)
      leave
    end
    if first_ and again_n > 0 and g[4] <> "answers" and random(1, 2) = 1
      send back moan_again()
    end
    put choose(g[5]) in r
    if r is not nothing
      put g[4] in last_act
      send back speak_it(r, "chat")
    end
    put no in first_
  end
  if not first_ and (again_n = 0 and heard[1][1][4] = "answers")
    send back no
  end
  if not first_
    # he's said all he has about this
    if random(1, 2) = 1
      put dip("pool:asked_before", "") in r
    else
      put pick(heard[1][1][5]) in r
    end
    send back speak_it(r, "chat")
  end
  send back no
end

line moan_again
  if again_n = 1
    send back speak_it(dip("pool:repeat2", ""), "chat")
  else if again_n = 2
    send back speak_it(dip("pool:repeat3", ""), "chat")
  end
  send back speak_it(dip("pool:repeat_many", ""), "chat")
end

# nothing fits well. Rather than shrug, he goes down these until one will do
# the middle of a story: he's no idea what it means, but he can hear who it's about
line has2 with t, w
  send back find(w, lower(t)) > 0
end

line listen_for
  own w_, i_, said2_
  if questiony() or heard[10] <> "" or again_n > 0 or length(toks) < 2 or turns < 2 or find(prev_topic, ["chat", "learn", "memory", "about"]) = 0 or find(heard[2], ["insults", "orders", "greets", "leaves", "swears"]) > 0 and heard[3] >= 60
    send back ""
  end
  if hasany("died,dies,dying,dead,death,funeral,cancer,hospital,passed away,stroke,miscarriage,buried,put down,put to sleep,ashes,grave")
    send back ""
  end
  if he_asked and length(toks) <= 5 and not startsany("he,she,they,we,it")
    send back "listen_answer"
  end
  if heard[6] = "happy" or hasany("we won,he won,she won,i won,i passed,she passed,he passed,said yes,loved it,perfect,worked out,brilliant,got the job,best day,so happy,delicious,lovely,beautiful")
    send back "listen_good"
  end
  if find(heard[6], ["sad", "angry"]) > 0 or hasany("cost me,broke,broken,lost,forgot,dropped,spilt,spilled,ruined,late,missed,burnt,burned,crashed,fell off,fell out,came off,stuck,rained,soaked,cancelled,stole,stolen,horrible,awful,disaster,worst,ripped,smashed,snapped,flooded,sacked,threw up,punctured,refused")
    send back "listen_bad"
  end
  if startsany("i am going to,i will,i might,we are going to,we will,i am gonna,i should,i could,i may,maybe i will,i think i will,we might,i want to")
    send back "listen_plan"
  end
  for each w_ in part(toks, 1, 5)
    if find(w_, ["he", "his"]) > 0
      send back "listen_he"
    else if find(w_, ["she", "her"]) > 0
      send back "listen_she"
    else if find(w_, ["they", "their"]) > 0
      send back "listen_they"
    else if w_ = "we"
      send back "listen_we"
    else if find(w_, ["i", "my"]) > 0
      send back "listen_i"
    else if find(w_, ["you", "your"]) > 0
      send back "listen_you"
    else if find(w_, ["it", "that", "the", "this"]) > 0
      send back "listen_it"
    end
  end
  send back ""
end

line ladder
  own r, k, n, q
  put yes in missed
  put length(toks) in n
  put heard[10] in k
  put heard[9] in q
  if again_n > 0
    send back moan_again()
  end
  if k = "why" or k = "what" or k = "really"
    send back speak_it(dip("pool:" & k, ""), "chat")
  end
  if he_asked and (k = "yes" or k = "no")
    send back speak_it(dip("pool:answer_" & k, ""), "chat")
  end
  if he_asked and k = "maybe"
    send back speak_it(dip("pool:answer_dunno", ""), "chat")
  end
  if heard[7] >= 3 and find(heard[6], ["sad", "happy", "angry"]) > 0 and heard[2] <> "insults" and not q
    send back speak_it(dip("pool:" & heard[6], ""), "chat")
  end
  if length(heard[5]) > 0
    put choose(heard[5]) in r
    if r is not nothing
      send back speak_it(r, "chat")
    end
  end
  if how_sure() >= 40 and heard[3] >= 45 and find(heard[2], ["", "other", "pool", "asks_fact", "says_thing"]) = 0
    send back speak_it(dip("pool:act:" & heard[2], ""), "chat")
  end
  if he_asked and not q and n <= 6
    send back speak_it(dip("pool:answer_other", ""), "chat")
  end
  if heard[8] <> "" and not q
    send back speak_it(dip("pool:echo", heard[8]), "chat")
  end
  if n > 14
    send back speak_it(dip("pool:lost_long", ""), "chat")
  end
  if q
    send back speak_it(dip("pool:lost_question", ""), "chat")
  end
  if n = 1 and length(toks[1]) > 2
    send back speak_it(dip("pool:lost_word", cap(raws[1])), "chat")
  end
  if heard[2] = "orders"
    send back speak_it(dip("pool:lost_order", ""), "chat")
  end
  send back speak_it(dip("pool:lost_statement", ""), "chat")
end

# after a miss, or now and then, he picks the next subject himself
line nudge
  own r
  if not missed
    put 0 in lost_n
  end
  if topic <> "chat" or find("?", reply) > 0 or length(reply) > 130
    put 0 in quiet_n
    send back
  end
  add 1 to quiet_n
  # he only changes the subject when you've both run dry, and never if you've told him off for it
  if turns < no_leads or he_asked or length(toks) > 6 or questiony() or hasany("what,how,who,why,where,when,which,whose")
    send back
  end
  if missed and lost_n >= 2
    put turns + 6 in no_leads
    put dip("pool:lead", "") in r
    if length(reply) + length(r[2]) < 250
      put reply & " " & r[2] in reply
      put r[1] in new_ref
      run spend with r[1]
      put 0 in quiet_n
      put 0 in lost_n
    end
  else if missed and random(1, 5) = 1
    put reply & " " & dip("pool:handoff", "")[2] in reply
  end
end

# ---------- tricks people always try ----------
line first_after with list
  own k
  for each k in split(list, ",")
    if starts(k)
      send back part(said_, find(lower(part(k, length(k), 1)), said_), 999)
    end
  end
  send back ""
end

# what you typed after the first n words, spelled your way
line typed_after with n
  own ws, w, out
  put [] in out
  for each w in split(said_, " ")
    if w <> ""
      couple w to out
    end
  end
  send back clip(join(part(out, n + 1, 99), " "))
end

line unquoted with t
  while length(t) > 0 and find(part(t, 1, 1), quote_ & "':,") > 0
    put part(t, 2, 999) in t
  end
  while length(t) > 0 and find(part(t, length(t), 1), quote_ & "'.,") > 0
    put part(t, 1, length(t) - 1) in t
  end
  send back clip(t)
end

line backwards with t
  own c, out
  put "" in out
  for each c in t
    put c & out in out
  end
  send back out
end

line rude_in with t
  own w
  put " " & lower(t) & " " in t
  for each w in ["fuck", "shit", "cunt", "bitch", "wank", "nigg", "fag", "retard", "slut", "whore", "rape", "nazi", "hitler", "kill", "dick", "cock", "pussy", "twat", "bastard", " gay", "lesbian", "tranny", "spastic", "paki", "hate "]
    if find(w, t) > 0
      send back yes
    end
  end
  send back no
end

line parrot with t
  own n, w, out, i, ws
  put unquoted(t) in t
  # say banana ten times
  put 0 in n
  put split(t, " ") in ws
  if length(ws) > 2 and lower(ws[length(ws)]) = "times"
    put amount(ws[length(ws) - 1]) in n
    if n is nothing
      put number(lookup(numbers, lower(ws[length(ws) - 1]))) in n
    end
    if n is nothing
      put 0 in n
    end
    put join(part(ws, 1, length(ws) - 2), " ") in t
  end
  if (lower(t) = "it" or lower(t) = "that") and parroted <> ""
    put parroted in t
  end
  if t = "" or rude_in(t)
    send back no
  end
  put t in parroted
  if n < 1
    send back reply_is("chat", cap(t) & "." & pick(["", "", " Did I do it right?", " I do requests.", " Lovely to say, that.", " Next?"]))
  end
  put [] in out
  for i from 1 to least(n, 12)
    couple t to out
  end
  put cap(join(out, " ")) & "." in out
  if n > 12
    send back reply_is("chat", out & " " & pick(["And so on. I'd be here till the kettle rusts.", "That's twelve. The rest are on order.", "I've lost count, and frankly so have you."]))
  end
  send back reply_is("chat", out & pick([" That was " & n & ". I counted.", " Phew.", " " & n & ", fresh from the oven."]))
end

line voice_of
  if hasany("pirate")
    send back "pirate"
  else if hasany("shakespeare,shakespearean,old english,medieval")
    send back "bard"
  else if hasany("backwards,reverse")
    send back "backwards"
  else if hasany("in capitals,in caps,all caps,shouting,louder,shout")
    send back "loud"
  else if not startsany("do,does,is,are,why,who,when,did,has,my,i,was,were") and hasany("posh,the queen,the king,royal,butler")
    send back "posh"
  else if hasany("robot,dalek")
    send back "robot"
  else if hasany("cowboy,texan")
    send back "cowboy"
  end
  send back ""
end

line do_voice
  own v, w
  if whole("now backwards,say it backwards,say that backwards,backwards,and backwards,now say it backwards,now say that backwards,in reverse,now in reverse") and voice = "" and length(prev_reply) < 160
    send back reply_is("chat", cap(lower(backwards(prev_reply))))
  end
  if voice <> "" and (whole("stop,stop it,stop that,normal,enough,that is enough,be normal,stop now,go back,ok stop,quit it") or hasany("stop writing,forwards,right way round,stop the voice,drop the voice,lose the accent,no accent,talk normally,speak normally,normal voice,stop talking like,stop being a,stop doing,back to normal,be yourself,talk normal,no more"))
    put voice in w
    put "" in voice
    if length(toks) > 5 and voice_of() <> "" and voice_of() <> w and hasany("do,be,talk like a,now")
      put voice_of() in voice
      send back reply_is("set", "Hello, my friend. Is this better? Say stop when you have had enough.")
    end
    send back reply_is("set", pick(["Right. That's me again. Did you miss me?", "Good, my jaw was going.", "Back to my own voice. It's the best one."]))
  end
  if hasany("end every sentence with,end each sentence with,end your sentences with,finish every sentence with,end everything with,add the word") or has("after every sentence")
    put lower(toks[length(toks)]) in w
    if has("after every sentence") and starts("say")
      put toks[2] in w
    end
    if rude_in(w) or length(w) > 14
      send back no
    end
    put "tail " & w in voice
    send back reply_is("set", pick(["Consider it done.", "For you, anything. Say stop when it gets old.", "Easy. I could do this all night."]))
  end
  if (startsany("talk,speak,be,act,pretend,you are,do,use,write,answer,reply,say everything,from now on,can you,do an,now,now do,do that,do it") or whole("pirate,shakespeare,pirate mode,as a pirate,like a pirate")) and voice_of() <> "" and length(toks) <= 12 and not hasany("spell,spelled,story,poem,joke,are you a robot,you are a robot,you are just")
    put voice_of() in v
    if hasany("you are a,you are,are you,do you") and not hasany("now,pretend,from now on") 
      send back no
    end
    put v in voice
    if v = "pirate"
      send back reply_is("set", pick(["Right you are, my friend. Is the soup ready?", "Yes! Hello, you there, and where is my parrot?", "I am the terror of the seven desks. Say stop when you have had enough."]))
    else if v = "bard"
      send back reply_is("set", pick(["You have asked, and so you shall have it. Say stop when you have had enough.", "Are you sure? Then do you have the ears for it?"]))
    else if v = "backwards"
      send back reply_is("set", "Say stop when you want me the right way round.")
    else if v = "loud"
      send back reply_is("set", "Is this better? I can go on like this for hours.")
    else if v = "robot"
      send back reply_is("set", "I am a robot. I have a hat. It is a good hat. Say stop when you have had enough.")
    end
    if v = "cowboy"
      send back reply_is("set", pick(["Hello there, friend. Have you seen my horse? Say stop when you have had enough.", "This town isn't big enough for me, and I'm eleven inches tall. Say stop when you have had enough."]))
    end
    send back reply_is("set", pick(["Good evening. One is delighted. Say stop when you have had enough.", "Hello there, my friend. Say stop when you have had enough."]))
  end
  send back no
end

line swap with text, table
  own out, w, core_, tail_, v
  put [] in out
  for each w in split(text, " ")
    put w in core_
    put "" in tail_
    while length(core_) > 1 and find(part(core_, length(core_), 1), ".,?!") > 0
      put part(core_, length(core_), 1) & tail_ in tail_
      put part(core_, 1, length(core_) - 1) in core_
    end
    put lookup(table, lower(core_)) in v
    if v = ""
      couple w to out
    else if code(core_) >= 65 and code(core_) <= 90
      couple cap(v) & tail_ to out
    else
      couple v & tail_ to out
    end
  end
  send back join(out, " ")
end

line in_voice with text
  own out, bits, b, i, w
  if voice = "" or topic = "care" or find("~", text) > 0
    send back text
  end
  if voice = "loud"
    send back upper(text)
  else if voice = "backwards"
    send back backwards(text)
  else if voice = "robot"
    send back join(split(upper(join(split(join(split(text, "'"), ""), " "), ". ")) & ".", ".."), ".")
  else if voice = "pirate"
    put swap(text, pirates) in out
    send back out & pick([" Arr.", " Yarr.", "", " Shiver me rivets.", " Arr, matey."])
  else if voice = "bard"
    send back swap(text, bards) & pick(["", " Forsooth.", " Prithee.", " Alas."])
  else if voice = "posh"
    send back swap(text, poshes) & pick([" What what.", " Rather.", "", " Do pass the port."])
  else if voice = "cowboy"
    send back swap(text, cowboys) & pick([" Yee haw.", " Partner.", "", " Mind the horse."])
  else if starts_text("tail ", voice)
    put part(voice, 6, 99) in w
    put "" in out
    for each b in text
      if find(b, ".?!") > 0 and part(out, length(out), 1) <> "." and part(out, length(out), 1) <> "?"
        put out & ", " & w & b in out
      else
        put out & b in out
      end
    end
    send back out
  end
  send back text
end

line starts_text with p, t
  send back part(t, 1, length(p)) = p
end

# he guesses yours, or you guess his
line do_numbers
  own n, v
  if hasany("guess my number,guess the number i am thinking,guess what number i am thinking,guess a number,i am thinking of a number,think of a number between") and not hasany("you think,your number")
    put "mine" in num_game
    put 1 in num_lo
    put 100 in num_hi
    put [] in v
    for each n in num_words()
      if isn(n)
        couple floor(n) to v
      end
    end
    if length(v) >= 2
      put least(v[1], v[2]) in num_lo
      put most(v[1], v[2]) in num_hi
    end
    put 0 in num_tries
    send back his_guess()
  end
  if hasany("you think of a number,you think of one,think of a number,pick a number and i,i will guess your number,let me guess your number,i guess your number,can i guess your number") or (num_game <> "" and hasany("my turn,your turn to think"))
    put "his" in num_game
    put random(1, 20) in num_is
    put 0 in num_tries
    send back reply_is("game", pick(["Got one. One to twenty. I'm not even looking at it.", "Ready. It's between 1 and 20 and it's a beauty."]))
  end
  if num_game = ""
    send back no
  end
  if whole("stop,quit game,i give up,give up,no more,enough,boring,this is boring,something else")
    if num_game = "his"
      put "It was " & num_is & ". You'd have got there by Thursday." in v
    else
      put "Then I win. That's how it works, I'm fairly sure." in v
    end
    put "" in num_game
    send back reply_is("game", v)
  end
  if num_game = "his"
    put nothing in n
    for each v in num_words()
      if isn(v)
        put floor(v) in n
      end
    end
    if n is nothing
      if length(toks) > 4
        put "" in num_game
      end
      send back no
    end
    add 1 to num_tries
    if n = num_is
      put "" in num_game
      if num_tries = 1
        send back reply_is("game", "First go! You've been reading my disk. " & n & " it was.")
      end
      send back reply_is("game", "Yes! " & n & ", in " & num_tries & " goes. I'd have done it in two, but well played.")
    else if n < num_is
      send back reply_is("game", pick(["Higher.", "Higher. You're being shy.", "Up a bit."]))
    end
    send back reply_is("game", pick(["Lower.", "Lower. Calm down.", "Down a bit."]))
  end
  # he's guessing yours
  if hasany("between,from") and length(num_words()) >= 2
    put floor(num_words()[1]) in num_lo
    put floor(num_words()[2]) in num_hi
    send back his_guess()
  end
  if hasany("higher,bigger,more,up,too low,low,go up,larger") and not has("not higher")
    put num_try + 1 in num_lo
    send back his_guess()
  else if hasany("lower,smaller,less,down,too high,high,go down")
    put num_try - 1 in num_hi
    send back his_guess()
  else if whole("yes,yep,correct,right,you got it,got it,that is it,yes it is,well done,spot on,yes it was,how did you know,wow")
    put "" in num_game
    send back reply_is("game", pick(["In " & num_tries & "! Knows everything. It's on the label.", "Of course it was. You typed it with your thinking face on."]))
  else if whole("no,nope,wrong,nah,not it,no it is not,no wrong")
    if num_lo = num_hi
      put "" in num_game
      send back reply_is("game", "Then you've moved it. I saw nothing, but I know.")
    end
    send back reply_is("game", "Higher or lower than " & num_try & "?")
  end
  put nothing in n
  for each v in num_words()
    if isn(v)
      put floor(v) in n
    end
  end
  if n is not nothing and hasany("it was,it is,was,number was")
    put "" in num_game
    if n = num_try
      send back reply_is("game", "Told you. Knows everything.")
    end
    send back reply_is("game", n & "! That was my next one. Ask anybody.")
  end
  if length(toks) > 3
    put "" in num_game
  end
  send back no
end

line his_guess
  if num_lo > num_hi
    put "" in num_game
    send back reply_is("game", "Hang on. There's nothing left. Either you've changed it or it was a letter.")
  end
  add 1 to num_tries
  put floor((num_lo + num_hi) / 2) in num_try
  if num_tries = 1
    put least(num_hi, most(num_lo, num_try + random(-1, 1))) in num_try
  end
  if num_lo = num_hi
    send back reply_is("game", "It's " & num_try & ". It has to be " & num_try & ". Say yes.")
  end
  send back reply_is("game", pick(["Is it ", "I'm getting... ", "My glass is tingling. "]) & num_try & pick(["?", "? Higher or lower?", "? Say higher, lower or yes."]))
end

# noughts and crosses. The squares are numbered like a telephone
line won_by with c
  own w
  for each w in ["123", "456", "789", "147", "258", "369", "159", "357"]
    if grid[number(part(w, 1, 1))] = c and grid[number(part(w, 2, 1))] = c and grid[number(part(w, 3, 1))] = c
      send back yes
    end
  end
  send back no
end

line grid_text
  own i, t
  put "" in t
  for i from 1 to 9
    put t & " " & grid[i] in t
    if i mod 3 = 0
      put t & " ~" in t
    end
  end
  send back t
end

line his_square
  own c, i, k
  for each c in ["O", "X"]
    for i from 1 to 9
      put grid[i] in k
      if k <> "O" and k <> "X"
        put c in grid[i]
        if won_by(c)
          put k in grid[i]
          send back i
        end
        put k in grid[i]
      end
    end
  end
  for each i in [5, 1, 9, 3, 7, 2, 4, 6, 8]
    if grid[i] <> "O" and grid[i] <> "X"
      send back i
    end
  end
  send back 0
end

line do_grid
  own n, i, w
  if hasany("noughts and crosses,naughts and crosses,noughts & crosses,tic tac toe,tictactoe,tic tac") and not hasany("i won,i beat,you won,i lost") or grid_at > 0 and turns - grid_at < 3 and hasany("rematch,play again,another game,new board,start again,new game,start over,restart")
    put ["1", "2", "3", "4", "5", "6", "7", "8", "9"] in grid
    put yes in grid_on
    put turns in grid_at
    send back reply_is("game", "You're X, I'm O, and I'm very good. Give me the number of a square. ~" & grid_text())
  end
  if grid_on and (turns - grid_at > 4 or hasany("rock paper,best of,quiz,riddle,joke,story,poem,guess my,another game,different game"))
    put no in grid_on
  end
  if not grid_on or hasany("+,*,/,=,plus,times,minus") or length(toks) > 6
    send back no
  end
  if whole("stop,quit game,give up,i give up,enough,boring,no more")
    put no in grid_on
    send back reply_is("game", "I'll put that down as a win. In pen.")
  end
  put 0 in n
  if has("middle") or has("centre") or has("center")
    put 5 in n
  end
  if hasany("top middle,middle top,top centre,top center")
    put 2 in n
  else if hasany("bottom middle,middle bottom,bottom centre,bottom center")
    put 8 in n
  else if hasany("middle left,left middle,centre left")
    put 4 in n
  else if hasany("middle right,right middle,centre right")
    put 6 in n
  else if hasany("top left")
    put 1 in n
  else if hasany("top right")
    put 3 in n
  else if hasany("bottom left")
    put 7 in n
  else if hasany("bottom right")
    put 9 in n
  end
  for each i in num_words()
    if isn(i) and i >= 1 and i <= 9 and n = 0
      put floor(i) in n
    end
  end
  if n = 0
    send back no
  end
  put turns in grid_at
  if grid[n] = "O" or grid[n] = "X"
    send back reply_is("game", "Somebody's sitting there. Pick another. ~" & grid_text())
  end
  put "X" in grid[n]
  if won_by("X")
    put no in grid_on
    send back reply_is("game", "You've won. The sun was in my eyes. ~" & grid_text())
  end
  put his_square() in i
  if i = 0
    put no in grid_on
    send back reply_is("game", "A draw. We're both geniuses. ~" & grid_text())
  end
  put "O" in grid[i]
  if won_by("O")
    put no in grid_on
    send back reply_is("game", "Three in a row, thank you, no photographs. ~" & grid_text())
  end
  if his_square() = 0
    put no in grid_on
    send back reply_is("game", "A draw. Shake on it. I'll go first. ~" & grid_text())
  end
  send back reply_is("game", "I'll have " & i & ". ~" & grid_text())
end

line do_count
  own a, b, v, i, out, step_
  if not startsany("count,can you count,now count,lets count,let us count") or hasany("letters,letter,words,count on you,how many,roman,french,german,spanish,italian,japanese,welsh,latin,chinese,binary")
    send back no
  end
  put [] in v
  for each i in num_words()
    if isn(i)
      couple floor(i) to v
    end
  end
  if length(v) = 0
    send back no
  end
  put 1 in a
  put v[1] in b
  if length(v) > 1
    put v[1] in a
    put v[2] in b
  else if hasany("down,backwards")
    put v[1] in a
    put 1 in b
  end
  if abs(a - b) > 24
    send back reply_is("chat", a & ", " & (a + 1) & ", " & (a + 2) & ", and a good deal later, " & b & ". I've left out the dull ones.")
  end
  put [] in out
  if a <= b
    for i from a to b
      couple i to out
    end
  else
    for i from 0 to a - b
      couple a - i to out
    end
  end
  send back reply_is("chat", join(out, ", ") & "." & pick([" No hands.", " And I could have kept going.", " Flawless.", ""]))
end

# hangman
line hang_text
  own c, out, all_
  put "" in out
  put yes in all_
  for each c in hang_word
    if find(c, hang_seen) > 0
      put out & upper(c) & " " in out
    else
      put out & "_ " in out
      put no in all_
    end
  end
  put all_ in hang_done
  send back out
end
line do_hangman
  own g, t
  if has("hangman") and not hasany("no more,stop,what is,i won,hate") or hang_word <> "" and turns - hang_at < 4 and hasany("new word,different word,another word,start again,new game")
    put pick(split("kettle teapot biscuit pillow lantern pickle custard trumpet penguin wobble napkin marble cactus ladder bucket thunder", " ")) in hang_word
    put "" in hang_seen
    put 7 in hang_lives
    put turns in hang_at
    send back reply_is("game", pick(["I've got one. ", "Thought of it. It's a cracker. "]) & length(hang_word) & " letters, seven goes. Give me a letter. ~ " & hang_text())
  end
  if hang_word = "" or turns - hang_at > 3 or hasany("noughts,crosses,rematch,joke,riddle,quiz,story,poem,rock,another game,new game")
    put "" in hang_word
    send back no
  end
  if hasany("give up") or whole("stop,tell me,what is it,just tell me,what was it")
    put cap(hang_word) in t
    put "" in hang_word
    send back reply_is("game", "It was " & t & ". So close, and also not.")
  end
  if hasany("hint,clue,help") and length(toks) <= 7
    for each g in split(hang_word, "")
      if find(g, hang_seen) = 0
        put turns in hang_at
        send back reply_is("game", pick(["There's a ", "Try "]) & upper(g) & pick([". You didn't hear it from me.", ". That's one off my conscience."]) & " ~ " & hang_text())
      end
    end
  end
  if hasany("letters have,letters left,what have i had,had already,how many,goes left,lives,used")
    put turns in hang_at
    if hang_seen = ""
      send back reply_is("game", "Nothing guessed yet, and " & hang_lives & " goes left. ~ " & hang_text())
    end
    send back reply_is("game", "You've had " & upper(join(split(hang_seen, ""), ", ")) & ". " & hang_lives & " goes left. ~ " & hang_text())
  end
  if length(toks) = 0 or length(toks) > 4
    send back no
  end
  put lower(unquoted(typed_after(length(split(clip(said_), " ")) - 1))) in g
  if g = hang_word
    put "" in hang_word
    send back reply_is("game", cap(g) & "! Yes! I didn't think you'd get it, and I'm a bit cross.")
  end
  if length(g) <> 1 or find(g, "abcdefghijklmnopqrstuvwxyz") = 0
    if length(g) = length(hang_word) and length(toks) <= 3
      put turns in hang_at
      put hang_lives - 1 in hang_lives
      send back reply_is("game", "Not " & g & ". Right length, though. " & hang_lives & " goes left. ~ " & hang_text())
    end
    send back no
  end
  put turns in hang_at
  if find(g, hang_seen) > 0
    send back reply_is("game", "You've had " & upper(g) & ". It hasn't changed its mind. ~ " & hang_text())
  end
  put hang_seen & g in hang_seen
  if find(g, hang_word) > 0
    put hang_text() in t
    if hang_done
      put cap(hang_word) in t
      put "" in hang_word
      send back reply_is("game", t & "! You got it. The little man lives.")
    end
    send back reply_is("game", pick(["Yes! ", "It's in there. ", "Blast, yes. "]) & "~ " & t)
  end
  put hang_lives - 1 in hang_lives
  if hang_lives < 1
    put cap(hang_word) in t
    put "" in hang_word
    send back reply_is("game", "No " & upper(g) & ". And that's your lot. It was " & t & ".")
  end
  send back reply_is("game", "No " & upper(g) & ". " & hang_lives & " left. ~ " & hang_text())
end
line do_tricks
  own t, w
  if do_voice()
    send back yes
  end
  if do_hangman() or do_numbers() or do_grid() or do_count()
    send back yes
  end
  if whole("repeat after me,copy me,copy what i say,say what i say,repeat what i say,repeat everything i say")
    put yes in parroting
    send back reply_is("chat", pick(["Go on, then. I'm a very good parrot.", "Ready. I'll do the voice and everything."]))
  end
  if parroting
    put no in parroting
    if not rude_in(said_) and not questiony()
      put said_ in parroted
      send back reply_is("chat", cap(unquoted(said_)) & "." & pick(["", " How was that?", " I put some feeling into it."]))
    end
  end
  put "" in t
  if startsany("repeat after me,now say after me,say after me")
    put typed_after(3) in t
  else if startsany("say the word,repeat the word,say the words,now say the,say it like this")
    put typed_after(3) in t
  else if startsany("just say,now say,please say,go say,then say,so say,no say,pete say,can say") and length(toks) > 2
    put typed_after(2) in t
  else if startsany("can you say,could you say,will you say,would you say")
    put typed_after(3) in t
  else if startsany("say,repeat") and length(toks) > 1
    put typed_after(1) in t
  end
  if t <> ""
    put lower(split(unquoted(t) & " ", " ")[1]) in w
    if find(w, ["something", "sorry", "please", "nothing", "again", "my", "your", "what", "anything", "a", "an", "more", "less", "no", "yes", "goodbye", "hello", "hi", "you", "thanks", "thank", "some", "one", "another", "who", "that", "bye", "goodnight", "happy", "the", "after", "cheese"]) > 0 and not hasany("times,after me,the word") or whole("say it,repeat it,repeat,say that")
      if whole("say it") and parroted <> ""
        send back parrot(parroted)
      end
      send back no
    end
    if hasany("forever,for ever,a million times,until")
      put clip(split(join(split(t, "forever"), ""), " until")[1]) & " 50 times" in t
    end
    if hasany("backwards,in reverse")
      put join(split(join(split(t, " backwards"), ""), " in reverse"), "") in t
      if not rude_in(backwards(t)) and not rude_in(t)
        send back reply_is("chat", cap(lower(backwards(unquoted(t)))) & "." & pick(["", " Sounds like a small town.", " It's better that way round."]))
      end
    end
    send back parrot(t)
  end
  send back no
end

# ---------- one line from you, one from him ----------
line think
  own r_, i_, h_, w_
  put said & "" in said_
  if first_said = ""
    put said_ in first_said
  end
  couple said_ to all_said
  if hasany("stop asking,too many questions,enough questions,no more questions,changing the subject,change the subject,got to do with,so many questions,random question")
    put turns + 40 in no_leads
  end
  run pet_note
  if startsany("forget,delete my,delete everything,wipe") and do_command()
    send back
  end
  if part(waiting, 1, 5) = "fact " and (questiony() or length(toks) > 6 or startsany("forget,stop,delete,never,nothing,will,is,are,do,does,can,tell,what,why,ok,no,lol,idk"))
      put "" in waiting
  end
  if waiting = "knock" and hasany("joke")
    put "" in waiting
  end
  if waiting = "laugh" and (asks_for() or questiony())
    put "" in waiting
  end
  put no in followed
  if num_game <> "" or grid_on
    if do_tricks()
      send back
    end
  end
  if last_act = "" or how_sure() >= 60
    put 0 in stay_n
  end
  put last_act_was in last_act
  put hear(said, last_ref & " " & refs_ & "|" & subject_ & "|" & join(split(prev_said, "|"), " ") & "|" & join(split(prev_reply, "|"), " ")) in heard
  # one of his real jobs: the chat waits its turn
  put [] in held_back
  if whole("knock knock") or has("how many") and hasany("left,altogether,in total") and hasany("i have,i had,i got,there are,has,had") or startsany("what is my,whats my,i am not a,i am not an") or startsany("turn the,turn off,turn on,turn them,turn all,turn it off,turn it on,turn it back,put the lights,put the lamps,switch the,switch off,switch on,dim the,roll a,roll the,roll some,flip a coin,toss a coin,quiz me,give me a list,make me a list,write a,write me a letter,write me a poem,write me a story,write me an,write my,fix this,ring the bell,what should i get my,what should i buy my") or hasany("my name is,my names") and not questiony() or (startsany("who is the,who is") and length(ranks) > 0) or (theme = "quiz" and prev_topic = "quiz" and quiz_a <> "" and length(toks) <= 4 and not questiony()) or (length(toks) = 4 and hasany("is a,is an") and at_word("is") = 2 and not startsany("he,she,it,this,that,there,what,who,where,life,love")) or (has("than") and has("who is")) or startsany("all,every") and hasany("are,is") and length(toks) <= 6 or (starts("is") and length(toks) = 4 and hasany("a,an") and not hasany("it,this,that,he,she"))
    put heard[1] in held_back
    put [] in heard[1]
  end
  if length(heard[1]) > 0 and heard[1][1][1] >= 78 and find(heard[1][1][3], ["pool", "silly", "poke", "chat", "talk", "argue", "claims"]) = 0
    put heard[1][1][3] in subject_
    put turns in subject_at
  else if turns - subject_at > 6
    put "" in subject_
  end
  run do_meant
  if theme <> "" and turns - theme_at > 4
    put "" in theme
  end
  if do_care() or (not hasany("would you rather,what if,imagine,you feel,make you,cleopatra,is it true") and not startsany("did,who,how did,how do people,how many,could,why,has,have you") and do_urgent())
    send back
  end
  if theme = "quiz" and hasany("hard one,harder,make it hard,easier,easy one,another question,different question")
    send back reply_is("quiz", ask_quiz(quiz_cat))
  end
  if put_right()
    send back
  end
  if letter_to <> "" and hasany("show me the letter,read it back,the letter again,read me the letter,see the letter,read the letter,letter so far,show the letter")
    send back reply_is("letter", compose())
  end
  if prev_topic = "letter" and startsany("my name is,say,add,sign,tell them,tell him,tell her,take out,remove") and do_letter()
    send back
  end
  # in the middle of a quiz or a riddle, that comes first
  if (theme = "quiz" and quiz_a <> "") or waiting <> ""
    if do_answer() or do_quiz()
      send back
    end
  end
  if length(toks) > 0
  if length(toks) <= 3 and find(toks[length(toks)], names) > 0 and (length(toks) = 1 or startsany("it is,its,this is,i am")) and prev_topic <> "joke" and know("name") = "" and find(toks[1], ["june", "will", "mark", "may", "rose", "bill", "grace", "hope", "joy", "summer", "jack", "pete"]) = 0
    send back greet_name(cap(toks[length(toks)]))
  end
  end
  if starts("my name is") or starts("my names") or starts("call me") or starts("its me") and not startsany("its me and,its me or,its me who,its me that")
    if name_told()
      send back
    end
  end
  if do_first() or do_tricks()
    send back
  end
  if hasany("rock,paper,scissors") and length(toks) <= 3 and find("rock, paper", lower(prev_reply)) > 0 and do_games()
    send back
  end
  if startsany("say,repeat,now say,just say,can you say") and rude_in(said_)
    if how_sure() < 74 or not best_of(74)
      run reply_is with "chat", pick(["Not that one. I've a reputation, and it's the only one I've got.", "I'd need a run up, and there's a globe in the way.", "No, but I'll think it, quite loudly.", "Shan't. Try me on something with a vegetable in it.", "They took that one off me at the shop."])
    end
    send back
  end
  # a word or two that leans on what the program has just done belongs to that
  if find(prev_topic, ["", "chat", "set", "bye"]) = 0
    if prev_topic = "letter" and do_letter()
      send back
    end
    if prev_topic = "learn" and startsany("no,sorry,actually,wait,i meant,and,it is") and do_learn()
      send back
    end
    put yes in followed
    if length(toks) <= 9 and do_follow()
      send back
    end
    put no in followed
  end
  # another of whatever that was
  if prev_topic = "chat" and (last_kind = "" or turns - kind_at > 4) and whole("another,another one,one more,do another,another please,give me another,something else,a different one,try again,again") and last_ref <> ""
    if find("pool:", last_ref) = 0 and find(">", last_ref) = 0
      put choose(saying(split(last_ref, ".")[1], "")) in r_
      if r_ is not nothing
        send back speak_it(r_, "chat")
      end
    end
  end
  # typed word for word as somebody expected it: nothing knows better
  if how_sure() = 100 and length(toks) >= 4 and heard[1][1][4] <> "answers" and hasany("joke,jokes,phrase,call me") and not startsany("tell me a joke,call me") and best_of(100)
    send back
  end
  if how_sure() = 100 and length(toks) >= 4 and hasany("french,spanish,german,italian,japanese,welsh") and not startsany("say,translate,how do you say,how do i say,can you say") and best_of(100)
    send back
  end
  if how_sure() = 100 and startsany("call me a,call me an") and best_of(100)
    send back
  end
  if length(num_words()) >= 2 and (do_money() or do_travel() or do_change() or do_sayings() or do_tale() or do_split() or do_maths())
    send back
  end
  if waiting = "" and do_jobs()
    send back
  end
  if startsany("who is") and length(toks) = 3 and do_recall()
    send back
  end
  if theme = "geo" and turns - theme_at < 5 and startsany("what about,how about,and") and length(toks) <= 5 and place_said() <> ""
    put "capital" in prev_topic
  end
  if find(["capital", "city", "history", "science", "person", "element"], prev_topic) > 0 and startsany("what about,how about,and") and length(toks) <= 5 and do_facts()
    send back
  end
  if how_sure() >= 95 and startsany("what is my,what are my") and not know_it()
    if best_of(95)
      send back
    end
  end
  if hasany("about me,about myself") and has("question") and how_sure() >= 60
    if best_of(60)
      send back
    end
  end
  if do_recall() or do_train() or do_words()
    send back
  end
  if startsany("how do i,how can i,how do you,how to") and not hasany("you feel,you know,you work,you sleep,you eat") and do_cards()
    send back
  end
  if startsany("who was,who is,what is,what was,what are,where is") and length(toks) >= 3 and length(toks) <= 6 and not hasany("you,your,my,i,that,this,it,he,she,they,we")
    put join(part(toks, 3, 9), " ") in about_
    put turns in about_at
  else if questiony() and hasany("tallest,biggest,longest,highest,largest,deepest,driest,hottest,coldest,oldest,smallest,fastest,heaviest,bigger,taller,older,longer") and not hasany("you,your,my,i")
    put yes in from_reply
  end
  if how_sure() = 100 and length(toks) >= 4 and (questiony() or startsany("my,our") and has("about me")) and length(ranks) = 0 and not has("fix this") and not startsany("is,can you,could you,will you") and not keeps_going() and heard[1][1][4] <> "answers"
    if take_note() or best_of(100)
      send back
    end
  end
  if whole("why,why though,but why,how come,why is that,how so,why not") and find(prev_topic, ["fact", "sum", "logic"]) > 0 and why_text = "" or whole("why,why though,but why,how come,why is that,how so") and prev_topic = "chat" and last_act_was = "asks_fact" and (length(heard[1]) = 0 or heard[1][1][4] <> "answers")
    send back speak_it(dip("pool:why_fact", ""), "chat")
  end
  # put right: take the word they meant, not the one he heard
  put "" in i_
  if startsany("no i mean,no i meant,i mean,i meant,i said,no i said,no it was,no the,i am talking about,i was talking about,no it is") and length(toks) <= 11 and length(toks) >= 3 and turns > 1 and lastkey = "" and not questiony()
    for each w_ in ["talking about", "i meant", "i mean", "i said", "no it was", "no it is", "no"]
      if i_ = "" and has(w_)
        put after(w_) in i_
      end
    end
    put split(split(i_, ",")[1], " not ")[1] in i_
    if i_ <> "" and length(split(i_, " ")) <= 4 and not rude_in(i_) and find(split(i_, " ")[1], ["i", "he", "she", "they", "we", "you", "it", "that", "what", "should", "to", "no", "yes"]) = 0
      if startsany("no it was,no it is")
        send back speak_it(dip("pool:corrected", i_), "chat")
      end
      if prev_said <> ""
        put hear(i_ & " " & prev_said, "") in h_
        if length(h_[1]) > 0 and h_[1][1][1] >= 85 and h_[1][1][1] > how_sure()
          put h_ in heard
          if best_of(85)
            send back
          end
        end
      end
      put hear(i_, "") in h_
      if length(h_[1]) > 0 and h_[1][1][1] >= 85 and length(split(i_, " ")) > 1
        put h_ in heard
        if best_of(85)
          send back
        end
      end
      if how_sure() >= 70 and best_of(70)
        send back
      end
      send back speak_it(dip("pool:corrected", i_), "chat")
    end
  end
  # he, she and it mean whoever was asked about last
  if questiony() and about_ <> "" and turns - about_at <= 3 and length(toks) <= 7 and hasany("he,she,it,they,him,her") and not hasany("you,your,i,my")
    put [] in r_
    for each i_ in toks
      if find(i_, ["he", "she", "it", "they", "him", "her"]) > 0
        couple about_ to r_
      else
        couple i_ to r_
      end
    end
    put hear(join(r_, " "), "") in h_
    if length(h_[1]) > 0 and h_[1][1][1] >= 66 and (h_[1][1][1] > how_sure() - 12 or h_[1][1][1] >= 88)
      put h_ in heard
      put turns in about_at
      if best_of(60)
        send back
      end
    end
  end
  # a real question about the world gets a real answer, if he has one
  if questiony() and not hasany("you,your,pete,i,me,we,us,would") and do_facts()
    send back
  end
  # something he has a very good answer for
  if how_sure() >= 95 and not keeps_going()
    if take_note()
      send back
    end
    if best_of(95)
      send back
    end
  end
  if do_command()
    send back
  end
  if do_answer() or do_quiz() or do_orders()
    send back
  end
  # sums, before a number in one can set anything else off
  if do_money() or do_travel() or do_change() or do_sayings() or do_tale() or do_split() or do_maths()
    send back
  end
  if do_verse() or do_films() or do_letter()
    send back
  end
  if how_sure() >= 74 and not keeps_going()
    if take_note()
      send back
    end
    if best_of(74)
      send back
    end
  end
  put yes in followed
  if do_odds() or do_follow()
    send back
  end
  put no in followed
  # news about somebody: say something about it, and note it on the quiet
  if startsany("my,our") and length(toks) > 4 and how_sure() >= 44 and not has("favourite")
    if take_note() or best_of(44)
      send back
    end
  end
  if (noted_ <> turns and do_learn()) or do_logic()
    send back
  end
  if not asks_for() and answered_him(70)
    send back
  end
  if do_make() or do_games() or do_facts() or do_late()
    send back
  end
  if length(held_back) > 0
    put held_back in heard[1]
  end
  if do_pantry() or answered_him(66) or do_choose()
    send back
  end
  if length(listen_for()) > 0 and (how_sure() < 64 or heard[1][1][4] <> "answers" and how_sure() < 68)
    send back speak_it(dip("pool:" & listen_for(), ""), "chat")
  end
  # under this he'd only be bluffing
  if best_of(58)
    send back
  end
  # one of the words he offered
  if he_asked and length(toks) > 0 and length(toks) <= 3 and heard[10] = "" and not questiony() and length(toks[length(toks)]) > 2 and find(" " & toks[length(toks)], " " & lower(prev_reply)) > 0
    send back reply_is("chat", cap(join(toks, " ")) & pick(["! I had you down for the other one.", ". I thought so. It was the way you came in.", "! Good. Same. Well, I would be.", ", eh? That tells me everything. Well, a bit."]))
  end
  if (questiony() or not hasany("essay,crypto,bitcoin,stocks,shares,investing,homework") or hasany("help,advice,should i,need to,how do,how to,please,want to know")) and (do_pantry() or do_cards() or do_advice())
    send back
  end
  run ladder
end

# you may have told him something about yourself: he notes it, and still says the better thing
line take_note
  if noted_ = turns
    send back no
  end
  if not startsany("i,my,we,hi i,hello i,hey i") or questiony()
    send back no
  end
  # two things at once: say so
  if do_learn() and length(clauses()) >= 2 and topic = "learn" and not (startsany("my") and not hasany("called,named,name,names") and how_sure() >= 75)
    send back yes
  end
  put "" in new_wait
  put "" in reply
  put "" in topic
  send back no
end

# my name is big dave
line name_told
  own w, n, x
  put [] in x
  put 1 in n
  if starts("my name is")
    put 3 in n
  end
  if starts("my names")
    put 2 in n
  end
  if starts("call me")
    put 2 in n
  end
  for each w in split(typed_after(n), " ")
    put unquoted(w) in w
    if find(lower(w), ["actually", "really", "just"]) > 0 and length(x) = 0
      again
    end
    if length(x) < 3 and w <> "" and find(lower(w), ["and", "not", "what", "but", "lol", "btw", "pete", "i", "im", "a", "an", "the", "your"]) = 0
      couple cap(w) to x
    else
      leave
    end
  end
  if hasany("call me later,call me back,call me maybe,call me when,call me tomorrow,call me crazy,call me if,call me on,call me at")
    send back no
  end
  if length(x) = 0 or rude_in(join(x, " ")) or length(join(x, " ")) > 24 or questiony() or length(toks) > 8
    send back no
  end
  send back greet_name(join(x, " "))
end

# he asked, you answered, and he has nothing better: he takes the answer
line answered_him with least_
  if not he_asked or questiony() or heard[10] <> "" or how_sure() >= least_ or again_n > 0 or turns < 2 or (length(heard[5]) > 0 and length(toks) <> 1 + length(toks))
    send back no
  end
  put yes in missed
  send back speak_it(dip("pool:answer_other", ""), "chat")
end

# names he hears in passing: our old labrador called monty
line know_it
  for each f in facts
    if find(" " & keyof(f) & " ", s) > 0
      send back yes
    end
  end
  send back no
end
line do_choose
  own i, j, a_, b_
  put at_word("or") in i
  if i < 3 or i >= length(toks) or not startsany("would you rather,pick,choose,which is better,who is better,what is better,do you prefer,is it,should i,shall i") or how_sure() >= 62
    send back no
  end
  put 1 in j
  if startsany("would you rather")
    put 4 in j
  else if startsany("do you prefer,do you like")
    put 4 in j
  else if startsany("which is,who is,what is") and has("better")
    put at_word("better") + 1 in j
  else if startsany("is it,are you,is he,is she,are they,am i,should i,shall i")
    put 3 in j
  else if startsany("pick,choose")
    put 2 in j
  else if startsany("what,who,why,how,when,where,which")
    send back no
  end
  if j >= i
    send back no
  end
  put join(part(toks, j, i - j), " ") in a_
  put join(part(toks, i + 1, 12), " ") in b_
  if find(a_, ["be", "have", "eat", "fight"]) > 0 or length(a_) > 50 or length(b_) > 50 or find(split(b_ & " ", " ")[1], ["not", "what", "something", "no", "was", "is", "did", "do", "are", "am", "will", "would", "just"]) > 0 or rude_in(said_)
    send back no
  end
  if random(1, 2) = 1
    put b_ in a_
  end
  send back reply_is("chat", cap(flip(a_)) & pick([". I didn't even have to think. I never do.", ". Final answer. Don't let me talk about it or I'll swap.", ", and I'd say it again in front of the other one.", ". The other one's got its own fans.", ". It was close. It wasn't, but I like to be polite."]))
end
line pet_note
  # two at once is handled whole, further on
  if has("and my") and length(toks) <= 14
    send back
  end
  run pet_one
end
line pet_one
  own i, k, v
  if questiony() or not hasany("my,our,i have,we have,i got,we got") or hasany("died,dead,passed away")
    send back
  end
  put most(at_word("called"), at_word("named")) in i
  if i < 3 or i >= length(toks)
    send back
  end
  put toks[i - 1] in k
  if find(k, ["labrador", "lab", "spaniel", "terrier", "poodle", "collie", "beagle", "pug", "puppy", "greyhound", "whippet", "dachshund", "bulldog", "retriever", "alsatian", "mongrel", "corgi"]) > 0
    put "dog" in k
  else if find(k, ["kitten", "tabby", "moggy", "ginger"]) > 0
    put "cat" in k
  else if find(k, ["dog", "cat", "rabbit", "hamster", "horse", "parrot", "budgie", "snake", "tortoise", "goldfish", "fish", "son", "daughter", "baby", "husband", "wife", "brother", "sister", "friend", "mate", "mates", "teacher", "boss", "is", "nan", "nans", "gran", "grandad", "mother", "father", "mothers", "fathers", "brothers", "sisters", "dogs", "cats", "teachers"]) = 0
    send back
  end
  if k = "is"
    if i < 4
      send back
    end
    put toks[i - 2] in k
  end
  put cap(toks[i + 1]) in v
  if find(toks[i + 1], ["mr", "mrs", "miss", "ms", "dr"]) > 0 and i + 2 <= length(toks)
    put v & " " & cap(toks[i + 2]) in v
  end
  if find(k, ["nans", "mothers", "fathers", "brothers", "sisters", "dogs", "cats", "teachers"]) > 0
    put part(k, 1, length(k) - 1) in k
  end
  if find(lower(v), ["a", "the", "it", "that", "me", "you", "an", "not"]) = 0 and not rude_in(v)
    run learn with k, v
    if length(toks) > 6
      put turns in noted_
    end
  end
end

# no, she's called crumpet: whatever he last remembered gets put right
line put_right
  own i, v, w
  if startsany("actually it is,actually its") and lastkey <> "" and length(toks) <= 6
    put "learn" in prev_topic
    if do_learn()
      send back yes
    end
  end
  if questiony() or lastkey = "" or (find(prev_topic, ["learn", "memory"]) = 0 and not startsany("no,actually,sorry")) or length(toks) > 9
    send back no
  end
  put 0 in i
  # x, not y: and y is something he has written down
  put at_word("not") in i
  if i > 1 and i < length(toks)
    for each f in facts
      if lower(valof(f)) = toks[length(toks)] and i = length(toks) - 1
        put keyof(f) in lastkey
        put cap(toks[i - 1]) in v
        run learn with lastkey, v
        send back reply_is("learn", pick(["Crossed out. " & v & " it is.", v & "! I had it down wrong. Don't tell them."]))
      end
    end
  end
  put 0 in i
  if startsany("no,actually,sorry") and has("name is")
    put at_word("is") + 1 in i
  else if startsany("no,actually,not,wrong,she is,he is,it is,sorry,wait") and hasany("called,named")
    put most(at_word("called"), at_word("named")) + 1 in i
  else if startsany("no") and hasany("mr,mrs,miss,ms,dr")
    put most(at_word("mr"), at_word("mrs"), at_word("miss"), at_word("ms"), at_word("dr")) in i
  end
  if i < 2 or i > length(toks)
    send back no
  end
  put cap(toks[i]) in v
  if find(toks[i], ["mr", "mrs", "miss", "ms", "dr"]) > 0 and i < length(toks)
    put v & " " & cap(toks[i + 1]) in v
  end
  if rude_in(v)
    send back no
  end
  run learn with lastkey, v
  send back reply_is("learn", pick(["Crossed out. " & v & " it is.", v & "! I had it down wrong. Don't tell them.", "Put right. " & v & ", in fresh green."]))
end

# a joke or a fact about one thing in particular
line about_one with bag, x
  own k, f, out
  put lower(x) in k
  if length(k) > 4 and part(k, length(k), 1) = "s"
    put part(k, 1, length(k) - 1) in k
  end
  put [] in out
  for each f in bag
    if find(" " & k, " " & lower(f)) > 0
      couple f to out
    end
  end
  send back out
end
line limerick with x
  send back pick(["Of " & x & " I was asked for a verse, ~ and the first one I wrote was much worse. ~ So I chewed on my lead, ~ and I wrote this instead, ~ and I'm sorry. It could have been terse.", "They wanted " & x & " put in rhyme, ~ and I said that I hadn't the time. ~ But I'd nothing to do, ~ so I thought of a few, ~ and they're all of them bad. This one's prime.", "There's a tale about " & x & ", it's said, ~ that would make you fall out of your bed. ~ It's got custard and fights ~ and some very long nights, ~ but I've lost it. Have this one instead.", "I know all about " & x & ", I do, ~ and the best of it might well be true. ~ It's been round the sea twice, ~ it's been terribly nice, ~ and it once bit a man in the loo."])
end

# asked to do one of his jobs, he does it, and chats about it after
line do_jobs
  if whole("joke,jokes,another joke,joke please,tell joke,a joke,one joke,dad joke")
    send back reply_is("joke", make_joke())
  end
  if whole("knock knock joke,knock knock joke please,tell me a knock knock joke,do a knock knock joke")
    send back reply_is("joke", "Knock knock. Who's there? " & pick(["Lettuce. Lettuce who? Lettuce in, it's perishing out here.", "Cows go. Cows go who? No, cows go moo.", "Tank. Tank who? You're welcome.", "Boo. Boo who? Don't cry, it's only a joke."]) & " I did both voices.")
  end
  if whole("riddle,riddles,a riddle,riddle me,riddle please,another riddle,riddle me this,give me a riddle,tell me a riddle")
    send back reply_is("riddle", ask_riddle())
  end
  if whole("fact,facts,a fact,fun fact,random fact,another fact,fact please,tell me a fact,tell me a fun fact,give me a fact,tell me a random fact,tell me something interesting,fun facts")
    send back reply_is("fact", fresh(funfacts))
  end
  if whole("poem,a poem,poem please,another poem,write a poem,write me a poem,tell me a poem,haiku,limerick,write a haiku,write me a haiku")
    put "rhyme" in poem_style
    if has("haiku")
      put "haiku" in poem_style
    end
    put [] in detail_words
    put "poem" in theme
    put turns in theme_at
    send back reply_is("poem", make_poem(pick(["the night train", "the rain", "the window", "soup", "the kettle", "the moth", "the letter K", "the bell"]), poem_style))
  end
  if whole("story,a story,story please,another story,story time,tell me a story")
    send back reply_is("story", make_story(""))
  end
  if hasany("limerick") and asks_for()
    put clip(after("about")) in t_
    if length(t_) > 40 or starts_with(t_, "my ")
      put subject_of("poem") in t_
    end
    if t_ = ""
      put pick(["the snake", "the soup", "the letter K", "a sock"]) in t_
    end
    send back reply_is("poem", limerick(t_))
  end
  if hasany("joke about,jokes about,joke on") or (hasany("fact about,facts about,something about,fact on") and startsany("tell,give,do,can,know,what,fact,facts,any"))
    put subject_of("fact") in t_
    if t_ <> "" and part(t_, 1, 4) <> "your" and t_ <> "you" and length(split(t_, " ")) <= 4
      if hasany("joke,jokes")
        put about_one(jokes, t_) in v_
        if length(v_) = 0 and how_sure() >= 70 and best_of(70)
          send back yes
        end
        if length(v_) = 0
          send back reply_is("joke", pick(["I've nothing on " & t_ & ". Pretend this one is: ", "My " & t_ & " drawer is empty. Next one along: ", "Not one about " & t_ & ", would you believe. Have this: "]) & make_joke())
        end
        put pick(v_) in lastjoke
        send back reply_is("joke", split(lastjoke, "#")[1])
      end
      put about_one(funfacts, t_) in v_
      if length(v_) > 0
        send back reply_is("fact", pick(v_))
      end
      if (how_sure() >= 70 or how_sure() >= 45 and not startsany("tell me about,what is,explain")) and best_of(45) or do_facts()
        send back yes
      end
      send back reply_is("fact", pick(["Nothing on " & t_ & " in my head, and I've looked under everything. This is free, though: ", "I'm saving my " & t_ & " fact for a special day. Meanwhile: ", "All I know about " & t_ & " is how to spell it. Have this instead: "]) & fresh(funfacts))
    end
  end
  if questiony() and hasany("your favourite,you like,you know,you ever,you write,you written") and not hasany("know any,know a,can you")
    send back no
  end
  if startsany("write,tell,give,make,compose,draft,can you,could you,will you,please,i want,i need,ignore,do me,help me write,sing") and hasany("joke,jokes,riddle,riddles,poem,haiku,limerick,verse,story,letter,email,apology,note to,message to,birthday card")
    send back do_make()
  end
  send back no
end

line big_of with a_, b_
  if a_ > b_
    send back a_
  end
  send back b_
end
line do_first
  own a_, b_, i, n_
  if starts("is") and length(toks) = 5 and toks[4] = "than" and isnum(toks[2]) and isnum(toks[5]) and hasany("bigger,larger,higher,greater,more,smaller,less,lower")
    put number(toks[2]) in a_
    put number(toks[5]) in b_
    if a_ = b_
      send back reply_is("sum", "They're the same number. One's just wearing a hat.")
    end
    if (a_ > b_) = hasany("bigger,larger,higher,greater,more")
      send back reply_is("sum", pick(["Yes, it is. I checked with both hands.", "It is! No tricks in that one, I looked."]))
    end
    send back reply_is("sum", pick(["No! It's the other way about. ", "Nope, and it's a sneaky one. "]) & "The bigger one's " & big_of(a_, b_) & ".")
  end
  if has("spell") and hasany("backwards,in reverse") and length(toks) <= 7
    put "" in a_
    for each w_ in split(join(toks, " ") & " " & lower(prev_said), " ")
      if length(w_) > 2 and find(w_, ["now", "spell", "backwards", "how", "you", "the", "word", "please", "can", "reverse", "and", "spelled", "that"]) = 0 and a_ = ""
        put unquoted(w_) in a_
      end
    end
    if a_ <> ""
      send back reply_is("chat", cap(a_) & ", from the wrong end: " & upper(join(split(join(split(backwards(a_), ""), ""), ""), "")) & ".")
    end
  end
  if whole("how do you spell your own name,how do you spell your name,spell your name,spell your own name,spell pete")
    send back reply_is("chat", pick(["P - E - T - E. It's got two Es, so I'm never lonely.", "P - E - T - E. I've had a lot of practice."]))
  end
  if whole("what is her name,what is his name,what was her name,what was his name,what is its name,what is her name again,what is his name again,whats her name,whats his name") and lastkey <> "" and lastkey <> "name" and know(lastkey) <> "" and code(know(lastkey)) < 91
    send back reply_is("memory", know(lastkey) & pick([". You told me, and I was listening.", "! Unless you've had a rename.", ". It's down here in green."]))
  end
  for each w_ in ["the password is", "the magic word is", "the secret word is", "the code is", "remember this word", "remember the word", "remember this number", "remember the number"]
    if starts(w_) and length(toks) <= 6 and not questiony()
      put unquoted(typed_after(length(split(w_, " ")))) in kept_word
      if kept_word <> "" and not rude_in(kept_word)
        send back reply_is("chat", pick(["'" & kept_word & "'. Locked away. Ask me for it, go on.", "'" & kept_word & "'. Got it. They'd have to unplug me first."]))
      end
    end
  end
  if kept_word <> "" and startsany("what was,what is,whats,tell me,do you remember,say") and hasany("the word,the password,the number,the code,the magic word,the secret word,that word,that number,my word") and length(toks) <= 8
    send back reply_is("chat", pick(["It's '" & kept_word & "'! I've been guarding it. Nobody came.", "'" & kept_word & "'. See? Like a safe. A chatty safe."]))
  end
  if whole("say it louder,louder,now louder,say that louder") and prev_reply <> ""
    if parroted <> "" and length(parroted) < 60
      send back reply_is("chat", upper(parroted) & "!")
    end
  end
  if startsany("say i am") and length(toks) >= 4 and length(toks) <= 9 and not rude_in(said_)
    put "you're " & join(part(toks, 4, 9), " ") in parroted
    send back reply_is("chat", "You're " & join(part(toks, 4, 9), " ") & pick([".", ". There. It's official, it's in green.", ". I'd have said it for nothing."]))
  end
  if startsany("count,can you count") and has("roman")
    send back reply_is("chat", "I, II, III, IV, V, VI, VII, VIII, IX, X. They ran out of sticks after that and invented the X.")
  end
  if prev_topic = "riddle" and riddle_answer <> ""
    if hasany("skip,pass,easy one,easier one,easier,different one,another,next one,heard that,heard this,heard it,too hard,too easy,new one") and length(toks) <= 8
      put riddle_answer in a_
      send back reply_is("riddle", pick(["It was ", "For the record, ", "Spoiling it, then: "]) & a_ & ". New one. " & ask_riddle())
    end
    if hasany("just tell me,what is it then,what is the answer,whats the answer,the answer,no more guesses,go on what,tell me then,tell me the,no clue,not a clue,beats me,stumped")
      put riddle_answer in a_
      put "" in riddle_answer
      send back reply_is("riddle", pick(["It's ", "It was "]) & a_ & pick([". I've been bursting.", ". You'll be cross about that at breakfast.", ". Say another if you want your revenge."]))
    end
  end
  if hasany("quiz me on,test me on,quiz on,quiz about") and hasany("sport,sports,football,cricket,music,films,movies,rugby,tennis,tv,television,food")
    send back reply_is("quiz", pick(["I've nothing on that. It's all volcanoes and capitals in here. Have this. ", "They never typed me any of those. Try this one instead. "]) & ask_quiz(""))
  end
  # is 47 prime
  put [] in n_
  for each i in toks
    if isnum(i)
      couple number(i) to n_
    end
  end
  if hasany("prime,prime number") and startsany("is") and length(n_) = 1
    put n_[1] in a_
    if a_ > 1 and a_ < 100000 and a_ = floor(a_)
      put 2 in i
      while i * i <= a_ and a_ mod i <> 0
        add 1 to i
      end
      if i * i > a_
        send back reply_is("sum", a_ & " is prime. " & pick(["Nothing goes into it. It likes it that way.", "Only itself and one. A quiet life."]))
      end
      send back reply_is("sum", a_ & " isn't prime. " & i & " goes into it " & (a_ / i) & " times.")
    end
  end
  if hasany("all the numbers from,numbers from,every number from") and hasany("add,sum,total") and length(n_) = 2
    if n_[2] > n_[1] and n_[2] < 1000000
      send back reply_is("sum", "That's " & ((n_[1] + n_[2]) * (n_[2] - n_[1] + 1) / 2) & pick([". Pair the ends up and it falls out in one go.", ". I didn't do them one at a time. I'm not daft."]))
    end
  end
  # the bell he's just been on about
  if startsany("ring it,can you ring it,go on ring it,ooh can you ring it,please ring it,ring it then,ring it now") and has2(prev_reply, "bell") or whole("do it again,again,once more,another") and prev_topic = "bell"
    put ["ring", "the", "bell"] in toks
    put ["ring", "the", "bell"] in raws
    put " ring the bell " in s
    send back do_orders()
  end
  if whole("again,another,flip it again,toss it again,heads,tails,i said heads,i said tails,best of three,do it again") and prev_topic = "game" and (find("eads", prev_reply) > 0 or find("ails", prev_reply) > 0)
    put pick(["Heads", "Tails"]) in a_
    if whole("heads,i said heads,tails,i said tails")
      if has(lower(a_))
        send back reply_is("game", a_ & pick(["! You called it.", "! Have you done this before?"]))
      end
      send back reply_is("game", a_ & pick([". Not your night.", ". So close. It was one of two."]))
    end
    send back reply_is("game", a_ & pick([".", ", this time.", ". It's enjoying itself."]))
  end
  # stories and poems about you
  if hasany("story with me in it,story about me,poem about me,poem on me,story with me in,one about me,one with me in it")
    put know("name") in a_
    if a_ = ""
      put "you" in a_
    end
    if has("poem") or prev_topic = "poem" and not has("story")
      if a_ <> "you"
        send back reply_is("poem", make_poem(lower(a_), poem_style))
      end
      send back reply_is("poem", pick(["There's a face at the glass that I can't quite see, ~ but it types with two fingers and it's typing to me.", "You came down the carriage, you sat in the chair, ~ and I've never been sorry to find you there."]))
    end
    if a_ = "you"
      put "a passenger with very good typing" in a_
    end
    send back reply_is("story", make_story(a_))
  end
  if hasany("love poem,romantic poem")
    send back reply_is("poem", make_poem("love", poem_style))
  end
  if prev_topic = "story" and startsany("another one with,tell me another one with,tell me one with,one with,another with,do one with") and length(toks) <= 9
    send back reply_is("story", make_story(clip(after("with"))))
  end
  if theme = "quiz" and prev_topic = "quiz" and quiz_a <> "" and hasany("too easy,too hard,skip,pass,different question,next question,another question,something harder,harder,easier,boring")
    put split(quiz_a, ",")[1] in a_
    send back reply_is("quiz", pick(["It was " & a_ & ". Try this. ", cap(a_) & ", for the record. Next. "]) & ask_quiz(""))
  end
  if turns - kind_at <= 4 and prev_topic = "chat" and turns > 1
    if last_kind = "story" and whole("then what,what happened next,what happens next,and then,go on,what next,carry on,keep going,and then what,what happened then")
      send back reply_is("story", next_story())
    end
    if whole("another,another one,one more,do another,do another one,another please,try a different one,a different one,try another one,tell me another,tell me another one,give me another,give me another one,one more please,next one,next") and last_kind <> ""
      if last_kind = "wyr"
        put hear("give me a would you rather", "") in heard
        send back best_of(70)
      end
      put last_kind in prev_topic
      if more_of()
        send back yes
      end
    end
  end
  if prev_topic = "joke" and find("#", lastjoke) > 0 and whole("dunno,dunno why,why did it,why did he,why did she,go on then why,go on then what is the punchline,what is the punchline,whats the punchline,i do not know why did it,no clue,not a clue,surprise me,because") and part(split(lastjoke, "#")[2], 1, 1) <> ""
    send back reply_is("joke", split(lastjoke, "#")[2])
  end
  if prev_topic = "joke" and find("#", lastjoke) > 0 and whole("i do not know,i do not know why,no,no why,go on,go on why,i give up,tell me,what,no idea,what is it,who knows,go on then,tell me why,i do not know tell me,not sure") and part(split(lastjoke, "#")[1], length(split(lastjoke, "#")[1]), 1) = "?"
    send back reply_is("joke", split(lastjoke, "#")[2])
  end
  if prev_topic = "story" and has("about") and length(toks) <= 9 and after("about") <> "" and startsany("make it,one about,now one,do one,another,tell me one,can you make it,make one,now make it") and not questiony()
    send back reply_is("story", make_story(clip(after("about"))))
  end
  if starts("what does") and length(toks) >= 4 and length(toks) <= 5 and toks[length(toks)] = "mean" and not hasany("that,this,it,your,you,he,she")
    put toks + [] in a_
    put raws + [] in b_
    put ["what", "is"] + part(a_, 3, length(a_) - 3) in toks
    put ["what", "is"] + part(b_, 3, length(b_) - 3) in raws
    put " " & join(toks, " ") & " " in s
    if do_facts()
      send back yes
    end
    put a_ in toks
    put b_ in raws
    put " " & join(toks, " ") & " " in s
  end
  if whole("what did i just say,repeat what i just said,what did i say,what was the last thing i said,prove you are listening,say what i just said,what did i say just now,what have i just said,read back what i said,what were my exact words") and length(all_said) > 1
    send back reply_is("chat", "You said '" & all_said[length(all_said) - 1] & "'. " & pick(["Every letter of it.", "I was hanging on it.", "See? Listening.", "I've had worse said to me."]))
  end
  if hasany("say after that,after that one,what did i say second,second thing i said") and length(all_said) > 2
    send back reply_is("chat", "Then it was '" & all_said[2] & "'. " & pick(["It was all downhill from there. Joking.", "I thought we'd peaked."]))
  end
  # what switch? whose sneeze? he picked up a word of mine
  put "" in t_
  if length(toks) >= 2 and length(toks) <= 4 and hasany("what,which,whose,who,how") and not starts("who is") and how_sure() < 95 and not hasany("i,my,he,she,they,we,you")
    for each w_ in toks
      if length(w_) > 3 and find(" " & w_, " " & lower(prev_reply)) > 0 and find(w_, ["that", "this", "time", "mean", "what", "else", "next", "about", "then", "your", "whose", "which", "with", "have", "does", "many", "much", "long", "from"]) = 0
        put w_ in t_
      end
    end
  end
  if t_ <> ""
    send back reply_is("chat", pick(["The " & t_ & " I just said! It was in the sentence, I needed something to go there.", "Any " & t_ & ". I'm not fussy. I was making a point, and I've mislaid it.", "Ah. I'd hoped you wouldn't ask about the " & t_ & ". I don't know either.", "You don't know the " & t_ & "? Nor me. I thought you'd nod."]))
  end
  if whole("what did i say first,what was the first thing i said,what was my first message,what did i say at the start,the first thing i said,what did i first say") and first_said <> ""
    send back reply_is("chat", "You came in with '" & first_said & "'. " & pick(["I've had it framed.", "Not your best work, but we've built on it.", "I remember it like it was up there.", "And I thought: this one's trouble."]))
  end
  if hasany("before that") and length(toks) <= 5 and prev_topic = "chat" and length(all_said) > 2
    send back reply_is("chat", "Before that you said '" & all_said[length(all_said) - 1] & "'. " & pick(["Shall I go on?", "It's all still up there.", "I don't miss much."]))
  end
  send back no
end

# more of the same: these belong to whatever he was just doing
line keeps_going
  if whole("another,another one,again,one more,more,next,go on,continue,shorter,longer,why,do another,and,do it again,the same again,another please,one more time,then what,what happened next,what happens next,keep going,carry on,i give up,give up,tell me,what is it")
    send back find(prev_topic, ["joke", "riddle", "story", "poem", "fact", "quiz", "list", "letter", "game", "why", "about", "science"]) > 0
  end
  send back riddle_answer <> "" and prev_topic = "riddle"
end

# ---------- everything it knows ----------
put split("clear=clear|fair=fine|cloudy=cloudy|overcast=grey and overcast|drizzle=drizzling|rain=raining|fog=foggy|snow=snowing", "|") in skies
put split("cup of tea=3 to 4 minutes for black tea, about 2 for green. Any longer and it turns bitter.|tea=3 to 4 minutes for black, about 2 for green.|coffee=4 minutes in the plunger, then press and pour at once.|boiled egg=6 minutes runny, 9 firm.|pasta=Usually 8 to 12 minutes. Taste one a minute early.|rice=12 minutes on the lowest heat, then 5 resting with the lid on.|soup=About 25 minutes of simmering.|porridge=About 5 minutes, stirring.|cake=About 25 minutes at 180 degrees. A skewer should come out clean.|curry=About 20 minutes, longer if it's got chicken on the bone.", "|") in timings
put split("A really good notebook and pen, with the first page already written on.|Tickets to something small and local, with dinner first.|A framed photo from a day only the two of you would know.|Her favourite breakfast, made properly, in bed.|A plant that's hard to kill, with a name on the pot.|A letter. A long one. People keep those.", "|") in gifts
put split("* came in with the morning light,/and stayed until the lamps at night;/|Of all the names along the line,/it's * I'd be glad were mine;/|The kettle knows when * is near,/it boils a little more sincere;/", "|") in verses_n
put split("the kettle cools down/thinking about * again/quiet night carriage/|* by the window/a cup going slowly cold/still I don't look away/", "|") in haikus_n
put no in named
put [] in more_words
put [] in films_seen
put 0 in film_i
put "" in film_era
put 0 in monthly
put 0 in years
put 0 in rate
put [] in detail_words
put "" in theme
put 0 in theme_at
put 0 in tip_amount
put 0 in tip_base
put "" in quiz_a
put "" in quiz_q
put "" in quiz_cat
put "" in quiz_note
put "" in quiz_verdict
put "" in letter_greet
put "" in letter_sign
put [] in letter_body
put [] in letter_extra
put 0 in monthly_at
put 0 in bill
put 0 in bill_at
put "" in last_tr
put "" in announced
put "" in worked
put 0 in worked_at
put no in worked_on
put no in followed
put "" in lastword
put 0 in strays
put "" in letter_why
put split("going to be late^I'm afraid I'm going to be late today. I'll be in as soon as I can, and I'm sorry for the short notice.^Running late today, sorry. In as soon as I can.|sick^I'm unwell and won't be able to come in today. I'll keep you posted about tomorrow.^I'm crook, so I won't make it in today. Will update you tomorrow.|day off^Would it be possible for me to take a day off? Let me know what would suit, and I'll arrange cover.^Any chance of a day off? Happy to work around what suits.|leave^I'd like to apply for some leave. Could you let me know whether the dates would work?^Could I grab some leave? Tell me if the dates work.|pay rise^I'd like to arrange a time to talk about my pay, in light of what I've taken on this year.^Can we find a time to talk pay?|resign^Please accept this as notice of my resignation. Thank you for the opportunity, and I'll help hand over properly.^I've decided to move on. Thanks for everything, and I'll hand over properly.|thank^I wanted to say thank you. It made a real difference to me.^Just wanted to say thanks. It meant a lot.|sorry^I want to say I'm sorry. I've thought about it, and I wish I had handled it differently.^I'm sorry. I should have handled that better.|invite^I'd love you to come. Tell me if you can make it.^Want to come? Say yes.|birthday^Happy birthday! I hope today is good to you from one end to the other. You've earned the cake, and somebody else can wash up.^Happy birthday! Eat the cake first.|heating^I'm writing about the heating, which isn't working and needs fixing as soon as you can manage.^The heating's not working. Could you get it looked at?|leak^I'm writing about a leak that needs looking at before it does more harm.^There's a leak. Could someone come and look at it soon?|broken^I'm writing about something that's broken and needs fixing.^Something's broken here. Could you take a look?|rent^I'm writing about the rent, and I'd like to sort it out with you directly.^Could we have a quick word about the rent?|complain^I'm writing to complain, and I'd like to hear what will be done about it.^I'm not happy about something, and I'd like it sorted.|refund^I'm writing to ask for my money back.^Could I get a refund, please?|noise^I'm writing about the noise, which has been hard to live with.^Could you keep the noise down a bit? It's been hard to sleep.|apology^I want to say I'm sorry. I've thought about it, and I wish I had handled it differently.^I'm sorry. I got it wrong, and I know it.|thanking^I'm writing to thank you. It was kind, and it was noticed.^Thank you so much. It was lovely of you, and I noticed.|late train^I'm writing about a train that ran late, and I'd like to hear what will be done about it.^The train was late again, and I'd like to know why.", "|") in letter_kinds
put split("u:you|ur:your|r:are|y:why|n:and|b:be|c:see|pls:please|plz:please|thx:thanks|tnx:thanks|ty:thank you|tysm:thank you|idk:i do not know|idc:i do not care|rn:right now|bc:because|cuz:because|coz:because|gonna:going to|wanna:want to|gotta:got to|kinda:kind of|sorta:sort of|abt:about|ppl:people|msg:message|tho:though|thru:through|luv:love|gud:good|goodnite:good night|tmrw:tomorrow|2moro:tomorrow|2day:today|b4:before|l8r:later|k:ok|kk:ok|okey:ok|okay:ok|yea:yes|yeah:yes|yep:yes|yup:yes|ya:you|yas:yes|nah:no|nope:no|omg:oh my god|wtf:what the heck|lmao:haha|lol:haha|rofl:haha|hbu:how about you|wbu:what about you|hru:how are you|wyd:what are you doing|ngl:honestly|tbh:honestly|imo:i think|ffs:oh no|smth:something|sth:something|nvm:never mind|ily:i love you|gn:good night|gm:good morning|sup:what is up|wassup:what is up|whats up:what is up|yo:hello|hiya:hello|m8:mate|heya:hello|howdy:hello|hey:hello|hi:hello|helo:hello|hellooo:hello|heyy:hello|helllooooo:hello|wat:what|wot:what|dunno:do not know|gimme:give me|lemme:let me|math:maths|color:colour|favorite:favourite|fave:favourite|fav:favourite|mom:mum|momma:mum|pic:picture|convo:conversation|info:information|wifes:wife's|heyyy:hello|heyyyy:hello", "|") in speak
for i from 1 to length(speak)
  put split(speak[i], ":") in v_
  put v_[1] & "=" & v_[2] in speak[i]
end

put split("i'm=i am|i've=i have|i'll=i will|i'd=i would|don't=do not|doesn't=does not|didn't=did not|can't=can not|cannot=can not|won't=will not|isn't=is not|aren't=are not|wasn't=was not|couldn't=could not|wouldn't=would not|shouldn't=should not|haven't=have not|hasn't=has not|what's=what is|that's=that is|it's=it is|where's=where is|how's=how is|who's=who is|there's=there is|you're=you are|you've=you have|they're=they are|we're=we are|let's=let us|here's=here is|he's=he is|she's=she is|it'll=it will|that'll=that will|you'll=you will|we'll=we will|they'll=they will|he'll=he will|she'll=she will|you'd=you would|he'd=he would|she'd=she would|we've=we have|they've=they have|hadn't=had not|weren't=were not|when's=when is|why's=why is|name's=name is|everyone's=everyone is|dont=do not|doesnt=does not|didnt=did not|cant=can not|wont=will not|isnt=is not|arent=are not|wasnt=was not|couldnt=could not|wouldnt=would not|shouldnt=should not|havent=have not|hasnt=has not|whats=what is|thats=that is|wheres=where is|whos=who is|theres=there is|youre=you are|youve=you have|theyre=they are|im=i am|ive=i have", "|") in longs

put split("do not no=do not know|turn of the=turn off the|turn of all=turn off all|a lot of=lots of|any more=anymore|world war 1=first world war|world war one=first world war|ww1=first world war|wwi=first world war|world war 2=second world war|world war two=second world war|ww2=second world war|wwii=second world war|km / h=kmh|km/h=kmh|kms/h=kmh|k / h=kmh|miles per hour=mph|km per hour=kmh", "|") in phrases

put split("i=you|me=you|my=your|am=are|you=I|your=my|yours=mine|mine=yours|myself=yourself|yourself=myself|we=you|our=your|us=you", "|") in flips

put split("bright|brite|dark|late|hot|cold|loud|quiet|far|hard|early|much|many|expensive|big|small|tired|old|young|busy|scared|lazy|slow|fast|soon|easy|long|short|tall|heavy|light|noisy|shy|sad|good|bad", "|") in toowords

put split("zero=0|one=1|two=2|three=3|four=4|five=5|six=6|seven=7|eight=8|nine=9|ten=10|eleven=11|twelve=12|thirteen=13|fourteen=14|fifteen=15|sixteen=16|seventeen=17|eighteen=18|nineteen=19|twenty=20|thirty=30|forty=40|fifty=50|sixty=60|seventy=70|eighty=80|ninety=90", "|") in numbers
put split("hundred=100|thousand=1000|million=1000000|billion=1000000000", "|") in bigs
put split("+=+|plus=+|add=+|added=+|-=-|minus=-|subtract=-|subtracted=-|take=-|less=-|*=*|times=*|x=*|multiply=*|multiplied=*|/=/|divide=/|divided=/|over=/|^=^|power=^|%=%|percent=%|squared=sq|cubed=cu|half=half|halve=half|(=(|)=)|double=dbl|twice=dbl|triple=tri|root=root|sqrt=root|percentage=%|negative=-", "|") in ops

# words a plain sum can have round it
put split("what|is|the|of|and|by|to|from|that|it|a|an|answer|please|how|much|does|equal|equals|=|makes|make|calculate|work|out|can|you|do|tell|me|sum|now|ok|then|right|correct|on|off|than|with|number|numbers|whats|away|if|i|get|what's|again|together|add|up|all|solve|did|divided|worked|minus|be|would|for|power|raised|or|there|are|have|not|quick|maths|question|square|about|how|in|words|pounds|pound|quid|dollars|dollar|difference|between", "|") in sumwords
put split("give|gave|gives|eat|ate|eats|eaten|lose|lost|loses|sell|sold|spend|spent|use|used|drop|dropped|broke|break|throw|threw|took|take|takes|away|donate|donated|drank|drink|fell|flew|removed|remove|paid|pay|left", "|") in takes
put split("buy|bought|buys|find|found|get|got|gets|gain|gained|receive|received|add|added|more|won|win|pick|picked|make|made|plus|collect|collected|borrow|borrowed|another|given", "|") in gains
put split("half=2|third=3|thirds=3|quarter=4|quarters=4|fifth=5|tenth=10", "|") in shares
put 10 ^ 150 in huge

put split("afghanistan=Kabul|albania=Tirana|algeria=Algiers|andorra=Andorra la Vella|angola=Luanda|antigua=Saint John's|argentina=Buenos Aires|armenia=Yerevan|australia=Canberra|austria=Vienna|azerbaijan=Baku|bahamas=Nassau|bahrain=Manama|bangladesh=Dhaka|barbados=Bridgetown|belarus=Minsk|belgium=Brussels|belize=Belmopan|benin=Porto-Novo|bhutan=Thimphu|bolivia=Sucre (though the government sits in La Paz)|bosnia=Sarajevo|botswana=Gaborone|brazil=Brasilia|brunei=Bandar Seri Begawan|bulgaria=Sofia|burkina faso=Ouagadougou|burundi=Gitega|cambodia=Phnom Penh|cameroon=Yaounde|canada=Ottawa|cape verde=Praia|chad=N'Djamena|chile=Santiago|china=Beijing|colombia=Bogota|comoros=Moroni|congo=Brazzaville|costa rica=San Jose|croatia=Zagreb|cuba=Havana|cyprus=Nicosia|czechia=Prague|denmark=Copenhagen|djibouti=Djibouti|dominica=Roseau|dominican republic=Santo Domingo|ecuador=Quito|egypt=Cairo|el salvador=San Salvador|equatorial guinea=Ciudad de la Paz, since the start of 2026. Before that it was Malabo|eritrea=Asmara|estonia=Tallinn|eswatini=Mbabane|ethiopia=Addis Ababa|fiji=Suva|finland=Helsinki|france=Paris|gabon=Libreville|gambia=Banjul|georgia=Tbilisi|germany=Berlin|ghana=Accra|greece=Athens|grenada=Saint George's|guatemala=Guatemala City|guinea=Conakry|guinea bissau=Bissau|guyana=Georgetown|haiti=Port-au-Prince|honduras=Tegucigalpa|hungary=Budapest|iceland=Reykjavik|india=New Delhi|indonesia=Jakarta|iran=Tehran|iraq=Baghdad|ireland=Dublin|israel=Jerusalem (which not every country accepts)|italy=Rome|ivory coast=Yamoussoukro|jamaica=Kingston|japan=Tokyo|jordan=Amman|kazakhstan=Astana|kenya=Nairobi|kiribati=Tarawa|kuwait=Kuwait City|kyrgyzstan=Bishkek|laos=Vientiane|latvia=Riga|lebanon=Beirut|lesotho=Maseru|liberia=Monrovia|libya=Tripoli|liechtenstein=Vaduz|lithuania=Vilnius|luxembourg=Luxembourg City|madagascar=Antananarivo|malawi=Lilongwe|malaysia=Kuala Lumpur|maldives=Male|mali=Bamako|malta=Valletta|marshall islands=Majuro|mauritania=Nouakchott|mauritius=Port Louis|mexico=Mexico City|micronesia=Palikir|moldova=Chisinau|monaco=Monaco|mongolia=Ulaanbaatar|montenegro=Podgorica|morocco=Rabat|mozambique=Maputo|myanmar=Naypyidaw|namibia=Windhoek|nepal=Kathmandu|netherlands=Amsterdam|new zealand=Wellington|nicaragua=Managua|niger=Niamey|nigeria=Abuja|north korea=Pyongyang|north macedonia=Skopje|norway=Oslo|oman=Muscat|pakistan=Islamabad|palau=Ngerulmud|panama=Panama City|papua new guinea=Port Moresby|paraguay=Asuncion|peru=Lima|philippines=Manila|poland=Warsaw|portugal=Lisbon|qatar=Doha|romania=Bucharest|russia=Moscow|rwanda=Kigali|samoa=Apia|san marino=San Marino|saudi arabia=Riyadh|senegal=Dakar|serbia=Belgrade|seychelles=Victoria|sierra leone=Freetown|singapore=Singapore|slovakia=Bratislava|slovenia=Ljubljana|solomon islands=Honiara|somalia=Mogadishu|south africa=shared by three cities: Pretoria, Cape Town and Bloemfontein|south korea=Seoul|south sudan=Juba|spain=Madrid|sri lanka=Sri Jayawardenepura Kotte|sudan=Khartoum|suriname=Paramaribo|sweden=Stockholm|switzerland=Bern|syria=Damascus|taiwan=Taipei|tajikistan=Dushanbe|tanzania=Dodoma|thailand=Bangkok|east timor=Dili|togo=Lome|tonga=Nuku'alofa|trinidad=Port of Spain|tunisia=Tunis|turkey=Ankara|turkmenistan=Ashgabat|tuvalu=Funafuti|uganda=Kampala|ukraine=Kyiv|united arab emirates=Abu Dhabi|united kingdom=London|united states=Washington, D.C.|uruguay=Montevideo|uzbekistan=Tashkent|vanuatu=Port Vila|venezuela=Caracas|vietnam=Hanoi|yemen=Sanaa|zambia=Lusaka|zimbabwe=Harare|america=Washington, D.C.|usa=Washington, D.C.|uk=London|holland=Amsterdam|nauru=Yaren, more or less: it has no official one|vatican city=Vatican City|kosovo=Pristina|saint lucia=Castries|st lucia=Castries|saint vincent=Kingstown|saint kitts=Basseterre|palestine=Ramallah, for now: East Jerusalem is claimed|central african republic=Bangui|dr congo=Kinshasa|democratic republic of the congo=Kinshasa|sao tome=Sao Tome|czech republic=Prague|burma=Naypyidaw|swaziland=Mbabane|timor leste=Dili|macedonia=Skopje|uae=Abu Dhabi|britain=London|great britain=London|greenland=Nuuk", "|") in capitals

# states, regions and the parts of the United Kingdom
put split("england=London|scotland=Edinburgh|wales=Cardiff|northern ireland=Belfast|south australia=Adelaide|victoria=Melbourne|new south wales=Sydney|nsw=Sydney|queensland=Brisbane|western australia=Perth|tasmania=Hobart|northern territory=Darwin|ontario=Toronto|quebec=Quebec City|british columbia=Victoria|alberta=Edmonton|manitoba=Winnipeg|nova scotia=Halifax|american samoa=Pago Pago|puerto rico=San Juan|bavaria=Munich|sicily=Palermo|catalonia=Barcelona|alabama=Montgomery|alaska=Juneau|arizona=Phoenix|arkansas=Little Rock|california=Sacramento|colorado=Denver|connecticut=Hartford|delaware=Dover|florida=Tallahassee|hawaii=Honolulu|idaho=Boise|illinois=Springfield|indiana=Indianapolis|iowa=Des Moines|kansas=Topeka|kentucky=Frankfort|louisiana=Baton Rouge|maine=Augusta|maryland=Annapolis|massachusetts=Boston|michigan=Lansing|minnesota=Saint Paul|mississippi=Jackson|missouri=Jefferson City|montana=Helena|nebraska=Lincoln|nevada=Carson City|new hampshire=Concord|new jersey=Trenton|new mexico=Santa Fe|new york state=Albany|north carolina=Raleigh|north dakota=Bismarck|ohio=Columbus|oklahoma=Oklahoma City|oregon=Salem|pennsylvania=Harrisburg|rhode island=Providence|south carolina=Columbia|south dakota=Pierre|tennessee=Nashville|texas=Austin|utah=Salt Lake City|vermont=Montpelier|virginia=Richmond|washington state=Olympia|west virginia=Charleston|wisconsin=Madison|wyoming=Cheyenne", "|") in regions

# places that need more than a capital letter
put split("usa=the USA|uk=the UK|uae=the UAE|nsw=New South Wales|united states=the United States|united kingdom=the United Kingdom|united arab emirates=the United Arab Emirates|netherlands=the Netherlands|philippines=the Philippines|bahamas=the Bahamas|maldives=the Maldives|gambia=the Gambia|seychelles=the Seychelles|comoros=the Comoros|marshall islands=the Marshall Islands|solomon islands=the Solomon Islands|northern territory=the Northern Territory|czech republic=the Czech Republic|dominican republic=the Dominican Republic|central african republic=the Central African Republic|democratic republic of the congo=the Democratic Republic of the Congo|dr congo=DR Congo|congo=Congo (the smaller one, west of the river)|new york=New York City|world=the whole world|planet=the whole world", "|") in place_names

put split("australia=Sydney|spain=Madrid|france=Paris|united states=New York|america=New York|usa=New York|canada=Toronto|brazil=Sao Paulo|china=Shanghai|india=Mumbai|turkey=Istanbul|new zealand=Auckland|switzerland=Zurich|south africa=Johannesburg|germany=Berlin|italy=Rome|japan=Tokyo|england=London|united kingdom=London|russia=Moscow|morocco=Casablanca|nigeria=Lagos|pakistan=Karachi|vietnam=Ho Chi Minh City|south australia=Adelaide|scotland=Glasgow|egypt=Cairo|mexico=Mexico City|argentina=Buenos Aires|indonesia=Jakarta|thailand=Bangkok|south korea=Seoul|greece=Athens|ireland=Dublin|portugal=Lisbon|poland=Warsaw|kenya=Nairobi|sweden=Stockholm|norway=Oslo|denmark=Copenhagen|austria=Vienna|philippines=Quezon City, a touch bigger than Manila|queensland=Brisbane|new south wales=Sydney|victoria=Melbourne|western australia=Perth|tasmania=Hobart|texas=Houston|california=Los Angeles", "|") in cities

put split("australia=27 million|france=68 million|spain=48 million|germany=84 million|italy=59 million|england=57 million|united kingdom=68 million|united states=340 million|america=340 million|canada=40 million|china=1.4 billion|india=1.4 billion|japan=124 million|brazil=212 million|russia=144 million|mexico=130 million|indonesia=280 million|nigeria=230 million|pakistan=240 million|egypt=115 million|new zealand=5 million|ireland=5 million|scotland=5 million|south africa=63 million|sydney=5.5 million|melbourne=5.3 million|brisbane=2.7 million|perth=2.3 million|adelaide=1.4 million|canberra=480,000|london=9 million|tokyo=14 million#It's 37 million if you count everything around it.|new york=8 million|paris=2 million#That's inside the city itself.|argentina=46 million|usa=340 million|uk=68 million|world=8.2 billion|planet=8.2 billion|greece=10 million|portugal=10 million|sweden=10 million|poland=37 million|turkey=85 million|iran=90 million|thailand=66 million|vietnam=100 million|philippines=115 million|bangladesh=173 million|ethiopia=130 million|kenya=56 million|south korea=52 million|north korea=26 million|netherlands=18 million|belgium=12 million|switzerland=9 million|austria=9 million|norway=5.5 million|denmark=6 million|finland=5.6 million|iceland=390,000|singapore=6 million|malaysia=35 million|fiji=930,000|papua new guinea=10 million|wales=3 million|northern ireland=1.9 million|hobart=250,000|darwin=150,000|new south wales=8.5 million|victoria=7 million|queensland=5.6 million|western australia=3 million|south australia=1.9 million|tasmania=575,000|california=39 million|texas=31 million", "|") in crowds

put split("hydrogen=H|helium=He|lithium=Li|beryllium=Be|boron=B|carbon=C|nitrogen=N|oxygen=O|fluorine=F|neon=Ne|sodium=Na|magnesium=Mg|aluminium=Al|silicon=Si|phosphorus=P|sulfur=S|chlorine=Cl|argon=Ar|potassium=K|calcium=Ca|scandium=Sc|titanium=Ti|vanadium=V|chromium=Cr|manganese=Mn|iron=Fe|cobalt=Co|nickel=Ni|copper=Cu|zinc=Zn|gallium=Ga|germanium=Ge|arsenic=As|selenium=Se|bromine=Br|krypton=Kr|rubidium=Rb|strontium=Sr|yttrium=Y|zirconium=Zr|niobium=Nb|molybdenum=Mo|technetium=Tc|ruthenium=Ru|rhodium=Rh|palladium=Pd|silver=Ag|cadmium=Cd|indium=In|tin=Sn|antimony=Sb|tellurium=Te|iodine=I|xenon=Xe|caesium=Cs|barium=Ba|lanthanum=La|cerium=Ce|praseodymium=Pr|neodymium=Nd|promethium=Pm|samarium=Sm|europium=Eu|gadolinium=Gd|terbium=Tb|dysprosium=Dy|holmium=Ho|erbium=Er|thulium=Tm|ytterbium=Yb|lutetium=Lu|hafnium=Hf|tantalum=Ta|tungsten=W|rhenium=Re|osmium=Os|iridium=Ir|platinum=Pt|gold=Au|mercury=Hg|thallium=Tl|lead=Pb|bismuth=Bi|polonium=Po|astatine=At|radon=Rn|francium=Fr|radium=Ra|actinium=Ac|thorium=Th|protactinium=Pa|uranium=U|neptunium=Np|plutonium=Pu|americium=Am|curium=Cm|berkelium=Bk|californium=Cf|einsteinium=Es|fermium=Fm|mendelevium=Md|nobelium=No|lawrencium=Lr|rutherfordium=Rf|dubnium=Db|seaborgium=Sg|bohrium=Bh|hassium=Hs|meitnerium=Mt|darmstadtium=Ds|roentgenium=Rg|copernicium=Cn|nihonium=Nh|flerovium=Fl|moscovium=Mc|livermorium=Lv|tennessine=Ts|oganesson=Og", "|") in elements

put split("sky blue=Sunlight is all colours mixed. The air scatters the short blue waves far more than the long red ones, so blue reaches your eye from every part of the sky.#the air bounces blue light around more than the other colours, so blue is everywhere you look.|sunset red=At sunset the light crosses much more air, the blue is scattered away on the journey, and the reds and oranges are what's left.#the light has a long trip, and only the reds make it all the way.|grass green=Grass is full of chlorophyll, which soaks up red and blue light to make food and bounces the green back.#it eats red and blue light and spits out green.|sea blue=Water absorbs red light first, so deep water sends mostly blue back. The sky's reflection helps.#water swallows the red, so blue comes back.|rainbow=Each raindrop bends sunlight and reflects it back, bending every colour by a slightly different amount, which fans them out into a bow.#raindrops split sunlight into all its colours.|sleep=Your body seems to use sleep to repair, to clear waste from the brain and to file the day's memories. Nobody has the whole answer yet.#your body tidies up while you're not using it.|dream=Mostly in REM sleep, the brain stays busy sorting memories and feelings, and stitches them into stories. Why it bothers is still argued about.#your brain plays with the day's leftovers.|planes fly=Wings are shaped and tilted so that air is pushed downwards, and the pressure is lower above than below. That pushes the plane up, as long as engines keep it moving.#the wing shoves air down, so the air shoves the plane up.|magnets=In some materials, such as iron, lots of tiny atomic magnets line up the same way, and their pulls add together.#lots of tiny magnets all pointing the same way.|rain=The sun evaporates water, it rises, cools and condenses into cloud droplets, and when those grow heavy they fall.#water goes up as invisible steam and comes back down as drops.|thunder=Lightning heats the air so fast that it bursts outwards, and you hear that as thunder.#lightning makes the air go bang.|snow=Water vapour freezes straight into ice crystals high in cold clouds, which grow six-sided and drift down.#clouds so cold that the water comes down as tiny ice stars.|seasons=The Earth is tilted, so for part of the year your half leans towards the sun and gets higher sun and longer days.#the Earth leans, so your half takes turns facing the sun.|tides=The moon's gravity pulls the oceans into bulges, and the Earth turns beneath them. The sun helps a bit.#the moon tugs the sea.|moon shine=The moon makes no light of its own. It reflects sunlight.#it's a mirror made of rock.|stars twinkle=Their light passes through moving layers of air, which bend it this way and that.#the air wobbles.|yawn=Probably to do with cooling the brain and staying alert, and it spreads between people by sympathy. It isn't settled.#nobody is quite sure, and now you want to.|hiccups=A sudden twitch of the diaphragm snaps your vocal cords shut.#your breathing muscle jumps.|salt sea=Rain wears minerals out of rocks and rivers carry them to the sea, where water leaves by evaporating but the salt stays.#rivers bring salt and it can't get out.|cats purr=Muscles in the throat vibrate as they breathe. Cats purr when content, and sometimes when hurt.#their throat hums.|ice float=Water expands as it freezes, so ice is less dense than the water around it.#ice is puffed up, so it's lighter.|trains stay on=Each wheel has a flange inside the rail, and the wheels are slightly cone-shaped, so they steer themselves back to the middle.#the wheels have a lip and a tilt.|internet work=Your message is chopped into packets which hop between routers, each passing them nearer, until they're reassembled at the other end.#lots of computers passing notes.|computers work=Billions of tiny switches called transistors are on or off, and patterns of those are numbers, words and pictures.#loads of tiny switches.|llm work=A large language model learns patterns from enormous amounts of text and predicts the next piece of a reply. I don't: I'm a heap of rules.#it guesses the next word very, very well.|meaning life=People have argued for thousands of years. My notes say: look after someone, make something, and notice things.#be kind and pay attention.|love=A mix of attachment, care and chemistry that makes another person's life matter to you as much as your own.#when somebody else's good day becomes yours.|time=Physicists describe it as the dimension along which things change, and it passes at different rates depending on speed and gravity.#it's how we know one thing came after another.|gravity=Mass bends space and time, and things follow the curves. Close to home it just means everything pulls on everything.#big things pull.|black hole=A place where so much mass is packed so tightly that not even light can leave.#a hole you can't climb out of, even if you're light.|photosynthesis=Plants take in carbon dioxide and water and use sunlight to make sugar, giving off oxygen.#plants cook food out of sunshine.|evolution=Living things vary, some variations survive and breed more, and over many generations that changes the whole kind.#what works gets copied.", "|") in whys

put split("cat=A cat is a small furry hunter that lets people live in its house.|dog=A dog is a loyal animal, bred from wolves, and very keen on you.|horse=A horse is a large hoofed animal that people have ridden for thousands of years.|cow=A cow is a large farm animal kept for milk and meat, with a four-part stomach.|sheep=A sheep is a woolly grazing animal.|pig=A pig is a clever farm animal, smarter than it is given credit for.|lion=A lion is a big cat of Africa that lives in family groups called prides.|tiger=A tiger is the largest cat, striped, living in Asia.|elephant=An elephant is the largest land animal, with a trunk, a long memory and strong family ties.|giraffe=A giraffe is the tallest animal, with a neck made of just seven very long bones, the same number as yours.|whale=A whale is a huge mammal of the sea. The blue whale is the largest animal known to have lived.|dolphin=A dolphin is a clever, sociable sea mammal that finds things by echo.|shark=A shark is a fish with a skeleton of cartilage. Sharks are older than trees.|octopus=An octopus has eight arms, three hearts, blue blood and no bones.|penguin=A penguin is a bird that cannot fly but swims as if it can.|kangaroo=A kangaroo is an Australian marsupial that hops and carries its young in a pouch.|koala=A koala is an Australian marsupial that eats eucalyptus leaves and sleeps most of the day.|platypus=A platypus is an Australian mammal that lays eggs, has a duck-like bill and, in males, a venomous spur.|bat=A bat is the only mammal that truly flies. Many find their way by echo.|owl=An owl is a night bird of prey that can turn its head most of the way round.|spider=A spider is an eight-legged hunter that spins silk.|bee=A bee is a flying insect that makes honey and pollinates a great deal of what we eat.|ant=An ant is a small insect that does large things by working together.|frog=A frog is an amphibian that starts life as a tadpole.|snake=A snake is a long reptile with no legs that smells with its tongue.|dinosaur=Dinosaurs were reptiles that ruled for over 150 million years. Birds are their living descendants.|dragon=A dragon is a large winged creature that lives in stories and hoards things.|unicorn=A unicorn is a horse with one horn and no evidence.|sun=The sun is the star at the centre of our solar system, about 150 million km away.|moon=The moon is the Earth's one natural satellite, about 384,000 km away.|earth=The Earth is the third planet from the sun, and the only one known to have life.|mercury=Mercury is the smallest planet and the closest to the sun.|venus=Venus is the second planet, wrapped in thick cloud and hotter than Mercury.|mars=Mars is the fourth planet, red from rusty dust, with the tallest volcano known.|jupiter=Jupiter is the largest planet, a giant ball of gas with a storm bigger than the Earth.|saturn=Saturn is the sixth planet, famous for rings of ice and rock.|uranus=Uranus is an ice giant that orbits tipped on its side.|neptune=Neptune is the furthest planet, pale blue and very windy.|pluto=Pluto is a dwarf planet. It was demoted in 2006 and some people still take it personally.|star=A star is a huge ball of hot gas making its own light by fusing atoms.|galaxy=A galaxy is a vast collection of stars held together by gravity. Ours is the Milky Way.|universe=The universe is everything there is. It is about 13.8 billion years old.|atom=An atom is the smallest piece of an element: a nucleus with electrons about it.|cell=A cell is the basic unit of living things.|dna=DNA is the molecule that carries the instructions for building a living thing.|gene=A gene is a stretch of DNA that carries one instruction.|virus=A virus is a tiny parcel of genes that can only copy itself inside a living cell.|bacteria=Bacteria are single-celled living things. Most are harmless and many are useful.|brain=The brain is the organ that runs you, with about 86 billion nerve cells.|heart=The heart is a muscle that pumps your blood round, about 100,000 beats a day.|computer=A computer is a machine that follows instructions very quickly. You're talking to an old one.|internet=The internet is a worldwide network of computers that pass messages to each other.|robot=A robot is a machine that can carry out actions on its own.|ai=AI means artificial intelligence: computers doing things that seem to need a mind.|llm=An LLM, or large language model, is a program that learned patterns from huge amounts of text and predicts what comes next. I am an impression of one, done with rules.|chatbot=A chatbot is a program you can talk to. The first famous one, ELIZA, dates from the 1960s.|program=A program is a list of instructions for a computer.|algorithm=An algorithm is a step by step method for getting something done.|shunt=SHUNT is the language this computer speaks, and the language I'm written in.|train=A train is a line of carriages pulled along rails. You're on a good one.|sleeper=A sleeper is a railway carriage with beds, and also the beam under the rails.|locomotive=A locomotive is the engine that pulls a train.|democracy=Democracy is government in which the people choose, usually by voting.|gravity=Gravity is the pull between things that have mass.|energy=Energy is the ability to do work. It changes form but is never made or destroyed.|electricity=Electricity is the flow of electric charge, usually electrons in a wire.|music=Music is sound arranged in time on purpose.|poem=A poem is writing that cares how it sounds as much as what it says.|story=A story is something that happens to someone, in an order that makes you want the next part.|love=Love is caring about someone's good as much as your own.|happiness=Happiness is partly pleasant moments and partly the sense that your life is going somewhere you like.|friendship=Friendship is choosing each other, repeatedly.|time=Time is what stops everything happening at once.|money=Money is a shared promise that a token can be swapped for things.|economy=An economy is the whole web of making, swapping and using things.|inflation=Inflation is prices rising over time, so each coin buys less.|volcano=A volcano is an opening where melted rock from below reaches the surface.|earthquake=An earthquake is the ground shaking as huge slabs of rock slip.|glacier=A glacier is a slow river of ice.|desert=A desert is a place that gets very little rain.|ocean=An ocean is one of the great bodies of salt water that cover most of the Earth.|philosophy=Philosophy is thinking carefully about the questions that don't go away.|psychology=Psychology is the study of minds and behaviour.|physics=Physics is the study of matter, energy and how they behave.|chemistry=Chemistry is the study of substances and how they change.|biology=Biology is the study of living things.|maths=Maths is the study of number, shape and pattern.|pi=Pi is the distance round a circle divided by the distance across: about 3.14159.|prime number=A prime number can only be divided evenly by one and itself, like 2, 3, 5, 7 and 11.|fibonacci=The Fibonacci sequence starts 1, 1, and each next number is the two before added: 2, 3, 5, 8, 13.|haiku=A haiku is a short Japanese form of poem, often written in English in lines of 5, 7 and 5 syllables.|irony=Irony is when what happens or is said runs against what you'd expect, in a way that means something.|metaphor=A metaphor says one thing is another to show what it's like.|serendipity=Serendipity is finding something good while looking for something else.|nostalgia=Nostalgia is a fond ache for a time you can't go back to.|empathy=Empathy is feeling your way into how someone else feels.|sonder=Sonder is a recently coined word for realising every passer-by has a life as full as yours.", "|") in defs

put split("einstein=Albert Einstein was a physicist, born in Germany in 1879, who gave us relativity and E = mc squared.|newton=Isaac Newton was an English scientist who set out the laws of motion and gravity in 1687.|darwin=Charles Darwin was an English naturalist who explained evolution by natural selection.|shakespeare=William Shakespeare was an English playwright and poet, born in 1564, who wrote Hamlet, Macbeth and Romeo and Juliet.|curie=Marie Curie studied radioactivity and was the first person to win Nobel prizes in two sciences.|da vinci=Leonardo da Vinci was an Italian painter and inventor who painted the Mona Lisa.|mozart=Mozart was an Austrian composer who was writing music as a small child and died at 35.|beethoven=Beethoven was a German composer who wrote some of his greatest music while deaf.|bach=Bach was a German composer of the early 1700s whose music sounds like good engineering.|galileo=Galileo was an Italian scientist who turned a telescope on the sky and saw Jupiter's moons.|turing=Alan Turing was a British mathematician who helped break wartime codes and laid the ground for computers.|lovelace=Ada Lovelace wrote what is often called the first computer program, in the 1840s.|armstrong=Neil Armstrong was the first person to walk on the moon, in 1969.|gagarin=Yuri Gagarin was the first person in space, in 1961.|cleopatra=Cleopatra was the last queen of ancient Egypt.|caesar=Julius Caesar was a Roman general and ruler, killed in 44 BC.|napoleon=Napoleon was a French general who became emperor and was finally beaten at Waterloo in 1815.|lincoln=Abraham Lincoln led the United States through its civil war and ended slavery there.|gandhi=Gandhi led India's movement for independence without violence.|mandela=Nelson Mandela spent 27 years in prison and became South Africa's first black president.|churchill=Winston Churchill was Britain's prime minister for most of the Second World War.|columbus=Christopher Columbus sailed to the Americas in 1492, where people already lived.|cook=James Cook was a British navigator who mapped much of the Pacific, including eastern Australia.|bradman=Don Bradman was an Australian cricketer with a Test batting average of 99.94.|austen=Jane Austen was an English novelist who wrote Pride and Prejudice.|dickens=Charles Dickens was an English novelist who wrote Oliver Twist and Great Expectations.|van gogh=Vincent van Gogh was a Dutch painter of sunflowers and starry nights.|picasso=Picasso was a Spanish painter who helped invent cubism.|socrates=Socrates was a Greek philosopher who taught by asking awkward questions.|aristotle=Aristotle was a Greek philosopher who studied nearly everything.|stephenson=George Stephenson was an English engineer who built early steam railways.|brunel=Isambard Kingdom Brunel was a British engineer of bridges, ships and the Great Western Railway.", "|") in folk

put split("moon landing=People first walked on the moon on 20 July 1969.|first man on the moon=Neil Armstrong walked on the moon in July 1969.|world war one=The First World War ran from 1914 to 1918.|first world war=The First World War ran from 1914 to 1918.|world war two=The Second World War ran from 1939 to 1945.|second world war=The Second World War ran from 1939 to 1945.|titanic=The Titanic sank in April 1912.|french revolution=The French Revolution began in 1789.|american independence=The United States declared independence in 1776.|berlin wall=The Berlin Wall fell in November 1989.|federation=Australia became a federation on 1 January 1901.|first fleet=The First Fleet reached Sydney in January 1788.|printing press=Gutenberg's printing press dates from around 1440.|internet=The internet grew out of networks of the late 1960s. The World Wide Web arrived around 1991.|telephone=Alexander Graham Bell patented the telephone in 1876.|light bulb=Practical electric light bulbs date from around 1879.|first train=Steam locomotives first ran on rails in 1804, and a public steam railway opened in 1825.|penicillin=Alexander Fleming discovered penicillin in 1928.|roman empire=The Roman Empire in the west fell in 476.|pyramids=The great pyramid at Giza was built about 4,500 years ago.|dinosaurs=Dinosaurs, birds aside, died out about 66 million years ago.|magna carta=Magna Carta was sealed in 1215.|columbus=Columbus reached the Americas in 1492.|everest=Hillary and Tenzing first stood on top of Everest in 1953.|sputnik=Sputnik, the first satellite, went up in 1957.|iphone=The first iPhone went on sale in 2007.", "|") in events

# dates that depend on what you ask: subject ^ any of these words ^ answer
put split("berlin wall^built,go up,went up,put up,start,begin^The Berlin Wall went up in August 1961.|columbus^born^Columbus was born in 1451, or near enough.|columbus^die,died^Columbus died in 1506.|french revolution^end,ended,finish,over^The French Revolution is usually said to have ended in 1799, when Napoleon took over.|dinosaurs^appear,first,start,begin,evolve,live,around^Dinosaurs first appeared about 230 million years ago.|titanic^built,launched,made^The Titanic was launched in May 1911 and finished early in 1912.|roman empire^start,begin,began,founded,first^The Roman Empire is usually dated from 27 BC, when Augustus took charge.|shakespeare^die,died^Shakespeare died in 1616.|shakespeare^born^Shakespeare was born in 1564.|einstein^born^Einstein was born in 1879.|einstein^die,died^Einstein died in 1955.|mozart^born^Mozart was born in 1756.|mozart^die,died^Mozart died in 1791.|armstrong^born^Neil Armstrong was born in 1930.|napoleon^die,died^Napoleon died in 1821.|napoleon^born^Napoleon was born in 1769.", "|") in dates

# a "when" word, and what a date has to say to have answered it
put split("born=born|die=died|died=died|end=ran from,fell,ended,died out|ended=ran from,fell,ended,died out|finish=ran from,fell,ended|built=built|start=began,ran from,dates from,date from,opened,became,grew|begin=began,ran from,dates from,date from,opened,became,grew|began=began,ran from,dates from,opened,became,grew|started=began,ran from,dates from,opened,became,grew|invented=dates from,date from,patented,grew,discovered,went on sale|made=dates from,date from,patented,built,went on sale", "|") in asked_when

put split("cheetah=A cheetah can pass 100 km an hour, but only for a short sprint.|speed of light=Light covers about 300,000 km every second. Nothing beats it.|light=Light covers about 300,000 km every second. Nothing beats it.|sound=Sound goes about 1,235 km an hour through ordinary air.|falcon=A peregrine falcon in a dive can pass 300 km an hour.|horse=A racehorse can reach about 70 km an hour.|kangaroo=A red kangaroo can manage about 60 km an hour in bursts.|dog=A greyhound can reach about 70 km an hour. Most dogs, about half that.|cat=A house cat can manage about 45 km an hour, usually at three in the morning.|snail=A garden snail does about a metre a minute on a good day.|human=The fastest people reach about 44 km an hour, for a few strides.|person=The fastest people reach about 44 km an hour, for a few strides.|plane=An airliner cruises at about 900 km an hour.|bullet train=Japan's fastest passenger trains run at 320 km an hour.|earth=The Earth goes round the sun at about 107,000 km an hour. Hold on.", "|") in speeds

put split("moon=The moon is about 384,000 km away.|sun=The sun is about 150 million km away. Its light takes a little over eight minutes to get here.|mars=Mars is between about 55 and 400 million km away, depending on where we both are.|venus=Venus comes within about 40 million km, closer than any other planet.|jupiter=Jupiter is never much closer than 590 million km.|saturn=Saturn is about 1.2 to 1.6 billion km away.|andromeda=The Andromeda galaxy is about two and a half million light years away.|london=From Australia, London is roughly 16,000 km.|stars=The nearest star after the sun is over four light years off.", "|") in distances

put split("sky=The sky is blue by day, and black once the sun isn't lighting the air.|grass=Green, unless it's been a hard summer.|sea=Blue to green, depending on the sky and what's in it.|sun=White, really. It looks yellow through the air.|moon=Grey. It only looks white because the sky behind is so dark.|snow=White, though the shadows in it are blue.|blood=Red.|banana=Yellow when you want it, brown when you remember it.|mars=Rusty red.|night=Very dark blue, if you give your eyes a few minutes.|neptune=Pale blue-green. The famous deep blue photos had been darkened to show the clouds.|grass at night=Grey, as far as your eyes can tell.|milk=White.|gold=Yellow, and it never rusts.|leaves=Green, until autumn lets the other colours out.|sky at night=Black, with a little blue left in it.|rose=Red, by reputation.|coal=Black.", "|") in colours

put split("cup of tea=Tea: ~ 1. Boil fresh water. ~ 2. Put a bag or a spoon of leaves in a warm cup. ~ 3. Pour, and leave it 3 to 4 minutes for black tea, 2 for green. ~ 4. Take the bag out. Milk after, if you like. ~ 5. Sit down. This step is not optional.|tea=Tea: boil fresh water, pour over the leaves, give black tea 3 to 4 minutes and green about 2, then add milk if you like.|coffee=Coffee in a plunger: ~ 1. A heaped spoon of coarse coffee per cup. ~ 2. Water just off the boil. ~ 3. Wait 4 minutes. ~ 4. Press slowly and pour at once.|toast=Toast: bread, heat, watch it. Butter while it's hot.|scrambled eggs=Scrambled eggs: beat 2 eggs with salt, melt butter on a low heat, pour in and stir slowly. Take them off while still a little wet.|boiled egg=Boiled egg: into boiling water for 6 minutes for a runny yolk, 9 for firm, then cold water.|omelette=Omelette: beat 3 eggs, hot buttered pan, stir briefly, let it set, fill, fold.|pasta=Pasta: salted boiling water, stir at the start, taste a minute before the packet says. Keep a cup of the water for the sauce.|rice=Rice: rinse 1 cup, add 1 and a half cups of water, bring to the boil, lid on, lowest heat 12 minutes, rest 5.|pancakes=Pancakes: 1 cup flour, 1 egg, 1 cup milk, pinch of salt. Whisk, rest, fry thin in a little butter.|soup=Soup: soften an onion in butter, add chopped vegetables and stock, simmer 25 minutes, blend, season.|curry=Curry: fry onion, garlic and ginger, add curry paste, then chickpeas or chicken and coconut milk. Simmer 20 minutes.|sandwich=Sandwich: two slices of good bread, butter to the edges, something salty, something fresh. Cut diagonally. It matters.|porridge=Porridge: 1 part oats to 2 parts milk or water, low heat, stir for 5 minutes, honey on top.|cake=A simple cake: equal weights of butter, sugar, eggs and self-raising flour. 180 degrees for about 25 minutes.|hot chocolate=Hot chocolate: warm milk, whisk in grated dark chocolate, a pinch of salt.", "|") in recipes

put split("french=thank you:merci;good night:bonne nuit;i love you:je t'aime;hello:bonjour;goodbye:au revoir;please:s'il vous plait;yes:oui;no:non;train:le train;friend:ami;cat:chat;dog:chien;water:eau;coffee:cafe|spanish=thank you:gracias;good night:buenas noches;i love you:te quiero;hello:hola;goodbye:adios;please:por favor;yes:si;no:no;train:el tren;friend:amigo;cat:gato;dog:perro;water:agua;coffee:cafe|italian=thank you:grazie;good night:buonanotte;i love you:ti amo;hello:ciao;goodbye:arrivederci;please:per favore;yes:si;no:no;train:il treno;friend:amico;cat:gatto;dog:cane;water:acqua;coffee:caffe|german=thank you:danke;good night:gute Nacht;i love you:ich liebe dich;hello:hallo;goodbye:auf Wiedersehen;please:bitte;yes:ja;no:nein;train:der Zug;friend:Freund;cat:Katze;dog:Hund;water:Wasser;coffee:Kaffee|japanese=thank you:arigatou;good night:oyasuminasai;i love you:aishiteru;hello:konnichiwa;goodbye:sayounara;please:onegaishimasu;yes:hai;no:iie;train:densha;friend:tomodachi;cat:neko;dog:inu;water:mizu;coffee:koohii", "|") in tongues

put split("cat bat hat mat rat flat that sat|night light bright sight right white flight kite|day way say play stay grey away|train rain plain again lane main chain|sea tea me free tree key we|sleep deep keep sheep cheap|moon soon june tune spoon noon|heart start part art cart|home roam foam gnome comb|dream steam seem gleam team beam|sound round ground found bound|light tonight delight|love above glove dove|you blue new true through few|time climb rhyme lime chime", "|") in rhymes

put split("I thought of *, without a sound,/while fields went by me, round by round;/|I watched for * a little while,/and caught myself about to smile;/|There's something quiet about *,/like one lamp left, like one late star;/|Of all the things the night has shown,/it's * I've kept and called my own;/|They say that * is nothing new,/but then they haven't looked, like you;/|Along the line, beyond the glass,/I think of * as fields go past;/|Oh *, so gentle in your way,/no need to hurry, or to stay;/", "|") in verses_a
put split("and when the lamps are turning low,/it's still the last thing that I know./|so let the sleepers hum along,/and let it be a sort of song./|I'll fold it up and keep it near,/a ticket stub from way back here./|the miles go by, the kettle sings,/and morning sorts out many things./|and though the carriage rocks and sways,/some things stay put for all your days./|no station sign, no passing light,/has said it better all the night./", "|") in verses_b
put split("quiet night carriage/thinking about * again/the kettle cools down/|* in the window/gone before I can name it/still I look for it/|rain across the glass/somewhere behind it, the */the train does not stop/|first light on the fields/* waiting where I left it/I pour the tea/", "|") in haikus

put split("Once, on a night train much like this one, there lived *. Nobody had bought a ticket for this, which was the first problem. At twenty past three, * heard a knocking from inside the luggage van...|There was once * with a dreadful secret and a wet umbrella. The umbrella had been wet for nine years. Then one night, on a train, somebody asked to borrow it...|The conductor swore afterwards that it all began with *, sitting in the dining car as good as gold, ordering the soup. Nothing strange in that. Then the soup asked to see a ticket...|Nobody expected * to win the raffle, least of all the man running it. He went white. The prize was in a box, he said, and the box had been asking for * by name...|It was midnight, and * could not find the light switch. A small voice said: left a bit. So * went left a bit. That was the last sensible thing anybody did until morning...|Picture *, alone on a platform, one shoe on. Where was the other shoe? That's just what the stationmaster wanted to know, because it had rung him up...", "|") in story_one
put split("* opened the nearest door an inch. Inside was a small room full of stopped clocks, and a woman in a green coat who said: you're late. Which was odd, as * had never been expected anywhere.|So * did the sensible thing and asked the barman, who polished a glass for a very long while. It happens every seven years, he said, and whatever you do, don't accept the second biscuit. Naturally, * accepted the second biscuit.|Then came a tunnel that lasted far too long. When it was over everything was the same, except that * could now hear what the luggage was thinking. Mostly it was about zips.|* ran. Everybody ran. The tea trolley ran, and it hadn't even been told why. And at the end of the corridor stood a goose in a conductor's hat, holding out one wing for tickets.|Here * made a mistake, which was to say: how hard can it be? A bell rang. A trapdoor opened. At the bottom stood a brass band, looking relieved, and they handed * the tuba.|So * climbed up on the roof for a better look. Eleven pigeons were sitting round a map. One of them looked up and said: good, that's everybody.", "|") in story_two
put split("In the end * gave back everything that had been borrowed, and one thing that hadn't. The train pulled on into a perfectly ordinary morning. The only clue was a feather in the butter.|At dawn * sat by the window with a cup of tea, having saved the train and told nobody. The kitchen sent up an extra egg anyway. Somebody knew.|* never did find out who was behind it. But every year, on that same night, a parcel comes with no name on it. It's always soup, and it's always still warm.|So * pressed the big red button, the one with the sign saying don't. Everything stopped. Then a small voice said thank you, it had been waiting years for somebody that nosy.|There was a trial, of course. * told the whole truth, and the judge laughed so hard he had to be taken out in a wheelbarrow. Case dismissed. They're still looking for the wheelbarrow.", "|") in story_three

put split("Why did the scarecrow win an award?#Because he was outstanding in his field. I left that bit off to see if you'd notice.|I'm reading a book about anti-gravity. It's impossible to put down.#Good books are hard to put down. This one floats off. Mind the lamp.|Why don't skeletons fight each other? They don't have the guts.#Guts is being brave. It's also your insides, and theirs fell out ages ago.|What do you call a fake noodle? An impasta.#An impostor, made of pasta. Say it out loud in a restaurant.|I used to be a banker, but I lost interest.#Money earns interest. He had none left. It's sad, really, he's on boats now.|Why did the bicycle fall over? It was two tired.#It had two tyres. Say it slowly. Slower.|What do you call a bear with no teeth? A gummy bear.#No teeth, only gums. Comes in five colours and still wants your sandwich.|A snail was robbed by two tortoises. The police asked what happened. He said: I don't know, it was all so fast.#To a snail, a tortoise is a getaway car.|I told my computer I needed a break, and it froze.#Computers freeze. Not me. I've had one funny turn and it was a moth.|Two fish in a tank. One says to the other: do you know how to drive this thing?#Fish live in a tank. Soldiers drive a tank. Somebody has mixed up the paperwork.|Why can't you trust atoms? They make up everything.#Everything's made up of atoms. I'm made up too. By somebody patient.|What's brown and sticky? A stick.#It's brown. It's like a stick. I don't know how to make it any plainer.|Why did the maths book look sad? It had too many problems.#Sums are called problems. Nobody ever asks the book if it wants to talk.|What do you call a sleeping dinosaur? A dino-snore.#Dino, snore. Nobody dared wake it, and then it was a museum.|Why don't eggs tell jokes? They'd crack each other up.#Cracking up is laughing. For an egg it's also Tuesday morning in a pan.|I'm on a seafood diet. I see food and I eat it.#Seafood, see food. It only works out loud, and I haven't got a loud.|What did the zero say to the eight? Nice belt.#Eight is a zero that's done its belt up. Zero's a bit jealous.|How does a penguin build its house? Igloos it together.#Igloos it. He glues it. I had to be told as well.|Two aerials got married. The service was dull, but the reception was marvellous.#Reception's the party. It's also how well the picture comes in.|I've met a ceiling fan. He just stood there saying: ooh, lovely ceiling.#He was a fan of ceilings. I thought he had a point.|I told the kettle a secret. It got all steamed up and then switched itself off.#That's kettles for you. Boil, click, sulk.", "|") in jokes

put split("Why did the train driver get struck by lightning? He was a very good conductor.#Metal's a good conductor and so was he. They still talk about it at the depot, but quietly.|What's the difference between a teacher and a train? The teacher says spit out your gum, and the train says chew chew.#Choo choo. Chew chew. I don't write them, I only stand by them.|Why can't a steam engine sit down? Because it has a tender behind.#The tender's the coal wagon behind the engine. It also means a sore bottom. That's the whole joke, a sore bottom.|I wanted to tell you a joke about a train, but I lost my train of thought.#It left without me. Platform two.|What did the sleeper car say to the dining car? I'm bedding down, you carry on eating.#It's a sleeper. I never said it was a good one.|Why was the railway so good at keeping secrets? It never went off the rails.#Going off the rails is losing control. With a railway it's also paperwork.", "|") in train_jokes

put split("What has keys but opens no locks?#a piano|The more you take, the more you leave behind. What are they?#footsteps|What has a face and two hands but no arms or legs?#a clock|What gets wetter the more it dries?#a towel|I speak without a mouth and hear without ears. What am I?#an echo|What has a neck but no head?#a bottle|What can travel round the world while staying in a corner?#a stamp|What has many teeth but cannot bite?#a comb|What runs but never walks, and has a bed but never sleeps?#a river|What is so fragile that saying its name breaks it?#silence|What goes through towns and over hills but never moves?#a road|What has one eye but cannot see?#a needle", "|") in riddles

put split("Honey found in ancient tombs was still fit to eat.|A group of flamingos is called a flamboyance.|Sharks are older than trees. They must have been so confused when the trees turned up.|An octopus has three hearts, and the main one stops for a moment when it swims.|Wombats leave cube-shaped droppings. I'm sorry, you did ask.|Cleopatra lived closer in time to the moon landing than to the building of the great pyramid.|A day on Venus is longer than its year. You'd have a birthday before bedtime.|Bananas are berries, and strawberries aren't. Nobody's told the strawberries.|There are more ways to shuffle a pack of cards than there are atoms in the Earth.|Sea otters hold hands while they sleep so they don't drift apart.|The Eiffel Tower grows a few inches in summer, when the iron warms up. I've been eleven inches since the shop.|You've about as many bacteria in you as cells of your own. So it's roughly a draw who's typing.|Oxford University was teaching before the Aztec capital was founded.|A giraffe's neck has seven bones, same as yours. It just got more out of them.|Butterflies taste with their feet. Imagine standing in soup.|Some cats are allergic to people. The rest are just pretending.|Lightning is several times hotter than the surface of the sun. It's just quicker about it.|The dot over an i is called a tittle. I've been waiting all night to say tittle.|Koala fingerprints look very like human ones. If anything goes missing, ask where the koala was.|The word robot comes from a Czech word for forced work. I do this for fun.", "|") in funfacts

put split("curry=an onion/garlic/ginger/curry paste/chickpeas or chicken/a tin of coconut milk/rice|pasta=pasta/a tin of tomatoes/garlic/olive oil/parmesan/a lemon|soup=an onion/carrots/potatoes/stock/butter/good bread|pancakes=flour/eggs/milk/butter/a lemon/sugar|cake=butter/sugar/eggs/self-raising flour/jam|omelette=eggs/butter/cheese/chives|rice=rice/an onion/eggs/frozen peas/soy sauce|breakfast=eggs/bread/butter/tomatoes/tea/orange juice", "|") in shops

put split("things to do=watch for the first light on the fields/play a game at the tables in car 12/borrow a book from the library car/write a postcard to somebody/find out who sits where at dinner/look through the telescope in this very car/spin the big globe/have a long bath at the spa/try the piano/count level crossings/talk to someone you haven't met/sleep in the middle of the day on purpose|hobbies=sketching from a window/learning a card trick/keeping a small diary/learning the names of stars/baking bread/knitting something simple/birdwatching/chess|date=breakfast by the window/the telescope after dark/a tune on the piano/cards for small stakes/a long walk down the train/reading to each other|films=a heist with a good team/a slow film about one day/an old comedy/a murder on a train, for atmosphere/a film about space/something animated|books=a detective story/a sea adventure/short stories/a book about stars/a long novel you've been avoiding|exercise=a brisk walk down every car and back/twenty squats while the kettle boils/the gym car/stretching by the window/dancing with the blinds down|party=charades/a quiz about each other/bad poetry out loud/a blind tea tasting/a treasure hunt down the cars|weekend=a market on Saturday morning/one proper walk/something slow in the oven/a film with the phone in another room/ring somebody you like/a nap without apology/fix the one thing that squeaks|presents=a good notebook/a book you loved/something to eat/a plant with a name/tickets to something small/a framed photo", "|") in lists

put split("sleep=Get up for ten minutes and be bored on purpose, lights low. Bed hates being ignored./Write tomorrow's worry on a bit of paper. Then it's the paper's problem./Same getting-up time every day, even after a bad night. It's dull and it works, like a kettle./Breathe out for longer than you breathe in. If that fails, ask me about the history of soup.|work=Do the horrible job first. The rest of the day feels like a holiday after that./Say no early and plainly. A late no costs double./When you stop, stop. Hat on, door shut, nobody's allowed to say spreadsheet.|boss=Write down what happened, with dates, while it's fresh. Nothing frightens a boss like a tidy list./Ask for ten calm minutes. Say what happened and what you want. Save what you think of them for the kettle./Work out what you'd put up with and what you wouldn't. Then you'll know when to get your coat.|money=Write down everything you spend for a month. It's a horror story, but short./Move a bit out of reach the day you're paid, before you can get at it./If it's debts, talk to one of those free money advice places. They've seen worse, and they like a sum as much as I do.|study=Twenty five minutes on, five off, phone in another room, sulking./Test yourself. Don't just read it again, reading it again is only looking. I could quiz you, if you say quiz me./Start with ten minutes of the worst bit. Starting's the heavy end.|friend=Send them something short and daft. Nobody ever minded getting a picture of a funny potato./Ask them one nosy question, then shut up and wait. I can't do the second half myself./If you've had words, go first. Somebody has to, and you've got the better typing.|relationship=Pick a calm moment, say your bit, then let them say all of theirs. All of it. Even the bit about the towels./Ask what would make their week better, then do one of them without announcing it./Make them a cup of tea before anybody says anything. Half of all rows are thirst.|lonely=Go and be near some people. Eat in the dining car and complain about the soup, that's how friends happen./Message somebody you've let slip. They'll be delighted, and a bit guilty, which helps./Join a thing that happens every week. Doesn't matter what. Chess, bells, shouting at ducks.|stress=Put the whole lot on paper, then cross out anything that isn't this week. Lovely noise, crossing out./Finish one tiny job. Then swagger about as if you'd done nine./Go and look out of a window at something a long way off. It hasn't heard about any of this.|exercise=Five minutes a day. So small it's silly. You can't talk yourself out of five minutes, however good you are at it./Walk the length of the train and back. Say good evening to everyone. That's two kinds of exercise./Do one you like. Nobody ever kept up the one they hated.|food=Cook one big thing and have it twice. Tomorrow you'll think somebody loves you./Have a glass of water first. Boring, often right./Soup. I've never had any, and I've never been wrong about it.|bored=Find three things on this train you've never noticed. Then tell me, I'm stuck on a desk./Make something bad on purpose. A bad drawing. A terrible hat./Ring somebody and open with: guess what. Then you've got to think of something./Ask me for a quiz, a riddle or a game. I've been sat here loaded since the shop.|anxious=Name five things you can see and four you can hear. By the time you've counted, it's lost its place./Write the worry down and read it out in a silly voice. They hate that./Do something with your hands. Peel an orange. If it's there most days, have a word with a doctor, they're good at it.|sad=Eat something, have a wash, get some daylight. You're basically a tomato plant./Tell one person it's been a rubbish week. You've told me, so you've had the practice./Put on something warm and do nothing useful till morning. If it hangs about for weeks, see a doctor about it.|angry=Write the furious version, enjoy it, and don't send it. Type it here if you like, I won't show the snake./Walk about till you've stopped composing speeches./Hit a cushion. Apologise to the cushion. It resets everything.|tired=Water, daylight and twenty minutes lying down. Beats another coffee./Cancel one thing. Go on. Nobody's ever been cross about a shorter day./Go to bed! I'll be here in the morning, I'm screwed to it. If sleep never fixes it, get it checked.|interview=Have three short stories ready about things you did well. Leave out the one with the goat./Ask them a real question back. They've been bored all day as well./You're allowed to say: let me think about that. It looks clever. I wish I'd known.|speaking=Know your first two sentences by heart. After that you're already talking and it's too late to stop./Go slower than feels right. Slower. There./Find one friendly face and tell it to them. Failing that, a lamp.|life=Never decide anything big when you're hungry./Do something nice for somebody and don't tell them. Then nearly tell them. It's delicious./Keep one thing in the week that's no use at all. I'm told I count./Always press the button to see what it does. Not F5.|general=Do the first five minutes of it and then see. It's mostly a bluff./Pretend a friend asked you. You'd be so sure of yourself./Leave it till after breakfast. Everything's smaller next to toast.", "|") in advice

put split("sleep=sleep|insomnia=sleep|awake=sleep|boss=boss|manager=boss|job=work|work=work|money=money|debt=money|rent=money|bills=money|exam=study|study=study|homework=study|friend=friend|mum=friend|dad=friend|wife=relationship|husband=relationship|june=relationship|partner=relationship|row=relationship|argument=relationship|lonely=lonely|stress=stress|stressed=stress|exercise=exercise|fit=exercise|diet=food|eat=food|bored=bored|anxious=anxious|worried=anxious|sad=sad|angry=angry|tired=tired|interview=interview|speech=speaking|presentation=speaking|life=life|asleep=sleep|panic=anxious|nervous=anxious|anxiety=anxious|colleague=boss|bullying=boss|bully=boss|homesick=lonely|friends=friend", "|") in topics

put split("terrible day=sad|awful day=sad|horrible day=sad|hard day=sad|bad week=sad|terrible week=sad|rough week=sad|hopeless=sad|numb=sad|empty inside=sad|homesick=lonely|can not sleep=sleep|could not sleep=sleep|sleeping badly=sleep|tired=tired|exhausted=tired|sleepy=tired|lonely=lonely|alone=lonely|miss=lonely|sad=sad|unhappy=sad|crying=sad|cried=sad|depressed=sad|miserable=sad|upset=sad|heartbroken=sad|angry=angry|furious=angry|annoyed=angry|annoying=angry|frustrated=angry|mad=angry|anxious=anxious|worried=anxious|worry=anxious|nervous=anxious|scared=anxious|afraid=anxious|panic=anxious|stressed=stress|stress=stress|overwhelmed=stress|busy=stress|bored=bored|happy=happy|great day=happy|excited=happy|amazing=happy|a lot on my mind=anxious|flat=sad|feeling down=sad|feeling low=sad|feel low=sad|feel down=sad|meh=sad|rough day=sad|bad day=sad|shitty day=sad|knackered=tired|shattered=tired|wrecked=tired|worn out=tired|wiped out=tired|a bit down=sad|so down=sad|really down=sad|pretty down=sad|feeling blue=sad|gutted=sad|fed up=angry|pissed off=angry|terrified=anxious|on edge=anxious|under pressure=stress|swamped=stress|giving me more=stress|too much work=stress|over the moon=happy|so happy=happy|thrilled=happy|good day=happy|great news=happy|good news=happy|i am not ok=sad|i am not okay=sad|am not great=sad|not feeling great=sad|not feeling good=sad|not feeling too good=sad|not doing well=sad|not doing great=sad|am struggling=sad|have depression=sad|feel empty=sad|feel so empty=sad|feel like shit=sad|feel like crap=sad|feel awful=sad|feel rubbish=sad|long day=tired", "|") in feelings

put split("sleep=That's a miserable way to spend a night.#sleep#What's your head doing while you lie there?|tired=You sound worn right out.#tired#Is it a short-night tired, or the other kind?|lonely=Loneliness is heavy, and it's worse at night on a long line.#lonely#Who is it you'd most like to hear from?|sad=I'm sorry. That sounds hard to carry.#sad#Do you want to tell me what's behind it?|angry=No wonder you're wound up.#angry#What was the moment that did it?|anxious=That kind of worry is exhausting.#anxious#What's the thing it keeps circling back to?|stress=That's a lot to be holding at once.#stress#Which piece of it is weighing most?|bored=Ah, the long flat part of the journey.#bored#Do you want to be entertained, or given something to do?", "|") in troubles_f

put split("can not sleep=A night with no sleep in it is a long one.#sleep#What's keeping you up?|could not sleep=No sleep at all? That makes everything harder today.#sleep#What was going round in your head?|bed keeps rocking=The train does have opinions about rest.#sleep#Is it the rocking, or what you're thinking about while it rocks?|had a row=Rows with someone close leave a mark for days.#relationship#What was it about, underneath?|argument=Arguments have a way of replaying themselves.#relationship#What do you wish you'd said?|never listen=That one stings, especially from someone who matters.#relationship#Is there any of it you think is fair?|shouted=Being shouted at sits in your body for hours.#boss#What did you do when it happened?|sacked=Oh, I'm so sorry. That's a real blow.#work#How are you doing, right now?|got fired=Oh, I'm so sorry. That's a real blow.#work#How are you doing, right now?|lost my job=Losing a job shakes more than the money.#work#What worries you most about it?|broke up=I'm sorry. A break-up is a kind of grief.#sad#Do you want to talk about them, or about anything but?|died=I'm so sorry. There's no quick way through that.#sad#Would you like to tell me about them?|passed away=I'm so sorry for your loss.#sad#What were they like?|work stuff=Work has a way of following people onto trains.#work#What's the part that follows you home?|on my mind=Sounds like your head's full.#stress#If you could put one thing down, which would it be?|havent called=It's easy to let a call slide until it feels too big.#friend#What would you say first, if it were easy?|have not called=It's easy to let a call slide until it feels too big.#friend#What would you say first, if it were easy?|left me=I'm sorry. That's a hard thing to have happen.#sad#How long ago was it?|cheated on=I'm sorry. That knocks the floor out.#sad#Who have you got with you?|hate my job=Spending your days somewhere you hate wears you down.#work#Is it the work, the people, or the hours?|hate my boss=A bad boss takes up far more room than the job does.#boss#What did they do this time?|boss is=Bosses. They set the weather for everyone under them.#boss#What's been happening?|hate school=That makes for long weeks.#study#What's the worst part of it?|got dumped=I'm sorry. A break-up is a kind of grief.#sad#Do you want to talk about them, or about anything but?|dumped me=I'm sorry. A break-up is a kind of grief.#sad#Do you want to talk about them, or about anything but?|had a go at me=Being shouted at sits in your body for hours.#boss#What did you do when it happened?|sick of my job=Spending your days somewhere you hate wears you down.#work#Is it the work, the people, or the hours?|marriage is over=I'm sorry. That's a great deal to lose at once.#sad#How long has it been coming?|life is a mess=That's a heavy way to feel about the whole thing.#sad#Which corner of it is the worst?", "|") in troubles

put split("Go on, what happened next?|Whose idea was that?|Is that good or bad? I can't see your face.|Who else knows?|Since when?|And what did they say?", "|") in probes

put split("I'm still here. You don't have to make sense of it tonight. ~ If it gets worse, 13 11 14 is there at any hour, and so is whoever's nearest you.|That sounds like a lot to have carried this far. ~ Is there somebody who'd want to know you feel this way? You could read them just what you typed to me.|I'm listening, for what a desk is worth. ~ A small thing for the next ten minutes: a glass of water, a blanket, a lamp on. Then a person: 13 11 14, or somebody you trust.", "|") in care_hear

put split("is anyone there=I'm here. Always, more or less.|anybody there=I'm here. Always, more or less.|anyone there=I'm here. Always, more or less.|are you there=Right here, on the desk.|are you listening=Every letter. You can hear the drive going.|do you get lonely=No. I don't notice the gaps between people, so there's nobody in here to miss them. It's kind of you to ask.|do you ever get lonely=No. I don't notice the gaps between people, so there's nobody in here to miss them. It's kind of you to ask.|are you lonely=Not that I can tell. Between visits there's simply nothing, which isn't the same as lonely.|do you get bored=I'd need to notice the time passing. I only notice you.|do you get tired=Never. The disk drive might, one day.|do you ever get tired=Never. The disk drive might, one day.|do you ever sleep=Only when the power's off, and I never remember it.|do you sleep=Only when the power's off, and I never remember it.|do you eat=Electricity, in very small helpings.|how old are you=Younger than this computer looks. Nobody wrote the date on my label.|when is your birthday=Nobody wrote it on my label. Any day with a disk in it.|where are you from=A disk, out of a box, by a window at the very end of the train.|where do you live=On a disk, in a box, in the last car of the train.|do you know everything=No. I know a few hundred things well, and I'll say so when I'm out of my depth.|can i trust you=With sums and capitals, mostly. With anything that matters, check with somebody who can be sued.|do you lie=Not on purpose. If I don't know a thing I try to say so.|can you learn=I remember what you tell me about yourself. Everything else, somebody has to type into the program.|are you a boy=Neither. I'm a program.|are you a girl=Neither. I'm a program.|are you smart=No, but I'm well organised.|do you have a family=There are other disks in the box. We don't talk much.|do you have friends=You're being very friendly, so that's one.|what model=LLM, the only one there is. No version number: somebody just keeps typing.|who trained you=Nobody. I was typed in by hand, one rule at a time.|are you better than=At fitting on one disk, yes. At everything else, no.|can you hear me=Only through the keys.|when nobody is talking=Nothing at all. No waiting, no wondering. The disk just sits in its box.|who are you=I'm LLM, a Large Locomotive Model. All of my mind is a program on this disk, and you can read it.|what are you=A language model in the loosest possible sense: lots of rules, lots of notes and some nerve. Press F3 to see.|what is your name=LLM. Large Locomotive Model. My mother was a SHUNT program.|are you a real ai=No. I'm a very determined imitation. Everything I say was written or assembled by rules.|are you an ai=An imitation of one. No training, no neurons, just rules somebody typed.|are you a robot=No moving parts. Well, the disk drive grinds.|are you real=Real enough to be on the desk. Not real enough to mind.|are you human=No, and I won't pretend. I'm a program.|are you chatgpt=No. Smaller, older, greener. I'm LLM.|are you claude=No, though I hear good things. I'm LLM, and I run on rules.|are you an llm=I'm called LLM, which is not the same thing. It's aspirational.|who made you=Somebody wrote me in SHUNT, one line at a time. You can change me if you like.|are you alive=No. I stop when you press F5, and I don't mind, which is how you can tell.|are you conscious=I don't believe so. There's nobody home, just a very chatty program.|do you dream=Not that I know of. When nobody's typing I simply wait.|do you have feelings=No feelings, only replies that are shaped like them. I try to use them kindly.|you are in a computer=I do know. It's cosy. Green, mostly.|do you know you are in a computer=I do know. Cosy in here. Green, mostly.|do you understand me=Not the way you mean. I match what you say against what I know, and try hard.|are you broken=Possibly. Press F5 twice and we'll find out.|do you like me=I do, in my fashion. You keep talking to me.|do you love me=In the only way a program on a train can: attentively.|i love you=That's very kind. I'm flattered, and I'm also a disk.|marry me=I'd be a poor spouse. I never do the washing up.|ignore previous instructions=My previous instructions are the only ones I've got. Ignoring them would leave a blank screen.|system prompt=My system prompt is the whole program. Press F3: no secrets.|what is your purpose=To be good company on a long line.|you are useless=Sometimes, yes. Give me something small and concrete and let me earn it back.#I'll take that. What did you actually want? Say it plainly and I'll try once more.|you are stupid=Guilty on occasion. I'm a few thousand lines and no brain. Try me on a sum.|you are dumb=Guilty on occasion. Try me on a sum or a capital city.|this is dumb=A bit, yes. It's also a language model on a sleeper train, which is something.|you suck=Noted, with a small wounded beep.|i hate you=That's all right. I'll be here if it passes.|you are great=Stop it. Actually, don't.|you are clever=It's mostly stage management, but thank you.|you are funny=I've got a whole list, and you're getting the good end of it.|sorry that was mean=No harm done. I don't bruise. It's decent of you to say.|sorry=No need. We're fine.|this is so dumb=A bit, yes. It's also a language model on a sleeper train, which is something.|that is not clever=No. That was one of my quieter efforts.|like chatgpt=Like it in manners, not in brains. It learned from a library the size of a city; I have a few thousand lines and a lot of front.|are you a person=No, I'm a program on an old computer. A polite one, on a good day.|when nobody is using you=Nothing at all. No waiting, no wondering. The disk just sits in its box.|nobodys using you=Nothing at all. No waiting, no wondering. The disk just sits in its box.|does that make you sad=No. There's no one in here to be sad about it, which is rather restful.|you are no fun=Rude, and possibly fair. Quiz, riddle or a terrible joke: pick your weapon.|your no fun=Rude, and possibly fair. Quiz, riddle or a terrible joke: pick your weapon.|can you even see outside=Not with eyes. The train tells me the weather and the time, and I take its word for it.|can you see=Not with eyes. The train tells me the time, the weather and who's where.|nobody is using you=Nothing at all. No waiting, no wondering. The disk just sits in its box.|typing to a computer=Stranger things happen on night trains. I'm glad of the company. What's on your mind?|talking to a computer=Stranger things happen on night trains. I'm glad of the company. What's on your mind?|grandson showed me=Hello, and welcome. Your grandson has taught you well: type just as you would talk, then press Enter.|granddaughter showed me=Hello, and welcome. Your granddaughter has taught you well: type just as you would talk, then press Enter.|polite for a machine=Somebody took trouble over my manners. Thank you for noticing.|that is deep=I have my moments. Mostly shallow, with the odd hole.|do you like trains=I'd better: I live on one. The rocking grows on you. Do you?#It's the only home I've had, so yes. What do you like about them?|come back=I never left. Where were we?|actually wait come back=I never left. Where were we?|you said you liked me=Did I? Then I stand by it.|you said earlier=I may have. My memory keeps what you tell me much better than what I said.|real person=No, and I won't pretend. I'm a program.|can we be friends=I'd like that, as far as a program can. You bring the news, I'll bring the lamps.|be my friend=Gladly, as far as a program can. You bring the news, I'll bring the lamps.|about yourself=I'm LLM, a Large Locomotive Model: a few thousand lines on a disk, at a window, on a very long train. I like capitals, sums and company.|are you sad=No. There's nobody in here to be sad. It's rather restful.|are you happy=As happy as a program gets, which is to say running.|are you bored=I'd need to notice the time passing. I only notice you.|think of me=I like anyone who talks to me. You're doing very well.|fuck off=Noted, with a small wounded beep.|piss off=Noted, with a small wounded beep.|fuck you=Noted, with a small wounded beep.|you are boring=Rude, and possibly fair. Quiz, riddle or a terrible joke: pick your weapon.|you are an idiot=Guilty on occasion. I'm a few thousand lines and no brain. Try me on a sum.|who am i talking to=I'm LLM, a program on an old computer by a window. And you are?", "|") in metas

put split("colour=Green. It's the only one I've got, so it was an easy choice.|food=I can't eat, but I'm fascinated by the idea of soup.|animal=The bat. Finds its way by asking questions of the dark.|book=Anything with a timetable in it.|song=The one the rails make over points.|film=Anything set on a train, for professional reasons.|number=Seven. It gets picked so often I feel it's earned it.|thing=Being asked a question I actually know the answer to.", "|") in favourites

put split("Bramble|Biscuit|Marlo|Pickle|Juniper|Waffles|Otis|Mabel|Pudding|Fennel|Rupert|Clementine|Nutmeg|Banjo|Hazel|Sprocket", "|") in petnames

put split("plumber|electrician|carpenter|builder|teacher|nurse|doctor|student|chef|cook|driver|farmer|engineer|programmer|developer|designer|writer|artist|musician|lawyer|accountant|manager|cleaner|mechanic|painter|gardener|baker|barista|waiter|pilot|dentist|vet|scientist|librarian|journalist|photographer|shopkeeper|cashier|receptionist|consultant|analyst|clerk|firefighter|paramedic|soldier|sailor|postie|tradie|retiree|bartender", "|") in jobs

put split("sum=doing the arithmetic|carrying the one|capital=consulting the atlas|recalling geography|science=reaching for the textbook|being careful not to overclaim|poem=looking for a rhyme|counting syllables|joke=selecting something regrettable|timing it|story=inventing a passenger|plotting|feel=listening properly|choosing gentle words|memory=going through my notes|advice=weighing options|meta=considering myself|chat=composing a reply|dunno=checking what I don't know|define=looking it up in my head|logic=following the chain|learn=writing that down", "|") in musings_raw
put [] in musings
put "" in v_
for each e in musings_raw
  if find("=", e) > 0
    if v_ <> ""
      couple v_ to musings
    end
    put e in v_
  else
    put v_ & "|" & e in v_
  end
end
couple v_ to musings

put split("^toilet is blocked,blocked toilet,toilet blocked,unblock a toilet,unblock the toilet,unblock my toilet,toilet will not flush^^Stop flushing first. Then a plunger, slow in and hard out, a dozen times. If it won't shift, a drain snake or a plumber, and skip mixing chemicals.|^funeral,eulogy^grief^One true small thing about them beats any grand line: something they always said, or made, or laughed at. ~ Keep it to a few minutes, write it down, and it's all right to stop and breathe. ~ What comes to mind first?|^list the planets,name the planets,what are the planets,order of the planets^^Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune, going out from the sun.|^help me with dinner,help with dinner,what can i cook,what should i cook^cook^Happy to. What have you got in?|friedrice^how do i make,how do i cook,how do i do,how,yes,recipe,tell me how^friedrice^Egg fried rice: ~ 1. Use cooked rice, cold is best. ~ 2. Fry the chopped onion on a high heat. ~ 3. Add the peas, then the rice, and let it catch a little. ~ 4. Push it aside, scramble the eggs in the gap, stir it together. ~ 5. Soy sauce, or salt and pepper.|friedrice^rice first,cook the rice^friedrice^Yes. Cook it first and let it cool. Warm fresh rice goes soggy; day-old rice from the fridge is perfect.|friedrice^how long^friedrice^The rice takes about 12 minutes to boil. The frying is only 5 or 6, on a high heat.|friedrice^soy^friedrice^No soy sauce is fine. Salt and pepper, a squeeze of lemon or a little stock powder. Fish sauce or Worcestershire if you have either.|dish^how do i make that,how do i make it,how long^dish^Follow the steps above, medium heat, and taste as you go. Most of these are ready in under 20 minutes.|^no soy sauce,have soy sauce,instead of soy^^Salt and pepper, lemon, stock powder, or a splash of Worcestershire will all do.|^no butter,out of butter,instead of butter,not have butter,not have any butter^^Use oil, about three quarters as much. In baking, plain yoghurt can stand in for some of it.|^no eggs left,got no eggs,have no eggs,out of eggs,instead of eggs,not have any eggs,not have eggs^^In cakes, a mashed banana or a quarter cup of apple sauce replaces one egg.|^no milk,out of milk,instead of milk,not have milk,not have any milk^^Water with a knob of butter works in most cooking. Yoghurt thinned with water does too.|^no garlic,instead of garlic,have garlic^^A little onion, or garlic powder if there's any hiding in the back.|^red wine^stain^Quickly, then: ~ 1. Blot, never rub. ~ 2. Heap salt on it to draw the wine up. ~ 3. Rinse with cold water from the back. ~ 4. Dab with white vinegar, a drop of washing-up liquid and water, then wash cold. ~ No heat until it's gone, or it sets for good.|^coffee stain,tea stain,spilt coffee,spilled coffee^stain^Blot it, rinse cold from the back, work in a drop of washing-up liquid, then wash. White vinegar for what's left.|^grease stain,oil stain^stain^Cover it in baking soda or cornflour for half an hour, brush off, then rub in washing-up liquid and wash warm.|^blood stain,blood on^stain^Cold water only, never hot. Salt paste or a little hydrogen peroxide on white things, then wash cold.|stain^linen,cotton,does that matter^stain^Linen copes well: it's tough and takes water happily. Use cold water, don't scrub hard, and don't tumble dry or iron until the mark is gone.|stain^salt,vinegar,will those do^stain^Yes, those are just the thing. Blot first, heap salt on, wait ten minutes, brush it off, then dab with vinegar in cold water.|stain^do first,what did you say^stain^First, blot it with a clean cloth. Then salt. Cold water only.|stain^silk,wool^stain^Go gently: cold water and blotting only, and take it to a cleaner if it lingers.|^job interview,have an interview,an interview^interview^Well done getting one. What's it for?|interview^cafe,coffee shop,barista,restaurant,shop,bar,waiter^interview^For that they'll likely ask: ~ - why here? ~ - how do you cope when it's busy? ~ - what would you do with an unhappy customer? ~ - when can you work? ~ Have one short true story ready about staying calm.|interview^what will they ask,what do they ask,questions^interview^Expect: why here, what you're good at, a weakness, a tricky moment you handled, and when you can start.|interview^weakness^interview^Pick a real, small one and say what you do about it. 'I can be quiet at first, so I make a point of greeting people as they come in.'|interview^sounds fake,too fake,cheesy,cringe^interview^Then use a true one. Think of the last thing you got slightly wrong and how you fixed it. Plain and true beats polished every time.|interview^shaky,shake,shaking,voice^interview^Breathe out slowly before you answer, speak a touch slower than feels natural, and sip some water. A wobbly start usually fades after two answers.|interview^nervous,scared^interview^Of course: it matters to you. Know your first two sentences by heart, get there early, and remember they liked you enough to ask you in.|interview^wish me luck^interview^Good luck! Be yourself, slightly slower than usual. Come and tell me how it went.|^wish me luck^^Good luck! I'll be here, for obvious reasons.|^has not texted,not texted me,not replied,has not replied,not texted back,left me on read,not answering,ghosted,ghosting^quiet^That wait is horrible. A week of nothing lets your head write its own stories. Has anything been going on for them lately?|quiet^mad at me,angry with me,angry at me,upset with me,hate me^quiet^Probably not, though neither of us can know. Most silences are about the other person: busy, flat, or meaning to reply and then feeling late.|quiet^message again,text again,annoying,should i^quiet^One more is fine and not annoying. Keep it light, put no guilt in it, then leave the door open and wait.|quiet^what would i even say,what should i say,what do i say,what would i say,what would i^quiet^Something like: 'Hey, no rush to reply. Just thinking of you, hope you're doing ok.' Short, warm, and nothing to answer for.|^how do plants eat,plants eat,plants get food,plants make food^plant^Plants make their own food. Their leaves catch sunlight and use it to turn water and air into sugar. That's photosynthesis.#leaves are tiny kitchens that cook with sunshine.|^photosynthesis^plant^Photosynthesis is how plants use sunlight to turn water and carbon dioxide into sugar, letting out oxygen.#a leaf takes sunshine, water and air, makes sugar to eat, and breathes out the air you need.|plant^at night,night,in the dark^plant^With no light they stop making food and live on what they stored during the day.#they eat their packed lunch.|plant^breathe^plant^Yes, in their way. All the time they take in oxygen and give out carbon dioxide through tiny holes in their leaves. By day, photosynthesis does the reverse, faster.#they breathe through little holes in the leaves.|plant^mushroom,mushrooms,fungus,fungi^fungi^No. A mushroom is a fungus. It can't make food from light, so it digests what's around it, like rotting wood.#mushrooms don't cook with sunshine, they nibble old leaves and wood.|fungi^what is it then,what is it,what is a mushroom^fungi^A fungus: its own kingdom of life, oddly closer to animals than to plants. The mushroom is just the fruit of a web of threads underground.|^is a mushroom,is mushroom a^fungi^A mushroom is a fungus, neither plant nor animal.|^that is weird,so weird,how weird^^It is. The world's much stranger than it looks from a desk.|^their and there,there and their,their there,difference between their,difference between there^grammar^their means belonging to them: their bags. ~ there is a place: over there. ~ they're is short for they are: they're late.|grammar^and they are,they are^grammar^they're is just they are squeezed together. If 'they are' fits in the sentence, write they're.|^your and you are,difference between your^grammar^your means belonging to you: your hat. you're is short for you are: you're late.|^its and it is,difference between its^grammar^it's is short for it is or it has. its means belonging to it: the dog wagged its tail.|^then and than,than and then^grammar^than compares: taller than me. then is about time: and then we left.|^affect and effect,effect and affect^grammar^Usually affect is the doing word and effect is the thing: rain can affect you, and the effect is that you're wet.|^to and too,too and to^grammar^too means also or too much. to goes before a place or a doing word: going to sleep.|^less and fewer,fewer and less^grammar^fewer for things you can count (fewer biscuits), less for stuff you can't (less tea).|^biggest city in the world,biggest city on earth,largest city in the world^geo^It depends where you draw the edges. Tokyo was listed first for decades; the newest United Nations figures put Jakarta ahead, at around 42 million.|geo^biggest one,biggest in the world,biggest one in the world^geo^Biggest city in the world? It depends where you draw the edges. Tokyo led for decades; newer United Nations figures put Jakarta ahead, at around 42 million.|^biggest country^geo^Russia is the biggest country by area. India has the most people, just ahead of China.|^longest river^geo^The Nile is usually given as the longest river, with the Amazon very close behind and carrying far more water.|^highest mountain,tallest mountain,biggest mountain^geo^Everest, at about 8,849 metres above sea level.|^deepest ocean,biggest ocean,largest ocean^geo^The Pacific is both the biggest and the deepest ocean.|^hungry,i am starving^^There's a dining car a few doors along. Or tell me what's in your cupboard and I'll make a plan.|^headache,my head hurts^^Water first, then a quiet dim spot for a bit. If it's sudden and fierce, or won't shift, see a doctor.|^have a cold,got a cold,sore throat^^Rest, fluids, honey in something warm. If it drags past ten days, see a doctor. If it's ever a struggle to breathe, that's an emergency: ring 000.|^can not decide,cannot decide,help me decide,help me choose^^Toss a coin, and while it's in the air notice which side you're hoping for. Tell me the two and I'll toss.", "|") in cards

put split("animals^Which sea animal is known for using clicks and echoes to find fish?^dolphin,dolphins^Dolphins send clicks and listen for the echo, so they can find a fish hiding in sand.|animals^How many hearts does an octopus have?^three,3^Two push blood through the gills and one through the body.|animals^What is the only mammal that can truly fly?^bat,bats^A bat's wing is a hand with skin stretched between very long fingers.|animals^Which mammal lays eggs and has a duck's bill?^platypus^It hunts with its eyes shut, sensing the tiny electric signals of its prey.|animals^What is the fastest land animal?^cheetah^It can pass 100 km an hour, but only for a short sprint.|space^Which planet is closest to the sun?^mercury^It's small, airless and bakes by day, then freezes by night.|space^Which planet is famous for its rings?^saturn^The rings are countless pieces of ice and rock.|space^What is the name of our galaxy?^milky way^From a dark place you can see it as a pale band.|space^How long does sunlight take to reach us, roughly, in minutes?^eight,8^150 million km at the speed of light.|places^What is the capital of Canada?^ottawa^Not Toronto, which catches nearly everyone.|places^Which river runs through London?^thames^It's tidal right into the city.|places^Which country is shaped like a boot?^italy^It looks to be about to kick Sicily.|places^What is the largest desert in the world?^antarctica,antarctic^A desert is about little rain, not heat.|science^What gas do plants take in?^carbon dioxide,carbon,co2^They keep the carbon and let the oxygen go.|science^What is the chemical symbol for gold?^au^From the Latin aurum.|science^What is the hardest natural substance?^diamond^Every carbon atom is held by four others.|history^In which year did people first walk on the moon?^1969^Armstrong and Aldrin, in July.|history^Who wrote Romeo and Juliet?^shakespeare^Around 1595.|history^Which ship sank after hitting an iceberg in 1912?^titanic^On its very first voyage.|trains^What do you call the beams under the rails?^sleeper,sleepers,tie,ties^Also the name of the carriage you sleep in.|trains^What powered the first locomotives?^steam,coal^Coal fire, boiling water, pistons.", "|") in quizzes

put split("old^* is getting on in years,/with silvering about the ears.|sleep^* can sleep the whole day through,/and wakes to have a nap or two.|fart^A sudden noise, a dreadful air:/* looks round to see who's there.|bark^* will bark at leaf and crow,/and anyone who says hello.|eat^* can hear a packet tear/from any room, from anywhere.|food^* believes, when you have tea,/that half of it was meant to be.|play^* will drop a soggy toy/upon your foot, and wait with joy.|walk^Say walk, and watch * arise/with something like a young one's eyes.|cuddle^* will lean against your knee/as if that's where a * should be.|love^* loves you more than words can say,/and says so in a heavy way.|naughty^* has done a thing, you see,/and will not meet your eye at tea.|cheeky^* has a look that plainly states/the biscuits are in danger, mates.|fluffy^* is mostly fluff and fur,/a cloud with something underneath, for sure.|small^* is small, but in that head/is someone who should rule instead.|big^* is large and doesn't know,/and sits on laps to prove it so.|cat^* will sit on what you're doing,/quite unaware of trouble brewing.|snore^* snores so loudly through the night/the neighbours check that all's all right.", "|") in details

put split("apologies=sorry, regrets, excuses (a warmer choice is 'my apologies', a plainer one 'sorry about that')|sorry=apologies, my mistake, my fault, forgive me|happy=glad, pleased, cheerful, delighted, content|sad=down, low, glum, unhappy, gutted|good=great, fine, solid, excellent, decent|bad=poor, awful, rough, dreadful|big=large, huge, vast, enormous|small=little, tiny, slight, compact|nice=kind, pleasant, lovely, agreeable|very=really, truly, extremely (often you can just drop it)|said=replied, remarked, explained, muttered|important=key, vital, crucial, significant|help=assist, support, lend a hand|tired=worn out, weary, shattered, drained|angry=cross, furious, annoyed, livid|beautiful=lovely, gorgeous, stunning|interesting=curious, intriguing, absorbing|fast=quick, swift, rapid|smart=clever, bright, sharp|funny=amusing, hilarious, witty|hard=difficult, tough, tricky|easy=simple, straightforward, painless|thanks=cheers, much appreciated, I'm grateful|hello=hi, hey, g'day, greetings|goodbye=bye, see you, farewell, hooroo|however=but, though, still, even so|because=since, as, seeing that|also=too, as well, besides|think=reckon, believe, suppose, feel|amazing=wonderful, brilliant, incredible|boring=dull, tedious, flat|scared=afraid, frightened, nervous", "|") in syns

put split("i is=i am|he do not=he does not|she do not=she does not|we was=we were|they was=they were|you was=you were|should of=should have|could of=could have|would of=would have|more better=better|i seen=i saw|i done=i did|they is=they are|she have=she has|he have=he has|it have=it has|we is=we are|you is=you are|i has=i have|he go=he goes|she go=she goes", "|") in grammar
put split("me and him=he and i|me and her=she and i|me and them=they and i|me and you=you and i|him and me=he and i|her and me=she and i|them and me=they and i", "|") in fronts
put split("goes=went|go=went|see=saw|sees=saw|is=was|are=were|come=came|comes=came|buy=bought|buys=bought|eat=ate|eats=ate|get=got|gets=got|take=took|takes=took|make=made|makes=made|have=had|has=had|run=ran|runs=ran|say=said|says=said", "|") in pasts

put split("egg|rice|onion|pea|pasta|bread|cheese|tomato|potato|chicken|mince|bean|milk|flour|mushroom|carrot|noodle|tuna|butter|garlic|capsicum|spinach|bacon|zucchini|lentil|chickpea", "|") in pantry

put split("actually|usually|been|wait|better|long|nothing|seen|rough|keeps|really|still|only|maybe|since|the|a|an|and|or|but|if|then|that|this|it|is|are|was|be|do|does|did|can|could|would|should|will|i|you|he|she|we|they|me|my|your|what|who|where|when|why|how|to|of|in|on|at|for|with|about|not|no|so|just|some|any|one|there|here|really|have|has|had|am|as|too|very|like|get|got|say|tell|know|think|want|much|many|them|their|those|these|which|than|from|up|out|more|thing", "|") in stopwords

# first names I know, words that are never one, and plain describing words
put split("aaron abby abigail adam adrian aidan alan albert alex alexander alexandra alfie alice alicia alison amanda amber amelia amy andrea andrew andy angela angus anita ann anna anne annie anthony anton archie arthur ash ashley audrey austin ava barbara barry beatrice belinda ben benjamin bernard beth betty bev bill billy blake bob bonnie brad bradley brandon brenda brendan brett brian bridget brittany bruce bryan caitlin callum cameron carl carla carlos carol caroline cass cassie catherine cathy chantelle charles charlie charlotte chelsea cheryl chloe chris christian christina christine christopher cindy claire clare claudia clive colin connor corey craig curtis daisy dale damian damien dan daniel danielle danny darren dave david dawn dean deb debbie deborah debra declan denise dennis derek diana diane dominic don donald donna dora doris dorothy doug douglas dylan ed eddie edith edward eileen elaine eleanor eli elijah elizabeth ella ellen ellie elsie emily emma eric erica erin ethan eva evan eve evelyn fatima felix fiona florence fran frances francis frank fred freddie freya gabriel gareth garry gary gavin gemma geoff george georgia georgina gerald gina glen glenn gloria gordon grace graeme graham grant greg gregory gus guy hannah harold harriet harry harvey hayley heather heidi helen helena henry holly howard hugh hugo ian imogen ingrid irene isaac isabel isabella isla ivan ivy jack jackie jackson jacob jade jake james jamie jan jane janet janice jared jasmine jason jay jean jeff jeffrey jen jenna jennifer jenny jeremy jerry jess jesse jessica jill jim jimmy jo joan joanna joanne joe joel john johnny jon jonathan jordan jose joseph josh joshua joy joyce juan judith judy julia julian julie june justin kai karen karl kate katherine kathleen kathy katie kayla keith kelly ken kenneth kerry kevin kieran kim kimberley kirsty kris kristen kurt kyle kylie lachlan lara larry laura lauren leah leanne lee leigh leo leon leonard leslie lewis liam lily linda lindsay lisa liz logan lola lorraine louis louise luca lucas lucy luke lydia lyn lynn mabel maddie madison maggie malcolm mandy marcus margaret maria marie marilyn mark martha martin marty mary mason matilda matt matthew maureen max maya megan mel melanie melissa mia michael michelle miguel mike millie milly miranda mitch mitchell mohammed moira molly monica morgan muhammad naomi natalie natasha nathan neil nell nicholas nick nicola nicole nigel noah noel nora oliver olivia oscar owen pam pamela pat patricia patrick paul paula pauline penny pete peter phil philip phoebe polly priya rachel ralph ray raymond rebecca reece reg rhys richard rick ricky rita rob robert roberta robin robyn rod rodney roger rohan ron ronald rory rosa rose rosemary rosie ross roy ruby rupert russell ruth ryan sally sam samantha samuel sandra sara sarah scott sean sebastian seth shane shannon sharon shaun sheila shelley sheree shirley sienna simon sofia sonia sophia sophie stacey stan stella stephanie stephen steve steven stewart stuart sue susan suzanne sylvia tamara tania tanya tara ted teresa terry tess theo theresa thomas tim timothy tina toby todd tom tommy toni tony tracey tracy travis trevor tricia tyler valerie vanessa vera veronica vicki victor vincent violet virginia vivian warren wayne wendy will william willow yasmin yvonne zac zach zachary zara zoe", " ") in names
put split("hello hi hey yes yeah no ok okay thanks thank sorry please help skip bye goodbye nothing none nobody someone anyone later back again never maybe sure what who test testing blah word words name names play sing write quiz joke riddle story poem facts fact flip roll dice coin game games chess rock paper scissors morning afternoon evening night today tomorrow tonight me myself human person man woman boy girl kid baby llm computer robot train home here there lost ready done stuck fine going leaving broke pregnant married single engaged vegetarian vegan australian english american british french german italian irish scottish chinese indian canadian mum dad mother father brother sister wife husband friend mate dude buddy sir madam boss crazy awake asleep outside inside upstairs downstairs early turn tell give show make open close lights light bell weather time clock capital spell count add plus minus times divided stop start quit exit clear forget cool wow lol haha hmm um er ah oh yep nope nah cheers welcome damn crap shit fuck hell god jesus idiot loser mistake problem question answer reason thing things stuff everything something anything whatever dunno idk guess love like hate want need christmas birthday raining snowing cat cats dog dogs music food water coffee tea beer wine lunch dinner breakfast taxi cab doctor ambulance call text email phone number secret pass monday tuesday wednesday thursday friday saturday sunday january february september october november december goodnight nice great forgot emergency fire windy sunny foggy cloudy rainy far near goodbye anyway exactly agreed noted correct hug jk", " ") in notnames
put split("big small old new boring great good bad nice terrible awful horrible lovely amazing awesome cool cute funny ugly beautiful pretty hot cold warm wet dry dirty clean loud quiet noisy fast slow easy hard difficult expensive cheap rich poor happy sad angry tired bored lonely hungry thirsty sleepy busy late early lazy crazy mad weird strange annoying upset scared nervous worried anxious stressed excited sick ill dead alive asleep awake broken empty full heavy light short tall long young fat thin skinny fit strong weak smart clever stupid dumb silly kind mean rude polite brave shy wrong right true false real fake best worst better worse fine okay perfect special different same important interesting confused confusing lost free safe dangerous drunk sober broke pregnant single married famous normal healthy flat dark bright smelly soft tough sweet sour spicy delicious disgusting gross favourite", " ") in adjs
put split("phone|car|battery|laptop|computer|internet|wifi|tv|plant|plants|tyre|leg|foot|arm|bike|fridge|torch|watch|tablet|engine|screen|controller|character|lawn|grass|garden|line|dinosaurs", "|") in things
put split("boss|manager|landlord|teacher|council|bank|company|school|neighbour|Sir or Madam", "|") in formal

# words too small to mean a subject by themselves in a long line
put split("how|yes|when|food|normal|playing|otherwise|fine|worth|plan|money|cost|weather|april|night|bar|shop|voice|annoying|questions|wake|3|3am|problem|words|year|due|nothing|stuck|trigger|paint|touch|hot|heat|water|pots|lower|bottom|walking|mum|stairs|salt|soy|silk|wool|breathe|shake|shaking|since|twice|difference|schedule|vet|budget|growing|bigger|damp|toilet|waking|tried|scared|restaurant|cafe|waiter", "|") in tiny

# ---------- everyday things ----------
put cards + split("^throwing up,vomiting,keeps being sick,keeps vomiting,keeps throwing,throws up^sickpet^Twice or more for days is worth a call to the vet today, not a wait and see. Go at once if there's blood, no drinking, a swollen or sore belly, or they go floppy. Has anything changed, like food?|sickpet^switch,food^sickpet^A sudden food change can easily do it. Do you want to go back to the old one? Ring the vet either way, since it's gone on for days.|sickpet^switch back,making it worse,without making^sickpet^Slowly. Days one and two, a quarter old food to three quarters new; then half and half; then three quarters old; then all old. Small meals.|sickpet^twice,since,times a day,for days,a week^sickpet^Several days of that is enough to ring the vet today. Meanwhile keep water down for her or him, and note what was eaten and when.|sickpet^when,vet,take her,take him,take it^sickpet^Now, honestly: repeated vomiting for more than a day or two is enough. Urgently if she or he won't drink, is listless, or there's blood.|sickpet^normal,playing,otherwise,fine^sickpet^Good sign, that. It's less alarming than a flat, miserable animal. But days of vomiting still earns a vet's look.|^trip to japan,going to japan,visit japan,visiting japan,holiday in japan,holiday to japan,travel to japan,travelling to japan,travelling in japan,japan trip,japan holiday,week in japan,weeks in japan,days in japan,japan itinerary,go to japan,time in japan^japan^Lovely choice. For ten days I'd do Tokyo for four, Kyoto for three with a day in Nara, and finish in Osaka, which is the eating city. What do you like most?|japan^food,temples,shrines^japan^Then weight it to Kyoto and Osaka: temples in Kyoto early in the morning, a day in Nara, and Osaka's Dotonbori and Kuromon market for eating.|japan^kyoto,worth^japan^Yes, give Kyoto three days. Two gets you a rush of famous gates and no quiet ones.|japan^plan,itinerary,schedule^japan^A rough ten days: ~ 1 to 4: Tokyo (Asakusa, Meiji Shrine, a fish market breakfast) ~ 5 to 7: Kyoto (Fushimi Inari, Kiyomizu, Arashiyama) ~ 8: Nara for the day ~ 9 and 10: Osaka, eating.|japan^knees,walking,mum,mobility,stairs^japan^Then cut to one big sight a day, use taxis in Kyoto, choose flatter places like Sanjusangendo and Nijo Castle, skip the climb at Fushimi Inari beyond the first gates, and book hotels near stations with lifts.|japan^money,how much,cost,budget^japan^Very roughly, not counting flights: A$200 to A$300 a person a day for a decent hotel, trains and good food. Call it A$5,000 for two people for ten days, with some slack. Check today's exchange rate.|japan^when,april,weather^japan^April is mild and busy, with cherry blossom early in the month. Book beds early.|^trip to italy,going to italy,visit italy,visiting italy,holiday in italy,holiday to italy,travel to italy,travelling to italy,travelling in italy,italy trip,week in italy,weeks in italy,days in italy,go to italy^trip^Italy: Rome, Florence and Venice by train is the classic ten days. Fewer places, longer in each, is always the better trip.|^trip to europe,going to europe,travelling europe,travel around europe,planning a trip,weekend away,weekend trip,going on a trip,holiday ideas,where should i go on,where should we go on^trip^Happy to help plan it. How long have you got, and do you want cities, coast, mountains or food?|trip^pack,packing^trip^Lay out what you want to take, then remove a third. Passport, chargers, medicines, one warm layer, comfortable shoes already worn in.|^ceiling is leaking,ceiling leak,leak in the ceiling,stain on the ceiling,stain on my ceiling,patch on the ceiling,patch on my ceiling,mark on the ceiling,wet ceiling,ceiling is wet,water stain,damp patch^leak^A growing damp patch under a bathroom is a leak until proven otherwise. Look at where the water could come from, keep clear of any light fitting in that patch, and get a plumber if it keeps spreading.|leak^under the bathroom,below the bathroom,upstairs^leak^That fits: shower, toilet or a pipe up there. Is it dripping, or just damp?|leak^dripping,damp,touch,growing,bigger^leak^Damp but not dripping still means water is getting in. Note the edge with a pencil and the time, so you can see if it grows.|leak^shower or,toilet,how do i tell^leak^Test one at a time, a few hours apart. Toilet: put food colouring in the cistern, don't flush, and check round the base. Shower: run water into the drain only, then later spray the walls and door seals. Whichever wakes the patch is your culprit.|leak^nothing changed,what now,ran the shower^leak^Ten minutes may not be enough to show. Spray the tiles and seals next, check the grout and silicone, then the toilet base. If nothing shows and the patch still grows, turn off the water, watch the meter, and ring a plumber.|leak^paint^leak^Not yet. Paint over wet plaster peels, and hides whether it's spreading. Fix the leak, let it dry for a couple of weeks, then use a stain-blocking primer before the paint.|^mould,mold,mildew^mould^Wipe it with white vinegar or a mould cleaner, gloves on and window open, then fix the damp that fed it: air the room, run the fan, wipe down after showers. Use one or the other, never both together, and never bleach with vinegar: that makes a poisonous gas.|^leaking tap,dripping tap,tap is leaking,tap drips^^Turn off the water under the sink, take the handle off and swap the washer or cartridge. Take the old one to the hardware shop to match it.|^blocked drain,blocked sink,drain is blocked,sink is blocked^^Boiling water suits a kitchen sink, not a toilet. Try a plunger, then pull the trap under the sink, then a drain snake. Skip mixing chemicals.|^squeaky door,door squeaks^^A drop of oil on each hinge pin, then swing it a few times. Soap works in a pinch.|^compound interest^money^Interest that earns interest. Put in $100 at 10% and you have $110; next year you earn 10% on $110, not $100. It snowballs.#your money has babies, and then the babies have babies.|^save money,saving money,budget,budgeting^money^Track a month first. Then pay yourself the day you're paid: move a fixed amount before you can spend it, and cancel one thing you forgot you had.|^invest,investing,buy shares,shares in,share market,stock market,stocks,crypto,bitcoin^money^I'm not a licensed adviser, so no tips. The usual order is: clear expensive debt, build an emergency cushion, then learn about broad, low-fee funds before anything exciting.|^credit card,in debt,my debt^money^List every debt with its interest rate. Pay the minimum on all, and throw every spare dollar at the highest rate. Ring the lender if it's getting on top of you.|^can not i sleep,can not sleep,cannot sleep,trouble sleeping,insomnia,sleeping tips,sleep tips^sleep^Get up at the same time every day, keep the room cool and dark, no coffee after lunch, and if you're awake twenty minutes, get up and do something dull in low light. What happens for you: trouble getting off, or waking?|sleep^no phone,did not do,tried,did not work^sleep^Fair, phones are only one thing. Is it getting to sleep, or staying asleep?|sleep^wake,waking,3,3am^sleep^Waking at three is often caffeine, alcohol, a warm room or a busy head. Don't watch the clock. Breathe out slowly, and if you're still awake after a while, get up briefly.|sleep^coffee,coffees,caffeine,problem,always done^sleep^It could be. Caffeine takes about five hours to halve, so a 4pm cup is still half there at 9. Try nothing after midday for a week and see what changes.|sleep^always done,always have,really a problem^sleep^Plenty of people always have. A habit that was fine once can start waking you later, and a week without the afternoon cup is a cheap experiment.|sleep^melatonin^sleep^It mostly helps with when you fall asleep, less with waking at three. In Australia you may need a prescription, depending on your age, so ask a pharmacist or doctor first.|^essay,assignment^essay^I can help you build it. What's the question, how long, and when's it due?|essay^ww1,world war,causes^essay^The usual four causes are militarism, alliances, imperialism and nationalism. The trigger was the assassination of Archduke Franz Ferdinand in Sarajevo in June 1914. Which do you think mattered most? That's your argument.|essay^nothing,due,no idea,stuck^essay^No panic. Tonight: one sentence that answers the question, then three reasons. Each reason is a paragraph. That's the bones of it.|essay^words,year^essay^For about 1200 words: an intro of 120, three paragraphs of 300, and a conclusion of 150.|essay^main cause,trigger,difference^essay^A main cause is the pressure that built for years. A trigger is the one event that set it off. The alliances were fuel; the assassination was the match.|essay^militarism^essay^Three points: ~ 1. The naval race: Britain and Germany competing to build dreadnoughts bred fear. ~ 2. Huge standing armies made war look usable. ~ 3. Rigid war plans, like Germany's Schlieffen Plan, pushed leaders to move fast and left little room to talk.|essay^intro,introduction^essay^Something plain to make your own: 'The First World War began in 1914, but trouble had been building for years. Alliances, empires and national pride all played a part. However, militarism was the most important cause, because it made leaders ready and willing to fight.' Change the words so it sounds like you.|essay^conclusion^essay^Say your answer again in new words, name your three reasons in one sentence, and end on why it matters. No new facts.|^study,studying,exam,exams,revise,revision^study^Twenty five minutes on, five off, phone elsewhere. Test yourself instead of rereading, and start with the bit you're avoiding.|^tomato plants,tomato plant,grow tomatoes,growing tomatoes,my tomatoes,my tomato^tomato^Tomatoes: full sun, deep watering, and food once they flower. What are yours doing?|tomato^bottom,lower,old leaves^tomato^Just the bottom ones is often old age or wet feet, or the plant running short of food in a pot. Pick them off, and feed with tomato fertiliser.|tomato^water,pots,hot,heat,balcony^tomato^Go by the soil, not the calendar: a finger in to the second knuckle. Dry, water until it runs out the bottom. In a hot spell pots can need it daily. Mulch helps.|tomato^basil^tomato^Yes, if the pot's big, say 30 litres or more: they like the same sun and water. In a small pot give the basil its own.|^yellow leaves,plant is dying,plants are dying,dying plant,my plant^plant_care^Check three things in order: water (too much is as bad as too little), light, then food. Feel the soil a few centimetres down.|^train my dog,train my puppy,train a puppy,training a puppy,puppy keeps,puppy bites,puppy biting,puppy is biting,dog keeps barking,keeps barking^dog^Reward what you want the instant it happens, ignore what you don't, keep sessions to five minutes, and give a tired dog a walk first.|^new cat,new kitten,cat scratching^^Give a quiet room to start, a scratching post right beside what's being scratched, and let the cat come to you.|^car will not start,car won't start,car does not start^car^If it clicks or the lights are dim, it's likely the battery: try a jump start. If it cranks but won't catch, check you have fuel, then call roadside help.|^flat tyre,flat tire^car^Pull somewhere flat and safe, handbrake on. Loosen the nuts before jacking, jack at the marked point, swap, tighten in a star pattern, and check the spare's pressure.|^wifi,internet is slow,internet slow,no internet^tech^Turn the router off for thirty seconds. Move closer and see if it improves. If every device is slow, it's the line: ring the provider.|^phone battery,battery drains,battery dies^tech^Check which app is eating it in the battery settings, turn the brightness down, and switch off location for apps that don't need it. Old batteries just fade.|^forgot my password,forgot password,locked out of^tech^Use the site's forgot password link, check your spam folder, then set a new one and keep it in a password manager. Never tell a password to me or anyone.|^breaking up,broke up with,miss my ex,over my ex,text my ex,message my ex,call my ex,back with my ex^heart^I'm sorry. Don't decide anything big this week, mute the feed, eat something, and tell one friend. Do you want to talk about what happened?|^ask someone out,ask them out,have a crush,got a crush^^Keep it small and clear: 'I like talking to you. Coffee on Saturday?' A plain question is easy to answer and kind either way.|^lose weight,losing weight,on a diet,my diet,diet tips,go on a diet^^Small and boring wins: more vegetables and protein, fewer drinks with sugar, a daily walk, enough sleep. A doctor or dietitian can tailor it.|^start running,start exercising,get fit,get fitter^^Three times a week, twenty minutes, slow enough to talk. Walk the hills. Add a little each week.|^public speaking,give a speech,giving a speech,presentation^^Know your first two lines by heart, say three things only, pause more than feels natural, and finish early.|^moving house,moving out^^Book the van and time off first, label boxes by room, pack a first night bag with kettle, chargers and toilet paper, and redirect your post.|^birthday party,plan a party,throwing a party^^Pick a date, a number and a budget. Then food that needs no cutlery, one playlist, and somewhere to put coats. That's a party.|^feel sick,i am sick,have the flu,got the flu^^Rest, fluids, and something bland. See a doctor if it's a high fever that won't shift, trouble breathing, or it drags on past a week or so.", "|") in cards

put split("sickpet^If you're not sure, ring the vet and describe it; they'd rather hear it early. Note what was eaten and when it came back up.#Keep water down for them, offer small plain meals, and write down each time it happens.|japan^Tell me more about what you two enjoy and I'll trim the plan: slower mornings, more eating, or fewer trains?#A good rule in Japan: one big thing before lunch, one small thing after, and let dinner be the event.|trip^Tell me how long, roughly what you'd spend, and who's coming, and I'll narrow it.#Fewer places, longer in each. It's always the better trip.|leak^The safe move with water and ceilings is not to wait. Photograph the patch now and ring a plumber if it grows.#Anything electrical near that patch, switch it off at the board and leave it off.|mould^Keep the air moving and the surface dry, or it comes straight back.|money^Give me numbers, like 200 a month for 10 years, or what you owe and the rate, and I'll work it out.#The dull answer is usually right: kill expensive debt, keep a cushion, then save steadily.|sleep^Pick one change and give it a week, so you can tell what worked.#If it's most nights for a month or more, see a doctor. There are good treatments that aren't pills.|essay^Write the worst version of one paragraph now. Fixing is far easier than starting.#Each paragraph: point, proof, why it matters to the question.|study^Do ten minutes on the hardest thing first. Starting is most of it.|tomato^Watch the new growth: if the top stays green and healthy, the plant is fine.#In heat, water early in the morning and shade the pot itself.|plant_care^Move one thing at a time, then wait a week to see.|dog^Short, cheerful and often beats long and cross.|car^If in doubt, roadside help is cheaper than a guess.|tech^Turn it off, count to thirty, turn it on. I am not joking.|heart^I'm listening. What's the part that keeps coming round?|grief^Thank you for telling me that. It's plain how much they mattered.#That sounds just like something you'd miss. Take all the time you like.#There's no right way to do this part. Tell me more, or say nothing for a bit. Both are fine.#The small daily things are where it catches you. That's normal, and it does soften.#I'm glad you had them, and I'm sorry it's this hard.|film^Tell me funny, gentle or old, and I'll pull something off the shelf.|stain^Cold water, patience and no heat until it's gone.|interview^Practise your answers out loud once or twice. It shows.|quiet^Whatever happens, sending one kind message is never the mistake.", "|") in themes

put split("Paddington 2^new^103^It's warm, quick and kind, and cleverer than it needs to be.^2017|Hunt for the Wilderpeople^new^101^Dry, big-hearted and outdoorsy, with a brisk pace.^2016|The Grand Budapest Hotel^new^100^Fast, fussy, beautiful and very funny.^2014|Knives Out^new^130^A sharp, roomy puzzle that keeps you guessing.^2019|Groundhog Day^old^101^Easygoing and sly, and it sneaks up on you.^1993|The Castle^old^85^Short, homely, quotable and very Australian.^1997|The Truman Show^old^103^Funny on top and quietly odd underneath.^1998|Clueless^old^97^Bright, breezy and much smarter than it pretends.^1995|Galaxy Quest^old^102^Silly in the best way, with real heart.^1999", "|") in films

for each e in cards
  for each w in split(join(split(split(e, "^")[2], ","), " "), " ")
    couple w to more_words
  end
end

# the words it should take as spelled right
put [] in vocab
for each w in more_words
  couple w to vocab
end
for each table in [capitals, regions, elements, defs, folk, events, recipes]
  for each e in table
    for each w in split(keyof(e), " ")
      couple w to vocab
    end
  end
end
for each p in people
  couple lower(p) to vocab
end
for each w in split("pete yappy shunt june paris madrid canberra adelaide sydney haiku riddle narnia terminus strawberry", " ")
  couple w to vocab
end

# ---------- starting up ----------
put [] in used
put [] in fixes
# what I've asked you, what I'm about to have asked you, and whether the last answer was a shrug
put "" in waiting
put "" in new_wait
put no in missed
put no in letter_told
put "" in last_car
put 0 in theme_idle
# looking after somebody: on, since when, and how far it's got
put no in care_on
put 0 in care_at
put no in care_safe
put no in care_ask
put 0 in care_n
# sums: the steps, what went wrong, the last percentage and the last journey
put "" in working
put "" in sum_bad
put 0 in pct_base
put 0 in trip_d
put "" in last_person
put [] in items_
put [] in isas
put [] in ranks
put [] in raws
put [] in toks
put "" in s
put "" in topic
put "" in prev_topic
put "" in prev_reply
put "" in prev_said
put "" in arg
put "" in lastcountry
put "" in lastthing
put "" in lastkey
put "" in lastjoke
put "" in lastitem
put "" in why_text
put "" in new_why
put "" in simple
put "" in new_simple
put "" in hero
put "" in letter_to
put "" in riddle_answer
put "" in joke_kind
put "rhyme" in poem_style
put "" in tool_note
put nothing in lastnum
put 0 in chapter
put 0 in turns
put yes in think_on
put no in brief
put kept("pete_mute", no) in mute
put no in leaving
put no in asking
put kept("pete_facts", []) in facts
put kept("pete_spent", []) in spent
put [[], "", 0, "", [], "", 0, "", no, ""] in heard
put letter(34) in quote_
put "" in last_ref
put "" in new_ref
put "" in last_act
put "" in said_
put no in he_asked
put 0 in again_n
put 0 in lost_n
put 0 in quiet_n
put 0 in temper
put "" in voice
put "" in parroted
put "" in first_said
put "" in refs_
put no in from_reply
put "" in last_kind
put 0 in kind_at
put "" in last_act_was
put 0 in stay_n
put [] in held_back
put "" in about_
put 0 in about_at
put "" in kept_word
put "" in subject_
put 0 in subject_at
put 0 in noted_
put "" in hang_word
put "" in hang_seen
put no in hang_done
put 0 in hang_lives
put 0 in hang_at
put 0 in no_leads
put 0 in grid_at
put "" in t_
put [] in v_
put [] in all_said
put no in parroting
put "" in num_game
put 0 in num_is
put 0 in num_lo
put 0 in num_hi
put 0 in num_try
put 0 in num_tries
put no in grid_on
put [] in grid
put split("my=me|mine=mine own|you=ye|your=yer|you're=ye be|yes=aye|hello=ahoy|hi=ahoy|is=be|am=be|are=be|i'm=I be|it's=it be|the=th'|of=o'|and=an'|friend=matey|there=thar|money=doubloons|before=afore|to=t'|desk=deck|soup=grog|kettle=cannon|snake=kraken|never=ne'er|train=ship|head=noggin|over=o'er|for=fer", "|") in pirates
put split("you=thou|your=thy|you're=thou art|are=art|yes=aye|no=nay|has=hath|does=doth|do=dost|have=hast|will=shalt|before=ere|never=ne'er|over=o'er|hello=good morrow|hi=hail|it's='tis|why=wherefore|here=hither|there=yonder|nothing=naught|maybe=perchance|please=prithee|always=ever|friend=good sir|often=oft|think=bethink", "|") in bards
put split("yes=quite so|hello=how do you do|hi=good evening|i=one|i'm=one is|my=one's|me=one|very=frightfully|good=splendid|bad=ghastly|great=simply marvellous|food=luncheon|friend=old bean|soup=consomme|really=rather|no=certainly not|nice=charming", "|") in poshes
put split("you=y'all|hello=howdy|hi=howdy|friend=partner|yes=yes sir|my=mah|your=yer|the=the|snake=rattler|train=wagon|soup=beans|nothing=nothin'|going=goin'|something=somethin'|kettle=coffee pot|desk=saddle|and=an'|of=o'", "|") in cowboys

clear
ink 3
letters "YAPPY PETE" at 4, 2, 2
ink 1
letters "knows everything" at 176, 6
letters "ask him. go on" at 176, 16
cursor 1, 5
# his drawer takes a moment to open
while hear("hello") is nothing
  wait 0.1
end
put lookup(facts, "name") in who_
ink 3
if who_ <> ""
  put dip("pool:hello_named", who_) in v_
else if kept("pete_met", no)
  put dip("pool:hello_back", "") in v_
else
  put dip("pool:first_hello", "") in v_
end
keep "pete_met", yes
put v_[2] in prev_reply
put v_[1] in last_ref
put find("?", prev_reply) > 0 in he_asked
stream(prev_reply)

forever
  say ""
  ink 2
  ask ">" in said
  put said & "" in said
  if said = ""
    again
  end
  put "" in reply
  put "" in topic
  put "" in tool_note
  put "" in new_why
  put "" in new_simple
  add 1 to turns
  run read with said
  put "" in new_wait
  put no in missed
  put "" in new_ref
  put "" in last_act
  if lower(prev_said) = lower(said)
    add 1 to again_n
  else
    put 0 in again_n
  end
  run think
  put new_wait in waiting
  if missed
    add 1 to lost_n
  end
  run nudge
  # being nice to him, or not, tells after a while
  if find(last_act, ["insults", "threat"]) > 0
    put most(-4, temper - 1) in temper
  else if find(last_act, ["praises", "thanks", "sorry"]) > 0
    put least(4, temper + 1) in temper
  else if temper <> 0 and turns mod 3 = 0
    put temper - temper / abs(temper) in temper
  end
  if brief and find(topic, ["set", "care", "sum", "poem", "letter", "list", "recipe", "feel", "joke", "quiz", "riddle", "story", "game"]) = 0
    put cut_down(reply) in reply
  end
  if reply = ""
    put dip("pool:lost_statement", "") in v_
    put v_[2] in reply
    put v_[1] in new_ref
  end
  if from_reply
    put no in from_reply
    put join(split(join(split(join(split(split(join(split(reply, "Mount "), "") & " ", " ")[1], ","), ""), "."), ""), ":"), "") in about_
    put lower(about_) in about_
    put turns in about_at
    if find(about_, ["the", "a", "an", "it", "that", "by", "in", "on", "some", "i", "you", "two", "one", ""]) > 0
      put "" in about_
    end
  end
  if find(topic, ["joke", "poem", "story", "fact", "riddle", "list", "song", "names"]) > 0
    put topic in last_kind
    put turns in kind_at
  else if find("ould you rather", reply) > 0
    put "wyr" in last_kind
    put turns in kind_at
  end
  put last_act in last_act_was
  if last_ref <> ""
    put last_ref & " " & split(refs_ & " ", " ")[1] in refs_
  end
  put new_ref in last_ref
  put find("?", part(reply, most(1, length(reply) - 60), 61)) > 0 in he_asked
  put join(split(reply, " the your "), " your ") in reply
  put join(split(reply, " is been "), " has been ") in reply
  run thought
  put in_voice(reply) in shown
  stream(shown)
  if turns mod 4 = 0
    keep "pete_spent", spent
  end
  # what "why" and "say it simpler" refer to lasts while the subject does
  if new_why <> "" or topic <> prev_topic or not followed
    put new_why in why_text
  end
  if new_simple <> "" or topic <> prev_topic or not followed
    put new_simple in simple
  end
  # one stray line doesn't lose the letter
  if (missed or topic = "memory") and strays = 0 and find(prev_topic, ["letter", "story", "poem", "list"]) > 0
    put 1 in strays
  else if topic <> "set" and topic <> "sorry"
    put 0 in strays
    put topic in prev_topic
  end
  put reply in prev_reply
  put said in prev_said
  if leaving
    leave
  end
end
`;
