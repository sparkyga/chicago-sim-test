import type { Page } from './index';

/** Churches, schools and fire houses that no neighborhood had, and buildings the map takes for one. The first are drawn whole in landmarks/hoods/civic-*.ts, their pages are for the view from afar. */
const whole = { kind: 'garage', made: true } as const;
export const civic: Page[] = [
  { at: [-3107, 1714], what: 'Engine Company 57, 1244 N Western, 1973, after a photo of 2022', ...whole, wall: 0x64503f, side: 0x64503f, roof: 0xe6e5df },
  { at: [-1887, -3622], what: 'The old fire house at 1732 W Byron, later the ambulances of the north side', ...whole, wall: 0x8a4f3f, side: 0x8a4f3f, roof: 0xb7b4ac },
  { at: [1736, 2188], what: 'Ogden International School, 24 W Walton, by Nagle Hartray, 2011, after two photos', ...whole, high: 15.4, wall: 0x9d6450, side: 0x9d6450, roof: 0x77806a },
  { at: [-1781, -2772], what: 'Cornelia Avenue Baptist Church, 3450 N Paulina: its roofs after pictures from the air', ...whole, wall: 0x8a5847, side: 0x8a5847, roof: 0x6f6a62 },
  { at: [-2371, -1749], what: 'Galilee Baptist Church, 2958 N Damen: its roofs after pictures from the air', ...whole, wall: 0x9a5f4b, side: 0x9a5f4b, roof: 0x4b4f55 },
  { at: [-529, -914], what: 'Seminary Avenue Community Church, 1110 W Lill, Tudor, by 1923: its roofs after pictures from the air', ...whole, wall: 0x8c5a48, side: 0x8c5a48, roof: 0x7d6f59 },
  { at: [1320, 618], what: 'Once Hermon Baptist Church, 1754 N Clark, 1870s, a dance school since 2018: its roof after pictures from the air', ...whole, wall: 0x96503f, side: 0x96503f, roof: 0x7c4038 },
  { at: [-71, -2441], what: 'North Side Baptist Church, 836 W Aldine: one low floor under a flat roof', kind: 'brick', floors: 1, base: 0.15, flat: true, wall: 0xb39a78, side: 0xb39a78, roof: 0xe6e5df, trim: 'limestone', frame: 'bronze', win: 'wide', head: 'none', top: 'coping', bay: 'none', porch: 'none', marks: [], made: true },
  { at: [-3066, 1002], what: 'A small church in a plain house of two floors, 1621 N Western', kind: 'brick', floors: 2, base: 0.15, flat: true, wall: 0x9c7a5e, trim: 'limestone', frame: 'bronze', win: 'pair', top: 'coping', bay: 'none', porch: 'none', marks: [], made: true },
  // Not what the map says.
  { at: [-1541, 146], what: 'Shop building in the wedge at the tracks, 2040 N Elston, 1874, by the records of the county: the map has a school of acting in it', kind: 'store', floors: 2, base: 0.15, flat: true, wall: 0x94564a, trim: 'limestone', win: 'pair', top: 'metal', edge: 'frieze', bay: 'none', shop: false },
  { at: [-1833, -102], what: 'A nursery school in a building of one floor, 2180 N Elston, by the permits', kind: 'modern', floors: 1, base: 0.15, high: 5.6, flat: true, wall: 0xb9a98e, side: 0xb3ada0, trim: 'grey', frame: 'bronze', win: 'wide', head: 'none', top: 'coping', bay: 'none', porch: 'canopy', marks: ['belt'], shop: false },
  { at: [31, -1793], what: 'Dental center of the hospital, 811 W Wellington, 1957: one low floor', kind: 'brick', floors: 1, base: 0.15, flat: true, wall: 0xc2a883, trim: 'limestone', frame: 'bronze', win: 'wide', head: 'fifties', top: 'coping', bay: 'none', porch: 'slab', marks: [] },
  { at: [221, -2258], what: 'House of the parish at 710 W Belmont, long and narrow with a gable at both ends in pictures from the air', kind: 'brick', floors: 2, base: 1, high: 8.1, wall: 0x8f5b49, trim: 'limestone', win: 'pair', head: 'stone', top: 'coping', bay: 'none', porch: 'hood', marks: ['belt'] },
  { at: [-2752, 1828], what: 'Doctors of Saint Mary Hospital, 2222 W Division, 1996', kind: 'modern', floors: 3, base: 0.15, high: 12.8, round: true, wall: 0xa06a52, trim: 'limestone', frame: 'bronze', win: 'wide', head: 'none', top: 'coping', bay: 'none', porch: 'canopy', marks: ['belt'] },
];
