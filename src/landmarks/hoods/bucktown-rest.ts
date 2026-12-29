import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { settle, type Block } from './lakeviewwest-flats';

/** Blocks of flats, town houses and stores of Bucktown that stood there by rule alone, drawn whole with the kit of Lake View West: see `Block` for the letters. Outline and height are from the survey, year, use and floors from the
 *  permits, licences and records of the city and the county. Unless an entry names a picture, nobody has seen its front: it is what a building of its year and size has here. Their pages are in world/book/rest.ts. */
const BLOCKS: Block[] = [
  // 1869 to 1871 N Damen, corner of Cortland, 1899: a store on the corner, flats above. Records, outline; the front is guessed
  { r: [[-2278.0, 460.0], [-2277.2, 498.0], [-2271.0, 497.7], [-2271.1, 492.4], [-2269.7, 492.2], [-2270.5, 459.9]], e: 'faaanf', o: [-2274, 476, 3.8], h: 11.1, n: 3, g: 4.0, wall: 0x8a4a3a, stone: 0xd2c6ac, frame: 0x2f3a35, up: '2|S|1|2|1|S|1|2|1|S', low: 'sD|2|d|2|s|2|d|2', low2: 's', top: 'metal', belt: [1], acc: 0x35453c, side: 0x9c7a62, sash: true, goods: ['clothes', 'art'], cloth: 0x2d3f55 },
  // A loft of two high floors west of Western Avenue; use is not on record. Records, outline; the front is guessed
  { r: [[-3102.8, -1633.6], [-3102.6, -1619.9], [-3077.8, -1620.1], [-3077.8, -1625.1], [-3080.4, -1625.0], [-3080.5, -1634.0]], e: 'pfpppp', o: [-3090, -1627, 6.9], h: 9.4, n: 2, g: 4.6, wall: 0x9a5f49, stone: 0xcdc3ac, frame: 0x34423c, up: '*|l', low: 'l|l|d|l|g', top: 'step', belt: [1], base: 0.5, side: 0x9c7a62, acc: 0x4a4e54 },
  // 2206 to 2208 N Seeley, corner of Webster, 1889: nine flats, brick painted grey. Records, outline; the front is guessed
  { r: [[-2423.2, -196.5], [-2422.4, -163.6], [-2414.7, -163.8], [-2415.6, -196.6]], e: 'nffa', o: [-2419, -167, 3.8], h: 10.8, n: 3, g: 3.8, wall: 0xa9a598, stone: 0xdedacd, frame: 0x2a2d31, up: '2|S|1|2|1|S|1|2', low: '2|1|d|2|1|2|d|1|2', up2: 'S', low2: '2', top: 'metal', belt: [1], base: 0.7, acc: 0x4a5058, side: 0xa58e76, sash: true },
  // 2106 to 2108 N Winchester, corner of Charleston, 1895: nine flats in a long red house. Records, outline; the front is guessed
  { r: [[-2213.2, 23.7], [-2213.0, 34.6], [-2207.2, 34.5], [-2205.7, 32.8], [-2206.5, -3.6], [-2212.9, -3.4], [-2212.7, 8.2], [-2210.2, 8.1], [-2210.2, 10.4], [-2212.5, 10.5], [-2212.3, 23.7]], e: 'pfffapppppp', o: [-2209, 31, 3.4], h: 10.9, porch: true, n: 3, g: 3.7, wall: 0x99503c, stone: 0xd2c6ac, frame: 0x3a3028, up: '2|1|S|1|2|1|S|1|2', low: '2|1|d|1|2|1|d|1|2', up2: '2', low2: '2', top: 'metal', belt: [1], base: 0.8, acc: 0x4f5f52, side: 0xa07a62, sash: true },
  // 1845 N Honore, 1897: six flats in a narrow wooden house. Records, outline; the front is guessed
  { r: [[-1974.7, 497.0], [-1974.4, 503.5], [-1940.7, 502.6], [-1941.0, 496.3]], e: 'fpaa', o: [-1971, 500, 3.2], h: 11.2, porch: true, n: 3, g: 3.8, wall: 0x8d9a94, stone: 0xe6e3d8, frame: 0xe6e3d8, up: 'S1', low: '2d', top: 'metal', acc: 0xe0dccf, code: M.BOARDS, side: 0x8d9a94, sash: true },
  // 2247 W Armitage, 2017: two flats of masonry, a stair to the roof; permit of 2017. Records, outline; the front is guessed
  { r: [[-2854.3, 279.4], [-2854.0, 296.9], [-2847.7, 296.8], [-2848.1, 279.4], [-2849.0, 278.4], [-2850.5, 278.2], [-2852.0, 279.4]], e: 'anaafff', o: [-2851, 288, 3.1], h: 12.4, n: 4, g: 3.1, wall: 0x5a5552, stone: 0xb9b2a6, frame: 0x17191c, up: '2', low: 'd1', top: 'cope', acc: 0xa9825c, side: 0x9c8b78 },
];
export const bucktownRest = (g: Game) => settle(g, BLOCKS, 'lw-blockbuck');
