import type { Kit } from '../exteriors/kit';
import { M } from '../../game/art';
import { front } from './goldcoast-kit';
import { CUT, says, shop } from './lincolneast-kit';

/** 2343 N Clark: a slope of shingles over the windows of the store, as steep as a mansard. */
export function shingles(k: Kit) {
  const p = k.wall(831.06, -556.43, 836.91, -542.17), S = p.draw, L = Math.hypot(5.85, 14.26) / 2 - 0.9, a = 3.35, b = 5.85, d = 0.95, c = 0x7a6c5a;
  S.quad([d, a, L], [d, a, -L], [0.3, b, -L], [0.3, b, L], c, M.SHINGLE); S.quad([0.02, a, -L], [d, a, -L], [d, a, L], [0.02, a, L], 0x5d5144); S.quad([0.3, b, L], [0.3, b, -L], [-0.1, b, -L], [-0.1, b, L], 0x5d5144);
  for (const s of [1, -1]) { S.quad(...(s > 0 ? [[0.02, a, L], [d, a, L], [0.3, b, L], [0.02, b, L]] : [[d, a, -L], [0.02, a, -L], [0.02, b, -L], [0.3, b, -L]]) as [number[], number[], number[], number[]], c, M.SHINGLE); S.box(0.1, b / 2 + 0.25, s * (L + 0.45), 0.3, b + 0.5, 0.9, 0xc9b795, M.BRICK, 'b'); }
}
/** The store of the gas station at 1234 N Halsted in the south wall of the low row beside its canopy, with the counters of two kitchens; licences of December 2026, how it looks is a guess. */
export function fuelStore(k: Kit) {
  const f = front(k, [[122, 1704.35], [140.5, 1703.8]], 4.0, [[4.0, 0xd8d3c6, CUT]]), q = f.panels[0], L = q.l, c = 0x2c4f78;
  shop(f, 0.4, 8.2, 3.0, { n: 4, doors: [2], frame: 0x8f979a, in: 'cafe', sign: 0.1 }); shop(f, 8.8, 13, 3.0, { n: 2, doors: [0], frame: 0x8f979a, in: 'cafe', sign: 0.1 }); shop(f, 13.6, L - 0.4, 3.0, { n: 2, doors: [1], frame: 0x8f979a, in: 'cafe', sign: 0.1 });
  for (const [u, w, t, b] of [[4.3, 7.8, 'FOOD MART', c], [10.9, 4.2, 'FRIED CHICKEN', 0xa8322a], [(13.2 + L) / 2, L - 14, 'TACOS', 0x3f7a4a]] as const) { q.box(u, 3.1, w, 0.75, 0.16, b, M.GLOSS); says(q, u, 3.47, Math.min(w - 0.5, t.length * 0.42), 0.46, t, b, '#f4f0e4', 0.19); }
  f.done();
}
