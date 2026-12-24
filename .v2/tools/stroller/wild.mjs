// People, cars, animals: where they are and in what, all over town. args: seed part parts season
import { boot, pause } from '/tests/sim/boot.mjs';
import { readFileSync } from 'node:fs';
const [part, parts, time] = [+process.argv[2], +process.argv[3], process.argv[4] ?? '2026-06-21T15:40:00-05:00'];
const w = JSON.parse(readFileSync('/tmp/v2out/walks.json')), pick = []; let q = 12345; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
const cells = new Map(); for (const a of w) { const k = `${Math.floor(a[0] / 420)},${Math.floor(a[1] / 420)}`; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(a); }
for (const v of cells.values()) pick.push(v[Math.floor(rnd() * v.length)]);
const s = await boot({ settings: { life: 2 }, radius: 170, time }), G = s.game, W = s.world; for (let i = 0; i < 1500 && !G.street?.ready; i++) await pause(10);
const mine = (x, z, y0, y1) => { let h = null; for (const p of W.collision.near(x, z, 3)) { if (x < p.minX || x > p.maxX || z < p.minZ || z > p.maxZ || p.z1 < y0 || p.z0 > y1 || !p.rings) continue; const r = p.rings[0]; let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; if (!c || Math.hypot((p.minX + p.maxX) / 2 - x, (p.minZ + p.maxZ) / 2 - z) < 0.3) continue; h = p; } return h && `${(h.maxX - h.minX).toFixed(1)}x${(h.maxZ - h.minZ).toFixed(1)}h${h.z0.toFixed(1)}-${h.z1.toFixed(1)}`; };
const L = G.street, C = W.collision, out = {}, say = (k, m) => { (out[k] ??= []).push(m); }; const kinds = {}; let n = 0, people = 0, cars = 0;
if (part === 0) console.log(pick.length, Object.keys(L).join(' '), '|', Object.keys(L.walkers ?? {}).join(' '), '|', Object.keys(L.traffic ?? {}).join(' '));
for (let i = part; i < pick.length; i += parts) { const a = pick[i]; if (!W.inPlay(a[0], a[1])) continue; await s.put(a[0], a[1]); s.run(12, null, 1 / 20); n++;
  const A = G.animals; for (let k = 0; k < 3; k++) { s.run(3, null, 1 / 20); for (const b of A.bands) for (const q of b.seen()) { people++; kinds[b.kind] = (kinds[b.kind] ?? 0) + 1; const { x, y, z } = q, S = W.surface(x, z), at = `${b.kind} ${x.toFixed(1)},${z.toFixed(1)}`; const h = mine(x, z, y + 0.12, y + 0.3); if (h) say('in solid', at + ' ' + h);
    const f = W.floor(x, z, y + 0.3); const fly = q.v > 3 || q.air || q.fly || q.mood === 'fly'; if (!fly && !S.water && y - f.y > 0.25) say('above', at + ' ' + (y - f.y).toFixed(2) + ' ' + (q.mood ?? q.act ?? '')); if (y < (S.water ? S.y : f.y) - 0.15) say('below', at + ' ' + (y - f.y).toFixed(2)); }
    for (const d of A.dogs.all) { const c = d.c, f = W.floor(c.x, c.z, c.y + 0.4); kinds.dog = (kinds.dog ?? 0) + 1; if (Math.abs(c.y - f.y) > 0.25) say('dog height', `${c.x.toFixed(0)},${c.z.toFixed(0)} ${(c.y - f.y).toFixed(2)}`); const h = mine(c.x, c.z, c.y + 0.15, c.y + 0.5); if (h) say('dog in', `${c.x.toFixed(1)},${c.z.toFixed(1)} ${h}`); if (Math.hypot(c.x - d.who.p.x, c.z - d.who.p.z) > 4) say('dog far', `${c.x.toFixed(0)},${c.z.toFixed(0)}`); } }
}
console.log(JSON.stringify(kinds), part, 'places', n, 'people', people, 'cars', cars, Object.entries(out).map(([k, v]) => `${k}: ${v.length} ${v.slice(0, 12).join(' | ')}`).join('\n   '), performance.now() | 0); process.exit(0);
