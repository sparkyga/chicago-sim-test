import type { Vector3 } from 'three';
import { manner, Quad, type Stance } from '../../anim/quad';
import type { Skeleton } from '../../anim/skeleton';
import type { Ground } from '../../anim/steps';
import { goat } from '../zoo/hoofed';
import { mannerOf } from '../zoo/manners';
import { boned, row } from '../zoo/parts';
import { COAT, coarse, Herd, type Beast, type Model, type Ring } from '../zoo/rig';

/** Drawn as large as the goats of the farm. This one is a good deal bigger. */
const K = 1.6, RED = 0xd31f36, DEEP = 0x7a1220;
/** Blanket, saddle and girth on the back, stirrups, and a collar with a bell. They hang on the bones under them, so they go along with every step. */
function tack(m: Model, R: Ring[]) {
  m.loft('body', row([[-0.175, 0.545, 0, 0], [-0.17, 0.545, 0.150, 0.153, 0.02], [-0.06, 0.537, 0.158, 0.159, 0.02], [0.05, 0.534, 0.158, 0.160, 0.02], [0.135, 0.54, 0.151, 0.158, 0.02], [0.14, 0.54, 0, 0]]), 14, DEEP, COAT.PLAIN);
  m.loft('body', row([[-0.018, 0.535, 0.160, 0.161, 0.182], [0.018, 0.535, 0.160, 0.161, 0.182]]), 14, 0x5a0d18, COAT.PLAIN);
  m.loft('body', row([[-0.165, 0.715, 0, 0], [-0.15, 0.722, 0.085, 0.030, 0.04], [-0.06, 0.700, 0.112, 0.024, 0.04], [0.03, 0.698, 0.100, 0.024, 0.04], [0.09, 0.716, 0.050, 0.030, 0.04], [0.105, 0.735, 0, 0]]), 11, RED, COAT.PLAIN);
  m.pair((s) => { m.loft('body', [[0.055, 0.63, 0.150 * s, 0.012, 0.004], [0.058, 0.50, 0.185 * s, 0.011, 0.004], [0.062, 0.29, 0.196 * s, 0.011, 0.004]], 4, 0x4a3022, COAT.PLAIN); m.loft('body', [[0.062, 0.262, 0.160 * s, 0.030, 0.006], [0.062, 0.262, 0.226 * s, 0.030, 0.006]], 5, 0xb9b2a4, COAT.BRASS, { side: [1, 0, 0] }); });
  // Reins from the muzzle to a joint of their own: into the hands of a rider, or down on the withers.
  m.joint('rein', 'body', 0.225, 0.8125); m.pair((s) => m.loft([['head', 0], ['rein', 3]], [[0.655, 0.812, 0.040 * s, 0.0055, 0.0055], [0.52, 0.775, 0.068 * s, 0.0055, 0.0055], [0.37, 0.775, 0.066 * s, 0.0055, 0.0055], [0.225, 0.8125, 0.060 * s, 0.0055, 0.0055]], 4, 0x4a3022, COAT.PLAIN));
  // The rings of the neck come after the five of the body: this is the third of them.
  const at = R.length - 4, a = R[at], b = R[at + 1], g = (k: number, w: number): Ring => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 0, (a[3] + (b[3] - a[3]) * k) * w, (a[4] + (b[4] - a[4]) * k) * w, ((a[5] ?? a[4]) + ((b[5] ?? b[4]) - (a[5] ?? a[4])) * k) * w], n = 'n2';
  m.loft(n, [g(-0.12, 1.10), g(0.22, 1.10)], 12, RED, COAT.PLAIN);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[1] - a[1]) / l, ty = -(b[0] - a[0]) / l, d = (a[5] ?? a[4]) * 1.1 + 0.03; m.ball(n, a[0] + tx * d, a[1] + ty * d, 0, 0.034, 0.038, 0.034, 8, 0xe0b23c, COAT.BRASS);
}
/** Places of the tack as it is drawn: see tack(). */
const TACK = { saddle: [-0.03, 0.724, 0], iron: [0.062, 0.268, 0.193], rein: [0.225, 0.8125, 0.06] } as const;
let near: ReturnType<typeof goat> | null = null, far: ReturnType<typeof goat> | null = null;
const HEX = [0xf0ebe0, 0xe8dfce] as const;

/** The goat from behind the small door, ridden or on its own, on the bones of the zoo's animals. Positions are those of the group it hangs in. */
export class Billy {
  readonly quad: Quad; readonly herd: Herd; private readonly beast: Beast;
  private readonly k: Skeleton; private readonly rein: number; private hold = 0;
  constructor(size = 1) {
    const o = { horn: 0x8d8273, horns: 1.35, more: tack };
    near ??= goat(...HEX, 1, o); far ??= coarse(0.6, () => goat(...HEX, 1, o));
    this.k = boned(near); boned(far);
    this.rein = near.model.id.rein; this.quad = new Quad(this.k, manner({ ...mannerOf('goat', this.k.hip[1] * K * size), flex: 0.2, tuck: 0.07 }), K * size);
    this.herd = new Herd([near.model], [0, 0.8 * size, 0], 1.9 * size, [far.model]); this.beast = this.herd.beasts[0]; this.beast.puppet = this.quad.P; this.beast.size = K * size;
    this.quad.place(0, 0, 0, 0); this.quad.update(1 / 60, 0, 0, 0, 0); this.herd.sync();
  }
  /** One moment on: at (x, y, z), looking along `a`. */
  update(dt: number, x: number, y: number, z: number, a: number, ground: Ground, want: Partial<Stance>, ridden = false) {
    const q = this.quad; if (Math.hypot(x - q.X, z - q.Z) > 6 || Math.abs(y - q.Y) > 6) q.place(x, y, z, a, ground);
    q.want = want; q.update(dt, x, y, z, a, ground);
    this.hold += ((ridden ? 1 : 0) - this.hold) * (1 - Math.exp(-6 * dt)); const s = this.seat(), P = q.P, u = P.size / K, h = this.hold, f = (0.27 + 0.17 * h + s.nx * h + s.x * (1 - h)) * u, c = Math.cos(a), n = Math.sin(a);
    P.set(this.rein, c * f, (1.13 + 0.17 * h) * u + s.ny * h + s.y * (1 - h), -n * f, 0, a, 0); this.herd.sync();
  }
  /** How far the saddle and the neck have moved from where they are when it stands still, seen from the goat: ahead, up, and how much the back tilts. */
  seat() {
    const { P, a } = this.quad, k = this.k, c = Math.cos(a), n = Math.sin(a), s = P.size, at = (j: number, x: number, y: number): [number, number] => { P.at(j, x, y, 0); return [P.x * c - P.z * n - x * s, P.y - y * s]; };
    const back = at(k.loin, -0.02, 0.69), neck = at(k.neck[1], k.joints[k.neck[1]].x, k.joints[k.neck[1]].y); P.way(k.loin, 1, 0, 0);
    return { x: back[0] + ((k.sho[0] + k.hip[0]) / 2) * s, y: back[1], tilt: Math.asin(Math.max(-1, Math.min(1, P.y))), nx: neck[0] + ((k.sho[0] + k.hip[0]) / 2) * s, ny: neck[1] };
  }
  /** Where something of its tack is now, in the group it hangs in: the middle of the saddle, a stirrup, the end of a rein, right (1) or left (-1). The bones that move the vertices there move this. */
  spot(o: Vector3, what: keyof typeof TACK, side: 1 | -1): Vector3 {
    const [x, y, z] = TACK[what], P = this.quad.P, M = near!.model, w = (this.held[`${what}${side}`] ??= (() => { let best = 1e9, k = 0; for (let i = 0; i < M.v; i++) { const d = Math.hypot(M.pos[i * 3] - x, M.pos[i * 3 + 1] - y, M.pos[i * 3 + 2] - z * side); if (d < best) { best = d; k = i; } } return [M.rig[k * 3], M.rig[k * 3 + 1], M.rig[k * 3 + 2]]; })());
    P.at(w[0], x, y, z * side); o.set(P.x, P.y, P.z); if (w[2] > 0 && w[1] !== w[0]) { P.at(w[1], x, y, z * side); o.x += (P.x - o.x) * w[2]; o.y += (P.y - o.y) * w[2]; o.z += (P.z - o.z) * w[2]; }
    return o;
  }
  private readonly held: Record<string, number[]> = {};
  dispose() { this.herd.dispose(); }
}
