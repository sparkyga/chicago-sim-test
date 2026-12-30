import type { Page } from './index';

/** Churches, schools and fire houses that no neighborhood had, and buildings the map takes for one. The first are drawn whole in landmarks/hoods/civic-*.ts, their pages are for the view from afar. */
const whole = { kind: 'garage', made: true } as const;
type Look = Omit<Page, 'at' | 'what'>;
const plain: Pick<Page, 'edge' | 'bay' | 'marks'> = { edge: 'none', bay: 'none', marks: [] };
/** What a house of worship looks like without a picture, by the year it was built: Gothic brick, then round arches in tan brick, after the war a low hall without any of that, today a plain block. */
const worship = (year: number): Look => (year < 1900 ? { kind: 'church', arch: 'pointed', wall: 0x8a4f3f, trim: 'limestone' }
  : year < 1945 ? { kind: 'church', arch: 'round', wall: 0xa98a66, trim: 'cream' }
  : year < 1985 ? { kind: 'brick', floors: 1, base: 0.15, flat: true, round: true, wall: 0xb39a78, trim: 'limestone', frame: 'bronze', win: 'tall', head: 'none', top: 'coping', porch: 'slab', ...plain }
  : { kind: 'brick', base: 0.15, flat: true, round: true, wall: 0xb9ab95, trim: 'grey', frame: 'bronze', win: 'tall', head: 'none', top: 'coping', porch: 'canopy', ...plain });
/** The same for a school: red brick and stone on a high basement, tan brick with stone at the roof, after the war long low rows of glass, today brick with wide windows. */
const school = (year: number, is: Page['is'] = 'school'): Look => (year < 1910 ? { kind: 'civic', is, base: 1.5, round: true, wall: 0x8c4a3a, trim: 'limestone', win: 'class', top: 'metal', metal: 'green', edge: 'frieze', marks: ['belt', 'garden', 'rough'] }
  : year < 1942 ? { kind: 'civic', is, base: 1.2, round: true, wall: 0x9c7d5f, trim: 'cream', win: 'class', top: 'stone', edge: 'band', marks: ['belt', 'garden'] }
  : year < 1985 ? { kind: 'modern', base: 0.3, flat: true, round: true, wall: 0xb8a17c, trim: 'grey', frame: 'bronze', win: 'wide', head: 'none', top: 'coping', porch: 'slab', edge: 'none', bay: 'none', marks: ['belt'] }
  : { kind: 'modern', base: 0.15, flat: true, round: true, wall: 0x9d6450, trim: 'limestone', frame: 'black', win: 'wide', head: 'none', top: 'coping', porch: 'canopy', edge: 'none', bay: 'none', marks: ['belt'] });
export const civic: Page[] = [
  { at: [-3107, 1714], what: 'Engine Company 57, 1244 N Western, 1973, after a photo of 2022', ...whole, wall: 0x64503f, side: 0x64503f, roof: 0xe6e5df },
  { at: [-1887, -3622], what: 'The old fire house at 1732 W Byron, later the ambulances of the north side', ...whole, wall: 0x8a4f3f, side: 0x8a4f3f, roof: 0xb7b4ac },
  { at: [1736, 2188], what: 'Ogden International School, 24 W Walton, by Nagle Hartray, 2011, after two photos', ...whole, high: 15.4, wall: 0x9d6450, side: 0x9d6450, roof: 0x77806a },
  { at: [-1781, -2772], what: 'Cornelia Avenue Baptist Church, 3450 N Paulina: its roofs after pictures from the air', ...whole, wall: 0x8a5847, side: 0x8a5847, roof: 0x6f6a62 },
  { at: [-2371, -1749], what: 'Galilee Baptist Church, 2958 N Damen: its roofs after pictures from the air', ...whole, wall: 0x9a5f4b, side: 0x9a5f4b, roof: 0x4b4f55 },
  { at: [-529, -914], what: 'Seminary Avenue Community Church, 1110 W Lill, Tudor, by 1923: its roofs after pictures from the air', ...whole, wall: 0x8c5a48, side: 0x8c5a48, roof: 0x7d6f59 },
  { at: [1320, 618], what: 'Once Hermon Baptist Church, 1754 N Clark, 1870s, sold in 2018: its roof after pictures from the air', ...whole, wall: 0x96503f, side: 0x96503f, roof: 0x7c4038 },
  { at: [-71, -2441], what: 'North Side Baptist Church, 836 W Aldine: one low floor under a flat roof', kind: 'brick', floors: 1, base: 0.15, flat: true, wall: 0xb39a78, side: 0xb39a78, roof: 0xe6e5df, trim: 'limestone', frame: 'bronze', win: 'wide', head: 'none', top: 'coping', bay: 'none', porch: 'none', marks: [], made: true },
  { at: [-3066, 1002], what: 'A small church in a plain house of two floors, 1621 N Western', kind: 'brick', floors: 2, base: 0.15, flat: true, wall: 0x9c7a5e, trim: 'limestone', frame: 'bronze', win: 'pair', top: 'coping', bay: 'none', porch: 'none', marks: [], made: true },
  { at: [-250, 2572], what: 'St. John Cantius, 825 N Carpenter, by Adolphus Druiding, 1898, past the edge: drawn whole in landmarks/hoods/civic-spires.ts', ...whole, wall: 0xbab5a8, side: 0xbab5a8, roof: 0x454b47 },
  { at: [-1012, 2414], what: 'St. Boniface, Noble and Chestnut, by Henry Schlacks, 1904, now flats, past the edge: drawn whole in landmarks/hoods/civic-spires.ts', ...whole, wall: 0x99543f, side: 0x99543f, roof: 0x4d413b },
  // Not what the map says.
  { at: [-1541, 146], what: 'Shop building in the wedge at the tracks, 2040 N Elston, 1874, by the of the county: the map has a school of acting in it; front after a street picture of 2020', kind: 'brick', floors: 2, base: 0.1, flat: true, wall: 0x865449, trim: 'white', win: 'pair', top: 'coping', edge: 'frieze', bay: 'none', shop: false, side: 0x865449, frame: 'white', head: 'stone' },
  { at: [-1833, -102], what: 'A nursery school in a building of one floor, 2180 N Elston, by the; front after a street picture of 2019', kind: 'bigbox', base: 0.1, high: 5.6, flat: true, wall: 0xc9ccce, side: 0x744e43, trim: 'grey', frame: 'white', win: 'wide', head: 'none', top: 'coping', bay: 'none', porch: 'canopy', marks: ['belt'], shop: true, sells: 'gym' },
  { at: [31, -1793], what: 'Dental center of the hospital, 811 W Wellington, 1957: one low floor', kind: 'brick', floors: 1, base: 0.15, flat: true, wall: 0xc2a883, trim: 'limestone', frame: 'bronze', win: 'wide', head: 'fifties', top: 'coping', bay: 'none', porch: 'slab', marks: [] },
  { at: [221, -2258], what: 'House of the parish at 710 W Belmont, long and narrow with a gable at both ends in pictures from the air', kind: 'brick', floors: 2, base: 1, high: 8.1, wall: 0x8f5b49, trim: 'limestone', win: 'pair', head: 'stone', top: 'coping', bay: 'none', porch: 'hood', marks: ['belt'] },
  { at: [-2752, 1828], what: 'Doctors of Saint Mary Hospital, 2222 W Division, 1996', kind: 'modern', floors: 3, base: 0.15, high: 12.8, round: true, wall: 0xa06a52, trim: 'limestone', frame: 'bronze', win: 'wide', head: 'none', top: 'coping', bay: 'none', porch: 'canopy', marks: ['belt'] },
  { at: [-158, -1783], what: 'Counseling and pediatric center of the hospital, 901 W Wellington, 2020, by rule for the years after 1985', ...school(2020, 'clinic'), floors: 5, wall: 0xb7a48c },
  // Past the edge, seen over the roofs. Where the text says so the look is a rule for its decade and not after a picture.
  { at: [1765.1, 2346.1], what: 'Chicago Sinai Congregation, 15 W Delaware, a synagogue by Dirk Lohan, 1996: pale stone, its colour a guess', ...worship(1996), floors: 4, wall: 0xcbbfa6, side: 0xcbbfa6 },
  { at: [1519, 2509.9], what: 'Meetinghouse of the Latter-day Saints at Clark and Chestnut: no cross and no pointed windows, the rest by rule for the years after 1985', ...worship(2000), floors: 5 },
  { at: [2080.7, 2333.3], what: 'Fourth Presbyterian Church, 126 E Chestnut, by Ralph Adams Cram, 1914: gray limestone, after photos', kind: 'church', arch: 'pointed', wall: 0xb5ada0, side: 0xb5ada0, roof: 0x5a6068, trim: 'grey' },
  { at: [2072.2, 2349.9], what: 'Parish house of Fourth Presbyterian, by Howard Van Doren Shaw: gray limestone, after photos', kind: 'greystone', base: 0.6, round: true, wall: 0xb5ada0, side: 0xb5ada0, roof: 0x5a6068, trim: 'grey', win: 'triple', ...plain },
  { at: [2086.4, 2360.8], what: 'Gratz Center of Fourth Presbyterian, by Gensler, 2012: weathered copper', ...worship(2012), wall: 0x6f7a68, side: 0x6f7a68, win: 'wide' },
  { at: [2028.3, 2443.4], what: 'Quigley Seminary, 831 N Rush, 1918: gray limestone, after a photo', kind: 'civic', is: 'school', floors: 4, round: true, wall: 0xb0a899, side: 0xb0a899, trim: 'grey', win: 'triple', top: 'stone', marks: ['belt'] },
  { at: [2019.7, 2471.1], what: 'Chapel of St. James beside Quigley Seminary: gray limestone', kind: 'church', arch: 'pointed', wall: 0xb0a899, side: 0xb0a899, trim: 'grey' },
  { at: [2209.3, 2512.2], what: 'Chicago Avenue Pumping Station, 1869, a library and a theatre in it: cream limestone under slate, after a photo', kind: 'greystone', floors: 2, base: 0.6, round: true, wall: 0xcfc4a5, side: 0xcfc4a5, roof: 0x5c6470, trim: 'cream', win: 'tall', top: 'stone', ...plain },
  { at: [-3321, 2119.2], what: 'St. Mark, 2516 W Cortez, by Barry & Kay, 1963, closed: a low hall', ...worship(1963) },
  { at: [-3296.5, 2134.3], what: 'Rectory of St. Mark, 1048 N Campbell, 1896: gray stone', kind: 'greystone', floors: 3, base: 1.4, trim: 'limestone', win: 'tall', top: 'metal', marks: ['garden', 'rough'] },
  { at: [-3315.7, 2158.8], what: 'School of St. Mark, 1906, three floors of red brick, now Acero Santiago', ...school(1906), floors: 3 },
  { at: [-250.2, 2606.3], what: 'School of St. John Cantius, now the Academy for the Arts: red brick on pale stone, after a photo of the church', ...school(1903), floors: 4 },
  { at: [-3198.3, 2538.8], what: 'Chopin Elementary School, by rule for the years before 1942', ...school(1917), floors: 3 },
  { at: [-3526.5, -2477.3], what: 'DePaul College Prep, by rule for the years after the war', ...school(1952), floors: 2 },
  { at: [-3405.4, -2401.3], what: 'Another house of DePaul College Prep, by rule for the years after the war', ...school(1960), floors: 2 },
  { at: [206.3, -4127.6], what: 'Disney Magnet School, by rule for the years after the war', ...school(1973), floors: 4 },
  { at: [873, 2566], what: 'Jesse White Community Center, by rule for the years after 1985', ...school(2014, 'other'), floors: 2 },
  { at: [-993.6, 2601.6], what: 'Ida Crown Natatorium in Eckhart Park, by rule for the years after the war', ...school(1961, 'other'), floors: 1, wall: 0xcac4b6 },
  { at: [1373, 2444.7], what: 'Torrey-Gray Auditorium of the Moody Bible Institute, by rule for the years after the war', ...school(1955, 'college'), floors: 4, wall: 0xb9a68a },
  { at: [1332.2, 2540.9], what: 'Fitzwater Hall of the Moody Bible Institute, by rule for the years after the war', ...school(1955, 'college'), floors: 5, wall: 0xb9a68a },
  { at: [1359.7, 2478.7], what: 'Student center of the Moody Bible Institute, by rule for the years after the war', ...school(1970, 'college'), wall: 0xb9a68a },
  { at: [1366.3, 2378.6], what: 'Sweeting Center of the Moody Bible Institute, by rule for the years after 1985', ...school(1990, 'college'), floors: 5, wall: 0xb39c80 },
];
