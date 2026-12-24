import { skeleton, type LegPlan, type Skeleton } from '../../anim/skeleton';
import type { Trunk } from '../../anim/rope';
import { COAT, Model, type Ring, type V3 } from './rig';

export type V2 = [number, number];
/** What the motions need to know about a body. */
export interface Frame { legs: LegPlan[]; /** Height of the hips. */ tall: number; /** The point about which the body tilts. */ mid: V2; /** The front limbs are arms and never touch the ground. */ arms?: boolean; /** What the neck of a bird must not go through, and how thick it is. */ trunk?: Trunk; thick?: number[] }
export interface Breed { model: Model; frame: Frame; /** Its bones, once they are worked out. */ bones?: Skeleton }
/** The bones of something on four legs. The skin is hung on them the first time. */
export const boned = (b: Breed) => (b.bones ??= skeleton(b.model, b.frame.legs));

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

interface LegOpts { fore: boolean; hex: number; coat?: number; paint?: (x: number, y: number) => number; mark?: (x: number, y: number) => V2; foot: 'hoof' | 'paw' | 'none'; footHex?: number; footR?: number; sides?: number;
  /** What the middle point is. toes: the wrist or the hock of an animal that goes on its toes or hooves; paw: the elbow of one with paws, or its hock; sole: elbow or knee of one that sets down the whole foot; bird: the ankle. */ as?: 'toes' | 'paw' | 'sole' | 'bird';
  /** Knee of the hind leg, forward and up from the hip, in hip heights, where the usual place will not do. */ knee?: V2; toe?: number; /** Hands: how far below the wrist they end. */ hand?: number }

/** A leg with all its joints and a foot, on both sides, drawn from three points: hip or shoulder, the joint one sees, and the ankle just above the foot. The elbow
 *  or knee that is hidden in the flank gets its place from them. `r` gives half width and half depth at the hip, the thigh, the joint, the shank and the ankle. */
export function legs(m: Model, F: Frame, hip: V2, knee: V2, ankle: V2, z: number, r: V2[], o: LegOpts, out = z) {
  const T = F.tall, as = o.as ?? (o.foot === 'hoof' ? 'toes' : 'paw'), [hx, hy] = hip, q = (a: V2, b: V2, k: number): V2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], mid = (a: number, b: number, k = 0.5, f = 1): V2 => [lerp(r[a][0], r[b][0], k) * f, lerp(r[a][1], r[b][1], k) * f];
  /** Blade or hip bone, shoulder or hip, elbow or knee, wrist or hock, fetlock; and how thick it is there and halfway between. */
  let p: V2[], w: V2[], bend: 1 | -1 = o.fore ? -1 : 1, cannon = true;
  if (as === 'toes' && o.fore) { p = [[hx - 0.10 * T, hy + 0.30 * T], [hx + 0.09 * T, hy + 0.02 * T], [hx - 0.045 * T, hy - 0.17 * T], knee, ankle]; w = [r[0], mid(0, 1), mid(0, 1, 0.75, 0.95), mid(1, 2, 0.45), r[2], r[3], r[4]]; } else if (as === 'toes') { const k: V2 = [hx + (o.knee?.[0] ?? 0.12) * T, hy - (o.knee?.[1] ?? 0.22) * T]; p = [hip, hip, k, knee, ankle]; w = [r[0], mid(0, 1, 0.35), mid(0, 1, 0.75, 1.08), mid(1, 2, 0.42, 1.02), r[2], r[3], r[4]]; } else if (as === 'paw' && o.fore) { p = [[hx - 0.10 * T, hy + 0.17 * T], hip, knee, [ankle[0] - 0.02 * T, ankle[1] + 0.10 * T], ankle]; w = [r[0], r[1], mid(1, 2, 0.6), mid(2, 3, 0.4), mid(3, 4, 0.5, 1.02), mid(3, 4), r[4]]; } else if (as === 'paw') { const k: V2 = [hx + (o.knee?.[0] ?? 0.10) * T, hy - (o.knee?.[1] ?? 0.30) * T]; p = [hip, hip, k, knee, ankle]; w = [r[0], mid(0, 1, 0.45), mid(0, 1, 0.9), mid(1, 2, 0.5, 0.9), r[2], r[3], r[4]]; } else if (as === 'bird') { p = [hip, hip, knee, ankle, ankle]; w = [r[0], r[1], r[2], r[3], r[4], r[4], r[4]]; bend = -1; cannon = false; } else { const k: V2 = o.fore ? knee : [hx + (o.knee?.[0] ?? knee[0] - hx) * (o.knee ? T : 1), o.knee ? hy - o.knee[1] * T : knee[1]]; p = [[hx - 0.08 * T, hy + 0.16 * T], hip, k, ankle, ankle]; w = [r[0], r[1], r[2], r[3], r[4], r[4], r[4]]; cannon = false; }
  m.pair((s, side) => {
    const n = `${o.fore ? 'f' : 'h'}${side}`, H = p[1][1] - ankle[1] || 1, zed = (y: number) => lerp(out, z, sat((y - ankle[1]) / H)) * s, P = p.map(([x, y], i) => [x, y, i ? zed(y) : z * s * 0.8] as V3), j = [0, 1, 2, 3, 4].map((i) => `${n}${i}`);
    m.joint(j[0], 'body', ...P[0]).joint(j[1], j[0], ...P[1]).joint(j[2], j[1], ...P[2]).joint(j[3], j[2], ...P[3]).joint(j[4], j[3], ...P[4]);
    // The top starts deep inside the body and moves with it, so the thigh grows out of it without an edge.
    const at = (a: V2, e: number): Ring => [a[0], a[1], zed(a[1]), w[e][0], w[e][1]], R: Ring[] = [[hip[0], hip[1] + r[0][1] * 0.95, z * s * 0.35, 0, 0], [hip[0], hip[1] + r[0][1] * 0.62, z * s * 0.62, r[0][0] * 0.72, r[0][1] * 0.72], [hip[0], hip[1], z * s, r[0][0], r[0][1]]];
    if (!(o.fore && as === 'toes')) R.push(at(q(p[1], p[2], 0.55), 1)); // the short upper arm of hoofed animals is hidden in the shoulder
    R.push(at(p[2], 2), at(q(p[2], p[3], 0.5), 3), at(p[3], 4));
    if (cannon) R.push(at(q(p[3], p[4], 0.5), 5), at(p[4], 6));
    const e = R.length - (cannon ? 5 : 3);
    m.loft(cannon ? [[j[0], o.fore ? 1.6 : 0.6], [j[1], o.fore ? 2.9 : 2.7], [j[1], e - 0.6], [j[2], e + 0.6], [j[2], e + 1.6], [j[3], e + 2.4], [j[3], e + 3.45], [j[4], e + 4]] : [[j[0], o.fore ? 1.6 : 0.6], [j[1], o.fore ? 2.9 : 2.7], [j[1], e - 0.6], [j[2], e + 0.6], [j[2], e + 1.45], [j[4], e + 2]], R, o.sides ?? 8, o.hex, o.coat ?? COAT.FUR, { paint: o.paint, mark: o.mark });
    const [ax, ay] = ankle, f = o.footR ?? r[4][0] * 1.3, h = o.footHex ?? 0x2b2622, zo = out * s;
    if (o.foot === 'hoof') m.loft(j[4], [[ax - f * 0.1, ay + 0.012, zo, f * 0.8, f * 0.86], [ax + f * 0.25, 0, zo, f, f * 1.18]], 8, h, COAT.PLAIN);
    if (o.foot === 'paw') m.loft(j[4], [[ax - f * 0.85, ay * 0.62, zo, f * 0.5, f * 0.42], [ax - f * 0.2, ay * 0.62, zo, f * 0.86, ay * 0.62], [ax + f * 0.8, ay * 0.5, zo, f, ay * 0.5], [ax + f * 1.55, ay * 0.36, zo, f * 0.8, ay * 0.36], [ax + f * 1.9, ay * 0.3, zo, 0, 0]], o.sides ?? 8, h, o.coat ?? COAT.FUR);
    F.legs.push({ side, fore: o.fore, p: P, sole: [ax + (o.toe ?? (o.foot === 'hoof' ? f * 1.1 : f * 1.15)), o.hand === undefined ? 0 : ay - o.hand, zo], knee: bend, cannon });
  });
}

/** Pointed or round ears: cupped leaves with a lighter or darker inside. `face` turns the inside from forward (0) to sideways (1). */
export function ears(m: Model, joint: string, base: V3, tip: V3, half: number, hex: number, inner: number, round = 0.6, thick = 0.014, face = 0.3) {
  m.pair((s, side) => {
    m.joint(`e${side}`, joint, base[0], base[1], base[2] * s);
    const p = (k: number): V3 => [lerp(base[0], tip[0], k), lerp(base[1], tip[1], k), lerp(base[2], tip[2], k) * s];
    const R = ([[0, 0.55], [0.3, 1], [0.6, 0.72 + 0.25 * round], [0.86, 0.3 + 0.4 * round], [1, 0]] as V2[]).map(([k, w]) => [...p(k), half * w, w ? thick : 0] as Ring);
    m.loft(`e${side}`, R, 6, hex, COAT.FUR, { side: [face, 0, s * (1 - face * 0.4)], paint: (_x, _y, _z, nx, _ny, nz) => (nx * (1 - face) + nz * s * face * 0.6 > 0.22 ? inner : hex) });
  });
}

/** Tapering horn, tine or beak through points of x, y, z and radius. */
export const spike = (m: Model, joint: string, pts: [number, number, number, number][], hex: number, sides = 6, coat: number = COAT.PLAIN) => m.loft(joint, pts.map(([x, y, z, r]) => [x, y, z, r, r] as Ring), sides, hex, coat);
