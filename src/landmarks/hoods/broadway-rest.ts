import type { Game } from '../../game/game';
import { settle, type Block } from './lakeviewwest-flats';

/** Blocks of flats, town houses and stores of the streets between Broadway and the lake that stood there by rule alone, drawn whole with the kit of Lake View West: see `Block` for the letters. Outline and height are from the survey, year, use and floors from the
 *  permits, licences and records of the city and the county. Unless an entry names a picture, nobody has seen its front: it is what a building of its year and size has here. Their pages are in world/book/rest.ts. */
const BLOCKS: Block[] = [
  // 2860 N Orchard, 1998: fifteen flats, five floors with balconies. Records, outline; the front is guessed
  { r: [[236.5, -1628.8], [237.3, -1601.8], [261.2, -1602.3], [260.6, -1629.2]], e: 'pafp', o: [249, -1617, 12.0], h: 16.8, porch: true, n: 5, g: 3.8, wall: 0x9a5a45, stone: 0xd6cdb9, frame: 0x26292d, up: '2b2#2b2', low: 'g22d22', up2: '*2', low2: '*2', top: 'step', belt: [1, 4], base: 0.7, acc: 0xc9bda4, side: 0xa58a72 },
  // 621 W Briar, 2017: four flats of masonry, garages inside, a trellis on the roof; permit of 2016. Records, outline; the front is guessed
  { r: [[390.4, -2110.0], [390.4, -2093.6], [398.9, -2093.7], [398.9, -2096.2], [397.6, -2096.2], [397.6, -2101.4], [398.5, -2102.6], [398.5, -2104.3], [397.6, -2105.4], [397.4, -2110.0], [396.0, -2111.4], [394.0, -2111.4], [393.2, -2110.0]], e: 'nppfpppppffff', o: [394, -2103, 3.7], h: 14.6, porch: true, n: 4, g: 3.8, wall: 0x7a6f66, stone: 0xcfc8ba, frame: 0x1b1d20, up: '3', low: '3', up2: '1', low2: '1', top: 'cope', base: 0.6, acc: 0x33363a, side: 0xa3927c },
  // 651 W Wellington, 1998: four flats in a narrow house. Records, outline; the front is guessed
  { r: [[305.1, -1813.7], [306.6, -1787.8], [312.2, -1787.9], [311.5, -1813.8]], e: 'aaaf', o: [308, -1811, 3.2], h: 15.6, n: 4, g: 3.9, wall: 0xa87a58, stone: 0xddd5c4, frame: 0x26292d, up: 'f1', low: 'd1', top: 'stone', belt: [1], base: 0.8, acc: 0x4a4038, side: 0xa89070 },
  // 320 W Wellington, 2010: a wide single house of three floors, garage in the house; permit of 2010. Records, outline; the front is guessed
  { r: [[1007.2, -1857.0], [1030.0, -1857.4], [1029.8, -1864.9], [1018.7, -1864.9], [1018.9, -1867.1], [1007.2, -1867.1]], e: 'fapppa', o: [1015, -1862, 4.9], h: 13.4, n: 3, g: 4.5, wall: 0xcfc5b0, stone: 0xe6dfcf, frame: 0x26292d, up: '2|2|f|2|2', low: '2|2|d|2|g', top: 'stone', belt: [1], base: 1, acc: 0x3b3f45, side: 0xb8a68e, sash: true },
  // 2820 to 2830 N Cambridge, 1971: 106 small flats on four floors over open parking. Records, outline; the front is guessed
  { r: [[552.6, -1547.6], [553.7, -1496.8], [566.8, -1497.0], [566.7, -1500.8], [572.5, -1500.9], [572.2, -1497.4], [585.3, -1497.5], [584.0, -1548.3], [571.0, -1547.9], [571.2, -1544.4], [565.7, -1544.3], [565.6, -1547.9]], e: 'papppafapppp', o: [569, -1523, 15.7], h: 13.8, porch: true, n: 5, g: 2.9, wall: 0xa98d66, stone: 0xcfc8ba, frame: 0x5a4a3c, up: '*b22', low: '*vgGdGgv', top: 'cope', belt: [1], acc: 0xc4bcae, side: 0xa89070 },
  // 630 W Briar, 2001: four flats, French windows. Records, outline; the front is guessed
  { r: [[359.0, -2163.0], [359.3, -2138.6], [364.6, -2138.9], [364.7, -2163.2]], e: 'afap', o: [362, -2160, 2.8], h: 14.6, porch: true, n: 4, g: 3.8, wall: 0x8f4f3e, stone: 0xddd5c4, frame: 0x26292d, up: 'f1', low: '2', low2: '2', top: 'step', belt: [1], base: 0.8, acc: 0x4a4038, side: 0xa3806a },
  // 632 W Briar, 1999: four flats, a bay of limestone. Records, outline; the front is guessed
  { r: [[350.9, -2162.7], [351.5, -2138.7], [357.7, -2138.9], [357.3, -2162.7]], e: 'afap', o: [354, -2160, 3.2], h: 14.3, porch: true, n: 4, g: 3.7, wall: 0xb0936e, stone: 0xe0d8c6, frame: 0xe9e5da, up: 'S', low: 'd1', top: 'stone', belt: [1], base: 0.8, acc: 0xe0d8c6, side: 0xa89070, sash: true },
  // 643 W Belmont, 1999: four flats in a narrow house. Records, outline; the front is guessed
  { r: [[319.7, -2209.1], [320.1, -2185.0], [326.6, -2185.0], [325.5, -2209.0]], e: 'apnf', o: [323, -2188, 3.2], h: 15, porch: true, n: 4, g: 3.8, wall: 0x8c5a50, stone: 0xbab6ac, frame: 0xe4e2dc, up: 'w1', low: 'd1', top: 'cope', belt: [1], acc: 0xcfc6b4, side: 0xa0806a },
  // 334 W Barry, 1977: six flats of plain brown brick, balconies in the wall. Records, outline; the front is guessed
  { r: [[947.1, -2019.0], [948.2, -1984.9], [959.6, -1985.2], [958.6, -2021.5], [954.8, -2021.4], [954.9, -2019.3]], e: 'pfappp', o: [953, -2012, 5.7], h: 9.6, porch: true, n: 3, g: 3.3, wall: 0x86624c, stone: 0xc9c0ae, frame: 0x4a4038, up: 'o2o', low: '2d2', top: 'cope', acc: 0x4a4038, side: 0xa0846c },
  // 332 W Oakdale, 2005: a single house of three floors in limestone. Records, outline; the front is guessed
  { r: [[965.8, -1772.6], [966.5, -1748.0], [973.3, -1748.3], [972.4, -1772.6]], e: 'nfaa', o: [970, -1752, 3.4], h: 14.1, n: 3, g: 4.5, wall: 0xd0c6b2, stone: 0xe6dfcf, frame: 0x26292d, up: 'B1', low: '2d', top: 'stone', belt: [1], base: 1, acc: 0xe0d8c8, side: 0xb39c82, sash: true },
];
export const broadwayRest = (g: Game) => settle(g, BLOCKS, 'lw-blockbway');
