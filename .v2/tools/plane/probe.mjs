import { boot } from '@/tests/sim/boot.mjs';
const s = await boot({ radius: 320, settings: { life: 0 } }), W = s.world; await s.put(-1700, -270);
for (const [f, k, r, h, n] of [[0, 0, 1.2, .9, 'mid'], [2.4, 0, .9, .6, 'nose'], [-2.8, 0, .7, .6, 'tail'], [.3, 4.25, .35, .25, 'right'], [.3, -4.25, .35, .25, 'left']]) { const x = -1695.4 + f + .4, z = -262 + k, y = 1.4 + 1.9, q = W.collision.resolve(x, z, y - h, y + h, r, 0); console.log(n, x.toFixed(1), z, q.hx, q.hz, W.slab(x, z, y - h, y + h), W.surface(x, z).y, W.surface(x, z).water); }
for (const k of ['prisms', 'segs', 'posts']) { const seen = new Set(); for (const cell of W.collision[k].grid.values()) for (const q of cell) if (!seen.has(q)) { seen.add(q); const x = q.x ?? (q.minX + q.maxX) / 2 ?? q.ax, z = q.z ?? (q.minZ + q.maxZ) / 2; if (Math.hypot(x + 1693, z + 262) < 12) console.log(k, JSON.stringify(q).slice(0, 260)); } }
process.exit(0);
