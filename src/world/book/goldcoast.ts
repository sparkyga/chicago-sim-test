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
];
