import { COAT, Model, type Ring, type V3 } from './rig';

export type V2 = [number, number];
/** One leg, for the walking code: joints and resting geometry. */
export interface Leg { j: [string, string, string]; hip: V2; knee: V2; ankle: V2; /** 1 if the middle joint points forward. */ bend: 1 | -1; fore: boolean; right: boolean }
/** What the motions need to know about a body. */
export interface Frame { legs: Leg[]; /** Height of the hips. */ tall: number; /** The point about which the body tilts. */ mid: V2; /** The front limbs are arms and never touch the ground. */ arms?: boolean }
export interface Breed { model: Model; frame: Frame }

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const sat = (v: number) => Math.min(1, Math.max(0, v));

/** Rows of x, y, half width, half height above and below, as rings in the middle plane. */
export const row = (r: number[][], k = 1, stout = 1) => r.map(([x, y, w, h, d]) => [x * k, y * k, 0, w * k * stout, h * k, (d ?? h) * k] as Ring);

/** Half the width of a head at a point, to set eyes on its surface. */
export function wide(rings: Ring[], x: number, y: number) {
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1], b = rings[i];
    if (x > b[0]) continue;
    const k = (x - a[0]) / (b[0] - a[0] || 1), dy = y - lerp(a[1], b[1], k), h = dy > 0 ? lerp(a[4], b[4], k) : lerp(a[5] ?? a[4], b[5] ?? b[4], k);
    return lerp(a[3], b[3], k) * Math.sqrt(Math.max(0, 1 - (dy / (h || 1)) ** 2));
  }
  return 0;
}

interface LegOpts { fore: boolean; bend: 1 | -1; hex: number; coat?: number; paint?: (x: number, y: number) => number; mark?: (x: number, y: number) => V2; foot: 'hoof' | 'paw' | 'none'; footHex?: number; footR?: number; sides?: number; name?: string }

/** Two-part leg with a foot, on both sides. `r` gives half width and half depth at the hip, the thigh, the joint, the shank and the ankle. */
export function legs(m: Model, F: Frame, hip: V2, knee: V2, ankle: V2, z: number, r: V2[], o: LegOpts, out = z) {
  m.pair((s, side) => {
    const n = `${o.name ?? (o.fore ? 'f' : 'h')}${side}`, j: [string, string, string] = [`${n}1`, `${n}2`, `${n}3`], zs = [z, lerp(z, out, 0.35), lerp(z, out, 0.7), lerp(z, out, 0.9), out].map((v) => v * s);
    m.joint(j[0], 'body', hip[0], hip[1], z * s).joint(j[1], j[0], knee[0], knee[1], zs[2]).joint(j[2], j[1], ankle[0], ankle[1], out * s);
    const at = (a: V2, b: V2): V2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], rings = [hip, at(hip, knee), knee, at(knee, ankle), ankle].map((p, i) => [p[0], p[1], zs[i], r[i][0], r[i][1]] as Ring);
    // The top starts deep inside the body, so the thigh grows out of it without an edge.
    rings.unshift([hip[0], hip[1] + r[0][1] * 0.95, z * s * 0.35, 0, 0], [hip[0], hip[1] + r[0][1] * 0.62, z * s * 0.62, r[0][0] * 0.72, r[0][1] * 0.72]);
    m.loft([[j[0], 3.55], [j[1], 4.45], [j[1], 5.6], [j[2], 6]], rings, o.sides ?? 8, o.hex, o.coat ?? COAT.FUR, { paint: o.paint, mark: o.mark });
    const [ax, ay] = ankle, f = o.footR ?? r[4][0] * 1.3, h = o.footHex ?? 0x2b2622, q = out * s;
    if (o.foot === 'hoof') m.loft(j[2], [[ax - f * 0.1, ay + 0.012, q, f * 0.8, f * 0.86], [ax + f * 0.25, 0, q, f, f * 1.18]], 8, h, COAT.PLAIN);
    if (o.foot === 'paw') m.loft(j[2], [[ax - f * 0.85, ay * 0.62, q, f * 0.5, f * 0.42], [ax - f * 0.2, ay * 0.62, q, f * 0.86, ay * 0.62], [ax + f * 0.8, ay * 0.5, q, f, ay * 0.5], [ax + f * 1.55, ay * 0.36, q, f * 0.8, ay * 0.36], [ax + f * 1.9, ay * 0.3, q, 0, 0]], o.sides ?? 8, h, o.coat ?? COAT.FUR);
    F.legs.push({ j, hip, knee, ankle, bend: o.bend, fore: o.fore, right: s > 0 });
  });
}

/** Pointed or round ears: cupped leaves with a lighter or darker inside. `face` turns the inside from forward (0) to sideways (1). */
export function ears(m: Model, joint: string, base: V3, tip: V3, half: number, hex: number, inner: number, round = 0.6, thick = 0.014, face = 0.3) {
  m.pair((s) => {
    const p = (k: number): V3 => [lerp(base[0], tip[0], k), lerp(base[1], tip[1], k), lerp(base[2], tip[2], k) * s];
    const R = ([[0, 0.55], [0.3, 1], [0.6, 0.72 + 0.25 * round], [0.86, 0.3 + 0.4 * round], [1, 0]] as V2[]).map(([k, w]) => [...p(k), half * w, w ? thick : 0] as Ring);
    m.loft(joint, R, 6, hex, COAT.FUR, { side: [face, 0, s * (1 - face * 0.4)], paint: (_x, _y, _z, nx, _ny, nz) => (nx * (1 - face) + nz * s * face * 0.6 > 0.22 ? inner : hex) });
  });
}

/** Tapering horn, tine or beak through points of x, y, z and radius. */
export const spike = (m: Model, joint: string, pts: [number, number, number, number][], hex: number, sides = 6, coat: number = COAT.PLAIN) => m.loft(joint, pts.map(([x, y, z, r]) => [x, y, z, r, r] as Ring), sides, hex, coat);
