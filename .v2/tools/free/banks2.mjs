// Banks where a swimmer does not get out directly: what stands there.   banks2.mjs PART PARTS [STEP]
import { boot } from '@/tests/sim/boot.mjs';
import { load, Walker } from '@/tests/sim/ways.mjs';
import { C } from '@/src/world/classes';
const NAME = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k]));
const [part, parts, step = 14] = process.argv.slice(2).map(Number), s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world, w = new Walker(s), P = w.P, S = 200, [ax, bx, az, bz] = W.span ?? [-3207, 3000, -3903, 2304], tiles = []; for (let z = az; z < bz; z += S) for (let x = ax; x < 2700; x += S) tiles.push([x, z]);
const wet = tiles.filter(([x, z]) => { let a = 0, d = 0; for (let v = 0; v < S; v += 8) for (let u = 0; u < S; u += 8) if (W.inPlay(x + u, z + v)) W.surface(x + u, z + v).water ? a++ : d++; return a && d; }).filter((_, i) => i % parts === part), out = [];
for (const [x0, z0] of wet) {
  await load(s, x0 + S / 2, z0 + S / 2, 160); const got = [];
  for (let z = z0; z < z0 + S; z += 2) for (let x = x0; x < x0 + S; x += 2) {
    const a = W.surface(x, z); if (!a.water || !W.inPlay(x, z) || W.enclosed(x, z) || W.floor(x, z, a.y + 3).kind !== 'water' || got.some(([p, q]) => Math.hypot(p - x, q - z) < step)) continue;
    let dir = null; for (let i = 0; i < 16; i++) { const u = Math.cos(i * 0.3927), v = Math.sin(i * 0.3927); if (!W.surface(x + u * 2, z + v * 2).water) { dir = [u, v]; break; } }
    if (!dir) continue;
    const p = W.collision.resolve(x, z, a.y - 1.3, a.y + 0.5, 0.34, 0); if (p.hx || p.hz || W.slab(x, z, a.y - 1.3, a.y + 0.6)) continue;
    got.push([x, z]);
    w.put(x, a.y - 1.3, z); w.slow = 0; let ok = false, t = 0; const yaw = Math.atan2(-dir[0], -dir[1]);
    P.yaw = yaw; while (t < 7 && !ok) { P.yaw = yaw; P.update(1 / 30, w.input); t += 1 / 30; ok = P.grounded && P.y > a.y + 0.1; }
    if (ok) { out.push([1, t]); continue; }
    // The edge and what is behind it, from where the swimmer ended.
    let e = 0; while (e < 3 && W.surface(P.x + dir[0] * e, P.z + dir[1] * e).water) e += 0.1; const h = [0.1, 0.4, 0.8, 1.2, 2, 3].map((d) => +(W.surface(P.x + dir[0] * (e + d), P.z + dir[1] * (e + d)).y - a.y).toFixed(1)), over = W.ceiling(P.x + dir[0] * e, P.z + dir[1] * e, a.y + 0.3) - a.y, solid = W.collision.resolve(P.x + dir[0] * (e + 0.5), P.z + dir[1] * (e + 0.5), a.y + h[1], a.y + h[1] + 1.8, 0.34, 0.3);
    out.push([0, x, z, +e.toFixed(1), h, over < 9 ? +over.toFixed(1) : 0, solid.hx || solid.hz ? 'solid' : '', NAME[W.surface(P.x + dir[0] * (e + 0.5), P.z + dir[1] * (e + 0.5)).cls], +(P.y - a.y).toFixed(1)]);
  }
}
console.log(JSON.stringify(out)); process.exit(0);
