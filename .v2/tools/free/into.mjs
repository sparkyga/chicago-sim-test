// From every kind of bank into the water: walking slowly, walking, running, at a slant. Does one end up swimming, or is one caught at the edge?   into.mjs [points] [seed]
import { boot } from '@/tests/sim/boot.mjs';
import { load, Walker } from '@/tests/sim/ways.mjs';
const [N = 300, seed = 1] = process.argv.slice(2).map(Number); let q = seed * 7919 + 1; const rnd = () => ((q = (q * 48271) % 2147483647) / 2147483647);
const s = await boot({ radius: 250, settings: { life: 0 } }), W = s.world, w = new Walker(s), P = w.P, [a0, a1, b0, b1] = W.span, how = {}, bad = [], spots = [];
const AREAS = [[-3150, -260, -1800, 2300, 5], [820, 1320, -2950, -2420, 2], [1180, 1500, -1350, 300, 2], [900, 2400, -3800, 1800, 1]]; // river and canal, Belmont, Diversey, lake edge and lagoons
while (spots.length < N) { let k = rnd() * 10, A = AREAS[0]; for (const e of AREAS) { if (k < e[4]) { A = e; break; } k -= e[4]; } const x = A[0] + rnd() * (A[1] - A[0]), z = A[2] + rnd() * (A[3] - A[2]); if (!W.inPlay(x, z)) continue; const f = W.surface(x, z); if (f.water) continue; let hit = null; for (let i = 0; i < 16 && !hit; i++) { const a = (i * Math.PI) / 8; for (let d = 0.5; d < 12; d += 0.5) if (W.surface(x + Math.cos(a) * d, z + Math.sin(a) * d).water) { hit = [a, d]; break; } } if (hit) spots.push([x + Math.cos(hit[0]) * Math.max(0, hit[1] - 2.2), z + Math.sin(hit[0]) * Math.max(0, hit[1] - 2.2), hit[0]]); }
spots.sort((p, o) => Math.floor(p[1] / 250) - Math.floor(o[1] / 250) || p[0] - o[0]);
let at = [1e9, 1e9], n = 0; for (const [x, z, a] of spots) {
  if (Math.hypot(x - at[0], z - at[1]) > 60) { await load(s, x, z, 110); at = [x, z]; }
  const y = W.floor(x, z, 1e4).y; if (W.surface(x, z).water || W.enclosed(x, z) || W.collision.blocked(x, z, y + 0.3, y + 1.7) || W.floor(x, z, 1e4).kind === 'roof') continue;
  for (const [mode, v, run] of [['slow', 0.35, false], ['walk', 1, false], ['run', 1, true]]) for (const slant of [0, 1.1]) {
    n++; const yaw = Math.atan2(-Math.cos(a), -Math.sin(a)) + slant; w.put(x, y, z); w.slow = 0; let t = 0, hops = 0, last = P.y, still = 0; const k = w.keys, from = P.y;
    P.yaw = yaw; w.fwd = v; if (run) k.add('ShiftLeft'); else k.delete('ShiftLeft'); k.delete('Space');
    for (; t < (v < 1 ? 14 : 7) && !P.swimming; t += 1 / 60) { P.update(1 / 60, w.input); if (P.y > last + 0.12 && !P.climb) hops++; last = P.y; }
    w.fwd = 0; let e = P.swimming ? 'swims' : Math.abs(P.y - W.floor(P.x, P.z, P.y + 0.3).y) < 0.1 && W.ceiling(P.x, P.z, P.y + 0.9) < 1e6 && P.y < from - 0.6 ? 'under a cover' : Math.hypot(P.x - x, P.z - z) > 3.2 ? 'walks along or away' : 'stands at the edge';
    if (e === 'swims') { const h = W.ceiling(P.x, P.z, P.y + 0.9); for (let i = 0; i < 90; i++) P.update(1 / 60, w.input); if (W.ceiling(P.x, P.z, P.y + 0.9) < 3 && h < 3) e = 'swims under a cover'; if (!P.swimming) e = 'swims, then thrown back'; }
    const key = `${mode} ${slant ? 'slanted' : 'straight'}`; (how[key] ??= {})[e] = (how[key][e] ?? 0) + 1; if (hops > 1) (how[key].hops ??= 0, how[key].hops++);
    if (/cover|thrown/.test(e) || hops > 1) bad.push(`${key}: ${e}, ${hops} hops at ${P.x.toFixed(2)},${P.y.toFixed(2)},${P.z.toFixed(2)} from ${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)} yaw ${yaw.toFixed(2)}`);
  }
}
console.log(`${spots.length} points, ${n} walks`); for (const [k, v] of Object.entries(how)) console.log(' ', k.padEnd(16), JSON.stringify(v)); console.log(bad.length, 'odd', bad.slice(0, 14).join('\n')); process.exit(0);
