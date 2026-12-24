import { boot } from '@/tests/sim/boot.mjs';
import { LOFT } from '@/src/landmarks/wrigley/game/loft';
const s = await boot({ settings: { life: 0 } }), P = s.player, W = s.world;
await s.put(LOFT.head.x, LOFT.head.z, 0, LOFT.floor + 0.3); s.run(0.3); const x0 = P.x, z0 = P.z;
console.log(P.y - LOFT.floor, 'ceiling', W.ceiling(x0, z0, P.y + 0.5) - LOFT.floor);
for (let i = 0; i < 12; i++) { P.x = x0; P.z = z0; P.y = LOFT.floor; P.climb = null; P.yaw = (i * Math.PI) / 6; let last = null, top = 0, at; s.hold(['KeyW', 'ShiftLeft', 'Space'], 1.4, () => { if (P.climb && P.climb !== last) { last = P.climb; console.log(JSON.stringify({ from: last.from.map((v, k) => +(k === 1 ? v - LOFT.floor : v).toFixed(2)), to: last.to.map((v, k) => +(k === 1 ? v - LOFT.floor : v).toFixed(2)), top: +(last.edge[1] - LOFT.floor).toFixed(2) })); console.log(i, last.kind, 'rise', last.rise.toFixed(2), 'to', (last.to[1] - LOFT.floor).toFixed(2), 'head room', (W.ceiling(last.to[0], last.to[2], last.to[1] + 0.5) - last.to[1]).toFixed(2)); } if (P.y - LOFT.floor > top) { top = P.y - LOFT.floor; } }); s.run(0.6); console.log(i, 'top', top.toFixed(2), 'ends', (P.y - LOFT.floor).toFixed(2), Math.hypot(P.x - x0, P.z - z0).toFixed(1)); }
process.exit(0);
