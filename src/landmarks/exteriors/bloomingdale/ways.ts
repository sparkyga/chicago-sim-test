import type { Kit } from '../kit';
import { pathY, type P2 } from './line';

/** The paths and stairs that come up to The 606 through its planted edge: where they run, how high they lie, and how bed and slope make room for them. */

/** Points every `step` metres along a bent line, its corners cut a little. */
function smooth(pts: P2[], step = 1.5): P2[] {
  let p = pts; for (let r = 0; r < 2; r++) p = p.flatMap((a, i): P2[] => { if (!i) return [a]; const b = p[i - 1], u = (t: number): P2 => [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t]; return i === p.length - 1 ? [u(0.25), a] : i === 1 ? [u(0.75)] : [u(0.25), u(0.75)]; });
  const out: P2[] = [p[0]]; let left = step;
  for (let i = 1; i < p.length; i++) { let [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (l >= left) { const t = left / l; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); l -= left; left = step; } left -= l; }
  const e = p[p.length - 1]; if (Math.hypot(e[0] - out[out.length - 1][0], e[1] - out[out.length - 1][1]) > 0.3) out.push(e); return out;
}
/** Sideways unit vectors, to the right of the way, at each point. */
export const sideways = (p: P2[]): P2[] => p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });

export interface Lie { from?: number; to?: number; start?: P2 }
/** How a path of width `w` lies on the ground, evened out along the way: its points, what is sideways at each, and their heights. `from` and `to` set the
 *  height of an end, `start` turns the first cut across it, to meet something that is already there. */
export function lie(k: Kit, pts: P2[], w: number, o: Lie = {}) {
  const L = smooth(pts), R = sideways(L).map((v, i) => (i || !o.start ? v : o.start)), n = L.length, on = (x: number, z: number, y: number) => { let b = k.ground(x, z); k.g.world.chunkAt(x, z)?.decks?.each(x, z, (h) => { if (Math.abs(h - y) < Math.abs(b - y)) b = h; }); return b; };
  // It stays on what it has begun on: a hill behind a wall is a slab on the map, with the ground far below.
  let last = o.from ?? k.ground(...L[0]); const H = L.map(([x, z], i) => (last = Math.max(...[-0.95, -0.5, 0, 0.5, 0.95].map((t) => on(x + (R[i][0] * w * t) / 2, z + (R[i][1] * w * t) / 2, last)))));
  const flat = H.map((_, i) => { let s = 0, c = 0; for (let j = -3; j <= 3; j++) { const v = H[Math.min(n - 1, Math.max(0, i + j))]; s += v; c++; } return Math.max(s / c, H[i] - 0.05) + 0.05; });
  const ease = (y: number, at: number) => { for (let i = 0; i < n; i++) { const d = Math.abs(i - at) * 1.5; if (d < 7) flat[i] = Math.max(flat[i] + (y - flat[at]) * (1 - d / 7), H[i] + 0.03); } }; if (o.from !== undefined) { const y = o.from; ease(y, 0); flat[0] = y; } if (o.to !== undefined) { const y = o.to; ease(y, n - 1); flat[n - 1] = y; }
  if (o.from !== undefined && o.to !== undefined && n < 7) for (let i = 0; i < n; i++) flat[i] = Math.max(flat[i], o.from + ((o.to - o.from) * i) / (n - 1)); // a short link does not sag to the ground between its ends
  return { L, R, flat };
}

/** A way that arrives: where bed and slope make room for it (x from, x to, side), its line, width and heights at the ends. */
export interface Way { room: [number, number, 1 | -1]; pts: P2[]; w: number; o: () => Lie; stairs?: boolean }
export const ARRIVALS = {
  loops: { room: [-2712.6, -2706, -1], w: 2.3, o: () => ({ to: pathY(-2708.5) + 0.02 }), pts: [[-2736.3, 624], [-2733.8, 624], [-2731.8, 624.5], [-2728.8, 627.5], [-2727.6, 631.1], [-2727.6, 634.9], [-2728.5, 637.4], [-2732.2, 643.5], [-2734.7, 646.9], [-2735, 648.8], [-2733.9, 650.5], [-2732.6, 650.9], [-2730.2, 650.3], [-2722.2, 639.6], [-2720.9, 638.9], [-2719.4, 639.2], [-2718.5, 639.9], [-2717.7, 641.3], [-2718.4, 643.9], [-2724.2, 653.3], [-2724.3, 654.7], [-2723.4, 655.7], [-2721.7, 656], [-2718.8, 654.1], [-2713.8, 650.1], [-2713, 649.9], [-2711.6, 650.1], [-2710.8, 650.9], [-2710.2, 652.2], [-2708.4, 659.1]] },
  shortcut: { room: [-2724.2, -2718, -1], w: 2, stairs: true, o: () => ({ to: pathY(-2720.7) }), pts: [[-2721.7, 656], [-2720.65, 659.8]] },
  leavitt: { room: [-2709, -2703, 1], w: 2.4, stairs: true, o: () => ({ to: pathY(-2706) }), pts: [[-2704.75, 677.5], [-2706.2, 668.2]] },
  leavittTop: { room: [-2709, -2703, 1], w: 2.4, o: () => ({ from: pathY(-2706) + 0.01, to: pathY(-2706) + 0.015 }), pts: [[-2706.15, 668.5], [-2706.5, 665.9]] },
  damenRamp: { room: [-2359.8, -2350, -1], w: 3.2, o: () => ({ from: pathY(-2354) - 0.02, to: pathY(-2354) + 0.01 }), pts: [[-2354.3, 627.5], [-2354.4, 632.2]] },
  churchill: { room: [-2268, -2234.2, -1], w: 3.1, o: () => ({ to: pathY(-2238.6) + 0.02 }), pts: [[-2274, 593], [-2272, 597], [-2270, 600], [-2268, 608], [-2268, 617], [-2269, 626], [-2269, 632], [-2267, 638], [-2263, 644], [-2259, 647], [-2256, 648], [-2246, 649.5], [-2242, 650], [-2240, 651], [-2238.6, 653]] },
} satisfies Record<string, Way>;
const ALL: Way[] = Object.values(ARRIVALS);
/** Places along x where bed and slope begin and stop making room. */
export const rooms = (side: 1 | -1) => ALL.filter((v) => v.room[2] === side).flatMap((v) => v.room.slice(0, 2));

/** How high the soil may lie between x0 and x1 on one side: under a way that arrives just below it, and beside it rising like a cut bank. Null where none arrives. */
export function room(k: Kit, side: 1 | -1, x0: number, x1: number): ((x: number, z: number) => number) | null {
  const m = (x0 + x1) / 2, S = ALL.filter(({ room: [a, b, s] }) => s === side && m > a && m < b).flatMap((v) => {
    const o: Lie = v.o(), { L, flat } = v.stairs ? { L: v.pts, flat: [k.ground(...v.pts[0]), o.to!] } : lie(k, v.pts, v.w, o); return L.slice(1).map((b, i) => [L[i][0], L[i][1], flat[i], b[0], b[1], flat[i + 1], v.w / 2 + 0.12]);
  }).filter(([ax, , , bx]) => Math.max(ax, bx) > x0 - 5 && Math.min(ax, bx) < x1 + 5);
  if (!S.length) return null;
  return (x, z) => { let y = 1e9; for (const [ax, az, ay, bx, bz, by, h] of S) { const u = bx - ax, w = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * u + (z - az) * w) / (u * u + w * w))), d = Math.hypot(ax + u * t - x, az + w * t - z); y = Math.min(y, ay + (by - ay) * t - 0.08 + Math.max(0, d - h) * 1.1); } return y; };
}
