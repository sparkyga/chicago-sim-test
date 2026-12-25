import { C } from '../classes';
import type { Pack } from '../format';

/** Where the city's outlines of sidewalks and lots do not quite meet, a strip of lawn is left between two slabs, mostly a few centimetres wide: a green line along
 *  a hundred kilometres of sidewalk. What is narrower than a foot becomes part of the walk beside it, and up to two feet where there is a walk on both sides. */
const NARROW = 0.3, WIDER = 0.6, WALKS = [C.SIDEWALK, C.PLAZA, C.PATH, C.PAVED] as number[], SOFT = new Set<number>([C.LAWN, C.GRASS]);

export function closeSlivers(a: Pack['a'], size: number) {
  const gi = a.gi as Uint16Array | undefined, xy = a.gxy as Uint16Array, cls = a.cls as Uint8Array | undefined; if (!gi || !cls) return 0;
  let gk = a.gk as Uint8Array, map: Uint8Array | null = null, n = 0; const q = size / 65535, nv = gk.length, up = new Int32Array(nv), find = (k: number) => { while (up[k] !== k) k = up[k] = up[up[k]]; return k; };
  for (let i = 0; i < nv; i++) up[i] = i;
  for (let t = 0; t < gi.length; t += 3) if (SOFT.has(gk[gi[t]])) { up[find(gi[t + 1])] = find(gi[t]); up[find(gi[t + 2])] = find(gi[t]); }
  // Twice the area and the length of the outline of each piece, and how much of that lies on the edge of the block, where it may go on.
  const area = new Float64Array(nv), around = new Float64Array(nv), cut = new Float64Array(nv), sides = new Map<number, number>();
  const long = (u: number, v: number) => Math.hypot(xy[u * 2] - xy[v * 2], xy[u * 2 + 1] - xy[v * 2 + 1]) * q, rim = (u: number, v: number) => [0, 1].some((k) => xy[u * 2 + k] === xy[v * 2 + k] && (xy[u * 2 + k] < 40 || xy[u * 2 + k] > 65495));
  for (let t = 0; t < gi.length; t += 3) {
    const u = gi[t], v = gi[t + 1], w = gi[t + 2]; if (!SOFT.has(gk[u])) continue; const r = find(u);
    area[r] += Math.abs((xy[v * 2] - xy[u * 2]) * (xy[w * 2 + 1] - xy[u * 2 + 1]) - (xy[w * 2] - xy[u * 2]) * (xy[v * 2 + 1] - xy[u * 2 + 1])) * q * q;
    for (const [e, f] of [[u, v], [v, w], [w, u]]) { const k = e < f ? e * nv + f : f * nv + e; if (sides.has(k)) sides.delete(k); else sides.set(k, r); }
  }
  for (const [k, r] of sides) { const u = Math.floor(k / nv), v = k % nv, l = long(u, v); around[r] += l; if (rim(u, v)) cut[r] += l; }
  const thin = (r: number) => around[r] > 1 && area[r] / around[r] < WIDER && cut[r] < 2 * WIDER, at = (x: number, z: number) => (x < 0 || z < 0 || x >= size || z >= size ? 0 : cls[((z * 2) | 0) * 512 + ((x * 2) | 0)]);
  // What lies beside it: looked at across every long side, a step away on both.
  const beside = new Map<number, number[]>();
  for (const [k, r] of sides) {
    if (!thin(r)) continue; const u = Math.floor(k / nv), v = k % nv, l = long(u, v); if (l < 0.6) continue;
    const ax = xy[u * 2] * q, az = xy[u * 2 + 1] * q, dx = (xy[v * 2] * q - ax) / l, dz = (xy[v * 2 + 1] * q - az) / l, seen = beside.get(r) ?? [...WALKS.map(() => 0), 0]; beside.set(r, seen);
    for (let s = 0.3; s < l; s += 1) for (const o of [-0.7, 0.7]) { const i = WALKS.indexOf(at(ax + dx * s - dz * o, az + dz * s + dx * o)); seen[i < 0 ? WALKS.length : i]++; }
  }
  const to = new Map<number, number>(); for (const [r, seen] of beside) { const other = seen.pop()!, most = Math.max(...seen); if (most > 0 && (area[r] / around[r] < NARROW || other < 0.15 * seen.reduce((p, q) => p + q, 0))) to.set(r, WALKS[seen.indexOf(most)]); }
  if (!to.size) return 0;
  gk = gk.slice(); map = cls.slice();
  for (let t = 0; t < gi.length; t += 3) {
    const u = gi[t], k = a.gk[u]; if (!SOFT.has(k)) continue; const c = to.get(find(u)); if (c === undefined) continue; n++;
    for (let e = 0; e < 3; e++) { const p = gi[t + e], s = gi[t + ((e + 1) % 3)], l = Math.ceil(long(p, s) * 4) || 1; gk[p] = c; for (let i = 0; i <= l; i++) { const x = (xy[p * 2] + ((xy[s * 2] - xy[p * 2]) * i) / l) * q, z = (xy[p * 2 + 1] + ((xy[s * 2 + 1] - xy[p * 2 + 1]) * i) / l) * q, o = Math.min(511, (z * 2) | 0) * 512 + Math.min(511, (x * 2) | 0); if (map[o] === k) map[o] = c; } }
  }
  a.gk = gk; a.cls = map; return n;
}
