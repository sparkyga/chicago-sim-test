import { arc, kerb, smooth, type Lane, type P2, type Seg } from './putt';

/** A border of the felt. Its thickness lies on the left of the line, seen along it. */
export interface Kerb { p: P2[]; loop?: boolean; kind?: 'brick' | 'rock' | 'ivy' | 'crust' | 'none'; e?: number; /** Top above the felt. */ top?: number }
/** A piece of felt: a grid of nu by nv cells. */
export interface Patch { nu: number; nv: number; at: (u: number, v: number) => P2 }
export interface Hole extends Lane {
  id: number; name: string; par: number;
  /** Where the tee lies in the city, and the turn of the hole: 0 points east, a quarter turn north. */
  x: number; z: number; a: number;
  patches: Patch[]; kerbs: Kerb[];
  /** From the tee to the cup, for aiming and for measuring what is left. */
  path: P2[];
  /** Half width of the lane at the tee. */
  hw: number;
}

const D = Math.PI / 180;
const rect = (x0: number, x1: number, z0: number, z1: number, nu: number, nv: number): Patch => ({ nu, nv, at: (u, v) => [x0 + (x1 - x0) * u, z0 + (z1 - z0) * v] });
const sector = (cx: number, cz: number, r0: number, r1: number, a0: number, a1: number, nu: number, nv: number): Patch => ({ nu, nv, at: (u, v) => { const a = a0 + (a1 - a0) * u, r = r0 + (r1 - r0) * v; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; } });
const box = (x0: number, x1: number, hw: number): P2[] => [[x0, -hw], [x1, -hw], [x1, hw], [x0, hw]];
const line = (ax: number, az: number, bx: number, bz: number, e = 0.55, y?: number): Seg => ({ ax, az, bx, bz, e, y });

/** A ridge across a passage, just steep enough that no ball stays lying in there, where nobody could see or hit it. */
const STEEP = 0.095, ridge = (x: number, at: number, half: number) => STEEP * Math.max(0, half - Math.abs(x - at));

type Draft = Omit<Hole, 'walls'> & { more?: Seg[] };
const make = ({ more = [], ...h }: Draft): Hole => ({ ...h, walls: [...h.kerbs.flatMap((k) => kerb(k.p, k.e ?? (k.kind === 'ivy' ? 0.34 : 0.62), k.loop).map((s) => (k.top ? { ...s, y: 9 } : s))), ...more] });

// ---------------------------------------------------------------- 1 bump --
const bump = make({
  id: 1, name: 'Speed hump', par: 2, x: 1247.6, z: -1532.9, a: -29.9 * D, hw: 0.95, tee: [0, 0], cup: [8.2, 0.3],
  h: (x, z) => (Math.abs(z) > 0.951 || x < -0.601 || x > 9.601 ? null : Math.abs(x - 4.5) < 0.95 ? 0.165 * Math.cos(((x - 4.5) / 0.95) * (Math.PI / 2)) ** 2 : 0),
  patches: [rect(-0.6, 9.6, -0.95, 0.95, 51, 6)], kerbs: [{ p: box(-0.6, 9.6, 0.95), loop: true }], path: [[0, 0], [8.2, 0.3]],
});

// -------------------------------------------------------------- 2 bridge --
export const BRIDGE = { x0: 3.6, x1: 5.7, hw: 0.3, rise: 0.15 };
const bridge = make({
  id: 2, name: 'Over the stream', par: 3, x: 1258.4, z: -1527.5, a: -16.5 * D, hw: 0.95, tee: [0, 0], cup: [10.1, -0.5],
  h: (x, z) => {
    if (x > BRIDGE.x0 && x < BRIDGE.x1) return Math.abs(z) > BRIDGE.hw ? null : BRIDGE.rise * Math.sin((Math.PI * (x - BRIDGE.x0)) / (BRIDGE.x1 - BRIDGE.x0)) ** 2;
    return x < -0.601 || x > 11.201 || Math.abs(z) > (x < 5 ? 0.951 : 1.051) ? null : 0;
  },
  wet: (x) => x > BRIDGE.x0 - 0.1 && x < BRIDGE.x1 + 0.1,
  patches: [rect(-0.6, BRIDGE.x0, -0.95, 0.95, 6, 3), rect(BRIDGE.x0, BRIDGE.x1, -BRIDGE.hw, BRIDGE.hw, 12, 2), rect(BRIDGE.x1, 11.2, -1.05, 1.05, 8, 3)],
  kerbs: [{ p: [[BRIDGE.x0, 0.95], [-0.6, 0.95], [-0.6, -0.95], [BRIDGE.x0, -0.95]] }, { p: [[BRIDGE.x1, -1.05], [11.2, -1.05], [11.2, 1.05], [BRIDGE.x1, 1.05]] }],
  path: [[0, 0], [BRIDGE.x0, 0], [BRIDGE.x1 + 0.4, 0], [10.1, -0.5]],
});

// ------------------------------------------------------------ 3 windmill --
/** The mill stands across the lane from x0 to x1 with a passage in the middle. Its blades turn in the plane at `face`. */
export const MILL = { x0: 5, x1: 6, gap: 0.17, face: 4.86, hub: 1.12, blade: 1.1, wide: 0.085, turn: { v: 0.75 } };
const windmill = make({
  id: 3, name: 'Windy City', par: 3, x: 1272.5, z: -1526.8, a: 31.3 * D, hw: 1, tee: [0, 0], cup: [8.7, 0.4],
  h: (x, z) => (Math.abs(z) > 1.001 || x < -0.601 || x > 10.001 ? null : Math.abs(z) < 0.191 ? ridge(x, 5.5, 0.55) : 0),
  patches: [rect(-0.6, 4.95, -1, 1, 6, 3), rect(4.95, 6.05, -0.19, 0.19, 2, 1), rect(4.95, 6.05, 0.19, 1, 1, 1), rect(4.95, 6.05, -1, -0.19, 1, 1), rect(6.05, 10, -1, 1, 5, 3)], kerbs: [{ p: box(-0.6, 10, 1), loop: true }], path: [[0, 0], [MILL.x0 - 0.2, 0], [MILL.x1 + 0.3, 0], [8.7, 0.4]],
  more: [1, -1].flatMap((s) => [line(MILL.x0, s, MILL.x0, s * MILL.gap, 0.5, 9), line(MILL.x0, s * MILL.gap, MILL.x1, s * MILL.gap, 0.5, 9), line(MILL.x1, s * MILL.gap, MILL.x1, s, 0.5, 9)]),
  moving: (t) => {
    const o: Seg[] = [], w = MILL.turn.v;
    for (let i = 0; i < 4; i++) {
      const f = t * w + (i * Math.PI) / 2, c = Math.cos(f), z = MILL.blade * Math.sin(f);
      if (c > 0 && MILL.hub - MILL.blade * c < 0.056) o.push({ ax: MILL.face, az: z - MILL.wide, bx: MILL.face, bz: z + MILL.wide, e: 0.45, y: 1, vz: w * MILL.blade * c });
    }
    return o;
  },
});

// --------------------------------------------------------- 4 banked curve --
const CV = { x: 5.5, z: -1.9, ri: 1.05, ro: 2.75, end: -7 };
const curve = make({
  id: 4, name: 'Lake Shore curve', par: 3, x: 1284.7, z: -1541, a: -58.7 * D, hw: 0.85, tee: [0, 0], cup: [7.05, -5.3],
  h: (x, z) => {
    if (x <= CV.x && z > -0.852) return x < -0.601 || z > 0.851 ? null : 0.4 * (1 - smooth(0.2, 5.3, x));
    if (z <= CV.z) return x < CV.x + CV.ri - 0.001 || x > CV.x + CV.ro + 0.001 || z < CV.end - 0.001 ? null : 0;
    const r = Math.hypot(x - CV.x, z - CV.z), f = 1 - Math.atan2(z - CV.z, x - CV.x) / (Math.PI / 2);
    return r < CV.ri - 0.001 || r > CV.ro + 0.001 ? null : 0.42 * ((r - CV.ri) / (CV.ro - CV.ri)) ** 2 * smooth(0, 0.3, f) * (1 - smooth(0.7, 1, f));
  },
  patches: [rect(-0.6, CV.x, -0.85, 0.85, 14, 3), sector(CV.x, CV.z, CV.ri, CV.ro, Math.PI / 2, 0, 16, 7), { nu: 7, nv: 3, at: (u, v) => [CV.x + CV.ri + (CV.ro - CV.ri) * v, CV.z + (CV.end - CV.z) * u] }],
  kerbs: [{ loop: true, p: [[-0.6, -0.85], ...arc(CV.x, CV.z, CV.ri, Math.PI / 2, 0, 8), [CV.x + CV.ri, CV.end], [CV.x + CV.ro, CV.end], ...arc(CV.x, CV.z, CV.ro, 0, Math.PI / 2, 16), [-0.6, 0.85]] }],
  path: [[0, 0], [5.4, 0.1], [6.9, -0.6], [7.45, -2], [7.05, -5.3]],
});

// ----------------------------------------------------------- 5 ballpark --
/** A marquee to putt through, and a ballpark behind it. */
export const PARK = { gate: 4, deep: 0.35, gap: 0.24, hx: 4.05, r: 4.5, half: 47 * D, mound: 0.98 };
const foul = (s: number): P2 => [PARK.hx + PARK.r * Math.cos(PARK.half), s * PARK.r * Math.sin(PARK.half)];
const park = make({
  id: 5, name: 'Clark and Addison', par: 3, x: 1297.2, z: -1545.4, a: 32.6 * D, hw: 0.8, tee: [0, 0], cup: [7.5, -1.25],
  h: (x, z) => {
    if (x < PARK.gate + PARK.deep) return x < -0.601 || Math.abs(z) > (x < PARK.gate ? 0.801 : PARK.gap + 0.001) ? null : Math.abs(z) < PARK.gap + 0.001 ? ridge(x, 4.16, 0.2) : 0;
    const dx = x - PARK.hx, r = Math.hypot(dx, z), m = Math.hypot(x - PARK.hx - PARK.mound, z);
    return r > PARK.r + 0.002 || Math.abs(Math.atan2(z, dx)) > PARK.half + 0.35 / Math.max(0.35, r) ? null : m < 0.5 ? 0.06 * Math.cos((m / 0.5) * (Math.PI / 2)) ** 2 : 0;
  },
  patches: [rect(-0.6, 3.96, -0.8, 0.8, 5, 2), rect(3.96, 4.36, -PARK.gap, PARK.gap, 2, 1), sector(PARK.hx, 0, 0.32, PARK.r, -PARK.half, PARK.half, 22, 14), rect(3.96, PARK.gate, PARK.gap, 0.8, 1, 1), rect(3.96, PARK.gate, -0.8, -PARK.gap, 1, 1)],
  kerbs: [
    { p: [[PARK.gate, 0.8], [-0.6, 0.8], [-0.6, -0.8], [PARK.gate, -0.8]] },
    { p: [[PARK.gate + PARK.deep, -PARK.gap - 0.08], foul(-1)] }, { p: arc(PARK.hx, 0, PARK.r, -PARK.half, PARK.half, 18), kind: 'ivy', top: 0.34 }, { p: [foul(1), [PARK.gate + PARK.deep, PARK.gap + 0.08]] },
  ],
  path: [[0, 0], [PARK.gate - 0.2, 0], [PARK.gate + PARK.deep + 0.3, 0], [7.5, -1.25]],
  more: [1, -1].flatMap((s) => [line(PARK.gate, s * 0.8, PARK.gate, s * PARK.gap, 0.5, 9), line(PARK.gate, s * PARK.gap, PARK.gate + PARK.deep, s * PARK.gap, 0.5, 9), line(PARK.gate + PARK.deep, s * PARK.gap, PARK.gate + PARK.deep, s * (PARK.gap + 0.08), 0.5, 9)]),
});

// --------------------------------------------------------- 6 drawbridge --
/** Two leaves that meet in the middle of the channel, like the bridges downtown. Seconds: down, rising, up, falling. */
export const DRAW = { x0: 4.2, x1: 6.2, hw: 0.62, max: 58 * D, down: 5.6, rise: 1.5, up: 1.6, fall: 1.5 };
const DRAW_CYCLE = DRAW.down + DRAW.rise + DRAW.up + DRAW.fall;
/** Angle of the leaves at the time t. */
export function leaf(t: number) {
  const k = ((t % DRAW_CYCLE) + DRAW_CYCLE) % DRAW_CYCLE - DRAW.down;
  return k <= 0 ? 0 : DRAW.max * (k < DRAW.rise ? smooth(0, DRAW.rise, k) : k < DRAW.rise + DRAW.up ? 1 : 1 - smooth(DRAW.rise + DRAW.up, DRAW_CYCLE - DRAW.down, k));
}
const draw = make({
  id: 6, name: 'Bridge is up', par: 3, x: 1300.2, z: -1557.6, a: 171 * D, hw: 0.9, tee: [0, 0], cup: [9.2, -0.35],
  h: (x, z, t) => {
    if (x < -0.601 || x > 10.601 || Math.abs(z) > 0.901) return null;
    if (x <= DRAW.x0 || x >= DRAW.x1) return 0;
    if (Math.abs(z) > DRAW.hw + 0.001) return null;
    const a = leaf(t), d = Math.min(x - DRAW.x0, DRAW.x1 - x);
    return d > ((DRAW.x1 - DRAW.x0) / 2) * Math.cos(a) + 0.004 ? null : d * Math.tan(a);
  },
  wet: (x) => x > DRAW.x0 - 0.05 && x < DRAW.x1 + 0.05,
  patches: [rect(-0.6, DRAW.x0, -0.9, 0.9, 6, 3), rect(DRAW.x1, 10.6, -0.9, 0.9, 6, 3)],
  kerbs: [{ p: [[DRAW.x0, 0.9], [-0.6, 0.9], [-0.6, -0.9], [DRAW.x0, -0.9]] }, { p: [[DRAW.x1, -0.9], [10.6, -0.9], [10.6, 0.9], [DRAW.x1, 0.9]] }],
  path: [[0, 0], [DRAW.x0, 0], [DRAW.x1 + 0.2, 0], [9.2, -0.35]],
  more: [1, -1].flatMap((s) => [line(DRAW.x0, s * 0.9, DRAW.x0, s * DRAW.hw, 0.55), line(DRAW.x0, s * DRAW.hw, DRAW.x1, s * DRAW.hw, 0.5, 9), line(DRAW.x1, s * DRAW.hw, DRAW.x1, s * 0.9, 0.55)]),
});

// ------------------------------------------------------ 7 round the rock --
export const ROCK = { x: 4, z: -1.6, r: 0.88, ro: 2.32 };
const rock = make({
  id: 7, name: 'Around the rock', par: 3, x: 1281.8, z: -1558.5, a: Math.PI, hw: 0.72, tee: [0, 0], cup: [1.3, -3.2],
  h: (x, z) => {
    if (x <= ROCK.x) return z > -0.721 ? (x < -0.601 || z > 0.721 ? null : 0) : z < -2.479 ? (x < 0.399 || z < -3.921 ? null : 0) : null;
    const r = Math.hypot(x - ROCK.x, z - ROCK.z), f = 0.5 - Math.atan2(z - ROCK.z, x - ROCK.x) / Math.PI;
    return r < ROCK.r - 0.001 || r > ROCK.ro + 0.001 ? null : 0.2 * ((r - ROCK.r) / (ROCK.ro - ROCK.r)) ** 2 * smooth(0, 0.2, f) * (1 - smooth(0.8, 1, f));
  },
  patches: [rect(-0.6, ROCK.x, -0.72, 0.72, 6, 3), sector(ROCK.x, ROCK.z, ROCK.r, ROCK.ro, Math.PI / 2, -Math.PI / 2, 24, 5), rect(0.4, ROCK.x, -3.92, -2.48, 5, 3)],
  kerbs: [{ p: [[ROCK.x, -2.48], [0.4, -2.48], [0.4, -3.92], ...arc(ROCK.x, ROCK.z, ROCK.ro, -Math.PI / 2, Math.PI / 2, 26), [-0.6, 0.72], [-0.6, -0.72], [ROCK.x, -0.72]] }, { p: arc(ROCK.x, ROCK.z, ROCK.r, Math.PI / 2, -Math.PI / 2, 12), kind: 'none', e: 0.55, top: 0.5 }],
  path: [[0, 0], [3.9, 0.1], [5.6, -1.2], [4.8, -2.9], [3.6, -3.2], [1.3, -3.2]],
});

// ----------------------------------------------------------- 8 tunnels --
/** Three ways into the lower level. None comes out where it went in. */
export const CITY = { x0: 4.4, x1: 6.5, mouth: 0.15, z: [-0.68, 0, 0.68] };
const tunnel = make({
  id: 8, name: 'Lower Wacker', par: 2, x: 1268.7, z: -1551.1, a: -164 * D, hw: 1.05, tee: [0, 0], cup: [9.3, 0.42],
  h: (x, z) => (Math.abs(z) > 1.051 || x < -0.601 || x > 10.801 ? null : 0),
  patches: [rect(-0.6, CITY.x0, -1.05, 1.05, 6, 3), rect(CITY.x1, 10.8, -1.05, 1.05, 5, 3)], kerbs: [{ p: box(-0.6, 10.8, 1.05), loop: true }],
  path: [[0, 0], [CITY.x0, 0.68], [CITY.x1, 0], [9.3, 0.42]],
  pipes: [
    { x: CITY.x0, z: CITY.z[0], w: CITY.mouth, out: [CITY.x1 + 0.04, CITY.z[2]], dir: -0.42, len: 2.4 },
    { x: CITY.x0, z: CITY.z[1], w: CITY.mouth, out: [CITY.x1 + 0.04, CITY.z[0]], dir: 0, len: 2.2 },
    { x: CITY.x0, z: CITY.z[2], w: CITY.mouth, out: [CITY.x1 + 0.04, CITY.z[1]], dir: 0.03, len: 2.2 },
  ],
  more: [
    ...[[-1.05, -0.83], [-0.53, -0.15], [0.15, 0.53], [0.83, 1.05]].map(([a, b]) => line(CITY.x0, a, CITY.x0, b, 0.55, 9)), line(CITY.x1, -1.05, CITY.x1, 1.05, 0.55, 9),
  ],
});

// --------------------------------------------------------- 9 deep dish --
/** The usual last hole is a volcano. This one is a pan, flat enough that a ball can lie still in it, and the cup is not in its middle: as a funnel it was an ace every time. */
export const PAN = { x: 6.45, r: 1.75, rim: 0.21, deep: 0.09, gap: 0.27, cup: [6.75, 0.25] as P2 };
const GAPA = Math.asin(PAN.gap / PAN.r);
const pan = make({
  id: 9, name: 'Deep dish', par: 2, x: 1254.4, z: -1546.6, a: Math.PI, hw: 0.75, tee: [0, 0], cup: PAN.cup,
  h: (x, z) => {
    const r = Math.hypot(x - PAN.x, z);
    if (r <= PAN.r + 0.001) return PAN.rim - PAN.deep * (1 - Math.max(r, 0.05) / PAN.r);
    return x < -0.601 || x > PAN.x || Math.abs(z) > 0.751 ? null : PAN.rim * smooth(2.2, 4.3, x);
  },
  patches: [rect(-0.6, 4.72, -0.75, 0.75, 20, 3), sector(PAN.x, 0, 0.02, PAN.r, 0, Math.PI * 2, 32, 6)],
  kerbs: [{ p: [[4.76, 0.75], [-0.6, 0.75], [-0.6, -0.75], [4.76, -0.75]] }, { p: arc(PAN.x, 0, PAN.r, Math.PI + GAPA, 3 * Math.PI - GAPA, 36), kind: 'crust', top: 0.2, e: 0.4 }],
  path: [[0, 0], [4.8, 0], PAN.cup],
  more: [1, -1].map((s) => line(PAN.x - PAN.r * Math.cos(GAPA), s * 0.75, PAN.x - PAN.r * Math.cos(GAPA), s * PAN.gap, 0.5, 9)),
});

export const HOLES: Hole[] = [bump, bridge, windmill, curve, park, draw, rock, tunnel, pan];
export const PAR = HOLES.reduce((n, h) => n + h.par, 0);
/** After this many strokes the ball is picked up. */
export const MOST = 7;

/** Local to world and back, for flat coordinates. */
export const toWorld = (h: { x: number; z: number; a: number }, x: number, z: number): P2 => { const c = Math.cos(h.a), s = Math.sin(h.a); return [h.x + x * c + z * s, h.z - x * s + z * c]; };
export const toLocal = (h: { x: number; z: number; a: number }, X: number, Z: number): P2 => { const c = Math.cos(h.a), s = Math.sin(h.a), dx = X - h.x, dz = Z - h.z; return [dx * c - dz * s, dx * s + dz * c]; };

/** Where a lost ball is put back: where it was hit from, or, if the floor there has gone, such as on a bridge that has opened, just before that. */
export function again(h: Hole, [x, z]: P2, t: number): P2 {
  if (h.h(x, z, t) !== null) return [x, z];
  for (let k = x - 0.05; k > h.tee[0]; k -= 0.05) if (!h.wet?.(k + 0.1, z) && h.h(k, z, t) !== null) return [k, z];
  return [...h.tee];
}
/** How far along the path a spot is: what is left to the cup, the next point to play toward, and which way the lane goes there. */
export function ahead(h: Hole, x: number, z: number): { left: number; to: P2; way: number } {
  const p = h.path;
  let best = 1e9, seg = 0, on = 0;
  for (let i = 0; i + 1 < p.length; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], ex = bx - ax, ez = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))), d = Math.hypot(x - ax - ex * k, z - az - ez * k);
    if (d < best - 1e-6) { best = d; seg = i; on = k; }
  }
  let left = Math.hypot(p[seg + 1][0] - p[seg][0], p[seg + 1][1] - p[seg][1]) * (1 - on), i = seg + 1;
  for (let j = i; j + 1 < p.length; j++) left += Math.hypot(p[j + 1][0] - p[j][0], p[j + 1][1] - p[j][1]);
  const way = Math.atan2(p[i][1] - p[seg][1], p[i][0] - p[seg][0]);
  while (i + 1 < p.length && Math.hypot(p[i][0] - x, p[i][1] - z) < 0.75) i++;
  return { left: i === p.length - 1 ? Math.hypot(h.cup[0] - x, h.cup[1] - z) : left, to: p[i], way };
}
