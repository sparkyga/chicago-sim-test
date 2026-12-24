import * as THREE from 'three';
import { hat, type Scalp, SCALP } from '../../anim/wardrobe';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { dry } from './glass';

const { sin, cos, PI, max } = Math;
/** Kept in the save from the moment it comes out of the bottle. */
export const GIVEN = 'bottle:hat';
const LAKE = 0x2f6fa8, DEEP = 0x285f92, FAR = 0x3c80ba, STONE = 0x9ea4aa;

/** Knitted by somebody of nine and three quarters: the lake is blue, the gray stripe is Chicago, and neither is quite level. */
export function knit(S: Shape, on: Scalp) {
  const n = 40, turn = (PI * 2) / n;
  /** A point on the hat: around the head, up from its edge in degrees, and how far it stands off. */
  const at = (i: number, up: number, off: number) => { const a = i * turn, f = (up * PI) / 180, rib = 0.0035 * cos(i * PI) * max(0, 1 - up / 82), o = off + rib, s = sin(f) ** 3; return [on.x + cos(a) * cos(f) * (on.ahead + o) - 0.022 * s, on.y + sin(f) * (on.up + 0.026 + o * 0.5), sin(a) * cos(f) * (on.side + o) + 0.010 * s]; };
  const band = (rows: [number, number, number][], wave = 0) => { for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) { const [u0, o0, c] = rows[k], [u1, o1] = rows[k + 1], w = (j: number) => wave * sin(j * turn * 2 + 0.7) * (k ? 1 : 1); S.quad(at(i + 1, u0 + w(i + 1), o0), at(i, u0 + w(i), o0), at(i, u1 + w(i), o1), at(i + 1, u1 + w(i + 1), o1), c, M.FABRIC); } };
  band([[9, 0.006, LAKE], [26, 0.011, LAKE], [38, 0.012, STONE], [50, 0.012, FAR], [64, 0.011, FAR], [77, 0.009, FAR], [89, 0.006, FAR]], 1.6);
  // The edge is turned up, a little farther in front.
  band([[7, 0.007, DEEP], [8, 0.018, DEEP], [24, 0.020, DEEP], [25, 0.010, DEEP]], 0.9);
  const [x, y, z] = at(0, 89, 0.006); for (let i = 0; i < 13; i++) { const a = i * 2.4, v = 1 - (i / 12) * 1.7, r = Math.sqrt(max(0, 1 - v * v)) * 0.021; S.ball(x + cos(a) * r, y + 0.022 + v * 0.020, z + sin(a) * r, 0.0165, 0.0165, 0.0165, 5, i % 3 ? LAKE : FAR, M.FABRIC); }
  S.tube([[x - 0.02, y + 0.012, z + 0.014], [x - 0.046, y - 0.010, z + 0.024], [x - 0.056, y - 0.036, z + 0.027]], [0.0024, 0.0022, 0.0018], 4, LAKE); // an end she did not sew in
}

/** Into the Look tab, but not before it has come across. */
export const lakeHat = () => hat({ id: 'lake', name: 'Lake hat', color: LAKE, need: { count: GIVEN, text: 'Somebody over there is knitting it' } }, knit);

/** The same thing to hold: its edge is at the origin. */
export function loose() { const S = new Shape(); knit(S, SCALP.short); const m = solid(S); m.geometry.translate(-SCALP.short.x, -SCALP.short.y - 0.02, 0); m.name = 'bottle-hat'; const g = new THREE.Group(); g.name = 'bottle-hat'; g.add(m); return dry(g); }
