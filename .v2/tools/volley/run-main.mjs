// Somebody running at a steady speed, or starting, stopping and changing direction: film-run.mjs out.png "3.3,0" "2,90" "go" ...  speed and direction against the way he looks (90 to his right)
import '../../../tests/sim/env.mjs';
import * as THREE from 'three';
import { Canvas, seen, SIDES, triangles } from '../../../tests/sim/draw.mjs';
import { FRESH } from '../../../src/core/save';
import { Avatar } from '../../../src/game/avatar';
import { Athlete } from '../../../src/landmarks/volley/figure';
import { fwd } from '../../../src/landmarks/volley/match';
const a = process.argv.slice(2), file = a.shift(), n = 14, W = 150, H = 190, side = process.env.SIDE ?? 'side', list = a, C = new Canvas(n * W, list.length * H), dt = 1 / 60, D = Math.PI / 180;
list.forEach((what, row) => {
  const A = new Avatar({ ...FRESH.look, bottom: 'shorts' }), F = new Athlete(0.3), q = { x: 0, z: 0, vx: 0, vz: 0, face: 0, doing: null, t: 0, look: { x: 4, y: 2.5, z: 0 }, ready: 1 }, eye = seen(SIDES[side]);
  const plan = what === 'go' ? (t) => (t < 0.4 ? [0, 0] : t < 1.0 ? [3.8, 0] : t < 1.5 ? [0, 0] : [3, 90]) : what === 'shuffle' ? (t) => (t < 0.9 ? [1.7, 90] : [1.7, -90]) : (() => { const [v, d] = what.split(',').map(Number); return () => [v, d]; })();
  let lo = [9, 9], hi = [-9, -9], t = 0;
  const upd = () => { const [v, d] = plan(t), [x, z] = fwd(q.face, v * Math.cos(d * D), v * Math.sin(d * D)), e = 1 - Math.exp(-11 * dt); q.vx += (x - q.vx) * e; q.vz += (z - q.vz) * e; q.x += q.vx * dt; q.z += q.vz * dt; q.look.x = q.x + 5; F.update(dt, q); t += dt; if (t > 1) for (const i of [0, 1]) { const f = F.S.p.feet[i]; lo[i] = Math.min(lo[i], f[0]); hi[i] = Math.max(hi[i], f[0]); } };
  const steady = !['go', 'shuffle'].includes(what); if (steady) for (let k = 0; k < 90; k++) upd();
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < (steady ? 3 : 8); j++) upd();
    A.snap(F.S.p); A.root.position.set(0, 0, 0); A.root.rotation.set(0, 0, 0);
    const cell = { x0: k * W, y0: row * H, w: W, h: H, ox: (k + 0.5) * W, oy: (row + 1) * H - 14, k: (H - 24) / 2.05 };
    if (k % 2) C.box(cell.x0, cell.y0, W, H, [243, 241, 235]);
    C.box(cell.x0, cell.oy, W, 1, [170, 168, 160]);
    const [gx, gz] = [((q.x % 0.5) + 0.5) % 0.5, 0]; void gz; for (let m = -3; m <= 3; m++) { const p = eye(m * 0.5 - gx, 0, 0); C.line(cell.ox + p[0] * cell.k, cell.oy, cell.ox + p[0] * cell.k, cell.oy + 5, [120, 118, 110]); }
    C.clear(); C.mesh(triangles(A.root), eye, cell, { under: false }); C.text(cell.x0 + 4, cell.y0 + 3, k ? t.toFixed(2) : what);
  }
  console.log(`${what}: right foot ${lo[0].toFixed(2)}..${hi[0].toFixed(2)}, left ${lo[1].toFixed(2)}..${hi[1].toFixed(2)} ahead of the hips`);
});
C.save(file); process.exit(0);
