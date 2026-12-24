import type { Page } from './index';

/** The towers along the lake from Irving Park Road to Fullerton Avenue. */
export const towersnorth: Page[] = [
  // Lake Shore Drive, from north to south. Seen from the golf course, from Belmont Harbor and from the Drive.
  { at: [229, -3819], what: 'Park Place Tower, 655 W Irving Park, 1971: a grey concrete frame, three windows to a bay, and a blank shaft for the elevators on one side', kind: 'towerConcrete', floors: 56, wall: 0xb5b0a6, roof: 0x9a968e, round: true, marks: [] },
  { at: [330, -3795], what: '3950 N Lake Shore Drive, 1955: wings of cream brick with a thin dark edge of the roof', kind: 'towerConcrete', floors: 23, wall: 0xd6cbb4, roof: 0xb9b3a4, round: true, marks: [] },
  { at: [367, -3739], what: '3920 N Lake Shore Drive, 1931: red-brown brick, pairs of white stone piers up the front, a gabled house on the roof', kind: 'towerOld', floors: 19, wall: 0xa66a57, trim: 'limestone', win: 'tall', roof: 0x7d5548, round: true, marks: [], made: true },
  { at: [369, -3691], what: '3900 N Lake Shore Drive, 1960: white slab with rows of windows from corner to corner and a white house on the roof', kind: 'towerConcrete', floors: 25, wall: 0xeff0ee, roof: 0xd9d8d2, round: true, marks: [] },
  { at: [378, -3621], what: '3800 N Lake Shore Drive: brown brick and stone under a slate mansard with stone dormers', kind: 'towerOld', floors: 16, wall: 0x9c7862, trim: 'limestone', win: 'pair', roof: 0x5d6468, high: 54, round: true, made: true },
  { at: [391, -3542], what: '3750 N Lake Shore Drive, 1930: limestone below, brick above', kind: 'towerOld', floors: 17, wall: 0xbd9c82, trim: 'limestone', win: 'pair', roof: 0x8d8478, round: true },
  { at: [342, -3283], what: 'The New York, 3660 N Lake Shore Drive, 1986: 49 storeys of tan brick, said to be the tallest masonry building', kind: 'towerConcrete', wall: 0xcdb294, roof: 0xb09a84, round: true, marks: [] },
  { at: [470, -3227], what: '3600 N Lake Shore Drive, 1959: the older sister of 3550, light grey bands and rows of windows', kind: 'towerConcrete', wall: 0xd6d3ca, roof: 0xb7b4ab, round: true, marks: [] },
  { at: [507, -3112], what: '3550 N Lake Shore Drive, 1961: grey slab with a window band on every floor and a deep notch in its long side', kind: 'towerConcrete', wall: 0xd2d5d5, roof: 0xb0b1ae, round: true, marks: [] },
  { at: [572, -3026], what: '3530 N Lake Shore Drive, 1924: brown brick with a stone base, arches under the edge of the roof and urns on it', kind: 'towerOld', floors: 13, wall: 0xac8c74, trim: 'limestone', win: 'tall', roof: 0x7f756a, round: true, made: true },
  { at: [604, -2985], what: 'The Cornelia, 3500 N Lake Shore Drive, 1929: brown brick, stone on three middle floors, a green copper mansard with dormers', kind: 'towerOld', floors: 16, wall: 0xa47c62, trim: 'limestone', win: 'tall', roof: 0x5c9384, high: 57.5, round: true, made: true },
  { at: [647, -2838], what: '3470 N Lake Shore Drive, 1973: white brick, round balconies on the south, a narrow row of windows to the Drive', kind: 'towerConcrete', floors: 20, wall: 0xd9d3c4, roof: 0xc2bdb0, round: true, marks: [], made: true },
  { at: [655, -2786], what: 'Hawthorne House, 3450 N Lake Shore Drive, 1966: grey concrete frame filled with green panels and glass', kind: 'towerConcrete', floors: 40, wall: 0x9fa39a, roof: 0x8e8f88, round: true, marks: [] },
  { at: [801, -2500], what: '3300 N Lake Shore Drive, 1929: cream terra cotta and brick with a round bay at the corner and a rich top', kind: 'towerOld', floors: 16, wall: 0xd8bf92, trim: 'cream', win: 'pair', roof: 0xb9a888, round: true, made: true },
  { at: [805, -2454], what: '3270 N Lake Shore Drive, 1931: dark red brick', kind: 'towerOld', floors: 15, wall: 0xa85f4d, trim: 'limestone', win: 'tall', roof: 0x7d5548, round: true },
  { at: [823, -2427], what: '3260 N Lake Shore Drive: dark red brick with a stone band under the upper floors', kind: 'towerOld', floors: 16, wall: 0xad6350, trim: 'limestone', win: 'tall', roof: 0x7d5548, round: true },
  { at: [839, -2386], what: '3240 N Lake Shore Drive: dark red brick, stone bands and a penthouse with a green copper edge', kind: 'towerOld', floors: 16, wall: 0xb06551, trim: 'limestone', win: 'tall', roof: 0x6f9a8a, round: true, made: true },
  { at: [829, -2298], what: 'Harbor House, 3200 N Lake Shore Drive, 1967: a white concrete grid with deep openings and a blank white house along the roof', kind: 'towerConcrete', floors: 28, wall: 0xe4dfd0, roof: 0xdad5c6, round: true, marks: ['garden'], made: true },
  { at: [901, -2151], what: '3150 N Lake Shore Drive, 1963: tan brick with pairs of small windows between tall strips of turquoise panels', kind: 'towerConcrete', wall: 0xdcc6a2, roof: 0xb3a48c, round: true, marks: [], made: true },
  { at: [601, -2255], what: 'Belmont Tower, 510 W Belmont, 1969: a white concrete grid', kind: 'towerConcrete', floors: 24, wall: 0xdedbd2, roof: 0xc4c0b6, round: true, marks: [] },
  // Around the hospital and Diversey.
  { at: [1045, -1542], what: 'Saint Joseph Hospital, 2900 N Lake Shore Drive, 1962: pale pink concrete panels with small square windows and a folded edge on the roof', kind: 'towerOld', win: 'small', head: 'none', edge: 'none', top: 'coping', trim: 'cream', wall: 0xe6d2c2, roof: 0xc6b9ab, floors: 13, round: true, marks: [], made: true },
  { at: [921, -1489], what: 'Commonwealth Plaza, 340 W Diversey, by Mies van der Rohe: aluminium mullions and glass', kind: 'towerGlass', floors: 28, wall: 0x8d9296, roof: 0x7d8082, round: true, marks: [] },
  { at: [957, -1458], what: 'Commonwealth Plaza, 330 W Diversey, by Mies van der Rohe: aluminium mullions and glass', kind: 'towerGlass', floors: 28, wall: 0x8d9296, roof: 0x7d8082, round: true, marks: [] },
  // Lakeview Avenue on the North Pond.
  { at: [819, -1208], what: '2650 N Lakeview, 1973: dark glass between thin tan piers under a tan crown', kind: 'towerGlass', floors: 1, base: 1.5, wall: 0x2b2824, roof: 0xa89c84, round: true, marks: [], made: true },
  { at: [832, -1139], what: '2626 N Lakeview, 1968: a white concrete grid, three wings', kind: 'towerConcrete', wall: 0xe6e7e3, roof: 0xc6c7c2, round: true, marks: [] },
  { at: [868, -1009], what: 'Lincoln Park 2550, 2550 N Lakeview, 2010, by Lucien Lagrange: golden stone, bay windows and balconies, a slate mansard with round-headed dormers in two rows', kind: 'towerConcrete', floors: 22, wall: 0xe3cba0, roof: 0x63686c, high: 128, round: true, marks: [], made: true },
  { at: [859, -910], what: '2500 N Lakeview, 1972: cream concrete with black strips of glass from bottom to top, balconies on the south', kind: 'towerGlass', wall: 0x24262a, roof: 0xc2bba8, round: true, marks: [], made: true },
  { at: [832, -746], what: '2440 N Lakeview, 1927, by Rissman and Hirschfeld: Tudor, red brick with white terra cotta piers and a broken parapet', kind: 'towerOld', floors: 18, wall: 0xb05f4b, trim: 'cream', win: 'pair', roof: 0x8d6a5c, round: true, made: true },
  { at: [878, -713], what: '2430 N Lakeview, 1930: grey stone and red brick with dark windows and a balustrade', kind: 'towerOld', floors: 18, wall: 0xcbc2ac, trim: 'limestone', frame: 'black', win: 'tall', roof: 0x9d978a, round: true },
  { at: [877, -651], what: '2400 N Lakeview, by Mies van der Rohe: aluminium mullions and glass', kind: 'towerGlass', floors: 27, wall: 0x8f9498, roof: 0x7d8082, round: true, marks: [] },
];
