import type { Game } from '../../game/game';
import { settle, type Block } from './lakeviewwest-flats';

/** Blocks of flats, town houses and stores of Wrigleyville that stood there by rule alone, drawn whole with the kit of Lake View West: see `Block` for the letters. Outline and height are from the survey, year, use and floors from the
 *  permits, licences and records of the city and the county. Unless an entry names a picture, nobody has seen its front: it is what a building of its year and size has here. Their pages are in world/book/rest.ts. */
const BLOCKS: Block[] = [
  // Six flats of 1909 behind Clark Street, yellow brick with two bays. Records, outline; the front is guessed
  { r: [[-383.2, -2832.9], [-383.0, -2817.8], [-366.0, -2818.0], [-366.2, -2833.1]], e: 'ppfa', o: [-374, -2825, 7.6], h: 10.9, porch: true, n: 3, g: 3.8, wall: 0xa9854f, stone: 0xdfd3b5, frame: 0x3a3028, up: 'S1S', low: '2d2', top: 'stone', belt: [1], base: 0.9, side: 0xa58e76, sash: true },
  // 1148 to 1150 W Waveland, corner of Clifton, 1907: six flats of red brick. Records, outline; the front is guessed
  { r: [[-752.9, -3237.4], [-752.7, -3229.9], [-724.5, -3230.4], [-725.1, -3237.8], [-733.4, -3237.7], [-733.5, -3239.3], [-743.4, -3239.1], [-743.4, -3237.5]], e: 'ffappafa', o: [-739, -3235, 4.4], h: 11.4, porch: true, n: 3, g: 3.8, wall: 0x8c4636, stone: 0xd8ccb0, frame: 0x3a3028, up: '2|S|1|1|S|2', low: '2|2|d|d|2|2', up2: 'S', low2: '2', top: 'metal', belt: [1], base: 0.9, acc: 0x4c5b4e, side: 0x9c7a62, sash: true },
  // 3721 N Broadway, 1913: a long store of one high floor with several shops; records. Records, outline; the front is guessed
  { r: [[108.8, -3321.0], [114.6, -3308.1], [175.6, -3335.8], [169.8, -3348.7]], e: 'fppn', o: [166, -3339, 7.1], h: 5.5, n: 1, g: 4.6, wall: 0xb39a6c, stone: 0xe6dfcb, frame: 0x2a2d31, up: '1', low: 'sDs', top: 'step', side: 0xa58e76, goods: ['shelves', 'cafe'], cloth: 0x2f5a52 },
  // 3717 to 3719 N Broadway, 1907: twelve flats, two round bays. Records, outline; the front is guessed
  { r: [[115.0, -3304.9], [116.1, -3302.8], [117.3, -3302.6], [117.8, -3301.7], [118.8, -3302.1], [119.4, -3300.6], [118.4, -3300.2], [118.8, -3299.4], [118.3, -3298.4], [119.2, -3295.9], [120.6, -3294.8], [129.3, -3299.0], [130.7, -3298.6], [132.7, -3299.3], [133.0, -3300.8], [138.7, -3303.5], [136.7, -3307.8], [138.5, -3308.5], [137.2, -3311.3], [135.5, -3310.4], [133.4, -3314.7], [128.2, -3312.3], [126.5, -3312.9], [124.7, -3312.0], [123.9, -3310.8], [115.4, -3306.8]], e: 'fffpfpffffpfapppppppaanaaf', o: [129, -3306, 6.6], h: 11.5, porch: true, n: 3, g: 3.8, wall: 0x874a3b, stone: 0xd2c6ac, frame: 0x3a3028, up: '2', low: '2', up2: '1', low2: 'd', top: 'metal', belt: [1], base: 0.9, acc: 0x4c5b4e, side: 0x9c7a62, sash: true },
  // 600 W Stratford, 2013: a single house of three floors, limestone; permit of 2013. Records, outline; the front is guessed
  { r: [[431.4, -2827.6], [437.9, -2813.8], [450.2, -2819.6], [441.8, -2837.4], [436.5, -2834.9], [438.4, -2830.8]], e: 'pfpppp', o: [441, -2824, 6.8], h: 11.7, n: 3, g: 4.1, wall: 0xd6cdb8, stone: 0xe9e3d4, frame: 0x26292d, up: '2|f|2', low: '2|d|2', top: 'stone', belt: [1], base: 0.9, acc: 0x3b3f45, side: 0xb8a68e, sash: true },
  // 624 to 626 W Aldine, 1976: eight flats of plain brown brick between two flat bays. Records, outline; the front is guessed
  { r: [[363.3, -2449.9], [363.6, -2439.3], [367.8, -2439.4], [367.8, -2440.8], [374.4, -2440.9], [374.4, -2439.5], [378.7, -2439.5], [378.4, -2450.3], [376.8, -2450.1], [377.5, -2453.3], [376.7, -2460.1], [364.3, -2459.8], [364.9, -2453.0], [365.0, -2449.9]], e: 'afpfpfapaapapp', o: [371, -2447, 6.2], h: 10.8, porch: true, n: 3, g: 3.6, wall: 0x7a5a48, stone: 0xb9ae9c, frame: 0x4a4038, up: '3', low: '3', low2: '3', top: 'cope', side: 0x9c806a, acc: 0x4a4038 },
];
export const wrigleyvilleRest = (g: Game) => settle(g, BLOCKS, 'lw-blockwrig');
