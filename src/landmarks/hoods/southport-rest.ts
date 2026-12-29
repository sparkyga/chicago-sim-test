import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { settle, type Block } from './lakeviewwest-flats';

/** Blocks of flats, town houses and stores of the Southport Corridor and Roscoe Village that stood there by rule alone, drawn whole with the kit of Lake View West: see `Block` for the letters. Outline and height are from the survey, year, use and floors from the
 *  permits, licences and records of the city and the county. Unless an entry names a picture, nobody has seen its front: it is what a building of its year and size has here. Their pages are in world/book/rest.ts. */
const BLOCKS: Block[] = [
  // 3611 N Greenview, corner of Addison, 1888: six flats, brick with bays on the long side. Records, outline; the front is guessed
  { r: [[-1354.2, -3051.5], [-1353.5, -3020.4], [-1352.7, -3019.6], [-1350.2, -3019.6], [-1349.2, -3020.6], [-1345.9, -3020.8], [-1346.5, -3051.6]], e: 'fffffaa', o: [-1350, -3036, 3.8], h: 12.6, n: 3, g: 3.8, wall: 0x8d4b3a, stone: 0xd2c6ac, frame: 0x3a3028, up: '2|S|1|2|1|S|1', low: '2|2|d|1|d|2|2', low2: '1', top: 'metal', belt: [1], base: 0.8, acc: 0x4c5b4e, side: 0x9c7a62, sash: true },
  // 2059 W Belmont, corner of Hoyne, 1901: an art studio for children on the corner, flats above; licence of December 2026. Records, outline; the front is guessed
  { r: [[-2542.2, -2161.4], [-2541.6, -2128.5], [-2534.0, -2128.8], [-2533.9, -2133.3], [-2537.3, -2133.4], [-2537.4, -2136.9], [-2534.4, -2137.0], [-2534.9, -2161.5]], e: 'faapppnf', o: [-2538, -2149, 3.7], h: 12.1, porch: true, n: 3, g: 4.0, wall: 0x9b6a4a, stone: 0xd8ccb0, frame: 0x2f3a35, up: '2|S|1|2|1|S|1|2', low: 'g|2|d|2|1|2|s', low2: 'sD', top: 'metal', belt: [1], acc: 0x3f5a56, side: 0x9c7a62, sash: true, signs: [['UNICOI ART STUDIO', '#ffffff', '#c26a2f'], ['UNICOI ART STUDIO', '#ffffff', '#c26a2f']], goods: ['art'] },
  // 3353 N Greenview, corner of Roscoe, 2024: two houses of three floors; permits of 2020 and 2023. Records, outline; the front is guessed
  { r: [[-1345.6, -2583.2], [-1345.0, -2581.4], [-1344.2, -2557.1], [-1336.5, -2557.3], [-1337.0, -2583.9], [-1345.0, -2584.3]], e: 'ffnnff', o: [-1341, -2569, 4.0], h: 10.6, n: 3, g: 3.6, wall: 0x6a615b, stone: 0xc4bcae, frame: 0x17191c, up: '2#2|2b', low: 'd22|2d', up2: 'l', low2: 'l', top: 'cope', acc: 0xb08a5e, acode: M.BOARDS, side: 0xa3927c },
  // 3800 to 3806 N Greenview, corner of Grace, 1909: six flats of brown brick. Records, outline; the front is guessed
  { r: [[-1464.8, -3421.8], [-1464.7, -3415.5], [-1453.5, -3415.7], [-1454.1, -3438.9], [-1463.4, -3438.7], [-1463.3, -3431.7], [-1464.7, -3431.7], [-1464.6, -3426.0], [-1463.3, -3426.0], [-1463.2, -3421.8]], e: 'nffpppnfap', o: [-1459, -3428, 5.0], h: 11.2, porch: true, n: 3, g: 3.8, wall: 0x7d5140, stone: 0xd2c6ac, frame: 0x3a3028, up: '2|S|1|S|2', low: '2|2|d|2|2', up2: 'S2', low2: '22', top: 'step', belt: [1], base: 0.9, side: 0x9c7a62, sash: true },
  // 3615 N Lakewood, 2013: a single house of three floors in limestone; permit of 2012. Records, outline; the front is guessed
  { r: [[-949.4, -3074.9], [-949.3, -3067.0], [-929.4, -3067.3], [-929.7, -3075.4]], e: 'fapa', o: [-934, -3071, 4.0], h: 11.4, n: 3, g: 3.9, wall: 0xd2c8b2, stone: 0xe6dfcf, frame: 0x26292d, up: 'S1', low: '2d', top: 'stone', belt: [1], base: 0.9, acc: 0xdfd7c4, side: 0xb39c82, sash: true },
  // 3913 to 3915 N Janssen, 2019: two flats; permit of 2018. Records, outline; the front is guessed
  { r: [[-1296.8, -3666.8], [-1296.8, -3659.0], [-1290.4, -3659.6], [-1283.6, -3658.8], [-1276.3, -3659.1], [-1276.7, -3659.9], [-1275.4, -3661.1], [-1271.4, -3660.7], [-1271.4, -3667.2], [-1295.3, -3666.3]], e: 'faaapaapaa', o: [-1282, -3663, 4.0], h: 12.2, porch: true, n: 3, g: 4.0, wall: 0x54504d, stone: 0xb9b2a6, frame: 0x17191c, up: 'l1', low: 'd2', top: 'cope', acc: 0x9a7550, side: 0x9c8b78, base: 0.5 },
  // 3300 N Damen, corner of School, 2000: three flats of brick. Records, outline; the front is guessed
  { r: [[-2390.5, -2393.9], [-2390.4, -2386.7], [-2370.3, -2386.9], [-2370.3, -2393.9]], e: 'pffa', o: [-2387, -2390, 3.6], h: 13.7, porch: true, n: 4, g: 3.1, wall: 0x9c5a45, stone: 0xddd5c4, frame: 0xe9e5da, up: '2|b|2|1', low: '2|2|d|g', up2: 'b1', low2: '22', top: 'step', belt: [1], base: 0.6, acc: 0xcfc6b4, side: 0xa3806a },
  // 3639 N Wayne, 2013: a single house of three floors; permit of 2012. Records, outline; the front is guessed
  { r: [[-1050.4, -3145.2], [-1050.2, -3137.0], [-1029.8, -3137.5], [-1030.0, -3145.7]], e: 'fapa', o: [-1046, -3141, 4.1], h: 12.4, n: 3, g: 4.0, wall: 0xb8ab94, stone: 0xe2dbca, frame: 0x26292d, up: 'B1', low: '2d', top: 'stone', belt: [1], base: 0.9, acc: 0xe2dbca, side: 0xa89478, sash: true },
  // Flats of 2016 west of Southport Avenue, four floors. Records, outline; the front is guessed
  { r: [[-1157.3, -3567.3], [-1141.1, -3567.8], [-1141.2, -3574.3], [-1157.5, -3573.9]], e: 'apnf', o: [-1154, -3571, 3.3], h: 15.6, porch: true, n: 4, g: 3.7, wall: 0x6e7276, stone: 0xb9b6ae, frame: 0x17191c, up: 'b1', low: 'd1', top: 'cope', acc: 0x33363a, side: 0x9c9286 },
];
export const southportRest = (g: Game) => settle(g, BLOCKS, 'lw-blocksouth');
