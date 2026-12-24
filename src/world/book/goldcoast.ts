import type { Page } from './index';

/** What all fronts drawn by hand have in common: the walls behind them end flat and their door is at the level of the walk. */
const by: Omit<Page, 'at' | 'what'> = { made: true, base: 0, top: 'coping', edge: 'none', marks: [] };

/** Gold Coast. */
export const goldcoast: Page[] = [
  // Astor Street, west side, Scott to Goethe
  { at: [1874, 1644], what: '1240 N Astor, pale rough stone with a black metal bay and a gable', kind: 'greystone', floors: 3, high: 9.9, flat: true, wall: 0xc9bd9f, side: 0x8f6f5c, door: 0.27, ...by },
  { at: [1873, 1639], what: '1242 N Astor, brown and yellow sandstone, 1880s', kind: 'greystone', floors: 3, high: 9.6, flat: true, wall: 0xa0764e, side: 0x8f6f5c, door: 0.27, ...by },
  { at: [1871, 1633], what: '1244 N Astor, a round front of red brick', kind: 'brick', floors: 3, wall: 0x94503f, side: 0x94503f, door: 0.8, ...by },
  { at: [1866, 1620], what: '1246 N Astor, stone gable, bronze bay and a small corner tower', kind: 'greystone', floors: 3, high: 9, flat: true, wall: 0xcabf9f, side: 0x9a6a52, door: 0.7, ...by },
  { at: [1866, 1612], what: '1250 N Astor, three storeys of smooth limestone', kind: 'greystone', floors: 3, wall: 0xd3c7aa, side: 0xa88a6c, door: 0.8, ...by },
  // Astor Street, east side, Banks to Schiller
  { at: [1879, 1410], what: '1349 N Astor, a round front of pink brick', kind: 'brick', floors: 3, high: 13.4, wall: 0xa5705a, side: 0x9a6a56, door: 0.9, ...by },
  { at: [1880, 1418], what: '1347 N Astor, pale stone under a dark metal bay with a pointed roof', kind: 'greystone', floors: 3, high: 11.2, flat: true, wall: 0xcabfa6, side: 0x8f6f5c, door: 0.12, ...by },
  { at: [1881, 1424], what: '1345 N Astor, red and yellow sandstone with a gable', kind: 'greystone', floors: 3, high: 9.2, flat: true, wall: 0xa67048, side: 0x8f6f5c, door: 0.26, ...by },
  { at: [1889, 1400], what: '1355 N Astor, Astor Court, by Howard Van Doren Shaw, 1914', kind: 'brick', floors: 3, high: 13.9, flat: true, wall: 0x9a5546, side: 0x9a5546, door: 0.5, ...by },
  // West side, Schiller to Burton
  { at: [1839, 1335], what: '1404 N Astor, red brick with white bands', kind: 'brick', floors: 2, high: 9.4, flat: true, wall: 0x9a4a3a, side: 0x8f5444, door: 0.35, ...by },
  { at: [1831, 1323], what: '1406 N Astor, the Joseph T. Ryerson house by David Adler, 1922', kind: 'greystone', floors: 3, high: 12.4, flat: true, wall: 0xcfc5ae, side: 0xb59a7c, door: 0.5, ...by },
  { at: [1840, 1313], what: '1412 N Astor, the Thomas W. Hinde house, 1892', kind: 'brick', floors: 3, high: 10.2, flat: true, wall: 0xc08a4c, side: 0x9a7352, door: 0.85, ...by },
  { at: [1834, 1250], what: '1432 N Astor, tan brick with bands of windows', kind: 'modern', floors: 3, wall: 0xb9a383, side: 0xa8957a, door: 0.15, ...by },
  { at: [1833, 1243], what: '1434 N Astor, yellow stone with a corner bay under a point', kind: 'greystone', floors: 3, high: 8, flat: true, wall: 0xc9b07c, side: 0x8f6f5c, door: 0.8, ...by },
  { at: [1829, 1234], what: '1436 N Astor, cream limestone with a loggia', kind: 'greystone', floors: 3, high: 11.2, flat: true, wall: 0xd6c290, side: 0x8f6f5c, door: 0.65, ...by },
  { at: [1830, 1220], what: '1442 N Astor, tan brick with a pointed porch', kind: 'brick', floors: 3, high: 11.4, wall: 0xb08c5c, side: 0x9a7a56, door: 0.8, ...by },
  { at: [1834, 1212], what: '1444 N Astor, the Edward P. Russell house by Holabird and Root, 1929', kind: 'greystone', floors: 4, high: 17.4, wall: 0xe0dacb, side: 0xc9b795, door: 0.4, ...by },
  { at: [1833, 1340], what: '1400 N Astor, red brick and red stone with a round tower and gables', kind: 'brick', floors: 3, high: 11, flat: true, wall: 0x9c5341, side: 0x8c5042, roof: 0x7c4a48, door: 0.5, ...by },
  // East side, Schiller to Burton
  { at: [1890, 1288], what: '1421 N Astor, yellow stone with a gable', kind: 'greystone', floors: 3, high: 9.2, flat: true, wall: 0xc9a468, side: 0x9a6f52, door: 0.3, ...by },
  { at: [1888, 1275], what: '1425 N Astor, limestone with a round tower at either end', kind: 'greystone', floors: 3, high: 13.2, flat: true, wall: 0xc8bda4, side: 0x9a7f68, door: 0.5, ...by },
  { at: [1891, 1266], what: '1427 N Astor, dark red brick with dormers', kind: 'brick', floors: 3, high: 11.2, flat: true, wall: 0x7f3d34, side: 0x8a5548, door: 0.18, ...by },
  { at: [1895, 1257], what: '1429 N Astor, grey ashlar under a broad slate roof', kind: 'greystone', floors: 2, high: 7.8, flat: true, wall: 0xb5ac96, side: 0x8a6a58, door: 0.31, ...by },
  { at: [1894, 1249], what: '1431 N Astor, a round bay of red brick with white stone', kind: 'brick', floors: 3, high: 12.7, wall: 0x8c4337, side: 0x8a5548, door: 0.87, ...by },
  { at: [1893, 1235], what: '1435 N Astor, a mansion of buff brick', kind: 'greystone', floors: 3, high: 13, flat: true, wall: 0xc4a670, side: 0xb59a68, door: 0.5, ...by },
  { at: [1891, 1217], what: '1443 N Astor, the Horatio May house by Joseph Lyman Silsbee, 1891', kind: 'greystone', floors: 3, high: 8.2, flat: true, wall: 0xaaa694, side: 0x8a6a58, door: 0.5, ...by },
  { at: [1886, 1207], what: '1447 N Astor, red brick with a great white window', kind: 'brick', floors: 4, high: 13.6, flat: true, wall: 0xa05a45, side: 0x9a6a56, door: 0.1, ...by },
  { at: [1885, 1198], what: '1449 N Astor, white limestone with a tower and an arched porch', kind: 'greystone', floors: 3, high: 12, flat: true, wall: 0xd2c9b4, side: 0x9a8570, door: 0.6, ...by },
  { at: [1887, 1188], what: '1451 N Astor, one half of a double house of dark brick, by Howard Van Doren Shaw, 1910', kind: 'brick', floors: 2, high: 8.8, flat: true, wall: 0x6f4a42, side: 0x6f4a42, door: 0.1, ...by },
  { at: [1886, 1180], what: '1455 N Astor, the other half, at Burton Place', kind: 'brick', floors: 2, high: 8.8, flat: true, wall: 0x6f4a42, side: 0x6f4a42, door: 0.95, ...by },
];
