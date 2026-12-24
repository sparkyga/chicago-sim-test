// Every ladder on a bank: a swimmer three metres before it swims straight at it, slanted, and with Space alone when there. Who gets up?   bankladders.mjs PART PARTS
import { boot } from '@/tests/sim/boot.mjs';
import { load, Walker } from '@/tests/sim/ways.mjs';
const s = await boot({ radius: 350, settings: { life: 0 } }), W = s.world, G = s.game, w = new Walker(s), P = w.P, [part, parts] = process.argv.slice(2).map(Number), seen = new Set(), bad = []; let n = 0, up = 0; const gap = [];
const spots = []; for (let z = -3900; z < 2300; z += 220) for (let x = -3200; x < 2700; x += 220) { let wet = 0, dry = 0; for (let i = 0; i < 16; i++) { const u = x + (i % 4) * 55, v = z + Math.floor(i / 4) * 55; if (W.inPlay(u, v)) W.surface(u, v).water ? wet++ : dry++; } if (wet && dry) spots.push([x + 110, z + 110]); }
for (const [x, z] of spots.filter((_, i) => i % parts === part)) {
  await load(s, x, z, 170);
  for (const c of W.chunks.values()) for (const l of (G.ladders.banks.get(`${c.i},${c.j}`) ?? []).filter((q) => (G.ladders.byChunk.get(`${c.i},${c.j}`) ?? []).includes(q))) { // only those that stand: where a quay was built in front they are gone
    const k = `${l.x.toFixed(1)},${l.z.toFixed(1)}`; if (seen.has(k) || Math.abs(l.x - x) > 112 || Math.abs(l.z - z) > 112) continue; seen.add(k); n++;
    const fx = -Math.sin(l.yaw), fz = -Math.cos(l.yaw); let ok = 0; gap.push(W.brink(l.x, l.z, fx, fz) ?? 9);
    for (const o of [0, 0.5, -0.5]) { const d = 2.2, a = l.yaw + o, u = l.x + Math.sin(a) * d, v = l.z + Math.cos(a) * d; if (!W.surface(u, v).water) { ok++; continue; } w.put(u, W.surface(u, v).y - 1.3, v); w.slow = 0; let t = 0; for (; t < 14; t += 1 / 30) { P.yaw = a; P.update(1 / 30, w.input); if (P.grounded && P.y > l.y1 - 0.5) break; } if (t < 14) ok++; }
    if (ok === 3) up++; else bad.push(`${k} yaw ${l.yaw.toFixed(2)} ${l.y0.toFixed(1)}..${l.y1.toFixed(1)}: ${ok} of 3, ends at ${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)}`);
  }
}
console.log(`part ${part}: ${up} of ${n} ladders on banks lead a swimmer up from everywhere; off the drawn edge by ${Math.max(...gap.map(Math.abs)).toFixed(2)} m at most\n   ${bad.slice(0, 12).join('\n   ')}`);
process.exit(0);
