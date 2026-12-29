import { RING } from './halls.data';
import type { Hall } from './halls';

/** Rows of town houses of the seventies and eighties between Clybourn and Fullerton, one long outline on the map. Width of the houses, garages and gardens after the photos from the air of 2025,
 *  floors and year after the map; no photo of the fronts was found that may be used, they are drawn like town houses of those years: brick, a door on steps, a square bay. */
const LIME = 0xcbc2ae;
/** Which walls look at the street, which at the drive with the garages: a row says it of a wall by its middle and the way it faces, 'house', 'garage' or nothing for an end wall. */
type Side = (x: number, z: number, nx: number, nz: number) => 'house' | 'garage' | '';
function fronts(key: string, unit: number, side: Side, floors: number): Hall['fronts'] {
  const { ring } = RING[key], f: Hall['fronts'] = {}; let k = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3.4) return; const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, what = side((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nx, nz), n = Math.max(1, Math.round(l / unit));
    if (!what) { if (l > 7) f[i] = Array(floors - 1).fill('u.u').concat('u..').join('|'); return; }
    // Every second house is turned over, so that two doors stand side by side.
    f[i] = Array.from({ length: n }, () => { const odd = k++ % 2, t = (v: string) => (odd ? [...v].reverse().join('') : v), up = k % 5 === 0 ? 0.55 : 0; return { n: 2, up, cap: up ? LIME : undefined, door: [0x7a2620, 0x2f4a3c, 0x24344a, 0x3a3230][(k * 7) % 4], s: what === 'house' ? [...Array(floors - 1).fill(t('uq')), t('tq')].join('|') : [...Array(floors - 1).fill(t('uu')), t('a.')].join('|') }; });
  });
  return f;
}

export const ROWS: Hall[] = [
  { id: 'wayne2300', ring: 'wayne2300', what: 'Two rows of town houses, 2301 to 2393 N Wayne, 1988, garages on the drive between them', h: 8.6, wall: 0x7f5142, side: 0x8a6250, levels: [3.2, 6], trim: LIME, frame: 0xd8d5cb, roof: 0x55585a, units: 12, doors: [0xb9b6ab], bands: [[8, 0.2, LIME]], fronts: fronts('wayne2300', 5.4, (x, _z, nx) => (Math.abs(nx) < 0.7 ? '' : (nx < 0) === x < -970 ? 'house' : 'garage'), 3) },
  { id: 'lakewood2300', ring: 'lakewood2300', what: 'Row of town houses, 2300 to 2358 N Lakewood, 1985', h: 8.6, wall: 0x95644c, side: 0x957a62, levels: [3.2, 6], trim: 0xd8d2c0, frame: 0x3a3f3c, units: 6, doors: [0xb9b6ab], bands: [[3, 0.18, 0xd8d2c0]], fronts: fronts('lakewood2300', 5.6, (_x, _z, nx) => (nx > 0.7 ? 'house' : nx < -0.7 ? 'garage' : ''), 3) },
  { id: 'lakewood2200', ring: 'lakewood2200', what: 'Row of town houses, 2200 to 2238 N Lakewood, 1988', h: 8.7, wall: 0xa9805e, side: 0xa08468, levels: [3.2, 6], trim: 0xe0d9c6, frame: 0xe4e1d6, units: 5, doors: [0xc9c4b6], bands: [[8, 0.25, 0xe0d9c6]], fronts: fronts('lakewood2200', 5.8, (_x, _z, nx) => (nx > 0.7 ? 'house' : nx < -0.7 ? 'garage' : ''), 3) },
  { id: 'wayne2249', ring: 'wayne2249', what: 'Town houses round a corner, 2249 to 2259 N Wayne at Belden, 1985', h: 10.6, wall: 0x8c5a47, side: 0x957a62, levels: [3.4, 6.9], trim: LIME, frame: 0x2e3335, units: 4, doors: [0xb9b6ab], bands: [[3.1, 0.2, LIME], [9.8, 0.25, LIME]], fronts: fronts('wayne2249', 5.7, (x, z, nx, nz) => (nx < -0.7 && x < -980 || nz < -0.7 ? 'house' : z > -345 ? '' : 'garage'), 3) },
  { id: 'lakewood2240', ring: 'lakewood2240', what: 'Town houses at Belden, 2240 to 2254 N Lakewood, 1988', h: 12.4, wall: 0x7a4d40, side: 0x957a62, levels: [3.6, 7.6], trim: 0xd8d2c0, frame: 0x24282a, units: 4, doors: [0xb9b6ab], bands: [[3.3, 0.2, 0xd8d2c0], [11.4, 0.3, 0xd8d2c0]], fronts: fronts('lakewood2240', 6.2, (_x, _z, nx) => (nx > 0.7 ? 'house' : nx < -0.7 ? 'garage' : ''), 3) },
  { id: 'montana1512', ring: 'montana1512', what: 'Row of fourteen town houses, 1512 to 1546 W Montana, gardens behind each', h: 10.4, wall: 0x9b6a4e, side: 0x957a62, levels: [3.4, 6.9], trim: 0xe0d9c6, frame: 0xe4e1d6, roof: 0xdedcd5, units: 8, doors: [0xc9c4b6], bands: [[9.6, 0.25, 0xe0d9c6]], fronts: fronts('montana1512', 7.6, (_x, _z, _nx, nz) => (nz > 0.7 ? 'house' : nz < -0.7 ? 'garage' : ''), 3) },
  { id: 'greenview2339', ring: 'greenview2339', what: 'Town houses at 2339 to 2343 N Greenview, 1988', h: 11.6, wall: 0x8f6a56, side: 0x957a62, levels: [3.5, 7.2], trim: LIME, frame: 0x2e3335, units: 4, doors: [0xb9b6ab], fronts: fronts('greenview2339', 5.7, (_x, _z, nx, nz) => (nx < -0.7 ? 'house' : nz > 0.7 || nx > 0.7 ? 'garage' : ''), 3) },
  { id: 'lakewood2247', ring: 'lakewood2247', what: 'Town houses at 2247 to 2255 N Lakewood, 1978, two floors', h: 8.2, wall: 0x7d5a48, side: 0x957a62, levels: [4], trim: 0xb9b1a0, frame: 0x3a3230, units: 3, doors: [0x8a7a68], fronts: fronts('lakewood2247', 5.8, (x, _z, nx) => (nx < -0.7 && x < -880 ? 'house' : nx > 0.7 && x > -870 ? 'garage' : ''), 2) },
  { id: 'lakewood2233', ring: 'lakewood2233', what: 'Town houses at 2233 to 2237 N Lakewood', h: 9, wall: 0xa5745a, side: 0x957a62, levels: [3.2, 6.1], trim: LIME, frame: 0x24282a, units: 3, doors: [0xb9b6ab], fronts: fronts('lakewood2233', 5.5, (_x, _z, nx) => (nx < -0.7 ? 'house' : nx > 0.7 ? 'garage' : ''), 3) },
];
