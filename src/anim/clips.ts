/** Recorded movement. `public/data/moves.bin` is made by `pipeline/moves.py` out of motion capture and holds two kinds of clips:
 *
 *  - loops of walking and running, one stride each. They start when the right foot is foremost, the left one follows half a stride
 *    later, so any two of them can be mixed at the same part of the stride. `speed` is how fast the ground passes below.
 *  - single moves: standing around, gestures, jumps, dances. Some loop, some travel (`root`).
 *
 *  Everything is on the skeleton of `rig.ts`, in figure space. Loading starts with the import; until it is done every clip is a figure
 *  standing still. Motion capture data from mocap.cs.cmu.edu, created with funding from NSF EIA-0196217. */
import { loadPack, type Pack } from '../world/format';
import { type Body, N, REST } from './rig';

/** Anything that can put a figure into a pose at a time. Clips and hand-made moves. */
export interface Motion {
  /** Seconds. */
  readonly length: number;
  readonly loop: boolean;
  /** Write `hips` and `q` of the body for t seconds. Does not call `solve`. */
  sample(t: number, b: Pick<Body, 'hips' | 'q'>): void;
  /** How far the figure has come since the start: x forward, z to the right, turn to the left. Missing when it stays where it is. */
  root?(t: number, out: Float32Array | number[]): void;
  /** After `sample`: how far the right and the left hand are closed, and 1 for a finger that points, for moves that say so. */
  readonly grips?: readonly [number, number]; readonly points?: readonly [number, number];
  /** Laid on top of walking it moves only the arms, the right and the left one by so much from 0 to 1; trunk and head go on as they were. Without it everything above the hips. */
  readonly arms?: readonly [number, number];
}

const F = N * 4;

export class Clip implements Motion {
  /** Metres per second over the ground, for loops that walk or run. */
  speed = 0;
  /** A gait with both feet in the air for a moment. */
  runs = false;
  loop = true;
  travels = false;
  length = 1;
  /** When the feet carry: for gaits the parts of the stride at which right and left foot land and leave, else pieces of time. */
  on: [[number, number], [number, number]] | [[number, number][], [number, number][]] = [[], []];
  /** Rows of samples. A looping clip has none for its end, because that is its start. */
  n = 1;
  q = new Float32Array(F).fill(0).map((_, i) => (i % 4 === 3 ? 1 : 0));
  hips = new Float32Array(REST[0]);
  way: Float32Array | null = null;

  constructor(readonly name: string) {}

  /** Footfalls: when, and which foot (0 right, 1 left). */
  get steps(): [number, 0 | 1][] {
    const [r, l] = this.on, at = (p: unknown, f: 0 | 1): [number, 0 | 1][] => (this.speed ? [[((p as number[])[0]) * this.length, f]] : (p as [number, number][]).filter(([a]) => a > 0.02).map(([a]) => [a, f]));
    return [...at(r, 0), ...at(l, 1)].sort((a, b) => a[0] - b[0]);
  }

  sample(t: number, b: Pick<Body, 'hips' | 'q'>) { this.at(this.loop ? t / this.length : Math.min(1, Math.max(0, t / this.length)), b); }

  /** Like `sample`, with a part of the length from 0 to 1. `upto`: only so many numbers of the turns, for whoever does not want the legs. */
  at(u: number, b: Pick<Body, 'hips' | 'q'>, upto = F) {
    const { n, q, hips, loop } = this, x = loop ? (u - Math.floor(u)) * n : u * (n - 1), i = Math.min(n - 1, Math.floor(x)), k = x - i, j = i + 1 < n ? i + 1 : loop ? 0 : i, a = i * F, c = j * F, o = b.q, h = b.hips;
    for (let e = 0; e < 3; e++) h[e] = hips[i * 3 + e] + (hips[j * 3 + e] - hips[i * 3 + e]) * k;
    for (let e = 0; e < upto; e += 4) {
      const x0 = q[a + e], y0 = q[a + e + 1], z0 = q[a + e + 2], w0 = q[a + e + 3], x1 = q[c + e], y1 = q[c + e + 1], z1 = q[c + e + 2], w1 = q[c + e + 3], s = x0 * x1 + y0 * y1 + z0 * z1 + w0 * w1 < 0 ? -k : k, r = 1 - k;
      const X = x0 * r + x1 * s, Y = y0 * r + y1 * s, Z = z0 * r + z1 * s, W = w0 * r + w1 * s, l = 1 / Math.sqrt(X * X + Y * Y + Z * Z + W * W);
      o[e] = X * l; o[e + 1] = Y * l; o[e + 2] = Z * l; o[e + 3] = W * l;
    }
  }

  root(t: number, out: Float32Array | number[]) {
    const w = this.way;
    if (!w) { out[0] = out[1] = out[2] = 0; return; }
    const x = Math.min(1, Math.max(0, t / this.length)) * (this.n - 1), i = Math.min(this.n - 1, Math.floor(x)), j = Math.min(this.n - 1, i + 1), k = x - i;
    for (let e = 0; e < 3; e++) out[e] = w[i * 3 + e] + (w[j * 3 + e] - w[i * 3 + e]) * k;
  }
}

const all = new Map<string, Clip>();
/** A clip by its name. One that is not there is a figure standing still, and the console says so once the library is loaded. */
export function clip(name: string): Clip {
  let c = all.get(name);
  if (!c) { all.set(name, (c = new Clip(name))); if (loaded) console.warn(`No movement called ${name}`); }
  return c;
}
/** Names of everything in the library. */
export const clipNames = () => [...all.keys()];

let loaded = false;
/** Are the recordings there? */
export const clipsReady = () => loaded;

type Row = [string, number, number, number, number, [number, number][] | [number, number][][], string];

/** Fill in between samples with smooth curves until there are at least 50 a second. */
function finer(v: Float32Array, n: number, w: number, times: number, loop: boolean): Float32Array {
  const m = loop ? n * times : (n - 1) * times + 1, o = new Float32Array(m * w), at = (i: number) => (loop ? (i + n) % n : Math.max(0, Math.min(n - 1, i))) * w;
  for (let j = 0; j < m; j++) {
    const i = Math.floor(j / times), t = (j % times) / times, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), t2 = t * t, t3 = t2 * t;
    const p = (2 * t2 - t3 - t) / 2, q = (3 * t3 - 5 * t2 + 2) / 2, r = (4 * t2 - 3 * t3 + t) / 2, s = (t3 - t2) / 2;
    for (let e = 0; e < w; e++) o[j * w + e] = p * v[a + e] + q * v[b + e] + r * v[c + e] + s * v[d + e];
  }
  return o;
}

function unpack(p: Pack) {
  const lo = p.a.lo as Uint8Array, hi = p.a.hi as Uint8Array, m = p.m as unknown as { scale: number; clips: Row[] };
  let at = 0;
  const next = () => { const z = lo[at] | (hi[at] << 8); at++; return z & 1 ? -(z + 1) / 2 : z / 2; };
  /** One channel: second differences. */
  const channel = (n: number, out: Float32Array, o: number, step: number, k: number) => {
    let a = 0, d = 0;
    if (n === 1) { out[o] = next() * k; return; }
    for (let i = 0; i < n; i++) { d += next(); a += d; out[o + i * step] = a * k; }
  };
  for (const [name, n, length, flags, speed, on, kinds] of m.clips) {
    const c = clip(name), s = 1 / m.scale, loop = !!(flags & 1), hips = new Float32Array(n * 3), q = new Float32Array(n * F);
    for (let e = 0; e < 3; e++) channel(n, hips, e, 3, s);
    let way: Float32Array | null = null;
    if (flags & 2) { way = new Float32Array(n * 3); for (let e = 0; e < 3; e++) channel(n, way, e, 3, 2 * s); }
    for (let b = 0; b < N; b++) {
      const k = kinds[b], o = b * 4;
      if (k === '0') { for (let e = 0; e < 4; e++) { const v = next() * s; for (let i = 0; i < n; i++) q[i * F + o + e] = v; } continue; }
      if (k === '1') channel(n, q, o + 2, F, s); else for (let e = 0; e < Number(k); e++) channel(n, q, o + e, F, s);
      if (k !== '4') for (let i = 0; i < n; i++) { const a = i * F + o; q[a + 3] = Math.sqrt(Math.max(0, 1 - q[a] ** 2 - q[a + 1] ** 2 - q[a + 2] ** 2)); }
      else for (let i = 1; i < n; i++) { const a = i * F + o, b0 = a - F; if (q[a] * q[b0] + q[a + 1] * q[b0 + 1] + q[a + 2] * q[b0 + 2] + q[a + 3] * q[b0 + 3] < 0) for (let e = 0; e < 4; e++) q[a + e] = -q[a + e]; }
    }
    const rate = n / length, times = rate >= 50 ? 1 : Math.ceil(50 / rate);
    Object.assign(c, { n: loop ? n * times : (n - 1) * times + 1, length, loop, speed, runs: !!(flags & 4), travels: !!way, on, hips: finer(hips, n, 3, times, loop), q: finer(q, n, F, times, loop), way: way && finer(way, n, 3, times, loop) });
  }
  loaded = true;
}

/** Settles when the recordings are there, or when they could not be read; then figures stand still but nothing breaks. */
export const ready: Promise<void> = loadPack(`${import.meta.env.BASE_URL}data/moves.bin`).then(unpack).catch((e) => { console.error('Movement library:', e); });
/** For whoever wants to wait before the first picture. */
export const loadClips = () => ready;
