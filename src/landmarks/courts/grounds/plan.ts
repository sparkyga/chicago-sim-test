import type { Court } from '../data';

/** Where fences and railings stand around the courts. Only numbers: the drawing, whoever walks into them and the ball all read them here, so they cannot disagree. */
export type P2 = [number, number];
export type Gate = [from: number, to: number, wing: 1 | -1];
export interface Run {
  a: P2; b: P2;
  /** Openings, in metres along it, and which way the open wing of the gate lies against the fence: on along it, 1, or back, -1. */
  gates?: Gate[];
  /** Stretches with a wind screen, in the same way. */
  cloth?: P2[];
}
/** One fenced piece of ground in the frame of a court: u along that court, v to the right of it, as in data.ts. */
export interface Yard { x: number; z: number; a: number; runs: Run[]; /** How high the fence is. */ high: number; /** Corners of the roof it stands on, in the same frame: a ball that comes down beyond them is gone. */ roof?: P2[] }

/** Straight fence from corner to corner, closed. Everything that is not a corner hangs on the side that begins there. */
const round = (c: P2[], more: Partial<Run>[] = []): Run[] => c.map((a, i) => ({ a, b: c[(i + 1) % c.length], ...more[i] }));
/** An opening of 1.7 m around a place on the line. */
const gate = (at: number, wing: 1 | -1 = 1): Gate => [at - 0.85, at + 0.85, wing];
/** Screens behind the baselines: one for every court, the gaps between them stay open. */
const behind = (...mid: number[]): P2[] => mid.map((m) => [m - 5.7, m + 5.7]);

// ---- Waveland, in the frame of Irene's court: +u is north, +v east. The fence and its gates are mapped; the one between the two rows runs from lamp to lamp.
const WN = 16.8, WS = -54.55, WW = -37.7, WE = 38.05, WM = -18.44, ROW = [-29.34, -14.41, 0, 14.46, 29.38];
/** Middles of the courts, counted along a side that begins at the west and at the east. */
const fromW = behind(...ROW.map((v) => v - WW)), fromE = behind(...ROW.map((v) => WE - v));
export const WAVELAND: Yard = { x: 595.42, z: -3379.68, a: 1.8358, high: 3, runs: [
  ...round([[WN, WW], [WN, WE], [WS, WE], [WS, WW]], [{ cloth: fromW }, { gates: [gate(WN + 26.79)] }, { cloth: fromE, gates: [gate(WE + 35.4, -1)] }, { gates: [gate(-19.95 - WS, -1), gate(-14.82 - WS)] }]),
  { a: [WM, WW], b: [WM, WE], cloth: fromW, gates: [gate(36.45 - WW, -1)] },
] };

// ---- Diversey, in the frame of Oskar's court: +u is south, +v west. Three yards with a path between each.
const yard = (n: number, s: number, w: number, e: number, mids: number[], north: number[], south: number[], west: number[] = []): Run[] => {
  const c = behind(...mids.map((v) => w - v)), d = behind(...mids.map((v) => v - e));
  return round([[n, w], [n, e], [s, e], [s, w]], [{ cloth: c, gates: north.map((v) => gate(w - v)) }, {}, { cloth: d, gates: south.map((v) => gate(v - e)) }, { gates: west.map((u) => gate(s - u)) }]);
};
const AT = { x: 1403.37, z: -1570.66, a: -1.5517, high: 3 };
export const DIVERSEY: Yard[] = [
  { ...AT, runs: yard(-17.65, 17.5, 23.3, -38.1, [14.58, 0, -14.56, -29.36], [-7.2], [7.3, -21.95]) },
  { ...AT, runs: yard(-56.5, -21.15, 9.45, -22.45, [1.58, -13.68], [], [-6.05], [-38.31]) },
  { ...AT, runs: yard(21.05, 56.35, 23, -38.3, [14.28, -0.24, -14.63, -29.49], [7.02, -22.05], []) },
];

/** Hamlin Park, as src/landmarks/hunt/hamlin.ts draws it: measured, not drawn here. */
export const HAMLIN: Yard = { x: -2514.07, z: -1807.77, a: 0.0153, high: 3, runs: round([[-17.15, -18.25], [17.15, -18.25], [17.15, 18.25], [-17.15, 18.25]]) };

/** Every side moved inward by d. The corners go clockwise seen from above, or the other way round with d below 0. */
export function inset(r: P2[], d: number): P2[] {
  const n = r.length, side = (i: number) => { const p = r[i % n], q = r[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, u: (q[0] - p[0]) / l, v: (q[1] - p[1]) / l }; };
  return r.map((_, i) => {
    const s = side(i + n - 1), t = side(i), k = s.u * t.v - s.v * t.u, a = [s.p[0] - s.v * d, s.p[1] + s.u * d], b = [t.p[0] - t.v * d, t.p[1] + t.u * d];
    if (Math.abs(k) < 1e-3) return [b[0], b[1]];
    const f = ((b[0] - a[0]) * t.v - (b[1] - a[1]) * t.u) / k;
    return [a[0] + s.u * f, a[1] + s.v * f];
  });
}

/** Height of the railing above a roof. It stands on the wall around the roof, and elsewhere on the roof itself; what stops people and balls is the inner face of that wall, this far inside. */
export const RAIL = 1.15, IN = 0.2;
/** A roof, from its outline in the world, with the corners of the railing on it in the frame of its court. */
const roof = (x: number, z: number, a: number, ring: P2[], rail: P2[], up: [side: number, from: number, to: number]): Yard => {
  const c = Math.cos(a), s = Math.sin(a), r = inset(rail, IN);
  return { x, z, a, high: RAIL, roof: ring.map(([X, Z]) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c]), runs: round(r, r.map((_, i) => (i === up[0] ? { gates: [[up[1], up[2], 1]] } : {}))) };
};

/** The roof at Clark and Germania, clockwise from its corner in the south-west, in the frame of Etta's court: +u is west, +v north. The railing goes along its edge, but leaves out a strip
 *  over Clark Street in the north-west, and one in the east that ends between the second and the third court: behind a baseline the ball needs a straight line. */
export const CLARK = roof(1558.64, 1113.97, -3.1219, [[1537.61, 1125.63], [1536.8, 1074.26], [1534.82, 1074.41], [1534.61, 1062.36], [1536.14, 1062.22], [1536.01, 1059.32], [1576.7, 1058.74], [1576.7, 1059.35], [1580.2, 1059.37], [1580.32, 1063.64], [1576.97, 1063.61], [1577.13, 1081.14], [1580.64, 1081.17], [1581.35, 1125.07]],
  [[21.26, -11.24], [21.05, 40.13], [21.05, 55.09], [-19.14, 54.86], [-19.13, 54.25], [-22.63, 54.16], [-22.67, 49.89], [-19.32, 49.99], [-19.02, 21.5], [-22.6, 21.4], [-22.49, -11.55]], [10, 19.2, 21.6]);
/** The roof by the ballpark, from its corner in the south-west, in the frame of its court: +u is east, +v south. Its other end runs to a point, so the railing keeps to a piece around the court. */
export const BALLPARK = roof(-695.46, -3136.68, 0.0295, [[-703.49, -3129.56], [-704.7, -3163.58], [-694.34, -3163.89], [-693.61, -3153.83], [-682, -3153.87], [-669.26, -3132.78], [-669.04, -3130.08]],
  [[-8.24, 6.88], [-8.33, -8.6], [13.4, -8.6], [13.4, 7.19]], [3, 1.5, 3.5]);
/** The sides of the two railings with the way up in them. */
export const UP = { clark: CLARK.runs[10], ballpark: BALLPARK.runs[3] };

export const YARDS: Yard[] = [WAVELAND, ...DIVERSEY, HAMLIN, CLARK, BALLPARK];

const inside = (r: P2[], x: number, y: number) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
/** How far it is from a point to the first of some lines, straight along (dx, dz). */
function far(lines: [P2, P2][], x: number, z: number, dx: number, dz: number) {
  let d = Infinity;
  for (const [a, b] of lines) {
    const ex = b[0] - a[0], ez = b[1] - a[1], k = dx * ez - dz * ex;
    if (Math.abs(k) < 1e-9) continue;
    const t = ((a[0] - x) * ez - (a[1] - z) * ex) / k, s = ((a[0] - x) * dz - (a[1] - z) * dx) / k;
    if (t > 0 && t < d && s >= 0 && s <= 1) d = t;
  }
  return d;
}

/** What stops the ball around a court: the fence of the yard it lies in and the edge of its roof, in metres beyond the lines at its +u end, its -u end, its +v and its -v side. */
export function reach(c: Court): { fence?: [number, number, number, number, number]; edge?: [number, number, number, number] } {
  for (const y of YARDS) {
    const co = Math.cos(y.a), si = Math.sin(y.a), out = ([u, v]: P2): P2 => [y.x + u * co + v * si, y.z - u * si + v * co], runs = y.runs.map((r): [P2, P2] => [out(r.a), out(r.b)]);
    if (!inside((y.roof ?? y.runs.slice(0, 4).map((r) => r.a)).map(out), c.x, c.z)) continue;
    const four = (l: [P2, P2][]) => ([[1, 0, c.l], [-1, 0, c.l], [0, 1, c.w], [0, -1, c.w]] as const).map(([u, v, half]) => far(l, c.x, c.z, ...c.dir(u, v)) - half) as [number, number, number, number];
    return { fence: [...four(runs), y.high], ...(y.roof ? { edge: four(y.roof.map((p, i) => [out(p), out(y.roof![(i + 1) % y.roof!.length])])) } : {}) };
  }
  return {};
}
