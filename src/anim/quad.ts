/** Animals on four legs. The feet decide: they are set down and stay (steps.ts), and hips, shoulders, back and head follow from where they are and how much each
 *  of them carries. On top of that lie posture (standing, grazing, sitting, lying), the rhythm of the gait, and what an animal does all the time without
 *  noticing: breathing, looking round, flicking an ear, shifting its weight. */
import { lay, len, Lids, limb, longest, Puppet, Reach } from './puppet';
import { Rope } from './rope';
import { LOIN, type Skeleton } from './skeleton';
import { clamp, gain, hyp, mix, sat, smooth, Steps, TAU, turnBy, type Ground, type Style } from './steps';

/** How a kind moves besides its steps. Angles in radians, lengths in heights of its hips. */
export interface Manner extends Style {
  /** Bend of the back at either end when it is gathered in a gallop, and how much shorter it gets then. */ flex: number; tuck: number;
  /** How much higher it carries itself at a run than at rest. Rabbits crouch at rest. */ stand: number;
  /** How much hips and shoulders sink at a walk, so that the legs have room to swing. */ crouch: number;
  /** How far neck and head come down in a gallop. */ low: number;
  /** How far hips and shoulders turn with the legs at a walk, and how far the back rolls toward the side that carries. */ sway: number; roll: number;
  /** Turn of the shoulder blade per step. */ blade: number;
  /** How far the heel comes up before the foot leaves the ground, fore and hind. */ heel: [number, number];
  /** Fold of the wrist in the air. */ fold: number; /** How far a hand that is drawn hanging lifts its fingers to stand on. */ palms: number;
  /** Nod of the neck at a walk, and in a gallop. */ nod: [number, number];
  /** How the tail hangs or stands, and how much it swishes by itself. */ tail: number; swish: number;
  /** How it lies: like a cat with its forearms ahead, or like a cow with everything folded under. */ lies: 'paws' | 'folded';
  /** Which end gets up first. Horses and dogs begin in front, cattle, deer and camels behind. */ first: 'front' | 'hind';
  /** Sits like a dog, like one with its neck stretched forward, or upright on its bottom like a bear or an ape. */ sits: 'dog' | 'low' | 'up';
  /** How busy its head is: 1 is a dog, 3 a squirrel, 0.4 a cow. */ busy: number;
  /** How gladly it rests one hind foot on its tip while it stands about, as horses do: 0 never, 1 half of the time. */ slack: number;
  /** Shoulders come down by this much at most when the neck alone does not reach the ground, and what share of its length the neck goes down before they do. */ stoop: number; dive: number;
}
const base: Manner = { lag: 0.22, trot: 1.9, gallop: 5, leap: 'gallop', stride: 1, quick: 1.15, swing: 1, lift: [0.13, 0.10], turn: 0.75, reach: 1, narrow: 0.7, flex: 0.12, tuck: 0.04, stand: 0, crouch: 0.022, low: 0.2, sway: 0.10, roll: 0.035, blade: 0.5, heel: [0.7, 0.6], fold: 1.0, palms: 0, nod: [0.05, 0.12], tail: 0, swish: 1, lies: 'folded', first: 'hind', sits: 'dog', busy: 1, slack: 0, stoop: 0.17, dive: 0.94 };
export const manner = (o: Partial<Manner>): Manner => ({ ...base, ...o });

/** What an animal holds: 0 everywhere is standing as it was drawn. */
export interface Stance {
  /** How far hips and shoulders have sunk: 1 is belly on the ground. */ hip: number; sho: number;
  /** The whole trunk tilted up in front. */ pitch: number; roll: number; /** Back rounded upward, in radians at either end. */ arch: number;
  /** Neck and head up, both against the world, and to the left. */ neck: number; head: number; nyaw: number; hyaw: number; jaw: number;
  /** Height above the ground the mouth goes to, if `dip` is 1. */ mouth: number; dip: number;
  tail: number; /** Bend of the tail from joint to joint, and how far it swings one way at first and the other way at the tip, like an S. */ curl: number; ess: number; tyaw: number;
  /** Fore and hind legs folded for lying or sitting. */ tf: number; th: number;
  /** Hind legs of someone who sits upright: feet ahead. */ up: number; /** The hips come down until the bottom is on the ground, however the trunk stands. */ seat: number;
  /** Forefeet leave the ground for a point ahead of the shoulders and below them: right and left, forward, up, and toward the middle. */ hr: number; hl: number; hx: number; hy: number; hz: number; /** Hands take turns, back and forth by this much. */ beat: number;
  /** The left hand is this much farther ahead, higher and closer to the middle than the right one. */ lx: number; ly: number; lz: number; /** Right and left hand are at the mouth instead. */ mr: number; ml: number;
  /** Feet ahead of their usual places, forefeet and hind feet, forefeet wide apart. */ ff: number; fh: number; wide: number;
  /** One hind foot rests on its tip: the right one (1) or the left one (-1). */ cock: number;
  /** One hind foot at the neck, scratching in time with `beat`: the right one (1) or the left one (-1). */ kick: number;
  /** Body forward, in hip heights. */ bx: number;
  /** Ears forward, or laid back below zero. */ ears: number; rise: number;
  /** Rolled over from lying: flat on its right side (1) or on its left one (-1), legs stretched out. */ flat: number; /** Curled up to the left (1) or to the right (-1), nose to tail. */ ring: number;
}
export const KEYS = ['hip', 'sho', 'pitch', 'roll', 'arch', 'neck', 'head', 'nyaw', 'hyaw', 'jaw', 'mouth', 'dip', 'tail', 'curl', 'ess', 'tyaw', 'tf', 'th', 'up', 'seat', 'hr', 'hl', 'hx', 'hy', 'hz', 'beat', 'lx', 'ly', 'lz', 'mr', 'ml', 'ff', 'fh', 'wide', 'cock', 'kick', 'bx', 'ears', 'rise', 'flat', 'ring'] as const;
/** Neck and head take a little longer than the rest, which goes at one pace. Hips, shoulders and folded legs have an order of their own: see ease(). */
const SOFT = ['neck', 'head', 'dip', 'mouth'] as const, EVEN = KEYS.filter((k) => !['hip', 'sho', 'tf', 'th', 'up', 'seat', 'bx', 'pitch', 'beat', 'jaw', 'cock', 'flat', 'kick', ...SOFT].includes(k));
export const upright = (): Stance => Object.fromEntries(KEYS.map((k) => [k, 0])) as unknown as Stance;

/** However far a leg has to reach, belly and breast keep this much more height than lying down. */
const CLEAR = 1.35;
const FLAT: Ground = () => 0;
/** How far one lies over who lies on its side. */
const OVER = 1.44;
/** A number on a lazy spring. */
class Lazy { v = 0; private s = 0; go(to: number, stiff: number, damp: number, dt: number) { const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n; for (let i = 0; i < n; i++) { this.s += ((to - this.v) * stiff * stiff - this.s * 2 * damp * stiff) * h; this.v += this.s * h; } return this.v; } }

export class Quad {
  readonly P: Puppet;
  readonly S: Steps;
  /** The posture now, and the one it is on its way to. */
  readonly q = upright(); want: Partial<Stance> = {};
  /** How quickly postures change; lying down takes its own time. */ rate = 4;
  /** Where to look: turn from straight ahead (left is positive) and up. Null for whatever takes its fancy. */ eye: number | null = null; eyeUp = 0;
  /** Ahead of anything else: seconds of wagging, and of shaking itself dry. */ wag = 0; shake = 0;
  /** Fast asleep, eyes shut. */ rests = false; private readonly lids = new Lids();
  /** In the air, in the middle of a jump, and how fast it rises then. */ aloft = false; climb = 0; private fly = 0; private tip = 0; private flew = false;
  /** Afloat: the legs paddle and carry nothing. */ afloat = false; private wet = 0; private paddle = Math.random();
  readonly tall: number;
  private readonly R = new Reach();
  private readonly far: [number, number];
  /** How far a foot can go under the body, walking and running: a kangaroo walks on its hands as well and hops on its feet alone. */ private readonly most: [number, number];
  /** Where folded feet lie, forward and to the right of the middle: the steps put them there, so that they find the ground under them. */ private readonly folded = new Float64Array(8);
  private gh = 0; private gc = 0; private fresh = true;
  private t = Math.random() * 60; private look = Math.random() * 2; private ny = 0; private hd = 0; private nyTo = 0; private hdTo = 0;
  private flickAt = [1 + Math.random() * 4, 1 + Math.random() * 6]; private flick = [0, 0];
  private shift = 0; private shiftTo = 0; private shiftAt = 2;
  private readonly tail: { y: Lazy; p: Lazy }[]; private ear = new Lazy(); private lastY = 0; private vy = 0;
  /** Rolled over: how far, to which side, and by what angle. */ private lain = 0; private onto = 1; private over = 0;
  private bend = 0; private go = 0; private dh = 0; private dc = 0; private stoop = 0; private tiltH = 0; private tiltTo = 0;
  /** The line from the hips to the shoulders at rest. */ private readonly lean: [number, number];
  readonly rope: Rope; private readonly into: [number, number]; /** How far below its joint a skull can reach. */ private readonly chin: number; /** Neck at rest: angle and length of the straight way from its foot to the skull. */ private readonly slant: number; private readonly chord: number;
  /** Where everything is seen from: the middle of the body on the ground. */ X = 0; Y = 0; Z = 0; a = 0;
  /** By how much a leg was too short for its foot, in metres, for the tests. */ strain = 0;

  constructor(readonly k: Skeleton, readonly m: Manner, readonly size = 1) {
    const P = (this.P = new Puppet(k.joints)); P.size = size; const T = (this.tall = k.hip[1] * size);
    const mid = (k.hip[0] + k.sho[0]) / 2, trunk = hyp(k.sho[0] - k.hip[0], k.sho[1] - k.hip[1]); this.lean = [(k.sho[0] - k.hip[0]) / trunk, (k.sho[1] - k.hip[1]) / trunk];
    this.S = new Steps(k.soles.flatMap((s) => [(s[0] - mid) * size, s[2] * size]), T, m);
    for (const l of k.legs) for (let i = 0; i < 4; i++) { const j = l.j[i], n = i === 2 && l.j[3] < 0 ? 3 : i + 1; if (j >= 0) P.axis(j, l.p[n][0] - l.p[i][0], l.p[n][1] - l.p[i][1], l.p[n][2] - l.p[i][2]); }
    for (const l of k.legs) l.half?.forEach((j, i) => { if (j < 0) return; const [a, b, c] = [l.p[i + 1], l.p[i + 2], l.j[3] < 0 ? l.p[4] : l.p[i + 3]], u = len(a, b) || 1, v = len(b, c) || 1; P.axis(j, (b[0] - a[0]) / u + (c[0] - b[0]) / v, (b[1] - a[1]) / u + (c[1] - b[1]) / v, (b[2] - a[2]) / u + (c[2] - b[2]) / v); });
    this.far = [longest(k.legs[0], size) * 0.994, longest(k.legs[2], size) * 0.994];
    // How far a foot can go under the body while it stands: what the leg reaches, what the shoulder blade adds, and the way it rolls over its toes.
    const half = [0, 2].map((i) => { const l = k.legs[i], h = l.p[1][1] * size * (1 - m.crouch) - l.p[4][1] * size, r = this.far[i ? 1 : 0]; return Math.sqrt(Math.max(0.04 * h * h, r * r - h * h)) + (i ? 0.05 * T : Math.min(0.5, m.blade * 0.35) * (l.p[0][1] - l.p[1][1]) * size); });
    this.most = [m.crawl ? 0.9 * this.far[0] : 2 * Math.min(...half) + 0.6 * k.tips[1] * size + 0.05 * T, 0]; this.most[1] = m.crawl ? 2 * half[1] + 0.6 * k.tips[1] * size + 0.05 * T : this.most[0]; this.S.most = this.most[0];
    this.tail = k.tail.map(() => ({ y: new Lazy(), p: new Lazy() }));
    const n = k.line.length - 1, A = k.line[0], C = k.line[n - 1], H = k.line[n], l = hyp(H[0] - C[0], H[1] - C[1]) || 1;
    this.slant = Math.atan2(H[1] - A[1], H[0] - A[0]); this.chord = hyp(H[0] - A[0], H[1] - A[1]) * size; this.into = [(H[0] - C[0]) / l, (H[1] - C[1]) / l];
    this.chin = Math.max(0, ...k.under.map((u) => Math.hypot(...u))) * size;
    this.rope = new Rope(k.line, { root: 0.35, skull: 0.25, stiff: 0.6, stretch: 1.05, held: n > 4 ? [1, 0.75, 0.4, 0.15] : [0.9, 0.5, 0.15], still: n > 4 ? [0.4, 0.12] : [0.25], give: 0.03, trunk: k.trunk, thick: k.thick }); this.rope.axes().forEach((a, i) => P.axis(k.neck[i], ...a));
  }

  /** Be there at once, in the posture that is wanted. */
  place(X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) {
    this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.fresh = true;
    for (const k of KEYS) this.q[k] = this.want[k] ?? 0;
    this.S.settle(X, Z, a, ground); this.stoop = 0; this.rope.reset();
  }
  /** Be somewhere else at once, in the posture it is in: as when it takes hold of a trunk, or is set down far away. */
  jump(X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) { this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.fresh = true; this.dh = this.dc = 0; this.S.settle(X, Z, a, ground); }
  /** How high hips (0), shoulders (1) or skull (2) lie above the ground, rolled over by an angle, in metres. */
  private lies(which: 0 | 1 | 2, by = Math.abs(this.over)) { const l = this.k.roll[which], u = Math.min(7.999, (by * 16) / Math.PI), i = Math.floor(u); return mix(l[i], l[i + 1], u - i) * this.size; }
  /** Lying down and getting up: how far, 0 to 1. */ get down() { return Math.min(this.q.hip, this.q.sho); }

  /** Whoever stands about for long rests a hind foot, then the other one. */
  private lazy(dt: number) {
    if (!this.m.slack) return 0; const w = this.want, calm = !this.S.moving && !w.hip && !w.dip && !w.pitch && this.q.hip < 0.05; if (!calm) { this.foot = 0; this.footAt = 3 + Math.random() * 6; return 0; }
    if ((this.footAt -= dt) < 0) { this.foot = this.foot || Math.random() > this.m.slack ? 0 : Math.random() < 0.5 ? 1 : -1; this.footAt = this.foot ? 9 + Math.random() * 16 : 3 + Math.random() * 8; }
    return this.foot;
  }
  private foot = 0; private footAt = 4 + Math.random() * 6;
  private ease(dt: number) {
    const { q, want: w, rate: r } = this;
    const A = gain(r, dt), B = gain(r * 0.8, dt);
    for (const k of EVEN) { const to = w[k] ?? 0, v = q[k]; if (to !== v) q[k] = Math.abs(to - v) < 1e-6 ? to : v + (to - v) * A; }
    for (const k of SOFT) { const to = w[k] ?? 0, v = q[k]; if (to !== v) q[k] = Math.abs(to - v) < 1e-6 ? to : v + (to - v) * B; }
    { const to = q.seat > 0.72 || !w.seat ? w.kick ?? 0 : 0; q.kick += (to - q.kick) * A; if (Math.abs(q.kick) < 1e-4 && !to) q.kick = 0; } // it sits down before it lifts a hind foot
    q.beat += ((w.beat ?? 0) - q.beat) * gain(60, dt); q.jaw += ((w.jaw ?? 0) - q.jaw) * gain(14, dt); q.cock += ((w.cock ?? this.lazy(dt)) - q.cock) * gain(1.6, dt);
    // Down on the knees of the forelegs first and then the hindquarters, or on its haunches first; and up again, each kind with the end it prefers.
    const cow = this.m.lies === 'folded', T = 1.1 * Math.sqrt(this.tall / 0.6) + 0.35, v = dt / T, go = (k: 'hip' | 'sho' | 'tf' | 'th' | 'up' | 'seat' | 'bx' | 'pitch', on: boolean, s = 1) => { if (!on) return; const to = w[k] ?? 0, d = to - q[k]; const far = Math.abs(d); q[k] += Math.sign(d) * Math.min(far, v * s * Math.min(1, 0.25 + far * 3)); };
    const H = w.hip ?? 0, C = w.sho ?? 0, dn = H > q.hip + 0.01 || C > q.sho + 0.01, hind = this.m.first === 'hind';
    // Over on its side once it lies, and back on its belly before it gets up.
    { const f = q.hip > 0.93 && q.sho > 0.9 ? w.flat ?? 0 : 0, d = f - q.flat; q.flat += Math.sign(d) * Math.min(Math.abs(d), v * (f ? 0.75 : 1.1)); if (Math.abs(q.flat) > 0.05 && !w.flat) { go('tf', !!w.tf); go('th', !!w.th); return; } }
    const front = dn ? cow || q.hip > H * 0.55 : !hind || q.hip < 0.35 + H, back = dn ? !cow || q.sho > C * 0.55 : hind || q.sho < 0.45 + C;
    go('tf', front, 1.5); go('sho', front && (dn || q.tf < 0.75 + (w.tf ?? 0))); go('th', back, 1.4); go('hip', back); go('seat', back); go('up', back, 1.3); go('bx', true, 0.8); go('pitch', true, 1.4);
  }

  /** One moment on: the middle of the body is at (X, Z) and looks along `a` (0 faces +x, a quarter turn -z). Y is the ground there. */
  update(dt: number, X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) {
    if (!(dt > 0)) return;
    if (dt > 0.15) dt = 0.15; // as long as it takes to come round again out of the picture
    const { P, S, k, m, q, tall: T, size: s } = this, ux = X - this.X, uz = Z - this.Z;
    if (!(hyp(ux, uz) < 1.5 + 40 * dt) || Math.abs(Y - this.Y) > 1.2 + 20 * dt) this.jump(X, Y, Z, a, ground);
    this.t += dt; this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.strain = 0;
    this.ease(dt);
    const D0 = (k.sho[0] - k.hip[0]) * s, dy0 = (k.sho[1] - k.hip[1]) * s, tilt0 = Math.atan2(dy0, D0), ca = Math.cos(a), sa = Math.sin(a);
    // Where the feet belong follows from where hips and shoulders are in this posture.
    S.most = mix(this.most[0], this.most[1], S.run); const run = S.run, leap = S.leap, th = this.pitchOf(), hipF = -D0 / 2 + q.bx * T, shoF = hipF + (D0 * Math.cos(th)) / Math.max(0.2, Math.cos(tilt0));
    for (let i = 0; i < 4; i++) { const b = k.soles[i], g = i < 2; S.home[i * 2] = g ? shoF + (b[0] - k.sho[0]) * s + q.ff * T : -D0 / 2 + (b[0] - k.hip[0]) * s + q.fh * T; S.home[i * 2 + 1] = b[2] * s * (1 + (g ? q.wide : m.leap === 'bound' ? 0.35 * leap : 0)); }
    for (let i = 0; i < 4; i++) { const w = smooth(0.5, 0.95, i < 2 ? q.tf : Math.max(q.th, q.up)); if (w > 0) for (const e of [i * 2, i * 2 + 1]) S.home[e] = mix(S.home[e], this.folded[e], w); }
    this.fly += ((this.aloft ? 1 : 0) - this.fly) * gain(this.aloft ? 16 : 22, dt); this.tip += (this.aloft ? clamp(this.climb * 0.035, -0.28, 0.3) - this.tip : -this.tip) * gain(10, dt); if (this.aloft) { ground = () => Y; S.load.fill(1); S.ahead.fill(0); this.flew = true; } else { if (this.flew) S.land(X, Z, a, ux / dt, uz / dt, ground); this.flew = false; S.update(dt, X, Z, a, ground, Math.min(0.9, Math.max(q.hip, q.sho))); }
    { const u = Math.abs(q.flat); this.lain = u * u * (3 - 2 * u); if (u) this.onto = Math.sign(q.flat); this.over = OVER * this.lain * this.onto; }
    const e = this.fresh ? 1 : gain(9, dt), up = (f: number) => ground(X + ca * f, Z - sa * f);
    const ug = up(-D0 / 2), uc = up(D0 / 2); this.gh += (ug - this.gh) * e; this.gc += (uc - this.gc) * e; this.fresh = false;

    // ---- hips and shoulders
    const per = S.rate > 0 ? 1 / S.rate : 1, on = S.moving ? 1 : 0; this.go += (on - this.go) * gain(7, dt);
    this.wet += ((this.afloat ? 1 : 0) - this.wet) * gain(4, dt); this.paddle = (this.paddle + (dt * (0.5 + S.speed * 0.9)) / Math.sqrt(T + 0.15)) % 1; const wet = this.wet;
    const go = this.go * (1 - wet), ph = S.phase, wave = (at: number, n: number) => Math.cos(TAU * n * (ph - at)), g = 9.81, hop = m.leap === 'hop';
    const beat = (r: number, l: number, d: number) => { // up in the middle of a stand at a walk, down there when running
      const cr = S.lands[r] + d / 2, cl = S.lands[l] + d / 2, half = Math.abs(Math.abs(cr - cl) - 0.5) < 0.2, cm = cr + ((((cl - cr + 0.5) % 1) + 1) % 1 - 0.5) / 2;
      const fly = sat((0.58 - d) / 0.16), two = g * (per / (2 * TAU)) ** 2, one = g * (per / TAU) ** 2;
      return leap > 0.5 || (m.crawl && !run) || !half ? -Math.min(0.14 * T, one) * (0.35 + 0.65 * fly) * wave(cm, 1) * Math.max(leap, 0.3) : mix(0.014 * T * Math.min(1, S.speed / Math.sqrt(T * 2)), -Math.min(0.05 * T, two) * (0.4 + 0.6 * fly), run) * wave(cr, 2);
    };
    const bobH = beat(2, 3, S.duty[1]) * go * (hop && leap > 0.5 ? 2 : 1), bobC = hop && leap > 0.5 ? bobH : beat(0, 1, S.duty[0]) * go, lift = go * (run * (m.stand - 0.03) - (1 - run) * m.crouch) * (1 - Math.max(q.hip, q.sho));
    let hy = this.gh + wet * T * (0.03 * Math.sin(this.t * 1.9) - 0.10) + k.hip[1] * s * (1 + lift) - q.hip * (k.hip[1] - k.lie[0]) * s + bobH + q.rise * T, cy = this.gc + wet * T * 0.03 * Math.sin(this.t * 1.9 + 0.8) + k.sho[1] * s + lift * T - q.sho * (k.sho[1] - k.lie[1]) * s - this.stoop * (1 - q.sho) * T + bobC + q.rise * T;
    // The back: arched when all four feet are gathered under it, long and flat when it is stretched.
    const G = leap * go * wave(0.90, 1), arch = q.arch + m.flex * (G > 0 ? G : 0.22 * G), D = D0 * (1 - m.tuck * Math.max(0, G) + 0.25 * m.tuck * Math.max(0, -G) - 0.10 * q.arch), reach = hyp(D, dy0);
    // Weight: toward the side that carries.
    const wl = S.load[0] + S.load[1] + S.load[2] + S.load[3] || 1, side = ((S.load[0] + S.load[2] - S.load[1] - S.load[3]) / wl) * go * (1 - run);
    if ((this.shiftAt -= dt) < 0) { this.shiftAt = 4 + Math.random() * 9; this.shiftTo = (Math.random() - 0.5) * 0.07 * T; }
    this.shift += ((go > 0.1 || q.hip > 0.1 ? 0 : this.shiftTo) - this.shift) * gain(1.6, dt);
    const lat = side * Math.abs(k.soles[2][2]) * s * (0.10 + m.roll * 3) + this.shift - q.cock * 0.03 * T + 0.25 * this.over * (k.lie[0] + k.roll[0][8]) * s;
    this.bend += (clamp(S.spin * 0.22, -0.35, 0.35) + 0.85 * q.ring - this.bend) * gain(5, dt);
    const amp = (go * (1 - leap)) / T, yh = clamp((S.ahead[2] - S.ahead[3]) * amp * m.sway * 1.6, -0.25, 0.25), yc = clamp((S.ahead[0] - S.ahead[1]) * amp * m.sway * 1.6, -0.25, 0.25);
    const rh = clamp((S.load[3] - S.load[2]) * m.roll * go * (1 - leap), -0.2, 0.2) + q.cock * 0.045, rc = clamp((S.load[1] - S.load[0]) * m.roll * go * (1 - leap), -0.2, 0.2);
    const wob = this.shake > 0 ? Math.sin(this.t * 44) * Math.min(1, this.shake * 3) * 0.16 : 0; this.shake = Math.max(0, this.shake - dt);
    const swim = wet * Math.sin(this.paddle * TAU), aH = a - this.bend * 0.7 + yh - 0.07 * swim, aC = a + this.bend * 0.7 + yc + 0.05 * swim, breath = (this.rests ? 1.7 : 1) * Math.sin(this.t * (1.5 + 2.4 * Math.min(1, 0.12 / T) + 3 * run)) * (0.010 + 0.012 * run);
    const f0 = hipF + (D0 - D) / 2, f1 = hipF + (D0 + D) / 2;
    // Nobody can lift the hips farther than the legs that stand will go. With a forefoot down in the street the breast comes close to the curb.
    let low = 1e9, lowC = 1e9, deep = 0;
    for (let i = 0; i < 4; i++) {
      const fore = i < 2, air = !S.down[i]; if (wet > 0.3 || this.aloft || (air && S.q[i] < 0.4) || (fore ? Math.max(q.tf, i ? q.hl : q.hr) : Math.max(q.th, q.up)) > 0.3) continue;
      const l = k.legs[i], f = (fore ? f1 : f0) + (fore ? Math.sin(this.swing(i)) * (l.p[0][1] - l.p[1][1]) * s : 0), z = k.soles[i][2] * s, o = l.p[4], u = air ? 0 : S.q[i], roll = u > 0.55 ? smooth(0.55, 1, u) * k.tips[fore ? 0 : 1] * s : 0, dx = S.x[i] - X - (ca * f + sa * z) + (o[0] - k.soles[i][0]) * s * ca + roll * ca, dz = S.z[i] - Z - (-sa * f + ca * z) - (o[0] - k.soles[i][0]) * s * sa - roll * sa, h = hyp(dx, dz), r = this.far[fore ? 0 : 1] * 1.004, y = (air ? S.to[i * 3 + 1] : S.y[i]) + (o[1] - k.soles[i][1]) * s * (1 + 0.35 * (u > 0.55 ? smooth(0.55, 1, u) : 0)) + Math.sqrt(Math.max(0.05 * r * r, r * r - h * h)) + (air ? (1 - smooth(0.4, 0.82, S.q[i])) * 0.3 : u > 0.5 ? (1 - smooth(0.05, 0.5, S.load[i])) * 0.12 : 0) * T; // before a foot lands the hips come down for it
      if (fore) { lowC = Math.min(lowC, y); deep = Math.max(deep, this.gc - (air ? S.to[i * 3 + 1] : S.y[i])); } else low = Math.min(low, y);
    }
    const gv = gain(this.fly > 0.05 ? 80 : 26, dt); this.dh += (Math.min(0, Math.max(low, Math.min(Y, this.gh, ug) + k.lie[0] * s * CLEAR) - hy) - this.dh) * gv; this.dc += (Math.min(0, Math.max(lowC, Math.min(Y, this.gc, uc) + k.lie[1] * s * (CLEAR - 0.5 * sat((2 * deep) / T))) - cy) - this.dc) * gv;
    if (q.pitch < 0.15) { hy += this.dh; cy += this.dc; }
    if (this.lain) { hy += this.lies(0) - mix(this.lies(0, 0), k.lie[0] * s, this.lain); cy += this.lies(1) - mix(this.lies(1, 0), k.lie[1] * s, this.lain); }
    // The trunk stands on four legs, or on two and holds itself up.
    const free = hop ? Math.max(q.hr, q.hl) : q.up, slope = (y: number) => mix(Math.asin(clamp((cy - y) / reach, -0.95, 0.95)), tilt0, free) + q.pitch + this.tip;
    if (q.seat > 0.001) { let y = hy; for (let e = 0; e < 4; e++) { const w = slope(y) - tilt0 + arch, c = Math.cos(w), n = Math.sin(w); let d = 0; for (const u of k.rump) d = Math.max(d, -(u[0] * n + u[1] * c)); y = this.gh + d * s; } hy = mix(hy, y, q.seat); }
    const tl = slope(hy), tr = tl - tilt0;
    const X0 = ca * f0 + sa * lat, Z0 = -sa * f0 + ca * lat, Y0 = hy - Y, fx = f0 + reach * Math.cos(tl), X1 = ca * fx + sa * lat, Y1 = Y0 + reach * Math.sin(tl), Z1 = -sa * fx + ca * lat;
    const pH = tr + arch, pC = tr - arch * 0.85, rH = q.roll + rh + wob - 0.05 * swim + this.over, rC = q.roll * 0.8 + rc - wob + 0.07 * swim + this.over;
    P.set(k.body, X0, Y0, Z0, pH, aH, rH); P.set(k.chest, X1, Y1, Z1, pC, aC, rC);
    { // The small of the back lies on a curve that leaves the hips and meets the ribs in their own directions.
      const u = LOIN, L = hyp(D0, dy0), cx = Math.cos(tilt0), cyy = Math.sin(tilt0), h1 = (((u - 2) * u + 1) * u) * L, h2 = ((u - 1) * u * u) * L, w = u * u * (3 - 2 * u), d1 = ((3 * u - 4) * u + 1) * L, d2 = (3 * u - 2) * u * L, e1 = 6 * u * (1 - u);
      P.way(k.body, cx, cyy, 0); const ax = P.x, ay = P.y, az = P.z; P.way(k.chest, cx, cyy, 0); const bx = P.x, by = P.y, bz = P.z;
      const tx = e1 * (X1 - X0) + d1 * ax + d2 * bx, ty = e1 * (Y1 - Y0) + d1 * ay + d2 * by, tz = e1 * (Z1 - Z0) + d1 * az + d2 * bz;
      P.set(k.loin, X0 + (X1 - X0) * w + h1 * ax + h2 * bx, Y0 + (Y1 - Y0) * w + h1 * ay + h2 * by, Z0 + (Z1 - Z0) * w + h1 * az + h2 * bz, Math.atan2(ty, hyp(tx, tz)) - tilt0, aH + turnBy(aH, Math.atan2(-tz, tx)), mix(rH, rC, u));
    }

    // ---- legs
    this.head(dt, go, leap, run, wave, wob, yc);
    for (let i = 0; i < 4; i++) this.leg(i, i < 2 ? q.tf : Math.max(q.th, q.up));
    this.flicks(dt, leap * go);
    // ---- tail: the farther out, the later
    const yv = clamp((aH - a) * 2, -0.4, 0.4), v = Math.abs(hy - this.lastY) > 0.5 * T + 20 * dt ? 0 : (hy - this.lastY) / dt; this.lastY = hy; this.vy += (clamp(v, -3, 3) - this.vy) * gain(20, dt);
    const L = k.tail.length, quick = 11 / Math.sqrt(T / 0.5 + 0.08), wagW = this.wag > 0 ? Math.sin(this.t * 19) * 0.55 : 0; this.wag = Math.max(0, this.wag - dt);
    const swish = (Math.sin(this.t * 1.3) * Math.sin(this.t * 0.37 + 1) * 0.30 + Math.max(0, Math.sin(this.t * 0.23 + 2) - 0.86) * 5 * Math.sin(this.t * 6)) * m.swish * (1 - 0.5 * go) * (1 - this.lain);
    let py = 0, pp = 0, p0 = 0;
    for (let i = 0; i < L; i++) {
      const o = this.tail[i], u = (i + 1) / L, ty = i ? py : -yv - this.bend + swish * 0.5 + wagW + q.tyaw, rest = q.curl + q.ess * Math.cos((Math.PI * (i - 1)) / Math.max(1, L - 2)), tp = i ? rest + (pp - p0) * 0.6 : (p0 = m.tail + q.tail) - (this.vy * 0.10) / Math.sqrt(T + 0.15);
      py = o.y.go(ty, quick * (1.5 - 0.5 * u), 0.55, dt); pp = o.p.go(tp, quick * (1.4 - 0.4 * u), 0.6, dt); if (i) p0 = rest;
      const tq = pp + (i ? 0 : pH * 0.8); const tw = (i ? 0.55 : 0.8) * py + (i ? swish * 0.25 : 0), e = i + 1 < L ? k.joints[k.tail[i + 1]] : { x: 2 * k.joints[k.tail[i]].x - (k.joints[k.tail[i - 1]]?.x ?? 0), y: 2 * k.joints[k.tail[i]].y - (k.joints[k.tail[i - 1]]?.y ?? 0), z: 0 };
      P.turn(k.tail[i], -tq * (1 - 0.6 * this.lain), tw);
      const j = k.joints[k.tail[i]], g = this.gh - Y; let yw = tw, bow = -tq * (1 - 0.6 * this.lain);
      if (this.lain > 0.02) { // over on its side it hangs down to the ground sideways
        const y0 = P.at(k.tail[i], j.x, j.y, 0).y, l = hyp(e.x - j.x, e.y - j.y) * s, to = Math.max(-0.75 * l, g + 1.2 * Math.max(k.brush[i], k.brush[i + 1] ?? 0) * s - y0); for (let n = 0; n < 2; n++) { const y1 = P.at(k.tail[i], e.x, e.y, 0).y, by = Math.asin(clamp(to / l, -1, 1)) - Math.asin(clamp((y1 - y0) / l, -1, 1)); P.turn(k.tail[i], bow, (yw -= clamp(by, -0.9, 0.9) * this.onto * this.lain)); }
      }
      // It lies on the ground rather than in it.
      if (L > 1 && this.lain < 0.95) {
        const y0 = P.at(k.tail[i], j.x, j.y, 0).y; let up = 0;
        const over = (x: number, y: number, lo: number) => { const y1 = P.at(k.tail[i], j.x + x, j.y + y, 0).y; if (y1 < lo) { const l = hyp(x, y) * s; up = Math.max(up, Math.asin(clamp((lo - y0) / l, -1, 1)) - Math.asin(clamp((y1 - y0) / l, -1, 1))); } };
        over(e.x - j.x, e.y - j.y, g + 0.03 * T); for (const [x, y] of k.tube[i]) over(x, y, g); if (up > 0) P.turn(k.tail[i], bow - Math.min(1.2, up / Math.max(0.3, Math.cos(this.over))), yw);
      }
    }
    for (const [j, u] of k.ties) { P.tie(j, u); P.m[j * 12 + 7] += 0.22 * T * q.hip; } // an udder gives way to the ground
    // Breathing swells the ribs a little, sideways more than up.
    for (const [j, w] of [[k.chest, 1], [k.loin, 0.7]]) { const o = j * 12, M = P.m, y0 = k.sho[1]; for (let r = 0; r < 12; r += 4) { const z = M[o + r + 2] * breath * 1.6 * w, y = M[o + r + 1] * breath * w; M[o + r + 2] += z; M[o + r + 1] += y; M[o + r + 3] -= y * y0; } }
  }

  private pitchOf() { const { k, q, size: s } = this, D = (k.sho[0] - k.hip[0]) * s, d0 = (k.sho[1] - k.hip[1]) * s, d = d0 - this.stoop * this.tall - q.sho * (k.sho[1] - k.lie[1]) * s + q.hip * (k.hip[1] - k.lie[0]) * s; return Math.asin(clamp(d / hyp(D, d0), -0.95, 0.95)) + q.pitch; }
  /** Turn of a shoulder blade: its lower end goes with the foot. */
  private swing(i: number) { return clamp((this.S.ahead[i] / this.tall) * this.m.blade, -0.5, 0.5) * this.go; }

  /** Neck and head. The skull has a place of its own: up and ahead of the withers by an angle against the world, or wherever the mouth finds the ground. */
  private head(dt: number, go: number, leap: number, run: number, wave: (at: number, n: number) => number, wob: number, yc: number) {
    const { P, S, k, m, q, tall: T, size: s, rope: r } = this, A = k.line[0], H = k.line[k.line.length - 1], L = k.long * s;
    this.glance(dt);
    const eyes = this.eye !== null, busy = 1 - Math.min(1, q.dip * 1.2), look = q.nyaw + this.ny * busy, nodW = -m.nod[0] * wave(S.lands[0] + S.duty[0] * 0.35, 2) * Math.min(1, S.speed / (0.8 * Math.sqrt(T))), nodR = m.nod[1] * wave(S.lands[0] + S.duty[0] + 0.12, 1);
    P.at(k.chest, A[0], A[1], 0); const ax = P.x, ay = P.y, az = P.z;
    let phi = this.slant + q.neck + go * mix(nodW * (1 - run), nodR - m.low, leap) + this.hd * 0.4 * busy + 0.010 * Math.sin(this.t * 0.9), far = this.chord, pitch = q.head + this.hd * 0.6 * busy + (eyes ? this.eyeUp : 0) - go * leap * (nodR * 0.4 + m.low * 0.35);
    // A look to the side turns the neck by half and the head by the whole.
    const flat = this.lain * (1 - sat((q.neck - 0.05) * 6)); // whoever is spoken to lifts its head
    const psi = this.a + (1 - flat) * look * (0.55 + 0.25 * sat(Math.abs(q.nyaw) - 1)) - yc * 0.4 + this.bend * 0.6 - this.onto * flat * 0.55 * Math.max(0, this.slant), yaw = this.a + (1 - flat) * look + q.hyaw + this.bend * 0.8 - this.onto * flat * 0.12;
    // The mouth goes to the grass, as far ahead as the neck allows. What is missing then, the shoulders give.
    if (q.dip > 0.01 || this.stoop > 0.001) {
      const c = Math.cos(q.head), n = Math.sin(q.head), mx = (k.mouth[0] - H[0]) * s, my = (k.mouth[1] - H[1]) * s, y = this.gc - this.Y + q.mouth * T - (mx * n + my * c), drop = ay - y, w = sat(q.dip * 1.15), d = Math.min(drop, 0.97 * L);
      this.stoop += (clamp((drop + this.stoop * T - m.dive * L) / T, 0, m.stoop) * w - this.stoop) * gain(3.2, dt);
      const to = Math.atan2(-d, Math.sqrt(Math.max(0.05 * L * L, (0.96 * L) ** 2 - d * d))), l = hyp(d, Math.sqrt(Math.max(0.05 * L * L, (0.96 * L) ** 2 - d * d))), v = w * w * (3 - 2 * w); phi = mix(phi, to, v); far = mix(far, l, v); pitch = mix(pitch, q.head, v);
    }
    if (flat > 0) { phi = mix(phi, Math.asin(clamp((this.gc - this.Y + this.lies(2) - ay) / (0.97 * L), -0.9, 0.9)), flat); far = mix(far, 0.97 * L, flat); pitch *= 1 - flat; }
    const cp = Math.cos(pitch), sp = Math.sin(pitch), g = this.gc - this.Y + 0.004; let y = ay + Math.sin(phi) * far, sink = 0; if (y < g + this.chin) for (const u of k.under) sink = Math.max(sink, g - y - (u[0] * sp + u[1] * cp) * s); y += sink * (1 - flat); // a chin rests on the ground, not in it
    const c = Math.cos(phi) * far, x = ax + c * Math.cos(psi), z = az - c * Math.sin(psi), roll = wob * 2.2 + this.tiltH * (1 - flat) + (q.roll * 0.5) * (1 - q.dip) + this.over * flat, M = P.m, o = k.chest * 12, e = 1 / s / s, dx = x - M[o + 3], dy = y - M[o + 7], dz = z - M[o + 11];
    P.set(k.head, x, y, z, pitch, yaw, roll); P.way(k.head, this.into[0], this.into[1], 0); const ux = P.x, uy = P.y, uz = P.z, i = 1 / s, n = r.n * 3;
    r.floor = q.hip > 0.5 || q.sho > 0.5 || q.dip > 0.3 ? [M[o + 4] * i, M[o + 5] * i, M[o + 6] * i, (g - M[o + 7]) * i] : null;
    r.solve((M[o] * dx + M[o + 4] * dy + M[o + 8] * dz) * e, (M[o + 1] * dx + M[o + 5] * dy + M[o + 9] * dz) * e, (M[o + 2] * dx + M[o + 6] * dy + M[o + 10] * dz) * e, (M[o] * ux + M[o + 4] * uy + M[o + 8] * uz) * i, (M[o + 1] * ux + M[o + 5] * uy + M[o + 9] * uz) * i, (M[o + 2] * ux + M[o + 6] * uy + M[o + 10] * uz) * i, 1.06, 5);
    P.at(k.chest, r.p[n], r.p[n + 1], r.p[n + 2]); P.set(k.head, P.x, P.y, P.z, pitch, yaw, roll); r.lay(P, k.chest, k.neck, k.head);
    if (k.jaw >= 0) P.turn(k.jaw, -q.jaw);
    if (k.eyes >= 0) P.lid(k.eyes, k.head, this.lids.go(dt, this.rests));
  }

  private leg(i: number, tuck: number) {
    const { P, S, k, m, q, size: s, R, tall: T } = this, kick = i < 2 ? 0 : sat(i === 2 ? q.kick : -q.kick); const flat = this.lain; tuck *= (1 - kick) * (1 - flat);
    const l = k.legs[i], fore = i < 2, o = l.p[4], so = k.soles[i], down = S.down[i], u = S.q[i], go = this.go, B = fore ? k.chest : k.body, side = fore ? 0 : 1, wet = this.wet;
    if (l.j[0] >= 0) P.turn(l.j[0], this.swing(i) * (1 - tuck), 0, 0, B);
    P.at(l.j[0] >= 0 ? l.j[0] : B, ...l.p[1]); R.hx = P.x; R.hy = P.y; R.hz = P.z;
    P.way(B, 0, 0, 1); R.sx = P.x; R.sy = P.y; R.sz = P.z;
    // Flat on the ground, heel up at the end of the stand, toes trailing, toes up again before it lands.
    const run = S.run, heel = m.heel[side] * go, rest = fore ? 0 : sat(i === 2 ? q.cock : -q.cock) * (1 - go);
    let f = down ? -heel * smooth(run ? 0.45 : 0.6, 1.02, u) - 0.95 * rest : u < 0.45 ? mix(-heel, -heel * 1.25, smooth(0, 0.3, u)) : mix(-heel * 1.25, 0.10 * go, smooth(0.45, 0.85, u)) * (1 - smooth(0.90, 1, u));
    if (!S.moving && !down) f = -0.35 * Math.sin(Math.PI * u);
    if (fore) f += m.palms;
    R.fold = down ? 0 : (fore ? m.fold : m.fold * 0.12) * Math.sin(Math.PI * Math.min(1, u * 1.08) ** 0.75) * (S.moving ? 1 : 0.5);
    const yw = S.yaw[i], cy = Math.cos(yw), sy = Math.sin(yw), X = S.x[i] - this.X + Math.cos(this.a) * rest * 0.07 * T, Y = S.y[i] - this.Y, Z = S.z[i] - this.Z - Math.sin(this.a) * rest * 0.07 * T, dx = (o[0] - so[0]) * s, dy = (o[1] - so[1]) * s, dz = (o[2] - so[2]) * s, tip = k.tips[side] * s, hl = k.heels[side] * s, far = this.far[side];
    // It turns about the tip of the toes when the heel goes up, and about the heel when the toes do.
    const set = (p: number) => { const e = p < 0 ? tip : -hl, c = Math.cos(p), n = Math.sin(p), a = e + (dx - e) * c - dy * n; R.fx = X + cy * a + sy * dz; R.fy = Y + (dx - e) * n + dy * c; R.fz = Z - sy * a + cy * dz; };
    set(f);
    // A leg that is too short lets the heel come up sooner; right after landing it only comes down toes first.
    if (down && tuck < 0.5) { const most = u > 0.4 ? -1.1 : -0.3; for (let e = 0; e < 5 && f > most && hyp(R.fx - R.hx, R.fy - R.hy, R.fz - R.hz) > far; e++) set((f = Math.max(most, f - 0.14))); }
    // Nor does a heel come up farther than there is room for: by then the thigh lies along the flank, and knee and heel are a shank apart.
    if (!fore && l.j[3] < 0 && f < 0 && tuck < 0.5 && !kick && wet < 0.5 && this.fly < 0.5) {
      const a = len(l.p[1], l.p[2]) * s, b = len(l.p[2], l.p[3]) * s * 0.98; P.way(k.body, this.lean[0] + 0.12 * this.lean[1], this.lean[1] - 0.12 * this.lean[0], 0); const x = R.hx + P.x * a, y = R.hy + P.y * a, z = R.hz + P.z * a;
      for (let e = 0; e < 9 && f < 0 && hyp(R.fx - x, R.fy - y, R.fz - z) < b; e++) set((f = Math.min(0, f + 0.12)));
    }
    const hand = fore ? (i === 0 ? q.hr : q.hl) : 0;
    if (hand > 0.001) { // a hand in the air: ahead of the shoulder, below or above it
      const c = Math.cos(this.a), n = Math.sin(this.a), a = (q.hx + (i ? q.lx - q.beat : q.beat)) * T, b = (i ? 1 : -1) * (q.hz + i * q.lz) * T, mouth = i ? q.ml : q.mr;
      let x = R.hx + c * a + n * b, y = R.hy + (q.hy + i * q.ly) * T, z = R.hz - n * a + c * b;
      if (mouth > 0.001) { // the wrist comes up from below, a hand's length under the lips
        const L = hyp(o[0] - so[0], o[1] - so[1]) * s, w = (i ? -1 : 1) * 0.35 * L; P.at(k.head, k.mouth[0], k.mouth[1], 0); x = mix(x, P.x - 0.1 * L * c + w * n, mouth); y = mix(y, P.y - 0.95 * L, mouth); z = mix(z, P.z + 0.1 * L * n + w * c, mouth);
      }
      R.fx = mix(R.fx, x, hand); R.fy = mix(R.fy, y, hand); R.fz = mix(R.fz, z, hand); R.fold *= 1 - hand;
    }
    if (wet > 0.01) { // hands reach ahead and pull back, hind legs follow more loosely
      const p = (this.paddle + (i % 2 ? 0.5 : 0) + (fore ? 0 : 0.3)) % 1, A = p * TAU, r = far, x = (fore ? 0.42 : 0.13) * Math.cos(A) + (fore ? 0.18 : -0.50), y = (fore ? -0.66 : -0.54) + 0.2 * Math.max(0, -Math.sin(A)); P.way(B, x, y, 0.06 * (i % 2 ? -1 : 1));
      R.fx = mix(R.fx, R.hx + P.x * r, wet); R.fy = mix(R.fy, R.hy + P.y * r, wet); R.fz = mix(R.fz, R.hz + P.z * r, wet); f = mix(f, -0.7 - 0.5 * Math.sin(A), wet);
    }
    if (kick > 0.001) { // behind the ear, back and forth
      const n = Math.min(1, k.neck.length - 1), j = k.joints[k.neck[n]], z = (i === 2 ? 1 : -1) * ((k.thick?.[n] ?? 0.2 * T) * 1.05 + 0.02 * T); P.at(k.neck[n], j.x, j.y - 0.05 * T / s, z); const c = Math.cos(this.a), d = Math.sin(this.a), v = q.beat * T;
      R.fx = mix(R.fx, P.x - c * v, kick); R.fy = mix(R.fy, P.y + v * 0.8, kick); R.fz = mix(R.fz, P.z + d * v, kick); f = mix(f, 0.7, kick);
    }
    if (this.fly > 0.01) { // forelegs folded and hind legs stretched on the way up, and the other way round before it lands
      const u = smooth(-3.5, 4, this.climb), x = fore ? mix(0.36, 0.08, u) : mix(0.10, -0.52, u), y = fore ? mix(-0.84, -0.50, u) : mix(-0.66, -0.76, u), w = this.fly; P.way(B, x, y, 0.05 * (i % 2 ? -1 : 1)); R.fx = mix(R.fx, R.hx + P.x * far, w); R.fy = mix(R.fy, R.hy + P.y * far, w); R.fz = mix(R.fz, R.hz + P.z * far, w); f = mix(f, fore ? mix(-0.05, -1.1, u) : mix(-0.3, -0.9, u), w); if (fore) R.fold = mix(R.fold, 0.9 * u, w);
    }
    if (flat > 0) { // stretched out from the flank it lies on, the upper leg a little behind the lower one and drooping onto it
      const under = (i % 2 ? -1 : 1) === this.onto, x = fore ? (under ? 0.50 : 0.30) : under ? 0.06 : -0.16, y = fore ? -0.72 : -0.74, thin = l.fat ? l.fat[1] * s : 0.05 * T, dream = this.rests ? sat((Math.sin(this.t * 0.23 + 1.7) - 0.9) * 14) * Math.sin(this.t * 17 + i * 1.9) : 0; P.way(B, x + 0.03 * dream, y, 0);
      R.fx = mix(R.fx, R.hx + P.x * far, flat); R.fy = mix(R.fy, (fore ? this.gc : this.gh) - this.Y + thin * (under ? 1.35 : 2.8), flat); R.fz = mix(R.fz, R.hz + P.z * far, flat); f = mix(f, (fore ? -0.75 : -0.55) + 0.25 * dream, flat); R.fold *= 1 - flat;
    }
    const short = limb(s, l, R);
    if (down && tuck < 0.01 && !flat && !hand && !wet && !kick && this.fly < 0.01) this.strain = Math.max(this.strain, short);
    if (fore && tuck > 0.001 && !hand) this.brace(len(l.p[1], l.p[2]) * s);
    if (!fore && ((!down && tuck < 0.5) || kick > 0.001)) {
      const l1 = len(l.p[1], l.p[2]) * s, l2 = len(l.p[2], l.p[3]) * s, l3 = l.j[3] < 0 ? 0 : len(l.p[3], l.p[4]) * s;
      if (kick > 0.001) { // the knee lies along the ribs, the hock points up and back
        const D = R.d, was = this.was, w = smooth(0, 0.5, kick); was.set(D); this.flank(l1, l2, l3, i === 2 ? 1 : -1);
        for (let e = 0; e < 9; e += 3) { const x = mix(was[e], D[e], w), y = mix(was[e + 1], D[e + 1], w), z = mix(was[e + 2], D[e + 2], w), n = hyp(x, y, z) || 1; D[e] = x / n; D[e + 1] = y / n; D[e + 2] = z / n; }
      } else this.flank(l1, l2, l3);
    }
    let fp = f, fy = yw;
    if (tuck > 0.001) {
      // Folded: worked out from how high the hip or shoulder is, so that knees and feet lie on the ground whatever happens above. Angles run from straight down, forward.
      const l1 = len(l.p[1], l.p[2]) * s, l2 = len(l.p[2], l.p[3]) * s, l3 = l.j[3] < 0 ? 1 : len(l.p[3], l.p[4]) * s, h = R.hy - (S.y[i] - this.Y), D = R.d, c = Math.cos(this.a), n = Math.sin(this.a), z = i % 2 ? -1 : 1, foot = o[1] * s, to = (y0: number, y1: number, l: number, way: 1 | -1) => way * Math.acos(clamp((y0 - y1) / l, -1, 1)), paws = m.lies === 'paws', sole = l.j[3] < 0, thick = l.fat ? l.fat[0] * s : 0, thin = l.fat ? l.fat[1] * s : 0;
      let a1: number, a2: number, a3 = 0, a4 = 0, out = 0.10;
      if (fore) {
        const e = Math.max(0.055 * T, thick, h - l1 * 0.98); a1 = to(h, e, l1, -1); // elbow back, on the ground
        if (paws) { const w = sole ? foot : Math.max(0.045 * T, thin); a2 = to(e, w, l2, 1); a3 = to(w, foot, l3, 1); } else { const w = Math.max(0.05 * T, thin), d = 0.075 * T; a2 = to(e, w, l2, 1); a3 = to(w, d, l3, -1); a4 = -Math.PI / 2 - 0.5; }
      } else if (q.up > q.th) { const ky = 0.86 * l2 + foot; a1 = to(h, ky, l1, 1); a2 = to(ky, foot, l2, 1); a3 = 0.2; out = 0.42; a4 = 0.06; } else {
        const w = sole ? foot : 0.05 * T, ky = sole ? Math.max(w + 0.45 * l2, h - 0.9 * l1) : clamp(h + 0.02 * T, Math.max(w + 0.35 * l1, (paws ? 0.27 : 0.2) * T), w + l2 * 0.93); a1 = to(h, Math.max(ky, h - l1 * 0.99), l1, 1); a2 = to(Math.max(ky, h - l1 * 0.99), w, l2, -1); out = paws ? 0.34 : 0.30;
        if (!sole) { const d = paws ? foot : 0.07 * T; a3 = to(w, d, l3, 1); a4 = paws ? 0 : 1.15; }
      }
      const w = tuck * tuck * (3 - 2 * tuck);
      [a1, a2, a3].forEach((A, e) => { const x = Math.sin(A), y = -Math.cos(A), b = z * (e === 0 ? out : 0), L = 1 / hyp(1, b), vx = (c * x + n * b) * L, vy = y * L, vz = (-n * x + c * b) * L, r = e * 3; let qx = mix(D[r], vx, w), qy = mix(D[r + 1], vy, w), qz = mix(D[r + 2], vz, w); const d = 1 / (hyp(qx, qy, qz) || 1); D[r] = qx * d; D[r + 1] = qy * d; D[r + 2] = qz * d; });
      // On its way down and up again nothing goes through the ground: every joint stays above it by half its thickness.
      fp = mix(f, a4, w); const n4 = Math.sin(fp), over = Math.max(0.4 * foot, foot * Math.cos(fp) + Math.max((dx - tip) * n4, (dx + hl) * n4)); // what a foot needs below its joint while it turns over
      let y = h; [l1, l2, l3].forEach((L, e) => { if (e === 2 && sole) return; const r = e * 3, v = Math.min(0.97, ([thick, sole ? over : thin, over][e] - y) / L); if (D[r + 1] < v) { const c = Math.sqrt(1 - v * v) / (hyp(D[r], D[r + 2]) || 1e-6); D[r] *= c; D[r + 2] *= c; D[r + 1] = v; } y += D[r + 1] * L; });
      fy = yw + turnBy(yw, this.a) * w;
      { const L = [l1, l2, sole ? 0 : l3]; let X = R.hx, Z = R.hz; L.forEach((v, e) => { X += D[e * 3] * v; Z += D[e * 3 + 2] * v; }); this.folded[i * 2] = c * X - n * Z + (sole || paws ? (so[0] - o[0]) * s : 0); this.folded[i * 2 + 1] = n * X + c * Z; }
    }
    if (flat > 0.3) { // knee and foot lie on the ground, not in it
      const D = R.d, L = [len(l.p[1], l.p[2]) * s, len(l.p[2], l.p[3]) * s, l.j[3] < 0 ? 0 : len(l.p[3], l.p[4]) * s], n = (flat - 0.3) / 0.7; let y = R.hy + this.Y - (fore ? this.gc : this.gh);
      for (let e = 0; e < 3; e++) { if (!L[e]) continue; const r = e * 3, v = clamp(((l.fat ? l.fat[e ? 1 : 0] * s : 0.055 * T) * 0.9 - y) / L[e], -0.97, 0.97); if (D[r + 1] < v) { const c = mix(1, Math.sqrt(1 - v * v) / (hyp(D[r], D[r + 2]) || 1e-6), n); D[r] *= c; D[r + 2] *= c; D[r + 1] = mix(D[r + 1], v, n); const d = 1 / hyp(D[r], D[r + 1], D[r + 2]); D[r] *= d; D[r + 1] *= d; D[r + 2] *= d; } y += D[r + 1] * L[e]; }
    }
    // The joints give a little to hold a foot. Down from a high curb that is not enough: there the foot hangs in the air until the body has followed.
    const below = smooth(0.06, 0.16, (this.Y - S.y[i]) / T), give = (k: number) => Math.min(1, (k * T) / Math.max(short, 1e-6)); lay(P, l, R, down ? (1 - flat) * (1 - tuck) * (1 - wet) * (1 - hand) * (1 - kick) * (1 - this.fly) * mix((S.leap > 0.3 && T < 0.22) || m.crawl ? 1 : give(0.06), give(0.04), below) : 0);
    if (hand > 0.001) { const D = R.d, e = l.j[3] < 0 ? 3 : 6, p = Math.atan2(D[e + 1], hyp(D[e], D[e + 2])); fp = mix(fp, p - k.palm - 0.25, hand); fy = this.a; }
    if (flat > 0) { // the foot goes over with the leg it hangs on
      const F = mix(fp, f, flat), n = Math.sin(this.over), c = Math.cos(this.over), a = Math.sin(F), b = Math.cos(F); P.set(l.j[4], R.x, R.y, R.z, Math.asin(a * c), fy + turnBy(fy, this.a) * flat + Math.atan2(-a * n, b), Math.atan2(n, b * c)); return;
    }
    P.set(l.j[4], R.x, R.y, R.z, fp, fy, 0);
  }

  /** An elbow goes back along the ribs and no higher, however near the ground is. The foot comes to lie farther ahead then, as when a horse gets up. */
  private brace(l1: number) {
    const { P, R, k } = this, D = R.d; P.way(k.chest, -this.lean[1], this.lean[0], 0); const ux = P.x, uy = P.y, uz = P.z, h = D[0] * ux + D[1] * uy + D[2] * uz; if (h <= 0) return;
    P.way(k.chest, -this.lean[0], -this.lean[1], 0); let x = D[0] - h * ux, y = D[1] - h * uy, z = D[2] - h * uz; const c = Math.min(0, x * P.x + y * P.y + z * P.z - 0.3); x -= c * P.x; y -= c * P.y; z -= c * P.z; const l = 1 / (hyp(x, y, z) || 1); D[0] = x * l; D[1] = y * l; D[2] = z * l;
    const ex = R.fx - R.hx - D[0] * l1, ey = R.fy - R.hy - D[1] * l1, ez = R.fz - R.hz - D[2] * l1, d = 1 / (hyp(ex, ey, ez) || 1); D[3] = D[6] = ex * d; D[4] = D[7] = ey * d; D[5] = D[8] = ez * d;
  }

  private readonly was = new Float64Array(9);
  /** A thigh swings forward along the flank and no higher; what hangs on it folds up under the belly. With a `side`, right 1 or left -1, it is laid there whatever it would like. */
  private flank(l1: number, l2: number, l3: number, side = 0) {
    const { P, R, k } = this, D = R.d, up = P.way(k.body, -this.lean[1], this.lean[0], 0), ux = up.x, uy = up.y, uz = up.z, h = D[0] * ux + D[1] * uy + D[2] * uz; P.way(k.body, this.lean[0], this.lean[1], 0);
    const ahead = D[0] * P.x + D[1] * P.y + D[2] * P.z, most = ahead < 0 ? -0.17 : -0.12;
    if (!side && (h <= most || (ahead < 0 && hyp(R.fx - R.hx, R.fy - R.hy, R.fz - R.hz) > 0.62 * (l1 + l2 + l3)))) return;
    // Along the flank means forward, even if it would like to point straight up or over the back.
    let x = D[0] - h * ux, y = D[1] - h * uy, z = D[2] - h * uz; const c = Math.min(0, x * P.x + y * P.y + z * P.z - 0.25); x -= c * P.x; y -= c * P.y; z -= c * P.z; if (side) { x = P.x; y = P.y; z = P.z; }
    const s = Math.sqrt(1 - most * most) / (hyp(x, y, z) || 1), o = side ? (P.way(k.body, 0, 0, 1), side * 0.42) : (P.way(k.body, 0, 0, 1).x * (R.fx - R.hx) + P.y * (R.fy - R.hy) + P.z * (R.fz - R.hz) > 0 ? 1 : -1) * 0.3; x = x * s + most * ux + P.x * o; y = y * s + most * uy + P.y * o; z = z * s + most * uz + P.z * o; const l = hyp(x, y, z) || 1; x /= l; y /= l; z /= l;
    D[0] = x; D[1] = y; D[2] = z;
    // From the knee on to the foot, or as near to it as shank and cannon go. The hock points back.
    let ex = R.fx - R.hx - x * l1, ey = R.fy - R.hy - y * l1, ez = R.fz - R.hz - z * l1; const d = hyp(ex, ey, ez) || 1e-6; ex /= d; ey /= d; ez /= d;
    if (!l3) { // a shank that is longer than the way to the foot folds back, no lower than the foot should be
      if (d < l2) { P.way(k.body, 1, 0, 0); let fx = P.x, fz = P.z; const f = hyp(fx, fz) || 1; fx /= f; fz /= f; const v = clamp((R.fy - R.hy - y * l1) / l2, -1, 1), side = clamp((-(R.fx - R.hx - x * l1) * fz + (R.fz - R.hz - z * l1) * fx) / l2, -0.5, 0.5), b = -Math.sqrt(Math.max(0, 1 - v * v - side * side)); ex = fx * b - fz * side; ez = fz * b + fx * side; ey = v; const n = hyp(ex, ey, ez) || 1; ex /= n; ey /= n; ez /= n; }
      D[3] = ex; D[4] = ey; D[5] = ez; return;
    }
    const g = clamp(d, Math.abs(l2 - l3) * 1.02, (l2 + l3) * 0.98), w = Math.acos(clamp((l2 * l2 + g * g - l3 * l3) / (2 * l2 * g), -1, 1)), v = Math.acos(clamp((l3 * l3 + g * g - l2 * l2) / (2 * l3 * g), -1, 1));
    P.way(k.body, -1, 0, 0); let bx = P.x, by = P.y, bz = P.z; const q = bx * ex + by * ey + bz * ez; bx -= q * ex; by -= q * ey; bz -= q * ez; const b = hyp(bx, by, bz) || 1; bx /= b; by /= b; bz /= b;
    D[3] = ex * Math.cos(w) + bx * Math.sin(w); D[4] = ey * Math.cos(w) + by * Math.sin(w); D[5] = ez * Math.cos(w) + bz * Math.sin(w); D[6] = ex * Math.cos(v) - bx * Math.sin(v); D[7] = ey * Math.cos(v) - by * Math.sin(v); D[8] = ez * Math.cos(v) - bz * Math.sin(v);
  }

  /** Heads turn in quick moves with rests between them, each animal at its own pace. */
  private glance(dt: number) {
    const b = this.m.busy;
    if ((this.look -= dt * b) < 0) { this.look = 0.8 + Math.random() * 3; const back = Math.random() < 0.35; this.nyTo = back ? 0 : (Math.random() - 0.5) * 1.5; this.hdTo = back ? 0 : (Math.random() - 0.4) * 0.3; if (Math.random() < 0.12) this.tiltTo = (Math.random() - 0.5) * 0.4; else this.tiltTo = 0; }
    const eye = this.eye, k = (this.S.moving ? 0.35 : 1) * (1 - 0.7 * this.S.run), to = eye !== null ? clamp(eye, -1.5, 1.5) : this.nyTo * k, r = 3.2 + 2.6 * b;
    this.ny += (to - this.ny) * gain(r, dt); this.hd += ((eye !== null ? 0 : this.hdTo * k) - this.hd) * gain(r, dt); this.tiltH += (this.tiltTo * (this.S.moving ? 0 : 1) - this.tiltH) * gain(4, dt);
  }
  private flicks(dt: number, leap: number) {
    const { k, P, q } = this, back = this.ear.go(q.ears - 0.45 * leap - this.vy * 0.12, 22, 0.5, dt);
    k.ears.forEach((j, i) => { if ((this.flickAt[i] -= dt) < 0) { this.flickAt[i] = 1.5 + Math.random() * 7; this.flick[i] = 0.45; } const f = (this.flick[i] = Math.max(0, this.flick[i] - dt)), w = f > 0 ? Math.sin(f * 30) * f * 0.9 : 0, eye = this.eye !== null ? 0.15 : 0; P.turn(j, -eye - back, (i ? 1 : -1) * w); });
  }
}
