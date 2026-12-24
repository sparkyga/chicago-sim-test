import { hull } from '../../anim/fowl';
import type { Trunk } from '../../anim/rope';
import { skeleton, type LegPlan, type Skeleton } from '../../anim/skeleton';
import { COAT, Model, type Ring, type Skin, type V3 } from './rig';
import { weld, type Row, type Weld } from './trunk';

export type V2 = [number, number];
/** What the motions need to know about a body. */
export interface Frame { legs: LegPlan[]; /** Height of the hips. */ tall: number; /** The point about which the body tilts. */ mid: V2; /** The front limbs are arms and never touch the ground. */ arms?: boolean; /** What the neck must not go through, and how thick it is. */ trunk?: Trunk; thick?: number[]; /** Rings of the trunk, from the rump to the skull. */ hide?: Ring[] }
export interface Breed { model: Model; frame: Frame; /** Its bones, once they are worked out. */ bones?: Skeleton }
/** The bones of something on four legs. The skin is hung on them the first time. */
export const boned = (b: Breed) => (b.bones ??= (nestle(b.model, b.frame.hide), skeleton(b.model, b.frame.legs, { trunk: b.frame.trunk, thick: b.frame.thick })));

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const sat = (v: number) => Math.min(1, Math.max(0, v));

/** Rows of x, y, half width, half height above and below, as rings in the middle plane. */
export const row = (r: readonly (readonly number[])[], k = 1, stout = 1) => r.map(([x, y, w, h, d]) => [x * k, y * k, 0, w * k * stout, h * k, (d ?? h) * k] as Ring);
/** The same rows, larger or smaller, still as rows. */
export const sized = (r: readonly (readonly number[])[], k = 1, stout = 1) => r.map(([x, y, w, h, d]) => [x * k, y * k, w * k * stout, h * k, (d ?? h) * k] as Row);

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

/** How a piece of the hide looks. */
export interface Coat { hex?: number; coat?: number; paint?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number; mark?: (x: number, y: number) => V2 }
/** Rump, back, chest and neck in one skin, with a joint for every ring of the neck. `edge` is the ring of the neck where its own coat begins, if it has one.
 *  Gives what hangs along the neck, such as a mane or a beard, its hold: `on` takes the points where its rings sit. */
export function hide(m: Model, F: Frame, body: Row[], neck: Row[], o: Weld & { sides: number; body: Coat; neck?: Coat; edge?: number }) {
  const T = weld(body, neck, o), R = T.rings, N = R.length - 1, at = T.first + (o.edge ?? 1), name = (i: number) => (i < T.first ? 'body' : i < N ? `n${i - T.first}` : 'head');
  if (m.id.body === undefined) m.joint('body', 'root', ...F.mid);
  for (let i = 0; i < o.n; i++) m.joint(`n${i}`, i ? `n${i - 1}` : 'body', ...T.joints[i]);
  m.joint('head', `n${o.n - 1}`, ...o.head);
  const skin: Skin = R.map((_, i) => [name(i), i]), put = (c: Coat, only: [number, number]) => m.loft(skin, R, o.sides, c.hex ?? 0xffffff, c.coat ?? COAT.FUR, { only, paint: c.paint, mark: c.mark });
  if (o.neck) { put(o.body, [0, at]); put({ ...o.body, ...o.neck }, [at, N]); } else put(o.body, [0, N]);
  F.hide = R; F.trunk ??= hull(body[Math.max(1, o.keep - 3)], body[o.keep]); F.thick = R.slice(T.first).map((r) => (r[3] + r[4] + r[5]!) / 3);
  const line: V2[] = [[R[T.first - 1][0], R[T.first - 1][1]], ...T.joints], far = (i: number) => (i < 0 ? 'body' : i >= o.n ? 'head' : `n${i}`);
  /** How far along the neck a point is, in joints: 0 is the first, below it the body. */
  const station = ([x, y]: V2) => { let best = 0, bd = 1e9; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], ex = b[0] - a[0], ey = b[1] - a[1]; let t = ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1); if (i > 1) t = Math.max(0, t); if (i < line.length - 1) t = Math.min(1, t); const d = Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t); if (d < bd - 1e-9) { bd = d; best = i - 2 + t; } } return best; };
  const on = (pts: readonly (readonly number[])[]): Skin => {
    const s = pts.map((p) => station([p[0], p[1]])), out: [string, number][] = []; for (let i = 1; i < s.length; i++) s[i] = Math.max(s[i], s[i - 1] + 1e-4);
    for (let j = Math.floor(s[0]); j <= Math.ceil(s[s.length - 1]); j++) { let i = 1; while (i < s.length - 1 && s[i] < j) i++; out.push([far(j), i - 1 + (j - s[i - 1]) / (s[i] - s[i - 1])]); }
    return out;
  };
  return { joints: T.joints, on, rings: R };
}
/** Where a leg grows out of the trunk its surface takes over the light of the trunk's, so that no edge shows. */
function nestle(m: Model, R: Ring[] | undefined) {
  if (!R) return;
  const limb = new Set(Object.keys(m.id).filter((n) => /^[fh][rl][0-6]$/.test(n)).map((n) => m.id[n])), up = R.map((_, i): V2 => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  for (let v = 0; v < m.v; v++) {
    if (!limb.has(m.rig[v * 3])) continue;
    const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2]; let bd = 1e9, i0 = 1, u = 0;
    for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], ex = b[0] - a[0], ey = b[1] - a[1], t = sat(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)), d = Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t); if (d < bd) { bd = d; i0 = i; u = t; } }
    const a = R[i0 - 1], b = R[i0], tx = lerp(up[i0 - 1][0], up[i0][0], u), ty = lerp(up[i0 - 1][1], up[i0][1], u), h = (x - lerp(a[0], b[0], u)) * tx + (y - lerp(a[1], b[1], u)) * ty, H = (h > 0 ? lerp(a[4], b[4], u) : lerp(a[5] ?? a[4], b[5] ?? b[4], u)) || 1e-3, W = lerp(a[3], b[3], u) || 1e-3, r = Math.hypot(z / W, h / H);
    const k = 1 - sat((r - 1) / 0.5); if (k <= 0) continue;
    const nx = (tx * h) / (H * H), ny = (ty * h) / (H * H), nz = z / (W * W), l = Math.hypot(nx, ny, nz) || 1, w = k * k * (3 - 2 * k), q = [m.nrm[v * 3] * (1 - w) + (nx / l) * w, m.nrm[v * 3 + 1] * (1 - w) + (ny / l) * w, m.nrm[v * 3 + 2] * (1 - w) + (nz / l) * w], L = Math.hypot(...q) || 1;
    for (let c = 0; c < 3; c++) m.nrm[v * 3 + c] = q[c] / L;
  }
}
/** Close a mouth that was drawn ajar: turn the lower jaw up about its joint. */
export function shut(m: Model, by: number) {
  const j = m.id.jaw, q = m.joints[j], c = Math.cos(by), s = Math.sin(by);
  for (let v = 0; v < m.v; v++) if (m.rig[v * 3] === j) { const x = m.pos[v * 3] - q.x, y = m.pos[v * 3 + 1] - q.y, nx = m.nrm[v * 3], ny = m.nrm[v * 3 + 1]; m.pos[v * 3] = q.x + x * c - y * s; m.pos[v * 3 + 1] = q.y + x * s + y * c; m.nrm[v * 3] = nx * c - ny * s; m.nrm[v * 3 + 1] = nx * s + ny * c; }
}

interface LegOpts { fore: boolean; hex: number; coat?: number; paint?: (x: number, y: number) => number; mark?: (x: number, y: number) => V2; foot: 'hoof' | 'paw' | 'none'; footHex?: number; footR?: number; sides?: number;
  /** What the middle point is. toes: the wrist or the hock of an animal that goes on its toes or hooves; paw: the elbow of one with paws, or its hock; sole: elbow or knee of one that sets down the whole foot; bird: the ankle. */ as?: 'toes' | 'paw' | 'sole' | 'bird';
  /** Knee of the hind leg, forward and up from the hip, in hip heights, where the usual place will not do. */ knee?: V2; toe?: number; /** Hands: how far below the wrist they end. */ hand?: number;
  /** A column of a leg that stands on a broad foot without a pastern: rhinos. */ stump?: boolean; /** How far the foot reaches ahead of the sole and behind it, where it is drawn by hand. */ tip?: number; heel?: number }

/** A leg with all its joints and a foot, on both sides, drawn from three points: hip or shoulder, the joint one sees, and the ankle just above the foot. The elbow
 *  or knee that is hidden in the flank gets its place from them. `r` gives half width and half depth at the hip, the thigh, the joint, the shank and the ankle. */
export function legs(m: Model, F: Frame, hip: V2, knee: V2, ankle: V2, z: number, r: V2[], o: LegOpts, out = z) {
  const T = F.tall, as = o.as ?? (o.foot === 'hoof' ? 'toes' : 'paw'), [hx, hy] = hip, q = (a: V2, b: V2, k: number): V2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], mid = (a: number, b: number, k = 0.5, f = 1): V2 => [lerp(r[a][0], r[b][0], k) * f, lerp(r[a][1], r[b][1], k) * f];
  const f = o.footR ?? r[4][0] * 1.3, pastern = o.foot === 'hoof' && !o.stump, [ax, ay] = ankle;
  // Hoofed animals stand on the tip of a sloping pastern: the cannon ends higher up and a little farther back than the hoof.
  if (pastern) ankle = [ax - 0.45 * f, ay + 1.05 * f];
  /** Blade or hip bone, shoulder or hip, elbow or knee, wrist or hock, fetlock; and how thick it is there and halfway between. */
  let p: V2[], w: V2[], bend: 1 | -1 = o.fore ? -1 : 1, cannon = true;
  if (as === 'toes' && o.fore) { p = [[hx - 0.10 * T, hy + 0.30 * T], [hx + 0.09 * T, hy + 0.02 * T], [hx - 0.045 * T, hy - 0.17 * T], knee, ankle]; w = [r[0], mid(0, 1), mid(0, 1, 0.75, 0.95), mid(1, 2, 0.45), r[2], r[3], r[4]]; } else if (as === 'toes') { const k: V2 = [hx + (o.knee?.[0] ?? 0.12) * T, hy - (o.knee?.[1] ?? 0.22) * T]; p = [hip, hip, k, knee, ankle]; w = [r[0], mid(0, 1, 0.35), mid(0, 1, 0.75, 1.08), mid(1, 2, 0.42, 1.02), r[2], r[3], r[4]]; } else if (as === 'paw' && o.fore) { p = [[hx - 0.10 * T, hy + 0.17 * T], hip, knee, [ankle[0] - 0.02 * T, ankle[1] + 0.10 * T], ankle]; w = [r[0], r[1], mid(1, 2, 0.6), mid(2, 3, 0.4), mid(3, 4, 0.5, 1.02), mid(3, 4), r[4]]; } else if (as === 'paw') { const k: V2 = [hx + (o.knee?.[0] ?? 0.10) * T, hy - (o.knee?.[1] ?? 0.30) * T]; p = [hip, hip, k, knee, ankle]; w = [r[0], mid(0, 1, 0.45), mid(0, 1, 0.9), mid(1, 2, 0.5, 0.9), r[2], r[3], r[4]]; } else if (as === 'bird') { p = [hip, hip, knee, ankle, ankle]; w = [r[0], r[1], r[2], r[3], r[4], r[4], r[4]]; bend = -1; cannon = false; } else { const k: V2 = o.fore ? knee : [hx + (o.knee?.[0] ?? knee[0] - hx) * (o.knee ? T : 1), o.knee ? hy - o.knee[1] * T : knee[1]]; p = [[hx - 0.08 * T, hy + 0.16 * T], hip, k, ankle, ankle]; w = [r[0], r[1], r[2], r[3], r[4], r[4], r[4]]; cannon = false; }
  m.pair((s, side) => {
    const n = `${o.fore ? 'f' : 'h'}${side}`, H = p[1][1] - ankle[1] || 1, zed = (y: number) => lerp(out, z, sat((y - ankle[1]) / H)) * s, P = p.map(([x, y], i) => [x, y, i ? zed(y) : z * s * 0.8] as V3), j = [0, 1, 2, 3, 4].map((i) => `${n}${i}`);
    m.joint(j[0], 'body', ...P[0]).joint(j[1], j[0], ...P[1]).joint(j[2], j[1], ...P[2]).joint(j[3], j[2], ...P[3]).joint(j[4], j[3], ...P[4]).joint(`${n}5`, j[1], ...P[2]).joint(`${n}6`, j[2], ...P[3]);
    // The top starts deep inside the body and moves with it, so the thigh grows out of it without an edge.
    const at = (a: V2, e: number): Ring => [a[0], a[1], zed(a[1]), w[e][0], w[e][1]], R: Ring[] = [[hip[0], hip[1] + r[0][1] * 0.95, z * s * 0.35, 0, 0], [hip[0], hip[1] + r[0][1] * 0.62, z * s * 0.62, r[0][0] * 0.72, r[0][1] * 0.72], [hip[0], hip[1], z * s, r[0][0], r[0][1]]];
    // The flesh of a thigh lies behind its bone, and the short upper arm of hoofed animals is hidden in the shoulder.
    const ham = !o.fore && cannon ? 0.055 * T : 0, off = (a: V2, d: number): V2 => [a[0] - ham * d, a[1] + ham * d * 0.2];
    if (!(o.fore && as === 'toes')) R.push(at(off(q(p[1], p[2], 0.55), 0.8), 1));
    R.push(at(off(p[2], 1), 2), at(off(q(p[2], p[3], 0.5), 0.25), 3), at(p[3], 4));
    if (cannon) R.push(at(q(p[3], p[4], 0.5), 5), at(p[4], 6));
    const e = R.length - (cannon ? 5 : 3), sides = o.sides ?? 8;
    if (pastern) R.push([lerp(ankle[0], ax + 0.55 * f, 0.55), lerp(ankle[1], 1.0 * f, 0.55), out * s, f * 0.68, f * 0.72], [ax + 0.52 * f, 0.9 * f, out * s, f * 0.8, f * 0.88]);
    // Every ring rides on one bone: those over knee, hock and wrist on the ones halfway between.
    m.loft(as === 'bird' ? [[j[0], 0.6], [j[1], 2.7], [j[1], e - 0.6], [j[2], e + 0.6], [j[2], e + 1.45], [j[4], e + 2]] : [[j[0], o.fore ? 1.6 : 0.6], [j[1], e - 1], [`${n}5`, e], [j[2], e + 1], ...(cannon ? [[`${n}6`, e + 2], [j[3], e + 3], [j[4], e + 4]] : [[j[4], e + 2]]) as [string, number][]], R, sides, o.hex, o.coat ?? COAT.FUR, { paint: o.paint, mark: o.mark });
    const h = o.footHex ?? 0x2b2622, zo = out * s;
    if (pastern) {
      m.loft(j[4], [[ax + 0.5 * f, 1.0 * f, zo, f * 0.82, f * 0.88], [ax + 0.78 * f, 0, zo, f * 1.02, f * 1.2]], 8, h, COAT.PLAIN, { side: [0, 0, 1], flat: true });
    } else if (o.foot === 'hoof') m.loft(j[4], [[ax + f * 0.08, ay + 0.45 * f, zo, f * 0.62, f * 0.66], [ax + f * 0.08, ay + 0.012, zo, f * 0.86, f * 0.92], [ax + f * 0.08, 0, zo, f, f * 1.18]], 8, h, COAT.PLAIN, { side: [0, 0, 1] });
    if (o.foot === 'paw') m.loft(j[4], [[ax - f * 0.85, ay * 0.62, zo, f * 0.5, f * 0.42], [ax - f * 0.2, ay * 0.62, zo, f * 0.86, ay * 0.62], [ax + f * 0.8, ay * 0.5, zo, f, ay * 0.5], [ax + f * 1.55, ay * 0.36, zo, f * 0.8, ay * 0.36], [ax + f * 1.9, ay * 0.3, zo, 0, 0]], sides, h, o.coat ?? COAT.FUR);
    const sole = ax + (o.toe ?? (pastern ? f * 1.2 : o.foot === 'hoof' ? f * 0.9 : f * 1.15)), tip = o.tip ?? (pastern ? 0.78 : o.foot === 'hoof' ? 0.5 : 0.62) * f, heel = o.heel ?? (pastern ? 1.6 : o.foot === 'hoof' ? 1.8 : 1.9) * f;
    F.legs.push({ side, fore: o.fore, p: P, sole: [sole, o.hand === undefined ? 0 : ay - o.hand, zo], tip, heel, knee: bend, cannon, fat: [w[2][1] * 0.95, w[4][1]] });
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
