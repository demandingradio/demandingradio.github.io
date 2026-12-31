/* Cricboy players: hidden attributes, the mapping from attributes to the engine's fitted effects, fictional name
   pools and the generator for every non-user cricketer in the world.

   Attribute scale (0-100, hidden from the player): 50 = an average Sheffield Shield regular in that skill.
   Batting composite 56 ~ an average Test top-order batter, ~71 ~ the best of the 2000s/2010s (fitted wicket
   effect -0.8), high 90s ~ Bradman. Bowling composite 50 = average frontline Shield bowler, ~70 = elite Test quick. */
(function (G) {
  'use strict';
  const CB = G.CB = G.CB || {};

  CB.BAT_ATTRS = ['DEF', 'ATT', 'PACE', 'SPIN', 'CON', 'RUN'];
  CB.BOWL_ATTRS = ['ACC', 'STK', 'CRA', 'STA'];
  CB.OTHER_ATTRS = ['FLD', 'FIT', 'MEN', 'KEEP'];
  CB.ATTRS = CB.BAT_ATTRS.concat(CB.BOWL_ATTRS, CB.OTHER_ATTRS);

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // fitted class means of the bowling effects (pace, spin): the engine's bowling W/R/B are on that scale
  // fitted class means of the bowling effects (pace, spin) and the batting anchor (Shield top-order mean wicket
  // effect = batting rating 50); read from the model export so ratings follow whatever fit is loaded
  const ANC = () => (CB.MODEL && CB.MODEL.anchors) || { batW: { shield: -0.48 }, batWs: -0.13, mu: { W: [0.2964, 0.506], R: [0.055, -0.0009], B: [-0.0642, -0.1825] } };
  const MU = new Proxy({}, { get: (o, k) => ANC().mu[k] });

  // batting survival composite -> wicket logit effect. Steeper at the top (greats are rarer and better than linear),
  // softer at the bottom so tail-enders spread over 0-30 instead of negative ratings.
  function fS(S) { return ANC().batW.shield - 0.015 * (S - 50) - 0.0007 * Math.max(0, S - 75) ** 2 + 0.0004 * Math.max(0, 30 - S) ** 2; }
  function fB(Q) { return 0.008 * (Q - 50) + 0.00035 * Math.max(0, Q - 75) ** 2 - 0.0006 * Math.max(0, 35 - Q) ** 2; }
  CB.batComposite = (a, vsSpin) => 0.45 * a.DEF + 0.35 * (vsSpin ? a.SPIN : a.PACE) + 0.20 * a.CON;
  CB.bowlComposite = (a, sub) => sub === 'fast' ? 0.5 * a.STK + 0.25 * a.CRA + 0.25 * a.ACC
    : sub === 'swing' ? 0.3 * a.STK + 0.45 * a.CRA + 0.25 * a.ACC
      : 0.4 * a.STK + 0.35 * a.CRA + 0.25 * a.ACC;

  // engine view of a player (p.e batting/fielding, p.bw bowling) from hidden attributes
  CB.effects = function (p) {
    const a = p.a;
    const att = a.ATT - 50;
    const e = {
      W: fS(CB.batComposite(a, false)) + 0.004 * att,
      Ws: fS(CB.batComposite(a, true)) + 0.004 * att + ANC().batWs,
      R: -0.04 + 0.011 * (0.5 * a.ATT + 0.3 * a.RUN + 0.1 * a.PACE + 0.1 * a.SPIN - 50),
      B: 0.02 + 0.013 * (0.8 * a.ATT + 0.1 * a.PACE + 0.1 * a.SPIN - 50),
      S6: 0.25 + 0.02 * att + (p.power || 0),
      ro: 0.02 * (50 - a.RUN),
      con: -0.004 * (a.CON - 50),
      drop: Math.exp(-(a.FLD - 50) / 35),
      fieldW: Math.max(0.3, 1 + (a.FLD - 50) / 60),
      keepDrop: Math.exp(-(a.KEEP - 50) / 30),
      byeMul: Math.exp(-(a.KEEP - 50) / 40),
    };
    let bw = null;
    if (p.bowls) {
      const t = p.sub === 'finger' || p.sub === 'wrist' ? 1 : 0;
      const Q = CB.bowlComposite(a, p.sub);
      bw = {
        t,
        W: MU.W[t] + fB(Q) + (p.sub === 'wrist' ? 0.03 : 0),
        R: MU.R[t] - 0.010 * (0.7 * a.ACC + 0.3 * a.CRA - 50) + (p.sub === 'wrist' ? 0.03 : 0),
        B: MU.B[t] - 0.011 * (0.6 * a.ACC + 0.4 * a.CRA - 50) + (t ? (p.sub === 'wrist' ? 0.06 : 0) : 0.003 * (a.STK - 50)),
        wd: -0.035 * (a.ACC - 50) + (t ? -0.5 : 0) + (p.sub === 'wrist' ? 0.4 : 0),
        nb: -0.03 * (a.ACC - 50) + (t ? -0.8 : 0.015 * (a.STK - 50)),
        spell: t ? 7 + (a.STA - 50) / 15 : 4.5 + (a.STA - 50) / 25,
        newBall: t ? 0 : (a.CRA - 50) / 25 + (p.sub === 'swing' ? 0.5 : 0) + (a.STK - 50) / 50,
        swing: p.sub === 'swing' ? 0.004 * (a.CRA - 50) : 0,
      };
      bw.q = bw.W - 0.55 * bw.R - 0.45 * bw.B - (MU.W[t] - 0.55 * MU.R[t] - 0.45 * MU.B[t]);
    }
    return { e, bw };
  };
  // refresh the cached engine view (after training/aging/perks)
  CB.refresh = function (p) { const x = CB.effects(p); p.e = x.e; p.bw = x.bw; return p; };

  // ---------------------------------------------------------------- names
  // The lists are in names.js. A surname like "van der Merwe" stays in one piece.
  const PARTICLE = /^(van|der|den|de|du|le|De|El|La|St|Te)$/;
  const surnames = s => { const out = []; let hold = ''; for (const w of s.split(' ')) { if (!w) continue; hold += (hold ? ' ' : '') + w; if (!PARTICLE.test(w)) { out.push(hold); hold = ''; } } return out; };
  const N = {};
  for (const k in CB.NAMES) {
    N[k] = CB.NAMES[k].map(g => { const l = [...new Set(surnames(g.l))]; return { f: [...new Set(g.f.split(' ').filter(Boolean))], l, w: g.w || l.length }; });
    N[k].total = N[k].reduce((t, g) => t + g.w, 0);
  }
  CB.nameGroups = nat => N[nat]; // for tools/namecheck.js
  // Real cricketers (international and well known first-class, past and present, and the usual short forms of their
  // names) and a few other famous people whose names the lists above could otherwise make by accident.
  // tools/namecheck.js finds them: run it with --banned after changing names.js, and paste what it prints here.
  const BANNED = CB.BANNED_NAMES = new Set(`
    Aamir Khan, Aamir Malik, Aaron O'Brien, Aaron Redmond, Aarya Desai, Abhijeet Kale, Abhishek Sharma, Abu Hasan, Adam Milne, Adeel Ali, Adeel Malik, Adeel Rasheed, Adil Ali,
    Adil Amin, Adil Malik, Adil Rashid, Aditya Jain, Adnan Rasool, Adnan Raza, Afif Hossain, Ahmed Bashir, Ahmed Hussain, Ahmed Raza, Ajaz Patel, Ajinkya Naik, Ajith Pai,
    Akash Chopra, Akeem Jordan, Akila Gunasekara, Akshaya Persaud, Alamin Hossain, Alauddin Babu, Albie Sutcliffe, Alec Fergusson, Alec Stewart, Alex Cusack, Alex Fergusson,
    Alex Stewart, Alex Tait, Ali Khan, Ali Naqvi, Ali Raza, Ali Rizvi, Ali Shah, Ali Zafar, Alick Athanaze, Alvin Greenidge, Amar Singh, Amari Goodridge, Aminul Islam, Amir Jamal,
    Amir Khan, Anamul Haque, Anamul Hasan, Andries Pretorius, Angus Fraser, Angus McKenzie, Angus Young, Ankit Kaushik, Ankit Kumar, Ankit Rajput, Ankit Sharma, Anthony Alleyne,
    Anthony Bramble, Anthony Gordon, Anthony Lewis, Aqib Ilyas, Aqib Javed, Aqib Khan, Arafat Bhuiyan, Arif Ahmed, Ariful Haque, Ariful Hasan, Ariful Islam, Arindam Das,
    Arindam Ghosh, Arjun Kapoor, Arjun Nair, Arnab Nandi, Arsalan Anwar, Arshdeep Singh, Arslan Khan, Aryan Sharma, Asad Ali, Asad Raza, Asanka Silva, Asela Gunaratne, Ashiqur Rahman,
    Ashraful Islam, Asif Afridi, Asif Ahmed, Asif Ali, Asif Hasan, Asif Hossain, Asif Hussain, Asif Iqbal, Asif Mahmud, Asif Masud, Asif Raza, Asif Sheikh, Asim Butt, Asim Munir,
    Asitha Fernando, Atif Aslam, Avishka Fernando, Avishka Gunawardena, Awais Zafar, Axar Patel, Ayush Pandey, Azhar Ali, Azhar Hussain, Azhar Khan, Azhar Mahmood, Babar Azam,
    Babar Hussain, Bandile Mbatha, Basit Ali, Basit Shah, Ben Charlesworth, Ben Gannon, Ben Hutton, Ben Lister, Ben Phillips, Ben Stokes, Ben Whyte, Bertie Sutcliffe,
    Bhanuka Rajapaksa, Bharath Reddy, Bilal Ahmed, Bilal Anwar, Bilal Khan, Billy Carr, Billy Hogg, Billy Merritt, Billy O'Rourke, Billy Somerville, Binura Fernando, Blair Tickner,
    Blake Cullen, Blake Macdonald, Blessing Muzarabani, Bongani Zungu, Brad Hogg, Brad McNamara, Brad Parker, Brad Williams, Brad Wilson, Brad Young, Bradley Oldroyd, Brandon King,
    Brandon Mavuta, Brett Hutton, Cam Bancroft, Cam Gannon, Cam Whyte, Campbell Furlong, Camron Cuffie, Chamara Silva, Chamika Gunasekara, Chamika Karunaratne, Chaminda Bandara,
    Chaminda Mendis, Chandrapaul Hemraj, Charith Senanayake, Charlie Curnow, Charlie Llewellyn, Charlie Marriott, Charlie McLeod, Chris Duckworth, Chris Hartley, Christian Duckworth,
    Christian Hartley, Connor Gallagher, Connor Williams, Conor Gallagher, Corey Collymore, Craig Ervine, Craig Goodwin, Craig Williams, Craig Wishart, Craig Young, Curtis Wilkinson,
    Dan Kerr, Daniel Cullen, Daniel Hogg, Daniel Kerr, Daniel Lamb, Daniel Morrison, Daniel Radcliffe, Danish Aziz, Danish Khan, Danushka Gunatilaka, Daren Robinson, Daren Thomas,
    Darnell Robinson, Darnell Thomas, Darren Robinson, Darren Thomas, Daryl Mitchell, Dave Mohammed, Dean Elgar, Dean Henderson, Deon Meyer, Dev Patel, Devon Malcolm, Devon Thomas,
    Dewald Nel, Dhaval Kulkarni, Dhiman Ghosh, Dilhara Fernando, Dilruwan Perera, Dilshan Madushanka, Dimuth Karunaratne, Dinesh Chandimal, Dinuka Hettiarachchi, Dion Myers,
    Dirk Viljoen, Dominic Drakes, Drew Birch, Drew McLeod, Drew Whyte, Dylan McLachlan, Ebadot Hossain, Ed Dawson, Ed Dexter, Ed Hemmings, Ed McLeod, Ed Nuttall, Ed Rainsford,
    Ed Wainwright, Ed Young, Edmund Dawson, Edmund Dexter, Edmund Hemmings, Edmund Nuttall, Edmund Wainwright, Fahad Iqbal, Fahad Masood, Fahad Masud, Fahim Ashraf, Faisal Akram,
    Faisal Hossain, Faisal Hussain, Faisal Iqbal, Faisal Rasheed, Faisal Rashid, Faizan Riaz, Farhad Hossain, Farhad Reza, Farhan Ahmed, Farhan Yousaf, Fawad Alam, Fawad Chaudhry,
    Fawad Khan, Fazle Mahmud, Floyd Reifer, Franco Mostert, Francois Louw, Francois Pienaar, Frankie Mooney, Fraser Sheat, Gaurav Yadav, Gayan Wijekoon, George Duckworth,
    George Harrison, George Parker, George Rowe, George Thornton, George Worker, Gerhard Erasmus, Gerhard Strydom, Gerhard Vosloo, Ghulam Ali, Gihan Rupasinghe, Glen Phillips,
    Grant Elliott, Grant Hackett, Grant Paterson, Grant Stewart, Grant Sullivan, Gus McKenzie, Hafiz Shahid, Haider Ali, Hamidul Islam, Hamish Bennett, Hamish Kerr, Hamish McKenzie,
    Hamza Abbasi, Hamza Ali, Hamza Choudhury, Hamza Khan, Hamza Sharif, Hamza Tahir, Hamza Zahoor, Haris Khan, Harkirat Bajwa, Haroon Rashid, Harpreet Singh, Harry Booth,
    Harry Elliott, Harry Hoekstra, Harry Holt, Harry Maguire, Harry Makepeace, Harry McKay, Harry Nielsen, Harry Wilson, Harsh Dubey, Harsh Tyagi, Harshal Patel, Harun Rashid,
    Hasan Ali, Hasan Azad, Hasan Islam, Hasan Jamil, Hasan Khan, Hasan Mahmud, Haseeb Hameed, Hassan Ali, Hassan Jamil, Hassan Khan, Hassan Mahmood, Hassan Raza, Hayden Walsh,
    Hayden Wilde, Hendrik Kotze, Henry Foley, Henry Williams, Himanshu Rana, Hunter Hendry, Ian Colquhoun, Imran Ali, Imran Butt, Imran Dogar, Imran Hashmi, Imran Khalid, Imran Khan,
    Imran Nazir, Imran Rafiq, Imran Randhawa, Imran Tahir, Imtiaz Ahmed, Imtiaz Ali, Imtiaz Hossain, Innocent Kaia, Iqbal Hossain, Iqbal Siddiqui, Irfan Bhatti, Irfan Khan,
    Irfan Niazi, Irfan Pathan, Isaiah Thomas, Ishaan Malhotra, Ishant Sharma, Israr Ali, Isuru Udana, Jack Barclay, Jack Barrett, Jack Burnham, Jack Clayton, Jack Durston,
    Jack Flavel, Jack Gleeson, Jack Hartley, Jack Holt, Jack Jarvis, Jack Kerr, Jack Kirwan, Jack Lennon, Jack Lindsay, Jack Macrae, Jack Maguire, Jack Mooney, Jack Newcombe,
    Jack Nitschke, Jack Parker, Jack Ryder, Jack Sinclair, Jack Sullivan, Jack Tattersall, Jack Walker, Jack Wardle, Jack Whyte, Jack Wilson, Jack Young, Jaco Pretorius, Jaco van Zyl,
    Jacob Duffy, Jacob Fraser, Jacques Potgieter, Jacques Snyman, Jaker Ali, Jaker Hossain, James Coombes, James Faulkner, James Kettleborough, James Tomlinson, James Whitaker,
    James Yardley, Jamie Coombes, Jamie Faulkner, Jamie Harrison, Jamie Henderson, Jamie Kettleborough, Jamie Neesham, Jamie Ormond, Jamie Stewart, Jamie Tomlinson, Jamie Whitaker,
    Jamie Whittaker, Jamie Yardley, Jan Serfontein, Janith Liyanage, Jared McKay, Jarrod Bourke, Jas Singh, Jasdeep Singh, Jaskaran Singh, Jason Campbell, Jason Haynes, Jason Holder,
    Jason Robinson, Jason Smit, Jawad Akhtar, Jay Gohil, Jayant Yadav, Jayden Seales, Jeewan Mendis, Jermaine Blackwood, Jesse Ryder, Jock McKenzie, Joe Dawes, Joe Parker,
    Joe Phillips, Joe Root, Joe Walker, Joe Willoughby, Joel Madden, Johan Botha, Johan Louw, Johan Myburgh, Jomel Warrican, Jonty Barclay, Jonty Barrett, Jonty Burnham,
    Jonty Clayton, Jonty Durston, Jonty Flavel, Jonty Gleeson, Jonty Hartley, Jonty Holt, Jonty Jarvis, Jonty Kerr, Jonty Kirwan, Jonty Lennon, Jonty Lindsay, Jonty Macrae,
    Jonty Maguire, Jonty Mooney, Jonty Newcombe, Jonty Parker, Jonty Ryder, Jonty Sinclair, Jonty Sullivan, Jonty Tattersall, Jonty Walker, Jonty Wardle, Jonty Whyte, Jonty Wilson,
    Jonty Young, Jordan Dawson, Jordan Henderson, Josh Bakker, Josh Hazlewood, Josh Inglis, Josh Lyttle, Joshua Bishop, Joshua Haynes, Joshua James, Joshua Nicholas, Joshua Thomas,
    Joylord Gumbie, Junaid Ali, Junaid Khan, Junaid Siddique, Junaid Siddiqui, Junaid Zia, Junior Sinclair, Justin Athanaze, Justin Bishop, Justin Greaves, Justin Marshall, Kabir Ali,
    Kabir Khan, Kalana Perera, Kamal Hossain, Kamindu Mendis, Kamran Hussain, Kamran Khan, Kamran Younis, Kamrul Hasan, Kamrul Islam, Kane Williamson, Kapil Sharma, Karan Goel,
    Karan Patel, Karan Sharma, Kartik Sharma, Kartik Tyagi, Kashif Ali, Kashif Bhatti, Kashif Raza, Kaushal Silva, Keacy Carty, Kedar Jadhav, Keegan Oates, Keegan Petersen,
    Kemar Roach, Kenroy Peters, Keon Joseph, Khaled Ahmed, Khaled Mahmud, Khaya Majola, Khurram Khan, Kieran Elliott, Kieran Pollard, Kirk McKenzie, Koushik Ghosh, Kraigg Brathwaite,
    Kuldeep Yadav, Kurt Paterson, Kusal Mendis, Kusal Perera, Kyle Smit, Kyle Verreynne, Lachie Aitken, Lachlan Aitken, Lahiru Gamage, Lahiru Jayakody, Lahiru Kumara,
    Lahiru Madushanka, Lahiru Samarakoon, Lahiru Thirimanne, Lakshan Jayasinghe, Lakshan Rodrigo, Lakshay Garg, Lenny O'Brien, Lenny Pascoe, Leo Hutton, Leo O'Brien, Leo Pascoe,
    Lewis Tomlinson, Liam Dawson, Liam Gallagher, Liam Guthrie, Liam Naylor, Liton Das, Lizaad Williams, Louie Tomlinson, Louis Botha, Louis Delport, Louis Oosthuizen,
    Louis Tomlinson, Louis Vorster, Lourens Erasmus, Lovemore Moyo, Luke Butterworth, Luke Parker, Madhav Kaushik, Mahbub Alam, Mahbub Rahman, Mahfuz Ahmed, Mahmudul Hasan,
    Mahmudul Joy, Mainul Islam, Majid Khan, Mal Jarvis, Mal Nash, Mal Turnbull, Malinda Pushpakumara, Manan Sharma, Manish Malhotra, Manish Pandey, Marco Jansen, Marco Marais,
    Marco Smit, Marco Vermeulen, Marcus Alleyne, Marcus Cosgrove, Marcus Dekker, Marcus Jansen, Marcus McGowan, Marius Jonker, Marius Joubert, Mark Chadwick, Mark Petrie,
    Mark Robinson, Marlon James, Marnus Labuschagne, Maruf Mridha, Mason Crane, Masud Anwar, Matt Elliott, Matt Henderson, Matt Parker, Matt Pryor, Matt Sinclair, Matt Walker,
    Max Sorensen, Max Walker, Mayank Agarwal, Mayank Dagar, Mayank Mishra, Mayank Rawat, Mayank Yadav, Mehedi Hasan, Mehedi Miraz, Mehedi Rana, Mikyle Louis, Milan Rathnayake,
    Miles Hammond, Milton Shumba, Mitch Pearce, Mitch Renwick, Mitch Starc, Mizanur Rahman, Moeen Akhtar, Moeen Ali, Moeen Ashraf, Moeen Khan, Mohit Ahlawat, Mohit Awasthi,
    Mohit Sharma, Mohsin Khan, Mominul Haque, Mominul Islam, Monty Bowden, Mosaddek Hossain, Muhammad Hasnain, Muhammad Moosa, Murray Bennett, Murray Chapple, Nadeem Abbasi,
    Nadeem Ghauri, Nadeem Khan, Nadeem Malik, Nadeem Shahid, Nadim Khan, Nadim Shahid, Naeem Ahmed, Naeem Ashraf, Naeem Hasan, Naeem Islam, Naeem Sheikh, Nahid Islam, Nahid Rana,
    Naim Ahmed, Naim Ashraf, Naim Hasan, Naim Islam, Naim Sheikh, Najmul Hasan, Najmul Hossain, Najmul Islam, Nasir Ahmed, Nasir Hossain, Nasum Ahmed, Nate Buckley, Nate Reardon,
    Nathan Buckley, Nathan Lyon, Nathan Reardon, Nathaniel Buckley, Nathaniel Sealy, Nauman Ali, Navjot Sidhu, Nayeem Ahmed, Nayeem Ashraf, Nayeem Hasan, Nayeem Islam, Nayeem Sheikh,
    Nazmul Hasan, Nazmul Hossain, Nazmul Islam, Ned Dawson, Ned Dexter, Ned Hemmings, Ned McLeod, Ned Nuttall, Ned Rainsford, Ned Wainwright, Neil Ferreira, Neil Fynn, Neil Smit,
    Nicholas Browne, Nicholas James, Nicholas Knight, Nick Harrison, Nick Larkin, Nick Phillips, Nick Whyte, Nico Kruger, Nigel Benn, Nigel McKenzie, Nigel Rock, Nikhil Chopra,
    Nilesh Kulkarni, Nilesh Modi, Nimesh Gunasinghe, Nipun Karunanayake, Nisal Fernando, Nishan Fernando, Nishan Peiris, Nkosana Mpofu, Nkrumah Bonner, Noman Ali, Nurul Abedin,
    Nurul Hasan, Nurul Islam, Oliver Robinson, Ollie Robinson, Omar Amin, Omar Khan, Omar Masud, Omar Nazir, Omar Rashid, Omar Sharif, Orlando Peters, Oscar Wilde, Oshada Fernando,
    Oshane Boyce, Oshane Thomas, Paddy Dangerfield, Parthiv Patel, Parvez Emon, Parvez Hossain, Parvez Sultan, Pat Cummins, Pat Dangerfield, Pathum Kumara, Pathum Nissanka,
    Patrick Chinamasa, Pieter Botha, Pieter Malan, Pieter Pretorius, Pieter Strydom, Pinak Ghosh, Piyush Joshi, Prabath Jayasuriya, Prabath Nissanka, Pranav Kumar, Prateek Jain,
    Prince Masvaure, Pubudu Dassanayake, Qasim Akram, Qasim Sheikh, Rabiul Haque, Rabiul Islam, Rafiqul Alam, Raheel Shah, Rahkeem Cornwall, Rahul Sharma, Rahul Shukla, Raihan Uddin,
    Rajat Bhatia, Rajat Verma, Rakib Hasan, Rakibul Hasan, Ramesh Mendis, Rashed Khan, Rassie Erasmus, Ravi Bishnoi, Ravi Chauhan, Ravi Singh, Ravi Yadav, Raymon Reifer, Reece Walsh,
    Reece Young, Rehan Ahmed, Rhys Darby, Ricardo Clarke, Ricardo Gabriel, Ricardo Reid, Ricardo Richardson, Ricardo Robinson, Richard Ngarava, Rick Gleeson, Rick Hammond,
    Rishad Hossain, Rituraj Gaikwad, Rizwan Cheema, Rizwan Haider, Rizwan Hussain, Rob Croft, Rob Kerr, Rob Nicol, Rob Stewart, Rob Waddell, Rob Williams, Robbie Croft, Robbie Kerr,
    Robbie Nicol, Robbie Stewart, Robbie Waddell, Robbie Williams, Robiul Haque, Robiul Islam, Rohan Banerjee, Rohan Nurse, Rohit Sharma, Romario Shepherd, Ronaldo Cato, Rory McIlroy,
    Roshan Mahanama, Roshan Silva, Roston Chase, Ruan Combrinck, Ruan Patel, Ruan Pienaar, Ruan Terblanche, Ruan Venter, Rubel Hossain, Rutvik Gaikwad, Ryan Burl, Ryan Campbell,
    Ryan Combrinck, Ryan Duffy, Ryan Harrison, Ryan Hinds, Ryan Hurley, Ryan Nurse, Ryan Patel, Ryan Pienaar, Ryan Pringle, Ryan Terblanche, Ryan Venter, Ryan Watson, Saad Ali,
    Saad Altaf, Saad Baig, Saad Khan, Saad Masood, Saad Zafar, Sabbir Hossain, Sabbir Rahman, Sachith Pathirana, Sadeera Samarawickrama, Saiful Islam, Saifullah Bangash, Sajid Ali,
    Sajid Khan, Sajid Mahmood, Sakib Hasan, Sakib Khan, Salman Afridi, Salman Ali, Salman Butt, Salman Hossain, Salman Hussain, Salman Khan, Salman Rahman, Salman Shah, Sam Elliott,
    Sam Gannon, Sam Walsh, Sam Warburton, Sam Young, Sameer Minhas, Sameer Rizvi, Sandeep Warrier, Sandun Dias, Sandun Weerakkody, Sanjeev Sharma, Saurabh Kumar, Saurabh Rawat,
    Saurabh Tiwari, Sayan Ghosh, Schalk Burger, Scott Barrett, Scott Pendlebury, Sean Abbott, Sean Ervine, Sean Tait, Sean Williams, Seth Rance, Shadab Khan, Shadman Islam,
    Shafiek Abrahams, Shafiqul Ahmed, Shafiqul Islam, Shahbaz Nadeem, Shahbaz Sharif, Shahin Afridi, Shahriar Hossain, Shai Hope, Shakil Ahmed, Shakil Ansari, Shakil Hossain,
    Shakil Khan, Shamar Joseph, Shamar Springer, Shamim Hossain, Shamim Patwary, Shan Masood, Shane Abbott, Shane Tait, Shane Watson, Shaun Ervine, Shaun Harwood, Shaun Williams,
    Shaun Young, Shehan Madushanka, Shermon Lewis, Sherwin Campbell, Shivam Chauhan, Shivam Malhotra, Shivam Sharma, Shoaib Akhtar, Shoaib Bashir, Shoaib Khan, Shoaib Malik,
    Shoriful Islam, Shreyas Iyer, Shubham Sharma, Siam Ahmed, Sibusiso Vilakazi, Sid Bourke, Siddharth Kaul, Siddharth Malhotra, Siddharth Trivedi, Siddharth Yadav, Simba Makoni,
    Siya Vilakazi, Siyabonga Vilakazi, Sizwe Dhlomo, Sizwe Masondo, Smit Patel, Sohail Akhtar, Sohail Khan, Sohail Tanveer, Stefan Flemming, Stefan Jacobs, Stefan James, Stefan King,
    Stefan Liburd, Stefan Marshall, Stefan Myburgh, Stefan Peters, Stefan Pienaar, Stefan Small, Stefan Smit, Stephan Jacobs, Stephan Myburgh, Stephan Pienaar, Stephan Smit,
    Stephen Croft, Steve Smith, Stu Williams, Sudip Chatterjee, Tadiwa Marumani, Tahir Khan, Tahir Mughal, Taijul Islam, Taimoor Khan, Taimoor Sultan, Tamim Rahman, Tanmay Agarwal,
    Tanmay Mishra, Tanmay Srivastava, Tanvir Ahmed, Tanvir Islam, Tanzid Hasan, Tareq Aziz, Tareq Rahman, Tariqul Islam, Taskin Ahmed, Taurai Muzarabani, Tayyab Tahir, Ted McLeod,
    Ted Rainsford, Ted Young, Teddy Dawson, Teddy Dexter, Teddy Hemmings, Teddy Nuttall, Teddy Wainwright, Tejas Patel, Tejinder Singh, Tendai Chatara, Terrance Hinds, Terrance Warde,
    Thabo Mokoena, Tharindu Mendis, Tharindu Rathnayake, Themba Zwane, Theo Wyllie, Thisara Perera, Tim Cahill, Tim Horan, Tim Nielsen, Tim O'Brien, Tim Phillips, Tim Robinson,
    Tinotenda Mutombodzi, Tom Armitage, Tom Blundell, Tom Burrows, Tom Cartwright, Tom Cullen, Tom Hartley, Tom Hogan, Tom Horan, Tom Kendall, Tom Latham, Tom Mackintosh,
    Tom Rutledge, Tom Walsh, Travis Head, Trent Copeland, Trevon Griffith, Tyrone Theophile, Uday Kaul, Umar Amin, Umar Khan, Umar Masood, Umar Nazir, Umar Rasheed, Umar Rashid,
    Umar Sharif, Umar Waheed, Umesh Yadav, Usman Ali, Usman Arshad, Usman Khan, Usman Khawaja, Usman Qureshi, Usman Saeed, Usman Tariq, Vaibhav Arora, Varun Chopra, Victor Nyauchi,
    Vijay Raju, Vikas Mishra, Vikram Banerjee, Vikram Solanki, Vince Hogg, Vishwa Fernando, Wahab Dar, Wahab Riaz, Wally Hammond, Waqas Maqsood, Wes Durston, Wessly Madhevere,
    Wil Carr, Wil Hogg, Wil Merritt, Wil O'Rourke, Wil Somerville, Will Bragg, Will Carr, Will Hogg, Will Kendall, Will Lockwood, Will Merritt, Will O'Rourke, Will Parker,
    Will Skelton, Will Somerville, Will Williams, Will Young, Winston Peters, Winston Reid, Xavier Doherty, Xavier Marshall, Yash Dayal, Yash Dubey, Yash Thakur, Yasir Ali,
    Yasir Hameed, Yasir Hamid, Yasir Khan, Yasir Shah, Yusuf Pathan, Zahid Ahmed, Zahid Hasan, Zahid Javed, Zahid Mahmood, Zahid Mahmud, Zain Malik, Zakir Hasan, Zakir Hossain,
    Zakir Khan, Zeeshan Ashraf, Zeeshan Malik, Zeeshan Maqsood, Ziaul Haque, Zohaib Khan, Zubair Hussain, Zubair Khan`.trim().split(/,\s+/));
  CB.genName = function (r, nat, avoid) {
    const P = N[nat] || N.AUS;
    for (let i = 0; i < 40; i++) {
      let x = r() * P.total, g = P[0];
      for (const q of P) { g = q; if (x < q.w) break; x -= q.w; }
      const l = g.l[Math.min(g.l.length - 1, Math.floor(x / g.w * g.l.length))], f = g.f[Math.floor(r() * g.f.length)];
      if (BANNED.has(f + ' ' + l) || (avoid && avoid.has(l) && i < 35)) continue;
      if (avoid) avoid.add(l);
      return { first: f, last: l };
    }
    return { first: 'Sam', last: 'Doe' };
  };
  CB.shortName = p => p.first[0] + ' ' + p.last;

  // ---------------------------------------------------------------- generation
  // Role templates. batS/bowlQ are offsets from the level mean; sd in rating points.
  const ROLES = {
    open: { bat: -3, bowl: null, pos: 'top' },
    top: { bat: 1.5, bowl: null, pos: 'top' },
    mid: { bat: -1, bowl: null, pos: 'top' },
    wk: { bat: -9, bowl: null, pos: 'wk' },
    ar: { bat: -8, bowl: -5, pos: 'ar' },
    pace: { bat: null, bowl: 0, pos: 'tail' },
    spin: { bat: null, bowl: 0, pos: 'tail' },
  };
  // level means (batting composite for specialist batters, bowling composite for frontline bowlers)
  CB.LEVEL_MEAN = { club: { bat: 33, bowl: 32 }, seconds: { bat: 41, bowl: 41 }, shield: { bat: 49, bowl: 52 }, test: { bat: 55, bowl: 54 }, county: { bat: 45, bowl: 51 } };

  let NEXT_ID = 1;
  CB.setNextId = n => { NEXT_ID = Math.max(NEXT_ID, n); };
  CB.nextId = () => NEXT_ID++;

  CB.genPlayer = function (r, opt) {
    const role = opt.role, nat = opt.nat || 'AUS';
    const lvl = CB.LEVEL_MEAN[opt.level] || CB.LEVEL_MEAN.shield;
    const T = ROLES[role];
    const g = () => CB.gauss(r);
    const shift = opt.shift || 0, bowlShift = opt.bowlShift != null ? opt.bowlShift : shift;
    const a = {};
    // batting
    let S;
    if (T.bat == null) S = clamp(15 + g() * 9 + shift * 0.3, 0, 42);         // tail-enders
    else S = lvl.bat + T.bat + shift + g() * (opt.sd || 9);
    const style = g();                                                       // grafter (-) <-> dasher (+)
    a.DEF = S + g() * 5 - style * 3;
    a.PACE = S + g() * 6;
    a.SPIN = S + g() * 6 + (nat === 'IND' || nat === 'SL' || nat === 'PAK' || nat === 'BAN' ? 3 : 0);
    // composite must land on S: solve CON
    a.CON = (S - 0.45 * a.DEF - 0.175 * (a.PACE + a.SPIN)) / 0.2;
    a.CON = clamp(a.CON, S - 15, S + 15);
    a.ATT = clamp((T.bat == null ? 58 : role === 'wk' || role === 'ar' ? 54 : 50) + style * 11 + g() * 6, 5, 95);
    a.RUN = clamp(50 + g() * 12 + (T.bat == null ? -8 : 0), 5, 95);
    // bowling
    let bowls = T.bowl != null, sub = null;
    if (role === 'pace' || role === 'ar') sub = r() < 0.5 ? 'fast' : 'swing';
    if (role === 'spin') sub = r() < 0.7 ? 'finger' : 'wrist';
    if (role === 'ar' && r() < 0.35) sub = r() < 0.75 ? 'finger' : 'wrist';
    let Q;
    if (bowls) Q = lvl.bowl + T.bowl + bowlShift + g() * (opt.sd || 8);
    else if (r() < 0.45) { bowls = true; Q = 15 + g() * 6; sub = r() < 0.6 ? (r() < 0.7 ? 'finger' : 'wrist') : 'swing'; } // part-timer
    else Q = 12 + g() * 6;
    const bstyle = g();
    a.ACC = Q + g() * 5 - bstyle * 3;
    a.STK = Q + g() * 6 + bstyle * 3;
    a.CRA = Q + g() * 6;
    a.STA = clamp(50 + g() * 12, 10, 95);
    a.FLD = clamp(50 + g() * 12 + (T.bat == null ? -5 : 2), 5, 95);
    a.FIT = clamp(55 + g() * 12, 10, 95);
    a.MEN = clamp(50 + g() * 12, 10, 95);
    a.KEEP = role === 'wk' ? clamp(55 + g() * 10 + shift * 0.5, 20, 95) : clamp(15 + g() * 8, 0, 40);
    for (const k of CB.ATTRS) a[k] = +clamp(a[k], 0, 100).toFixed(1);
    const nm = CB.genName(r, nat, opt.avoid);
    const p = {
      id: CB.nextId(), first: nm.first, last: nm.last, nat, role, sub, bowls,
      hand: r() < 0.28 ? 'L' : 'R', arm: r() < 0.2 ? 'L' : 'R',
      age: opt.age != null ? opt.age : Math.round(19 + r() * 14),
      a, power: +(g() * 0.45).toFixed(2), injury: +(r() * 0.6 + 0.7).toFixed(2),
      // potential: peak composite the player drifts towards while young
      pot: +(r() * 8).toFixed(1),
    };
    return CB.refresh(p);
  };

  // AI development: a season of age. Young players grow towards their potential, veterans decline (physical first).
  CB.agePlayer = function (p, r) {
    p.age++;
    const A = p.age, a = p.a;
    const growth = A <= 21 ? 2.2 : A <= 24 ? 1.4 : A <= 27 ? 0.6 : 0;
    const skillDecl = A >= 36 ? 3 : A >= 34 ? 1.6 : A >= 32 ? 0.7 : 0;
    const physDecl = A >= 35 ? 3.5 : A >= 33 ? 2.6 : A >= 31 ? 1.4 : A >= 29 ? 0.5 : 0;
    const left = Math.max(0, p.pot);
    const g = Math.min(left, growth * (0.6 + r() * 0.8));
    p.pot = +(left - g).toFixed(1);
    for (const k of CB.ATTRS) {
      const phys = k === 'STK' || k === 'STA' || k === 'FIT' || k === 'RUN' || k === 'FLD';
      let d = g * (k === 'KEEP' && p.role !== 'wk' ? 0 : 1) - (phys ? physDecl : skillDecl) + CB.gauss(r) * 0.8;
      if (k === 'STK' && p.sub === 'fast') d -= physDecl * 0.5;
      a[k] = +clamp(a[k] + d, 0, 100).toFixed(1);
    }
    return CB.refresh(p);
  };
})(typeof window !== 'undefined' ? window : globalThis);
