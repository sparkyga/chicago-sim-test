/** Seals: a body that is one long wave. In the water the hind flippers sweep from side to side and the wave runs forward from them, fading out at the shoulders. */
import type { Model } from '../landmarks/zoo/rig';
import { Lids, Puppet, type Joint } from './puppet';
import { clamp, gain, TAU } from './steps';

const FRONT = [0.16, 0.36, 0.5, 0.6], BACK = [-0.18, -0.38, -0.58, -0.78];
export interface SealBones { joints: Joint[]; body: number; front: number[]; back: number[]; fins: [number, number]; /** Both eyes. */ eyes: number }
export function sealBones(m: Model): SealBones {
  const id = { ...m.id }, old = m.joints.slice(), J: Joint[] = [], add = (up: number, x: number, y: number, z = 0) => { J.push({ up, x, y, z }); return J.length - 1; };
  const body = add(-1, 0, 0), front = FRONT.map((x, i) => add(i ? J.length - 1 : body, x, i > 1 ? 0.03 * (i - 1) : 0)), back = BACK.map((x, i) => add(i ? J.length - 1 : body, x, 0)), F = (['r', 'l'] as const).map((s) => { const q = old[id[`f${s}1`]]; return add(front[0], q.x, q.y, q.z); }) as [number, number], eyes = add(front[3], old[id.eyes].x, old[id.eyes].y);
  const fin = new Map([[id.fr1, F[0]], [id.fl1, F[1]], [id.eyes, eyes]]), head = front[3];
  for (let i = 0; i < m.v; i++) {
    const a = m.rig[i * 3], x = m.pos[i * 3], f = fin.get(a);
    let r: [number, number, number] = [body, body, 0];
    if (f !== undefined) r = [f, f, 0]; else if (a === id.head && m.rig[i * 3 + 1] === id.head) r = [head, head, 0]; else if (a === id.flip && m.rig[i * 3 + 1] === id.flip) r = [back[3], back[3], 0]; else if (x > 0.02) { const X = [-0.02, ...FRONT], C = [body, ...front]; let e = 4; for (let j = 0; j < 4; j++) if (x < (X[j] + X[j + 1]) / 2 + (X[j + 1] - X[j]) * 0.5) { e = j; break; } const n = Math.min(4, e + 1); r = [C[e], C[n], n === e ? 0 : clamp((x - X[e]) / (X[n] - X[e]), 0, 1)]; } else { const X = [0.02, ...BACK], C = [body, ...back]; let e = 4; for (let j = 0; j < 4; j++) if (x > X[j + 1]) { e = j; break; } const n = Math.min(4, e + 1); r = [C[e], C[n], n === e ? 0 : clamp((x - X[e]) / (X[n] - X[e]), 0, 1)]; }
    m.rig[i * 3] = r[0]; m.rig[i * 3 + 1] = r[1]; m.rig[i * 3 + 2] = r[2];
  }
  m.joints.length = 0; m.joints.push(...J); for (const k of Object.keys(m.id)) delete m.id[k]; Object.assign(m.id, { body, head });
  return { joints: J, body, front, back, fins: F, eyes };
}

export class Seal {
  readonly P: Puppet; /** Look left and up. */ eye: number | null = null; eyeUp = 0;
  /** Out of the water, head and tail up like a banana, and asleep. */ dry = false; rests = false; jaw = 0;
  private readonly lids = new Lids(); private t = Math.random() * 40; private w = Math.random(); private bend = 0; private arch = 0; private a = NaN; private ny = 0; private up = 0; private amp = 0; private scratch = 0; private at = 8 + Math.random() * 14;
  constructor(readonly k: SealBones, readonly size = 1) { this.P = new Puppet(k.joints); this.P.size = size; }
  /** `v` is the speed through the water, `a` the heading, `lie` pitch and roll. */
  update(dt: number, v: number, a: number, pitch: number, roll: number) {
    if (!(dt > 0)) return; if (dt > 0.15) dt = 0.15;
    const { P, k } = this; this.t += dt; if (Number.isNaN(this.a)) this.a = a;
    const turn = clamp((((a - this.a + Math.PI) % TAU) + TAU) % TAU - Math.PI, -0.5, 0.5) / dt; this.a = a;
    // It beats in bouts and glides in between.
    const kick = this.dry ? 0 : v > 0.3 ? clamp(0.35 + 0.9 * Math.sin(this.t * 0.9), 0.06, 1) : 0.12; this.amp += (kick - this.amp) * gain(2.5, dt); this.w = (this.w + dt * (0.5 + 0.55 * v)) % 1;
    this.bend += (clamp(turn * 0.18, -0.22, 0.22) - this.bend) * gain(4, dt);
    if (this.dry && (this.at -= dt) < 0) { this.at = 9 + Math.random() * 20; this.scratch = this.rests ? 0 : 2.4; } this.scratch = Math.max(0, this.scratch - dt);
    const lift = this.dry ? (this.rests ? 0.05 : 0.30 + 0.06 * Math.sin(this.t * 0.6)) : 0; this.arch += (lift - this.arch) * gain(2, dt);
    this.ny += ((this.eye === null ? 0.35 * Math.sin(this.t * 0.4) * Math.sin(this.t * 0.17) : clamp(this.eye, -1.3, 1.3)) - this.ny) * gain(3, dt); this.up += (this.eyeUp - this.up) * gain(3, dt);
    const s = (lag: number) => Math.sin((this.w - lag) * TAU) * this.amp, breath = this.dry ? 0.02 * Math.sin(this.t * 1.1) : 0;
    P.set(k.body, 0, 0, 0, pitch, a + 0.05 * s(0.35), roll + 0.06 * s(0.1) * (this.dry ? 0 : 1));
    k.front.forEach((j, i) => P.turn(j, this.arch * [0.3, 0.5, 0.35, -0.25][i] - breath * (i ? 0 : 1) + (i === 3 ? this.up : 0), this.bend * 0.8 - 0.04 * s(0.45) + this.ny * [0.02, 0.18, 0.4, 0.4][i]));
    P.lid(k.eyes, k.front[3], this.lids.go(dt, this.dry && this.rests));
    k.back.forEach((j, i) => P.turn(j, -this.arch * [0.15, 0.3, 0.45, 0.5][i], -this.bend + [0.06, 0.16, 0.30, 0.48][i] * s(0.5 + i * 0.09), (i === 3 ? 0.25 : 0) * s(0.2)));
    k.fins.forEach((j, i) => { const z = i ? -1 : 1, out = clamp(z * turn * 0.5, 0, 0.7) + (this.dry ? 0.25 : v < 0.3 ? 0.5 + 0.25 * Math.sin(this.t * 2.2 + i) : 0), scr = i ? 0 : Math.min(1, this.scratch) * (0.8 + 0.35 * Math.sin(this.t * 13)); P.turn(j, 0.15 * Math.sin(this.t * 1.7 + i), z * (0.5 - out) * 0.9 - z * scr * 0.4, -z * (out * 0.5 - 0.35) - z * scr); });
    if (this.dry) { const o = k.body * 12; for (let r = 0; r < 12; r += 4) P.m[o + r + 1] *= 1 + breath; }
  }
}
