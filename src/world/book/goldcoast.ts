import type { Page } from './index';

/** What all fronts drawn by hand have in common: the walls behind them end flat and their door is at the level of the walk. */
const by: Omit<Page, 'at' | 'what'> = { made: true, base: 0, top: 'coping', edge: 'none', marks: [] };

/** Gold Coast. */
export const goldcoast: Page[] = [
  // Astor Street, west side, Scott to Goethe
  { at: [1874, 1644], what: '1240 N Astor, pale rough stone with a black metal bay and a gable', kind: 'greystone', floors: 3, high: 9.9, flat: true, wall: 0xc9bd9f, side: 0x8b7060, door: 0.27, ...by },
  { at: [1873, 1639], what: '1242 N Astor, brown and yellow sandstone, 1880s', kind: 'greystone', floors: 3, high: 9.6, flat: true, wall: 0x96795e, side: 0x8b7060, door: 0.27, ...by },
  { at: [1871, 1633], what: '1244 N Astor, a round front of red brick', kind: 'brick', floors: 3, wall: 0x85574c, side: 0x85574c, door: 0.8, ...by },
  { at: [1866, 1620], what: '1246 N Astor, stone gable, bronze bay and a small corner tower', kind: 'greystone', floors: 3, high: 9, flat: true, wall: 0xcabf9f, side: 0x8f6e5e, door: 0.7, ...by },
  { at: [1866, 1612], what: '1250 N Astor, three storeys of smooth limestone', kind: 'greystone', floors: 3, wall: 0xd3c7aa, side: 0xa48b72, door: 0.8, ...by },
  // Astor Street, east side, Banks to Schiller
  { at: [1879, 1410], what: '1349 N Astor, a round front of pink brick', kind: 'brick', floors: 3, high: 13.4, wall: 0x997566, side: 0x8f6f61, door: 0.9, ...by },
  { at: [1880, 1418], what: '1347 N Astor, pale stone under a dark metal bay with a pointed roof', kind: 'greystone', floors: 3, high: 11.2, flat: true, wall: 0xcabfa6, side: 0x8b7060, door: 0.12, ...by },
  { at: [1881, 1424], what: '1345 N Astor, red and yellow sandstone with a gable', kind: 'greystone', floors: 3, high: 9.2, flat: true, wall: 0x997459, side: 0x8b7060, door: 0.26, ...by },
  { at: [1889, 1400], what: '1355 N Astor, Astor Court, by Howard Van Doren Shaw, 1914', kind: 'brick', floors: 3, high: 13.9, flat: true, wall: 0x8b5c52, side: 0x8b5c52, door: 0.5, ...by },
  // West side, Schiller to Burton
  { at: [1839, 1335], what: '1404 N Astor, red brick with white bands', kind: 'brick', floors: 2, high: 9.4, flat: true, wall: 0x895248, side: 0x825a4f, door: 0.35, ...by },
  { at: [1831, 1323], what: '1406 N Astor, the Joseph T. Ryerson house by David Adler, 1922', kind: 'greystone', floors: 3, high: 12.4, flat: true, wall: 0xcfc5ae, side: 0xb29b82, door: 0.5, ...by },
  { at: [1840, 1313], what: '1412 N Astor, the Thomas W. Hinde house, 1892', kind: 'brick', floors: 3, high: 10.2, flat: true, wall: 0xb28d63, side: 0x917660, door: 0.85, ...by },
  { at: [1834, 1250], what: '1432 N Astor, tan brick with bands of windows', kind: 'modern', floors: 3, wall: 0xb6a489, side: 0xa8957a, door: 0.15, ...by },
  { at: [1833, 1243], what: '1434 N Astor, yellow stone with a corner bay under a point', kind: 'greystone', floors: 3, high: 8, flat: true, wall: 0xc5b085, side: 0x8b7060, door: 0.8, ...by },
  { at: [1829, 1234], what: '1436 N Astor, cream limestone with a loggia', kind: 'greystone', floors: 3, high: 11.2, flat: true, wall: 0xd3c298, side: 0x8b7060, door: 0.65, ...by },
  { at: [1830, 1220], what: '1442 N Astor, tan brick with a pointed porch', kind: 'brick', floors: 3, high: 11.4, wall: 0xa68e6d, side: 0x927c64, door: 0.8, ...by },
  { at: [1834, 1212], what: '1444 N Astor, the Edward P. Russell house by Holabird and Root, 1929', kind: 'greystone', floors: 4, high: 17.4, wall: 0xe0dacb, side: 0xc9b795, door: 0.4, ...by },
  { at: [1833, 1340], what: '1400 N Astor, red brick and red stone with a round tower and gables', kind: 'brick', floors: 3, high: 11, flat: true, wall: 0x8c5b4e, side: 0x7f564d, roof: 0x7c4a48, door: 0.5, ...by },
  // East side, Schiller to Burton
  { at: [1890, 1288], what: '1421 N Astor, yellow stone with a gable', kind: 'greystone', floors: 3, high: 9.2, flat: true, wall: 0xbfa67d, side: 0x90735f, door: 0.3, ...by },
  { at: [1888, 1275], what: '1425 N Astor, limestone with a round tower at either end', kind: 'greystone', floors: 3, high: 13.2, flat: true, wall: 0xc8bda4, side: 0x97806d, door: 0.5, ...by },
  { at: [1891, 1266], what: '1427 N Astor, dark red brick with dormers', kind: 'brick', floors: 3, high: 11.2, flat: true, wall: 0x71443e, side: 0x7f5b52, door: 0.18, ...by },
  { at: [1895, 1257], what: '1429 N Astor, grey ashlar under a broad slate roof', kind: 'greystone', floors: 2, high: 7.8, flat: true, wall: 0xb5ac96, side: 0x866b5c, door: 0.31, ...by },
  { at: [1894, 1249], what: '1431 N Astor, a round bay of red brick with white stone', kind: 'brick', floors: 3, high: 12.7, wall: 0x7d4b43, side: 0x7f5b52, door: 0.87, ...by },
  { at: [1893, 1235], what: '1435 N Astor, a mansion of buff brick', kind: 'greystone', floors: 3, high: 13, flat: true, wall: 0xbba782, side: 0xad9b79, door: 0.5, ...by },
  { at: [1891, 1217], what: '1443 N Astor, the Horatio May house by Joseph Lyman Silsbee, 1891', kind: 'greystone', floors: 3, high: 8.2, flat: true, wall: 0xaaa694, side: 0x866b5c, door: 0.5, ...by },
  { at: [1886, 1207], what: '1447 N Astor, red brick with a great white window', kind: 'brick', floors: 4, high: 13.6, flat: true, wall: 0x916153, side: 0x8f6f61, door: 0.1, ...by },
  { at: [1885, 1198], what: '1449 N Astor, white limestone with a tower and an arched porch', kind: 'greystone', floors: 3, high: 12, flat: true, wall: 0xd2c9b4, side: 0x9a8570, door: 0.6, ...by },
  { at: [1887, 1188], what: '1451 N Astor, one half of a double house of dark brick, by Howard Van Doren Shaw, 1910', kind: 'brick', floors: 2, high: 8.8, flat: true, wall: 0x674e48, side: 0x674e48, door: 0.1, ...by },
  { at: [1886, 1180], what: '1455 N Astor, the other half, at Burton Place', kind: 'brick', floors: 2, high: 8.8, flat: true, wall: 0x674e48, side: 0x674e48, door: 0.95, ...by },
  // Palmer row and Banks Street
  { at: [1842, 1511], what: '1316 N Astor, the row of Potter Palmer by Charles Palmer, 1889: buff stone with a round corner tower', kind: 'greystone', floors: 3, high: 13.2, flat: true, wall: 0xbfae8c, side: 0x8b715d, door: 0.9, ...by },
  { at: [1846, 1508], what: '1318 N Astor, the same row, a round turret', kind: 'greystone', floors: 3, high: 12, flat: true, wall: 0xc4b592, side: 0x8b715d, door: 0.85, ...by },
  { at: [1846, 1500], what: '1320 N Astor, the same row, red sandstone', kind: 'greystone', floors: 3, high: 12.1, flat: true, wall: 0x996859, side: 0x8b715d, door: 0.22, ...by },
  { at: [1845, 1494], what: '1322 N Astor, the same row, smooth grey stone with a high gable', kind: 'greystone', floors: 3, high: 12, flat: true, wall: 0xb5ad98, side: 0x8b715d, door: 0.3, ...by },
  { at: [1837, 1484], what: '25 E Banks, yellow rough stone with a round tower', kind: 'greystone', floors: 3, high: 11.2, flat: true, wall: 0xbaa882, side: 0x927c65, door: 0.3, ...by },
  { at: [1822, 1129], what: '1500 N Astor, the Patterson-McCormick mansion by Stanford White, 1893', kind: 'brick', floors: 4, high: 17, flat: true, wall: 0xb08a68, side: 0xb08a68, door: 0.5, ...by },
  // State Parkway, east side, 1515 to 1525
  { at: [1784, 1081], what: '1525 N State, orange brick with a round stone bay', kind: 'brick', floors: 3, high: 12.2, flat: true, wall: 0xa77e61, side: 0x937059, door: 0.85, ...by },
  { at: [1786, 1091], what: '1521 N State, cream stone with a bay on a balcony', kind: 'greystone', floors: 3, high: 13, flat: true, wall: 0xd9ceb0, side: 0x967b67, door: 0.2, ...by },
  { at: [1785, 1099], what: '1519 N State, orange-red brick with a carved arch', kind: 'brick', floors: 3, high: 13.4, flat: true, wall: 0x9a6b59, side: 0x8d6556, door: 0.2, ...by },
  { at: [1784, 1110], what: '1515 N State, cream stone in the manner of Venice', kind: 'greystone', floors: 4, high: 15.2, flat: true, wall: 0xd6ccb4, side: 0xb0a088, door: 0.8, ...by },
  // West side, 1508 to 1520, and Madlener House
  { at: [1720, 1088], what: '1520 N State, tan stone flats with a round bay', kind: 'greystone', floors: 3, high: 12.6, flat: true, wall: 0xb8a88c, side: 0x967b67, door: 0.64, ...by },
  { at: [1722, 1131], what: '1508 N State, reddish brown brick with a fine cornice', kind: 'brick', floors: 3, high: 13.6, flat: true, wall: 0x876559, side: 0x85665c, door: 0.86, ...by },
  { at: [1730, 1153], what: '4 W Burton Place, the Albert Madlener house by Schmidt and Garden, 1902', kind: 'brick', floors: 3, high: 13.8, flat: true, wall: 0x816b5a, side: 0x816b5a, door: 0.5, ...by },
  // State Parkway, east side, 1421 to 1441
  { at: [1790, 1226], what: '1441 N State, rough grey stone with battlements', kind: 'greystone', floors: 3, high: 12.2, flat: true, wall: 0x9a978a, side: 0x866b5c, door: 0.2, ...by },
  { at: [1789, 1233], what: '1439 N State, brownstone with a pediment between copper roofs', kind: 'greystone', floors: 4, high: 11.6, flat: true, wall: 0x886859, side: 0x866b5c, door: 0.33, ...by },
  { at: [1787, 1242], what: '1435 N State, smooth pale stone with a crown of shells', kind: 'greystone', floors: 4, high: 14, flat: true, wall: 0xccc4b2, side: 0x866b5c, door: 0.25, ...by },
  { at: [1787, 1249], what: '1433 N State, tan stone with a gabled wing', kind: 'greystone', floors: 3, high: 11.2, flat: true, wall: 0xb59c7f, side: 0x866b5c, door: 0.2, ...by },
  { at: [1787, 1256], what: '1431 N State, grey stone with a full round bay', kind: 'greystone', floors: 3, high: 11.6, flat: true, wall: 0xaaa096, side: 0x866b5c, door: 0.22, ...by },
  { at: [1787, 1266], what: '1427 N State, orange brick with one great arched window', kind: 'brick', floors: 4, high: 13.2, flat: true, wall: 0xa1775c, side: 0x8d6756, door: 0.18, ...by },
  { at: [1793, 1274], what: '1425 N State, brown brick, 1910s', kind: 'brick', floors: 3, high: 11.5, flat: true, wall: 0x795c50, side: 0x795c50, door: 0.8, ...by },
  { at: [1793, 1282], what: '1421 N State, pale limestone, four storeys', kind: 'greystone', floors: 4, high: 14.4, flat: true, wall: 0xbfb9ac, side: 0xa8a294, door: 0.17, ...by },
  // West side, 1422 to 1432
  { at: [1730, 1281], what: '1422 N State, red brick under ivy', kind: 'brick', floors: 3, high: 11.6, flat: true, wall: 0x6f4b42, side: 0x6f4b42, door: 0.18, ...by },
  { at: [1731, 1274], what: '1424 N State, rough grey stone with a bay and a gable', kind: 'greystone', floors: 2, high: 9, flat: true, wall: 0xb3ab98, side: 0x866b5c, door: 0.8, ...by },
  { at: [1728, 1269], what: '1426 N State, grey stone with a round tower', kind: 'greystone', floors: 2, high: 9.2, flat: true, wall: 0xbab3a2, side: 0x866b5c, door: 0.8, ...by },
  { at: [1728, 1260], what: '1428 N State, the George A. Weiss house, 1886', kind: 'greystone', floors: 3, high: 9.6, flat: true, wall: 0xb59a84, side: 0x7f5f54, door: 0.72, ...by },
  { at: [1732, 1247], what: '1432 N State, the Charles K. Miller house, 1884', kind: 'brick', floors: 2, high: 8.2, flat: true, wall: 0x966356, side: 0x86594c, door: 0.6, ...by },
  // Below Schiller Street
  { at: [1735, 1391], what: '1356 N State, a row of brown stone houses, 1880s', kind: 'greystone', floors: 2, high: 9.6, flat: true, wall: 0x97876f, side: 0x866b5c, door: 0.78, ...by },
  { at: [1734, 1386], what: '1358 N State, the same row', kind: 'greystone', floors: 2, high: 9.6, flat: true, wall: 0x97876f, side: 0x866b5c, door: 0.78, ...by },
  { at: [1735, 1379], what: '1360 N State, the same row', kind: 'greystone', floors: 2, high: 9.6, flat: true, wall: 0x97876f, side: 0x866b5c, door: 0.78, ...by },
  { at: [1732, 1372], what: '1362 N State, the same row', kind: 'greystone', floors: 2, high: 9.6, flat: true, wall: 0x97876f, side: 0x866b5c, door: 0.78, ...by },
  { at: [1733, 1366], what: '1364 N State, the grey corner house with a spire', kind: 'greystone', floors: 3, high: 13.2, flat: true, wall: 0xa8a290, side: 0xa8a290, door: 0.4, ...by },
  { at: [1735, 1406], what: '1350 N State, pink brick flats of the 1910s', kind: 'brick', floors: 4, high: 12.8, flat: true, wall: 0x9c7668, side: 0x8f6f61, door: 0.5, ...by },
];
