/** Nine holes by nine artists, for the studios in the Flat Iron. Geometry only, in the form of src/landmarks/lawn/course.ts, so that `putt.ts` and the bots can play it.
 *  Every hole has its own frame in metres: x along the lane from the tee, z to the right, y up. `x`, `z`, `a` place it in the room (see the brief). Played by bots: bots.mts. */
import { arc, kerb, smooth, type P2, type Seg } from '../../../src/landmarks/lawn/putt';
import type { Hole, Kerb, Patch } from '../../../src/landmarks/lawn/course';

const { sin, cos, PI, abs, hypot, max, min } = Math, TAU = PI * 2;
const rect = (x0: number, x1: number, z0: number, z1: number, nu: number, nv: number): Patch => ({ nu, nv, at: (u, v) => [x0 + (x1 - x0) * u, z0 + (z1 - z0) * v] });
const ringPatch = (cx: number, cz: number, r0: number, r1: number, nu: number, nv: number): Patch => ({ nu, nv, at: (u, v) => { const a = TAU * u, r = r0 + (r1 - r0) * v; return [cx + cos(a) * r, cz + sin(a) * r]; } });
const box = (x0: number, x1: number, hw: number): P2[] => [[x0, -hw], [x1, -hw], [x1, hw], [x0, hw]];
const line = (ax: number, az: number, bx: number, bz: number, e = 0.55, y?: number): Seg => ({ ax, az, bx, bz, e, y });
type Draft = Omit<Hole, 'walls' | 'x' | 'z' | 'a'> & { more?: Seg[] };
const make = ({ more = [], ...h }: Draft): Hole => ({ ...h, x: 0, z: 0, a: 0, walls: [...h.kerbs.flatMap((k: Kerb) => kerb(k.p, k.e ?? 0.62, k.loop).map((s) => (k.top ? { ...s, y: 9 } : s))), ...more] });
const inBox = (x: number, z: number, x0: number, x1: number, hw: number) => x > x0 - 0.001 && x < x1 + 0.001 && abs(z) < hw + 0.001;

/** 1 "Untitled": nothing on it, but it leans to the right and then to the left. */
export const untitled = make({ id: 11, name: 'Untitled', par: 2, hw: 0.95, tee: [0, 0], cup: [8.1, 0.25],
  h: (x, z) => (!inBox(x, z, -0.6, 9.4, 0.95) ? null : 0.06 - 0.055 * z * sin(((x - 0.8) / 6.4) * TAU) * smooth(0.8, 1.4, x) * (1 - smooth(6.6, 7.2, x))),
  patches: [rect(-0.6, 9.4, -0.95, 0.95, 40, 6)], kerbs: [{ p: box(-0.6, 9.4, 0.95), loop: true }], path: [[0, 0], [8.1, 0.25]] });

/** 2 "Large red bird": four steel legs of a stabile stand on the lane, the cup is under its tail. */
export const LEGS: [number, number, number][] = [[3.5, -0.34, 0.1], [3.9, 0.42, 0.1], [5.7, 0.16, 0.13], [6.3, -0.5, 0.1]];
export const bird = make({ id: 12, name: 'Large red bird', par: 3, hw: 0.95, tee: [0, 0], cup: [7.6, 0.3], h: (x, z) => (inBox(x, z, -0.6, 8.8, 0.95) ? 0 : null),
  patches: [rect(-0.6, 8.8, -0.95, 0.95, 10, 3)], kerbs: [{ p: box(-0.6, 8.8, 0.95), loop: true }], discs: LEGS.map(([x, z, r]) => ({ x, z, r, e: 0.7 })), path: [[0, 0], [3.7, 0.02], [5.2, -0.3], [7.6, 0.3]] });

/** 3 "Do not walk": neon gates that are only there while they are lit. Each closes one half of the lane. */
export const GATES = { x: [3.4, 6.0], on: 1.9, period: 3.8 };
/** Side that is lit at the time t: -1 left, 1 right. */
export const lit = (i: number, t: number) => ((((t + i * 0.95) % GATES.period) + GATES.period) % GATES.period < GATES.on ? -1 : 1) * (i % 2 ? -1 : 1);
export const neon = make({ id: 13, name: 'Do not walk', par: 3, hw: 0.8, tee: [0, 0], cup: [8.3, -0.2], h: (x, z) => (inBox(x, z, -0.6, 9.4, 0.8) ? 0 : null),
  patches: [rect(-0.6, 9.4, -0.8, 0.8, 11, 3)], kerbs: [{ p: box(-0.6, 9.4, 0.8), loop: true }], path: [[0, 0], [8.3, -0.2]],
  moving: (t) => GATES.x.map((x, i) => (lit(i, t) < 0 ? line(x, -0.8, x, 0.02, 0.5, 9) : line(x, -0.02, x, 0.8, 0.5, 9))) });

/** 4 "Diner, late": in at the door, out at the kitchen. Beside the door there is only glass. */
export const DINER = { x0: 4.2, x1: 6.0, door: 0.17, z: 0.34 };
export const diner = make({ id: 14, name: 'Diner, late', par: 3, hw: 0.95, tee: [0, 0], cup: [7.7, -0.55], h: (x, z) => (inBox(x, z, -0.6, 8.8, 0.95) ? 0.10 * smooth(1.6, 3.4, x) * (1 - smooth(6.0, 7.0, x)) : null),
  patches: [rect(-0.6, DINER.x0, -0.95, 0.95, 14, 3), rect(DINER.x1, 8.8, -0.95, 0.95, 10, 3)], kerbs: [{ p: box(-0.6, 8.8, 0.95), loop: true }],
  pipes: [{ x: DINER.x0, z: DINER.z, w: DINER.door, out: [DINER.x1 + 0.04, -0.4], dir: -0.06, len: 2.2 }], path: [[0, 0], [DINER.x0, DINER.z], [DINER.x1, -0.4], [7.7, -0.55]],
  more: [line(DINER.x0, -0.95, DINER.x0, DINER.z - DINER.door, 0.55, 9), line(DINER.x0, DINER.z + DINER.door, DINER.x0, 0.95, 0.55, 9), line(DINER.x1, -0.95, DINER.x1, 0.95, 0.5, 9)] });

/** 5 "Two people and a fork": between the tines there are three ways. The narrow one in the middle is a groove that runs into the cup. */
export const FORK = { x0: 4.0, x1: 5.6, z: [-0.62, -0.13, 0.13, 0.62], r: 0.035 };
export const fork = make({ id: 15, name: 'Two people and a fork', par: 3, hw: 0.95, tee: [0, 0], cup: [7.4, 0],
  h: (x, z) => (!inBox(x, z, -0.6, 8.6, 0.95) ? null : 0.07 - (x > FORK.x0 - 0.4 ? 0.05 * (1 - smooth(0.0, 0.13, abs(z))) * smooth(FORK.x0 - 0.4, FORK.x0 + 0.3, x) * (1 - smooth(7.0, 7.4, x)) : 0) + 0.05 * smooth(0.13, 0.95, abs(z)) * smooth(5.4, 6.2, x) * 0),
  patches: [rect(-0.6, 8.6, -0.95, 0.95, 38, 24)], kerbs: [{ p: box(-0.6, 8.6, 0.95), loop: true }], path: [[0, 0], [FORK.x0, 0], [7.4, 0]],
  more: FORK.z.flatMap((z) => [line(FORK.x0, z - FORK.r, FORK.x1, z - FORK.r, 0.5, 9), line(FORK.x0, z + FORK.r, FORK.x1, z + FORK.r, 0.5, 9), line(FORK.x0, z - FORK.r, FORK.x0, z + FORK.r, 0.5, 9), line(FORK.x1, z - FORK.r, FORK.x1, z + FORK.r, 0.5, 9)]) });

/** 6 "A Sunday in dots": bumpers, each a dot of the picture on the floor. */
export const DOTS: [number, number][] = [[3.4, -0.62], [3.4, 0.62], [4.0, 0.0], [4.6, -0.74], [4.6, 0.74], [5.1, -0.3], [5.1, 0.36], [5.9, 0.02], [6.4, -0.6], [6.4, 0.66], [7.7, 0.0]];
export const sunday = make({ id: 16, name: 'A Sunday in dots', par: 3, hw: 1.15, tee: [0, 0], cup: [7.0, 0.05], h: (x, z) => (inBox(x, z, -0.6, 8.4, 1.15) ? 0 : null),
  patches: [rect(-0.6, 8.4, -1.15, 1.15, 10, 3)], kerbs: [{ p: box(-0.6, 8.4, 1.15), loop: true }], discs: DOTS.map(([x, z]) => ({ x, z, r: 0.09, e: 0.92 })), path: [[0, 0], [3.0, 0.3], [7.0, 0.05]] });

/** 7 "Mobile": two plates hang into the lane and swing across it. */
export const PLATES = [{ x: 3.4, w: 0.28, s: 4.8, p: 0 }, { x: 5.9, w: 0.24, s: 3.8, p: 1.6 }];
export const plateAt = (i: number, t: number) => 0.56 * sin((t / PLATES[i].s) * TAU + PLATES[i].p);
export const mobile = make({ id: 17, name: 'Mobile', par: 3, hw: 0.95, tee: [0, 0], cup: [8.2, 0.35], h: (x, z) => (inBox(x, z, -0.6, 9.3, 0.95) ? 0 : null),
  patches: [rect(-0.6, 9.3, -0.95, 0.95, 11, 3)], kerbs: [{ p: box(-0.6, 9.3, 0.95), loop: true }], path: [[0, 0], [8.2, 0.35]],
  moving: (t) => PLATES.map((p, i) => ({ ...line(p.x, plateAt(i, t) - p.w, p.x, plateAt(i, t) + p.w, 0.5, 9), vz: ((0.56 * TAU) / p.s) * cos((t / p.s) * TAU + p.p) })) });

/** 8 "The lake, from memory": the floor is a slow wave that runs toward the cup. A ball can ride it. */
export const WAVE = { x0: 2.2, x1: 7.2, high: 0.075, long: 1.9, speed: 0.72 };
export const lake = make({ id: 18, name: 'The lake, from memory', par: 2, hw: 0.95, tee: [0, 0], cup: [8.4, 0],
  h: (x, z, t) => (!inBox(x, z, -0.6, 9.6, 0.95) ? null : x < WAVE.x0 || x > WAVE.x1 ? 0.06 : 0.06 + WAVE.high * sin(((x - WAVE.speed * t) / WAVE.long) * TAU) * smooth(WAVE.x0, WAVE.x0 + 1, x) * (1 - smooth(WAVE.x1 - 1, WAVE.x1, x))),
  patches: [rect(-0.6, WAVE.x0, -0.95, 0.95, 4, 2), rect(WAVE.x0, WAVE.x1, -0.95, 0.95, 50, 2), rect(WAVE.x1, 9.6, -0.95, 0.95, 4, 2)], kerbs: [{ p: box(-0.6, 9.6, 0.95), loop: true }], path: [[0, 0], [8.4, 0]] });

/** 9 "Gift shop": up the ramp, over the gap, into the bowl. Everything ends here.
 *  The bowl is flat enough that a ball can lie still in it, and the cup is not in its middle: as a funnel it was an ace every time. */
export const SHOP = { lip: 4.2, high: 0.25, bowl: 6.1, r: 1.45, deep: 0.09, cup: [6.4, 0.25] as P2 };
export const shop = make({ id: 19, name: 'Gift shop', par: 2, hw: 0.7, tee: [0, 0], cup: SHOP.cup,
  h: (x, z) => { const r = hypot(x - SHOP.bowl, z); if (r <= SHOP.r + 0.001) return 0.12 - SHOP.deep * (1 - max(r, 0.05) / SHOP.r); return x > SHOP.lip || x < -0.601 || abs(z) > 0.701 ? null : SHOP.high * smooth(1.8, 4.6, x); },
  patches: [rect(-0.6, SHOP.lip, -0.7, 0.7, 20, 3), ringPatch(SHOP.bowl, 0, 0.02, SHOP.r, 32, 6)],
  kerbs: [{ p: [[SHOP.lip, 0.7], [-0.6, 0.7], [-0.6, -0.7], [SHOP.lip, -0.7]] }, { p: arc(SHOP.bowl, 0, SHOP.r, PI + 0.5, 3 * PI - 0.5, 32), kind: 'crust', top: 0.5, e: 0.35 }], path: [[0, 0], [SHOP.lip, 0], SHOP.cup] });

export const ART: Hole[] = [untitled, bird, neon, diner, fork, sunday, mobile, lake, shop];
export const ART_PAR = ART.reduce((n, h) => n + h.par, 0);

/** Deep dish on the Diversey course has the same fault (practised players ace it 85 to 100 %). The pan for V2: slope 5 % in place of 14, cup 39 cm off the middle. */
export const deepDish = (old: Hole): Hole => { const X = 6.45, R = 1.75, rim = 0.21, cup: P2 = [X + 0.3, 0.25]; return { ...old, cup, h: (x, z, t) => { const r = hypot(x - X, z); return r <= R + 0.001 ? rim - 0.09 * (1 - max(r, 0.05) / R) : old.h(x, z, t); }, path: [[0, 0], [4.8, 0], cup] }; };
