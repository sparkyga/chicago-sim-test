import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { group, warm, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { Meadow } from '../exteriors/meadow';
import { lot } from './northcenter-parts';
import { lay, repave } from '../ground';
import { chalk, goal } from './parks-fields';
import { BLUE, oval, rect, RED, TURF } from './parks-kit';
import { bench, flagpole, ironFence, parkSign, playground } from './parts';

/** The parks of North Center. Hamlin Park has its field house, courts and diamonds elsewhere; here are the deck round its pool, the playground, and what stands before the door. */
const POOL = { x: -2506.5, z: -1929.6, a: 0.806 }, WHITE = 0xeceae0, G = M.GLOSS;
const out = ([u, v]: XZ): XZ => [POOL.x + Math.cos(POOL.a) * u + Math.sin(POOL.a) * v, POOL.z - Math.sin(POOL.a) * u + Math.cos(POOL.a) * v];
/** Deck: the wings of the field house close it on two sides, the pump house cuts off a corner. In the frame of the pool, x along it and -z toward Hoyne Avenue. */
const DECK: XZ[] = [[-27, 3.8], [-27, -3], [-23, -6.4], [-23, -12.4], [27, -12.4], [27, 2.4]], COURT: XZ[] = [...DECK, [15.9, 13], [-17.4, 13.2]];

function pool(k: Kit) {
  const p = k.at(POOL.x, POOL.z, POOL.a), D = p.draw, X = 21.1, Z = 7.45, y = (u: number, v: number) => p.under(u, v);
  for (const s of [1, -1]) { D.box(0, y(0, s * Z) + 0.05, s * (Z + 0.2), X * 2 + 0.8, 0.12, 0.42, WHITE, M.CONCRETE, 'b'); D.box(s * (X + 0.2), y(s * X, 0) + 0.05, 0, 0.42, 0.12, Z * 2, WHITE, M.CONCRETE, 'b'); }
  // Ladders of bent steel, chairs of the lifeguards.
  for (const [u, s] of [[-14, 1], [14, 1], [-14, -1], [14, -1]]) for (const e of [-0.28, 0.28]) D.tube([[u + e, y(u, s * 8) - 0.4, s * (Z - 0.12)], [u + e, y(u, s * 8) + 0.75, s * (Z - 0.05)], [u + e, y(u, s * 8) + 0.85, s * (Z + 0.3)], [u + e, y(u, s * 8), s * (Z + 0.6)]], [0.025, 0.025, 0.025, 0.025], 5, 0xb9c1c4, G);
  for (const [u, s] of [[-7, -1], [8, -1], [0, 1]]) { const g = y(u, s * 9), v = s * 9; for (const a of [-0.45, 0.45]) { D.beam([u + a, g, v - 0.5], [u + a * 0.8, g + 1.7, v - 0.3], 0.08, WHITE); D.beam([u + a, g, v + 0.5], [u + a * 0.8, g + 2.3, v + 0.35], 0.08, WHITE); } D.box(u, g + 1.65, v, 0.85, 0.08, 0.75, 0xc8392c); D.box(u, g + 2.1, v + s * 0.36, 0.85, 0.7, 0.07, 0xc8392c); for (const h of [0.5, 1.05]) D.beam([u - 0.42, g + h, v - 0.42], [u + 0.42, g + h, v - 0.42], 0.05, WHITE); p.block([[u - 0.5, v - 0.55], [u + 0.5, v - 0.55], [u + 0.5, v + 0.55], [u - 0.5, v + 0.55]], g, g + 2.4); }
  const summer = warm();
  // Loungers and parasols on the sunny side, in the months when the pool is open.
  if (summer) for (let i = 0; i < 12; i++) { const u = -19 + i * 3.4 + (i % 3) * 0.3, v = -10.6, g = y(u, v) + 0.02; if (u < -20 || u > 24) continue; D.box(u, g + 0.3, v - 0.2, 0.62, 0.05, 1.25, i % 2 ? 0x3a7fb8 : 0xf0ede2); D.quad([u - 0.31, g + 0.32, v - 0.8], [u + 0.31, g + 0.32, v - 0.8], [u + 0.31, g + 0.75, v - 1.35], [u - 0.31, g + 0.75, v - 1.35], i % 2 ? 0x3a7fb8 : 0xf0ede2, 0, true); for (const a of [-0.26, 0.26]) for (const b of [-0.7, 0.3]) D.box(u + a, g + 0.14, v + b, 0.04, 0.3, 0.04, 0x9aa1a3, 0, 'tb'); if (i % 4 === 1) { D.cyl(u + 0.9, v - 0.4, g, g + 2.2, 0.03, 0.03, 5, WHITE); D.cyl(u + 0.9, v - 0.4, g + 1.95, g + 2.45, 1.15, 0.03, 8, [0xd9483a, 0xf0b93a, 0x2f7fbd][i % 3]); p.post(u + 0.9, v - 0.4, 0.06, g, g + 2); } }
  ironFence(k, DECK.map(out), { h: 1.9, gates: [out([-27, 0.4]), out([2, -12.4]), out([27, -4])], gap: 2.4 });
  p.box(5.5, y(5.5, -12.2) + 1.35, -12.32, 2.2, 1.0, 0.05, 0x2f4a35); p.board(2.1, 0.9, (c, w, h) => { c.fillStyle = '#2f4a35'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2ead2'; c.textAlign = 'center'; c.font = `700 ${h * 0.32}px Overpass, sans-serif`; c.fillText('POOL', w / 2, h * 0.38); c.font = `600 ${h * 0.15}px Overpass, sans-serif`; c.fillText('WALK, DO NOT RUN', w / 2, h * 0.64); c.fillText('SHOWER FIRST', w / 2, h * 0.84); }, 5.5, y(5.5, -12.2) + 1.35, -12.37, { a: Math.PI / 2, px: 64, key: 'poolrules' });
}
const PLAY: XZ[] = [[-2448.64, -1939.09], [-2447.97, -1933.22], [-2444.77, -1927.16], [-2437.35, -1927.6], [-2416.28, -1928.4], [-2416.6, -1953.2], [-2426.72, -1953.69], [-2439.36, -1951.52], [-2448.13, -1944.64]];
function yard(k: Kit) {
  playground(k.at(-2431.6, -1940.4), { size: 3, seed: 1, ground: false }); ironFence(k, PLAY, { h: 1.1, closed: true, gates: [[-2430, -1927.9], [-2448.4, -1942], [-2416.5, -1941]], gap: 2.4 });
  for (const [x, z, a] of [[-2441, -1929.6, -Math.PI / 2], [-2423, -1951.4, Math.PI / 2]] as const) bench(k.at(x, z, a));
  // Before the door of the field house: dark red bushes under the windows, the flag, the name toward Hoyne Avenue.
  const w = k.wall(-2491.5, -1895.4, -2472.9, -1914.1); for (let i = 0; i < 22; i++) { const z = -12.4 + i * 1.18; if (Math.abs(z) < 5.4) continue; w.draw.ball(0.85 + (i % 3) * 0.12, w.under(0.9, z) - 0.05, z, 0.72, 1.15 + (i % 4) * 0.12, 0.74, 6, i % 3 ? 0x7c3a3d : 0x8c4640, M.FOLIAGE, -0.1); }
  flagpole(k.at(-2476.4, -1899.8), { h: 11, flag: 'both' });
}
const signs = (k: Kit) => { parkSign(k.at(-2533.6, -1884.5, Math.PI), { name: 'HAMLIN PARK', lines: ['FIELD HOUSE  POOL', 'CHICAGO PARK DISTRICT'] }); };
/** Benches where the path crosses the park. */
const PATH: [number, number, number][] = [[-2366, -1927.6, -2.04], [-2394, -1916.2, -1.84], [-2408, -1912.2, -1.84], [-2432, -1909.4, -Math.PI / 2]];
const rests = (k: Kit) => { for (const [x, z, a] of PATH) bench(k.at(x, z, a)); };

/** Wood Park: a playlot behind a fence, with gates to Leavitt Street and to George Street. */
function wood(k: Kit) {
  ironFence(k, [[-2779.3, -1651.3], [-2779, -1616.8], [-2754, -1616.6], [-2754.3, -1641], [-2752.8, -1651]], { closed: true, h: 1.3, gates: [[-2766.7, -1651.2], [-2754.2, -1626.3]] });
  bench(k.at(-2776.8, -1627, 0)); bench(k.at(-2776.8, -1639, 0)); parkSign(k.at(-2751.9, -1622.6, 0), { name: 'WOOD PARK', lines: ['CHICAGO PARK DISTRICT'] });
}
/** Filbert Park: a small playlot beside the tracks of the Brown Line. */
function filbert(k: Kit) {
  parkSign(k.at(-2074.2, -3703.6, -Math.PI / 2), { name: 'FILBERT PARK', lines: ['CHICAGO PARK DISTRICT'], w: 2 }); bench(k.at(-2082.2, -3734, 0)); ironFence(k, [[-2083.4, -3742], [-2083.2, -3707.2], [-2072.8, -3707.2], [-2072.6, -3742]], { h: 1.2, gates: [[-2078, -3707.2]], closed: true });
}
/** A rectangle with round corners. */
const soft = (x0: number, z0: number, x1: number, z1: number, r: number): XZ[] => ([[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]] as const).flatMap(([x, z, q]) => Array.from({ length: 5 }, (_, i): XZ => { const a = (q + i / 4) * Math.PI / 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }));
/** The yard of Jahn School as it is since 2022, after the photo from the air of 2025: a pitch of turf, a red and blue court beside it, blue rubber round the climbing frames at the corner, a black
 *  fence along Wolcott and Fletcher. The court has no baskets here: those belong to the data of the courts. */
const JAHN = { turf: soft(-2135.3, -2142.4, -2113.8, -2114.3, 2.2), court: rect(-2135, -2162.8, -2112.4, -2147.3), play: [[-2136, -2109.6], [-2126.4, -2109.6], [-2120.5, -2105.6], [-2112.2, -2105], [-2111.6, -2092], [-2126.5, -2091.4], [-2130.4, -2099], [-2135, -2105]] as XZ[] };
const arc = (x: number, z: number, r: number, s: 1 | -1): XZ[] => Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * Math.PI; return [x + s * Math.cos(a) * r, z + Math.sin(a) * r]; });
function jahnYard(k: Kit) {
  playground(k.at(-2123, -2100.6), { size: 2, seed: 4, w: 16, d: 10.6, ground: false }); ironFence(k, [[-2112.6, -2090.6], [-2136.2, -2090.2], [-2137.4, -2165.6], [-2113.5, -2166.2]], { h: 1.6, gates: [[-2136.6, -2121], [-2137.2, -2152], [-2116, -2090.5]], gap: 3 });
  const x = -2124.6, z = -2128.4; chalk(k, rect(-2134.4, -2140.2, -2114.8, -2116.6)); chalk(k, [[-2134.4, z], [-2114.8, z]], false); chalk(k, oval(x, z, 2.4, 2.4, 0, 20)); for (const [e, s] of [[-2140.2, 1], [-2116.6, -1]] as const) { chalk(k, [[x - 4, e], [x - 4, e + s * 2.8], [x + 4, e + s * 2.8], [x + 4, e]], false); goal(k.at(x, e, -s * Math.PI / 2), 2.4, 1.5); }
  chalk(k, rect(-2134.6, -2162.4, -2112.8, -2147.7)); chalk(k, [[-2123.7, -2162.4], [-2123.7, -2147.7]], false); chalk(k, oval(-2123.7, -2155, 1.8, 1.8, 0, 18)); chalk(k, arc(-2134.4, -2155, 6.6, 1), false); chalk(k, arc(-2113, -2155, 6.6, -1), false);
}
/** The dog park along Wellington Avenue: a low fence with a gate at both ends, wood chips, a bench, a green bin. The tennis courts north of it have their own ways in. */
const DOGS: XZ[] = [[-2535.2, -1789.8], [-2534.9, -1779.4], [-2494.2, -1780.2], [-2494.4, -1790]];
function dogs(k: Kit) {
  ironFence(k, DOGS, { h: 1.2, closed: true, gates: [[-2535, -1784.6], [-2494.3, -1785]], gap: 2 }); bench(k.at(-2522, -1788.2, -Math.PI / 2)); bench(k.at(-2507, -1788.2, -Math.PI / 2));
  const p = k.at(-2533, -1781.4), D = p.draw; D.box(0, 0.5, 0, 0.5, 1, 0.5, 0x2f4a35); D.box(0, 1.04, 0, 0.58, 0.1, 0.58, 0x24382a); p.post(0, 0, 0.3, 0, 1); const q = k.at(-2537, -1787, Math.PI); q.draw.box(0, 0.8, 0, 0.06, 1.7, 0.06, 0x24282a, 0, 'b'); q.post(0, 0, 0.06, 0, 1.6); for (const f of [0, Math.PI]) q.board(0.7, 0.5, (c, w, h) => { c.fillStyle = '#2f4a35'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2ead2'; c.textAlign = 'center'; c.font = `700 ${h * 0.36}px Overpass, sans-serif`; c.fillText('DOG', w / 2, h * 0.45); c.fillText('PARK', w / 2, h * 0.84); }, f ? -0.04 : 0.04, 1.45, 0, { a: f, px: 90, key: 'dogs' });
}
/** Bell School: the playground on the Grace Street side. */
function bellYard(k: Kit) {
  playground(k.at(-3052, -3349), { size: 3, seed: 2, ground: false }); ironFence(k, [[-3067, -3364.8], [-3067, -3333.4], [-3037.4, -3333.4], [-3037.4, -3364.8]], { closed: true, h: 1.3, gates: [[-3037.4, -3349], [-3052, -3333.4]] });
}
/** The butterfly garden before the porch of Bell School. */
function garden(k: Kit) {
  // Coneflowers, asters and goldenrod between tufts of grass, a path left free to the porch.
  for (const fine of [true, false]) {
    const P = new Meadow(k.x, k.y, k.z, 41, !fine); let n = 0;
    for (const [x0, x1, z0, z1] of [[-2999.6, -2994.8, -3291, -3283.4], [-2992.6, -2987.6, -3291, -3283.4], [-2999.6, -2994.8, -3275.4, -3268.6], [-2992.6, -2987.6, -3275.4, -3268.6]]) for (let x = x0; x <= x1; x += 0.95) for (let z = z0; z <= z1; z += 0.95) { const X = x + lot(n * 3.1) * 0.6, Z = z + lot(n * 5.7 + 2) * 0.6, y = k.ground(X, Z); if (n++ % 4) P.bloom(X, y, Z, (Math.floor(x / 1.9) + Math.floor(z / 1.9) + 9999) % 4, 0.95); else P.grass(X, y, Z, 0.8); }
    k.patch(P.mesh(), fine ? 0 : 45, fine ? 45 : Infinity);
  }
}
export function parks(g: Game) {
  const W = g.world; repave(g, COURT.map(out), { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED, [C.WOODS]: C.PAVED, [C.PLAZA]: C.PAVED, [C.PATH]: C.PAVED });
  W.clearing(COURT.map(out), { cars: false }); W.clearing(PLAY, { cars: false }); W.clearing([[-2777, -1650], [-2777, -1622], [-2756, -1622], [-2756, -1650]], { cars: false }); W.clearing([[-2082, -3731], [-2073, -3731], [-2073, -3714], [-2082, -3714]], { cars: false }); W.clearing([[-2132, -2107], [-2114, -2107], [-2114, -2094], [-2132, -2094]], { cars: false });
  repave(g, PLAY, { [C.LAWN]: C.PLAYGROUND, [C.GRASS]: C.PLAYGROUND, [C.WOODS]: C.PLAYGROUND });
  group(g, 'nc-hamlinpool', POOL.x, POOL.z, 200, pool); group(g, 'nc-hamlinyard', -2445, -1930, 200, yard); group(g, 'nc-hamlinrests', -2440, -1880, 170, rests); group(g, 'nc-hamlinsign', -2533, -1885, 130, signs);
  group(g, 'nc-hamlindogs', -2514, -1785, 150, dogs); group(g, 'nc-bellyard', -3050, -3347, 170, bellYard); group(g, 'nc-bellgarden', -2993.5, -3280, 150, garden);
  W.clearing([[-3065, -3360], [-3039, -3360], [-3039, -3336], [-3065, -3336]], { cars: false }); repave(g, DOGS, { [C.LAWN]: C.DIRT, [C.GRASS]: C.DIRT }, true);
  lay(g, JAHN.turf, TURF, C.PITCH); lay(g, JAHN.play, BLUE); lay(g, JAHN.court, RED, C.PAVED); lay(g, arc(-2135, -2155, 7, 1), BLUE, C.PAVED); lay(g, arc(-2112.4, -2155, 7, -1), BLUE, C.PAVED); W.clearing(rect(-2136, -2164, -2111.6, -2091), { trees: false, furniture: false, cars: false, plants: true });
  group(g, 'nc-wood', -2766, -1634, 160, wood); group(g, 'nc-filbert', -2077, -3722, 150, filbert); group(g, 'nc-jahnyard', -2124, -2120, 170, jahnYard);
}
