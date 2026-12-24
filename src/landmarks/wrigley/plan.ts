/** Where everything in the ballpark is, in world metres (x east, z south, y above the lake).
 *  Outlines come from OpenStreetMap, heights and sections from the 2017 LiDAR points, the diamond from
 *  the LiDAR's grass and dirt. Nothing here draws anything, so other modules can import it freely. */
export type P2 = [number, number];
export type P3 = [number, number, number];

/** Centre of the models' own frames. Positions in the plan are world positions. */
export const OX = -462, OZ = -3130;

// ------------------------------------------------------------------ the diamond
/** Back tip of home plate, and the compass heading from it over second base to centre field (38.4 degrees east of north). */
export const HOME = { x: -482.47, z: -3100.26 }, AIM = (38.4 * Math.PI) / 180;
/** Player yaw of someone at the plate who looks at the pitcher. */
export const YAW_OUT = -AIM;
const US = Math.sin(AIM), UC = Math.cos(AIM);
/** Metres from home toward centre field and to the right of that line, to world x and z. */
export const fromHome = (f: number, r: number): P2 => [HOME.x + US * f + UC * r, HOME.z - UC * f + US * r];
/** World x and z to metres from home toward centre field and to the right. */
export const toHome = (x: number, z: number): P2 => { const dx = x - HOME.x, dz = z - HOME.z; return [dx * US - dz * UC, dx * UC + dz * US]; };
export const FT = 0.3048;
const BASE = 90 * FT, D = Math.SQRT1_2;
export const DIAMOND = {
  first: fromHome(BASE * D, BASE * D), second: fromHome(BASE * D * 2, 0), third: fromHome(BASE * D, -BASE * D),
  /** Front edge of the pitching rubber, 60 ft 6 in from the tip of the plate. */
  rubber: fromHome(18.44, 0),
  /** Middle of the mound, which lies 18 in in front of the rubber. Radius 9 ft, 10 in high. */
  mound: fromHome(18.44 - 0.457, 0), moundR: 9 * FT, moundH: 10 * 0.0254,
  /** Radii: dirt circle at the plate and the edge of the infield dirt, measured from the rubber. */
  plateR: 13 * FT, dirtR: 95 * FT,
  onDeck: [[-493.3, -3102.9], [-474.6, -3089.9]] as P2[],
};

/** Left field pole to right field pole along the outfield wall: x, z and the height of the wall above the field.
 *  355 ft at the left pole, 368, 400 in centre, 368, 353 at the right pole. */
export const FENCE: P3[] = [
  [-494.95, -3208.05, 3.5], [-468, -3208.3, 3.5], [-466.9, -3207.5, 3.5], [-465.6, -3205.9, 3.5], [-463.6, -3205.2, 3.5], [-440, -3202.4, 3.5],
  [-420, -3200, 3.5], [-414.5, -3199.1, 3.5], [-410, -3197.6, 3.5], [-405.8, -3195.4, 3.5], [-400.6, -3191.7, 3.5], [-396, -3187.4, 3.5],
  [-392.4, -3182.8, 3.5], [-389.7, -3177.8, 3.5], [-387.9, -3172.6, 3.5], [-386.9, -3167.8, 3.5], [-383.1, -3139.7, 3.5], [-382.2, -3137.9, 3.5],
  [-379.3, -3136.6, 3.6], [-377.1, -3135.4, 3.7], [-376.35, -3133.6, 3.8], [-376.3, -3112.9, 4.5],
];
/** Low brick wall in foul ground, from the left field pole round behind the plate to the right field pole: x, z, height.
 *  It rises toward both poles. `gap` pieces are open: the way from the seats to the field beside each dugout. */
export const FOUL: P3[] = [
  [-494.95, -3208.05, 4.9], [-494.2, -3195, 3.3], [-493.4, -3180, 1.5], [-493.1, -3170, 1.05], [-493.6, -3161, 1.05], [-495.4, -3146.4, 1.05],
  [-496, -3141, 1.05], [-496, -3121, 1.05], [-495.6, -3117.6, 1.05], [-494.9, -3091.2, 1.05], [-492.2, -3088.1, 1.05],
  [-466.4, -3088.55, 1.05], [-462.8, -3088.75, 1.05], [-448.2, -3094.3, 1.05], [-443.7, -3096.06, 1.05], [-420, -3105.2, 1.05], [-407.3, -3110.1, 2],
  [-392, -3111.5, 4.1], [-376.3, -3112.9, 6.1],
];
/** The same wall with a short piece past each pole, where the seats go on for a few metres behind the outfield wall. */
export const FOUL_LONG: P3[] = [[-495.05, -3209.75, 4.9], ...FOUL, [-373.1, -3113.19, 6.4]];
/** Foul poles, 1937 style: tall and yellow, with a pennant line. */
export const POLES: { x: number; z: number; h: number }[] = [{ x: -494.95, z: -3207.9, h: 19 }, { x: -376.45, z: -3112.95, h: 19 }];

/** Ball field and warning track, as one ring. */
export const FIELD: P2[] = [...FENCE.map((p): P2 => [p[0], p[1]]), ...FOUL.slice(1, -1).reverse().map((p): P2 => [p[0], p[1]])];

/** Height of the field: crowned for drainage, 25 cm higher at second base than at the walls. */
export function fieldY(x: number, z: number) {
  const [f, r] = toHome(x, z), d = Math.hypot(f - 44, r * 0.96);
  return 5.95 - 0.27 * Math.min(1, (d / 82) ** 2);
}
/** Field height including the mound. */
export function diamondY(x: number, z: number) {
  const m = DIAMOND.mound, d = Math.hypot(x - m[0], z - m[1]), k = Math.min(1, Math.max(0, (DIAMOND.moundR - d) / (DIAMOND.moundR - 0.8)));
  return fieldY(x, z) + DIAMOND.moundH * k * k * (3 - 2 * k);
}

/** Dugouts: along the wall from a to b, `n` points away from the field. Floor is 1.1 m below the grass; steps at both ends. */
export interface Dugout { side: 'home' | 'visitors'; a: P2; b: P2; n: P2; floor: number; depth: number; roof: number; /** Width of the steps at each end. */ step: number }
const unit = (x: number, z: number): P2 => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
const dug = (side: Dugout['side'], a: P2, b: P2): Dugout => { const [ux, uz] = unit(b[0] - a[0], b[1] - a[1]); return { side, a, b, n: [-uz, ux], floor: 4.55, depth: 3.5, roof: 7, step: 1.7 }; };
export const DUGOUTS: Dugout[] = [dug('home', [-496, -3141], [-496, -3121]), dug('visitors', [-462.8, -3088.75], [-448.2, -3094.3])];

// ------------------------------------------------------------------ the stands
/** The grandstand is one cross section carried along a line: the front edge of the roof. `k` counts the steel frames
 *  from left field (0) round home plate to right field (52), and may be a fraction; `s` is metres outward from that line. */
export const FRAMES = 52;
const PLATE_C: P2 = [-490.34, -3091.73], PLATE_R = 28.8;
interface Station { x: number; z: number; nx: number; nz: number }
const ST: Station[] = (() => {
  type Seg = { l: number; at: (d: number) => Station };
  const line = (a: P2, b: P2): Seg => { const [ux, uz] = unit(b[0] - a[0], b[1] - a[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { l, at: (d) => ({ x: a[0] + ux * d, z: a[1] + uz * d, nx: -uz, nz: ux }) }; };
  // Arcs are measured along s = 10, where the columns stand, so that frames are evenly spaced there.
  const arc = (c: P2, r: number, a0: number, a1: number): Seg => ({ l: Math.abs(a1 - a0) * (r + 10), at: (d) => { const a = a0 + Math.sign(a1 - a0) * (d / (r + 10)); return { x: c[0] + Math.cos(a) * r, z: c[1] + Math.sin(a) * r, nx: Math.cos(a), nz: Math.sin(a) }; } });
  const bend: P2 = [-457.7, -3063.73], [ax, az] = unit(bend[0] + 490.34, bend[1] + 3062.93), [bx, bz] = unit(-382.6 - bend[0], -3092.4 - bend[1]), turn = Math.atan2(az, ax) - Math.atan2(bz, bx), R = 35, t = R * Math.tan(turn / 2);
  const p: P2 = [bend[0] - ax * t, bend[1] - az * t], q: P2 = [bend[0] + bx * t, bend[1] + bz * t], c: P2 = [p[0] + az * R, p[1] - ax * R], a0 = Math.atan2(p[1] - c[1], p[0] - c[0]);
  const segs = [line([-514.55, -3206.2], [-519.87, -3134]), line([-519.87, -3134], [-519.14, -3091.73]), arc(PLATE_C, PLATE_R, Math.PI, Math.PI / 2), line([-490.34, -3062.93], p), arc(c, R, a0, a0 - turn), line(q, [-382.6, -3092.4])];
  const total = segs.reduce((n, g) => n + g.l, 0), out: Station[] = [];
  for (let k = 0; k <= FRAMES; k++) {
    let d = (total * k) / FRAMES, i = 0;
    while (i < segs.length - 1 && d > segs[i].l) d -= segs[i++].l;
    out.push(segs[i].at(Math.min(d, segs[i].l)));
  }
  return out;
})();
/** World x and z of frame k, s metres outward from the front edge of the roof. Between frames everything is straight. */
export function at(k: number, s: number): P2 {
  const i = Math.min(FRAMES - 1, Math.max(0, Math.floor(k))), f = k - i, a = ST[i], b = ST[i + 1];
  return [(a.x + a.nx * s) * (1 - f) + (b.x + b.nx * s) * f, (a.z + a.nz * s) * (1 - f) + (b.z + b.nz * s) * f];
}
/** Frames at which the stands bend, or at which the lower deck begins to rise. Between two of them everything runs straight and level,
 *  so a row can be one long piece. */
export const BREAKS: ReadonlySet<number> = new Set(Array.from({ length: FRAMES + 1 }, (_, i) => i).filter((i) => {
  if (!i || i === FRAMES || (i > 3 && i < 7) || (i > 45 && i < 49)) return true;
  const [a, b, c] = [ST[i - 1], ST[i], ST[i + 1]];
  return Math.hypot(a.x + c.x - 2 * b.x, a.z + c.z - 2 * b.z) > 2e-3 || Math.hypot(a.nx - c.nx, a.nz - c.nz) > 1e-3;
}));
/** Outward direction at frame k. */
export function out(k: number): P2 { const i = Math.min(FRAMES - 1, Math.max(0, Math.floor(k))), f = Math.min(1, Math.max(0, k - i)), a = ST[i], b = ST[i + 1]; return unit(a.nx * (1 - f) + b.nx * f, a.nz * (1 - f) + b.nz * f); }
/** Player yaw of someone in the stands at frame k who faces the field squarely. */
export const yawIn = (k: number) => { const [x, z] = out(k); return Math.atan2(x, z); };
/** Rough frame of a point in the stands, to start the search below. */
const guess = (x: number, z: number) => {
  if (z < PLATE_C[1] && x < -470) return (z + 3206.2) / 5.6;
  if (x < PLATE_C[0]) return 20.5 + ((Math.PI - Math.atan2(Math.max(0, z - PLATE_C[1]), x - PLATE_C[0])) / (Math.PI / 2)) * 10.9;
  const t = (x + 457.7) * 0.9365 - (z + 3063.7) * 0.351; // along the line to right field
  return t > 0 ? 37.3 + t / 5.6 : 31.4 + (x - PLATE_C[0]) / 5.6;
};
/** The other way round: frame and offset of a world position in the stands. */
export function locate(x: number, z: number): { k: number; s: number } {
  let best = 1e9, k = 0, s = 0;
  const g0 = Math.floor(guess(x, z));
  for (let i = Math.max(0, Math.min(FRAMES - 3, g0 - 2)); i <= Math.min(FRAMES - 1, Math.max(2, g0 + 2)); i++) {
    const a = ST[i], b = ST[i + 1];
    // Find the fraction at which the point lies on the line between both frames.
    let f = 0.5, t = 0;
    for (let n = 0; n < 4; n++) {
      const nx = a.nx * (1 - f) + b.nx * f, nz = a.nz * (1 - f) + b.nz * f;
      t = ((x - a.x * (1 - f) - b.x * f) * nx + (z - a.z * (1 - f) - b.z * f) * nz) / (nx * nx + nz * nz);
      const ax = a.x + a.nx * t, az = a.z + a.nz * t, ex = b.x + b.nx * t - ax, ez = b.z + b.nz * t - az;
      f = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1);
    }
    const lo = i ? 0 : -4, hi = i === FRAMES - 1 ? 4 : 1, d = Math.max(lo - f, 0, f - hi);
    if (d < best) { best = d; k = i + Math.min(hi, Math.max(lo, f)); s = t; }
  }
  return { k, s };
}

/** Rows of seats. Row i lies between s0 + i * tread and one tread farther out, at y0 + i * rise. */
export interface Tier { id: 'A' | 'B' | 'C' | 'D' | 'E'; s0: number; y0: number; rows: number; tread: number; rise: number; /** Section numbers start here. */ no: number }
export const TIERS: Tier[] = [
  { id: 'A', s0: -23.8, y0: 5.66, rows: 17, tread: 0.8, rise: 0.1, no: 0 }, // field boxes
  { id: 'B', s0: -9, y0: 7.53, rows: 13, tread: 0.84, rise: 0.178, no: 100 }, // terrace boxes
  { id: 'C', s0: 3.1, y0: 10.09, rows: 18, tread: 0.828, rise: 0.244, no: 200 }, // terrace reserved, under the upper deck
  { id: 'D', s0: -0.8, y0: 20.6, rows: 4, tread: 0.85, rise: 0.43, no: 300 }, // front of the upper deck
  { id: 'E', s0: 3.9, y0: 22.68, rows: 17, tread: 0.806, rise: 0.43, no: 400 }, // rest of the upper deck
];
/** A floor of boards over the front rows of the upper deck, right behind the plate, for golf: frame of its middle, half its width, from s0 to s1 at y. */
export const PLATFORM = { k: 26.5, half: 2.6, s0: -0.9, s1: 2.6, y: 22.3 };
export const tier = (id: Tier['id']) => TIERS.find((t) => t.id === id)!;
/** Level walkways between the tiers: from s0 to s1 at y. */
export const WALKS = { lower: { s0: -10.2, s1: -9, y: 7.35 }, middle: { s0: 1.92, s1: 3.1, y: 9.85 }, upper: { s0: 2.6, s1: 3.9, y: 22.25 } };
/** Both ends of the lower deck sweep up toward the foul poles. Added to the heights of tiers A to C. */
export function lift(k: number) {
  const e = (d: number) => (d <= 0 ? 0 : d < 1.6 ? (d * d) / 3.2 : d - 0.8);
  return 0.6 * e(5.9 - k) + 0.6 * e(k - 46.4);
}
/** Aisles run at k = 0.5, 2.5, 4.5 and so on. Between two of them lies a section. The last two are in the right field corner only. */
export const AISLES = Array.from({ length: 28 }, (_, i) => i * 2 + 0.5);
/** Aisles at which a stair comes up from the concourse to the lower walkway. 26.5 is in line with the main gate, the plate and the scoreboard. */
export const TUNNELS = [6.5, 10.5, 14.5, 18.5, 22.5, 26.5, 30.5, 34.5, 40.5, 44.5, 48.5];
/** Aisles that end in a gap in the low wall, beside the dugouts: the way onto the field. */
export const GAPS = [10.5, 16.5, 34.5, 42.5];
/** Aisles at which a stair comes up from the gallery to the upper deck. */
export const UPSTAIRS = [4.5, 12.5, 18.5, 24.5, 30.5, 36.5, 46.5];
/** Aisles joined to the gallery behind the top of the lower deck. */
export const BACKSTAIRS = [14.5, 20.5, 26.5, 32.5, 38.5];

/** Roof: front edge, ridge, back edge, as [s, y]. */
export const ROOF: P2[] = [[-0.1, 32.5], [10, 34.8], [18.3, 32.42]];
/** Lower roof over the gallery. */
export const LOWROOF: P2[] = [[17.6, 24], [30.3, 22.12]];
/** Column line, back of the upper deck, inner edge of the gallery, face of the outer wall. */
export const S_COL = 10.3, S_BACK = 17.75, S_GALLERY = 18.7, S_WALL = 29.6;
/** Floor of the gallery behind the stands, open to the street above the parapet. */
export const GALLERY_Y = 16;
/** Floor of the concourse under the stands. */
export const CONCOURSE_Y = 5.55;
/** Outer wall of the concourse: shops and doors. */
export const S_SHOPS = 11.4, S_INNER = -5.4;

/** Height of the sidewalk outside the wall at each frame. */
export const STREET = [8.05, 8.05, 8.1, 8.15, 8.2, 8.2, 8.2, 8.2, 8.3, 8.4, 8.4, 8.5, 8.5, 8.5, 8.5, 8.5, 8.4, 8.3, 8.3, 8.25, 8.2, 8.2, 8.2, 8.15, 8.14, 8.14, 8.13, 8.12, 8.11, 8.1, 8.05, 7.95, 7.87, 7.8, 7.72, 7.67, 7.6, 7.5, 7.4, 7.33, 7.27, 7.22, 7.17, 7.25, 7.4, 7.27, 7.1, 7.1, 7.08, 6.85, 6.5, 6.4, 6.3];
export const street = (k: number) => { const i = Math.min(FRAMES - 1, Math.max(0, Math.floor(k))), f = Math.min(1, Math.max(0, k - i)); return STREET[i] * (1 - f) + STREET[i + 1] * f; };

/** Light towers stand on the ridge from frame a to frame b, one post at each frame. */
export const TOWERS: [number, number][] = [[0, 5], [7, 12], [15, 18], [34, 38], [40, 44], [47, 52]];
/** Ramps from the concourse to the gallery: six bays each, `a` is the end at which one enters. */
export const RAMPS = [{ a: 12, b: 7 }, { a: 39, b: 44 }];

// ------------------------------------------------------------------ outfield
/** Floor of the walkway behind the bleachers, and of the terrace above it in right field. */
export const DECK_Y = 12.95, TERRACE_Y = 16.35;
/** The hand-turned scoreboard: middle of its face, half width, bottom and top, and the way it faces (to the plate). */
export const BOARD = { x: -384.57, z: -3204.63, half: 10.95, y0: 23.4, y1: 31.6, depth: 5.4, nx: -0.683, nz: 0.73, /** Yaw of someone who stands inside and looks out over the field. */ yaw: Math.atan2(0.683, -0.73), clock: { y: 33.5, r: 1.52 } };
/** Mast behind the clock. W or L flies here after a home game; the yard holds the pennants of the league. */
export const MAST = { x: -382.3, z: -3206.3, y0: 31.6, y1: 45.8, yard: 40.8, half: 3 };
/** Video boards: middle of the face, half width, bottom, top and direction. */
export const SCREENS = [{ x: -439.3, z: -3215.9, half: 14.6, y0: 18.6, y1: 31.4, nx: 0, nz: 1 }, { x: -370.95, z: -3124.8, half: 11.3, y0: 16.4, y1: 24.6, nx: -1, nz: 0 }];
/** Flagpoles on the wall by the main gate and by the bleacher gate. */
export const FLAGPOLES: P2[] = [[-536.87, -3056.09], [-521.9, -3042.87], [-541, -3062.22], [-527.97, -3047.09], [-374.78, -3213.8]];

// ------------------------------------------------------------------ getting in
/** Ways in. x, z is on the sidewalk in front of the gate and yaw looks through it. All stand open. */
export const GATES = {
  main: { name: 'Main gate', x: -533.6, z: -3044.2, yaw: -0.71 },
  clark: { name: 'Clark Street gate', x: -551, z: -3052.6, yaw: -1 },
  gallagher: { name: 'Gallagher Way gate', x: -560.2, z: -3134.2, yaw: -Math.PI / 2 },
  left: { name: 'Left field gate', x: -533.2, z: -3220.5, yaw: Math.PI },
  bleachers: { name: 'Bleacher gate', x: -374, z: -3216.6, yaw: 2.42 },
  right: { name: 'Right field gate', x: -370, z: -3069, yaw: 0.36 },
  service: { name: 'Service gate', x: -364.2, z: -3120, yaw: Math.PI / 2 },
};
/** Outer face of the wall on Sheffield Avenue, south of the bleachers. The small locked door is in it. */
export const SHEFFIELD_X = -366.65;

/** Is a point inside a ring of corners? */
export function inside(r: P2[], x: number, z: number) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; }
  return c;
}
/** Point on a chain of corners at a distance along it, with the direction there. */
export function along(line: readonly (P2 | P3)[], d: number): { x: number; z: number; dx: number; dz: number; h: number; i: number } {
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= l || i === line.length - 2) { const f = d / l, [dx, dz] = unit(b[0] - a[0], b[1] - a[1]); return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, dx, dz, h: (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * f, i }; }
    d -= l;
  }
  throw new Error('empty line');
}
export const lengthOf = (line: readonly (P2 | P3)[]) => line.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);
/** Offset, measured outward along frame k, at which the foul wall stands. Past both poles its line is drawn out straight. */
export const wallAt = (k: number) => {
  const [ax, az] = at(k, -32), [bx, bz] = at(k, -10);
  let s = -23.9;
  for (let i = 0; i + 1 < FOUL.length; i++) {
    const [cx, cz] = FOUL[i], ex = FOUL[i + 1][0] - cx, ez = FOUL[i + 1][1] - cz, dx = bx - ax, dz = bz - az, q = dx * ez - dz * ex;
    if (Math.abs(q) < 1e-9) continue;
    const t = ((cx - ax) * ez - (cz - az) * ex) / q, u = ((cx - ax) * dz - (cz - az) * dx) / q;
    if (u >= (i ? -1e-6 : -9) && u <= (i < FOUL.length - 2 ? 1 + 1e-6 : 9) && t > -0.2 && t < 1.4) s = -32 + t * 22;
  }
  return s;
};
/** Distance from home, in metres, at which a ball hit at this angle (radians right of centre field) meets the outfield wall, and the height of the wall there. */
export function fence(angle: number): { d: number; h: number; x: number; z: number } {
  const a = AIM + angle, dx = Math.sin(a), dz = -Math.cos(a);
  let best = { d: 120, h: 3.5, x: HOME.x + dx * 120, z: HOME.z + dz * 120 };
  for (let i = 0; i + 1 < FENCE.length; i++) {
    const [cx, cz, ch] = FENCE[i], ex = FENCE[i + 1][0] - cx, ez = FENCE[i + 1][1] - cz, q = dx * ez - dz * ex;
    if (Math.abs(q) < 1e-9) continue;
    const t = ((cx - HOME.x) * ez - (cz - HOME.z) * ex) / q, u = ((cx - HOME.x) * dz - (cz - HOME.z) * dx) / q;
    if (u >= 0 && u <= 1 && t > 0) { best = { d: t, h: ch + (FENCE[i + 1][2] - ch) * u, x: HOME.x + dx * t, z: HOME.z + dz * t }; break; }
  }
  return best;
}
