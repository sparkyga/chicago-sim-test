import { CURB_H, RAISE } from './classes';
import { inRing } from './collision';

/** Where a trail or a path leaves a bridge that the survey got wrong: a point on the way a hand before the end of the deck, the way it goes on
 *  from there (x, z), and half its width. The ground sags in the last metres before the water, so the deck ended in a step with a parapet right
 *  across the way. Streets are put right in the data. */
export const LANDINGS: [x: number, z: number, ux: number, uz: number, half: number][] = [
  [1514.8, -1410.7, 0, -1, 3.4], [1514.8, -1370.4, 0, 1, 3.4], // the two lanes of the Lakefront Trail over the channel of Diversey Harbor
  [1474.9, -1409.4, 0, -1, 1.7], [1474.4, -1370.4, 0, 1, 1.7], // the path on the other side of the Drive
  [-458.4, 1050.3, 0, -1, 3.7], [-457.5, 1102.8, 0, 1, 3.7], // the track on the Cherry Avenue bridge and the walks beside it, from the avenue to the island
];
/** How far the ground is raised, how steep the ramp is at most, and how steep its sides. */
const REACH = 16, SLOPE = 0.05, SIDE = 0.5;

/** Raise the ground of one chunk to the end of the deck and open the railing across the way. Never lowers anything, so right ground stays as it is. */
export function land(a: Record<string, any>, ends: readonly number[][], size: number) {
  const q = size / 65535;
  if (a.di) for (const [x, z, ux, uz, half] of ends) {
    let top = -Infinity;
    for (let s = 0; s < 2 && top === -Infinity; s += 0.4) for (const d of [0, -half / 2, half / 2]) for (let i = 0; i < a.di.length; i += 3) top = Math.max(top, height(a, i, (x - ux * s - uz * d) / q, (z - uz * s + ux * d) / q)); // two lanes can have a slot between them
    if (top === -Infinity) continue;
    for (let k = 0; k < a.hgt.length; k++) {
      const dx = (k % 129) * 2 - x, dz = Math.floor(k / 129) * 2 - z, s = dx * ux + dz * uz, d = Math.max(0, Math.abs(dx * uz - dz * ux) - half);
      if (s < -4.2 || s > REACH || d > 6) continue; // also below the deck: the ground is drawn in pieces of up to 4 m, and the one at its end lies half under it
      a.hgt[k] = Math.max(a.hgt[k], Math.round((top - 0.03 - SLOPE * Math.max(0, s) - SIDE * d) * 100));
    }
    if (!a.dek) continue;
    const at = (s: number, d: number) => [x + ux * s - uz * d, z + uz * s + ux * d], ring = Float32Array.from([at(-1.2, -half - 0.3), at(1.5, -half - 0.3), at(1.5, half + 0.3), at(-1.2, half + 0.3)].flat()), keep: number[] = [];
    for (let i = 0; i < a.dek.length; i++) {
      const [ax, az, bx, bz] = [0, 1, 2, 3].map((n) => a.dex[i * 4 + n] * q), across = Math.abs((bx - ax) * ux + (bz - az) * uz) < Math.hypot(bx - ax, bz - az) * 0.5;
      if (!(across && inRing(ring, (ax + bx) / 2, (az + bz) / 2))) keep.push(i);
    }
    for (const [n, w] of [['dex', 4], ['dez', 2], ['dek', 1], ['det', 1]] as const) a[n] = a[n].constructor.from(keep.flatMap((i) => Array.from({ length: w }, (_, e) => a[n][i * w + e])));
  }
}

/** The face below the open end of a bridge reaches a curb's height above the deck, which is right under a sidewalk. Across the road it lay there
 *  as a dark bar, at every bridge. */
export function flush(a: Record<string, any>, size: number) {
  if (!a.dek || !a.di) return;
  const q = size / 65535, curb = Math.round(CURB_H * 100);
  for (let i = 0; i < a.dek.length; i++) {
    if (a.dek[i]) continue;
    const [ax, az, bx, bz] = a.dex.subarray(i * 4, i * 4 + 4), l = Math.hypot(bx - ax, bz - az) || 1, x = (ax + bx) / 2 + ((bz - az) / l) * (0.08 / q), z = (az + bz) / 2 - ((bx - ax) / l) * (0.08 / q), y = (a.dez[i * 2] + a.dez[i * 2 + 1]) / 200;
    for (let t = 0; t < a.di.length; t += 3) if (Math.abs(height(a, t, x, z) - y) < 0.4) { if (!RAISE[a.dk[a.di[t]]]) { a.dez[i * 2] -= curb; a.dez[i * 2 + 1] -= curb; } break; }
  }
}

/** Where a barrier beside a road runs on below a bridge, the survey took the end of it for the bridge: it climbed five metres in seven, right across the lanes. It stays as high over the ground as at its other end. */
export function duck(a: Record<string, any>, size: number) {
  if (!a.dek || !a.hgt) return;
  const q = size / 65535, H = (x: number, z: number) => a.hgt[Math.max(0, Math.min(128, Math.round(z / 2))) * 129 + Math.max(0, Math.min(128, Math.round(x / 2)))];
  let own = false;
  for (let i = 0; i < a.dek.length; i++) {
    if (a.dek[i] !== 2) continue;
    const [ax, az, bx, bz] = [0, 1, 2, 3].map((n) => a.dex[i * 4 + n] * q), up = a.dez[i * 2 + 1] - a.dez[i * 2]; if (Math.abs(up) < 150 || Math.abs(up) < Math.hypot(bx - ax, bz - az) * 40) continue;
    const g = [H(ax, az), H(bx, bz)], lo = up > 0 ? 0 : 1, over = a.dez[i * 2 + lo] - g[lo]; if (Math.abs(over) > 90 || Math.abs(g[0] - g[1]) > 90) continue;
    if (!own) { a.dez = a.dez.slice(); own = true; } a.dez[i * 2 + 1 - lo] = g[1 - lo] + over;
  }
}

/** Height of a deck triangle above a point in grid units of the chunk, or -Infinity beside it. */
function height(a: Record<string, any>, i: number, x: number, z: number) {
  const [m, n, o] = [a.di[i], a.di[i + 1], a.di[i + 2]], xy = a.dxy, cx = xy[o * 2], cz = xy[o * 2 + 1], ax = xy[m * 2] - cx, az = xy[m * 2 + 1] - cz, bx = xy[n * 2] - cx, bz = xy[n * 2 + 1] - cz, d = ax * bz - bx * az;
  if (!d) return -Infinity;
  const u = ((x - cx) * bz - bx * (z - cz)) / d, v = (ax * (z - cz) - (x - cx) * az) / d;
  return u < 0 || v < 0 || u + v > 1 ? -Infinity : (u * a.dz[m] + v * a.dz[n] + (1 - u - v) * a.dz[o]) * 0.01;
}
