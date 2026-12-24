/** Birds: on foot, afloat and in the air. The head has a place of its own in space and the neck is a curve of fixed length that leads there, so a pigeon can
 *  keep its eyes still while the body walks on under them, and a goose can reach every feather. Feet are set down and stay, as in quad.ts. */
import type { Model } from '../landmarks/zoo/rig';
import { lay, limb, longest, Puppet, Reach, type Joint, type Leg } from './puppet';
import { clamp, gain, mix, sat, smooth, Steps, TAU, turnBy, type Ground, type Style } from './steps';

type V3 = [number, number, number];
export interface FowlBones {
  joints: Joint[]; body: number; neck: number[]; head: number; jaw: number; tail: number;
  /** Shoulder, elbow and wrist of the right wing and of the left one, or only a shoulder. */ wings: [number[], number[]];
  /** Right and left. */ legs: [Leg, Leg]; soles: [V3, V3]; hip: V3;
  /** Joints of the neck, the head's last, in rest, and how long each piece is. */ line: V3[]; links: number[]; long: number;
  mouth: V3; /** Lowest point of the belly below the hips. */ belly: number; ties: [number, number][];
}

/** Bones for a bird as it was drawn. It needs joints named `body` (or `root`), `neck` and more up to `head`; legs `h?1`, `h?2` and `h?4`, or none if they do not show. */
export function plumage(m: Model, legs: { p: V3[]; sole: V3 } | null, wings: [string, string][], foot = 'h%4', count = 4): FowlBones {
  const id = { ...m.id }, old = m.joints.slice(), J: Joint[] = [], names: Record<string, number> = {}, map = new Map<number, number>(), add = (n: string, up: number, x: number, y: number, z = 0) => { names[n] = J.length; J.push({ up, x, y, z }); return J.length - 1; };
  const p = legs?.p ?? [[0, 0.1, 0.03], [0, 0.1, 0.03], [-0.03, 0.06, 0.03], [0, 0.02, 0.03], [0, 0.02, 0.03]] as V3[], sole = legs?.sole ?? [0.02, 0, 0.03] as V3, hip: V3 = [p[1][0], p[1][1], 0], B0 = id.body ?? id.root, body = add('body', -1, ...hip);
  const chainNames = ['neck', 'neck2', 'neck3', 'n1', 'n2'].filter((n) => id[n] !== undefined), pts = [...chainNames, 'head'].map((n) => [old[id[n]].x, old[id[n]].y] as [number, number]), s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = s[s.length - 1], at = (d: number): [number, number] => { let i = 1; while (i < pts.length - 1 && s[i] < d) i++; const k = (d - s[i - 1]) / (s[i] - s[i - 1] || 1); return [mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k)]; };
  const neck = Array.from({ length: count }, (_, i) => add(`n${i}`, i ? J.length - 1 : body, ...at((L * i) / count))), head = add('head', neck[count - 1], ...pts[pts.length - 1]), jaw = id.jaw === undefined ? -1 : add('jaw', head, old[id.jaw].x, old[id.jaw].y);
  const wingOf = (l: string[]) => l.map((n, i) => { const q = old[id[n]], j = add(n, i ? J.length - 1 : body, q.x, q.y, q.z); map.set(id[n], j); return j; }), W: [number[], number[]] = [wingOf(wings.map((w) => w[0]).filter((n) => id[n] !== undefined)), wingOf(wings.map((w) => w[1]).filter((n) => id[n] !== undefined))];
  const tn = id.tail1 ?? id.tail, tail = tn === undefined ? -1 : add('tail', body, old[tn].x, old[tn].y);
  if (tn !== undefined) map.set(tn, tail);
  const LG = (['r', 'l'] as const).map((d, i): Leg => {
    const z = i ? -1 : 1, q = p.map(([x, y, w]): V3 => [x, y, w * z]), j1 = add(`h${d}1`, body, ...q[1]), j2 = add(`h${d}2`, j1, ...q[2]), j4 = add(`h${d}4`, j2, ...q[4]);
    for (const [n, j] of [[`h${d}0`, body], [`h${d}1`, legs ? j1 : j4], [`h${d}2`, j2], [`h${d}3`, j2], [foot.replace('%', d), j4], [`h${d}`, j1], [`k${d}`, j2], [`f${d}`, j4]] as [string, number][]) if (id[n] !== undefined) map.set(id[n], j);
    return { fore: false, right: !i, j: [-1, j1, j2, -1, j4], p: q, knee: -1 };
  }) as [Leg, Leg];
  map.set(B0, body); map.set(id.root, body); map.set(id.head, head); if (jaw >= 0) map.set(id.jaw, jaw);
  const isNeck = new Set(chainNames.map((n) => id[n])), ties: [number, number][] = [], where = (x: number, y: number) => { let best = 0, bd = 1e9; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], ex = pts[i][0] - ax, ey = pts[i][1] - ay, l = ex * ex + ey * ey || 1; let t = ((x - ax) * ex + (y - ay) * ey) / l; if (i > 1) t = Math.max(0, t); if (i < pts.length - 1) t = Math.min(1, t); const d = Math.hypot(x - ax - ex * t, y - ay - ey * t); if (d < bd) { bd = d; best = s[i - 1] + t * Math.sqrt(l); } } return best; };
  let mouth: V3 = [-1e9, 0, 0], low = 1e9;
  for (let i = 0; i < m.v; i++) {
    const w = m.rig[i * 3 + 2], a = m.rig[i * 3 + (w > 0.999 ? 1 : 0)], b = m.rig[i * 3 + (w < 0.001 ? 0 : 1)], x = m.pos[i * 3], y = m.pos[i * 3 + 1];
    if (a === B0 && b === B0) low = Math.min(low, y);
    if (a === id.head && b === id.head && x > mouth[0]) mouth = [x, y, 0];
    let r: [number, number, number] = [map.get(a) ?? body, map.get(b) ?? body, w];
    if (isNeck.has(a) || isNeck.has(b) || (a !== b && b === id.head)) { // each ring of the skin between two bones, half and half where they meet
      const u = (where(x, y) / L) * count, k = Math.floor(u + 0.5), f = clamp(u + 0.5 - k, 0, 1), on = (e: number) => (e < 0 ? body : e >= count ? head : neck[e]);
      r = u < -0.45 ? [body, body, 0] : k >= count ? [neck[count - 1], head, sat((u - count + 0.5) * 1)] : [on(k - 1), on(k), f];
    }
    m.rig[i * 3] = r[0]; m.rig[i * 3 + 1] = r[1]; m.rig[i * 3 + 2] = r[2];
  }
  m.joints.length = 0; m.joints.push(...J); for (const k of Object.keys(m.id)) delete m.id[k]; Object.assign(m.id, names);
  const line = [...neck, head].map((j): V3 => [J[j].x, J[j].y, 0]), links = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1]));
  return { joints: J, body, neck, head, jaw, tail, wings: W, legs: LG, soles: [sole, [sole[0], sole[1], -sole[2]]], hip, line, links, long: links.reduce((a, b) => a + b, 0), mouth, belly: hip[1] - low, ties };
}

export interface FowlManner extends Style {
  /** How still the head hangs in the air while the body walks: 1 is a pigeon, 0 carries it along. */ bob: number;
  /** Roll and turn of the body from foot to foot, and how far it shifts over the foot that carries. */ waddle: number;
  /** Tilt of the body in the air, against the one on foot. */ level: number;
  /** Wing beats a second and how far they swing, in radians. */ beat: number; power: number;
  /** How far the neck goes out in the air: 1 stretched, 0 drawn in. */ stretch: number;
  /** How often it looks somewhere else. */ busy: number;
  /** How much the feet tip up and down with every step. */ flick: number;
  /** Toes trail in the air behind the tail (1), or are drawn up under the belly (0). */ trail: number;
}
const base: FowlManner = { lag: 0.5, trot: 1e9, gallop: 1e9, leap: 'gallop', stride: 1.6, swing: 0.85, lift: [0.2, 0.2], turn: 0.8, reach: 1.5, narrow: 1, bob: 0.4, waddle: 0.05, level: 0.2, beat: 5, power: 0.8, stretch: 0.3, busy: 1, flick: 1, trail: 0.5 };
export const fowlManner = (o: Partial<FowlManner>): FowlManner => ({ ...base, ...o });

/** What a bird holds. Lengths in lengths of its neck, seen from where the head is at rest unless something else is said. */
export interface Bearing {
  /** Body tilted: front up. */ lean: number; roll: number;
  /** Sunk to the ground: 1 sits on its belly. */ sit: number;
  /** Head ahead, up and to the right, and turned: up, to the left, to the right side down. */ hx: number; hy: number; hz: number; pitch: number; yaw: number; tilt: number;
  /** The tip of the bill goes to a height above the ground, hx ahead of the feet (`dip` 1). */ dip: number; mouth: number;
  jaw: number; tail: number; /** Wings away from the body, and up. */ wing: number; open: number;
  /** Right foot drawn up. */ one: number;
}
export const BEARING = ['lean', 'roll', 'sit', 'hx', 'hy', 'hz', 'pitch', 'yaw', 'tilt', 'dip', 'mouth', 'jaw', 'tail', 'wing', 'open', 'one'] as const;
export const calm = (): Bearing => Object.fromEntries(BEARING.map((k) => [k, 0])) as unknown as Bearing;
const FLAT: Ground = () => 0;

export class Fowl {
  readonly P: Puppet; readonly S: Steps;
  readonly q = calm(); want: Partial<Bearing> = {};
  /** How fast postures change, and the head. */ rate = 5; quick = 14;
  /** Where to look, to the left of straight ahead, or null. */ eye: number | null = null;
  /** Seconds of ruffling its feathers. */ shake = 0;
  /** Folded wings 0, spread 1, for the shape; the tail likewise. */ open = 0; fan = 0;
  afloat = false; private paddle = Math.random(); private wet = 0;
  /** In the air: 0 on foot, 1 flying. */ air = 0; private wingAt = Math.random() * TAU; private gear = 0; private effort = 0;
  readonly tall: number;
  private R = new Reach(); private far: number; private t = Math.random() * 60; private go = 0;
  private rel = 0; private thrust = 0; private step = false;
  private look = Math.random(); private yawTo = 0; private yaw = 0; private pitchTo = 0; private up = 0; private tiltTo = 0; private tilt = 0;
  private gy = 0; private fresh = true; private wag = 0; private wagAt = 2 + Math.random() * 6; private crouch = 0;
  /** Asked to jump off: knees bend first. */ ready = false;
  X = 0; Y = 0; Z = 0; a = 0;
  private readonly hd: V3 = [0, 0, 0]; private readonly pts: Float64Array;

  constructor(readonly k: FowlBones, readonly m: FowlManner, readonly size = 1) {
    const P = (this.P = new Puppet(k.joints)); P.size = size; this.tall = k.hip[1] * size;
    this.S = new Steps(k.soles.flatMap((s) => [s[0] * size, s[2] * size]), this.tall, m);
    for (const l of k.legs) { P.axis(l.j[1], l.p[2][0] - l.p[1][0], l.p[2][1] - l.p[1][1], l.p[2][2] - l.p[1][2]); P.axis(l.j[2], l.p[4][0] - l.p[2][0], l.p[4][1] - l.p[2][1], l.p[4][2] - l.p[2][2]); }
    k.neck.forEach((j, i) => P.axis(j, k.line[i + 1][0] - k.line[i][0], k.line[i + 1][1] - k.line[i][1], 0));
    this.far = longest(k.legs[0], size) * 0.985; this.pts = new Float64Array(k.line.length * 3);
  }
  place(X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) { this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.fresh = true; for (const k of BEARING) this.q[k] = this.want[k] ?? 0; this.S.settle(X, Z, a, ground); this.rel = 0; }

  private ease(dt: number) { for (const k of BEARING) { const h = k === 'hx' || k === 'hy' || k === 'hz' || k === 'pitch' || k === 'yaw' || k === 'mouth' || k === 'tilt' || k === 'jaw'; this.q[k] += ((this.want[k] ?? 0) - this.q[k]) * gain(h ? this.quick : k === 'sit' ? 2.6 : this.rate, dt); } }

  /** On foot or afloat. The middle of the body is at (X, Z) looking along `a`; Y is the ground, or where the feet would be when it swims. */
  update(dt: number, X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) {
    if (!(dt > 0)) return;
    if (dt > 0.1) dt = 0.1;
    const { P, S, k, m, q, tall: T, size: s } = this, ca = Math.cos(a), sa = Math.sin(a);
    this.t += dt; this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.ease(dt);
    if (this.air > 0) { S.settle(X, Z, a, ground); this.rel = 0; this.fresh = true; }
    this.air = 0; this.gear = 0; this.effort = 0;
    this.open += (q.open - this.open) * gain(12, dt); this.fan += (0.1 * sat(q.open) - this.fan) * gain(8, dt);
    this.wet += ((this.afloat ? 1 : 0) - this.wet) * (this.fresh ? 1 : gain(6, dt));
    S.update(dt, X, Z, a, ground, q.sit * 0.6);
    this.gy += ((this.afloat ? Y : (S.y[0] + S.y[1]) / 2 * 0.5 + ground(X, Z) * 0.5) - this.gy) * (this.fresh ? 1 : gain(14, dt));
    const on = S.moving && !this.afloat ? 1 : 0; this.go += (on - this.go) * (this.fresh ? 1 : gain(10, dt)); this.fresh = false;
    this.crouch += ((this.ready ? 1 : 0) - this.crouch) * gain(26, dt); this.ready = false;
    const go = this.go, hop = m.leap === 'bound', per = S.rate > 0 ? 1 / S.rate : 1, wave = (at: number, n: number) => Math.cos(TAU * n * (S.phase - at)), side = clamp(S.load[0] - S.load[1], -1, 1) * go;
    // ---- body
    const rise = go * (hop ? -Math.min(0.5 * T, 9.81 * (per / TAU) ** 2) * wave(S.lands[0] + S.duty[1] / 2, 1) : 0.02 * T * wave(S.lands[0] + S.duty[1] / 2, 2)), sit = q.sit * (1 - this.wet);
    this.rise = hop ? Math.max(0, rise) : 0; let hy = this.gy + k.hip[1] * s * (1 - 0.22 * this.crouch) - sit * (k.hip[1] - k.belly) * s * 0.97 + rise;
    let low = 0; if (!this.afloat && sit < 0.4) for (let i = 0; i < 2; i++) if (S.down[i]) { const l = k.legs[i], h = Math.max(0, Math.hypot(S.ahead[i], S.aside[i] * 0.5) - 0.012 * T), o = l.p[4]; low = Math.min(low, S.y[i] + o[1] * s * 1.6 + Math.sqrt(Math.max(0.02 * T * T, this.far ** 2 - h * h)) + (1 - smooth(0.1, 0.7, S.load[i])) * 0.3 * T - hy); }
    this.sag += (low - this.sag) * gain(30, dt); hy += this.sag;
    // Swimming it rocks a little, and every stroke pushes.
    let surge = 0, bobF = 0;
    if (this.wet > 0.5) { const v = S.speed; this.paddle = (this.paddle + dt * (0.35 + v * 1.6 / Math.sqrt(T * 6))) % 1; surge = 0.05 * T * Math.sin(this.paddle * TAU * 2) * sat(v * 4); bobF = 0.02 * Math.sin(this.t * 1.3); hy += 0.025 * T * Math.sin(this.t * 1.7); }
    const wob = this.shake > 0 ? Math.sin(this.t * 60) * 0.12 * Math.min(1, this.shake * 4) : 0; this.shake = Math.max(0, this.shake - dt);
    const roll = q.roll + side * -m.waddle * 1.1 + wob + 0.03 * this.wet * Math.sin(this.t * 1.05), yaw = a + side * m.waddle * 0.8, lat = side * m.waddle * T * 0.9 + (this.wet > 0.5 ? 0 : 0), lean = q.lean + bobF - 0.20 * this.crouch + (hop ? go * 0.10 * wave(S.lands[0] + S.duty[1], 1) : 0) - clamp(S.speed * go * 0.06 / Math.sqrt(T * 4), 0, 0.12);
    P.set(k.body, ca * (k.hip[0] * s + surge) + sa * lat, hy - Y, -sa * (k.hip[0] * s + surge) + ca * lat, lean, yaw, roll);
    // ---- legs
    for (let i = 0; i < 2; i++) this.foot(i, dt);
    // ---- where the head wants to be
    this.glance(dt);
    const l = k.long * s, H = k.line[k.line.length - 1], step = per / (hop ? 1 : 2), amp = 0.5 * S.speed * step * 0.66 * m.bob, v = S.speed * go;
    const air = !S.down[0] ? S.q[0] : !S.down[1] ? S.q[1] : 0, late = air > 0.5;
    if (late && !this.step && v > 0.02) this.thrust = 1; this.step = late;
    if (this.thrust > 0) { const T1 = Math.max(0.05, step * 0.34), d = Math.min(this.thrust, dt / T1); this.rel += ((amp - this.rel) * d) / Math.max(this.thrust, 1e-3); this.thrust -= d; if (this.thrust < 1e-3) this.thrust = 0; } else this.rel -= v * m.bob * dt;
    this.rel = clamp(this.rel, -amp * 1.5 - 0.002, amp * 1.2 + 0.001); if (v < 0.03) this.rel -= this.rel * gain(9, dt);
    const free = 1 - Math.max(q.dip, sat(Math.abs(q.yaw)) * 0.9), yh = q.yaw + this.yaw * free, ph = q.pitch + this.up * free, th = q.tilt + this.tilt * free + wob * 3;
    // At rest it hangs over the feet however the body leans; the bill can be asked to the ground instead.
    let fx = H[0] * s + q.hx * l + this.rel + surge, fy = H[1] * s + q.hy * l - sit * (k.hip[1] - k.belly) * s + (this.afloat ? hy - this.gy - k.hip[1] * s : 0), fz = q.hz * l + lat * (1 - m.bob);
    const cy = Math.cos(yh), sy = Math.sin(yh), cp = Math.cos(ph), sp = Math.sin(ph);
    if (q.dip > 0.001) { const mx = (k.mouth[0] - H[0]) * s, my = (k.mouth[1] - H[1]) * s, dx = mx * cp - my * sp, dy = mx * sp + my * cp, tx = (k.hip[0]) * s + q.hx * l - dx * cy, ty = q.mouth * l - dy, tz = q.hz * l + dx * sy; fx = mix(fx, tx, q.dip); fy = mix(fy, ty, q.dip); fz = mix(fz, tz, q.dip); }
    this.neck(ca * fx + sa * fz, this.gy - Y + fy, -sa * fx + ca * fz, ph, a + yh, th);
    if (k.jaw >= 0) P.turn(k.jaw, -q.jaw);
    if ((this.wagAt -= dt) < 0) { this.wagAt = 4 + Math.random() * 14; this.wag = 0.6; } this.wag = Math.max(0, this.wag - dt);
    if (k.tail >= 0) P.turn(k.tail, q.tail + (hop ? 0.25 * sat(Math.sin(this.t * 2.3) * 4 - 3) : 0) - 0.4 * rise / T, Math.sin(this.t * 34) * 0.35 * sat(this.wag * 4) - side * m.waddle * 1.2);
    this.flap(q.wing, q.wing * 0.3, 0, 0, 0);
  }

  /** One foot, on the ground, swinging, drawn up, or paddling. */
  private foot(i: number, _dt: number) {
    const { P, S, k, m, q, size: s, R, tall: T } = this, l = k.legs[i], o = l.p[4], so = k.soles[i], hop = m.leap === 'bound', z = i ? -1 : 1;
    P.at(k.body, ...l.p[1]); R.hx = P.x; R.hy = P.y; R.hz = P.z; P.way(k.body, 0, 0, 1); R.sx = P.x; R.sy = P.y; R.sz = P.z; R.fold = 0;
    const down = S.down[i], u = S.q[i], go = this.go, yw = S.yaw[i], cy = Math.cos(yw), sy = Math.sin(yw), dx = (o[0] - so[0]) * s, dy = (o[1] - so[1]) * s, dz = (o[2] - so[2]) * s;
    let f = down ? -0.75 * go * smooth(0.6, 1, u) : u < 0.55 ? -mix(0.75 * go, hop ? 0.9 : 1.15, smooth(0, 0.35, u)) : mix(-(hop ? 0.9 : 1.15), 0.15, smooth(0.55, 0.92, u)) * (1 - smooth(0.94, 1, u));
    f *= m.flick;
    const X = S.x[i] - this.X, Y = S.y[i] - this.Y + (down ? 0 : this.rise * Math.sin(Math.PI * u)), Z = S.z[i] - this.Z, set = () => { const c = Math.cos(f), n = Math.sin(f), a = dx * c - dy * n; R.fx = X + cy * a + sy * dz; R.fy = Y + dx * n + dy * c; R.fz = Z - sy * a + cy * dz; };
    set();
    if (down) for (let e = 0; e < 6 && Math.hypot(R.fx - R.hx, R.fy - R.hy, R.fz - R.hz) > this.far; e++) { f -= 0.16; set(); }
    let hold = down ? 1 : 0, fy = yw;
    const c = Math.cos(this.a), n = Math.sin(this.a), to = (x: number, y: number, w: number) => { R.fx = mix(R.fx, R.hx + (c * x + n * z * 0.02 * T), w); R.fy = mix(R.fy, R.hy + y, w); R.fz = mix(R.fz, R.hz + (-n * x + c * z * 0.02 * T), w); hold *= 1 - w; };
    if (q.one > 0.001 && !i) { to(0.16 * T, -0.28 * T, q.one); f = mix(f, -1.3, q.one); fy = mix(fy, this.a, q.one); }
    if (q.sit > 0.01) { // the shank lies flat on the ground under the belly
      const l1 = Math.hypot(l.p[2][0] - l.p[1][0], l.p[2][1] - l.p[1][1]) * s, l2 = Math.hypot(o[0] - l.p[2][0], o[1] - l.p[2][1]) * s, h = R.hy - (S.y[i] - this.Y) - o[1] * s * 1.4, w = sat(q.sit * 1.1); to(l2 * 0.98 - Math.sqrt(Math.max(0, l1 * l1 - h * h)), -h, w); f = mix(f, 0, w);
    }
    if (this.wet > 0.01) { // stroke back with spread webs, forward with closed ones; up on its tail it treads the air
      const p = (this.paddle + (i ? 0.5 : 0)) % 1, back = p < 0.45, w = back ? p / 0.45 : (p - 0.45) / 0.55, x = back ? mix(0.35, -0.5, w) : mix(-0.5, 0.35, w * w * (3 - 2 * w)), up = back ? 0 : 0.22 * Math.sin(w * Math.PI);
      P.way(k.body, x, -0.62 + up, 0.05 * z); const r = this.far * 0.95; R.fx = mix(R.fx, R.hx + P.x * r, this.wet); R.fy = mix(R.fy, R.hy + P.y * r, this.wet); R.fz = mix(R.fz, R.hz + P.z * r, this.wet); hold = 0; f = mix(f, (back ? -0.9 : -1.6) + q.lean, this.wet); fy = this.a;
    }
    limb(s, l, R); lay(P, l, R, hold); P.set(l.j[4], R.x, R.y, R.z, f, fy, 0);
  }

  /** Bend the neck so that the head comes to (x, y, z), seen from the animal's place, turned as told. The curve is always as long as the neck is. */
  private neck(x: number, y: number, z: number, pitch: number, yaw: number, roll: number) {
    const { P, k, size: s, pts: Q } = this, N = k.neck, n = N.length, A = k.line[0], L = k.long * s;
    P.at(k.body, A[0], A[1], 0); const bx = P.x, by = P.y, bz = P.z;
    let dx = x - bx, dy = y - by, dz = z - bz; const d = Math.hypot(dx, dy, dz) || 1e-6;
    if (d > 0.985 * L) { const e = (0.985 * L) / d; dx *= e; dy *= e; dz *= e; x = bx + dx; y = by + dy; z = bz + dz; }
    // It leaves the body the way it does in rest, and enters the skull from below.
    const u = k.links[0], w = k.links[n - 1], B = k.line[1], C = k.line[n - 1], H = k.line[n];
    P.way(k.body, (B[0] - A[0]) / u, (B[1] - A[1]) / u, 0); const t0x = P.x, t0y = P.y, t0z = P.z;
    P.set(k.head, x, y, z, pitch, yaw, roll); P.way(k.head, (H[0] - C[0]) / w, (H[1] - C[1]) / w, 0); const t1x = P.x, t1y = P.y, t1z = P.z;
    P.way(k.head, 0, 0, 1); const rx = P.x, ry = P.y, rz = P.z; P.way(k.body, 0, 0, 1); const lx = P.x, ly = P.y, lz = P.z;
    const M = 12, len = (h: number, fill: boolean) => {
      const ax = bx + t0x * h, ay = by + t0y * h, az = bz + t0z * h, cx = x - t1x * h, cy = y - t1y * h, cz = z - t1z * h; let px = bx, py = by, pz = bz, l = 0, j = 1, goal = k.links[0] * s;
      if (fill) { Q[0] = bx; Q[1] = by; Q[2] = bz; }
      for (let i = 1; i <= M; i++) {
        const t = i / M, v = 1 - t, a = v * v * v, b = 3 * v * v * t, c = 3 * v * t * t, e = t * t * t, qx = a * bx + b * ax + c * cx + e * x, qy = a * by + b * ay + c * cy + e * y, qz = a * bz + b * az + c * cz + e * z, g = Math.hypot(qx - px, qy - py, qz - pz);
        if (fill) while (j < n && l + g >= goal * this.scale) { const r = (goal * this.scale - l) / g; Q[j * 3] = mix(px, qx, r); Q[j * 3 + 1] = mix(py, qy, r); Q[j * 3 + 2] = mix(pz, qz, r); goal += k.links[j] * s; j++; }
        l += g; px = qx; py = qy; pz = qz;
      }
      if (fill) { for (; j < n; j++) { Q[j * 3] = x; Q[j * 3 + 1] = y; Q[j * 3 + 2] = z; } Q[n * 3] = x; Q[n * 3 + 1] = y; Q[n * 3 + 2] = z; }
      return l;
    };
    let lo = 0.02 * L, hi = 1.3 * L; for (let i = 0; i < 8; i++) { const h = (lo + hi) / 2; if (len(h, false) < L) lo = h; else hi = h; }
    this.scale = 1; this.scale = len(lo, false) / L; len(lo, true);
    for (let i = 0; i < n; i++) {
      const o = i * 3, ux = Q[o + 3] - Q[o], uy = Q[o + 4] - Q[o + 1], uz = Q[o + 5] - Q[o + 2], l = Math.hypot(ux, uy, uz) || 1, e = (i + 0.6) / n;
      let sx = mix(lx, rx, e), sy = mix(ly, ry, e), sz = mix(lz, rz, e); if (Math.hypot(sx, sy, sz) < 0.2) { sx = ux === 0 && uz === 0 ? 1 : -uz; sy = 0; sz = ux; }
      P.aim(N[i], Q[o], Q[o + 1], Q[o + 2], ux / l, uy / l, uz / l, sx, sy, sz);
    }
    this.hd[0] = x; this.hd[1] = y; this.hd[2] = z;
  }
  private scale = 1; private sag = 0; private rise = 0;

  /** Set both wings: up from the shoulder, forward, twisted (front edge up), bent at the wrist and the hand drooping. Folded ones only leave the body a little. */
  private flap(up: number, out: number, sweep: number, twist: number, bend: number, hand = 0) {
    const { P, k } = this, o = this.open;
    for (let i = 0; i < 2; i++) {
      const W = k.wings[i], z = i ? -1 : 1; if (!W.length) continue;
      if (W.length === 1) { P.turn(W[0], 0, 0, -z * (up + out * 0)); continue; }
      P.turn(W[0], twist * o, z * sweep * o, -z * (up * o + out * (1 - o)));
      P.turn(W[1], twist * 0.3 * o, -z * bend * 0.55 * o, -z * (hand * 0.35) * o);
      P.turn(W[2], twist * 0.6 * o, -z * bend * o, -z * hand * o);
    }
  }

  /** In the air. `climb` is the vertical speed, `bank` lies into a turn, `effort` runs from gliding, 0, to beating hard, 1; `brake` is landing; `speed` over the ground. */
  fly(dt: number, X: number, Y: number, Z: number, a: number, climb: number, bank: number, effort: number, brake: number, reach = 1, slope = 0) {
    const { P, S, k, m, q, tall: T, size: s } = this; if (!(dt > 0)) return; if (dt > 0.1) dt = 0.1;
    this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.t += dt; this.ease(dt); this.wet -= this.wet * gain(8, dt); this.rel -= this.rel * gain(10, dt);
    if (!this.air) for (let i = 0; i < 2; i++) S.down[i] = this.afloat ? 0 : 1;
    this.air += (1 - this.air) * gain(9, dt); if (this.air < 0.01) this.air = 0.01;
    this.effort += (effort - this.effort) * gain(8, dt); this.crouch -= this.crouch * gain(16, dt);
    this.open += (reach - this.open) * gain(20, dt);
    const E = this.effort, start = 1 - smooth(0.5, 1, this.air), hard = Math.max(brake, start), A = m.power * smooth(0.03, 0.5, E) * (1 + 0.35 * hard), small = m.beat > 9;
    this.wingAt = (this.wingAt + dt * TAU * m.beat * (0.78 + 0.34 * E + 0.15 * hard)) % TAU;
    // Down with stretched wings and forward, up again half folded and back: the way down takes a little longer.
    const w = this.wingAt, p = w + 0.35 * Math.sin(w), c = Math.cos(p), v = -Math.sin(p), upw = Math.max(0, v), dnw = Math.max(0, -v), beats = sat(A * 3);
    const flapUp = mix(m.beat > 5 ? 0.22 : 0.10, 0.16 * m.power + A * c * (c > 0 ? 1.1 : 0.85), beats) + (climb < -2 ? 0.2 : 0) * (1 - beats), sweep = beats * (-0.10 - 0.30 * A * c + 0.18 * hard) - (climb < -2 ? 0.15 : 0), twist = beats * (0.45 * upw - 0.32 * dnw) * (0.6 + 0.6 * hard) + 0.12 * brake, bend = beats * (0.15 + (small ? 1.0 : 1.25) * upw * (0.6 + 0.5 * A)) + (1 - beats) * (climb < -2 ? 0.75 : 0.18), hand = beats * (0.55 * upw * -1 + 0.28 * dnw) - (1 - beats) * 0.12;
    const heave = -0.055 * A * Math.sin(p - 0.5) * T / Math.sqrt(m.beat / 3);
    // ---- body
    const pitch = Math.min(0.95, -m.level + clamp(slope, -0.45, 0.6) + 0.85 * brake * (0.6 + 0.4 * sat(E)) + 0.3 * start);
    q.lean = pitch; q.sit = 0; const lift = k.hip[1] * s;
    P.set(k.body, 0, lift + heave, 0, pitch, a, clamp(bank, -1.1, 1.1));
    P.m[k.body * 12 + 3] += Math.cos(a) * k.hip[0] * s; P.m[k.body * 12 + 11] -= Math.sin(a) * k.hip[0] * s;
    // ---- legs: pushed off the ground, then trailing or drawn up; stretched out ahead for the landing
    this.gear += ((this.air > 0.45 ? 1 : 0) - this.gear) * gain(7, dt); const R = this.R, br = smooth(0.15, 0.75, brake);
    for (let i = 0; i < 2; i++) {
      const l = k.legs[i], z = i ? -1 : 1; P.at(k.body, ...l.p[1]); R.hx = P.x; R.hy = P.y; R.hz = P.z; P.way(k.body, 0, 0, 1); R.sx = P.x; R.sy = P.y; R.sz = P.z; R.fold = 0;
      const back = mix(0.35, 0.92, m.trail), r = this.far, ux = mix(-back, 0.62, br), uy = mix(mix(-0.12, 0.02, m.trail), -0.66, br); P.way(k.body, ux * r, uy * r, 0.04 * r * z); let fx = R.hx + P.x, fy = R.hy + P.y, fz = R.hz + P.z, f = mix(-1.35 + pitch, 0.35 + pitch * 0.3, br);
      if (S.down[i]) { const o = l.p[4], so = k.soles[i], gx = S.x[i] - X, gy = S.y[i] - Y + o[1] * s, gz = S.z[i] - Z, d = Math.hypot(gx - R.hx, gy - R.hy, gz - R.hz); void so; if (d > this.far * 1.05) S.down[i] = 0; else { fx = gx; fy = gy; fz = gz; f = -0.6 * sat(d / this.far); this.hold[i] = 1; } } else this.hold[i] -= this.hold[i] * gain(12, dt);
      if (!S.down[i] && this.hold[i] > 0.01) { const h = this.hold[i]; fx = mix(fx, R.hx - Math.cos(a) * r * 0.3, h); fy = mix(fy, R.hy - r * 0.95, h); fz = mix(fz, R.hz + Math.sin(a) * r * 0.3, h); }
      R.fx = fx; R.fy = fy; R.fz = fz; limb(s, l, R); lay(P, l, R); P.set(l.j[4], R.x, R.y, R.z, f, a, 0);
    }
    // ---- neck: held out ahead, the head level whatever the body does
    const L = k.long * s, H = k.line[k.line.length - 1], A0 = k.line[0], st = m.stretch * (1 - 0.5 * brake), r0 = Math.hypot(H[0] - A0[0], H[1] - A0[1]) * s, r = mix(Math.min(r0, L * 0.8), L * 0.97, st), an = mix(0.75, 0.10, st) + pitch * 0.5; P.at(k.body, A0[0], A0[1], 0);
    const ox = P.x, oy = P.y, oz = P.z, ca = Math.cos(a), sa = Math.sin(a), yw = clamp(-bank * 0.35, -0.4, 0.4) + this.yaw * 0.3; this.glance(dt);
    this.neck(ox + ca * Math.cos(an) * r, oy + Math.sin(an) * r - heave * 0.8, oz - sa * Math.cos(an) * r, mix(0, 0.0, st) + clamp(slope, -0.4, 0.4) * 0.5 - 0.25 * brake, a + yw, clamp(bank, -1, 1) * 0.35);
    if (k.jaw >= 0) P.turn(k.jaw, -q.jaw);
    this.fan += (clamp(0.12 + 0.4 * Math.abs(bank) + 0.95 * hard, 0, 1) - this.fan) * gain(10, dt);
    if (k.tail >= 0) P.turn(k.tail, -0.55 * brake + 0.1 * start - 0.06 * c * beats, 0, clamp(bank, -0.6, 0.6) * -0.3);
    this.flap(flapUp, 0, sweep, twist, bend, hand);
  }
  private hold = [0, 0];

  /** All that a butterfly does: a stiff body and two wings. */
  butterfly(a: number, up: number, pitch: number, roll: number) {
    const { P, k, size: s } = this; P.set(k.body, 0, k.hip[1] * s, 0, pitch, a, roll);
    for (const j of [...k.neck, k.head, k.jaw, k.tail]) if (j >= 0) P.tie(j, k.body);
    for (const l of k.legs) for (const j of [l.j[1], l.j[2], l.j[4]]) P.tie(j, k.body);
    this.open = 1; this.flap(up, 0, 0, 0, 0);
  }

  /** Birds do not turn their eyes, they turn their heads, and they do it in jerks. */
  private glance(dt: number) {
    const on = this.S.moving && !this.afloat;
    if ((this.look -= dt * this.m.busy) < 0) { this.look = 0.5 + Math.random() * 1.9; const back = Math.random() < 0.3; this.yawTo = back ? 0 : (Math.random() - 0.5) * (on ? 0.9 : 2.2); this.pitchTo = back ? 0 : (Math.random() - 0.5) * 0.3; this.tiltTo = Math.random() < 0.2 ? (Math.random() - 0.5) * 0.7 : 0; }
    const e = gain(Math.min(30, 9 + 2 / Math.sqrt(this.tall)), dt); this.yaw += ((this.eye === null ? this.yawTo : clamp(turnBy(0, this.eye), -1.7, 1.7)) - this.yaw) * e; this.up += (this.pitchTo - this.up) * e; this.tilt += (this.tiltTo - this.tilt) * e;
  }
}
