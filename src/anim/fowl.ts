/** Birds: on foot, afloat and in the air. The head has a place of its own in space and the neck is a chain that leads there (rope.ts), so a pigeon can keep its eyes
 *  still while the body walks on under them, and a goose can reach every feather. Feet are set down and stay, as in quad.ts; they roll off over the tips of their toes. */
import type { Model } from '../landmarks/zoo/rig';
import { lay, Lids, limb, longest, Puppet, Reach, type Joint, type Leg } from './puppet';
import { Rope, type Trunk } from './rope';
import { clamp, gain, hyp, mix, sat, smooth, Steps, TAU, turnBy, type Ground, type Style } from './steps';

type V3 = [number, number, number];
export interface FowlBones {
  joints: Joint[]; body: number; neck: number[]; head: number; jaw: number; /** Both eyes, or -1. */ eyes: number; tail: number;
  /** Shoulder, elbow and wrist of the right wing and of the left one, or only a shoulder. */ wings: [number[], number[]];
  /** Right and left. */ legs: [Leg, Leg]; soles: [V3, V3]; hip: V3;
  /** From the sole to the tip of the toes, and back to the end of the hind toe. */ toe: number; heel: number;
  /** Joints of the neck, the head's last, in rest, and how long it is. */ line: V3[]; long: number; trunk?: Trunk; thick?: number[];
  mouth: V3; /** Height of the hips above the belly. */ belly: number; /** Tip of the tail, seen from the hips. */ rear: [number, number]; ties: [number, number][];
}
/** What the neck must not go through, from two rings of the body: x, y, half width, half height above and below. The folded wings make it a little wider. */
export const hull = (a: readonly (number | undefined)[], b: readonly (number | undefined)[]): Trunk => { const h = (q: typeof a) => (q[3]! + (q[4] ?? q[3])!) / 2; return { a: [a[0]!, a[1]!, 0], b: [b[0]!, b[1]!, 0], ra: h(a), rb: h(b), flat: Math.max(1, (1.12 * (a[2]! + b[2]!)) / (h(a) + h(b))) }; };

/** Bones for a bird as it was drawn. Its joints are `body` (or `root`), `n0` and so on up the neck, one for every ring of the skin, then `head`; legs `h?1`, `h?2` and `h?4`, or none if they do not show. */
export function plumage(m: Model, legs: { p: V3[]; sole: V3; toe?: number; heel?: number } | null, wings: [string, string][], o: { trunk?: Trunk; thick?: number[]; foot?: string } = {}): FowlBones {
  const id = { ...m.id }, old = m.joints.slice(), J: Joint[] = [], names: Record<string, number> = {}, map = new Map<number, number>(), add = (n: string, up: number, x: number, y: number, z = 0) => { names[n] = J.length; J.push({ up, x, y, z }); return J.length - 1; };
  const p = legs?.p ?? [[0, 0.1, 0.03], [0, 0.1, 0.03], [-0.03, 0.06, 0.03], [0, 0.02, 0.03], [0, 0.02, 0.03]] as V3[], sole = legs?.sole ?? [0.02, 0, 0.03] as V3, hip: V3 = [p[1][0], p[1][1], 0], B0 = id.body ?? id.root, body = add('body', -1, ...hip), foot = o.foot ?? 'h%4';
  map.set(B0, body); map.set(id.root, body);
  const neck: number[] = []; for (let i = 0; id[`n${i}`] !== undefined; i++) { const q = old[id[`n${i}`]]; neck.push(add(`n${i}`, i ? J.length - 1 : body, q.x, q.y)); map.set(id[`n${i}`], neck[i]); }
  const head = add('head', neck[neck.length - 1], old[id.head].x, old[id.head].y), jaw = id.jaw === undefined ? -1 : add('jaw', head, old[id.jaw].x, old[id.jaw].y); map.set(id.head, head); if (jaw >= 0) map.set(id.jaw, jaw);
  const eyes = id.eyes === undefined ? -1 : add('eyes', head, old[id.eyes].x, old[id.eyes].y); if (eyes >= 0) map.set(id.eyes, eyes);
  const wingOf = (l: string[]) => l.map((n, i) => { const q = old[id[n]], j = add(n, i ? J.length - 1 : body, q.x, q.y, q.z); map.set(id[n], j); return j; }), W: [number[], number[]] = [wingOf(wings.map((w) => w[0]).filter((n) => id[n] !== undefined)), wingOf(wings.map((w) => w[1]).filter((n) => id[n] !== undefined))];
  const tn = id.tail1 ?? id.tail, tail = tn === undefined ? -1 : add('tail', body, old[tn].x, old[tn].y);
  if (tn !== undefined) map.set(tn, tail);
  const LG = (['r', 'l'] as const).map((d, i): Leg => {
    const z = i ? -1 : 1, q = p.map(([x, y, w]): V3 => [x, y, w * z]), j1 = add(`h${d}1`, body, ...q[1]), j2 = add(`h${d}2`, j1, ...q[2]), j4 = add(`h${d}4`, j2, ...q[4]);
    for (const [n, j] of [[`h${d}0`, body], [`h${d}1`, legs ? j1 : j4], [`h${d}2`, j2], [`h${d}3`, j2], [foot.replace('%', d), j4], [`h${d}`, j1], [`k${d}`, j2], [`f${d}`, j4]] as [string, number][]) if (id[n] !== undefined) map.set(id[n], j);
    return { fore: false, right: !i, j: [-1, j1, j2, -1, j4], p: q, knee: -1 };
  }) as [Leg, Leg];
  let mouth: V3 = [-1e9, 0, 0], low = 1e9; const rear: [number, number] = [0, 0];
  for (let i = 0; i < m.v; i++) {
    const w = m.rig[i * 3 + 2], a = m.rig[i * 3 + (w > 0.999 ? 1 : 0)], b = m.rig[i * 3 + (w < 0.001 ? 0 : 1)], x = m.pos[i * 3], y = m.pos[i * 3 + 1];
    if (a === B0 && b === B0) low = Math.min(low, y);
    if ((a === B0 || a === tn) && x - hip[0] < rear[0]) { rear[0] = x - hip[0]; rear[1] = y - hip[1]; }
    if (a === id.head && b === id.head && x > mouth[0]) mouth = [x, y, 0];
    m.rig[i * 3] = map.get(a) ?? body; m.rig[i * 3 + 1] = map.get(b) ?? body; m.rig[i * 3 + 2] = w;
  }
  m.joints.length = 0; m.joints.push(...J); for (const k of Object.keys(m.id)) delete m.id[k]; Object.assign(m.id, names);
  const line = [...neck, head].map((j): V3 => [J[j].x, J[j].y, 0]);
  return { joints: J, body, neck, head, jaw, eyes, tail, wings: W, legs: LG, soles: [sole, [sole[0], sole[1], -sole[2]]], hip, toe: legs?.toe ?? 0.3 * hip[1], heel: legs?.heel ?? 0.2 * hip[1], line, long: line.slice(1).reduce((s, q, i) => s + hyp(q[0] - line[i][0], q[1] - line[i][1]), 0), trunk: o.trunk, thick: o.thick, mouth, belly: hip[1] - low, rear, ties: [] };
}

export interface FowlManner extends Style {
  /** How still the head hangs in the air while the body walks: 1 is a pigeon, 0 carries it along. */ bob: number;
  /** Roll and turn of the body from foot to foot, and how far it shifts over the foot that carries. */ waddle: number;
  /** Tilt of the body in the air, against the one on foot. */ level: number;
  /** Wing beats a second and how far they swing, in radians. */ beat: number; power: number;
  /** How far the neck goes out in the air: 1 stretched, 0 drawn in. */ stretch: number;
  /** How often it looks somewhere else. */ busy: number;
  /** How far the heels come up behind and the toes hang in the air. */ flick: number;
  /** Toes trail in the air behind the tail (1), or are drawn up under the belly (0). */ trail: number;
  /** How far the body rears up to brake before it lands. */ flare: number;
  /** How much the hips sink when it walks, in hip heights, so that the legs have room to swing. */ crouch: number;
  /** Stiffness of the neck. */ neck?: number;
}
const base: FowlManner = { lag: 0.5, trot: 1e9, gallop: 1e9, leap: 'gallop', stride: 1.6, quick: 1, swing: 0.85, lift: [0.2, 0.2], turn: 0.8, reach: 1.5, narrow: 1, bob: 0.4, waddle: 0.05, level: 0.2, beat: 5, power: 0.8, stretch: 0.3, busy: 1, flick: 1, trail: 0.5, flare: 0.7, crouch: 0.05 };
export const fowlManner = (o: Partial<FowlManner>): FowlManner => ({ ...base, ...o });

/** What a bird holds. Lengths in lengths of its neck, seen from where the head is at rest unless something else is said. */
export interface Bearing {
  /** Body tilted: front up. */ lean: number; roll: number;
  /** Sunk to the ground: 1 sits on its belly. */ sit: number; /** Hips lower on bent legs, in hip heights. */ drop: number;
  /** Head ahead, up and to the right, and turned: up, to the left, to the right side down. */ hx: number; hy: number; hz: number; pitch: number; yaw: number; tilt: number;
  /** The tip of the bill goes to a height above the ground, hx ahead of the feet (`dip` 1), or to a place on the bird's own body, in metres where it was drawn (`pick` 1). */ dip: number; mouth: number; pick: number; bx: number; by: number; bz: number;
  jaw: number; tail: number; /** Wings away from the body, and up. */ wing: number; open: number;
  /** Right foot drawn up. */ one: number;
}
export const BEARING = ['lean', 'roll', 'sit', 'drop', 'hx', 'hy', 'hz', 'pitch', 'yaw', 'tilt', 'dip', 'mouth', 'pick', 'bx', 'by', 'bz', 'jaw', 'tail', 'wing', 'open', 'one'] as const;
const QUICK = ['hx', 'hy', 'hz', 'pitch', 'yaw', 'mouth', 'tilt', 'jaw', 'dip', 'pick'] as const, CALM = ['lean', 'roll', 'drop', 'tail', 'wing', 'open', 'one'] as const;
export const calm = (): Bearing => Object.fromEntries(BEARING.map((k) => [k, 0])) as unknown as Bearing;
const FLAT: Ground = () => 0;
/** A neck is folded in an S under the feathers and can get this much longer than it looks. */
export const STRETCH = 1.16;

export class Fowl {
  readonly P: Puppet; readonly S: Steps;
  readonly q = calm(); want: Partial<Bearing> = {};
  /** How fast postures change, and the head. */ rate = 5; quick = 14;
  /** Where to look, to the left of straight ahead, or null. */ eye: number | null = null;
  private readonly stout: boolean;
  /** Fast asleep, eyes shut. */ rests = false; private readonly lids = new Lids();
  /** Seconds of ruffling its feathers. */ shake = 0;
  /** Folded wings 0, spread 1, for the shape; the tail likewise. */ open = 0; fan = 0;
  afloat = false; private paddle = Math.random(); private wet = 0;
  /** In the air: 0 on foot, 1 flying. */ air = 0; /** Where in its beat the wings are: 0 up, half a turn down. */ wingAt = Math.random() * TAU; private gear = 0; private effort = 0; private up = 0;
  readonly tall: number;
  /** Half its span in metres, and how high its feet are above the ground while it starts or lands: no wing beats through the ground. */ span = 0; high = 1e9;
  /** On a wire, a lamp or a twig: the tail may hang down behind. */ perched = false;
  private R = new Reach(); private far: number; private t = Math.random() * 60; private go = 0;
  private rel = 0; private thrust = 0; private step = false; private sag = 0; private rise = 0;
  private look = Math.random(); private yawTo = 0; private yaw = 0; private pitchTo = 0; private nod = 0; private tiltTo = 0; private tilt = 0;
  private gy = 0; private fresh = true; private wag = 0; private wagAt = 2 + Math.random() * 6; private crouch = 0;
  /** Asked to jump off: knees bend first. */ ready = false;
  X = 0; Y = 0; Z = 0; a = 0;
  readonly rope: Rope; private readonly into: [number, number];

  constructor(readonly k: FowlBones, readonly m: FowlManner, readonly size = 1) {
    const P = (this.P = new Puppet(k.joints)), n = k.line.length - 1; P.size = size; this.tall = k.hip[1] * size;
    this.S = new Steps(k.soles.flatMap((s) => [s[0] * size, s[2] * size]), this.tall, m);
    for (const l of k.legs) { P.axis(l.j[1], l.p[2][0] - l.p[1][0], l.p[2][1] - l.p[1][1], l.p[2][2] - l.p[1][2]); P.axis(l.j[2], l.p[4][0] - l.p[2][0], l.p[4][1] - l.p[2][1], l.p[4][2] - l.p[2][2]); }
    const stout = (this.stout = k.thick ? k.thick.reduce((s, t) => s + t, 0) / k.thick.length > 0.36 * k.long : false); // a penguin has no waist between breast and head
    this.rope = new Rope(k.line, { root: stout ? 0.9 : 0.4, skull: stout ? 0.5 : 0.25, stiff: stout ? 0.9 : m.neck ?? 0.5, stretch: STRETCH, trunk: stout ? undefined : k.trunk, thick: k.thick, held: stout ? [0.95, 0.8, 0.5, 0.2] : undefined, still: stout ? [0.5, 0.25, 0.1] : undefined });
    this.rope.axes().forEach((a, i) => P.axis(k.neck[i], ...a));
    const a = k.line[n - 1], b = k.line[n], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; this.into = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    this.far = longest(k.legs[0], size) * 0.985;
    // What a foot can do while it stands: as far as the leg reaches from the sunken hip, and what the hidden thigh and the toes add.
    const h = (k.hip[1] * (1 - m.crouch) - k.legs[0].p[4][1]) * size; this.S.most = 2 * (Math.sqrt(Math.max(0.05 * h * h, this.far ** 2 - h * h)) + 0.12 * this.tall) + 0.5 * k.toe * size;
  }
  place(X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) { this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.fresh = true; for (const k of BEARING) this.q[k] = this.want[k] ?? 0; this.S.settle(X, Z, a, ground); this.rel = 0; this.rope.reset(); }

  private ease(dt: number) {
    // A place to preen counts from the moment the head sets out for it.
    if (this.want.pick && this.q.pick < 0.02) { this.q.bx = this.want.bx!; this.q.by = this.want.by!; this.q.bz = this.want.bz!; }
    const { q, want: w } = this, A = gain(this.quick, dt), B = gain(this.rate, dt), go = (k: keyof Bearing, g: number) => { const to = w[k] ?? 0, v = q[k]; if (to !== v) q[k] = Math.abs(to - v) < 1e-6 ? to : v + (to - v) * g; };
    for (const k of QUICK) go(k, A); for (const k of CALM) go(k, B); go('sit', gain(2.6, dt)); if (w.pick) { go('bx', B); go('by', B); go('bz', B); }
  }

  /** How far the body may lean back before its tail touches the ground, with the hips `h` above it. */
  private steep(h: number) { const [x, y] = this.k.rear, s = this.size, l = hyp(x, y) * s; return l < 1e-4 ? 9 : Math.asin(clamp((h - 0.012) / l, -1, 1)) + Math.atan2(y, -x); }
  /** On foot or afloat. The middle of the body is at (X, Z) looking along `a`; Y is the ground, or where the feet would be when it swims. */
  update(dt: number, X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) {
    if (!(dt > 0)) return;
    if (dt > 0.15) dt = 0.15;
    const { P, S, k, m, q, tall: T, size: s } = this, ca = Math.cos(a), sa = Math.sin(a);
    this.t += dt; this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.ease(dt);
    // Down from the air: the legs give, and the wings are folded a moment later.
    if (this.air > 0) { S.settle(X, Z, a, ground); this.rel = 0; this.fresh = true; this.crouch = this.afloat ? 0 : 1.1; this.late = 0.12; }
    this.air = 0; this.gear = 0; this.effort = 0; this.late = Math.max(0, this.late - dt);
    this.open += ((this.late > 0 ? 0.85 : q.open) - this.open) * gain(this.late > 0 ? 6 : 11, dt); this.fan += (0.1 * sat(q.open) - this.fan) * gain(6, dt); this.up += (0.35 - this.up) * gain(this.up < 0.05 ? 30 : 9, dt);
    this.wet += ((this.afloat ? 1 : 0) - this.wet) * (this.fresh ? 1 : gain(6, dt));
    S.update(dt, X, Z, a, ground, q.sit * 0.6);
    this.gy += ((this.afloat ? Y : (S.y[0] + S.y[1]) / 2 * 0.5 + ground(X, Z) * 0.5) - this.gy) * (this.fresh ? 1 : gain(14, dt));
    const on = S.moving && !this.afloat ? 1 : 0; this.go += (on - this.go) * (this.fresh ? 1 : gain(10, dt)); this.fresh = false;
    this.crouch += ((this.ready ? 1 : 0) - this.crouch) * gain(this.ready ? 26 : 11, dt); this.ready = false;
    const go = this.go, hop = m.leap === 'bound', per = S.rate > 0 ? 1 / S.rate : 1, wave = (at: number, n: number) => Math.cos(TAU * n * (S.phase - at)), side = clamp(S.load[0] - S.load[1], -1, 1) * go;
    // ---- body
    const rise = go * (hop ? -Math.min(0.5 * T, 9.81 * (per / TAU) ** 2) * wave(S.lands[0] + S.duty[1] / 2, 1) : 0.018 * T * wave(S.lands[0] + S.duty[1] / 2, 2)), sit = q.sit * (1 - this.wet);
    this.rise = hop ? Math.max(0, rise) : 0; let hy = this.gy + k.hip[1] * s * (1 - 0.24 * this.crouch - (hop ? 0 : m.crouch * go) - q.drop * (1 - this.wet)) - sit * (k.hip[1] - k.belly) * s * 0.97 + rise;
    // No higher than the legs that stand will go.
    let low = 0; if (!this.afloat && sit < 0.4) for (let i = 0; i < 2; i++) if (S.down[i]) { const l = k.legs[i], h = Math.max(0, hyp(S.ahead[i], S.aside[i] * 0.5) - 0.13 * T - (S.ahead[i] < 0 ? 0.5 * k.toe * s : 0)), o = l.p[4]; low = Math.min(low, S.y[i] + o[1] * s + Math.sqrt(Math.max(0.02 * T * T, this.far ** 2 - h * h)) + (1 - smooth(0.1, 0.7, S.load[i])) * 0.3 * T - hy); }
    this.sag += (low - this.sag) * gain(30, dt); hy += this.sag;
    // Swimming it rocks a little, and every stroke pushes.
    let surge = 0, bobF = 0;
    if (this.wet > 0.5) { const v = S.speed; this.paddle = (this.paddle + dt * (0.35 + v * 1.6 / Math.sqrt(T * 6))) % 1; surge = 0.05 * T * Math.sin(this.paddle * TAU * 2) * sat(v * 4); bobF = 0.02 * Math.sin(this.t * 1.3); hy += 0.025 * T * Math.sin(this.t * 1.7); }
    const wob = this.shake > 0 ? Math.sin(this.t * 60) * 0.12 * Math.min(1, this.shake * 4) : 0; this.shake = Math.max(0, this.shake - dt);
    const roll = q.roll + side * -m.waddle * 1.1 + wob + 0.03 * this.wet * Math.sin(this.t * 1.05), yaw = a + side * m.waddle * 0.8, lat = side * m.waddle * T * 0.9, tip0 = q.lean + bobF - 0.16 * this.crouch + (hop ? go * 0.10 * wave(S.lands[0] + S.duty[1], 1) : 0) - clamp(S.speed * go * 0.06 / Math.sqrt(T * 4), 0, 0.12);
    // A tail that would touch the ground is lifted a little, and then the body leans no farther.
    const free0 = this.perched || this.wet > 0.5 ? 9 : this.steep(hy - this.gy), lean = Math.min(tip0, Math.max(-0.25, free0 + 0.16)), lifted = clamp(2.2 * (lean - free0), 0, 0.5);
    // Whoever bends down moves the hips back, so that the weight stays over the feet.
    const back = this.wet > 0.5 ? 0 : 0.30 * T * Math.sin(clamp(-lean, 0, 1.2)) * (hop ? 0.6 : 1), at = k.hip[0] * s + surge - back;
    P.set(k.body, ca * at + sa * lat, hy - Y, -sa * at + ca * lat, lean, yaw, roll);
    // ---- legs
    for (let i = 0; i < 2; i++) this.foot(i);
    // ---- where the head wants to be
    this.glance(dt);
    const l = k.long * s, H = k.line[k.line.length - 1], step = per / (hop ? 1 : 2), amp = 0.5 * S.speed * step * 0.66 * m.bob, v = S.speed * go;
    const air = !S.down[0] ? S.q[0] : !S.down[1] ? S.q[1] : 0, late = air > 0.5;
    if (late && !this.step && v > 0.02) this.thrust = 1; this.step = late;
    if (this.thrust > 0) { const T1 = Math.max(0.05, step * 0.34), d = Math.min(this.thrust, dt / T1); this.rel += ((amp - this.rel) * d) / Math.max(this.thrust, 1e-3); this.thrust -= d; if (this.thrust < 1e-3) this.thrust = 0; } else this.rel -= v * m.bob * dt;
    this.rel = clamp(this.rel, -amp * 1.5 - 0.002, amp * 1.2 + 0.001); if (v < 0.03) this.rel -= this.rel * gain(9, dt);
    const free = 1 - Math.max(q.dip, q.pick, sat(Math.abs(q.yaw)) * 0.9), yh = q.yaw + this.yaw * free, ph = q.pitch + this.nod * free, th = q.tilt + this.tilt * free + wob * 3;
    // At rest it hangs over the feet however the body leans; the bill can be asked to the ground instead.
    let fx = H[0] * s + q.hx * l + this.rel + surge, fy = H[1] * s + q.hy * l - sit * (k.hip[1] - k.belly) * s - q.drop * T * (1 - this.wet) + (this.afloat ? hy - this.gy - k.hip[1] * s : 0) - 0.16 * T * this.crouch, fz = q.hz * l + lat * (1 - m.bob);
    const cy = Math.cos(yh), sy = Math.sin(yh), cp = Math.cos(ph), sp = Math.sin(ph);
    if (q.dip > 0.001) { const mx = (k.mouth[0] - H[0]) * s, my = (k.mouth[1] - H[1]) * s, dx = mx * cp - my * sp, dy = mx * sp + my * cp, tx = k.hip[0] * s + q.hx * l - dx * cy, ty = q.mouth * l - dy, tz = q.hz * l + dx * sy; fx = mix(fx, tx, q.dip); fy = mix(fy, ty, q.dip); fz = mix(fz, tz, q.dip); }
    let gx = ca * fx + sa * fz, gy = this.gy - Y + fy, gz = -sa * fx + ca * fz;
    if (q.pick > 0.001) { P.at(k.body, q.bx, q.by, q.bz); const X1 = P.x, Y1 = P.y, Z1 = P.z; P.set(k.head, 0, 0, 0, ph, a + yh, th); P.way(k.head, k.mouth[0] - H[0], k.mouth[1] - H[1], 0); gx = mix(gx, X1 - P.x * s, q.pick); gy = mix(gy, Y1 - P.y * s, q.pick); gz = mix(gz, Z1 - P.z * s, q.pick); }
    this.reach(gx, gy, gz, ph, a + yh, th, 1.12 + 0.14 * q.pick);
    if (k.jaw >= 0) P.turn(k.jaw, -q.jaw); if (k.eyes >= 0) P.lid(k.eyes, k.head, this.lids.go(dt, this.rests));
    if ((this.wagAt -= dt) < 0) { this.wagAt = 4 + Math.random() * 14; this.wag = 0.6; } this.wag = Math.max(0, this.wag - dt);
    if (k.tail >= 0) P.turn(k.tail, q.tail - lifted - (hop ? 0.25 * sat(Math.sin(this.t * 2.3) * 4 - 3) : 0) - 0.4 * rise / T, Math.sin(this.t * 34) * 0.35 * sat(this.wag * 4) - side * m.waddle * 1.2);
    this.flap(mix(q.wing, this.up, sat(this.open - q.open)), q.wing * 0.3, 0, 0, (1 - this.open) * 0.5 * sat(this.open * 4), 0);
  }
  private late = 0;

  /** One foot, on the ground, swinging, drawn up, or paddling. */
  private foot(i: number) {
    const { P, S, k, m, q, size: s, R, tall: T } = this, l = k.legs[i], o = l.p[4], so = k.soles[i], hop = m.leap === 'bound', z = i ? -1 : 1, down = S.down[i], u = S.q[i], go = this.go, wet = this.wet;
    // The thigh is hidden in the flank, but it swings as well: the shank hangs from a point that goes some way with the foot.
    const c = Math.cos(this.a), n = Math.sin(this.a), give = clamp(S.ahead[i] * 0.32, -0.13 * T, 0.13 * T) * (1 - wet) * (1 - q.sit);
    P.at(k.body, ...l.p[1]); R.hx = P.x + c * give; R.hy = P.y; R.hz = P.z - n * give; P.way(k.body, 0, 0, 1); R.sx = P.x; R.sy = P.y; R.sz = P.z; R.fold = 0;
    const yw = S.yaw[i], cy = Math.cos(yw), sy = Math.sin(yw), dx = (o[0] - so[0]) * s, dy = (o[1] - so[1]) * s, dz = (o[2] - so[2]) * s, tip = k.toe * s, heel = k.heel * s;
    // Flat on the ground, heel up at the end, toes hanging behind the leg and spread again before it lands.
    let f = down ? -0.85 * go * smooth(0.62, 1, u) : u < 0.5 ? -mix(0.85 * go, hop ? 0.9 : 1.25, smooth(0, 0.4, u)) : mix(-(hop ? 0.9 : 1.25), 0.16, smooth(0.5, 0.86, u)) * (1 - smooth(0.90, 1, u));
    f *= m.flick;
    const X = S.x[i] - this.X, Y = S.y[i] - this.Y + (down ? 0 : this.rise * Math.sin(Math.PI * u)), Z = S.z[i] - this.Z;
    // It turns about the tip of the toes when the heel goes up, and about the heel when the toes do.
    const set = () => { const e = f < 0 ? tip : -heel, C = Math.cos(f), N = Math.sin(f), a = e + (dx - e) * C - dy * N; R.fx = X + cy * a + sy * dz; R.fy = Y + (dx - e) * N + dy * C; R.fz = Z - sy * a + cy * dz; };
    set();
    if (down && u > 0.3) for (let e = 0; e < 6 && hyp(R.fx - R.hx, R.fy - R.hy, R.fz - R.hz) > this.far; e++) { f -= 0.14; set(); }
    let hold = down ? 1 : 0, fy = yw;
    const to = (x: number, y: number, w: number) => { R.fx = mix(R.fx, R.hx + (c * x + n * z * 0.02 * T), w); R.fy = mix(R.fy, R.hy + y, w); R.fz = mix(R.fz, R.hz + (-n * x + c * z * 0.02 * T), w); hold *= 1 - w; };
    if (q.one > 0.001 && !i) { to(0.16 * T, -0.28 * T, q.one); f = mix(f, -1.3, q.one); fy = mix(fy, this.a, q.one); }
    if (q.sit > 0.01) { // the shank lies flat on the ground under the belly
      const l1 = hyp(l.p[2][0] - l.p[1][0], l.p[2][1] - l.p[1][1]) * s, l2 = hyp(o[0] - l.p[2][0], o[1] - l.p[2][1]) * s, h = R.hy - (S.y[i] - this.Y) - o[1] * s * 1.4, w = sat(q.sit * 1.1); to(l2 * 0.98 - Math.sqrt(Math.max(0, l1 * l1 - h * h)), -h, w); f = mix(f, 0, w);
    }
    if (wet > 0.01) { // stroke back with spread webs, forward with closed ones; up on its tail it treads the air
      const p = (this.paddle + (i ? 0.5 : 0)) % 1, back = p < 0.45, w = back ? p / 0.45 : (p - 0.45) / 0.55, x = back ? mix(0.35, -0.5, w) : mix(-0.5, 0.35, w * w * (3 - 2 * w)), up = back ? 0 : 0.22 * Math.sin(w * Math.PI);
      P.way(k.body, x, -0.62 + up, 0.05 * z); const r = this.far * 0.95; R.fx = mix(R.fx, R.hx + P.x * r, wet); R.fy = mix(R.fy, R.hy + P.y * r, wet); R.fz = mix(R.fz, R.hz + P.z * r, wet); hold = 0; f = mix(f, (back ? -0.9 : -1.6) + q.lean, wet); fy = this.a;
    }
    limb(s, l, R); lay(P, l, R, hold); P.set(l.j[4], R.x, R.y, R.z, f, fy, 0);
  }

  /** Bring the head to (x, y, z), seen from the animal's place, turned as told, and let the neck follow. */
  private reach(x: number, y: number, z: number, pitch: number, yaw: number, roll: number, slack = this.stout ? 1.01 : 1.12, rounds = 6) {
    const { P, k, rope: r } = this, M = P.m, o = k.body * 12, e = 1 / P.size ** 2, n = r.n * 3, dx = x - M[o + 3], dy = y - M[o + 7], dz = z - M[o + 11];
    P.set(k.head, x, y, z, pitch, yaw, roll); P.way(k.head, this.into[0], this.into[1], 0); const ux = P.x, uy = P.y, uz = P.z, d = 1 / P.size;
    r.solve((M[o] * dx + M[o + 4] * dy + M[o + 8] * dz) * e, (M[o + 1] * dx + M[o + 5] * dy + M[o + 9] * dz) * e, (M[o + 2] * dx + M[o + 6] * dy + M[o + 10] * dz) * e, (M[o] * ux + M[o + 4] * uy + M[o + 8] * uz) * d, (M[o + 1] * ux + M[o + 5] * uy + M[o + 9] * uz) * d, (M[o + 2] * ux + M[o + 6] * uy + M[o + 10] * uz) * d, slack, rounds);
    P.at(k.body, r.p[n], r.p[n + 1], r.p[n + 2]); P.set(k.head, P.x, P.y, P.z, pitch, yaw, roll); r.lay(P, k.body, k.neck, k.head);
  }

  /** Set both wings: up from the shoulder, forward, twisted (front edge up), bent at the wrist and the hand drooping. Folded ones only leave the body a little. */
  private flap(up: number, out: number, sweep: number, twist: number, bend: number, hand = 0) {
    const { P, k } = this, o = this.open;
    for (let i = 0; i < 2; i++) {
      const W = k.wings[i], z = i ? -1 : 1; if (!W.length) continue;
      if (W.length === 1) { P.turn(W[0], 0, z * 1.25 * this.q.open, -z * up); continue; } // a wing in one piece swings out from the flank
      P.turn(W[0], twist * o, z * sweep * o, -z * (up * o + out * (1 - o)));
      P.turn(W[1], twist * 0.3 * o, -z * bend * 0.55 * o, -z * (hand * 0.35) * o);
      P.turn(W[2], twist * 0.6 * o, -z * bend * o, -z * hand * o);
    }
  }

  /** In the air. `climb` is the vertical speed, `bank` lies into a turn, `effort` runs from gliding, 0, to beating hard, 1; `brake` is landing; `speed` over the ground. */
  fly(dt: number, X: number, Y: number, Z: number, a: number, climb: number, bank: number, effort: number, brake: number, reach = 1, slope = 0) {
    const { P, S, k, m, q, tall: T, size: s } = this; if (!(dt > 0)) return; if (dt > 0.15) dt = 0.15;
    this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.t += dt; this.ease(dt); this.wet -= this.wet * gain(8, dt); this.rel -= this.rel * gain(10, dt);
    // It leaves the ground with its wings up, and the first beat goes with the jump.
    if (!this.air) { for (let i = 0; i < 2; i++) S.down[i] = this.afloat ? 0 : 1; this.wingAt = -0.75; this.off = 0; }
    this.off += dt; this.air += (1 - this.air) * gain(5, dt); if (this.air < 0.01) this.air = 0.01;
    this.effort += (effort - this.effort) * gain(8, dt); this.crouch -= this.crouch * gain(20, dt);
    this.open += (reach - this.open) * gain(24, dt);
    const E = this.effort, start = 1 - smooth(0.25, 0.9, this.off), hard = Math.max(brake, start), A = m.power * smooth(0.03, 0.5, Math.max(E, start)) * (1 + 0.45 * hard), small = m.beat > 9;
    this.wingAt = (this.wingAt + dt * TAU * m.beat * (0.78 + 0.34 * E + 0.15 * hard)) % TAU;
    // Down with stretched wings and forward, up again half folded and back: the way down takes a little longer.
    const w = this.wingAt, p = w + 0.35 * Math.sin(w), c = Math.cos(p), v = -Math.sin(p), upw = Math.max(0, v), dnw = Math.max(0, -v), beats = sat(A * 3);
    let flapUp = mix(m.beat > 5 ? 0.22 : 0.10, 0.16 * m.power + A * c * (c > 0 ? 1.1 : 0.85), beats) + (climb < -2 ? 0.2 : 0) * (1 - beats);
    const sweep = beats * (-0.10 - 0.30 * A * c + 0.18 * hard) - (climb < -2 ? 0.15 : 0), twist = beats * (0.45 * upw - 0.32 * dnw) * (0.6 + 0.6 * hard) + 0.12 * brake, bend = beats * (0.15 + (small ? 1.0 : 1.25) * upw * (0.6 + 0.5 * A)) + (1 - beats) * (climb < -2 ? 0.75 : 0.18), hand = beats * (0.55 * upw * -(this.high < 3 ? sat(this.high / (this.span || 1)) : 1) + 0.28 * dnw) - (1 - beats) * 0.12;
    if (this.high < 3 && this.span) { const most = -Math.asin(clamp((this.high + 0.62 * T) / this.span, 0, 1)); if (flapUp < most) flapUp = most; }
    this.up = flapUp;
    const heave = -0.055 * A * Math.sin(p - 0.5) * T / Math.sqrt(m.beat / 3);
    // ---- body
    const pitch = Math.min(1.0, (-m.level + clamp(slope, -0.45, 0.6)) * (1 - brake) + m.flare * brake * (0.7 + 0.3 * sat(E)) + 0.42 * start * smooth(0, 0.07, this.off));
    q.lean += (pitch - q.lean) * gain(16, dt); q.sit = q.drop = 0; const free = this.high < 3 && !this.perched ? this.steep(this.high + T) : 9; if (q.lean > free + 0.16) q.lean = Math.max(-0.1, free + 0.16); const lift = k.hip[1] * s;
    P.set(k.body, 0, lift + heave, 0, q.lean, a, clamp(bank, -1.1, 1.1));
    P.m[k.body * 12 + 3] += Math.cos(a) * k.hip[0] * s; P.m[k.body * 12 + 11] -= Math.sin(a) * k.hip[0] * s;
    // ---- legs: they push it off the ground and are stretched when they leave it, then trail or are drawn up; stretched out ahead for the landing
    this.gear += ((this.off > 0.16 ? 1 : 0) - this.gear) * gain(9, dt); const R = this.R, br = smooth(0.1, 0.6, brake), g = this.gear;
    for (let i = 0; i < 2; i++) {
      const l = k.legs[i], z = i ? -1 : 1; P.at(k.body, ...l.p[1]); R.hx = P.x; R.hy = P.y; R.hz = P.z; P.way(k.body, 0, 0, 1); R.sx = P.x; R.sy = P.y; R.sz = P.z; R.fold = 0;
      const back = mix(0.35, 0.92, m.trail), r = this.far; P.way(k.body, mix(-back, 0.66, br) * r, mix(mix(-0.12, 0.02, m.trail), -0.66, br) * r, 0.04 * r * z); let fx = R.hx + P.x, fy = R.hy + P.y, fz = R.hz + P.z, f = mix(-1.35 + q.lean, 0.5, br);
      if (S.down[i]) {
        const o = l.p[4], tip = k.toe * s, n = -1.1 * smooth(0, 0.08, this.off), dx = (o[0] - k.soles[i][0]) * s - tip, A2 = tip + dx * Math.cos(n) - o[1] * s * Math.sin(n), gx = S.x[i] - X + Math.cos(a) * A2, gy = S.y[i] - Y + dx * Math.sin(n) + o[1] * s * Math.cos(n), gz = S.z[i] - Z - Math.sin(a) * A2, d = hyp(gx - R.hx, gy - R.hy, gz - R.hz);
        if (d > this.far * 1.02) S.down[i] = 0; else { fx = gx; fy = gy; fz = gz; f = n; }
      }
      if (!S.down[i] && g < 0.99 && br < 0.5) { const w = (1 - g) * (1 - g * 0.5); fx = mix(fx, R.hx - Math.cos(a) * r * 0.38, w); fy = mix(fy, R.hy - r * 0.92, w); fz = mix(fz, R.hz + Math.sin(a) * r * 0.38, w); f = mix(f, -1.2, w); }
      R.fx = fx; R.fy = fy; R.fz = fz; limb(s, l, R); lay(P, l, R); P.set(l.j[4], R.x, R.y, R.z, f, a, 0);
    }
    // ---- neck: held out ahead, the head level whatever the body does
    const L = k.long * s, st = m.stretch * (1 - 0.6 * brake) * (1 - 0.5 * start), r = L * mix(0.90, 1.0, st), an = mix(0.30, 0.08, st) + (0.35 + m.level) * Math.max(brake, start) + q.lean * 0.4, A0 = k.line[0]; P.at(k.body, A0[0], A0[1], 0);
    const ox = P.x, oy = P.y, oz = P.z, ca = Math.cos(a), sa = Math.sin(a), yw = clamp(-bank * 0.35, -0.4, 0.4) + this.yaw * 0.3; this.glance(dt);
    this.reach(ox + ca * Math.cos(an) * r, oy + Math.sin(an) * r - heave * 0.8, oz - sa * Math.cos(an) * r, clamp(slope, -0.4, 0.4) * 0.5 - 0.3 * brake, a + yw, clamp(bank, -1, 1) * 0.35, 1.05);
    if (k.jaw >= 0) P.turn(k.jaw, -q.jaw); if (k.eyes >= 0) P.lid(k.eyes, k.head, this.lids.go(dt, this.rests));
    this.fan += (clamp(0.12 + 0.4 * Math.abs(bank) + 0.95 * hard, 0, 1) - this.fan) * gain(10, dt);
    if (k.tail >= 0) P.turn(k.tail, -Math.max(0.55 * brake, clamp(2.2 * (q.lean - free), 0, 0.5)) + 0.1 * start - 0.06 * c * beats, 0, clamp(bank, -0.6, 0.6) * -0.3);
    this.flap(flapUp, 0, sweep, twist, bend, hand);
  }
  private off = 0;

  /** All that a butterfly does: a stiff body and two wings. */
  butterfly(a: number, up: number, pitch: number, roll: number) {
    const { P, k, size: s } = this; P.set(k.body, 0, k.hip[1] * s, 0, pitch, a, roll);
    for (const j of [...k.neck, k.head, k.jaw, k.eyes, k.tail]) if (j >= 0) P.tie(j, k.body);
    for (const l of k.legs) for (const j of [l.j[1], l.j[2], l.j[4]]) P.tie(j, k.body);
    this.open = 1; this.flap(up, 0, 0, 0, 0);
  }

  /** Birds do not turn their eyes, they turn their heads, and they do it in jerks. */
  private glance(dt: number) {
    const on = this.S.moving && !this.afloat;
    if ((this.look -= dt * this.m.busy) < 0) { this.look = 0.5 + Math.random() * 1.9; const back = Math.random() < 0.3; this.yawTo = back ? 0 : (Math.random() - 0.5) * (on ? 0.9 : 2.2); this.pitchTo = back ? 0 : (Math.random() - 0.5) * 0.3; this.tiltTo = Math.random() < 0.2 ? (Math.random() - 0.5) * 0.7 : 0; }
    const e = gain(Math.min(30, 9 + 2 / Math.sqrt(this.tall)), dt); this.yaw += ((this.eye === null ? this.yawTo : clamp(turnBy(0, this.eye), -1.7, 1.7)) - this.yaw) * e; this.nod += (this.pitchTo - this.nod) * e; this.tilt += (this.tiltTo - this.tilt) * e;
  }
}
