// Every metre of every fence at the zoo: does anybody get in who pushes at it from the visitors' side, walking or at a run, straight or slanted?   fences.mjs PART PARTS
import { boot } from '@/tests/sim/boot.mjs';
import { CELL, Field, load, Walker } from '@/tests/sim/ways.mjs';
import { LET_OUT, PENS } from '@/src/landmarks/zoo/pens';
import { inRing } from '@/src/world/collision';
const s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world, w = new Walker(s), P = w.P, [part, parts] = process.argv.slice(2).map(Number); let all = 0; const got = [];
for (const id of Object.keys(LET_OUT).filter((_, i) => i % parts === part)) {
  const R = PENS[id].ring, r = new Float32Array(R.flat()), [cx, cz] = R.reduce(([a, b], [x, z]) => [a + x / R.length, b + z / R.length], [0, 0]); await load(s, cx, cz, 130);
  const F = new Field(Math.floor(cx - 90), Math.floor(cz - 90), 180 / CELL, 180 / CELL); F.tile(W, F.x0, F.z0, 180); F.done(); { const [x, z] = LET_OUT[id], p = F.find(x, W.surface(x, z).y, z, 1.5); F.mark(p, 1); F.spread([p]); }
  let n = 0;
  for (const l of PENS[id].fence) for (let i = 0; i + 1 < l.length; i++) { const [p, q] = [l[i], l[i + 1]], m = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 0.5; d < m; d += 1) {
    const e = d / m, ax = p[0] + (q[0] - p[0]) * e, az = p[1] + (q[1] - p[1]) * e; let nx = -(q[1] - p[1]) / m, nz = (q[0] - p[0]) / m; if (inRing(r, ax + nx * 1.5, az + nz * 1.5)) { nx = -nx; nz = -nz; }
    const x = ax + nx * 1.1, z = az + nz * 1.1, y = W.floor(x, z, W.surface(x, z).y + 1).y; if (inRing(r, x, z) || W.enclosed(x, z) || W.collision.blocked(x, z, y + 0.2, y + 1.7) || W.surface(x, z).water || F.state(F.find(x, y, z)) !== 1) continue;
    n++; for (const run of [false, true]) for (const o of [0, 0.6, -0.6]) { w.put(x, y, z); w.slow = 0; let how = ''; for (let t = 0; t < 3; t += 1 / 30) { w.step(Math.atan2(nx, nz) + o, run); if (P.climb) how = P.climb.kind; if (inRing(r, P.x, P.z) && P.grounded) { got.push(`${id} from ${x.toFixed(2)}, ${z.toFixed(2)}, ${y.toFixed(2)} ${run ? 'running' : 'walking'} ${o} ${how || 'on foot'} to ${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(1)}`); break; } } }
  } }
  all += n;
}
console.log(`part ${part}: ${all} places, ${got.length} got in`, got.slice(0, 12).join('\n   '));
process.exit(0);
