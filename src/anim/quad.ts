/** Animals on four legs. The feet decide: they are set down and stay (steps.ts), and hips, shoulders, back and head follow from where they are and how much each
 *  of them carries. On top of that lie posture (standing, grazing, sitting, lying), the rhythm of the gait, and what an animal does all the time without
 *  noticing: breathing, looking round, flicking an ear, shifting its weight. */
import { lay, len, limb, longest, Puppet, Reach } from './puppet';
import type { Skeleton } from './skeleton';
import { clamp, gain, mix, sat, smooth, Steps, TAU, type Ground, type Style } from './steps';

/** How a kind moves besides its steps. Angles in radians, lengths in heights of its hips. */
export interface Manner extends Style {
  /** Bend of the back up and down in a gallop. */ flex: number;
  /** How far hips and shoulders turn with the legs at a walk, and how far the back rolls toward the side that carries. */ sway: number; roll: number;
  /** Turn of the shoulder blade per step. */ blade: number;
  /** How far the heel comes up before the foot leaves the ground, fore and hind. */ heel: [number, number];
  /** Fold of the wrist in the air. */ fold: number;
  /** Nod of the neck at a walk, and in a gallop. */ nod: [number, number];
  /** Share of a neck's turn that its foot takes; the rest is spread along it. */ root: number;
  /** How the tail hangs or stands, and how much it swishes by itself. */ tail: number; swish: number;
  /** How it lies: like a cat with its forearms ahead, or like a cow with everything folded under. */ lies: 'paws' | 'folded';
  /** Sits like a dog, or upright on its bottom like a bear or an ape. */ sits: 'dog' | 'up';
  /** How busy its head is: 1 is a dog, 3 a squirrel, 0.4 a cow. */ busy: number;
}
const base: Manner = { lag: 0.22, trot: 1.9, gallop: 5, leap: 'gallop', stride: 1, swing: 1, lift: [0.13, 0.10], turn: 0.75, reach: 1, narrow: 0.7, flex: 0.12, sway: 0.10, roll: 0.035, blade: 0.5, heel: [0.7, 0.6], fold: 1.0, nod: [0.05, 0.12], root: 0.35, tail: 0, swish: 1, lies: 'folded', sits: 'dog', busy: 1 };
export const manner = (o: Partial<Manner>): Manner => ({ ...base, ...o });

/** What an animal holds: 0 everywhere is standing as it was drawn. */
export interface Stance {
  /** How far hips and shoulders have sunk: 1 is belly on the ground. */ hip: number; sho: number;
  /** The whole trunk tilted up in front. */ pitch: number; roll: number;
  /** Neck and head up, both against the world, and to the left. */ neck: number; head: number; nyaw: number; hyaw: number; jaw: number;
  /** Height above the ground the mouth goes to, if `dip` is 1. */ mouth: number; dip: number;
  tail: number; /** Bend of the tail from joint to joint. */ curl: number; tyaw: number;
  /** Fore and hind legs folded for lying or sitting. */ tf: number; th: number;
  /** Hind legs of someone who sits upright: feet ahead. */ up: number;
  /** Forefeet leave the ground for a point ahead of the shoulders and below them: right and left, forward, up, and toward the middle. */ hr: number; hl: number; hx: number; hy: number; hz: number; /** Hands take turns, back and forth by this much. */ beat: number;
  /** Feet ahead of their usual places, forefeet and hind feet, forefeet wide apart. */ ff: number; fh: number; wide: number;
  /** Body forward, in hip heights. */ bx: number;
  ears: number; rise: number;
}
export const KEYS = ['hip', 'sho', 'pitch', 'roll', 'neck', 'head', 'nyaw', 'hyaw', 'jaw', 'mouth', 'dip', 'tail', 'curl', 'tyaw', 'tf', 'th', 'up', 'hr', 'hl', 'hx', 'hy', 'hz', 'beat', 'ff', 'fh', 'wide', 'bx', 'ears', 'rise'] as const;
export const upright = (): Stance => Object.fromEntries(KEYS.map((k) => [k, 0])) as unknown as Stance;

const FLAT: Ground = () => 0;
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
  /** Afloat: the legs paddle and carry nothing. */ afloat = false; private wet = 0; private paddle = Math.random();
  readonly tall: number;
  private readonly R = new Reach();
  private readonly far: [number, number];
  private gh = 0; private gc = 0; private fresh = true;
  private t = Math.random() * 60; private look = Math.random() * 2; private ny = 0; private hd = 0; private nyTo = 0; private hdTo = 0;
  private flickAt = [1 + Math.random() * 4, 1 + Math.random() * 6]; private flick = [0, 0];
  private dipTo = 0; private my = 0; private shift = 0; private shiftTo = 0; private shiftAt = 2;
  private readonly tail: { y: Lazy; p: Lazy }[]; private ear = new Lazy(); private lastY = 0; private vy = 0;
  private bend = 0;
  /** Where everything is seen from: the middle of the body on the ground. */ X = 0; Y = 0; Z = 0; a = 0;
  readonly m: Manner;

  constructor(readonly k: Skeleton, m: Manner, readonly size = 1) {
    this.m = m;
    const P = (this.P = new Puppet(k.joints)); P.size = size; this.tall = k.hip[1] * size;
    const mid = (k.hip[0] + k.sho[0]) / 2;
    this.S = new Steps(k.soles.flatMap((s) => [(s[0] - mid) * size, s[2] * size]), this.tall, m);
    for (const l of k.legs) for (let i = 0; i < 4; i++) { const j = l.j[i], n = i === 2 && l.j[3] < 0 ? 3 : i + 1; if (j >= 0) P.axis(j, l.p[n][0] - l.p[i][0], l.p[n][1] - l.p[i][1], l.p[n][2] - l.p[i][2]); }
    this.far = [longest(k.legs[0], size) * 0.992, longest(k.legs[2], size) * 0.992];
    this.tail = k.tail.map(() => ({ y: new Lazy(), p: new Lazy() }));
    this.my = k.mouth[1] * size; const A = k.joints[k.neck[0]], H = k.joints[k.head]; this.slant = Math.atan2(H.y - A.y, H.x - A.x);
  }

  /** Be there at once, in the posture that is wanted. */
  place(X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) {
    this.X = X; this.Y = Y; this.Z = Z; this.a = a; this.fresh = true;
    for (const k of KEYS) this.q[k] = this.want[k] ?? 0;
    this.S.settle(X, Z, a, ground); this.dipTo = 0;
  }
  /** Lying down and getting up: how far, 0 to 1. */ get down() { return Math.min(this.q.hip, this.q.sho); }

  private ease(dt: number) {
    const { q, want: w, rate: r } = this;
    for (const k of KEYS) {
      const to = w[k] ?? 0, v = q[k];
      if (k === 'hip' || k === 'sho' || k === 'tf' || k === 'th' || k === 'up' || k === 'bx' || k === 'pitch') continue;
      q[k] = v + (to - v) * gain(k === 'jaw' ? 14 : k === 'neck' || k === 'head' || k === 'dip' || k === 'mouth' ? r * 0.8 : r, dt);
    }
    // Down on the knees of the forelegs first and then the hindquarters, or on its haunches first; and up again the other way round.
    const cow = this.m.lies === 'folded', T = 1.1 * Math.sqrt(this.tall / 0.6) + 0.35, v = dt / T, go = (k: 'hip' | 'sho' | 'tf' | 'th' | 'up' | 'bx' | 'pitch', on: boolean, s = 1) => { if (!on) return; const to = w[k] ?? 0, d = to - q[k]; const far = Math.abs(d); q[k] += Math.sign(d) * Math.min(far, v * s * Math.min(1, 0.25 + far * 3)); };
    const H = w.hip ?? 0, C = w.sho ?? 0, dn = H > q.hip + 0.01 || C > q.sho + 0.01;
    const front = cow ? (dn ? true : q.hip < 0.35 + H) : dn ? q.hip > H * 0.55 : true, back = cow ? (dn ? q.sho > C * 0.55 : true) : dn ? true : q.sho < 0.45 + C;
    go('tf', front, 1.5); go('sho', front && (dn || q.tf < 0.75 + (w.tf ?? 0))); go('th', back, 1.4); go('hip', back); go('up', back, 1.3); go('bx', true, 0.8); go('pitch', true, 1.4);
  }

  /** One moment on: the middle of the body is at (X, Z) and looks along `a` (0 faces +x, a quarter turn -z). Y is the ground there. */
  update(dt: number, X: number, Y: number, Z: number, a: number, ground: Ground = FLAT) {
    if (!(dt > 0)) return;
    if (dt > 0.1) dt = 0.1;
    const { P, S, k, m, q, tall: T, size: s } = this;
    this.t += dt; this.X = X; this.Y = Y; this.Z = Z; this.a = a;
    if (this.fresh) { this.my = Y + k.mouth[1] * s; }
    this.ease(dt);
    const D = (k.sho[0] - k.hip[0]) * s, dy0 = (k.sho[1] - k.hip[1]) * s, ca = Math.cos(a), sa = Math.sin(a);
    // Where the feet belong follows from where hips and shoulders are in this posture.
    const run = S.run, leap = S.leap, th = this.pitchOf(), hipF = (-D / 2 + q.bx * T), shoF = hipF + D * Math.cos(th) / Math.max(0.2, Math.cos(Math.atan2(dy0, D)));
    for (let i = 0; i < 4; i++) { const b = k.soles[i], g = i < 2; S.home[i * 2] = (g ? shoF + (b[0] - k.sho[0]) * s + q.ff * T : -D / 2 + (b[0] - k.hip[0]) * s + q.fh * T); S.home[i * 2 + 1] = b[2] * s * (1 + (g ? q.wide : 0)); }
    S.update(dt, X, Z, a, ground, Math.min(0.9, Math.max(q.hip, q.sho)));
    const e = this.fresh ? 1 : gain(9, dt), up = (f: number) => ground(X + ca * f, Z - sa * f);
    this.gh += (up(-D / 2) - this.gh) * e; this.gc += (up(D / 2) - this.gc) * e; this.fresh = false;

    // ---- hips and shoulders
    const per = S.rate > 0 ? 1 / S.rate : 1, on = S.moving ? 1 : 0; this.go += (on - this.go) * gain(7, dt);
    this.wet += ((this.afloat ? 1 : 0) - this.wet) * gain(4, dt); this.paddle = (this.paddle + dt * (0.5 + S.speed * 0.9) / Math.sqrt(T + 0.15)) % 1; const wet = this.wet;
    const go = this.go * (1 - wet), ph = S.phase, wave = (at: number, n: number) => Math.cos(TAU * n * (ph - at)), g = 9.81;
    const beat = (r: number, l: number, d: number) => { // up in the middle of a stand at a walk, down there when running
      const cr = S.lands[r] + d / 2, cl = S.lands[l] + d / 2, half = Math.abs(Math.abs(cr - cl) - 0.5) < 0.2, cm = cr + ((((cl - cr + 0.5) % 1) + 1) % 1 - 0.5) / 2;
      const fly = sat((0.58 - d) / 0.16), two = g * (per / (2 * TAU)) ** 2, one = g * (per / TAU) ** 2;
      return leap > 0.5 || (m.crawl && !run) || !half ? -Math.min(0.12 * T, one) * (0.35 + 0.65 * fly) * wave(cm, 1) * Math.max(leap, 0.3) : mix(0.014 * T * Math.min(1, S.speed / Math.sqrt(T * 2)), -Math.min(0.05 * T, two) * (0.4 + 0.6 * fly), run) * wave(cr, 2);
    };
    const bobH = beat(2, 3, S.duty[1]) * go * (m.leap === 'hop' && leap > 0.5 ? 2 : 1), bobC = m.leap === 'hop' && leap > 0.5 ? bobH : beat(0, 1, S.duty[0]) * go, crouch = 0.035 * T * run * go;
    let hy = this.gh + wet * T * (0.03 * Math.sin(this.t * 1.9) - 0.10) + k.hip[1] * s - q.hip * (k.hip[1] - k.lie[0]) * s + bobH - crouch + q.rise * T, cy = this.gc + wet * T * 0.03 * Math.sin(this.t * 1.9 + 0.8) + k.sho[1] * s - q.sho * (k.sho[1] - k.lie[1]) * s - this.stoop * T + bobC - crouch + q.rise * T;
    // Weight: toward the side that carries.
    const wl = S.load[0] + S.load[1] + S.load[2] + S.load[3] || 1, side = ((S.load[0] + S.load[2] - S.load[1] - S.load[3]) / wl) * go * (1 - run);
    if ((this.shiftAt -= dt) < 0) { this.shiftAt = 4 + Math.random() * 9; this.shiftTo = (Math.random() - 0.5) * 0.07 * T; }
    this.shift += ((go > 0.1 || q.hip > 0.1 ? 0 : this.shiftTo) - this.shift) * gain(1.6, dt);
    const lat = side * Math.abs(k.soles[2][2]) * s * (0.10 + m.roll * 3) + this.shift;
    this.bend += (clamp(S.spin * 0.22, -0.35, 0.35) - this.bend) * gain(5, dt);
    const amp = go * (1 - leap) / T, yh = clamp((S.ahead[2] - S.ahead[3]) * amp * m.sway * 1.6, -0.25, 0.25), yc = clamp((S.ahead[0] - S.ahead[1]) * amp * m.sway * 1.6, -0.25, 0.25);
    const rh = clamp((S.load[3] - S.load[2]) * m.roll * go * (1 - leap), -0.2, 0.2), rc = clamp((S.load[1] - S.load[0]) * m.roll * go * (1 - leap), -0.2, 0.2);
    const pit = Math.atan2(cy - hy, D) - Math.atan2(dy0, D) + q.pitch, reach = Math.hypot(D, dy0), tilt = pit + Math.atan2(dy0, D), hop = m.leap === 'hop';
    const flex = m.flex * leap * go * wave(0.96, 1), wob = this.shake > 0 ? Math.sin(this.t * 44) * Math.min(1, this.shake * 3) * 0.16 : 0;
    this.shake = Math.max(0, this.shake - dt);
    const aH = a - this.bend * 0.7 + yh, aC = a + this.bend * 0.7 + yc, breath = Math.sin(this.t * (1.5 + 2.4 * Math.min(1, 0.12 / T) + 3 * run)) * (0.010 + 0.012 * run);
    // Nobody can lift the hips farther than the legs that stand will go.
    const HX = ca * hipF, HZ = -sa * hipF; let low = 1e9, lowC = 1e9;
    for (let i = 0; i < 4; i++) {
      if (wet > 0.3 || !S.down[i] || (i < 2 ? q.tf : Math.max(q.th, q.up)) > 0.3) continue;
      const l = k.legs[i], f = i < 2 ? shoF : hipF, dx = S.x[i] - X - (ca * f + sa * k.soles[i][2] * s), dz = S.z[i] - Z - (-sa * f + ca * k.soles[i][2] * s), o = l.p[4], h = Math.hypot(dx + (o[0] - k.soles[i][0]) * s * ca, dz - (o[0] - k.soles[i][0]) * s * sa) * 0.94, r = this.far[i < 2 ? 0 : 1], y = S.y[i] - this.Y + Y + (o[1] - k.soles[i][1]) * s * 1.12 + Math.sqrt(Math.max(0.05 * r * r, r * r - h * h)) + (1 - smooth(0.1, 0.8, S.load[i])) * 0.25 * T;
      if (i < 2) lowC = Math.min(lowC, y); else low = Math.min(low, y);
    }
    const gv = gain(24, dt); this.dh += (Math.min(0, low - hy) - this.dh) * gv; this.dc += (Math.min(0, lowC - cy) - this.dc) * gv;
    if (q.pitch < 0.15) { hy += this.dh; cy += this.dc; }
    const tl = q.pitch < 0.15 && !hop ? Math.asin(clamp((cy - hy) / reach, -0.95, 0.95)) + q.pitch : tilt, tr = tl - Math.atan2(dy0, D);
    P.set(k.body, HX + sa * lat, hy - Y, HZ + ca * lat, tr + flex, aH, q.roll + rh + wob);
    const hx = hipF + reach * Math.cos(tl), sy = hy - Y + reach * Math.sin(tl);
    P.set(k.chest, ca * hx + sa * lat, sy, -sa * hx + ca * lat, tr - flex * 0.8, aC, q.roll * 0.8 + rc - wob);
    if (flex < 0) { /* stretched: the back is longer then, the skin takes it up */ }

    // ---- legs
    for (let i = 0; i < 4; i++) this.leg(i, i < 2 ? q.tf : Math.max(q.th, q.up), tr);

    // ---- neck and head
    const N = k.neck, n = N.length, cp = tr - flex * 0.8;
    this.glance(dt);
    const eyes = this.eye !== null, busy = 1 - Math.min(1, q.dip * 1.2), ny = q.nyaw + this.ny * busy, hw = q.hyaw;
    const nodW = -m.nod[0] * wave(S.lands[0] + S.duty[0] * 0.35, 2) * Math.min(1, S.speed / (0.8 * Math.sqrt(T))), nodR = m.nod[1] * wave(S.lands[0] + S.duty[0] + 0.12, 1);
    let nk = q.neck + go * mix(nodW * (1 - run), nodR, leap) + this.hd * 0.4 * busy + 0.010 * Math.sin(this.t * 0.9);
    // The mouth finds the grass by itself.
    if (q.dip > 0.02) { const err = this.my - (this.gc + q.mouth * T), l = k.long * s; this.dipTo = clamp(this.dipTo - clamp(err / l, -0.8, 0.8) * gain(3.2, dt), -this.slant - (T > 1.6 ? 1.32 : 1.46), 0.7);
      // A neck goes no farther than straight down. What is missing then the shoulders give.
      this.stoop = clamp(this.stoop + (this.dipTo < -this.slant - (T > 1.6 ? 1.25 : 1.4) || err < 0 ? clamp(err / T, -0.3, 0.3) * gain(2.2, dt) : 0), 0, T > 1.6 ? 0.42 : 0.17); } else { this.dipTo -= this.dipTo * gain(3, dt); this.stoop -= this.stoop * gain(2.4, dt); }
    nk += this.dipTo * sat(q.dip * 1.3);
    const turn = nk - cp, root = mix(m.root, Math.max(m.root, 0.55), q.dip), rest = (1 - root) / Math.max(1, n - 1), yw = ny * 0.62 - yc * 0.8 + this.bend * 0.5;
    for (let i = 0; i < n; i++) { const w = i ? rest : n > 1 ? root : 1; P.turn(N[i], turn * w, yw / n, i ? 0 : -(q.roll * 0.8 + rc) * 0.7); }
    const hp = q.head + this.hd * 0.6 * busy + (eyes ? this.eyeUp : 0) - nk - go * nodR * leap * 0.5;
    P.turn(k.head, hp, ny * 0.38 + hw, wob * 2.2 + this.tiltH);
    if (k.jaw >= 0) P.turn(k.jaw, -q.jaw);
    P.at(k.head, k.mouth[0], k.mouth[1], 0); this.my = P.y + Y;
    this.flicks(dt, leap * go);
    // ---- tail: the farther out, the later
    const yv = clamp((aH - a) * 2, -0.4, 0.4), v = (hy - this.lastY) / dt; this.lastY = hy; this.vy += (clamp(v, -3, 3) - this.vy) * gain(20, dt);
    const L = k.tail.length, quick = 9 / Math.sqrt(T / 0.5 + 0.3), wagW = this.wag > 0 ? Math.sin(this.t * 19) * 0.55 : 0; this.wag = Math.max(0, this.wag - dt);
    const swish = (Math.sin(this.t * 1.3) * Math.sin(this.t * 0.37 + 1) * 0.30 + Math.max(0, Math.sin(this.t * 0.23 + 2) - 0.86) * 5 * Math.sin(this.t * 6)) * m.swish * (1 - 0.5 * go);
    let py = 0, pp = 0, p0 = 0;
    for (let i = 0; i < L; i++) {
      const o = this.tail[i], u = (i + 1) / L, ty = i ? py : -yv - this.bend + swish * 0.5 + wagW + q.tyaw, tp = i ? q.curl + (pp - p0) * 0.6 : (p0 = m.tail + q.tail + tr * 0.7) - this.vy * 0.10 / Math.sqrt(T);
      py = o.y.go(ty, quick * (1.5 - 0.5 * u), 0.55, dt); pp = o.p.go(tp, quick * (1.4 - 0.4 * u), 0.6, dt); if (i) p0 = q.curl;
      let tq = pp; const tw = (i ? 0.55 : 0.8) * py + (i ? swish * 0.25 : 0), e = i + 1 < L ? k.joints[k.tail[i + 1]] : { x: 2 * k.joints[k.tail[i]].x - (k.joints[k.tail[i - 1]]?.x ?? 0), y: 2 * k.joints[k.tail[i]].y - (k.joints[k.tail[i - 1]]?.y ?? 0), z: 0 };
      P.turn(k.tail[i], -tq, tw);
      // It lies on the ground rather than in it.
      if (L > 1) { const y0 = P.at(k.tail[i], k.joints[k.tail[i]].x, k.joints[k.tail[i]].y, 0).y, y1 = P.at(k.tail[i], e.x, e.y, 0).y, l = Math.hypot(e.x - k.joints[k.tail[i]].x, e.y - k.joints[k.tail[i]].y) * s, lo = this.gh - Y + 0.05 * T; if (y1 < lo) { tq += Math.asin(clamp((lo - y0) / l, -1, 1)) - Math.asin(clamp((y1 - y0) / l, -1, 1)); P.turn(k.tail[i], -tq, tw); } }
    }
    for (const [j, u] of k.ties) { P.tie(j, u); P.m[j * 12 + 7] += 0.22 * T * q.hip; } // an udder gives way to the ground
    // Breathing swells the chest a little, sideways more than up.
    const o = k.chest * 12, M = P.m; for (let r = 0; r < 12; r += 4) { const z = M[o + r + 2] * breath * 1.6, y = M[o + r + 1] * breath; M[o + r + 2] += z; M[o + r + 1] += y; M[o + r + 3] -= y * k.sho[1]; }
  }
  private go = 0; private dh = 0; private stoop = 0; private readonly slant: number; private dc = 0; private tiltH = 0; private tiltTo = 0;

  private pitchOf() { const { k, q, size: s } = this, D = (k.sho[0] - k.hip[0]) * s, d0 = (k.sho[1] - k.hip[1]) * s, d = d0 - this.stoop * this.tall - q.sho * (k.sho[1] - k.lie[1]) * s + q.hip * (k.hip[1] - k.lie[0]) * s; return Math.asin(clamp(d / Math.hypot(D, d0), -0.95, 0.95)) + q.pitch; }

  private leg(i: number, tuck: number, tr: number) {
    const { P, S, k, m, q, size: s, R, tall: T } = this, l = k.legs[i], fore = i < 2, o = l.p[4], so = k.soles[i], down = S.down[i], u = S.q[i], go = this.go, B = fore ? k.chest : k.body;
    if (l.j[0] >= 0) P.turn(l.j[0], clamp((S.ahead[i] / T) * m.blade, -0.5, 0.5) * (1 - tuck) * go, 0, 0, B);
    P.at(l.j[0] >= 0 ? l.j[0] : B, ...l.p[1]); R.hx = P.x; R.hy = P.y; R.hz = P.z;
    P.way(B, 0, 0, 1); R.sx = P.x; R.sy = P.y; R.sz = P.z;
    // Heel up, toes trailing, toes up again before it lands.
    const heel = m.heel[fore ? 0 : 1] * go, run = S.run;
    let f = down ? -heel * smooth(run ? 0.45 : 0.6, 1.02, u) : u < 0.45 ? mix(-heel, -heel * 1.25, smooth(0, 0.3, u)) : mix(-heel * 1.25, 0.10 * go, smooth(0.45, 0.9, u)) * (1 - smooth(0.93, 1, u));
    if (!S.moving && !down) f = -0.35 * Math.sin(Math.PI * u);
    R.fold = down ? 0 : (fore ? m.fold : m.fold * 0.12) * Math.sin(Math.PI * Math.min(1, u * 1.08) ** 0.75) * (S.moving ? 1 : 0.5);
    const yw = S.yaw[i], cy = Math.cos(yw), sy = Math.sin(yw), X = S.x[i] - this.X, Y = S.y[i] - this.Y, Z = S.z[i] - this.Z, dx = (o[0] - so[0]) * s, dy = (o[1] - so[1]) * s, dz = (o[2] - so[2]) * s;
    const set = (p: number) => { const c = Math.cos(p), n = Math.sin(p), a = dx * c - dy * n; R.fx = X + cy * a + sy * dz; R.fy = Y + dx * n + dy * c; R.fz = Z - sy * a + cy * dz; };
    set(f);
    // A leg that is too short lets the heel come up sooner.
    if (down && tuck < 0.5) for (let e = 0; e < 5 && Math.hypot(R.fx - R.hx, R.fy - R.hy, R.fz - R.hz) > this.far[fore ? 0 : 1]; e++) set((f -= 0.16));
    const hand = fore ? (i === 0 ? q.hr : q.hl) : 0;
    if (hand > 0.001) { // a hand in the air: ahead of the shoulder, below or above it
      const c = Math.cos(this.a), n = Math.sin(this.a), a = (q.hx + (i ? -1 : 1) * q.beat) * T, b = (i === 0 ? 1 : -1) * (Math.abs(l.p[1][2]) * s - q.hz * T) - (i === 0 ? 1 : -1) * Math.abs(l.p[1][2]) * s;
      R.fx = mix(R.fx, R.hx + c * a + n * b, hand); R.fy = mix(R.fy, R.hy + q.hy * T, hand); R.fz = mix(R.fz, R.hz - n * a + c * b, hand); R.fold *= 1 - hand;
    }
    if (this.wet > 0.01) { // hands reach ahead and pull back, hind legs follow more loosely
      const p = (this.paddle + (i % 2 ? 0.5 : 0) + (fore ? 0 : 0.3)) % 1, A = p * TAU, r = this.far[fore ? 0 : 1], x = (fore ? 0.42 : 0.22) * Math.cos(A) + (fore ? 0.18 : -0.35), y = -0.66 + 0.2 * Math.max(0, -Math.sin(A)), w = this.wet; P.way(B, x, y, 0.06 * (i % 2 ? -1 : 1));
      R.fx = mix(R.fx, R.hx + P.x * r, w); R.fy = mix(R.fy, R.hy + P.y * r, w); R.fz = mix(R.fz, R.hz + P.z * r, w); f = mix(f, -0.7 - 0.5 * Math.sin(A), w);
    }
    limb(s, l, R);
    let fp = f, fy = yw;
    if (tuck > 0.001) {
      // Folded: worked out from how high the hip or shoulder is, so that knees and feet lie on the ground whatever happens above.
      const l1 = len(l.p[1], l.p[2]) * s, l2 = len(l.p[2], l.p[3]) * s, thick = 0.045 * T, G = S.y[i] - this.Y, h = R.hy - G, D = R.d, c = Math.cos(this.a), n = Math.sin(this.a), z = i % 2 ? -1 : 1;
      let a1: number, a2: number, a3: number, a4 = 0, out = 0.10;
      if (fore) {
        if (m.lies === 'paws') { a1 = -Math.acos(clamp((h - thick * 1.4) / l1, 0.05, 1)); a2 = Math.PI / 2 - 0.05; a3 = Math.PI / 2 - 0.02; } else { a1 = -Math.acos(clamp((h - thick * 2.2) / l1, 0.05, 1)); a2 = Math.PI / 2 - 0.22; a3 = -Math.PI / 2 + 0.05; a4 = -Math.PI * 0.8; }
        if (tr > 0.4) { a1 += tr * 0; }
      } else if (q.up > q.th) { const ky = 0.62 * l2 + o[1] * s; a1 = Math.PI / 2 + Math.asin(clamp((ky - h) / l1, -0.95, 0.95)); a2 = Math.PI / 2 - Math.asin(clamp((ky - o[1] * s) / l2, -1, 1)); a3 = 0.2; out = 0.42; a4 = 0.55; } else {
        const ky = Math.max(thick * 1.3, h - l1 * 0.94, 0.42 * h); a1 = Math.acos(clamp((h - ky) / l1, -1, 1)); a2 = -Math.acos(clamp((ky - (l.j[3] < 0 ? o[1] * s : thick)) / l2, 0, 1)); a3 = Math.PI / 2 - 0.06; out = 0.26;
      }
      const w = tuck * tuck * (3 - 2 * tuck);
      [a1, a2, a3].forEach((A, e) => { const x = Math.sin(A), y = -Math.cos(A), b = z * (e === 0 ? out : e === 1 && !fore ? -out * 0.4 : 0), L = 1 / Math.hypot(1, b), vx = (c * x + n * b) * L, vy = y * L, vz = (-n * x + c * b) * L, r = e * 3; let qx = mix(D[r], vx, w), qy = mix(D[r + 1], vy, w), qz = mix(D[r + 2], vz, w); const d = 1 / (Math.hypot(qx, qy, qz) || 1); D[r] = qx * d; D[r + 1] = qy * d; D[r + 2] = qz * d; });
      fp = mix(f, a4, w); fy = this.a;
    }
    lay(P, l, R, down ? (1 - tuck) * (1 - this.wet) : 0);
    if (hand > 0.001) { const D = R.d, e = l.j[3] < 0 ? 3 : 6, p = Math.atan2(D[e + 1], Math.hypot(D[e], D[e + 2])); fp = mix(fp, p + 0.35, hand); fy = this.a; }
    P.set(l.j[4], R.x, R.y, R.z, fp, fy, 0);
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
    k.ears.forEach((j, i) => { if ((this.flickAt[i] -= dt) < 0) { this.flickAt[i] = 1.5 + Math.random() * 7; this.flick[i] = 0.45; } const f = (this.flick[i] = Math.max(0, this.flick[i] - dt)), w = f > 0 ? Math.sin(f * 30) * f * 0.9 : 0, eye = this.eye !== null ? 0.15 : 0; P.turn(j, eye - back * -1, (i ? 1 : -1) * w); });
  }
}
