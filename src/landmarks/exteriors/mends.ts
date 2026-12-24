import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { paving } from './crossings';
import { group, type Kit } from './kit';
import type { XZ } from './roofs';

/** Places where the survey or the map is wrong about a street: houses that hang over it, trenches and tunnels that eat into it. The check for all of them is
 *  the suite `ways-clear`, which drives every lane of the traffic. */
const CUT = M.CONCRETE, { abs, max, min } = Math;

/** Walkways between two houses: outline, underside, roof. */
const HANGING: { at: XZ; ring: XZ[]; under: number; top: number }[] = [
  { at: [-3012.6, 1888], ring: [[-3018.5, 1867], [-3006.8, 1867], [-3006.8, 1909], [-3018.5, 1909]], under: 11.3, top: 16.8 }, // the high school on both sides of Division Street
  { at: [995.4, -1566.2], ring: [[984.5, -1569.2], [1006.3, -1569.2], [1006.3, -1563.3], [984.5, -1563.3]], under: 9.4, top: 12.9 }, // the hospital over Commonwealth Avenue
];

/** The Drive crosses a walk that comes from the park to the harbor. Middle of the tunnel, and its frame: s along the tunnel to the harbor, t to the right of that, along the
 *  Drive. `road` is where its pavement begins and ends, `half` half the width of the tunnel. */
const TUNNEL = { x: 1161.45, z: -2041.7, u: [0.7, -0.714], v: [0.714, 0.7], road: [-15.2, 18.3], half: 4, floor: 2.85, deck: 6.12 };
const into = (x: number, z: number): XZ => { const { u, v } = TUNNEL, a = x - TUNNEL.x, b = z - TUNNEL.z; return [a * u[0] + b * u[1], a * v[0] + b * v[1]]; };

function tunnel(k: Kit) {
  const { x, z, u, road: [r0, r1], half: h, floor, deck } = TUNNEL, p = k.at(x, z, Math.atan2(-u[1], u[0]), 0), D = p.draw, P = paving(k), L = paving(k), grey = 0xb9b1a1, light = 0xc9c2b2, a = r0 - 0.5, b = r1 + 0.5, w = 16;
  const at = (s: number, y: number, t: number) => { const q = p.world(s, y, t); return [q[0], q[1], q[2]]; };
  // The road over it, with its lines; the pavement of the map lies just as high before and behind.
  P.quad(at(a, deck, -w), at(b, deck, -w), at(b, deck, w), at(a, deck, w), C.HIGHWAY); k.floors.quad(at(a, deck, -w), at(b, deck, -w), at(b, deck, w), at(a, deck, w), 0.5, C.HIGHWAY);
  D.box((a + b) / 2, deck - 0.3, 0, b - a, 0.5, w * 2 - 0.5, grey, CUT);
  const line = (s: number, t0: number, t1: number, c: number) => L.quad(at(s - 0.07, deck + 0.006, t0), at(s + 0.07, deck + 0.006, t0), at(s + 0.07, deck + 0.006, t1), at(s - 0.07, deck + 0.006, t1), c);
  for (const s of [-14, 17.1]) line(s, -w, w, C.PAINT_WHITE); for (const s of [-0.1, 3.25]) line(s, -w, w, C.PAINT_YELLOW); for (const s of [-10.5, -7, -3.5, 6.7, 10.2, 13.6]) for (const t of [-12, 0, 12]) line(s, t - 1.5, t + 1.5, C.PAINT_WHITE);
  // Below it: a floor of concrete, walls with a band of tiles, lamps along the middle.
  P.quad(at(a - 7, floor + 0.03, -h), at(b + 7, floor + 0.03, -h), at(b + 7, floor + 0.03, h), at(a - 7, floor + 0.03, h), C.PATH);
  for (const e of [-1, 1]) {
    p.box((a + b) / 2, (floor + deck) / 2 - 0.55, e * (h + 0.25), b - a, deck - floor + 0.5, 0.5, light, CUT); D.box((a + b) / 2, floor + 1.35, e * (h - 0.02), b - a - 0.4, 0.3, 0.05, 0x5b86a3, M.TILE);
    // At each end a wall above the opening, with a rail for whoever stands on the shoulder, and wings that hold the bank.
    for (const [s, d] of [[a - 0.2, -1], [b + 0.2, 1]]) {
      for (let i = 0; i < 6; i++) { const s0 = s + d * (0.2 + i * 1.25), y = deck + 0.25 - i * 0.52; p.box(s0 + d * 0.62, (floor - 0.8 + y) / 2, e * (h + 0.3), 1.27, y - floor + 0.8, 0.45, light, CUT); }
      p.box(s, (floor - 0.8 + deck) / 2, e * (h + 6.4), 0.4, deck - floor + 0.8, 11.8, light, CUT);
    }
  }
  for (const s of [a - 0.2, b + 0.2]) { p.box(s, deck + 0.05, 0, 0.42, 1.5, w * 2 + 1.2, light, CUT); D.box(s, deck + 0.84, 0, 0.56, 0.1, w * 2 + 1.4, 0xd6cfbf, CUT); }
  for (let s = r0 + 3; s < r1; s += 5.6) { D.box(s, deck - 0.58, 0, 1.3, 0.1, 0.3, 0x8b9094, M.STEEL); D.box(s, deck - 0.645, 0, 1.15, 0.03, 0.2, 0xffe9c0, M.LAMP); }
  P.done(); L.done(true);
}

/** Legs under the walkway over Division Street, on both sidewalks. */
function legs(k: Kit) { const p = k.at(-3012.6, 1888, 0, 0), y = 11.4; for (const [o, d] of [[-16.6, 1.4], [16.6, 1.4]]) for (const s of [-3.6, 3.6]) { const g = p.under(s, o); p.box(s, (g - 0.4 + y) / 2, o, 0.9, y - g + 0.4, d, 0xb0a594, CUT); } }

const flat = (x: number, z: number, line: XZ[]) => { let best = 1e9; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], ux = b[0] - a[0], uz = b[1] - a[1], f = max(0, min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); best = min(best, Math.hypot(a[0] + ux * f - x, a[1] + uz * f - z)); } return best; };
/** Where the slope of a bank lies on the lanes of an expressway: the line of the lanes, how far to both sides, and the height of the road. */
const TRENCH: { line: XZ[]; half: number; y: number }[] = [{ line: [[-867.5, 2256], [-861.3, 2275], [-855.5, 2292]], half: 5, y: -0.12 }, { line: [[-824, 2244], [-829, 2230], [-835, 2214]], half: 3.6, y: 0.05 }];
/** Where a ramp in a trench beside the Drive takes the outer lane down with it: the edge of the pavement, and the height along it by z. */
const LANE: XZ[] = [[2199, 1968], [2189.6, 1955.3], [2183.6, 1946.3], [2177.6, 1936.2], [2170.6, 1922.5], [2163, 1905]];

export function mends(g: Game) {
  const W = g.world;
  for (const { at, ring, under, top } of HANGING) { W.hang(at[0], at[1], under, top); W.clearing(ring, { trees: false, furniture: false, cars: false, doors: true }); }
  group(g, 'walkway', -3012.6, 1888, 'chunk', legs);
  W.cut(-1475.3, 352.3); // the lift to the platform at Clybourn stands on the map in the middle of Ashland Avenue
  const { x, z, road: [r0, r1], half, floor } = TUNNEL;
  W.lower([x - 34, z - 34, x + 34, z + 34], (a, b) => { const [s, t] = into(a, b); const under = s > r0 - 0.9 && s < r1 + 0.9; return abs(t) < half + (under ? 7.6 : 1.4) && s > r0 - 9 && s < r1 + 9 ? floor : 1e3; }); // the ground is drawn in pieces of some metres, so it is cut wider than the tunnel where the road hides it
  W.raise([x - 34, z - 34, x + 34, z + 34], (a, b) => { const [s, t] = into(a, b); return abs(t) > half + 8 && abs(t) < 28 && s > r0 - 0.8 && s < r1 + 0.8 ? 6.1 - max(0, abs(t) - 14) * 0.008 : -99; });
  // The barriers in the middle and at the edges of the Drive had sunk with it.
  const back = (s: number, a: number): XZ => { const { u, v } = TUNNEL; return [x + u[0] * s + v[0] * a, z + u[1] * s + v[1] * a]; };
  W.level([back(r0 - 1.5, -28), back(r1 + 1.5, -28), back(r1 + 1.5, 28), back(r0 - 1.5, 28)], [...back(0, -28), ...back(0, 28)], [[0, 6], [14, 6.1], [42, 6.1], [56, 6]]);
  W.lamp(x, z, 9, 90);
  group(g, 'harbortunnel', x, z, 'chunk', tunnel);
  for (const { line, half: h, y } of TRENCH) { const X = line.map((q) => q[0]), Z = line.map((q) => q[1]); W.lower([min(...X) - 8, min(...Z), max(...X) + 8, max(...Z)], (a, b) => (flat(a, b, line) < h ? y : 1e3)); }
  W.raise([2150, 1905, 2204, 1968], (a, b) => { let i = 0; while (i < LANE.length - 2 && LANE[i + 1][1] > b) i++; const [p, q] = [LANE[i], LANE[i + 1]], e = p[0] + ((q[0] - p[0]) * (p[1] - b)) / (p[1] - q[1]); return a < e + 1 && a > e - 9 ? 3.79 + (b - 1905) * 0.0042 : -99; });
}
