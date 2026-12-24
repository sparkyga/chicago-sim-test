// Every bank of river, canal, ponds and lake: from water every STEP metres along it, swim at the bank; if that does not lead out, how far is it along the bank to where it does?
//   banks.mjs PART PARTS [STEP]
import { boot, pause } from '@/tests/sim/boot.mjs';
import { C } from '@/src/world/classes';
const [part, parts, step = 14] = process.argv.slice(2).map(Number), s = await boot({ radius: 200, settings: { life: 0 } }), { world: W, player: P, input } = s, S = 200, T0 = Date.now();
const [ax, bx, az, bz] = W.span, tiles = []; for (let z = az; z < bz; z += S) for (let x = ax; x < bx; x += S) tiles.push([x, z]);
const wet = tiles.filter(([x, z]) => { let w = 0, d = 0; for (let v = 0; v < S; v += 8) for (let u = 0; u < S; u += 8) if (W.inPlay(x + u, z + v)) W.surface(x + u, z + v).water ? w++ : d++; return w && d; }).filter((_, i) => i % parts === part);
const spots = []; let n = 0;
for (const [x0, z0] of wet) {
  P.x = x0 + S / 2; P.z = z0 + S / 2; await s.put(P.x, P.z); s.run(0.2);
  const got = [];
  for (let z = z0; z < z0 + S; z += 2) for (let x = x0; x < x0 + S; x += 2) {
    const a = W.surface(x, z); if (!a.water || !W.inPlay(x, z) || W.enclosed(x, z) || W.floor(x, z, a.y + 3).kind !== 'water' || got.some(([p, q]) => Math.hypot(p - x, q - z) < step)) continue;
    let dir = null; for (let i = 0; i < 16; i++) { const u = Math.cos(i * 0.3927), v = Math.sin(i * 0.3927), b = W.surface(x + u * 2, z + v * 2); if (!b.water) { dir = [u, v]; break; } }
    if (!dir) continue;
    const p = W.collision.resolve(x, z, a.y - 1.3, a.y + 0.5, 0.34, 0); if (p.hx || p.hz || W.slab(x, z, a.y - 1.3, a.y + 0.6)) continue;
    got.push([x, z]); n++;
    P.climb = null; P.x = x; P.y = a.y - 1.3; P.z = z; P.vx = P.vy = P.vz = 0; P.grounded = false; P.swimming = true; P.yaw = Math.atan2(-dir[0], -dir[1]); P.held = 0; P.off = 0; input.set('KeyW', true);
    const ok = s.run(6, () => P.grounded && P.y > a.y + 0.1, 1 / 30); input.set('KeyW', false); if (!ok) { P.climb = null; }
    const L = (s.game.ladders?.around(x, z) ?? []).reduce((m, l) => Math.min(m, Math.hypot(l.x - x, l.z - z)), 999);
    spots.push([x, z, ok, L, W.surface(x + dir[0] * 3, z + dir[1] * 3).y - a.y, a.cls]);
  }
}
const bad = spots.filter((q) => !q[2]).map((q) => { let d = q[3]; for (const o of spots) if (o[2]) d = Math.min(d, Math.hypot(o[0] - q[0], o[1] - q[1])); return [...q, d]; }), far = bad.filter((q) => q[6] > 30).sort((a, b) => b[6] - a[6]);
if (process.env.BAD) (await import('node:fs')).writeFileSync(`${process.env.BAD}.${part}.json`, JSON.stringify(bad.map((q) => [q[0], q[1], +q[3].toFixed(1), +q[4].toFixed(2), q[5], +q[6].toFixed(1)])));
console.log(JSON.stringify({ part, n, direct: spots.length - bad.length, within30: bad.length - far.length, far: far.map((q) => [q[0], q[1], +q[6].toFixed(0), +q[4].toFixed(1), q[5]]), s: (Date.now() - T0) / 1000 | 0 }));
process.exit(0);
