import type { Builder } from '../../game/builder';
import { TAU } from '../halls/form';

/** Elks National Memorial, measured from the laser scan: the middle of the rotunda, and the turn of its axis (east, leaning 1.65° north).
 *  Heights are metres above the lake, as in the world, so the builder's own y is 0. */
export const HALL = { x: 834.0, z: -1368.5, a: 0.0288 };
/** Heights: lower landing, upper terrace, floor inside, colonnade walk, colonnade cornice. */
export const Y = { land: 6.9, terrace: 8.6, floor: 8.7, walk: 16.9, eave: 29.25, eye: 39.6 };
/** Radii: inner wall, outer wall of the base, wall behind the columns, the columns, the skylight. */
export const R = { hall: 11.4, base: 16.2, drum: 13.5, cols: 15.35, eye: 2.8 };
/** Half width of the way in, and the bronze door in it. */
export const WAY = { half: 1.55, top: 14.5, door: 14.6, gap: 1.1, head: 12.0 };
/** Upper terrace ends and steps begin; bottom of those steps; edge of the landing; bottom of the front steps. */
export const ARC = { terrace: 19.6, steps: 24.5, land: 29.3, front: 32.3, open: 0.445 };
/** The two bronze elks lie in the line of the fence, one on each side of the gate: middle of the pedestal, half its size, its foot and top. */
export const ELK = { x: 32.2, z: 15.3, hx: 0.9, hz: 1.24, foot: 5.45, top: 7.2 };
/** The bronze door stands 0.7 m behind the face of the wall; its arch springs here. Its two leaves are folded back inside, up to WAY.door. */
export const GATE = { x: 15.6, spring: 12.95, out: 1.95 };

/** The hall inside, read off photographs taken from known spots, with the window plane at R.hall as the ruler. Radii: face and back of the
 *  lower wall, the columns on top of it, the wall behind them, the ring over them, the dome. Heights: ledge under the columns, foot of the
 *  arches, underside of the ring, middle of the dome. `a` is half an arch, `spot` where the lanterns hang. */
export const IN = { wall: 9.7, back: 11.25, cols: 10.47, up: 10.97, ring: 9.65, dome: 9.75, ledge: 16.62, spring: 12.82, a: 1.43, beam: 23.62, dy: 26.7, spot: 12.7 };
export const DEG = Math.PI / 180;
/** Eight arches and four niches, in degrees from the door (90 is south). The bays are not equal: three arches stand close together at the door and opposite it. */
export const ARCHES = [0, 37.5, 90, 142.5, 180, 217.5, 270, 322.5];
export const NICHES = { charity: 63.75, brothers: 116.25, fidelity: 243.75, justice: 296.25 };
/** Rows of coffers in the dome: degrees above its middle. */
export const ROWS = [-4.7, 11.7, 25.2, 37.9, 49, 58.8];
/** Small trees of many stems, two in front of the niches and two beside the steps: place, height, half width. One sees through them. */
export const AIRY = [[14.3, -28.4, 4.6, 3.2], [15.0, 28.0, 4.8, 3.3], [28.0, -16.6, 4.3, 3.0], [28.0, 16.6, 4.2, 3.0]];

const { cos, sin, asin, max, round } = Math;
/** Walls nobody sees through or walks through: a ring about the middle, whole or part. `gap` leaves a straight-sided way through at angle 0. */
export function ring(B: Builder, r0: number, r1: number, y0: number, y1: number, o: { t0?: number; t1?: number; gap?: number } = {}) {
  const { t0 = 0, t1 = TAU, gap = 0 } = o, n = max(2, round((t1 - t0) / 0.13));
  const arc = (r: number): [number, number][] => { const e = gap ? asin(gap / r) : 0, a = t0 + e, b = t1 - e; return Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [cos(t) * r, sin(t) * r]; }); };
  if (gap || t1 - t0 < TAU - 1e-6) { B.block([...arc(r1), ...arc(r0).reverse()], y0, y1); return; }
  B.block(arc(r1).slice(0, n), y0, y1);
  if (r0 > 0.01) B.solids.prisms[B.solids.prisms.length - 1].rings.push(new Float32Array(arc(r0).slice(0, n).flatMap(([x, z]) => { const [X, , Z] = B.world(x, 0, z); return [X, Z]; })));
}

/** Floor between two radii, level or sloping, to walk on. */
export function apron(B: Builder, r0: number, y0: number, r1: number, y1: number, t0 = 0, t1 = TAU, th = 0.25) {
  const n = max(1, round((t1 - t0) / 0.2));
  for (let i = 0; i < n; i++) {
    const a = t0 + ((t1 - t0) * i) / n, b = t0 + ((t1 - t0) * (i + 1)) / n, w = (r: number, t: number, y: number) => B.world(cos(t) * r, y, sin(t) * r);
    if (r0 < 0.01) B.floors.tri3(w(0, 0, y0), w(r1, a, y1), w(r1, b, y1), th); else B.floors.quad(w(r0, a, y0), w(r1, a, y1), w(r1, b, y1), w(r0, b, y0), th);
  }
}
