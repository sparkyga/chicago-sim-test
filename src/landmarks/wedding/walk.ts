import { standing, headingTo, type Foot, type Pose } from './rat';

const { sin, cos, min, max, hypot, floor, PI, ceil } = Math;
export const ease = (t: number, a: number, b: number) => { const k = b > a ? min(1, max(0, (t - a) / (b - a))) : t >= b ? 1 : 0; return k * k * (3 - 2 * k); };
/** 1 between a and b, with soft ends. */
export const during = (t: number, a: number, b: number, r = 0.3, q = r) => ease(t, a, a + r) * (1 - ease(t, b - q, b));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const near = (a: number, b: number, k: number) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; else if (d < -PI) d += 2 * PI; return a + d * k; };

/** The aisle: metres from the middle of the print toward the gangway, and to the side, east positive. The plan itself has x east and z south. */
export const AISLE = { gx: -0.217, gz: -0.976 };
export const at = (s: number, q: number): [number, number] => [s * AISLE.gx - q * AISLE.gz, s * AISLE.gz + q * AISLE.gx];
export const UPWARD = headingTo(AISLE.gx, AISLE.gz), DOWNWARD = UPWARD - PI, EASTWARD = headingTo(-AISLE.gz, AISLE.gx), WESTWARD = EASTWARD + PI;

/** Goes somewhere between two seconds, or turns to look another way. */
export type Mark = { t: number; to: [number, number][]; by: number; /** Way of a step in centimetres of its own size. */ step?: number } | { t: number; face: number };
interface Leg { t0: number; t1: number; pts: [number, number][]; len: number[]; total: number; step: number }
interface Rest { t: number; x: number; z: number; yaw: number }

/** Where one actor is and how it stands or walks there at any second. Nothing is remembered from the second before, so the show can be entered anywhere, and feet stay where they stand by construction. */
export class Track {
  private legs: Leg[] = []; private rests: Rest[] = [];
  constructor(readonly size: number, from: [number, number], yaw: number, marks: Mark[]) {
    let [x, z] = at(...from), a = yaw; this.rests.push({ t: -1, x, z, yaw: a });
    for (const m of marks) {
      if ('face' in m) { a = m.face; this.rests.push({ t: m.t, x, z, yaw: a }); continue; }
      const pts: [number, number][] = [[x, z], ...m.to.map((p) => at(...p))], len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const total = len[len.length - 1], want = ((m.step ?? 5) * size) / 100; if (total < 1e-4) continue;
      const L: Leg = { t0: m.t, t1: m.by, pts, len, total, step: total / max(1, ceil(total / want - 0.4)) }; this.legs.push(L); [x, z] = pts[pts.length - 1]; a = this.along(L, total)[2]; this.rests.push({ t: m.by, x, z, yaw: a });
    }
  }
  /** Place and heading some metres along a leg. */
  private along(L: Leg, d: number): [number, number, number] {
    const p = (q: number) => { q = min(L.total, max(0, q)); let i = 1; while (i < L.len.length - 1 && L.len[i] < q) i++; const k = (q - L.len[i - 1]) / max(1e-6, L.len[i] - L.len[i - 1]), a = L.pts[i - 1], b = L.pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    const r = min(0.05, L.total * 0.3), a = p(d - r), b = p(d + r), m = p(d), k = (a[0] + b[0]) / 2, l = (a[1] + b[1]) / 2, soft = d > r && d < L.total - r ? 0.5 : 0;
    return [lerp(m[0], k, soft), lerp(m[1], l, soft), headingTo(b[0] - a[0], b[1] - a[1])];
  }
  private feet(x: number, z: number, yaw: number): [Foot, Foot] { const f = (s: number): Foot => { const u = -0.35, v = s * 1.45, k = this.size * 0.01; return { x: x + (u * cos(yaw) + v * sin(yaw)) * k, z: z + (-u * sin(yaw) + v * cos(yaw)) * k, y: 0, yaw: yaw - s * 0.18, tip: 0 }; }; return [f(1), f(-1)]; }
  /** Both feet on their way from one place to another, one after the other. */
  private change(a: [Foot, Foot], b: [Foot, Foot], k: number): [Foot, Foot] {
    return [0, 1].map((i) => { const u = ease(k, i * 0.45, 0.55 + i * 0.45), p = a[i], q = b[i], far = min(1, hypot(q.x - p.x, q.z - p.z) * 60 + Math.abs(near(0, q.yaw - p.yaw, 1)) * 2); return { x: lerp(p.x, q.x, u), z: lerp(p.z, q.z, u), y: lerp(p.y, q.y, u) + sin(u * PI) * 0.8 * far, yaw: near(p.yaw, q.yaw, u), tip: lerp(p.tip, q.tip, u) }; }) as [Foot, Foot];
  }
  private walk(L: Leg, t: number): Pose & { pace: number; way: number } {
    const T = L.t1 - L.t0, r = min(0.25, T * 0.3), k = min(T, max(0, t - L.t0)), v = L.total / (T - r), d = k < r ? (v * k * k) / (2 * r) : k < T - r ? v * (k - r / 2) : L.total - (v * (T - k) ** 2) / (2 * r), [x, z, yaw] = this.along(L, d), p = standing(), duty = 0.6, ph = d / (2 * L.step), slow = min(1, (k < r ? k / r : 1) * (k > T - r ? (T - k) / r : 1) + 0.0);
    p.x = x; p.z = z; p.yaw = yaw;
    p.feet = [0, 1].map((f) => {
      const q = ph + f / 2, n = floor(q), e = q - n, D = (m: number) => min(L.total, max(0, (m + duty / 2 - f / 2) * 2 * L.step)), u = e < duty ? 0 : ease(e, duty, 1), a = this.along(L, D(n)), b = this.along(L, D(n + 1)), s = f ? -1 : 1, w = 1.05 * this.size * 0.01, fx = lerp(a[0], b[0], u), fz = lerp(a[1], b[1], u), h = near(a[2], b[2], u), lift = e < duty ? 0 : sin(((e - duty) / (1 - duty)) * PI);
      return { x: fx + sin(h) * s * w, z: fz + cos(h) * s * w, y: lift * 0.95 * (0.3 + 0.7 * slow), yaw: h, tip: e < duty ? (e > duty * 0.72 ? ease(e, duty * 0.72, duty) * 0.55 : 0) : 0.55 * (1 - ease(e, duty, duty + 0.2)) - 0.25 * lift };
    }) as [Foot, Foot];
    const c = sin(ph * 2 * PI);
    p.hip = 4.0 + 0.16 * cos(ph * 4 * PI) * slow; p.roll = 0.10 * c * slow; p.twist = 0.16 * c * slow; p.lean = 0.06 + 0.10 * slow; p.aside = 0.25 * c * slow; p.head = [0.02 * cos(ph * 4 * PI) * slow, 0, -0.05 * c * slow]; p.tail = { up: 0.12 * slow, wave: ph * 2 * PI, amp: 0.25 + 0.2 * slow, curl: 0 };
    return Object.assign(p, { pace: slow, way: ph });
  }
  private rest(t: number): Pose {
    let i = 0; while (i + 1 < this.rests.length && this.rests[i + 1].t <= t) i++;
    const b = this.rests[i], a = this.rests[max(0, i - 1)], here = hypot(a.x - b.x, a.z - b.z) < 1e-6, k = here && i ? ease(t, b.t, b.t + 0.5) : 1, p = standing();
    p.x = b.x; p.z = b.z; p.yaw = near(a.yaw, b.yaw, k); p.feet = k < 1 ? this.change(this.feet(b.x, b.z, a.yaw), this.feet(b.x, b.z, b.yaw), k) : this.feet(b.x, b.z, b.yaw);
    return p;
  }
  /** The body before anybody does anything with it. `pace` 0 stands, 1 walks. */
  pose(t: number): Pose & { pace: number; way: number } {
    const L = this.legs.find((l) => t >= l.t0 && t < l.t1 + 0.22), R = this.rest(t);
    if (!L) return Object.assign(R, { pace: 0, way: 0 });
    const W = this.walk(L, min(t, L.t1)), k = t < L.t0 + 0.22 ? ease(t, L.t0, L.t0 + 0.22) : t > L.t1 ? 1 - ease(t, L.t1, L.t1 + 0.22) : 1;
    if (k >= 1) return W;
    const S = t > L.t1 ? this.rest(max(t, L.t1)) : this.rest(L.t0 - 1e-6), f = this.change(S.feet as [Foot, Foot], W.feet as [Foot, Foot], k);
    W.feet = f; W.yaw = near(S.yaw, W.yaw, k); for (const e of ['hip', 'roll', 'twist', 'lean', 'aside'] as const) W[e] = lerp(S[e], W[e], k); W.tail.up *= k; W.pace *= k; return W;
  }
}
