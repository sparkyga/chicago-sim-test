/** Rolling a ball over one hole of mini golf. No graphics here, so it can be played by tests.
 *  Every hole has its own frame in metres: x along the lane from the tee, z to the right, y up from the base. */

export type P2 = [number, number];
export interface Seg { ax: number; az: number; bx: number; bz: number; /** Share of the speed that comes back. */ e: number; /** Top above the base. Higher balls fly over. */ y?: number; /** Speed of the wall itself, for blades. */ vz?: number }
export interface Disc { x: number; z: number; r: number; e: number }
/** A way under something: the ball goes in at one place and comes out at another. */
export interface Pipe { x: number; z: number; /** Half width of the mouth, which faces the tee. */ w: number; out: P2; /** Heading on the way out in radians, 0 along +x, positive to the right. */ dir: number; /** Seconds inside at 1 m/s. */ len: number }

export interface Lane {
  tee: P2; cup: P2;
  /** Height of the felt, or null where there is none and the ball drops. */
  h: (x: number, z: number, t: number) => number | null;
  walls: Seg[]; discs?: Disc[]; pipes?: Pipe[];
  /** Walls that move, for the time t. */
  moving?: (t: number) => Seg[];
  /** Water where there is no felt. */
  wet?: (x: number, z: number) => boolean;
}

export type State = 'rest' | 'roll' | 'air' | 'pipe' | 'in' | 'lost';
export interface Ball { x: number; y: number; z: number; vx: number; vy: number; vz: number; state: State; /** Seconds in this state, or left in a pipe. */ t: number; /** Seconds since it was hit. */ run: number; pipe?: Pipe; lip?: boolean }
export type Heard = (what: 'wall' | 'cup' | 'lip' | 'splash' | 'hop' | 'pipe' | 'out', force: number) => void;

export const R = 0.026, CUP = 0.066, STEP = 1 / 300;
const G = 9.81, FRICTION = 0.52, DRAG = 0.045, ROLL = 5 / 7, CATCH = 1.62, E = 0.012;

export const ball = (x = 0, z = 0): Ball => ({ x, y: 0, z, vx: 0, vy: 0, vz: 0, state: 'rest', t: 0, run: 0 });

/** Speed off the putter for a strength from 0 to 1. */
export const speed = (s: number) => 0.45 + 5.05 * s ** 1.12;

export function hit(b: Ball, dir: number, strength: number) {
  const v = speed(strength);
  b.vx = Math.cos(dir) * v; b.vz = Math.sin(dir) * v; b.vy = 0;
  b.state = 'roll'; b.t = b.run = 0; b.lip = false;
}

/** Slope of the felt, one-sided where it ends. */
function slope(L: Lane, x: number, z: number, y: number, t: number): P2 {
  const d = (dx: number, dz: number) => { const a = L.h(x + dx, z + dz, t), c = L.h(x - dx, z - dz, t); return a !== null && c !== null ? (a - c) / (2 * E) : a !== null ? (a - y) / E : c !== null ? (y - c) / E : 0; };
  return [d(E, 0), d(0, E)];
}

/** The steepest way down from a spot: direction and slope. On top of a ridge that is not the slope of the felt, which is level there. */
function drop(L: Lane, x: number, z: number, y: number, t: number): [number, number, number] {
  let best: [number, number, number] = [0, 0, 0];
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h = L.h(x + dx * E, z + dz * E, t); if (h !== null && (y - h) / E > best[2]) best = [dx, dz, (y - h) / E]; }
  return best;
}

function bounce(b: Ball, L: Lane, t: number, heard?: Heard) {
  const h0 = L.h(b.x, b.z, t) ?? 0;
  const off = (nx: number, nz: number, e: number, vz = 0) => {
    const n = b.vx * nx + (b.vz - vz) * nz;
    if (n >= 0) return;
    b.vx -= (1 + e) * n * nx; b.vz -= (1 + e) * n * nz;
    // The felt grips a little along the wall.
    const tx = -nz, tz = nx, along = b.vx * tx + b.vz * tz, loss = Math.min(Math.abs(along), 0.10 * -n);
    b.vx -= Math.sign(along) * loss * tx; b.vz -= Math.sign(along) * loss * tz;
    if (n < -0.12) heard?.('wall', -n);
  };
  const seg = (s: Seg) => {
    if (b.y > (s.y ?? h0 + 0.13) + 0.01) return;
    const ex = s.bx - s.ax, ez = s.bz - s.az, k = Math.max(0, Math.min(1, ((b.x - s.ax) * ex + (b.z - s.az) * ez) / (ex * ex + ez * ez || 1)));
    let nx = b.x - s.ax - ex * k, nz = b.z - s.az - ez * k;
    const d = Math.hypot(nx, nz);
    if (d >= R || d < 1e-9) return;
    nx /= d; nz /= d;
    b.x += nx * (R - d); b.z += nz * (R - d);
    off(nx, nz, s.e, s.vz);
  };
  for (const s of L.walls) seg(s);
  if (L.moving) for (const s of L.moving(t)) seg(s);
  for (const c of L.discs ?? []) { const nx = b.x - c.x, nz = b.z - c.z, d = Math.hypot(nx, nz); if (d < c.r + R && d > 1e-9) { b.x = c.x + (nx / d) * (c.r + R); b.z = c.z + (nz / d) * (c.r + R); off(nx / d, nz / d, c.e); } }
}

/** One step of STEP seconds. `t` is the time on the hole's clock, which its moving parts follow. */
export function step(L: Lane, b: Ball, t: number, heard?: Heard) {
  const dt = STEP;
  b.t += dt;
  if (b.state === 'in' || b.state === 'lost') return;
  if (b.state === 'rest') {
    // Still there, unless the floor has started to lean.
    const y = L.h(b.x, b.z, t);
    if (y === null) { b.state = 'air'; return; }
    b.y = y;
    const [gx, gz] = slope(L, b.x, b.z, y, t);
    if (Math.hypot(gx, gz) * ROLL * G > FRICTION * 1.15) { b.state = 'roll'; b.run = 0; }
    return;
  }
  b.run += dt;
  if (b.state === 'pipe') {
    if (b.t < 0) return;
    const p = b.pipe!, v = Math.max(0.95, Math.hypot(b.vx, b.vz) * 0.72);
    b.x = p.out[0]; b.z = p.out[1]; b.vx = Math.cos(p.dir) * v; b.vz = Math.sin(p.dir) * v; b.y = L.h(b.x, b.z, t) ?? 0;
    b.state = 'roll'; b.t = 0; heard?.('pipe', v);
    return;
  }
  const v = Math.hypot(b.vx, b.vz);
  if (b.state === 'air') {
    b.vy -= G * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt;
    const y = L.h(b.x, b.z, t);
    if (y !== null && b.y <= y && b.y > y - 0.09) {
      const [gx, gz] = slope(L, b.x, b.z, y, t), n = Math.hypot(1, gx, gz), vn = (b.vy - b.vx * gx - b.vz * gz) / n;
      b.y = y;
      if (vn < -0.5) { const k = -1.32 * vn / n; b.vx -= gx * k; b.vz -= gz * k; b.vy += k; heard?.('hop', -vn); } else { b.vy = 0; b.state = 'roll'; b.t = 0; }
    } else if (b.y < -0.3) { b.state = 'lost'; b.t = 0; heard?.(L.wet?.(b.x, b.z) ? 'splash' : 'out', v); return; }
    bounce(b, L, t, heard);
    return;
  }
  const y = L.h(b.x, b.z, t);
  if (y === null) { b.state = 'air'; b.vy = 0; b.t = 0; return; }
  // A floor that rises under the ball, such as a bridge leaf, lifts it.
  b.y = y;
  const [gx, gz] = slope(L, b.x, b.z, y, t), q = 1 + gx * gx + gz * gz;
  let bend = 0;
  if (v > 0.6) { const ux = (b.vx / v) * 0.03, uz = (b.vz / v) * 0.03, p = L.h(b.x + ux, b.z + uz, t), m = L.h(b.x - ux, b.z - uz, t); if (p !== null && m !== null) bend = ((p + m - 2 * y) / 0.0009) * v * v; }
  if (G + bend < 0) { b.state = 'air'; b.vy = gx * b.vx + gz * b.vz; b.t = 0; return; }
  const pull = (ROLL * G + bend) / q, grip = (FRICTION + DRAG * v) * Math.max(0.2, 1 + bend / G);
  b.vx -= gx * pull * dt; b.vz -= gz * pull * dt;
  const w = Math.hypot(b.vx, b.vz), cut = grip * dt;
  if (w <= cut) {
    const [dx, dz, steep] = drop(L, b.x, b.z, y, t);
    if (Math.max(steep, Math.hypot(gx, gz)) * ROLL * G <= FRICTION * 1.15) { b.vx = b.vz = 0; b.state = 'rest'; b.t = 0; return; }
    b.vx = dx * 0.02; b.vz = dz * 0.02;
  } else { b.vx -= (b.vx / w) * cut; b.vz -= (b.vz / w) * cut; }
  const x0 = b.x;
  b.x += b.vx * dt; b.z += b.vz * dt;
  for (const p of L.pipes ?? []) if (x0 < p.x && b.x >= p.x - R && b.vx > 0 && Math.abs(b.z - p.z) < p.w - R * 0.4) { b.pipe = p; b.state = 'pipe'; b.t = -p.len / Math.max(0.7, w); heard?.('pipe', w); return; }
  bounce(b, L, t, heard);
  // The cup takes a ball that is slow enough for how centrally it crosses.
  const cx = L.cup[0] - b.x, cz = L.cup[1] - b.z, d = Math.hypot(cx, cz);
  if (d < CUP) {
    const s = Math.hypot(b.vx, b.vz), off = s > 1e-6 ? Math.abs(b.vx * cz - b.vz * cx) / s / CUP : 0;
    if (s < CATCH * (1 - off * off) + 0.12) { b.state = 'in'; b.t = 0; heard?.('cup', s); return; }
    if (!b.lip) { // round the edge and out again, turned toward the side of the cup it caught
      b.lip = true;
      const side = Math.sign(b.vx * cz - b.vz * cx) || 1, a = side * (0.25 + 0.55 * off), c = Math.cos(a), n = Math.sin(a), vx = b.vx * 0.8, vz = b.vz * 0.8;
      b.vx = vx * c - vz * n; b.vz = vx * n + vz * c;
      heard?.('lip', s);
    }
  } else if (d > CUP * 1.6) b.lip = false;
}

/** Play a stroke to its end. For tests and practice players. */
export function play(L: Lane, b: Ball, t: number, limit = 30) {
  let k = 0;
  while ((b.state === 'roll' || b.state === 'air' || b.state === 'pipe') && k * STEP < limit) { step(L, b, t + k * STEP); k++; }
  return k * STEP;
}

/** How far a ball rolls on level felt with nothing in the way. */
export function range(strength: number) { const v = speed(strength); return v / DRAG - (FRICTION / DRAG ** 2) * Math.log(1 + (DRAG * v) / FRICTION); }

/** The way of a ball that is hit like this, if the felt were level: points of [x, z, how clearly one knows it] up to where it would stop. The first wall turns it, and what comes after that is
 *  only a hint; the second one, a drop and a tunnel end it. Nothing that moves is in it, and no slope. */
export function trace(L: Lane, x: number, z: number, dir: number, strength: number, out: Float32Array, t = 0, most = 2.4): number {
  const n = out.length / 3, D = 0.06;
  let v = speed(strength), dx = Math.cos(dir), dz = Math.sin(dir), k = 0, gone = 0, turned = -1, last = 0;
  const put = (a: number) => { if (k < n) { out[k * 3] = x; out[k * 3 + 1] = z; out[k * 3 + 2] = a; k++; } };
  put(1);
  while (k < n) {
    const w = v * v - 2 * (FRICTION + DRAG * v) * D;
    // The last piece is as long as it still goes.
    const d = w > 0 ? D : (v * v) / (2 * (FRICTION + DRAG * v));
    v = w > 0 ? Math.sqrt(w) : 0;
    const x1 = x + dx * d, z1 = z + dz * d;
    let hit: [number, number, number, number] | null = null, near = 1;
    const wall = (ax: number, az: number, bx: number, bz: number, e: number) => {
      const ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez) || 1;
      let nx = -ez / l, nz = ex / l, s0 = (x - ax) * nx + (z - az) * nz;
      if (s0 < 0) { nx = -nx; nz = -nz; s0 = -s0; }
      const s1 = (x1 - ax) * nx + (z1 - az) * nz;
      if (s1 >= R || s1 >= s0) return;
      const f = s0 <= R ? 0 : (s0 - R) / (s0 - s1), u = ((x + (x1 - x) * f - ax) * ex + (z + (z1 - z) * f - az) * ez) / l;
      if (u < -R * 0.6 || u > l + R * 0.6 || f >= near) return;
      near = f; hit = [nx, nz, e, f];
    };
    for (const s of L.walls) wall(s.ax, s.az, s.bx, s.bz, s.e);
    for (const c of L.discs ?? []) { const px = x1 - c.x, pz = z1 - c.z, q = Math.hypot(px, pz); if (q < c.r + R && Math.hypot(x - c.x, z - c.z) >= c.r + R) { near = 0; hit = [px / q, pz / q, c.e, 0]; } }
    gone += d; last += d;
    if (hit) {
      const [nx, nz, e, f] = hit as [number, number, number, number], c = dx * nx + dz * nz;
      x += (x1 - x) * f; z += (z1 - z) * f;
      if (turned >= 0) { put(0.3); break; }
      put(1); put(0.42);
      const tx = dx - c * nx, tz = dz - c * nz, along = Math.max(0, Math.hypot(tx, tz) - 0.1 * -c) / (Math.hypot(tx, tz) || 1), vx = (tx * along - c * e * nx) * v, vz = (tz * along - c * e * nz) * v;
      v = Math.hypot(vx, vz); dx = vx / (v || 1); dz = vz / (v || 1); turned = gone; last = 0;
      continue;
    }
    if (L.h(x1, z1, t) === null) break;
    let tunnel = false;
    for (const p of L.pipes ?? []) if (x < p.x && x1 >= p.x - R && dx > 0 && Math.abs(z1 - p.z) < p.w) tunnel = true;
    x = x1; z = z1;
    const far = turned < 0 ? 1 : 0.42 * Math.max(0, 1 - (gone - turned) / most);
    if (last > (k < 14 ? 0.11 : 0.23) || !v || tunnel || far <= 0) { last = 0; put(far); }
    if (!v || tunnel || far <= 0) break;
  }
  return k;
}

/** Closed or open line of wall pieces through points. */
export function kerb(p: P2[], e = 0.62, loop = false): Seg[] {
  const o: Seg[] = [];
  for (let i = 0; i + (loop ? 0 : 1) < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length]; o.push({ ax: a[0], az: a[1], bx: c[0], bz: c[1], e }); }
  return o;
}
/** Points on a circle from one angle to another. 0 is +x, positive toward +z. */
export function arc(cx: number, cz: number, r: number, a0: number, a1: number, n: number): P2[] { return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r] as P2; }); }
export const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
