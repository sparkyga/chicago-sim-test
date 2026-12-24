import type { Page } from './index';

/** The towers along the lake and around the park from Fullerton Avenue to Oak Street. Those south of North Avenue between Clark Street and the lake are in goldcoast.ts. */
export const towerssouth: Page[] = [
  // Fullerton Parkway, at the south end of the North Pond.
  { at: [828, -600], what: '415 W Fullerton: tan brick over a base of stone', kind: 'towerOld', floors: 18, wall: 0xcfb285, trim: 'limestone', win: 'pair', roof: 0xa99a80, round: true },
  { at: [954, -589], what: '345 W Fullerton, 1974: two slender towers of dark glass behind a grey grid, each with a pale house on the roof', kind: 'towerGlass', floors: 28, wall: 0x85898a, roof: 0x9b9a92, round: true, marks: [] },
  { at: [881, -587], what: '411 W Fullerton: cream brick, shallow bays and small balconies', kind: 'towerOld', floors: 17, wall: 0xdcc9a2, trim: 'cream', win: 'pair', roof: 0xb0a48c, round: true },
  { at: [906.5, -598.3], what: '399 W Fullerton: dark red brick on a stone base of four floors, stone ornament and two green copper mansards at the top', kind: 'towerOld', floors: 18, wall: 0x8e5546, trim: 'limestone', win: 'tall', roof: 0x76695f, round: true, made: true },
  // Lincoln Park West, along the conservatory and the zoo.
  { at: [1094.5, -488.8], what: '2314 N Lincoln Park West, 1978: a pale slab with blank sides, all its windows and balconies look to the park and to the alley', kind: 'towerConcrete', floors: 29, wall: 0xe4dacb, roof: 0xc4bcae, round: true, marks: ['garden'], made: true },
  { at: [1062, -456], what: 'Belden-Stratford, 2300 N Lincoln Park West, 1923, by Meyer Fridstein: cream brick and terra cotta, a mansard with round-headed dormers, a court with a grand entrance', kind: 'towerOld', floors: 14, high: 48.5, wall: 0xe2d6bb, trim: 'cream', win: 'pair', roof: 0x8f8a7e, round: true, made: true },
  { at: [1102.4, -203], what: '2150 N Lincoln Park West, 1920: tan brick between a white base with tall arches and three white floors under a deep cornice', kind: 'towerOld', floors: 16, wall: 0xcdb487, trim: 'cream', win: 'pair', top: 'stone', roof: 0xa99c84, round: true, made: true },
  { at: [1103.5, -164.6], what: '2144 N Lincoln Park West: brown brick with a row of windows from side to side on every floor', kind: 'towerConcrete', floors: 26, wall: 0x9b8267, roof: 0x8d8172, round: true, marks: [], made: true },
  { at: [1091, -145], what: '2140 N Lincoln Park West: red brick with white terra cotta and a balustrade', kind: 'towerOld', floors: 11, wall: 0xa9644f, trim: 'cream', win: 'pair', roof: 0x85695c },
  { at: [1093, -129], what: '2130 N Lincoln Park West, 1929: brown-yellow brick that steps back at the top, with a gable to the park', kind: 'towerOld', floors: 18, wall: 0xb0906a, trim: 'limestone', win: 'pair', roof: 0x85705a, round: true, made: true },
  { at: [1109, 44], what: '2000 N Lincoln Park West, 1931: cream stone and brick, plain windows', kind: 'towerOld', floors: 16, wall: 0xf0e6cd, trim: 'cream', win: 'pair', roof: 0xb7ad99, round: true },
  { at: [1091.1, 122.9], what: '2020 N Lincoln Park West, 1971: a warm grey concrete grid with columns of half round balconies', kind: 'towerConcrete', floors: 39, wall: 0xe0d6c2, roof: 0xb5ad9e, round: true, marks: [], made: true },
  { at: [1103, -96], what: '2120 N Lincoln Park West, 2000: a slender tower of grey-brown stone with dark windows', kind: 'towerConcrete', wall: 0xb9ab98, roof: 0x9d958a, round: true, marks: [] },
  { at: [1078, 216], what: 'Lincoln Park Tower, 1960 N Lincoln Park West, 1967: a pale cream grid of windows', kind: 'towerConcrete', floors: 30, wall: 0xeee1c5, roof: 0xbdb4a2, round: true, marks: [] },
  // Clark Street and Wells Street, along the farm and the south end of the park.
  { at: [1161, 268], what: '1936 N Clark: yellow brick with white bands, the upper floors step back to a small tower', kind: 'towerOld', floors: 8, wall: 0xdcc182, trim: 'cream', win: 'pair', roof: 0x9d7f66, round: true },
  { at: [1185, 310], what: '1920 N Clark, 1974: a pale pink slab with blank sides, balconies to the park', kind: 'towerConcrete', floors: 17, wall: 0xdcb5a2, roof: 0xb79d90, round: true, marks: ['garden'], made: true },
  { at: [1229.9, 407.1], what: 'Hemingway House, 1850 N Clark, 1974: brown brick piers with cream edges in a stepped plan, dark strips of windows between them, a brick shaft on the roof', kind: 'towerConcrete', floors: 29, wall: 0x937661, roof: 0x8f7c68, round: true, marks: [], made: true },
  { at: [1284, 632], what: 'Kennelly Square, 1750 N Wells, 1974: panels of tan brick in a white concrete frame', kind: 'towerConcrete', floors: 24, wall: 0xc0a67a, roof: 0xb1a690, round: true, marks: [], made: true },
  { at: [1283.6, 706.6], what: 'The low houses behind Kennelly Square, which touch its south wall', made: true },
  { at: [1341, 691], what: 'Eugenie Terrace, 1730 N Clark, 1987: white piers and rounded bays of dark glass from the ground to a scalloped white rim around the roof', kind: 'towerGlass', wall: 0x2b2f33, roof: 0xc9c3b6, round: true, marks: [], made: true },
  { at: [1363, 821], what: 'Eugenie Square, 1660 N LaSalle, 1972: a tight grid of buff concrete and dark glass', kind: 'towerConcrete', floors: 42, wall: 0xb9ae90, roof: 0xb0a68e, round: true, marks: ['garden'], made: true },
  { at: [1225, 849], what: 'Americana Towers, 1636 N Wells, 1971: a white slab with blank north and south walls', kind: 'towerConcrete', floors: 32, wall: 0xe7e4dc, roof: 0xc8c4ba, round: true, marks: ['garden'], made: true },
  // West of Wells Street and down to Oak Street.
  { at: [597, -238], what: 'Webster Square, 540 W Webster, 2017, on the frame of a hospital: brick with square windows, balconies at the corners', kind: 'towerConcrete', floors: 12, wall: 0xb8a68c, roof: 0x9a9082, round: true, marks: ['garden'] },
  { at: [283, 1150], what: 'Flannery Apartments, 1531 N Clybourn, 1965: orange-brown brick, small windows, a column of balconies', kind: 'towerConcrete', floors: 15, wall: 0xb0714f, roof: 0x8f7a6a, round: true, marks: ['garden'] },
  { at: [332, 1197], what: 'Flannery Apartments, 1507 N Clybourn, 1965: the twin of 1531', kind: 'towerConcrete', floors: 15, wall: 0xb0714f, roof: 0x8f7a6a, round: true, marks: ['garden'] },
  { at: [1319, 1551], what: '1309 N Wells, 1990: black glass and steel over a pale stone base, balconies on one side', kind: 'towerGlass', wall: 0x1e2124, roof: 0x8b8982, round: true, marks: [] },
  { at: [1320, 1650], what: '1225 N Wells: tan-brown brick, blue glass, white balconies in columns', kind: 'towerConcrete', wall: 0xb39c86, roof: 0x9c9184, round: true, marks: ['garden'] },
  { at: [1223, 1733], what: '1212 N Wells: a cream concrete frame with open balconies, blank white ends', kind: 'towerConcrete', wall: 0xe6dfcd, roof: 0xbdb5a4, round: true, marks: ['garden'] },
  { at: [1349, 1749], what: '1212 N LaSalle, 1987: a cream-yellow tower with columns of balconies, white side walls', kind: 'towerConcrete', wall: 0xe9dcb2, side: 0xe9e5da, roof: 0xc3baa5, round: true, marks: ['garden'] },
  { at: [1183, 1773], what: 'The Venetian, 230 W Division, 2004: tan and orange brick with cream balconies', kind: 'towerConcrete', floors: 15, wall: 0xd2a67c, roof: 0xab9a86, round: true, marks: ['garden'] },
  { at: [1243, 1826], what: 'Old Town Park, 1140 N Wells: dark brown brick with loggias', kind: 'towerConcrete', wall: 0x7a5f50, roof: 0x7f7870, round: true, marks: ['garden'] },
  { at: [1173, 1955], what: 'Old Town Park, 224 W Hill: pale blue glass between the white edges of its floors', kind: 'towerGlass', floors: 39, wall: 0xaec4ca, roof: 0xb5bcbc, round: true, marks: [], made: true },
  { at: [1229.7, 1932.7], what: 'Old Town Park, 1100 N Wells: six floors of grey-brown brick between the two glass towers', kind: 'modern', floors: 6, wall: 0x857468, roof: 0x8f8b84, round: true, made: true },
  { at: [1261, 1961], what: 'Old Town Park, 202 W Hill: pale blue glass between the white edges of its floors, brick at the foot', kind: 'towerGlass', floors: 39, wall: 0xb4c8cd, roof: 0xb5bcbc, round: true, marks: [], made: true },
  { at: [1368, 1939], what: '155 W Elm, 1981: white concrete fins, pale pink panels and balconies', kind: 'towerConcrete', wall: 0xe8dcd4, roof: 0xbfb4a8, round: true, marks: ['garden'] },
  { at: [1324, 1984], what: '150 W Maple, 1995: pale stone panels with strips of green glass', kind: 'towerConcrete', floors: 20, wall: 0xe4e0d4, roof: 0xb9b6ac, round: true, marks: [] },
  { at: [1322, 2117], what: 'Morningside North, 170 W Oak, 1981: white concrete piers, dark windows, blank ends', kind: 'towerConcrete', floors: 18, wall: 0xe4e1d8, roof: 0xbab6ac, round: true, marks: [] },
  { at: [1361, 2186], what: 'Jenkins Hall, 171 W Oak, 1977: white concrete piers, dark windows', kind: 'towerConcrete', floors: 13, wall: 0xe2dfd6, roof: 0xbab6ac, round: true, marks: [] },
  { at: [490, 1888], what: 'Xavier, 625 W Division, 2016: blue glass and dark metal on a low grey base', kind: 'towerGlass', wall: 0x4d646e, roof: 0x7f8a8c, round: true, marks: [] },
  { at: [462, 2399], what: 'The Montgomery Ward catalog house, 600 W Chicago, 1908: a very long house of white painted concrete, wide windows, brown panels under them', kind: 'industrial', floors: 9, wall: 0xe0dbcd, roof: 0xa8a498, round: true },
];
