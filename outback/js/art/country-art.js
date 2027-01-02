// Outback: adds the greener country’s pictures to A: what stands beside the long road (A.far), and Longwater (A.lw). Each is drawn the first time it’s wanted, and with dice of its own.
P.countryArt = (A) =>
  P.build(
    'artCountry',
    [
      'greenTrees',
      'farThings',
      'crowEagle',
      'vernTruck',
      'bridgeFund',
      'interiorKit',
      'furniture',
      'pubAndChurch',
      'moreFurniture',
      'wallThings',
      'longwaterKit',
      'longwaterShops',
      'longwaterGrand',
      'longwaterWorking',
      'longwaterHomes',
      'trainOutside',
      'trainSeats',
      'trainThings',
      'trainWorks',
    ],
    { A },
  ).A;
