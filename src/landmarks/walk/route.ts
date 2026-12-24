/** The way: 300 m along the east side of Southport Avenue, from the light at Addison Street to the Music Box. `S` counts metres north, so it is simply -z. */
import type { Game } from '../../game/game';
import { builder } from '../musicbox/plan';

/** Outermost line of the fronts: from S and x to S and x. The suite holds it against the solid walls. Between them there is nothing. */
export const FRONTS: readonly (readonly [number, number, number, number])[] = [
  [3019.5, -1149.78, 3044.87, -1150.27], [3100.8, -1152.02, 3158.6, -1153.22], [3159.3, -1153.25, 3166.6, -1153.32], [3166.6, -1153.82, 3174.4, -1153.82], [3174.4, -1153.52, 3181.3, -1153.62], [3183.4, -1153.42, 3196.9, -1153.72],
  [3221.6, -1155.0, 3222.8, -1155.05], [3222.8, -1155.75, 3226.3, -1155.75], [3226.3, -1154.8, 3231.4, -1154.8], [3231.4, -1154.72, 3246.3, -1154.88], [3246.3, -1154.88, 3261.2, -1155.05], [3261.2, -1154.55, 3312.6, -1155.76],
];
/** What stands out from them, as drawn: from S to S, metres. A dentist with a front like a box, the board and the door of the bar, a bulkhead under the shop windows. */
const BUMPS = [[3135.7, 3145.7, 0.5], [3145.7, 3150.6, 0.14], [3258.9, 3259.9, 0.06], [3261.5, 3312.8, 0.2]] as const;
/** Where he stops or starts: the ends of the walls, and everything that happens on the way. */
export const AT = {
  sign: 3028.2, edge: 3044.2, blue: [-1148.6, -3071.4] as const, wall: 3101, rest: 3106.6, chase: 3109, door: 3146.2, jump: 3146.5, ledge: [3146.95, 3150.35] as const, R: 3147.52, A: 3148.62, B: 3149.72, high: 0.72,
  gap: [3181.4, 3183.3] as const, corner: 3196.5, curb: 3203.2, over: 3221.8, daisy: 3283.3, turn: 3312.6, light: [-1161.4, -3006.6] as const,
  /** In the frame of the Music Box: the panelled wall, the two doors, the velvet. */
  panel: 0.3, him: 14.9, her: 15.88, stop: 13.7, velvet: 16.5,
} as const;
/** Metres he floats in front of the walls. Sills and frames stand out a little. */
export const OUT = 0.09;

/** x of the bare wall at S, or 0 where there is none. */
export const wall = (S: number) => { let x = 0; for (const [a, p, b, q] of FRONTS) if (S >= a - 0.001 && S <= b + 0.001) x = Math.min(x, p + ((q - p) * (S - a)) / (b - a)); return x; };
const at = (S: number) => { let x = wall(S); if (x) for (const [a, b, d] of BUMPS) if (S >= a && S <= b) x -= d; return x; };
/** x of the wall at S, bent softly around what stands out. Past the end of a wall it goes on as it was. */
export function face(S: number) {
  let x = 0; for (const d of [-0.3, -0.15, 0, 0.15, 0.3]) x = Math.min(x, at(S + d));
  if (x) return x;
  let best = 1e9; for (const [a, p, b, q] of FRONTS) { if (Math.abs(S - a) < best) { best = Math.abs(S - a); x = p; } if (Math.abs(S - b) < best) { best = Math.abs(S - b); x = q; } }
  return x;
}
/** Height of the baseline he walks on. */
export class Base {
  private kept = new Map<number, number>();
  constructor(private g: Game) {}
  clear() { this.kept.clear(); }
  private one(i: number) {
    let y = this.kept.get(i); if (y !== undefined) return y;
    let s = 0; for (const d of [-1.5, 0, 1.5]) s += this.g.world.surface(face(i + d) - 0.9, -(i + d)).y;
    y = s / 3 + 0.13; if (this.g.world.isReady(face(i), -i, 4)) this.kept.set(i, y); return y;
  }
  at(S: number) { const i = Math.floor(S), k = S - i; return this.one(i) * (1 - k) + this.one(i + 1) * k; }
}

const B0 = builder();
/** Where he and others are drawn. On the wall of the street, free on the ground (or on the way between the two), or on the panels of the lobby. */
export class Place {
  mode: 'wall' | 'free' | 'room' = 'wall';
  /** Added to the metres he has walked to get S, or x in the lobby. */
  off = 0;
  /** Free: where the feet are, which way the picture walks (0 north, positive to the left), how far it has come down from the wall (0 to 1), how long it is drawn on the ground. */
  x = 0; z = 0; th = 0; fold = 1; long = 1.55; y = 0; /** Which way his head lies, counted from the way he walks, to the right. Not always square: he is slanted like a long shadow, and his feet stay where they stand all the same. */ up = Math.PI / 2;
  constructor(private g: Game, private base: Base) {}
  private was = NaN; private wx = 0; private wy = 0;
  /** The world point `h` along and `v` up from somebody who has walked `s`. */
  put(s: number, h: number, v: number, o: number[]) {
    if (this.mode === 'wall') { const S = s + this.off + h; if (S !== this.was) { this.was = S; this.wx = face(S) - OUT; this.wy = this.base.at(S); } o[0] = this.wx; o[1] = this.wy + v; o[2] = -S; return; } // a sheet asks column by column
    if (this.mode === 'room') { const [x, y, z] = B0.world(s + this.off + h, v, AT.panel + 0.14); o[0] = x; o[1] = y; o[2] = z; return; }
    const a = this.fold * Math.PI / 2, c = Math.cos(a), n = Math.sin(a), ux = -Math.sin(this.th), uz = -Math.cos(this.th), r = v * n * (1 + (this.long - 1) * this.fold), ca = Math.cos(this.up), sa = Math.sin(this.up), rx = ux * ca - uz * sa, rz = uz * ca + ux * sa;
    o[0] = this.x + ux * h + rx * r; o[2] = this.z + uz * h + rz * r;
    const w = this.g.world, q = w.surface(o[0], o[2]).y + w.snow(o[0], o[2]) + 0.045; o[1] = this.fold >= 1 ? q : Math.max(q, this.y + v * c);
  }
  /** Walked `d` along. */
  move(d: number) { this.x -= Math.sin(this.th) * d; this.z -= Math.cos(this.th) * d; }
}
/** Where the ground is lit by the flashlight, or by the lamp of what one rides: the point he wants to stand in. */
export function spot(g: Game, p: { x: number; y: number; z: number; w: number }, q: { x: number; y: number; z: number }): [number, number] | null {
  if (p.w <= 0) return null;
  const flat = Math.hypot(q.x, q.z) || 1e-3, down = Math.max(0.2, -q.y / flat), high = p.y - g.world.surface(p.x, p.z).y; // held level, the lower half of the cone still reaches the ground
  if (q.y / flat > 0.3) return null;
  const d = Math.max(1.5, Math.min(7.5, high / down));
  return [p.x + (q.x / flat) * d, p.z + (q.z / flat) * d];
}
