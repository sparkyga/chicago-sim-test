// Railings of the map one can walk through and fall: every one near a place, as in the browser suite `terrain`.   node .v2/tools/go.mjs .v2/tools/join/rails.mjs -1240 1040 60
import { boot } from '../../../tests/sim/boot.mjs';
const [X, Z, R] = process.argv.slice(2).map(Number), s = await boot({ settings: { life: 0 }, radius: Math.max(150, R + 60) }), W = s.world, P = s.player; await s.put(X, Z, 0); s.run(1);
const segs = [...W.chunks.values()].flatMap((c) => c.solids.segs).filter((g) => Math.hypot(g.bx - g.ax, g.bz - g.az) > 2 && Math.hypot((g.ax + g.bx) / 2 - X, (g.az + g.bz) / 2 - Z) < R); let n = 0, bad = 0;
for (const g of segs) {
  const l = Math.hypot(g.bx - g.ax, g.bz - g.az), nx = -(g.bz - g.az) / l, nz = (g.bx - g.ax) / l, x = (g.ax + g.bx) / 2 - nx * 1.2, z = (g.az + g.bz) / 2 - nz * 1.2, f = W.floor(x, z, g.y1); if (f.kind !== 'deck' || Math.abs(f.y - g.y0 - 0.4) > 0.6) continue;
  n++; Object.assign(P, { x, z, y: f.y, vx: 0, vy: 0, vz: 0, grounded: true, swimming: false, yaw: Math.atan2(-nx, -nz) }); s.hold(['KeyW'], 1.2);
  if (P.y < f.y - 1) { bad++; console.log([g.ax, g.az, g.bx, g.bz].map((v) => v.toFixed(1)).join(' '), `seg ${g.y0.toFixed(1)}..${g.y1.toFixed(1)}, floor ${f.y.toFixed(1)} cls ${f.cls ?? ''} from ${x.toFixed(1)} ${z.toFixed(1)}, ended ${P.x.toFixed(1)} ${P.y.toFixed(1)} ${P.z.toFixed(1)}`); }
}
console.log(`${bad} of ${n}`); process.exit(0);
