/* Cricboy: name lists. Every player here is made up.
   Each country is a list of groups. A surname is drawn from the whole country, and the first name then
   comes from the same group, so that the two sound as if they belong to one family.
   `w` sets how often a group comes up (left out: as often as it has surnames).
   tools/namecheck.js tests every possible pair against thousands of real cricketers. */
(function () {
  'use strict';
  const CB = (typeof window !== "undefined" ? window : globalThis).CB;
  const NAMES = CB.NAMES = {};

  // ---------------------------------------------------------------- Australia
  NAMES.AUS = [
    { // the long-settled lot: English, Irish, Scottish, Welsh, Cornish
      w: 480,
      f: 'Jack Liam Tom Josh Mitch Sam Will Ben Nathan Matt Ryan Cam Jake Harry Oliver Riley Lachlan Callum Hayden Brody Corey Dylan Ethan Fraser Gus Hamish Isaac Jordan Kane Lewis Marcus Nick Oscar Paddy Reece Seb Tyler Xavier Zac Aaron Blake Connor Darcy Elliot Flynn Harvey Jai Kurtis Logan Mason Noah Ollie Rhys Sean Toby Wade Daniel Alex Luke Bailey Caleb Declan Fergus Henry Jesse Kieran Max Nate Owen Ronan Tristan Angus Billy Charlie Dom Eli Finn Hugo Jasper Leo Mack Rory Sid Theo Wil Jayden Kai Lucas Brad Shane Travis Adam Joel Scott Tim Archer Archie Ashton Banjo Beau Bryce Campbell Clancy Clem Clint Coby Cody Cooper Curtis Dale Damon Darby Dean Digby Drew Ed Felix Ewan Fletcher Frankie Gabe Garth George Grady Grant Heath Hudson Hunter Ike Jarrah Jarrod Jed Jock Joe Jonty Judd Keegan Kip Koby Lenny Levi Linc Mal Miles Monty Murray Ned Nash Otis Pat Perry Quinn Ralph Reuben Rex Rick Rowan Rusty Sonny Spencer Stan Taj Tait Ted Tobias Trent Vaughan Vince Wally Warwick Zane',
      l: 'Baxter Bennett Booth Bowden Bramley Brennan Brodie Calder Carmody Carr Cassidy Coates Connell Corbett Coulter Crane Dalton Dawes Delaney Doherty Dunne Eastwood Ellery Ferris Finlay Fitzgerald Gallagher Garnett Gillies Gorman Grady Halloran Hartigan Hassett Healey Hennessy Hogan Holloway Horan Hurley Keane Kelleher Kinsella Lacey Lawler Lennon Lowe Madden Mahony McAlister McBride McCrae McGowan McKenzie McLeod Merrick Molloy Moran Mulcahy Nolan Oakley Paxton Penrose Quinlan Redmond Rendell Ritchie Rourke Ryder Sexton Sheehan Slattery Stanton Sullivan Tierney Toohey Trengove Tully Vance Walsh Wardle Whelan Whitlock Wilde Yates Barclay Cartwright Dempsey Forsyth Galbraith Hendry Ingram Jamieson Kerr Lindsay Munro Ogilvie Pryor Rankin Strachan Tait Urquhart Abbott Aldridge Ashby Atherton Bannister Beckett Birch Blackwood Bligh Bourke Brack Bryce Buckley Burrows Caddy Cahill Callaghan Carlyle Chilcott Clancy Colley Conroy Cosgrove Costello Coyle Cullen Dangerfield Darby Deane Devlin Dillon Dorsett Drury Duggan Egan Elwood Fagan Fairweather Fenton Fogarty Foley Furlong Gaffney Garrity Gleeson Goss Grieve Guthrie Hackett Hammond Hanlon Harding Hawker Hayter Hogg Holt Hosking Howitt Hume Hutchins Jarvis Jessop Keogh Kidd Kirwan Lamb Larkin Leahy Lightfoot Lynch Maguire Mahoney Malone Marriott Masters McCaffrey McDermid McGrory McInnes McKinnon Meehan Merritt Milne Mitchelson Monaghan Mooney Mortimer Mulligan Nash Neville Newcombe Noonan Oates Ormsby Parkes Pascoe Pendlebury Phelan Prendergast Quayle Rafferty Reardon Riordan Roper Rowe Rudd Sadler Scanlon Shanahan Sherlock Skene Somerville Speight Spillane Stokesley Sweeney Talbot Treloar Truscott Tuckwell Upton Vickery Wakefield Waterhouse Whiteley Whitford Willoughby Wyatt Yeoman '
        + 'Allchurch Arkwright Bancroft Abernethy Bardsley Barwick Bellamy Biddle Arnott Bowditch Braddock Brereton Auld Beresford Brumby Bulmer Cadwallader Carrick Chapple Cadogan Colquhoun Cobbold Copeland Crabtree Crichton Croker Corrigan Cusack Daintree Dalrymple Dooley Drummond Farquhar Farrelly Featherston Fitzroy Flaherty Fenwick Garland Geraghty Glasson Goodall Gannon Gresham Hallett Hargrave Heffernan Heywood Hanrahan Hocking Inglis Jephcott Kavanagh Keating Kershaw Kilpatrick Kinross Lockhart Leeson Lethbridge Longmuir Lonsdale Loxley Macalister Macquarrie Mainwaring Maddern McEvoy McGlinchey McIlroy McNamara McTaggart McKechnie Mudge Nankervis Nettleton O\'Brien O\'Dea O\'Rourke O\'Sullivan O\'Meara O\'Shea Oldfield Ogden Orchard Pearce Peacock Pemberton Peverell Pickering Pomeroy Portelli Quilty Radcliffe Rainsford Ramsay Roache Rutledge Rossiter Sandilands Schofield Selwyn Sinclair Standish Stafford Stockdale Struthers Templeton Tennant Thackray Threlfall Tonkin Thornbury Tranter Tulloch Turnbull Underhill Twomey Vivian Wetherall Wedgwood Westacott Whitcombe Whyte Winterbourne Wooldridge Worthing Yardley',
    },
    { // German, Dutch, Scandinavian and other northern European families
      w: 28,
      f: 'Jack Tom Lachlan Josh Ben Sam Nick Luke Matt Tim Joel Kurt Karl Anton Dirk Hans Stefan Lukas Erik Bryce Clint Mitch Ryan Heath Dale Will Harry Max Leo Marcus Seb Brad',
      l: 'Schulz Schubert Becker Krause Hoffmann Pfeiffer Lange Richter Winkler Zimmer Schreiber Brandt Kessler Heinrich Koch Wegener Bauer Jansen Bakker Postma Kuiper Vogt Dekker Hoekstra Verhoeven van Dam Visser Nielsen Sorensen Lindqvist',
    },
    { // Italian, Greek, Croatian, Serbian, Macedonian, Maltese, Polish, Hungarian
      w: 48,
      f: 'Anthony Dom Marco Luca Nico Matteo Adrian Paul Christian Jordan Daniel Alex Stefan Dean Nick George Peter Michael Theo Yianni Costa Spiro Ivan Luka Josip Milan Goran Marko Dante Gino Sal Joe Frank Zac Jake Tom Aleks Julian Chris Steve Tony Damian Bruno',
      l: 'Varga Kovac Petrakis Russo Moretti Novak Falzon Zappia Barbaro Bertolini Calabrese Caruso Catalano Cirillo De Luca Demarco Fazio Ferraro Gatto La Rosa Lombardo Mancuso Marino Pellegrino Romeo Santoro Tripodi Angelopoulos Christou Dimitriou Galanis Kostas Manolis Papadakis Pappas Stathis Tsiolkas Vlahos Zervas Babic Horvat Juric Maric Matulic Perkovic Radic Tomic Vidovic Ilievski Stojanov Trajkov Attard Borg Camilleri Farrugia Grech Micallef Vella Zammit Kowalski Nowicki Wojcik Molnar Szabo',
    },
    { // south Asian families
      w: 38,
      f: 'Nikhil Arjun Usman Rohan Aryan Dev Kabir Jai Neel Kieran Ishaan Karan Akash Aarav Vikram Sahil Hassan Imran Bilal Zain Ali Harjot Gurveer Jaskaran Manav Sunny Dinesh Sanjeev Tharindu Ruwan Ashan Dilan Nathan Ryan Ben Jordan Joshua Samir',
      l: 'Singh Gill Dhillon Sidhu Grewal Sekhon Brar Bhullar Sharma Mehta Kapoor Khanna Patel Desai Shah Joshi Iyer Menon Nair Pillai Rao Reddy Varghese Mathew Kurian Banerjee Sen Khan Qureshi Siddiqui Malik Chaudhry Rahman Perera Fernando Silva Jayasinghe Wijeratne Gunasekara De Silva',
    },
    { // Lebanese, Turkish, Egyptian, Iraqi, Iranian, Afghan
      w: 18,
      f: 'Adam Ali Elias Charbel Anthony Jad Joseph Khaled Mahmoud Marwan Omar Rami Sami Tarek Youssef Ziad Hassan Hamza Bilal Daniel Emre Deniz Cem Kaan Darius Arash Mustafa Yusuf Jamal George',
      l: 'Haddad Khoury Mansour Nasser Saab Sleiman Tannous Younan Assaf Boutros El Masri Fakhoury Gerges Hanna Jabbour Karam Moussa Rahme Yilmaz Demir Aydin Hosseini Karimi Rahimi Noori Ahmadi',
    },
    { // Vietnamese, Chinese, Filipino, Malaysian, Indonesian
      w: 16,
      f: 'Andrew Kevin Jason Vincent Eric Daniel Jonathan Ryan Justin Brandon Tony Lachlan Oliver Ethan Marcus Minh Huy Tuan Khoa Wei Jun Miguel Paolo Jerome Raymond Leon Harry Alvin',
      l: 'Nguyen Tran Pham Huynh Truong Vuong Dinh Chen Wong Zhang Leung Cheung Kwan Tan Lim Ong Santos Reyes Mendoza Villanueva',
    },
    { // Pacific, Maori and African families
      w: 14,
      f: 'Tevita Sione Semisi Viliame Tomasi Isaiah Elijah Josiah Caleb Jeremiah Mikaele Tane Wiremu Nikau Emmanuel Samuel Daniel Joshua Abraham Deng Majok Akech Kofi Tendai Tapiwa Chidi Gabriel Solomon Jordan',
      l: 'Taufa Vainikolo Faleolo Leota Matagi Tamou Koroibete Ratu Waqa Kereama Paki Rangihuna Deng Garang Majak Akol Mabior Mensah Boateng Okafor Adeyemi Chikwanha Mutasa',
    },
  ];

  // ---------------------------------------------------------------- England
  NAMES.ENG = [
    { // the counties, north, midlands, south, west and Wales
      w: 200,
      f: 'James Oliver Harry Jack George Ben Joe Alfie Charlie Freddie Ollie Will Tom Sam Dan Jamie Zak Ed Hugo Archie Rory Toby Felix Josh Matt Luke Craig Liam Rob Chris Gus Danny Tim Ross Nick Ewan Jordan Ralph Aidan Albie Alec Alistair Angus Barnaby Barney Bertie Bradley Callum Christian Connor Conor Curtis Dylan Edmund Elliot Ellis Ethan Finlay Fraser Gareth Giles Graham Guy Harvey Henry Humphrey Iestyn Ivo Jasper Jonty Jude Kit Lewis Lloyd Louie Louis Max Miles Monty Nat Ned Oscar Owen Patrick Percy Piers Reece Reggie Reuben Rhodri Robbie Rowan Rufus Rupert Seb Sid Simon Stan Teddy Theo Tobias Tudor Wilf Zach Ashley Bryn Caleb Dominic Euan Francis Gethin Huw Kieran Mark Nathan Stephen Tristan Wes',
      l: 'Ashworth Bairstowe Barnfield Blackwell Bramhall Brightwell Clayton Cowley Croft Dawson Dexter Eccles Fairbrother Fenwick Garside Hargreaves Hepworth Holroyd Illingworth Kettleborough Lancaster Leatherbarrow Marsden Midgley Northcott Oldroyd Pennock Pickering Ramsbottom Rowbotham Sidebottom Stainton Sutcliffe Thackeray Thornton Tindall Wainwright Whitaker Woodhouse Yardley Ainsworth Brearley Cartmel Driffield Elsworth '
        + 'Aldous Allardyce Armitage Arundel Ashdown Aspinall Attwood Babbage Bancroft Barraclough Bassett Beaumont Beckwith Bickerstaff Birkett Blenkinsop Boothroyd Bottomley Bradshaw Braithwaite Bramwell Bridgeman Broadbent Brocklebank Burnham Butterfield Butterworth Calvert Capstick Carrington Chadwick Chalmers Charlesworth Cheesman Clitheroe Cockcroft Coldwell Copeland Cotterill Crabtree Crossley Crowther Culshaw Daubney Denholm Dewhurst Dinsdale Drinkwater Duckworth Earnshaw Eastham Entwistle Farnworth Faulkner Fawcett Featherstone Fothergill Gascoigne Gaukroger Gledhill Goodwin Greenhalgh Greenwood Grimshaw Haigh Hallam Hardcastle Hartley Haworth Heathcote Hebblethwaite Helliwell Hesketh Higginbotham Hinchliffe Hollingworth Horsfall Hoyle Huxley Ibbotson Ingleby Jagger Kendall Kenworthy Kitching Langley Leighton Lockwood Lofthouse Longbottom Lumley Makepeace Mallinson Murgatroyd Naylor Nettleship Nuttall Ogden Openshaw Ormerod Pemberton Pendleton Pilkington Pogson Priestley Ramsden Redfearn Rigby Rimmer Rushton Sagar Scargill Shackleton Shuttleworth Skelton Smithies Stansfield Sugden Swales Tattersall Thistlethwaite Threlkeld Tomlinson Townend Tunnicliffe Uttley Varley Wadsworth Walmsley Warburton Wigglesworth Winterbottom Womersley Worsnop '
        + 'Bevan Cadogan Gwynne Llewellyn Meredith Prosser Trahearne Anstey Bagehot Blandford Brimble Cheriton Chubb Coombes Dibble Durston Fursdon Gillingham Hemmings Luscombe Pollard Sandford Stourton Tapscott Trescott Trevanion Venner Yelverton',
    },
    { // British Indian, Pakistani, Bangladeshi and Sri Lankan families
      w: 52,
      f: 'Rehan Saqib Adil Amar Arjun Asif Bilal Dev Farhan Haider Hamza Haroon Harpreet Hassan Ibrahim Imran Ishaan Jas Kabir Kamran Karan Kiran Kishan Majid Manraj Mohsin Nabeel Naveed Nayan Nikhil Omar Qasim Raj Ravi Rohan Sachin Safwan Sajid Samir Shiv Sufyan Sunil Tariq Umar Usman Yusuf Zain Zeeshan Adam Aaron',
      l: 'Akhtar Ahmed Ali Anwar Aziz Bashir Begg Butt Chaudhry Choudhury Hussain Iqbal Khalid Khan Malik Miah Mirza Parvez Qureshi Rafiq Raja Rashid Raza Sadiq Saeed Shafiq Shah Sheikh Siddique Tariq Uddin Younis Bains Bhogal Dhanda Gill Kang Mann Sandhu Sanghera Singh Virk Amin Bhatt Chauhan Desai Lakhani Mistry Parekh Patel Shah Solanki Thakrar Vaghela Perera Selvarajah Sivakumar',
    },
    { // British Caribbean and African families
      w: 26,
      f: 'Tyrone Jermaine Marcus Isaiah Elijah Nathaniel Joel Micah Andre Darnell Leon Dwayne Jerome Reuben Kwame Kofi Tobi Femi Chidi Emeka Daniel Joshua Aaron Curtis Delroy Theo Malachi Kieran Tyrell Xavier Jaden Solomon',
      l: 'Alleyne Beckford Braithwaite Campbell Carrington Clarke Dacosta Forde Gittens Grant Headlam Husbands Layne Maynard Morrison Pinnock Rowe Sealy Skeete Springer Adeyemi Agyeman Asante Balogun Boateng Danso Mensah Nwosu Ogunleye Okonkwo Osei Owusu Olawale',
    },
    { // everyone else a county dressing room might hold
      w: 12,
      f: 'Adam Alex Daniel Marek Jakub Tomasz Luca Marco Matteo Nico Stefan Anton Christian Conor Declan Eoin Cormac Fergus Finn Rowan Callum Hamish Murray Struan Ruaridh',
      l: 'Kowalczyk Nowak Zielinski Rossi Bianchi Costa Georgiou Christodoulou Brannigan Gallagher Mulholland O\'Rourke Donnelly McGinley Abercrombie Drummond Galbraith MacInnes Menzies Sutherland',
    },
  ];

  // ---------------------------------------------------------------- India
  NAMES.IND = [
    { // Delhi, Punjab, Haryana, Uttar Pradesh, Rajasthan, Madhya Pradesh, Bihar
      w: 78,
      f: 'Rohan Arjun Vikram Aditya Karan Siddharth Rahul Abhishek Varun Nikhil Pranav Yash Akash Mayank Ravi Dhruv Harsh Kunal Manish Naveen Rajat Sameer Uday Vivek Gaurav Hemant Jayant Kartik Lokesh Mohit Nitin Ankit Anmol Ayush Deepak Divyansh Himanshu Ishaan Kapil Lakshay Madhav Manan Nishant Piyush Prateek Raghav Ritesh Sahil Saurabh Shivam Shubham Tanmay Tushar Utkarsh Vaibhav Vikas Vishal',
      l: 'Sharma Pandey Mishra Thakur Yadav Chauhan Saxena Verma Rathore Tiwari Trivedi Chopra Malhotra Dubey Agarwal Kumar Ahlawat Arora Awasthi Bansal Bhadauria Bhardwaj Bhatia Bisht Chaturvedi Dagar Dahiya Dikshit Dixit Dogra Garg Gehlot Goel Gulati Gupta Jain Jha Joshi Kapoor Kaushik Khandelwal Khanna Kashyap Kaul Mathur Mehra Mittal Narang Nagar Negi Ojha Parashar Pathak Rajput Rana Rawat Sahni Sethi Shekhawat Shukla Sinha Solanki Srivastava Talwar Tandon Tomar Tyagi Upadhyay Vashisht Vats Wadhwa',
    },
    { // Sikh Punjab
      w: 18,
      f: 'Amandeep Arshdeep Baljit Gurpreet Gursimran Harjot Harkirat Harman Harpreet Inderjit Jasdeep Jaskaran Karanveer Lovepreet Manjot Navjot Parminder Prabhjot Ramandeep Sandeep Simranjit Sukhdeep Tejinder',
      l: 'Bajwa Singh Atwal Bhullar Cheema Dhaliwal Dhillon Gill Grewal Randhawa Sekhon Sidhu Sodhi Virk',
    },
    { // Mumbai, Maharashtra, Goa, Baroda, Gujarat, Saurashtra
      w: 58,
      f: 'Aniket Omkar Parth Rituraj Ajinkya Akshay Amey Atharva Chinmay Gaurang Harshad Hrishikesh Jay Kedar Ketan Mihir Nachiket Nilesh Onkar Prasad Pratik Rohit Rutvik Sagar Sanket Shantanu Shreyas Soham Swapnil Tejas Tanmay Viraj Vedant Abhijeet Aarya Chirag Darshan Dhaval Hardik Jignesh Kushal Manan Nirav Parthiv Rushi Smit Vatsal Yashraj',
      l: 'Patel Desai Kulkarni Bhosale Gaikwad Jadhav Naik Pawar Shinde Apte Bapat Bhagwat Chavan Dalvi Deshmukh Deshpande Gadgil Gokhale Gore Jagtap Kadam Kale Kelkar Khot Limaye Mahajan Mhatre Mohite More Nimbalkar Parab Paranjape Patil Phadke Ranade Salunkhe Sathe Sawant Surve Tambe Vaidya Wagh Barot Bhatt Chudasama Dave Gohil Jhala Kothari Mehta Modi Panchal Parikh Parmar Raval Shah Solanki Vaghela Vora',
    },
    { // Karnataka, Tamil Nadu, Kerala, Andhra, Telangana
      w: 60,
      f: 'Suresh Devdutt Abhinav Adithya Ajith Anirudh Aravind Arun Ashwin Balaji Bharath Chandan Dinesh Ganesh Gautham Girish Gokul Hari Jagadish Karthik Kaushik Krishna Lokesh Madhu Mahesh Murali Naren Naveen Nithin Pradeep Prashanth Pavan Raghu Rakesh Ramesh Ravindra Sachin Sai Sandeep Sanjay Santhosh Satish Shashank Shravan Sridhar Srinivas Sudarshan Suraj Vasanth Venkat Vignesh Vijay Vinay Vishnu',
      l: 'Iyer Reddy Nair Menon Rao Bhat Shetty Pillai Kamath Hegde Acharya Balakrishnan Bhandary Chandran Chinnappa Eswaran Ganapathy Gopalakrishnan Gowda Iyengar Jayaraman Kannan Karunakaran Kini Krishnan Kurup Kuttappa Mallya Mohanan Murthy Nagarajan Namboodiri Narayanan Pai Panicker Parthasarathy Poojary Prabhu Raghavan Rajagopal Raju Ramachandran Ramaswamy Rangarajan Sastry Seshadri Sundaram Swaminathan Thampi Thomas Unnikrishnan Varadarajan Varghese Varma Vasudevan Venkatesan Warrier Naidu Chowdary',
    },
    { // Bengal, Odisha, Assam, Jharkhand
      w: 34,
      f: 'Abhik Anirban Arnab Arindam Avik Ayan Bikash Debdeep Dipankar Indranil Kaustav Koushik Partha Pritam Ritwik Sandip Sayan Saikat Shubhankar Snehasis Soumik Souvik Subhajit Sudip Sumit Suvojit Tamal Biswajit Pranjal Rituparna Ansuman Debashis',
      l: 'Banerjee Mukherjee Ghosh Bagchi Basu Bhattacharya Biswas Bose Chakraborty Chatterjee Das Dasgupta Datta Dey Ganguli Guha Kundu Lahiri Majumdar Mitra Nandi Pal Panda Pattanaik Roy Saha Sanyal Sarkar Sen Barua Bordoloi Gogoi Kalita Mahanta Mohapatra Rout Sahoo Tripathy',
    },
    { // Muslim families, Kashmir to Hyderabad
      w: 14,
      f: 'Aamir Adnan Altaf Arbaaz Danish Faisal Farhan Imran Irfan Junaid Kashif Khalid Nadeem Parvez Rizwan Salman Shadab Tabrez Wasim Yusuf Zubair Zaid',
      l: 'Ansari Baig Farooqui Ganai Khan Kazi Lone Mir Pathan Qureshi Sayyed Shaikh Siddiqui Wani',
    },
  ];

  // ---------------------------------------------------------------- Pakistan
  NAMES.PAK = [
    { // Punjab and Islamabad
      w: 100,
      f: 'Ahmed Imran Usman Hassan Faisal Bilal Saad Hamza Zubair Asad Junaid Kamran Noman Saud Abdullah Haris Salman Arsalan Danish Fahad Ghulam Irfan Kashif Mubashir Nauman Omair Qasim Rizwan Sajid Tahir Umar Waqas Yasir Zeeshan Adnan Fawad Shan Aamir Abrar Adeel Ali Aqib Arslan Asim Atif Awais Azhar Basit Burhan Ehsan Faizan Farhan Hammad Haseeb Ibrahim Ihsan Israr Jawad Khizar Khurram Luqman Mohsin Moeen Mudassar Muneeb Mustafa Nabeel Nadeem Naveed Obaid Osama Raheel Rehan Sameer Shahbaz Sheraz Shoaib Sohail Sufyan Taimoor Talha Tayyab Usama Wahab Waleed Waqar Zahid Zain Zohaib Babar',
      l: 'Khan Ali Shah Iqbal Malik Butt Qureshi Raza Hussain Akhtar Masood Javed Siddiqui Aslam Tariq Chaudhry Mirza Anwar Bashir Farooq Ghauri Hafeez Jamil Karim Latif Mahmood Nadeem Rafiq Saleem Yousaf Zaman Abbasi Gondal Niazi Ahmad Akbar Akram Alam Altaf Amjad Arif Arshad Asghar Ashraf Aziz Bajwa Bhatti Bukhari Cheema Dar Dogar Ejaz Gilani Gill Gujjar Haider Hameed Hanif Hayat Ikram Ilyas Inayat Ishaq Ismail Janjua Kazmi Khalid Khokhar Kiyani Lodhi Maqsood Mehmood Minhas Mughal Mukhtar Munir Mushtaq Nazir Naqvi Pervaiz Qamar Rahim Rana Randhawa Rasheed Rasool Rehman Riaz Sabir Sadiq Saeed Safdar Sarwar Sattar Shabbir Shafi Shahid Sharif Shaukat Sheikh Sial Siddique Sultan Tahir Tanveer Tarar Tiwana Usmani Virk Waheed Warraich Wattoo Yaqoob Younas Zafar Zahoor Zaidi Zubair Awan Baig Baloch Bhutta Kahlon Sipra Tarrar Chishti Hashmi Rizvi Shamsi',
    },
    { // Khyber Pakhtunkhwa and the tribal districts
      w: 44,
      f: 'Asfandyar Bakhtiar Daud Farman Gulzar Habib Hidayat Inayat Jahangir Kamal Khalil Khushal Mehran Musa Naqeeb Naseer Noor Rafiullah Rashid Saifullah Samiullah Sardar Sharif Tariq Wali Yaseen Zahir Zarak Ijaz Israr Azmat Amanullah Shahzaib Aimal',
      l: 'Khattak Yousafzai Bangash Marwat Wazir Mehsud Orakzai Mohmand Khalil Durrani Tareen Kakar Achakzai Kundi Swati Jadoon Tanoli Turi Safi Shinwari Utmanzai Gandapur Bettani Daudzai Sadozai Popalzai Barakzai Ghilzai Zadran Babar',
    },
    { // Karachi, Hyderabad, interior Sindh, Balochistan
      w: 50,
      f: 'Arbaz Asadullah Aun Daniyal Fahim Faraz Fawad Humayun Jahanzaib Kaleem Murtaza Mansoor Muhammad Nasir Omar Raza Saif Sarim Shahrukh Shehryar Sikandar Taha Turab Uzair Wasif Yahya Zaeem Zulfiqar Anas Ammar Ashar',
      l: 'Memon Soomro Junejo Chandio Jatoi Khoso Laghari Leghari Mahar Mangi Palijo Panhwar Rajper Samoo Shaikh Solangi Talpur Unar Bugti Marri Mengal Raisani Rind Zehri Ansari Farooqi Jafri Kidwai Naqvi Osmani Patel Qazi Rizwani Usmani Zuberi Baqai Effendi Merchant Moosa Hasnain Jilani Kamal Khawaja Sultan',
    },
  ];

  // ---------------------------------------------------------------- South Africa
  NAMES.SA = [
    { // Afrikaans families, the platteland to Pretoria
      w: 74,
      f: 'Pieter Ruan Dean Keegan Theunis Wiaan Ryan Kyle Marco Jason Heinrich Tristan Dewald Gerhard Hendrik Jacques Neil Quinton Rassie Sarel Willem Dane Andries Armand Barend Bernard Christo Coenraad Cornelius Danie Deon Dirk Francois Franco Gerrit Gideon Hannes Henko Herman Izak Jaco Jan Johan Juandre Kobus Leon Louis Lourens Marius Marnus Nico Ockert Rikus Ruben Schalk Stefan Stephan Tertius Tiaan Wessel Werner Zander',
      l: 'van der Merwe Botha Pretorius Smit Erasmus Venter du Toit Coetzee Jansen van Wyk Kruger Bezuidenhout Fourie Joubert Louw Malan Nel Olivier Potgieter Roux Swart Viljoen Snyman Steenkamp Badenhorst Barnard Basson Bester Booysen Bothma Brink Brits Burger Cilliers Cloete Combrinck Conradie de Beer de Jager de Klerk de Wet Delport du Plooy du Randt Engelbrecht Esterhuizen Ferreira Geldenhuys Greyling Grobler Grobbelaar Hattingh Jacobs Jonker Jooste Kemp Koekemoer Kotze Kritzinger Labuschagne Lombard Loubser Marais Maree Meiring Meyer Mostert Myburgh Naude Oberholzer Oosthuizen Pienaar Prinsloo Rautenbach Rossouw Scheepers Schoeman Serfontein Spies Strauss Strydom Swanepoel Terblanche Theron Uys van Aswegen van den Berg van Heerden van Niekerk van Rensburg van Rooyen van Tonder van Zyl Vermaak Vermeulen Vorster Vosloo Wessels',
    },
    { // Xhosa, Zulu, Sotho, Tswana, Venda and Tsonga families
      w: 66,
      f: 'Sipho Thando Kabelo Lwazi Mihlali Tumelo Andile Bongani Ayanda Akhona Aphiwe Banele Bandile Kagiso Karabo Katlego Khaya Lebo Lindani Luthando Lungelo Lutho Mandla Mduduzi Mpho Musa Ndumiso Nhlanhla Njabulo Nkosana Ntando Onke Phila Sabelo Sandile Sanele Sibusiso Simphiwe Siya Siyabonga Sizwe Tebogo Thabang Thabiso Thabo Thami Themba Tshepo Unathi Vusi Wandile Xolani Yanga Zakhele ',
      l: 'Nkosi Mokoena Zondi Dlamini Mahlangu Khumalo Bhengu Biyela Buthelezi Cele Dhlomo Dube Gumede Hadebe Hlongwane Jali Jiyane Khanyile Khoza Kunene Langa Lekota Letsoalo Madikizela Mabasa Mabaso Mabuza Majola Makhubela Makhanya Maluleke Maseko Mashaba Masondo Mathebula Mavuso Mbatha Mbele Mhlongo Mkhize Mlambo Mnguni Modise Mofokeng Mogale Moloi Molefe Motaung Mthembu Mthethwa Mtshali Mvelase Myeni Ndaba Ndlovu Ngcobo Ngubane Ngwenya Nene Ntombela Nxumalo Nyathi Phakathi Radebe Ramaphala Rikhotso Sangweni Shabalala Shezi Sibiya Sithole Tshabalala Vilakazi Xaba Zungu Zwane Gcaba Mqhayi Sigcawu',
    },
    { // English-speaking South Africans
      w: 26,
      f: 'Aiden Ryan Kyle Jason Dean Grant Ross Craig Bradley Matthew Michael Nicholas Joshua Luke Jarryd Daryl Gareth Warren Wesley Shaun Cameron Bryce Murray Travis Guy Robbie Duncan Greg Dominic Rhys',
      l: 'Barrow Bickley Blakeway Bradfield Cartwright Colvin Croxford Dalgety Dicey Edmeades Fairlie Garlick Haldane Hathaway Hollins Kirkwood Langton Meikle Norval Pringle Saunderson Stretton Tidmarsh Wakeford Whitfield Wrensch Yeats',
    },
    { // Cape and KwaZulu-Natal: Coloured, Cape Malay and Indian families
      w: 34,
      f: 'Lizaad Zubayr Ashwin Clint Dillon Donovan Emile Faizel Ferdinand Granville Imraan Jerome Keanu Keenan Lyle Marcelino Marlin Mogamat Nazeem Neville Prenesh Preston Rashaad Riaan Ricardo Riyaad Rushdi Shafiek Shameer Tasreeq Terence Thaakir Vernon Winston Yaseen Kreesan Senzo Naeem Rivaan Kiren',
      l: 'Naidoo Abrahams Adams Adonis Alexander Apollis Arendse Bosman Cassiem Daniels Davids Dollie Fisher Fortuin Gamieldien Hartzenberg Hendricks Isaacs Jaftha Jappie Karriem Lakay Manuel Meyer Mohamed October Parker Petersen Salie September Solomons Williams Ebrahim Essack Chetty Govender Maharaj Moodley Naicker Padayachee Pather Perumal Pillay Reddy Singh',
    },
  ];

  // ---------------------------------------------------------------- New Zealand
  NAMES.NZ = [
    { // Northland to Southland
      w: 150,
      f: 'Tom Will Devon Daryl Matt Blair Jacob Finn Henry Hamish Corey Scott George Ben Dean Logan Mitch Nathan Ollie Rhys Sam Kieran Leo Mark Aidan Alec Alex Angus Archie Bayley Blake Brad Brett Caleb Cam Carter Cole Connor Craig Dan Declan Doug Dylan Ed Elliot Ethan Felix Fergus Fletcher Fraser Gareth Glen Grant Guy Harry Hayden Hugo Hunter Isaac Jack Jamie Jared Jesse Jock Joe Jonty Jordan Josh Kurt Lachie Lachlan Lewis Liam Luke Mason Max Nick Oliver Oscar Quinn Reece Regan Riley Rob Robbie Ross Rory Ryan Seth Shaun Simon Stu Ted Theo Tim Toby Tyler Zac',
      l: 'Williams Robinson Phillips Young Wilson Parker Henderson Barrett Coffey Duffy Elliott Fraser Gibbs Harrison Hickey Kerr Lister Neesham Ormond Paterson Rance Stewart Tickner Walker Worker Blundell Somerville Abernethy Acland Aitken Alloway Anstiss Arbuckle Ballantyne Baird Bainbridge Beattie Birdling Blackmore Boag Bragg Bremner Buchan Burnside Cairnmuir Calcott Cargill Chisholm Clifford Clutterbuck Cochrane Cockburn Colville Coutts Crombie Cuthbert Dallas Dalziel Denniston Dewar Dickey Dobbs Dougherty Driscoll Dunstan Falconer Fairburn Fergusson Findlater Fitzsimons Forrester Gallagher Galloway Gibb Gilmore Goodfellow Gower Grayling Greig Halliday Hammill Hanrahan Hargest Harwood Haslett Herriot Hislop Holdaway Hollis Hornsby Hutton Ibbotson Irvine Jardine Jeffries Kearney Keightley Kinnaird Kitto Laidlaw Lamont Ledingham Leith Livingston Lockhart Lorimer Lowther Lyttle Macdonald Mackintosh Macrae Mahon Maitland Malcolm McAuley McCorkindale McCready McDowell McFarlane McGill McHugh McIvor McKay McKechnie McLachlan McMurtrie McNeill McPhail McRobbie McSkimming Meikle Methven Middlemiss Mulgrew Muir Napier Neilson Nicol Orchard Peart Petrie Pinfold Pirie Purvis Rattray Renwick Rolleston Rutledge Scobie Shand Sheat Sievwright Skelton Sowry Speirs Stobo Strang Tamblyn Teviotdale Thorburn Tulloch Twigg Vickers Waddell Wardrop Weir Whittaker Wilding Wishart Wyllie Yeats',
    },
    { // Maori families
      w: 22,
      f: 'Taine Ariki Tama Tane Tamati Tawera Wiremu Hemi Hohepa Kahu Kauri Matiu Mikaere Nikau Paora Rangi Rawiri Tipene Manaia Mana Jordan Reuben Jayden Tyrone Brodie Cody Dion Israel',
      l: 'Ngata Tuhiwai Apanui Hapuku Heke Herangi Hohaia Horomona Kaihau Karaka Keepa Kereama Marino Matene Mihaka Mokaraka Ngatai Paewai Parata Pomare Poutama Rangihuna Ropata Taiaroa Takarangi Tamihana Taumata Tauranga Te Hau Te Kani Tipoki Waaka Wharepapa Whatarau Wirihana',
    },
    { // Samoan, Tongan, Fijian and Cook Islands families
      w: 10,
      f: 'Sione Tevita Semisi Isaia Mikaele Tavita Lote Peni Ratu Viliami Josua Epeli Malakai Junior Elijah Isaiah Caleb Jonah Daniel Samson',
      l: 'Faamoe Falaniko Fifita Lafaele Leilua Lemalu Mafi Manuela Paea Seuseu Taufahema Tupou Vaipulu Cakau Naulivou Marsters Tuakana',
    },
    { // Indian, Sri Lankan, South African and other newer families
      w: 18,
      f: 'Ajaz Ish Arjun Nikhil Rohan Dev Jeevan Kunal Karan Akshay Ravi Sachin Viraj Yash Dilshan Ashan Ruan Neil Pieter Hendrik Jason Kevin Andrew Vincent Ryan',
      l: 'Patel Ranchhod Bhikha Chhiba Dayal Gulab Kanji Lala Magan Parbhu Raniga Unka Sandhu Bhatia Prasad Naidu Perera Wijesinghe Steyn Vorster Bekker Wu Chan Leong',
    },
  ];

  // ---------------------------------------------------------------- Sri Lanka
  NAMES.SL = [
    { // Sinhala families, Matara to Kandy
      w: 185,
      f: 'Dinesh Lahiru Pathum Kamindu Asitha Dhananjaya Prabath Nuwan Chamika Sadeera Oshada Ramesh Lasith Kasun Charith Dushmantha Ishan Janith Milan Nishan Praveen Ruwan Suranga Tharindu Vishwa Achala Akila Akalanka Amila Anjula Asela Asanka Ashan Avishka Bhanuka Bhathiya Binura Buddhika Chalana Chamara Chaminda Chanaka Chanuka Chathura Damith Danushka Dasun Dhanuka Dilan Dileepa Dilhara Dilruwan Dilshan Dimuth Dinuka Dulaj Duminda Eranga Gayan Gihan Harsha Hasitha Heshan Hiran Indika Isuru Jeewan Kalana Kalpa Kanchana Kaushal Kavindu Kosala Krishan Kusal Lakmal Lakshan Lakshitha Madhawa Mahesh Malinda Malith Manoj Maneesha Milinda Nadeera Navod Nilanka Nimesh Nipun Niroshan Nisal Pasindu Pramod Prasad Priyan Pubudu Pulina Rajitha Ravindu Roshan Rukshan Sachith Sahan Saliya Saman Sameera Sandaruwan Sandun Sanjaya Shanaka Shehan Sudeera Supun Thilina Thisara Udara Upul Vidura Vimukthi Wanindu Yasas',
      l: 'Perera Fernando Silva Mendis Rajapaksa Gunawardena Bandara Wickramasinghe Dissanayake Kumara Rathnayake Jayawardena Karunaratne Liyanage Madushanka Nissanka Ranasinghe Samarawickrama Thirimanne Udana Weerasinghe Senanayake Amarasinghe Abeykoon Abeyratne Abeysekara Abeysinghe Abeywardena Adikari Alahakoon Alwis Amaratunga Amarasekara Amunugama Ariyaratne Atapattu Athukorala Attanayake Balasuriya Basnayake Bogoda Boteju Chandrasekara Chandrasena Cooray Dahanayake Dassanayake Dayaratne Dharmadasa Dharmaratne Dias Edirisinghe Ekanayake Ellawala Fonseka Gajanayake Galappatti Gamage Gamlath Goonetilleke Gunaratne Gunasekara Gunasinghe Gunatilaka Hapuarachchi Hathurusinghe Hemachandra Herath Hettiarachchi Hewage Ilangakoon Illangasinghe Jayakody Jayalath Jayamaha Jayasekara Jayasena Jayasinghe Jayasundara Jayatilaka Jayatissa Jayaweera Kahawatte Kalubowila Kannangara Kapuge Kariyawasam Karunanayake Kodikara Kodithuwakku Kotelawala Kulasinghe Kulatunga Kumarasiri Kuruppu Lokuge Lokuhetti Madugalle Madurapperuma Mahanama Malalasekera Manawadu Marasinghe Munasinghe Nanayakkara Navaratne Nawarathne Obeysekara Palihawadana Panditharatne Pathirana Peiris Pilapitiya Piyadasa Premadasa Premaratne Pushpakumara Rajakaruna Ramanayake Ranaweera Ranawaka Ratnasiri Ratwatte Rodrigo Rupasinghe Samarakoon Samarasekara Samaranayake Samarasinghe Samaraweera Seneviratne Siriwardena Soysa Subasinghe Suraweera Tennakoon Thilakaratne Thewarapperuma Tillekeratne Tissera Udugama Uduwage Vidanage Vithana Wanigasekara Weerakkody Weerakoon Weeraratne Weeratunga Welagedara Wickramaratne Wijekoon Wijenayake Wijeratne Wijesekara Wijesinghe Wijesooriya Wijetunga Withanage Yapa Batuwitage Imbulana Kulathilaka Mallawarachchi Rajaguru',
    },
    { // Tamil families, Jaffna to the hill country
      w: 22,
      f: 'Arulraj Ashwin Dilip Ganeshan Janarthan Kajan Kumaran Mathushan Nirmalan Pirapaharan Rajeev Ravindran Sanjeevan Sathish Sivakumar Suthan Thivyan Vithushan Vijayakanth Vimal',
      l: 'Arumugam Balasingam Chelliah Coomaraswamy Ganeshan Kandiah Kanagaratnam Mahalingam Nadarajah Navaratnam Pathmanathan Ponnambalam Rajaratnam Sabaratnam Selvanayagam Sivalingam Sivapalan Thurairajah Vaithilingam Yogarajah',
    },
    { // Muslim and Burgher families
      w: 14,
      f: 'Azmeer Farhan Farook Imthiyaz Ishaq Mohamed Nazeer Rizvi Shiraz Zahir Angelo Brendon Dillon Jerome Kevin Marlon Roger Russel Shane Trevin',
      l: 'Cader Hameed Ismail Marikkar Mohideen Nizam Rasheed Sahabdeen Thahir Ziyad Bartholomeusz de Kretser Jansz Koch Ludowyk van Langenberg Vandort Weinman',
    },
  ];

  // ---------------------------------------------------------------- West Indies
  NAMES.WI = [
    { // Jamaica, Barbados, the Leewards and Windwards, Trinidad, Guyana
      w: 175,
      f: 'Shai Jason Kemar Joshua Roston Jermaine Kirk Shamar Darren Andre Dwayne Marlon Nkrumah Alick Kavem Mikyle Raymon Justin Keacy Kevlon Jomel Gudakesh Shermon Rahkeem Akeem Akeil Alvin Amari Anthony Ashton Brandon Camron Carlton Casey Chadwick Chemar Clevon Clyde Corey Curtis Dale Damion Daren Darnell Delano Delroy Demario Denzil Deron Devon Dominic Donovan Eldon Ezekiel Fabian Floyd Garfield Hakeem Imani Isaiah Jabari Jahmar Jaheim Jamal Jamar Jaron Javon Jayden Jelani Jerome Junior Kadeem Kamal Kareem Keon Kelvin Kenroy Keron Kesrick Kimani Kwame Lamar Leroy Lendon Linton Malik Marquis Micah Nathaniel Nicholas Nigel Odane Oneil Orlando Oshane Quincy Rakeem Rashad Ricardo Rohan Romaine Romario Rovman Ryan Shaquille Shane Sheldon Sherwin Stefan Tamar Terrance Tevin Travis Trevon Tyrell Tyrone Wendell Winston Xavier Yannick Zachary Zane Zion Obed Nyeem Ronaldo Deshawn',
      l: 'Joseph Roach Brathwaite Chase Blackwood Bonner Charles Greaves Mayers Thomas King Phillip Hinds Athanaze Carty Seales Louis Cornwall Reifer Sinclair Warrican Gabriel Lewis Alleyne Bishop Clarke Abraham Adonis Agard Applewhaite Archibald Arthurton Augustin Bailey Bannister Baptiste Barker Barrow Bascombe Beckford Beckles Belgrave Bellamy Belle Benn Bernard Blackman Blades Blake Boatswain Bovell Bowen Boyce Bramble Browne Burke Burnett Buckley Bynoe Callender Cato Cambridge Campbell Catlyn Chandler Christian Codrington Collymore Corbin Cox Crichlow Cuffie Cumberbatch Dacosta Daley Daniel Davidson Defreitas Denny Dottin Drakes Dumas Durrant Edmund Emmanuel Estwick Fenton Ferdinand Fergus Flemming Forde Francis Fraser Frederick Gill Gittens Goddard Goodridge Gooding Gordon Grannum Greenaway Greenidge Griffith Guishard Hackett Harewood Harrigan Haynes Hector Henry Herbert Hewitt Holford Hoyte Hurley Husbands Isaac Jackman James Jarvis Jeffers Jemmott Jordan Jules Knight Lake Lashley Lavia Layne Leacock Liburd Lovell Lynch Marcelle Marshall Maynard McDonald McIntosh McKenzie Maloney Mapp Mitchell Moseley Murphy Nedd Nelson Nicholas Nurse Olliver Padmore Parris Payne Pemberton Perkins Peters Pierre Pilgrim Pinder Prescod Primus Quow Reid Richardson Riley Robinson Rock Rouse Rudder Samuel Sargeant Scantlebury Sealy Shepherd Skeete Skerritt Small Springer Stapleton St Hilaire Sobersby Stewart Stoute Straker Tappin Theophile Toussaint Trotman Tudor Valentine Vanterpool Warde Warner Watson Weekes Wharton Wilkinson Willett Woodley Yearwood',
    },
    { // Indo-Caribbean families
      w: 34,
      f: 'Tagenarine Anil Ashmead Avinash Chandrapaul Damodar Darren Dave Devendra Ganesh Jeremy Kavir Kevin Mahendra Navin Rajendra Rajiv Ramesh Ravi Richie Ronsford Samuel Sewnarine Shiv Sunil Totaram Veerasammy Vishaul Vikash Yudhistir Imran Akshaya',
      l: 'Motie Imlach Baichan Balkaran Bhagwandin Bisnauth Bissoondath Boodram Budhram Deonarain Dindial Dookhie Ganpat Gobin Harripaul Hemraj Jagdeo Jagroop Jaikaran Khemraj Lalla Maharaj Mangal Mohammed Nandlall Parasram Persaud Ramcharan Ramdeen Ramkissoon Ramlogan Ramnarace Ramoutar Rampersad Ramsaran Sahadeo Samaroo Seecharan Seepersad Sookdeo Sukhdeo Ramroop Surujpaul Tiwary',
    },
  ];

  // ---------------------------------------------------------------- Bangladesh
  NAMES.BAN = [
    { // Muslim families from every division
      w: 185,
      f: 'Najmul Taijul Shadman Mominul Zakir Nahid Hasan Taskin Ebadot Khaled Mahmudul Nayeem Rishad Shoriful Tanzid Yasir Anamul Mosaddek Nasum Afif Jaker Abdullah Abu Adnan Ahsan Alamin Alauddin Amir Aminul Anisul Arafat Arif Ariful Ashik Ashiqur Ashraful Asif Atiqur Azizul Badrul Bashir Ehsan Enayet Fahad Fahim Faisal Farhad Fazle Foysal Habibur Hafiz Hamidul Harun Iftekhar Imran Imtiaz Iqbal Irfan Jahid Jamil Jewel Junaid Kamal Kamrul Kawsar Mahbub Mahfuz Mainul Mamun Maruf Masud Mehedi Mizanur Mokhlesur Monirul Mostafiz Munim Murad Mushfiq Nabil Nadim Naeem Naim Nasir Nazmul Nurul Omar Parvez Rabiul Rafi Rafiqul Raihan Rakib Rakibul Rashed Rasel Rezaul Rifat Robiul Rubel Ruhul Sabbir Saddam Sadman Saiful Sajib Sakib Salman Samiul Shafiqul Shahin Shahriar Shakil Shamim Sharif Shihab Shohag Siam Sohel Tamim Tanvir Tareq Tariqul Touhid Yeasin Zahid Ziaul',
      l: 'Akram Anis Ashraf Bhuiya Dafadar Ershad Fahim Golder Jewel Kaium Kamal Mamun Mirdha Moral Paik Parvez Rouf Sardar Shikdar Sohan Hossain Islam Rahman Hasan Ahmed Miraz Ali Karim Uddin Chowdhury Sarkar Talukder Mridha Sheikh Mia Rana Kabir Haque Joy Abedin Afridi Ahsan Akand Akbar Akhter Alam Alamgir Amin Ansari Anwar Arefin Aziz Azad Babu Badsha Bappi Bari Bepari Bhuiyan Biplob Dewan Emon Enam Faruk Faruque Fakir Ferdous Gazi Gofur Hakim Halim Hamid Hannan Haider Hawlader Howlader Ibrahim Imam Ismail Jamal Jamil Jony Kazi Khan Khandaker Khondokar Khalil Khokon Latif Liton Mahmud Majid Majumder Malek Malitha Mannan Masud Matin Matubbar Mazumder Milon Mollah Mondal Monsur Morshed Mostafa Munshi Mustafa Nabi Nasim Nasir Nayan Nazir Nizam Noman Nur Pathan Patwary Polash Pramanik Prodhan Quddus Quader Qureshi Rabbani Rafique Rahim Raihan Raju Rashid Razzak Reza Riaz Ripon Rony Rokon Sajib Salam Salim Sarder Sattar Sayeed Shah Shahid Shahidullah Shahin Shaikat Shams Sharif Shikder Shimul Shipon Siddiqui Sikder Siraj Sohag Sohel Sultan Sumon Talukdar Taher Tapu Tarafder Tipu Titu Tomal Tuhin Tushar Wadud Wahab Yusuf Zaman Zia Zihad Zubair',
    },
    { // Hindu, Buddhist and Christian families, and the Hill Tracts
      w: 26,
      f: 'Soumya Amit Anik Apu Arnab Bijoy Bikash Bishwajit Debashish Dhiman Dipu Gautam Joydeb Kanchan Liton Pinak Prasenjit Pritom Rajib Ratan Sanjit Shuvo Shyamal Subrata Sudipto Sujan Sumit Tapan Tushar Utpal',
      l: 'Das Acharjee Banik Barman Barua Basak Bhowmik Biswas Chakma Chakraborty Debnath Dey Dhar Dutta Ghosh Gomes Halder Karmakar Kundu Majhi Malakar Marma Mitra Modak Nandi Nath Pal Paul Rozario Roy Saha Sen Shil Sutradhar Tripura',
    },
  ];

  // ---------------------------------------------------------------- Zimbabwe
  NAMES.ZIM = [
    { // Shona families, Harare to Masvingo and Mutare
      w: 150,
      f: 'Tendai Blessing Brian Wessly Tafadzwa Richard Victor Takudzwa Tinashe Wellington Clive Innocent Joylord Prince Tanaka Trevor Admire Allan Anesu Artwell Brighton Bright Carlton Chamu Charles Chengetai Clemence Courage Cuthbert Dumisani Edmore Elton Emmanuel Farai Fortune Gift Givemore Godfrey Godknows Hillary Honest Isheanesu Itai Joel Justice Kelvin Kudakwashe Kudzai Kuda Learnmore Liberty Lovemore Luckmore Marshall Mike Milton Munashe Munyaradzi Munya Nathan Ngoni Norman Nyasha Panashe Patrick Pardon Peter Rangarirai Raymond Reason Ronald Rufaro Ryan Shingirai Simba Simbarashe Tadiwa Taonga Tapiwa Tatenda Taurai Tawanda Terrence Tichaona Tinotenda Tonderai Trust Vincent Walter Washington Wisdom Zivai',
      l: 'Chatara Muzarabani Mavuta Madhevere Nyauchi Ngarava Chakabva Gumbie Kaia Marumani Masvaure Mutombodzi Shumba Tiripano Moyo Bvute Bwanya Chabata Chadzamira Chakanetsa Chidzambwa Chigwada Chihuri Chikowore Chikwanha Chimhini Chimombe Chinamasa Chingoka Chipanga Chirwa Chitando Chitongo Chivasa Chiweshe Choto Dandara Dhliwayo Dzingai Dzvova Gambiza Gandiwa Garikayi Gomo Gono Gore Gotora Guvamombe Gwatidzo Gwenzi Hove Hungwe Jaravaza Kadenge Kagoro Kambarami Kanyemba Karimanzira Katsande Kawadza Kufa Machingura Madzima Madziwa Magaya Majoni Makamba Makoni Makumbe Mandaza Mandizha Mangwiro Manyika Mapfumo Maponga Mapuranga Marimo Marufu Masango Mashingaidze Masiyiwa Matambo Matanga Matonga Mawere Mazarura Mhaka Mhere Mlambo Moyana Mudenge Mudzuri Mufandaedza Mugari Mugwagwa Mujuru Mukandi Mukwena Munemo Munetsi Munyaradzi Murerwa Murewa Murombo Musakwa Musarurwa Mushonga Mutambara Mutandwa Mutasa Muzenda Muzondo Nhamo Nhema Nhongo Nyamande Nyamukapa Nyandoro Nyikadzino Pasipanodya Rukuni Rusere Rushwaya Samukange Sanyanga Shava Shoko Sithole Takawira Tavengwa Tsvakai Tsvere Vambe Zengeya Zhou Zimbizi Zinyama Zvobgo',
    },
    { // Ndebele families, Bulawayo and Matabeleland
      w: 24,
      f: 'Ayanda Bekezela Bongani Dumisani Lungisani Mandla Mbongeni Mduduzi Mthokozisi Nkosana Nkululeko Nqobile Ntando Sibusiso Sikhumbuzo Thabani Thabo Themba Vusa Zibusiso',
      l: 'Ndlovu Bhebhe Dube Gumbo Hadebe Khumalo Mabhena Maphosa Mathe Mguni Mkandla Mlilo Mnkandla Mpofu Mthunzi Ncube Ndiweni Ngwenya Nkiwane Nkomo Nyathi Nyoni Sibanda Siwela Tshuma',
    },
    { // white Zimbabwean families, and a few of Indian and Greek descent
      w: 28,
      f: 'Craig Sean Brandon Nick Ryan Brad Dale Gary Gavin Graeme Guy Ian Jason Kyle Luke Mark Neil Ross Shaun Stuart Travis Wayne Dion Imraan Yusuf Ali Costa Dylan',
      l: 'Ashburner Blundell Chilvers Ervine Burl Bennett Myers Arkell Barnwell Beattie Birkin Bristow Carinus Cawood Colquhoun Coetsee Dollar Ferreira Fynn Going Heyns Holdcroft Kirkpatrick Landos Lilford Meikle Nel Oldreive Palframan Rorke Sandys Spicer Swanepoel Thornycroft Tredar Whaley Bhamjee Desai Patel Vallabh',
    },
  ];
})();
