import { lerp, type Breed, type Leg } from './parts';
import type { Beast } from './rig';

/** Everything that shapes a body at one moment. Angles in radians, lengths in hip heights. */
export const KEYS = ['drop', 'pitch', 'roll', 'neck', 'nyaw', 'head', 'hyaw', 'jaw', 'tail', 'tyaw', 'wing', 'fx', 'hx', 'rise', 'arms', 'ax', 'ay', 'beat', 'one'] as const;
export type Key = (typeof KEYS)[number];
/** drop: how far the body sinks. fx, hx: shift of the front and hind feet. rise: whole body up, in metres.
 *  arms, ax, ay: front limbs leave the ground for a point near the shoulder; beat: they take turns there. one: weight on one leg. */
export type Pose = Record<Key, number>;
export const rest = (): Pose => Object.fromEntries(KEYS.map((k) => [k, 0])) as Pose;

interface Solved extends Leg { l1: number; l2: number; u0: number; l0: number; off: number }

/** A breed with the measurements the motions need, taken once from its skin. */
export class Body {
  readonly legs: Solved[];
  /** Metres walked in one round of steps. */
  readonly step: number;
  /** Half the length of the body. */
  readonly half: number;
  /** Tail: root, middle and tip in the resting pose, and how thick it is. */
  readonly tail: { b: [number, number]; m: [number, number]; t: [number, number]; r: number } | null = null;
  private pts: number[] = [];
  private muzzle: [number, number] = [0, 0];
  private memo = new Map<number, number>();

  constructor(readonly breed: Breed) {
    const { model: m, frame: F } = breed, two = F.legs.filter((l) => !l.fore || !F.arms).length <= 2;
    this.legs = F.legs.map((l) => ({ ...l, l1: Math.hypot(l.knee[0] - l.hip[0], l.knee[1] - l.hip[1]), l2: Math.hypot(l.ankle[0] - l.knee[0], l.ankle[1] - l.knee[1]), u0: Math.atan2(l.knee[1] - l.hip[1], l.knee[0] - l.hip[0]), l0: Math.atan2(l.ankle[1] - l.knee[1], l.ankle[0] - l.knee[0]), off: two ? (l.right ? 0 : 0.5) : (l.right ? 0.5 : 0) + (l.fore ? 0.25 : 0) }));
    this.step = Math.max(0.12, F.tall) * (two ? 1.25 : 1.5);
    const b = m.id.body, h = m.id.head;
    let x0 = 0, x1 = 0, far = -1e9;
    for (let i = 0; i < m.v; i++) {
      const x = m.pos[i * 3], y = m.pos[i * 3 + 1], a = m.rig[i * 3], c = m.rig[i * 3 + 1];
      if (a === b && c === b) { this.pts.push(x, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      if (a === h && c === h && x > far) { far = x; this.muzzle = [x, y]; }
    }
    this.half = Math.max(0.15, (x1 - x0) / 2);
    const t1 = m.id.tail1, t2 = m.id.tail2;
    if (t1 !== undefined) {
      const at = (i: number): [number, number] => [m.joints[i].x, m.joints[i].y], b = at(t1), e = t2 ?? t1, q = at(e);
      let tip = q, d = 0;
      for (let i = 0; i < m.v; i++) if (m.rig[i * 3] === e || m.rig[i * 3 + 1] === e) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1], w = Math.hypot(x - q[0], y - q[1]); if (w > d && x < q[0] + 0.02) { d = w; tip = [x, y]; } }
      this.tail = { b, m: t2 === undefined ? tip : q, t: tip, r: 0.03 + 0.02 * F.tall };
    }
  }

  /** How far the body can sink at this pitch before it touches the ground, in hip heights. */
  low(pitch = 0) {
    const k = Math.round(pitch * 100), had = this.memo.get(k);
    if (had !== undefined) return had;
    const [mx, my] = this.breed.frame.mid, s = Math.sin(pitch), c = Math.cos(pitch);
    let y = 1e9;
    for (let i = 0; i < this.pts.length; i += 2) y = Math.min(y, my + (this.pts[i] - mx) * s + (this.pts[i + 1] - my) * c);
    const v = Math.max(0, (y - 0.015) / Math.max(0.05, this.breed.frame.tall));
    this.memo.set(k, v);
    return v;
  }

  /** Neck angle that brings the muzzle to a height above the ground, with the head turned back by `share` of it. */
  reach(y: number, share: number, drop = 0) {
    const { model: m, frame: F } = this.breed, J = m.joints, chain = (['head', 'neck3', 'neck2', 'neck'] as const).filter((n) => m.id[n] !== undefined);
    const at = (t: number) => {
      let [px, py] = this.muzzle;
      for (const n of chain) {
        const j = J[m.id[n]], a = n === 'head' ? share * t : -t * BEND[n], c = Math.cos(a), s = Math.sin(a), dx = px - j.x, dy = py - j.y;
        px = j.x + dx * c - dy * s; py = j.y + dx * s + dy * c;
      }
      return py - drop * F.tall;
    };
    let lo = 0, hi = 1.75;
    if (at(hi) > y) return hi;
    for (let i = 0; i < 18; i++) { const q = (lo + hi) / 2; if (at(q) > y) lo = q; else hi = q; }
    return hi;
  }
}
/** How a bend of the neck is shared between its joints. */
const BEND = { neck: 1, neck2: 0.45, neck3: 0.3 } as const;

export interface Gait { /** 0 to 1 within a round of steps. */ phase: number; /** 0 standing, 1 walking. */ amp: number; /** Runs on by itself, for breathing and swishing. */ t: number; /** Hopping instead of stepping. */ hop?: boolean; /** Waddling. */ waddle?: boolean }

const TAU = Math.PI * 2, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Bend a beast into a pose, with its feet on the ground and its steps in time with the way it covers. */
export function apply(b: Beast, q: Body, p: Pose, g: Gait) {
  const F = q.breed.frame, T = F.tall, two = q.legs.length <= 2 || !!F.arms, w = g.amp, a = g.phase * TAU, hopT = g.hop ? g.phase : 0;
  const lift = g.hop ? Math.max(0, Math.sin((hopT - 0.4) / 0.6 * Math.PI)) * (hopT > 0.4 ? 1 : 0) * w : 0;
  const bob = g.hop ? 0 : Math.sin(a * 2) * 0.012 * T * w * (two ? 1.6 : 1), breath = Math.sin(g.t * 1.5) * 0.004 * T, pitch = p.pitch + (g.hop ? w * (0.18 * Math.sin(hopT * TAU) - 0.34) : Math.sin(a * 2 + 0.6) * 0.012 * w);
  b.shift[0] = 0; b.shift[1] = -p.drop * T + p.rise + bob + breath + lift * 0.42 * T; b.shift[2] = 0;
  b.set('body', pitch, Math.sin(a) * 0.03 * w * (two ? 0.4 : 1), p.roll + (g.waddle ? Math.sin(a) * 0.13 * w : Math.sin(a) * 0.02 * w));
  const nod = (g.hop ? 0 : Math.sin(a * 2 + 1.1) * 0.035 * w) + Math.sin(g.t * 0.5) * 0.012;
  b.set('neck', p.neck * BEND.neck + nod + (g.hop ? w * 0.2 : 0), p.nyaw * 0.5);
  b.set('neck2', p.neck * BEND.neck2, p.nyaw * 0.35);
  b.set('neck3', p.neck * BEND.neck3, p.nyaw * 0.2);
  b.set('head', p.head - nod * 0.8, p.hyaw, 0);
  b.set('jaw', -p.jaw);
  const swish = Math.sin(g.t * 1.9) * 0.16 + Math.sin(g.t * 0.83 + 1) * 0.14;
  let ta = p.tail + (g.hop ? w * (0.32 - 0.3 * Math.sin(hopT * TAU)) : 0), tb = p.tail * 0.4 + (g.hop ? w * 0.2 : 0);
  if (q.tail) { // it lies on the ground rather than in it
    const { b: B, m: E, t: Q, r } = q.tail, [mx, my] = F.mid, y0 = b.shift[1] + my + (B[0] - mx) * Math.sin(pitch) + (B[1] - my) * Math.cos(pitch), rest2 = (y: number, l: number, a: number) => Math.max(0, wrap(a + Math.PI) - Math.asin(clamp((y - r) / l, -1, 1)));
    const l1 = Math.hypot(E[0] - B[0], E[1] - B[1]) || 1e-3, l2 = Math.hypot(Q[0] - E[0], Q[1] - E[1]);
    ta -= rest2(y0, l1, Math.atan2(E[1] - B[1], E[0] - B[0]) + pitch + ta);
    if (l2 > 0.02) { const a1 = Math.atan2(E[1] - B[1], E[0] - B[0]) + pitch + ta; tb -= rest2(y0 + Math.sin(a1) * l1, l2, Math.atan2(Q[1] - E[1], Q[0] - E[0]) + pitch + ta + tb); }
  }
  b.set('tail1', ta, p.tyaw + swish * (F.arms ? 0.15 : 1));
  b.set('tail2', tb, p.tyaw * 0.8 + Math.sin(g.t * 1.9 - 0.9) * 0.2 * (F.arms ? 0.2 : 1));
  b.set('rear', p.tail, p.tyaw + Math.sin(g.t * 6.5) * 0.2 * w); b.set('flip', p.tail * 0.8, p.tyaw + Math.sin(g.t * 6.5 - 1.1) * 0.42 * w);
  // Positive opens the wings on both sides.
  b.set('wr', 0, 0, -p.wing); b.set('wl', 0, 0, p.wing);
  const c = Math.cos(pitch), s = Math.sin(pitch), [mx, my] = F.mid;
  for (const l of q.legs) {
    const side = l.right ? 1 : -1;
    if (l.fore && F.arms) { const k = p.arms + Math.sin(g.t * 0.9 + side) * 0.05; b.set(l.j[0], k * 0.8 - pitch * 0.6, 0, 0); b.set(l.j[1], k * 0.6); continue; }
    // Where the foot should be on the ground: back at an even pace while it carries, forward through the air.
    const u = (((g.phase + l.off) % 1) + 1) % 1, D = 0.62, way = q.step * D;
    let fx = 0, fy = 0;
    if (g.hop) { fx = (lift > 0 ? -0.1 : lerp(0.3, -0.35, hopT / 0.4)) * T * w; fy = lift * 0.42 * T; } else if (u < D) fx = way * (0.5 - u / D) * w; else { const k = (u - D) / (1 - D), e = k * k * (3 - 2 * k); fx = way * (e - 0.5) * w; fy = Math.sin(k * Math.PI) * 0.13 * T * w; }
    const X = l.ankle[0] + (l.fore ? p.fx : p.hx) * T + fx, Y = l.ankle[1] + fy, dx = X - mx, dy = Y - b.shift[1] - my;
    let x = mx + dx * c + dy * s, y = my - dx * s + dy * c;
    if (l.fore && p.arms > 0) {
      const turn = p.beat * Math.sin(g.t * 17 + (l.right ? 0 : Math.PI));
      x = lerp(x, l.hip[0] + (p.ax + turn * 0.12) * T, p.arms); y = lerp(y, l.hip[1] + (p.ay + turn * 0.1) * T, p.arms);
    }
    if (p.one > 0 && l.right) { x = lerp(x, l.hip[0] + 0.05 * T, p.one); y = lerp(y, l.hip[1] - 0.22 * T, p.one); }
    // Two bones between hip and ankle.
    const hx = x - l.hip[0], hy = y - l.hip[1], d = clamp(Math.hypot(hx, hy), Math.abs(l.l1 - l.l2) + 1e-3, (l.l1 + l.l2) * 0.9995), k = Math.acos(clamp((l.l1 * l.l1 + d * d - l.l2 * l.l2) / (2 * l.l1 * d), -1, 1)), up = Math.atan2(hy, hx) + l.bend * k;
    let kx = l.hip[0] + Math.cos(up) * l.l1, ky = l.hip[1] + Math.sin(up) * l.l1;
    if (l.fore && l.bend < 0 && p.arms < 0.05) { // lying down: elbows rest on the ground and the forearms point ahead
      const floor = 0.055 * T + p.fx * 0.02 * T, wy = (px: number, py: number) => b.shift[1] + my + (px - mx) * s + (py - my) * c;
      if (wy(kx, ky) < floor) {
        const a1 = Math.asin(clamp((floor - wy(l.hip[0], l.hip[1])) / l.l1, -1, 1)) - pitch, k1 = clamp((floor - wy(kx, ky)) / (0.1 * T), 0, 1);
        kx = lerp(kx, l.hip[0] + Math.cos(a1) * l.l1, k1); ky = lerp(ky, l.hip[1] + Math.sin(a1) * l.l1, k1);
        b.set(l.j[0], wrap(Math.atan2(ky - l.hip[1], kx - l.hip[0]) - l.u0));
        const r = wrap(Math.atan2(ky - l.hip[1], kx - l.hip[0]) - l.u0), fl = -pitch - l.l0 - r - 0.02;
        b.set(l.j[1], wrap(fl)); b.set(l.j[2], wrap(-(pitch + r + fl)));
        continue;
      }
    }
    const ex = l.hip[0] + (hx / Math.hypot(hx, hy)) * d, ey = l.hip[1] + (hy / Math.hypot(hx, hy)) * d, lo = Math.atan2(ey - ky, ex - kx);
    let r1 = wrap(up - l.u0), r2 = wrap(lo - l.l0 - r1);
    if ((!l.fore || l.bend > 0) && p.drop > 0.08 && p.arms < 0.05) { // knees rest on the ground and the shanks lie along it
      const floor = 0.05 * T, wx = (px: number, py: number) => mx + (px - mx) * c - (py - my) * s, wy = (px: number, py: number) => b.shift[1] + my + (px - mx) * s + (py - my) * c, y1 = wy(kx, ky);
      if (y1 < floor) {
        const X0 = wx(l.hip[0], l.hip[1]), a = Math.asin(clamp((floor - wy(l.hip[0], l.hip[1])) / l.l1, -1, 1)), A = wx(kx, ky) >= X0 ? a : Math.PI - a, K = X0 + Math.cos(A) * l.l1, e = Math.asin(clamp((l.ankle[1] * 0.8 - floor) / l.l2, -1, 1)), E = X >= K ? e : Math.PI - e, k1 = clamp((floor - y1) / (0.08 * T), 0, 1), n1 = wrap(A - pitch - l.u0), n2 = wrap(E - pitch - l.l0 - n1);
        r1 += wrap(n1 - r1) * k1; r2 += wrap(n2 - r2) * k1;
      }
    }
    b.set(l.j[0], r1); b.set(l.j[1], r2);
    b.set(l.j[2], wrap(-(pitch + r1 + r2)) * (l.fore ? 1 - p.arms : 1) * (l.right ? 1 - p.one : 1) - fy * 1.2 / T);
  }
  if (g.waddle) for (const side of ['r', 'l'] as const) { const u = Math.sin(a + (side === 'r' ? 0 : Math.PI)); b.set(`h${side}1`, Math.max(0, u) * 0.35 * w); }
}
const wrap = (v: number) => { v = (v + Math.PI) % TAU; return (v < 0 ? v + TAU : v) - Math.PI; };

/** Ease one pose towards another. */
export function ease(p: Pose, to: Partial<Pose>, dt: number, rate = 2.4) {
  const slow = 1 - Math.exp(-rate * dt), quick = 1 - Math.exp(-rate * 2.4 * dt);
  for (const k of KEYS) p[k] += ((to[k] ?? 0) - p[k]) * (k === 'drop' || k === 'pitch' || k === 'fx' || k === 'hx' ? slow : quick);
}
