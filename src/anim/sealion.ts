/** Sea lions: a heavy spine that stands up, a neck that does the talking, long front flippers that carry the weight, and hind flippers that turn sideways to help.
 *
 *  A posture says how steep each piece of the spine is, seen from the ground. The body then sinks until something of it lies on the ground, the front
 *  flippers reach for a spot beside the chest and stay there, and everything goes from one posture to the next on springs. */
import { Lids, Puppet, type Joint } from './puppet';
import { clamp, gain, hyp, TAU } from './steps';

const { sin, cos, PI, max, min } = Math;
/** Joints from the middle forward and back, and half the height of the body there: what it lies on. Metres of an animal of size 1, 2.1 m from nose to flippers. */
export const SPINE = { belly: 0, chest: 0.24, n1: 0.44, n2: 0.59, n3: 0.73, head: 0.87, loin: -0.2, hip: -0.44, tail: -0.64, ankle: -0.79 };
const FRONT = ['chest', 'n1', 'n2', 'n3', 'head'] as const, BACK = ['loin', 'hip', 'tail'] as const;
/** Places the body can lie on: bone, x, how thick. */
const REST: [string, number, number][] = [['head', 1.0, 0.075], ['n2', 0.62, 0.155], ['chest', 0.34, 0.225], ['belly', 0.04, 0.225], ['loin', -0.28, 0.185], ['hip', -0.5, 0.14], ['tail', -0.72, 0.082]];
export const ARM = { x: 0.3, y: -0.07, z: 0.17, fore: 0.35, hand: 0.4 };

/** What a sea lion is asked to do. Angles in radians. */
export interface Posture {
  /** How steep each piece is: tail, hip, loin, belly, chest, three of the neck, head. */
  up: number[];
  /** Front flippers on the ground 1, or held 0: then where the forearm and the hand point, in the frame of the chest (ahead, up, outward). */
  plant: number; arm: [number, number, number]; hand: [number, number, number];
  /** Planted: how far ahead of the shoulder and how far out. */ ahead: number; out: number;
  /** Hind flippers: 0 trail behind, 1 stand out to the sides, 2 point forward. */ feet: number;
  /** The whole body about its long axis: PI floats on its back. */ roll: number;
  /** Hips held above the ground. */ lift: number;
}
const D = PI / 180, P = (up: number[], o: Partial<Posture> = {}): Posture => ({ up: up.map((a) => a * D), plant: 1, arm: [-0.55, -0.6, 0.6], hand: [-0.85, -0.35, 0.3], ahead: 0.04, out: 0.16, feet: 1, roll: 0, lift: 0, ...o });
//                    tail hip loin belly chest n1  n2  n3  head
export const POSTURES = {
  /** Up on its flippers, looking about. */ stand: P([2, 8, 20, 33, 44, 58, 62, 45, 6]),
  /** Taller, in company. */ proud: P([0, 8, 26, 44, 56, 70, 78, 66, 14], { ahead: 0.0 }),
  /** Nose to the sky, for balancing things. */ nose: P([0, 8, 26, 44, 56, 72, 86, 88, 78], { ahead: 0.0 }),
  /** Head low and forward. */ peer: P([0, 6, 14, 22, 26, 24, 16, 6, -8], { ahead: 0.1 }),
  lick: P([0, 8, 24, 40, 50, 58, 52, 34, 14], { ahead: 0.04 }),
  lie: P([0, 1, 2, 3, 3, 2, -1, -3, -4], { plant: 0, arm: [-0.75, -0.25, 0.6], hand: [-0.9, -0.14, 0.35], feet: 0.25 }),
  /** In a chair: the tail comes forward under it. */ chair: P([176, 138, 104, 84, 80, 80, 78, 58, 4], { plant: 0, arm: [-0.2, -0.75, 0.55], hand: [0.35, -0.85, 0.2], feet: 0 }),
  /** Flippers folded, as angels do. */ fold: P([20, 48, 72, 82, 84, 84, 82, 58, 2], { plant: 0, arm: [-0.45, -0.75, -0.16], hand: [0.12, -0.2, -0.95], feet: 1.1 }),
  /** Upright on the hind end, for looking like a statue. */ statue: P([8, 32, 58, 72, 78, 80, 84, 74, 30], { plant: 0, arm: [-0.35, -0.72, 0.5], hand: [-0.7, -0.6, 0.35], feet: 1.2 }),
  swim: P([0, 0, 0, 0, 1, 3, 5, 5, 3], { plant: 0, arm: [-0.5, -0.2, 0.8], hand: [-0.75, -0.2, 0.6], feet: 0 }),
  /** Upright in the water, head out. */ bob: P([62, 66, 70, 74, 76, 78, 76, 56, 4], { plant: 0, arm: [0, -0.35, 0.9], hand: [0.05, -0.2, 0.95], feet: 0 }),
  /** On its back, belly to the sky, chin on its chest. Seen from the turned body, so up is down. */ back: P([-9, -5, -1, 0, -1, -8, -17, -24, -30], { plant: 0, arm: [-0.55, -0.05, 0.8], hand: [-0.85, 0.05, 0.5], roll: PI, feet: 0.2 }),
  /** On the front flippers alone, tail in the air. */ arch: P([-86, -70, -46, -14, 12, 34, 46, 34, 0], { ahead: 0.05, out: 0.1, feet: 0 }),
} satisfies Record<string, Posture>;
export type PostureId = keyof typeof POSTURES;

export interface LionBones { joints: Joint[]; id: Record<string, number> }

export class Sealion {
  readonly P: Puppet;
  want: Posture = POSTURES.stand;
  /** How fast it changes its mind. */ haste = 4;
  /** Where the head looks, against the body: left and up. null looks about by itself. */ eye: number | null = null; eyeUp = 0; tilt = 0;
  sleeps = false; /** Tongue out, 0 to 1. */ tongue = 0; /** Holds still, as bronze does. */ still = false; /** Off the ground, or in the water: nothing is pressed to it. */ free = false;
  /** How far the skin swells with breath. */ breath = 1;
  /** Lips in a strong wind, 0 to 1. */ flap = 0;
  /** How hard it barks just now, 0 to 1, for whoever draws and listens. */ mouth = 0;
  /** Where the tip of the nose is, from the place of the animal. */ readonly nose = [0, 0, 0];
  /** How high its middle is. */ height = 0;
  /** Are the front and the hind flippers on the ground? */ readonly down = [true, true, true, true];
  /** Where they are, in the world. */ readonly spots: number[][] = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  private readonly lids = new Lids();
  private readonly s = new Float64Array(12); private readonly up = new Float64Array(9);
  private t = Math.random() * 50; private w = 0; private go = 0; private barks = 9; private long = 0.3; private hard = 1; private ny = 0; private nu = 0; private nt = 0; private bend = 0; private a = NaN; private first = true; private wag = 0;
  private x0 = NaN; private z0 = NaN; private readonly from: number[][] = [[0, 0], [0, 0], [0, 0], [0, 0]]; private wasDown = [true, true, true, true]; private readonly hop = [-1, -1, -1, -1]; private dt = 0;

  constructor(readonly k: LionBones, readonly size = 1) {
    this.P = new Puppet(k.joints); this.P.size = size;
    for (const s of ['r', 'l']) { this.P.axis(k.id[`arm${s}`], 0, -1, 0); this.P.axis(k.id[`hand${s}`], 0, -1, 0); this.P.axis(k.id[`foot${s}`], -1, 0, 0); }
  }

  /** One bark: how many seconds the note is, and how much of the body takes part. */
  bark(long = 0.3, hard = 1) { this.barks = 0; this.long = long; this.hard = hard; }
  /** At once in its posture, as for somebody who has just come into sight. */
  settle() { this.first = true; }

  /** `v` is the speed over ground or through water, `a` the heading as in Shape.at. `floor` is the height of the ground against the animal's own place. */
  update(dt: number, x: number, z: number, a: number, v = 0, floor?: (x: number, z: number) => number) {
    if (!(dt >= 0)) return; if (dt > 0.12) dt = 0.12;
    const { P: B, k: { id }, s, size: S, want: W } = this, first = this.first, near = (r: number) => (first ? 1 : gain(r, dt)); this.first = false; this.t += dt; this.dt = dt;
    if (Number.isNaN(this.a) || first) this.a = a;
    const turn = dt > 0 ? clamp((((a - this.a + PI) % TAU) + TAU) % TAU - PI, -0.3, 0.3) / dt : 0; this.a = a; this.bend += (clamp(turn * 0.16, -0.3, 0.3) - this.bend) * near(5);
    const swims = this.free, walk = swims ? 0 : clamp(v / 0.5, 0, 1); this.go += (walk - this.go) * near(7);
    const g = this.go, q = this.t, calm = this.still ? 0 : 1;
    // Springs toward the posture.
    const e = near(this.haste); const list = [W.plant, ...W.arm, ...W.hand, W.ahead, W.out, W.feet, W.roll, W.lift]; for (let i = 0; i < 9; i++) this.up[i] += (W.up[i] - this.up[i]) * e; for (let i = 0; i < 12; i++) s[i] += (list[i] - s[i]) * e;
    // The gallop: front flippers together, then the back follows in a wave.
    const L = S * (0.62 + 0.24 * v); if (g > 0.01 && dt > 0) this.w = (this.w + (dt * max(v, 0.25 * g)) / L) % 1; else if (g <= 0.01) this.w = 0.1;
    const w = this.w, wave = (at: number) => cos((w - at) * TAU), GA = [20, 17, 12, 13, 25, 48, 58, 46, 4], GB = [26, 17, 1, -17, -18, -12, -5, 1, 0], GL = [0.26, 0.27, 0.27, 0.27, 0.29, 0.31, 0.33, 0.35, 0.4], u = this.up;
    // Barking: a pump from the chest to the nose, and the mouth.
    this.barks += dt; const b = this.barks, l = this.long, open = b < l + 0.14 ? clamp(b / 0.05, 0, 1) * clamp((l + 0.14 - b) / 0.14, 0, 1) : 0, pump = b < l + 0.5 ? (b < 0.09 ? b / 0.09 : max(0, 1 - (b - 0.09) / (l + 0.41)) ** 1.4) * this.hard : 0; this.mouth = open;
    // Breath, and a head that is never quite still.
    const air = sin(q * (this.sleeps ? 1.15 : 1.9)) * calm;
    const lookY = this.eye !== null ? clamp(this.eye, -2.1, 2.1) : calm * (0.55 * sin(q * 0.31) * sin(q * 0.17 + 1) + 0.18 * sin(q * 0.73)) * (this.sleeps ? 0 : 1), lookU = this.eyeUp + (this.eye === null ? calm * 0.1 * sin(q * 0.43) * (this.sleeps ? 0 : 1) : 0);
    this.ny += (lookY - this.ny) * near(3.2); this.nu += (lookU - this.nu) * near(3.2); this.nt += (this.tilt + calm * 0.05 * sin(q * 0.37) - this.nt) * near(3);
    if (swims) this.wag = (this.wag + dt * (0.35 + 0.5 * v)) % 1;
    const sw = swims ? clamp(v / 1.2, 0.12, 1) : 0, wg = (at: number) => sin((this.wag - at) * TAU) * sw;
    const at = (i: number) => (u[i] * (1 - g) + (GA[i] + GB[i] * wave(GL[i])) * D * g) + (swims ? [0.16, 0.12, 0.07, 0.04, 0.03, 0.02, 0, 0, 0][i] * wg(0.5 - i * 0.06) : 0) + pump * [0, 0, 0.02, 0.05, 0.1, 0.04, -0.1, -0.12, 0.3][i] + air * [0, 0, 0.008, 0.012, 0.016, 0.01, 0, 0, 0][i] + this.nu * [0, 0, 0, 0, 0.03, 0.1, 0.25, 0.5, 1][i];
    // Lay out the spine around the hips, which stay where they are when the front rises.
    const tail = at(0), hip = at(1), loin = at(2), belly = at(3), roll = s[10];
    const X = ((SPINE.belly - SPINE.loin) * cos(loin) + (SPINE.loin - SPINE.hip) * cos(hip) - (SPINE.belly - SPINE.hip)) * S, ca = cos(a), sa = sin(a);
    B.set(id.belly, X * ca, 0, -X * sa, belly, a, roll);
    let up = belly; const ny = this.ny, yaw = [0.06, 0.2, 0.26, 0.26, 0.22], bow = this.bend;
    FRONT.forEach((n, i) => { const p = at(4 + i); B.turn(id[n], p - up, ny * yaw[i] + bow * 0.5, i === 4 ? this.nt : 0); up = p; });
    up = belly; BACK.forEach((n, i) => { const p = [loin, hip, tail][i]; B.turn(id[n], p - up, -bow * 0.6, 0); up = p; });
    // Sink until it lies on something, or hang at the height the water gives it.
    let lo = 1e9; if (!swims) for (const [n, rx, r] of REST) { B.at(id[n], rx, 0, 0); const f = floor ? floor(x + B.x, z + B.z) : 0, y = B.y - r * S - f; if (y < lo) lo = y; }
    const y = swims ? 0 : -lo + (s[11] + g * (0.03 + 0.15 * max(0, wave(0.27)) ** 1.3)) * S; this.height = y; if (y) for (let o = 7; o < 14 * 12 && o < B.m.length; o += 12) B.m[o] += y;
    if (calm) { const o = id.chest * 12, c = 1 + 0.018 * air * this.breath; for (const q0 of [id.belly * 12, o]) for (let r = 0; r < 12; r += 4) { B.m[q0 + r + 1] *= c; B.m[q0 + r + 2] *= c; } }
    this.arms(x, z, a, L, floor); this.feet(x, z, a, L, floor, wg);
    const J = 0.4 * this.flap + 0.52 * open * (0.6 + 0.4 * this.hard) + this.tongue * 0.22 + (this.sleeps ? 0.03 * max(0, air) : 0); B.turn(id.jaw, -J); B.turn(id.tongue, -0.1 * this.tongue); if (this.tongue < 0.02) B.shrink(id.tongue, 0.02); else { const o = id.tongue * 12, k = this.tongue; for (let r = 0; r < 12; r += 4) { const c = B.m[o + r]; B.m[o + r] *= k; B.m[o + r + 3] += c * (1 - k) * 1.02; } }
    B.lid(id.eyes, id.head, this.still ? 1 : this.lids.go(dt, this.sleeps) * (1 - 0.45 * open));
    B.at(id.head, 1.17, -0.005, 0); this.nose[0] = B.x; this.nose[1] = B.y; this.nose[2] = B.z;
  }

  /** Where a flipper is in its stride, and where it stands or swings to. The answer is in `spots`, seen from the world. */
  private step(i: number, tx: number, tz: number, L: number, a: number, stand: [number, number]) {
    const g = this.go, ph = (this.w - stand[0] + 1) % 1, on = g < 0.05 || ph < stand[1], p = this.spots[i], f = this.from[i];
    // Half of the way of one stand lies ahead of where it carries.
    const lead = g * L * stand[1] * 0.5, nx = tx + cos(a) * lead, nz = tz - sin(a) * lead;
    if (this.first || Number.isNaN(this.x0) || hyp(p[0] - tx, 0, p[2] - tz) > 1.6 * L + 0.9 * this.size) { p[0] = nx; p[2] = nz; }
    if (g < 0.05) {
      // On the spot a flipper stays where it stands until the body has turned too far for it; then it takes a step, and never both of a pair at once.
      const d = hyp(p[0] - tx, 0, p[2] - tz), h = this.hop;
      if (h[i] < 0 && d > (i < 2 ? 0.13 : 0.1) * this.size && h[i ^ 1] < 0) { h[i] = 0; f[0] = p[0]; f[1] = p[2]; }
      if (h[i] >= 0) { h[i] = min(1, h[i] + this.dt / 0.17); const c = h[i] * h[i] * (3 - 2 * h[i]); p[0] = f[0] + (tx - f[0]) * c; p[2] = f[1] + (tz - f[1]) * c; p[1] = sin(h[i] * PI) * 0.07 * this.size; this.down[i] = false; if (h[i] >= 1) { h[i] = -1; p[1] = 0; } } else { this.down[i] = true; p[1] = 0; }
    }
    else if (on) { this.down[i] = true; if (!this.wasDown[i]) { p[0] = nx; p[2] = nz; } p[1] = 0; } else { if (this.wasDown[i]) { f[0] = p[0]; f[1] = p[2]; } this.down[i] = false; const k = (ph - stand[1]) / (1 - stand[1]), c = k * k * (3 - 2 * k); p[0] = f[0] + (nx - f[0]) * c; p[2] = f[1] + (nz - f[1]) * c; p[1] = sin(k * PI) * 0.13 * this.size; }
    this.wasDown[i] = this.down[i];
  }

  private arms(x: number, z: number, a: number, L: number, floor?: (x: number, z: number) => number) {
    const { P: B, k: { id }, s, size: S } = this, g = this.go, plant = min(1, s[0] + g), ca = cos(a), sa = sin(a);
    if (Number.isNaN(this.x0) || hyp(x - this.x0, 0, z - this.z0) > 1.5) { this.x0 = NaN; }
    for (let i = 0; i < 2; i++) {
      const r = i ? -1 : 1, up = id[i ? 'arml' : 'armr'], hd = id[i ? 'handl' : 'handr'], n = ARM.fore * S; B.at(id.chest, ARM.x, ARM.y, ARM.z * r); const sx = B.x, sy = B.y, sz = B.z;
      // Held: straight from the chest.
      const flap = this.free ? sin((this.wag * 1 + 0.1) * TAU) * 0.35 : 0; let fx = s[1], fy = s[2] + flap, fz = s[3] * r; const fl = hyp(fx, fy, fz); B.way(id.chest, fx / fl, fy / fl, fz / fl); let wx = sx + B.x * n, wy = sy + B.y * n, wz = sz + B.z * n;
      let hx = s[4], hy = s[5] + flap * 1.3, hz = s[6] * r; const hl = hyp(hx, hy, hz); B.way(id.chest, hx / hl, hy / hl, hz / hl); hx = B.x; hy = B.y; hz = B.z; B.way(id.chest, 0.15, 1, 0.5 * r); let ux = B.x * r, uy = B.y * r, uz = B.z * r;
      if (plant > 0.01) {
        const ahead = s[7] * S, out = (s[8] + 0.02) * S, tx = x + sx + ca * ahead + sa * r * out, tz = z + sz - sa * ahead + ca * r * out; this.step(i, tx, tz, L, a, [0, 0.5]); const p = this.spots[i], gy = floor ? floor(p[0], p[2]) : 0;
        const k = plant * plant * (3 - 2 * plant), air = p[1]; wx += (p[0] - x - wx) * k; wz += (p[2] - z - wz) * k; wy += (gy + 0.035 * S + air - wy) * k;
        // Flat on the ground, out and a little back; the tip trails while it swings.
        const o = 0.86, bk = -0.5 - air * 1.6, dn = -0.02 - air * 2.2; hx += (ca * bk + sa * r * o - hx) * k; hz += (-sa * bk + ca * r * o - hz) * k; hy += (dn - hy) * k; const h2 = hyp(hx, hy, hz) || 1; hx /= h2; hy /= h2; hz /= h2; ux += (0 - ux) * k; uy += (r - uy) * k; uz += (0 - uz) * k;
      }
      let dx = wx - sx, dy = wy - sy, dz = wz - sz; const d = hyp(dx, dy, dz) || 1e-3, st = clamp(d / n, 0.55, 1.75); dx /= d; dy /= d; dz /= d; B.way(id.chest, 0.1, 0, 1); B.aim(up, sx, sy, sz, dx, dy, dz, B.x, B.y, B.z); this.stretch(up, st);
      B.aim(hd, sx + dx * n * st, sy + dy * n * st, sz + dz * n * st, hx, hy, hz, ux, uy, uz);
    }
    this.x0 = x; this.z0 = z;
  }
  /** Longer or shorter along its own line, which is -y in rest. */
  private stretch(j: number, k: number) { const M = this.P.m, y = this.k.joints[j].y; for (let o = j * 12, e = o + 12; o < e; o += 4) { const c = M[o + 1]; M[o + 1] = c * k; M[o + 3] += c * y * (1 - k); } }

  private feet(x: number, z: number, a: number, L: number, floor: ((x: number, z: number) => number) | undefined, wg: (at: number) => number) {
    const { P: B, k: { id }, s, size: S } = this, g = this.go, ca = cos(a), sa = sin(a), f = s[9] * (1 - g) + 1.15 * g;
    for (let i = 0; i < 2; i++) {
      const r = i ? -1 : 1, j = id[i ? 'footl' : 'footr'], q = B.joints[j]; B.at(id.tail, q.x, q.y, q.z); const px = B.x, py = B.y, pz = B.z;
      B.way(id.tail, -1, 0, 0.12 * r); let dx = B.x, dy = B.y + (this.free ? 0.5 * wg(0.35) : 0), dz = B.z; B.way(id.tail, 0, 0, 1); let ux = B.x, uy = B.y, uz = B.z;
      const k = min(1, f), fw = max(0, f - 1), gy = floor ? floor(x + px, z + pz) : 0;
      if (k > 0.01) {
        let tx = -0.25 + 0.9 * fw, tz = 0.95 * r, ty = clamp(-(py - gy - 0.02 * S) / (0.27 * S), -1, 0.3);
        if (g > 0.05) { const mx = x + px + ca * 0.1 * S + sa * r * 0.17 * S, mz = z + pz - sa * 0.1 * S + ca * r * 0.17 * S; this.step(2 + i, mx, mz, L, a, [0.5, 0.42]); const p = this.spots[2 + i], ex = p[0] - x - px, ez = p[2] - z - pz, lx = ca * ex - sa * ez, lz = sa * ex + ca * ez, n = hyp(lx, 0, lz) || 1; tx += ((lx / n) - tx) * g; tz += ((lz / n) - tz) * g; ty = clamp(ty + p[1] * 2, -0.9, 0.3); }
        const X = ca * tx + sa * tz, Z = -sa * tx + ca * tz; dx += (X - dx) * k; dz += (Z - dz) * k; dy += (ty - dy) * k; const l = hyp(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
        // Flat, whichever way it points.
        ux += (dz - ux) * k; uz += (-dx - uz) * k; uy += (0 - uy) * k;
      } else { const l = hyp(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; }
      B.aim(j, px, py, pz, dx, dy, dz, ux, uy, uz);
    }
  }
}
